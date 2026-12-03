import {jobId,error,PROJECT,TARGETS} from './policy.mjs';
import {validateOciManifest,sameOciEvidence} from './oci-manifest.mjs';

const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(v);
const requestOf=m=>Object.fromEntries(['proposal_id','candidate_sha','base_sha','artifact_digest','challenge_id'].map(k=>[k,m[k]]));
const safeFailure=e=>['OCI_EVIDENCE_EXPIRED','OCI_EVIDENCE_CHANGED','OCI_MANIFEST_CHANGED','OCI_MANIFEST_INVALID','OCI_MASTER_REQUIRED'].includes(e?.code)?e.code:'OCI_PUBLICATION_NOT_VERIFIED';

// Trusted composition only. No credentials, HTTP routes, Git branch deployment,
// or default production adapter. This core is not enabled in any live service.
export function createOciPublisher({store,verifier,production,now=Date.now}={}){
 const target=TARGETS.production;
 if(!['offer','offerFor','approveOffer','claimApproved','finishPublish','recoverPublisher'].every(k=>typeof store?.[k]==='function')||typeof verifier?.check!=='function'||production?.imageOnly!==true||production.project!==PROJECT||production.environment!==target.environment||production.service!==target.service||typeof production.publishImage!=='function'||typeof production.status!=='function')throw error('OCI_PUBLISHER_NOT_CONFIGURED');
 const admin=actor=>{if(actor?.role!=='admin'||!actor.active||!actor.is_master||!jobId(actor.id))throw error('OCI_MASTER_REQUIRED',403);};
 async function recheck(manifest){
  const original=validateOciManifest(manifest,{now});
  const fresh=validateOciManifest(await verifier.check(requestOf(original)),{now});
  if(!sameOciEvidence(original,fresh))throw error('OCI_EVIDENCE_CHANGED');
  // A slow verifier cannot extend the already reviewed authorization window.
  validateOciManifest(original,{now});return original;
 }
 function approved(offer){
  const m=validateOciManifest(offer.manifest,{now}),a=offer.approval,at=Date.parse(a?.approved_at);
  if(!jobId(a?.master_id)||a.manifest_hash!==m.manifest_hash||!Number.isFinite(at)||at<Date.parse(m.checked_at)||at>now()+30000)throw error('OCI_MASTER_REQUIRED',403);
  return m;
 }
 async function prepare(request){
  const m=validateOciManifest(await verifier.check(request),{now});
  const offer=await store.offer(m.proposal_id,{manifest:m,job:{id:m.proposal_id,synthetic:false},state:'awaiting_approval'});
  const stored=validateOciManifest(offer.manifest,{now});
  if(!sameOciEvidence(stored,m))throw error('OCI_OFFER_ALREADY_BOUND');
  return offer;
 }
 async function approve(id,manifestHash,actor){
  admin(actor);if(!jobId(id))throw error('JOB_INVALID',400);
  const offer=await store.offerFor(id);if(!offer||offer.state!=='awaiting_approval')throw error('OFFER_CLOSED');
  const m=validateOciManifest(offer.manifest,{now});if(manifestHash!==m.manifest_hash)throw error('OCI_MANIFEST_CHANGED');
  await recheck(m);
  return store.approveOffer(id,m.manifest_hash,{master_id:actor.id,approved_at:new Date(now()).toISOString(),manifest_hash:m.manifest_hash});
 }
 async function publish(id){
  if(!jobId(id))throw error('JOB_INVALID',400);
  // This persisted claim also excludes a different proposal's deployment.
  const offer=await store.claimApproved(id);if(!offer)return null;
  let dispatched=false;
  try{
   const m=approved(offer);await recheck(m);
   dispatched=true;
   const result=await production.publishImage({artifact_digest:m.artifact_digest,expected:{deployment_id:m.production_deployment_id,candidate_sha:m.base_sha,artifact_digest:m.base_artifact_digest},manifest_hash:m.manifest_hash});
   if(!uuid(result?.id)||result.id===m.production_deployment_id)throw error('OCI_DEPLOY_UNCERTAIN');
   return await store.finishPublish(id,'deploying',{deployment_id:result.id,artifact_digest:m.artifact_digest,manifest_hash:m.manifest_hash});
  }catch(e){
   // Once dispatch begins every error is uncertain, including an audit outage.
   // Never retry a mutation after a timeout, restart or a malformed response.
   return store.finishPublish(id,dispatched?'review_required':'blocked',{failure_code:dispatched?'OCI_DEPLOY_UNCERTAIN':safeFailure(e)});
  }
 }
 async function reconcile(id){
  if(!jobId(id))throw error('JOB_INVALID',400);
  const offer=await store.offerFor(id);if(offer?.state!=='deploying')return null;
  const m=validateOciManifest(offer.manifest,{now:()=>Date.parse(offer.manifest.checked_at)});
  let row;try{row=await production.status(offer.deployment_id);}catch{return null;}
  const bound=row?.project===PROJECT&&row.environment===target.environment&&row.service===target.service&&row.deployment_id===offer.deployment_id;
  if(!bound)return store.finishPublish(id,'review_required',{failure_code:'OCI_DEPLOYMENT_CONTEXT_CHANGED'});
  if(['WAITING','QUEUED','INITIALIZING','BUILDING','DEPLOYING'].includes(row.status))return null;
  if(row.status!=='SUCCESS'||row.sha!==m.candidate_sha||row.image_digest!==m.artifact_digest||row.current!==true)return store.finishPublish(id,'review_required',{failure_code:'OCI_DEPLOYMENT_NOT_VERIFIED'});
  return store.finishPublish(id,'published',{deployment_id:row.deployment_id,artifact_digest:row.image_digest,candidate_sha:row.sha,manifest_hash:m.manifest_hash});
 }
 return {prepare,approve,publish,reconcile,recover:()=>store.recoverPublisher()};
}
