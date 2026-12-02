import {randomBytes,createHash} from 'node:crypto';
import {createPostgresInstanceActivity} from './instance-activity.mjs';
import {inspectionReport} from '../automation/inspection-protocol.mjs';
const fail=(status,code)=>Object.assign(Error(code),{status,code});
const id=v=>typeof v==='string'&&/^[a-f0-9]{24}$/.test(v),sha=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v);
const system={id:'wa-reparo',name:'WA-Reparo',role:'system',kind:'system'};
export const INSPECTION_BLOCKERS=['candidate_isolation_pending','whatsapp_probe_pending','independent_verifier_pending','publisher_pending'];
// Inspection-only queue in the existing PostgreSQL audit ledger. No schema mutation,
// deploy token, conversation, session key, code patch, or final verification is accepted.
export function createInspectionQueue({db,ownership,enabled=false,now=Date.now}={}){
 const activity=createPostgresInstanceActivity(db,{now});
 const event=(name,request_id,details,actor)=>activity.record({action:'repair.'+name,request_id,details,actor:actor?activity.userActor(actor):system,source:actor?'panel':'system'});
 const locked=async operation=>{if(!enabled)throw fail(503,'inspections_disabled');await ownership.assert(db);return db.transaction(async tx=>{await tx.get('SELECT id FROM general_settings WHERE id=1 FOR UPDATE');return operation(tx);});};
 async function read(taskId,tx=db){
  const rows=await tx.all("SELECT id,created_at,action,actor_name,details FROM instance_activity WHERE request_id=$1 AND action LIKE 'repair.task_%' ORDER BY id",[taskId]);
  const events=rows.map(e=>({...e,details:JSON.parse(e.details)})),created=events.find(e=>e.action==='repair.task_queued');if(!created)throw fail(404,'inspection_not_found');
  const last=events.at(-1),claimed=events.find(e=>e.action==='repair.task_claimed');
  return {id:taskId,...created.details,state:({'repair.task_queued':'queued','repair.task_claimed':'checking','repair.task_completed':'blocked','repair.task_failed':'failed','repair.task_interrupted':'interrupted'})[last.action],created_at:created.created_at,updated_at:last.created_at,claim:claimed?.details,report:last.details.report||null,blockers:last.details.blockers||[],events};
 }
 const publicTask=task=>{const {claim,...value}=task;return {...value,lease_expired:task.state==='checking'&&now()>Date.parse(claim.lease_until),events:value.events.map(e=>({...e,details:Object.fromEntries(Object.entries(e.details).filter(([k])=>!['claim_id','nonce'].includes(k)))}))};};
 async function enqueue(diagnosisId,actor){
  if(actor&&(actor.role!=='admin'||!actor.active))throw fail(403,'forbidden');if(!id(diagnosisId))throw fail(400,'invalid_diagnosis');
  return locked(async tx=>{
   const prior=await tx.get("SELECT request_id FROM instance_activity WHERE action='repair.task_queued' AND details::jsonb->>'diagnosis_id'=$1 LIMIT 1",[diagnosisId]);if(prior)return publicTask(await read(prior.request_id,tx));
   const done=await tx.get("SELECT id FROM instance_activity WHERE action='ai.diagnosed' AND request_id=$1 LIMIT 1",[diagnosisId]),started=await tx.get("SELECT details FROM instance_activity WHERE action='ai.started' AND request_id=$1 LIMIT 1",[diagnosisId]);if(!done||!started)throw fail(409,'diagnosis_incomplete');
   const count=await tx.get("SELECT count(*) AS n FROM instance_activity WHERE action='repair.task_queued' AND created_at>=$1",[new Date(now()-86400000).toISOString()]);if(Number(count.n)>=2)throw fail(429,'inspection_daily_limit');
   const taskId=randomBytes(12).toString('hex'),synthetic=JSON.parse(started.details)?.input?.reason==='SYNTHETIC_TEST';
   await event('task_queued',taskId,{diagnosis_id:diagnosisId,synthetic,kind:'access_inspection'},actor);return publicTask(await read(taskId,tx));
  });
 }
 async function claim(revision,nonce){
  if(!sha(revision)||!id(nonce))throw fail(400,'invalid_worker');
  return locked(async tx=>{
   if(await tx.get("SELECT id FROM instance_activity WHERE action='repair.task_claimed' AND details::jsonb->>'nonce'=$1 LIMIT 1",[nonce]))throw fail(409,'inspection_replay');
   const rows=await tx.all("SELECT request_id FROM instance_activity WHERE action='repair.task_queued' AND created_at>=$1 ORDER BY id LIMIT 50",[new Date(now()-86400000).toISOString()]);
   for(const r of rows){const task=await read(r.request_id,tx);
    if(task.state==='checking'&&now()>Date.parse(task.claim.lease_until)){await event('task_interrupted',task.id,{reason:'worker_lease_expired'});continue;}
    if(task.state!=='queued')continue;const claimId=randomBytes(12).toString('hex');
    await event('task_claimed',task.id,{claim_id:claimId,nonce,worker_revision:revision,lease_until:new Date(now()+120000).toISOString()});
    return {id:task.id,claim_id:claimId,synthetic:task.synthetic,kind:'access_inspection'};
   }return null;
  });
 }
 async function complete(input){
  if(!id(input.task_id)||!id(input.claim_id)||!sha(input.worker_revision))throw fail(400,'invalid_worker');const report=inspectionReport(input.report);
  return locked(async tx=>{const task=await read(input.task_id,tx);
   if(task.state!=='checking'||task.claim.claim_id!==input.claim_id||task.claim.worker_revision!==input.worker_revision||now()>Date.parse(task.claim.lease_until))throw fail(409,'inspection_claim_closed');
   await event(report.ok?'task_completed':'task_failed',task.id,{worker_revision:input.worker_revision,report,blockers:report.ok?INSPECTION_BLOCKERS:[]});return {id:task.id,state:report.ok?'blocked':'failed'};
  });
 }
 async function workerStatus(revision,value){
  if(!sha(revision))throw fail(400,'invalid_worker');const report=inspectionReport(value),fingerprint=createHash('sha256').update(JSON.stringify({revision,report})).digest('hex');
  return locked(async tx=>{const last=await tx.get("SELECT created_at,details FROM instance_activity WHERE action='repair.worker_checked' ORDER BY id DESC LIMIT 1");if(last&&JSON.parse(last.details).fingerprint===fingerprint&&now()-Date.parse(last.created_at)<86400000)return {ok:true};
   await event('worker_checked','',{worker_revision:revision,report,fingerprint});return {ok:true};
  });
 }
 async function list(){
  const rows=await db.all("SELECT request_id FROM instance_activity WHERE action='repair.task_queued' ORDER BY id DESC LIMIT 20"),tasks=[];for(const r of rows)tasks.push(publicTask(await read(r.request_id)));
  const last=await db.get("SELECT created_at,details FROM instance_activity WHERE action='repair.worker_checked' ORDER BY id DESC LIMIT 1");let worker=null;if(last){const d=JSON.parse(last.details);worker={checked_at:last.created_at,revision:d.worker_revision,report:d.report};}
  return {enabled,mode:'inspection_only',daily_limit:2,worker,tasks};
 }
 return {enqueue,claim,complete,workerStatus,list};
}
