import {createHash} from 'node:crypto';
import {sha,jobId,error} from './policy.mjs';

export const canonicalBytes=value=>Buffer.from(JSON.stringify(value,(_,item)=>item&&typeof item==='object'&&!Array.isArray(item)?Object.fromEntries(Object.keys(item).sort().map(k=>[k,item[k]])):item));
const hash=value=>createHash('sha256').update(canonicalBytes(value)).digest('hex');
const hex=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const digest=value=>typeof value==='string'&&/^sha256:[a-f0-9]{64}$/.test(value);
const uuid=value=>typeof value==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(value);
const checks=['unit','isolated_boot','whatsapp_send_ack','whatsapp_receive'];
const keys=['proposal_id','candidate_sha','base_sha','artifact_digest','base_artifact_digest','challenge_id','source_tree','artifact_kind','build_attestation_hash','peer_receipt_hash','ci_workflow_blob','probe_completed_at','ci_run_id','ci_attempt','homolog_deployment_id','production_deployment_id','checked_at','expires_at','checks','synthetic'];
const exact=(value,expected)=>value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).sort().join()===expected.slice().sort().join();

// Validation is not provenance: only the independent verifier may mint this
// document. HTTP callers must never be allowed to submit a ready-made manifest.
export function bindOciManifest(input){
 if(!exact(input,keys)||!jobId(input.proposal_id)||!jobId(input.challenge_id)||!['candidate_sha','base_sha','source_tree','ci_workflow_blob'].every(k=>sha(input[k]))||input.candidate_sha===input.base_sha||input.artifact_kind!=='oci_image'||!digest(input.artifact_digest)||!digest(input.base_artifact_digest)||input.artifact_digest===input.base_artifact_digest||!['build_attestation_hash','peer_receipt_hash'].every(k=>hex(input[k]))||!['ci_run_id','ci_attempt'].every(k=>Number.isSafeInteger(input[k])&&input[k]>0)||!['homolog_deployment_id','production_deployment_id'].every(k=>uuid(input[k]))||input.homolog_deployment_id===input.production_deployment_id||input.synthetic!==false||!exact(input.checks,checks)||!checks.every(k=>input.checks[k]===true))throw error('OCI_MANIFEST_INVALID',400);
 const times=['probe_completed_at','checked_at','expires_at'].map(k=>Date.parse(input[k]));
 if(times.some((t,i)=>!Number.isFinite(t)||new Date(t).toISOString()!==input[['probe_completed_at','checked_at','expires_at'][i]])||times[0]>times[1]+30000||times[1]-times[0]>900000||times[2]<=times[1]||times[2]-times[1]>900000)throw error('OCI_MANIFEST_INVALID',400);
 const value=structuredClone(input);return {...value,manifest_hash:hash(value)};
}
export function validateOciManifest(value,{now=Date.now}={}){
 if(!exact(value,[...keys,'manifest_hash']))throw error('OCI_MANIFEST_INVALID',400);
 const {manifest_hash,...binding}=value,m=bindOciManifest(binding);
 if(!hex(manifest_hash)||manifest_hash!==m.manifest_hash)throw error('OCI_MANIFEST_CHANGED');
 const clock=now();if(!Number.isFinite(clock)||Date.parse(m.checked_at)>clock+30000||Date.parse(m.expires_at)<=clock||clock-Date.parse(m.probe_completed_at)>900000)throw error('OCI_EVIDENCE_EXPIRED');
 return m;
}
// Independent rechecks renew their observation timestamp, never the original
// approval's expiry. Every identity, receipt, image and deployment must agree.
export function sameOciEvidence(left,right){
 const binding=value=>Object.fromEntries(keys.filter(k=>!['checked_at','expires_at'].includes(k)).map(k=>[k,value[k]]));
 return hash(binding(left))===hash(binding(right));
}
