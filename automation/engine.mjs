import {diagnosticInput,validateDiagnosis} from '../postgres/ai-diagnostics.mjs';
import {randomBytes} from 'node:crypto';
import {sha,jobId,error,manifestBinding,validateApproval} from './policy.mjs';
// Store transitions must atomically compare state/version and append an audit event.
// The worker has no production client; the publisher has no planner or repository write client.
export function createRepairEngine({store,planner,github,homolog,probe,now=Date.now}={}){
 let active=false;
 async function enqueue({diagnosisId,input,diagnosis,synthetic=false}){
  if(!jobId(diagnosisId)||typeof synthetic!=='boolean')throw error('JOB_INVALID',400);
  return store.enqueue({id:randomBytes(12).toString('hex'),diagnosis_id:diagnosisId,input:diagnosticInput(input),diagnosis:validateDiagnosis(diagnosis),synthetic:synthetic||input?.reason==='SYNTHETIC_TEST',state:'queued',created_at:new Date(now()).toISOString()},{dailyLimit:2});
 }
 async function tick(id){
  if(active)return {busy:true};active=true;
  try{
   let job=await store.get(id);if(!job)return null;
   if(now()-Date.parse(job.created_at)>7200000&&!['failed','review_required','tested'].includes(job.state))throw error('JOB_EXPIRED');
   if(job.state==='queued'){
    if(!planner?.configured||!github?.configured||!homolog?.configured||!probe)return {...job,blocked:'WORKER_NOT_CONFIGURED'};
    const base=await homolog.current();job=await store.transition(job,'planning',{base_homolog_sha:base.sha},'repair.started');
    const sourceFiles=await github.sources(base.sha),patch=await planner.plan({input:job.input,diagnosis:job.diagnosis,sources:sourceFiles});
    job=await store.transition(job,'creating_candidate',{patch_summary:patch.summary},'repair.planned');
    const candidate=await github.candidate({id:job.id,baseSha:base.sha,patch,sourceFiles});
    return await store.transition(job,'ci',candidate,'repair.candidate_created');
   }
   if(job.state==='ci'){
    const result=await github.ci({id:job.id,candidateSha:job.candidate_sha});
    if(result.status!=='completed')return job;
    if(!result.ci_passed)throw error('CI_NOT_APPROVED');
    await github.verifyCandidate({id:job.id,baseSha:job.base_homolog_sha,candidateSha:job.candidate_sha});
    job=await store.transition(job,'deploying_homolog',{ci_run_id:result.run_id},'repair.ci_passed');
    const live=await homolog.current();if(live.sha!==job.base_homolog_sha)throw error('HOMOLOG_BASE_CHANGED');
    const deployment=await homolog.deploy(job.candidate_sha,{expectedCurrent:live.sha});
    return await store.transition(job,'homolog',{homolog_deployment_id:deployment.id},'repair.homolog_deploy_requested');
   }
   if(job.state==='homolog'){
    const deployed=await homolog.status(job.homolog_deployment_id);if(['FAILED','CRASHED','REMOVED','SKIPPED'].includes(deployed.status))throw error('HOMOLOG_DEPLOY_FAILED');if(deployed.status!=='SUCCESS')return job;
    if(deployed.sha!==job.candidate_sha)throw error('HOMOLOG_REVISION_CHANGED');
    job=await store.transition(job,'probing',{},'repair.probe_started');
    const result=await probe.start({job_id:job.id,candidate_sha:job.candidate_sha});
    return await store.transition(job,'whatsapp',{probe_id:result.id},'repair.probe_requested');
   }
   if(job.state==='whatsapp'){
    const result=await probe.status({probe_id:job.probe_id,candidate_sha:job.candidate_sha});
    if(result.expired)throw error('WHATSAPP_PROBE_EXPIRED');if(!result.send_ack||!result.received)return job;
    return await store.transition(job,'tested',{checks:{unit:true,isolated_boot:true,whatsapp_send_ack:true,whatsapp_receive:true},checked_at:new Date(now()).toISOString()},'repair.tests_passed');
   }
   return job;
  }catch(e){const job=await store.get(id);if(!job)throw e;if(e?.code==='STATE_CONFLICT')return job;const ambiguous=/UNCERTAIN/.test(e?.code||'')||['planning','creating_candidate','deploying_homolog','probing'].includes(job.state);return await store.transition(job,ambiguous?'review_required':'failed',{failure_code:/^[A-Z_]{1,70}$/.test(e?.code||'')?e.code:'WORKER_FAILED'},'repair.stopped');}
  finally{active=false;}
 }
 async function recover(){for(const j of await store.inflight())if(['planning','creating_candidate','deploying_homolog','probing'].includes(j.state))await store.transition(j,'review_required',{failure_code:'PROCESS_INTERRUPTED'},'repair.interrupted');}
 return {enqueue,tick,recover};
}
// Canonical publisher now requires verified OCI evidence and an image-only
// adapter. Retain the old algorithm under an explicit test-only name while its
// historical regression coverage is migrated; never compose it in a service.
export {createOciPublisher as createPublishEngine} from './oci-publisher.mjs';
export function createLegacyTestPublishEngine({store,github,homolog,production,verifyProbe,now=Date.now}={}){
 async function verify(job){
  if(!jobId(job?.id)||job.state!=='tested'||job.synthetic||!Number.isFinite(Date.parse(job.checked_at))||now()-Date.parse(job.checked_at)>1800000)throw error('PUBLISH_TESTS_REQUIRED');
  const candidate=await github.verifyCandidate({id:job.id,baseSha:job.base_homolog_sha,candidateSha:job.candidate_sha});
  const ci=await github.ci({id:job.id,candidateSha:job.candidate_sha});if(!ci.ci_passed||ci.run_id!==job.ci_run_id)throw error('CI_CHANGED');
  const h=await homolog.current(),p=await production.current();if(h.sha!==job.candidate_sha||h.id!==job.homolog_deployment_id)throw error('HOMOLOG_CHANGED');
  const probe=await verifyProbe(job);if(probe.send_ack!==true||probe.received!==true||probe.job_id!==job.id||probe.candidate_sha!==job.candidate_sha||!Number.isFinite(Date.parse(probe.checked_at))||now()-Date.parse(probe.checked_at)>900000||Date.parse(probe.checked_at)>now()+60000)throw error('WHATSAPP_NOT_VERIFIED');
  const checkedAt=now();
  return manifestBinding({proposal_id:job.id,candidate_sha:job.candidate_sha,base_sha:p.sha,source_tree:candidate.source_tree,ci_run_id:ci.run_id,homolog_deployment_id:h.id,checked_at:new Date(checkedAt).toISOString(),expires_at:new Date(checkedAt+3600000).toISOString(),checks:{unit:true,isolated_boot:true,whatsapp_send_ack:true,whatsapp_receive:true},synthetic:false});
 }
 async function prepare(job){if(!production?.configured||!verifyProbe)throw error('PUBLISHER_NOT_CONFIGURED');const manifest=await verify(job);return store.offer(job.id,{job,manifest,state:'awaiting_approval'});}
 async function approve(id,manifestHash,actor){
  if(!actor?.active||actor.role!=='admin'||!actor.is_master||!jobId(actor.id))throw error('MASTER_REQUIRED',403);let offer=await store.offerFor(id);if(!offer||offer.state!=='awaiting_approval')throw error('OFFER_CLOSED');
  const m=offer.manifest,base=await production.current(),h=await homolog.current();const approval={master_id:actor.id,approved_at:new Date(now()).toISOString(),manifest_hash:manifestHash};validateApproval(m,approval,{now,baseSha:base.sha,homologSha:h.sha});
  // Recheck external evidence immediately before recording permission. This does not publish yet.
  const current=await verify(offer.job);if(current.candidate_sha!==m.candidate_sha||current.base_sha!==m.base_sha||current.source_tree!==m.source_tree||current.ci_run_id!==m.ci_run_id)throw error('EVIDENCE_CHANGED');
  return store.approveOffer(id,m.manifest_hash,approval);
 }
 async function publish(id){
  let offer=await store.claimApproved(id);if(!offer)return null;let requested=false;
  try{
   const base=await production.current(),h=await homolog.current();validateApproval(offer.manifest,offer.approval,{now,baseSha:base.sha,homologSha:h.sha});
   const fresh=await verify(offer.job);if(fresh.candidate_sha!==offer.manifest.candidate_sha||fresh.source_tree!==offer.manifest.source_tree||fresh.base_sha!==offer.manifest.base_sha||fresh.ci_run_id!==offer.manifest.ci_run_id)throw error('EVIDENCE_CHANGED');
   requested=true;const result=await production.deploy(offer.manifest.candidate_sha,{expectedCurrent:offer.manifest.base_sha});return await store.finishPublish(id,'deploying',{deployment_id:result.id});
  }catch(e){return store.finishPublish(id,requested||/UNCERTAIN/.test(e?.code||'')?'review_required':'blocked',{failure_code:/^[A-Z_]{1,70}$/.test(e?.code||'')?e.code:'PUBLISH_FAILED'});}
 }
 return {prepare,approve,publish};
}
