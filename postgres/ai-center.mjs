import {randomBytes} from 'node:crypto';
import {createPostgresInstanceActivity} from './instance-activity.mjs';
import {createAiDiagnostics,diagnosticInput} from './ai-diagnostics.mjs';
const fail=(status,code)=>Object.assign(Error(code),{status,code});
// Append-only existing audit ledger; no schema mutation, no code executor or deploy token.
export function createAiCenter({db,ownership,enabled=false,apiKey,model,releaseFlow=null,inspectionQueue=null,client=createAiDiagnostics({apiKey,model}),now=Date.now}={}){
 const activity=createPostgresInstanceActivity(db,{now});let active=null,closing=false,controller;
 const record=(action,id,details,outcome='observed',actor)=>activity.record({action:'ai.'+action,request_id:id,details,outcome,...(actor?{actor:activity.userActor(actor),source:'panel'}:{})});
 async function reserve(incident,input,actor){
  await ownership.assert(db);
  return db.transaction(async tx=>{
   // Serialize budgets across instances/processes on the one existing settings row.
   const lock=await tx.get('SELECT id FROM general_settings WHERE id=1 FOR UPDATE');if(!lock)throw Error('AI_SETTINGS_REQUIRED');
   if(await tx.get("SELECT id FROM instance_activity WHERE action='ai.started' AND details::jsonb->>'incident'=$1 LIMIT 1",[incident]))return null;
   const last=await tx.get("SELECT created_at FROM instance_activity WHERE action='ai.started' ORDER BY id DESC LIMIT 1");
   const count=await tx.get("SELECT count(*) AS n FROM instance_activity WHERE action='ai.started' AND created_at>=$1",[new Date(now()-86400000).toISOString()]);
   if(last&&now()-Date.parse(last.created_at)<3600000||Number(count.n)>=4)return null;
   const id=randomBytes(12).toString('hex');await record('started',id,{incident,input,model:client.model},'requested',actor);return id;
  });
 }
 async function diagnose(incident,input={},actor){
  if(closing||!enabled||!client.configured)return {accepted:false,reason:'disabled'};
  if(active)return {accepted:false,reason:'busy'};
  if(!/^[a-zA-Z0-9_-]{1,80}$/.test(incident))throw Error('AI_INVALID_INCIDENT');
  // Set the single-flight promise before the first asynchronous operation.
  controller=new AbortController();active=(async()=>{
   const safe=diagnosticInput(input),id=await reserve(incident,safe,actor);if(!id)return {accepted:false,reason:'budget_or_duplicate'};
   try{const result=await client.analyze(safe,{signal:controller.signal});await ownership.assert(db);await record('diagnosed',id,{diagnosis:result.diagnosis,usage:result.usage,advisory:true},'success');try{await releaseFlow?.propose(id);}catch{console.warn('[ai] Não foi possível preparar o plano de homologação.');}try{if(inspectionQueue&&(await inspectionQueue.list()).enabled)await inspectionQueue.enqueue(id);}catch{console.warn('[ai] Não foi possível enfileirar a conferência de homologação.');}return {accepted:true,id};}
   catch(error){if(ownership.active())await record('failed',id,{reason:/^AI_[A-Z_]{1,40}$/.test(error?.message||'')?error.message:'AI_REQUEST_FAILED'},'failed');return {accepted:true,id,failed:true};}
  })();try{return await active;}finally{active=null;}
 }
 async function test(actor){if(actor?.role!=='admin'||!actor.active)throw fail(403,'forbidden');return diagnose('synthetic_'+Math.floor(now()/3600000),{reason:'SYNTHETIC_TEST',classification:'unknown',affected:10,total:24,threshold:8,error_codes:[503]},actor);}
 async function list(){
  const rows=await db.all("SELECT id,created_at,request_id,actor_name,action,outcome,details FROM instance_activity WHERE action LIKE 'ai.%' ORDER BY id DESC LIMIT 100");
  const cases=new Map();for(const row of rows){const e={...row,details:JSON.parse(row.details||'{}')};let c=cases.get(e.request_id);if(!c){c={id:e.request_id,state:e.action==='ai.diagnosed'?'diagnosed':e.action==='ai.failed'?'failed':'analyzing',updated_at:e.created_at,events:[]};cases.set(c.id,c);}c.events.push(e);}
  const webhooks=await db.all("SELECT id,created_at,details FROM instance_activity WHERE action='integration.webhook_failed' ORDER BY id DESC LIMIT 30");
  return {inspection_queue:inspectionQueue?await inspectionQueue.list():{enabled:false,tasks:[],worker:null,mode:'inspection_only'},release_flow:releaseFlow?await releaseFlow.list():{verification_ready:false,publishing_ready:false,proposals:[]},webhook_failures:webhooks.map(e=>({...e,details:JSON.parse(e.details||'{}')})),status:{enabled,configured:client.configured,model:client.model,busy:Boolean(active),hourly_limit:1,daily_limit:4,executor_ready:false,publishing_ready:false,mode:'diagnosis_only'},cases:[...cases.values()].slice(0,20)};
 }
 async function close(){closing=true;controller?.abort();await active;}
 return {diagnose,test,list,close};
}
