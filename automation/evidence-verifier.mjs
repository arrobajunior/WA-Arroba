import {createPublicKey,createHash,verify} from 'node:crypto';
import {REPOSITORY,PROJECT,TARGETS,EDITABLE,sha,jobId,error} from './policy.mjs';
import {canonicalBytes,bindOciManifest} from './oci-manifest.mjs';
import {observationKeyId} from './peer-observation.mjs';
const digest=v=>/^sha256:[a-f0-9]{64}$/.test(v||'');
const uuid=v=>/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(v||'');
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join()===keys.sort().join();
export const evidenceBytes=canonicalBytes;
function key(pem){const k=createPublicKey(pem);if(k.asymmetricKeyType!=='ed25519')throw error('VERIFIER_KEY_INVALID');return k;}
function signed(envelope,publicKey){
 if(!exact(envelope,['payload','signature'])||typeof envelope.signature!=='string'||!/^[A-Za-z0-9+/]{86}==$/.test(envelope.signature)||evidenceBytes(envelope.payload).length>12000)throw error('EVIDENCE_SIGNATURE_INVALID');
 if(!verify(null,evidenceBytes(envelope.payload),publicKey,Buffer.from(envelope.signature,'base64')))throw error('EVIDENCE_SIGNATURE_INVALID');return envelope.payload;
}
// Prepared trusted-side verifier only. No network targets, credentials, writes,
// publisher or caller-provided success booleans. Adapters are injected by a future
// isolated composition; app/AI HTTP data may supply only the strict request IDs.
export function createEvidenceVerifier({buildPublicKey,peerPublicKey,workflowBlob,github,platform,artifact,peer,delivery,now=Date.now}={}){
 if(!sha(workflowBlob)||![github?.candidate,github?.ci,platform?.homolog,platform?.production,artifact?.read].every(f=>typeof f==='function')||(delivery?typeof delivery.check!=='function'||peer!==undefined:typeof peer?.read!=='function'))throw error('VERIFIER_NOT_CONFIGURED');
 const buildKey=key(buildPublicKey),peerKey=key(peerPublicKey);
 if(buildKey.export({type:'spki',format:'der'}).equals(peerKey.export({type:'spki',format:'der'})))throw error('VERIFIER_SEPARATE_KEYS_REQUIRED');
 if(delivery&&delivery.peerKeyId!==observationKeyId(peerKey))throw error('VERIFIER_PEER_PIN_MISMATCH');
 const recent=(value,max=900000)=>{const t=Date.parse(value);return Number.isFinite(t)&&t<=now()+30000&&now()-t<=max;};
 async function check(request){
  if(!exact(request,['proposal_id','candidate_sha','base_sha','artifact_digest','challenge_id'])||!jobId(request.proposal_id)||!jobId(request.challenge_id)||!sha(request.candidate_sha)||!sha(request.base_sha)||!digest(request.artifact_digest)||request.candidate_sha===request.base_sha)throw error('VERIFIER_REQUEST_INVALID',400);
  const [candidate,ci,h,p,buildEnvelope,probeEnvelope]=await Promise.all([github.candidate(request.candidate_sha),github.ci(request.candidate_sha),platform.homolog(),platform.production(),artifact.read(request.artifact_digest),delivery?null:peer.read(request.challenge_id)]);
  if(candidate?.parent_sha!==request.base_sha||!sha(candidate.source_tree)||!Array.isArray(candidate.files)||!candidate.files.length||candidate.files.length>EDITABLE.length||new Set(candidate.files).size!==candidate.files.length||candidate.files.some(f=>!EDITABLE.includes(f)))throw error('CANDIDATE_SCOPE_NOT_VERIFIED');
  if(ci?.sha!==request.candidate_sha||ci.workflow_blob!==workflowBlob||ci.status!=='completed'||ci.conclusion!=='success'||!Number.isSafeInteger(ci.run_id)||ci.run_id<1||!Number.isSafeInteger(ci.attempt)||ci.attempt<1||ci.latest_attempt!==ci.attempt||ci.harness_verified!==true)throw error('CI_NOT_VERIFIED');
  const context=(v,target)=>v?.project===PROJECT&&v.environment===TARGETS[target].environment&&v.service===TARGETS[target].service&&v.status==='SUCCESS'&&uuid(v.deployment_id)&&digest(v.image_digest);
  if(!context(h,'homolog')||!context(p,'production')||h.sha!==request.candidate_sha||p.sha!==request.base_sha||h.image_digest!==request.artifact_digest)throw error('DEPLOYMENT_NOT_VERIFIED');
  const b=signed(buildEnvelope,buildKey);
  if(!exact(b,['kind','repository','candidate_sha','source_tree','artifact_digest','workflow_blob','ci_run_id','ci_attempt','built_at','synthetic'])||b.kind!=='oci_image'||b.repository!==REPOSITORY||b.candidate_sha!==request.candidate_sha||b.source_tree!==candidate.source_tree||b.artifact_digest!==request.artifact_digest||b.workflow_blob!==workflowBlob||b.ci_run_id!==ci.run_id||b.ci_attempt!==ci.attempt||b.synthetic!==false||!recent(b.built_at,3600000))throw error('BUILD_ATTESTATION_INVALID');
  const composed=delivery?await delivery.check({candidate_sha:request.candidate_sha,artifact_digest:request.artifact_digest,challenge_id:request.challenge_id,deployment_id:h.deployment_id}):null;
  if(composed&&(!exact(composed,['delivery','peer_receipt_hash'])||!/^[a-f0-9]{64}$/.test(composed.peer_receipt_hash)))throw error('DELIVERY_COMPOSITION_INVALID');
  const r=delivery?composed?.delivery:signed(probeEnvelope,peerKey);
  if(!exact(r,['kind','mode','project','environment','app_service','peer_service','candidate_sha','deployment_id','artifact_digest','challenge_id','sender_identity','receiver_identity','challenge_message_id','reply_message_id','challenge_seen','reply_received','sender_ack','reply_ack','started_at','completed_at','synthetic'])||r.kind!=='whatsapp_delivery'||r.mode!=='cross_account'||r.project!==PROJECT||r.environment!==TARGETS.homolog.environment||r.app_service!==TARGETS.homolog.service||r.peer_service!=='08a24b04-6cfe-4dca-a7e7-140c64f1fca4'||r.candidate_sha!==request.candidate_sha||r.deployment_id!==h.deployment_id||r.artifact_digest!==request.artifact_digest||r.challenge_id!==request.challenge_id||!jobId(r.sender_identity)||!jobId(r.receiver_identity)||r.sender_identity===r.receiver_identity||r.synthetic!==false)throw error('WHATSAPP_CONTEXT_INVALID');
  if(!/^[A-Za-z0-9_-]{1,160}$/.test(r.challenge_message_id||'')||!/^[A-Za-z0-9_-]{1,160}$/.test(r.reply_message_id||'')||r.challenge_message_id===r.reply_message_id||r.challenge_seen!==true||r.reply_received!==true||!Number.isInteger(r.sender_ack)||r.sender_ack<3||r.sender_ack>5||!Number.isInteger(r.reply_ack)||r.reply_ack<3||r.reply_ack>5||!recent(r.completed_at)||!recent(r.started_at)||Date.parse(r.started_at)<Date.parse(b.built_at)||Date.parse(r.completed_at)<Date.parse(r.started_at)||Date.parse(r.completed_at)-Date.parse(r.started_at)>120000)throw error('WHATSAPP_DELIVERY_NOT_VERIFIED');
  // Re-read the mutable platform baseline after all evidence awaits.
  const [latestH,latestP]=await Promise.all([platform.homolog(),platform.production()]);
  if(!context(latestH,'homolog')||!context(latestP,'production')||latestH.deployment_id!==h.deployment_id||latestH.sha!==h.sha||latestH.image_digest!==h.image_digest||latestP.deployment_id!==p.deployment_id||latestP.sha!==p.sha||latestP.image_digest!==p.image_digest)throw error('VERIFICATION_BASE_CHANGED');
  if(!recent(r.started_at)||!recent(r.completed_at)||!recent(b.built_at,3600000))throw error('VERIFICATION_EVIDENCE_EXPIRED');
  const checkedAt=now();
  return bindOciManifest({...request,base_artifact_digest:p.image_digest,source_tree:candidate.source_tree,artifact_kind:'oci_image',build_attestation_hash:createHash('sha256').update(evidenceBytes(buildEnvelope)).digest('hex'),peer_receipt_hash:delivery?composed.peer_receipt_hash:createHash('sha256').update(evidenceBytes(probeEnvelope)).digest('hex'),ci_workflow_blob:workflowBlob,probe_completed_at:r.completed_at,ci_run_id:ci.run_id,ci_attempt:ci.attempt,homolog_deployment_id:h.deployment_id,production_deployment_id:p.deployment_id,checked_at:new Date(checkedAt).toISOString(),expires_at:new Date(checkedAt+900000).toISOString(),checks:{unit:true,isolated_boot:true,whatsapp_send_ack:true,whatsapp_receive:true},synthetic:false});
 }
 return {check};
}
