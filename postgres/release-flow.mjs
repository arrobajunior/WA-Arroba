import {createHash,randomBytes} from 'node:crypto';
import {createPostgresInstanceActivity} from './instance-activity.mjs';
import {validateDiagnosis} from './ai-diagnostics.mjs';
const fail=(status,code)=>Object.assign(Error(code),{status,code});
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const checks=['unit','isolated_boot','whatsapp_send_ack','whatsapp_receive'];
const validId=id=>typeof id==='string'&&/^[a-f0-9]{24}$/.test(id);
// Evidence is admitted only by an injected trusted verifier. No HTTP endpoint accepts CI reports.
// This module records authorization; it never executes a command or deploys a service.
export function createReleaseFlow({db,ownership,now=Date.now,verifyEvidence=null,publisherReady=false,ciObserver=null}={}){
 const activity=createPostgresInstanceActivity(db,{now});
 const capabilities={verification_ready:typeof verifyEvidence==='function',publishing_ready:publisherReady===true};
 const event=(action,id,details,actor)=>activity.record({action:'release.'+action,request_id:id,details,...(actor?{actor:activity.userActor(actor),source:'panel'}:{})});
 const admin=actor=>{if(actor?.role!=='admin'||!actor.active)throw fail(403,'forbidden');};
 async function locked(operation){await ownership.assert(db);return db.transaction(async tx=>{await tx.get('SELECT id FROM general_settings WHERE id=1 FOR UPDATE');return operation(tx);});}
 async function read(id,tx=db){
  if(!validId(id))throw fail(400,'invalid_proposal');
  const rows=await tx.all("SELECT id,created_at,action,actor_name,details FROM instance_activity WHERE request_id=$1 AND action LIKE 'release.%' ORDER BY id",[id]);
  const events=rows.map(e=>({...e,details:JSON.parse(e.details)})),proposal=events.find(e=>e.action==='release.proposed');if(!proposal)throw fail(404,'proposal_not_found');
  const verified=events.find(e=>e.action==='release.verified'),decision=events.find(e=>['release.approved','release.rejected'].includes(e.action));
  const expired=verified&&now()>Date.parse(verified.details.expires_at);
  const state=decision?.action==='release.rejected'?'rejected':expired?'expired':decision?.action==='release.approved'?'approved':verified?(verified.details.passed?'awaiting_approval':'tests_failed'):'awaiting_evidence';
  return {id,...proposal.details,state,manifest:verified?.details||null,events,can_approve:!proposal.details.synthetic&&state==='awaiting_approval'&&capabilities.verification_ready&&capabilities.publishing_ready};
 }
 async function propose(diagnosisId,actor){
  if(actor)admin(actor);if(!validId(diagnosisId))throw fail(400,'invalid_diagnosis');
  return locked(async tx=>{
   const prior=await tx.get("SELECT request_id FROM instance_activity WHERE action='release.proposed' AND details::jsonb->>'diagnosis_id'=$1 LIMIT 1",[diagnosisId]);if(prior)return read(prior.request_id,tx);
   const done=await tx.get("SELECT details FROM instance_activity WHERE request_id=$1 AND action='ai.diagnosed' ORDER BY id DESC LIMIT 1",[diagnosisId]);
   const started=await tx.get("SELECT details FROM instance_activity WHERE request_id=$1 AND action='ai.started' ORDER BY id LIMIT 1",[diagnosisId]);
   if(!done||!started)throw fail(409,'diagnosis_incomplete');
   const diagnosis=validateDiagnosis(JSON.parse(done.details).diagnosis),input=JSON.parse(started.details).input;
   const id=randomBytes(12).toString('hex');
   await event('proposed',id,{diagnosis_id:diagnosisId,diagnosis_hash:hash(diagnosis),summary:diagnosis.summary,risk:diagnosis.risk,synthetic:input?.reason==='SYNTHETIC_TEST',proposed_tests:diagnosis.proposed_tests,required_checks:checks},actor);
   return read(id,tx);
  });
 }
 async function recordVerification(id,receipt){
  if(!capabilities.verification_ready)throw fail(409,'verification_unavailable');
  // The verifier must authenticate CI identity, revision, isolated environment and result provenance.
  const e=await verifyEvidence(receipt);if(!e||!['candidate_sha','base_sha'].every(k=>/^[a-f0-9]{40}$/.test(e[k]||''))||!/^sha256:[a-f0-9]{64}$/.test(e.artifact_digest||'')||!/^[a-zA-Z0-9_-]{1,80}$/.test(e.run_id||'')||e.proposal_id!==id||!Number.isFinite(Date.parse(e.completed_at))||now()-Date.parse(e.completed_at)>86400000||Date.parse(e.completed_at)>now()+60000||checks.some(k=>typeof e.checks?.[k]!=='boolean'))throw fail(400,'invalid_evidence');
  return locked(async tx=>{
   const p=await read(id,tx);if(p.state!=='awaiting_evidence')throw fail(409,'proposal_already_evaluated');
   const binding={proposal_id:id,diagnosis_hash:p.diagnosis_hash,candidate_sha:e.candidate_sha,base_sha:e.base_sha,artifact_digest:e.artifact_digest,run_id:e.run_id,completed_at:new Date(e.completed_at).toISOString(),checks:Object.fromEntries(checks.map(k=>[k,e.checks[k]]))};
   const manifest={...binding,manifest_hash:hash(binding),passed:checks.every(k=>e.checks[k]),expires_at:new Date(Date.parse(e.completed_at)+86400000).toISOString()};
   await event('verified',id,manifest);return read(id,tx);
  });
 }
 async function decide(id,input,actor){
  admin(actor);if(!actor.is_master)throw fail(403,'master_required');
  if(!input||!['approve','reject'].includes(input.decision)||Object.keys(input).some(k=>!['decision','manifest_hash'].includes(k)))throw fail(400,'invalid_decision');
  return locked(async tx=>{
   const p=await read(id,tx);if(['approved','rejected','expired'].includes(p.state))throw fail(409,'proposal_closed');
   if(input.decision==='approve'){
    if(!p.can_approve)throw fail(409,'approval_not_ready');
    if(input.manifest_hash!==p.manifest.manifest_hash)throw fail(409,'manifest_changed');
    await event('approved',id,{manifest_hash:p.manifest.manifest_hash,candidate_sha:p.manifest.candidate_sha,base_sha:p.manifest.base_sha,artifact_digest:p.manifest.artifact_digest,authorization_expires_at:p.manifest.expires_at},actor);
   }else await event('rejected',id,{},actor);
   return read(id,tx);
  });
 }
 async function observeCi(actor){
  admin(actor);if(!ciObserver?.configured)throw fail(409,'ci_not_configured');
  const report=await ciObserver.read();
  // An observation cannot fill the final verification manifest or authorize publication.
  const fingerprint=hash(report);
  return locked(async tx=>{
   const prior=await tx.get("SELECT id FROM instance_activity WHERE action='ci.observed' AND details::jsonb->>'fingerprint'=$1 LIMIT 1",[fingerprint]);
   if(!prior)await activity.record({action:'ci.observed',actor:activity.userActor(actor),source:'panel',details:{fingerprint,report}});
   return report;
  });
 }
 async function list(){
  const rows=await db.all("SELECT request_id FROM instance_activity WHERE action='release.proposed' ORDER BY id DESC LIMIT 20");
  const proposals=[];for(const r of rows)proposals.push(await read(r.request_id));const last=ciObserver?.configured?await db.get("SELECT details FROM instance_activity WHERE action='ci.observed' AND details::jsonb->'report'->>'candidate_sha'=$1 ORDER BY id DESC LIMIT 1",[ciObserver.sourceSha]):null;
  return {...capabilities,ci_observer_ready:Boolean(ciObserver?.configured),candidate_sha:ciObserver?.sourceSha||null,ci:last?JSON.parse(last.details).report:null,proposals};
 }
 return {propose,recordVerification,decide,observeCi,list};
}
