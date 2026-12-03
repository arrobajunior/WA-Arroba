import {createHash,randomBytes} from 'node:crypto';
import {createPostgresInstanceActivity} from './instance-activity.mjs';
import {validateDiagnosis} from './ai-diagnostics.mjs';
import {validateOciManifest,sameOciEvidence} from '../automation/oci-manifest.mjs';
const fail=(status,code)=>Object.assign(Error(code),{status,code});
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const checks=['unit','isolated_boot','whatsapp_send_ack','whatsapp_receive'];
const validId=id=>typeof id==='string'&&/^[a-f0-9]{24}$/.test(id);
const requestOf=e=>Object.fromEntries(['proposal_id','candidate_sha','base_sha','artifact_digest','challenge_id'].map(k=>[k,e[k]]));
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
  const expired=verified&&now()>=Date.parse(verified.details.expires_at);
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
  let e;try{e=validateOciManifest(await verifyEvidence(receipt),{now});}catch{throw fail(400,'invalid_evidence');}
  if(e.proposal_id!==id)throw fail(400,'invalid_evidence');
  return locked(async tx=>{
   const p=await read(id,tx);if(p.state!=='awaiting_evidence')throw fail(409,'proposal_already_evaluated');
   // Retain the original verifier document, expiry, signatures and rollback image.
   // The panel decision additionally binds the diagnosis; it cannot renew proof.
   const binding={diagnosis_hash:p.diagnosis_hash,evidence:e};
   const manifest={...e,...binding,manifest_hash:hash(binding),passed:true};
   await event('verified',id,manifest);return read(id,tx);
  });
 }
 async function decide(id,input,actor){
  admin(actor);if(!actor.is_master)throw fail(403,'master_required');
  if(!input||!['approve','reject'].includes(input.decision)||Object.keys(input).some(k=>!['decision','manifest_hash'].includes(k)))throw fail(400,'invalid_decision');
  let reviewed;
  if(input.decision==='approve'){
   const p=await read(id);if(['approved','rejected','expired'].includes(p.state))throw fail(409,'proposal_closed');
   if(!p.can_approve)throw fail(409,'approval_not_ready');
   if(input.manifest_hash!==p.manifest.manifest_hash)throw fail(409,'manifest_changed');
   const original=validateOciManifest(p.manifest.evidence,{now});
   if(p.manifest.manifest_hash!==hash({diagnosis_hash:p.diagnosis_hash,evidence:original}))throw fail(409,'manifest_changed');
   const fresh=validateOciManifest(await verifyEvidence(requestOf(original)),{now});
   if(!sameOciEvidence(original,fresh))throw fail(409,'evidence_changed');
   validateOciManifest(original,{now});reviewed=p.manifest.manifest_hash;
  }
  return locked(async tx=>{
   const p=await read(id,tx);if(['approved','rejected','expired'].includes(p.state))throw fail(409,'proposal_closed');
   if(input.decision==='approve'){
    if(!p.can_approve)throw fail(409,'approval_not_ready');
    if(input.manifest_hash!==p.manifest.manifest_hash||reviewed!==p.manifest.manifest_hash)throw fail(409,'manifest_changed');
    validateOciManifest(p.manifest.evidence,{now});
    await event('approved',id,{manifest_hash:p.manifest.manifest_hash,evidence_manifest_hash:p.manifest.evidence.manifest_hash,candidate_sha:p.manifest.candidate_sha,base_sha:p.manifest.base_sha,artifact_digest:p.manifest.artifact_digest,base_artifact_digest:p.manifest.base_artifact_digest,homolog_deployment_id:p.manifest.homolog_deployment_id,production_deployment_id:p.manifest.production_deployment_id,authorization_expires_at:p.manifest.expires_at},actor);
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
