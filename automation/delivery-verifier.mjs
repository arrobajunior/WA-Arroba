import {createHash} from 'node:crypto';
import {PROJECT,TARGETS,sha,jobId,error} from './policy.mjs';
import {canonicalBytes} from './oci-manifest.mjs';
import {observationKeyId,verifyPeerObservation} from './peer-observation.mjs';
const image='ghcr.io/arrobajunior/wa-arroba-homolog-private';
const digest=v=>typeof v==='string'&&/^sha256:[a-f0-9]{64}$/.test(v);
const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(v);
const message=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,160}$/.test(v);
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join()===keys.slice().sort().join();
const hash=v=>createHash('sha256').update(canonicalBytes(v)).digest('hex');
// All adapters/pins belong to the independent composition, never the browser or
// the app being tested. This module has no signing key or publication authority.
export function createDeliveryVerifier({app,platform,peerPublicKey,peerKeyId,peerRevision,now=Date.now}={}){
 if(typeof app?.read!=='function'||typeof platform?.homolog!=='function'||!sha(peerRevision)||!/^-----BEGIN PUBLIC KEY-----/.test(peerPublicKey||'')||observationKeyId(peerPublicKey)!==peerKeyId)throw error('DELIVERY_VERIFIER_NOT_CONFIGURED');
 const pin={publicKey:peerPublicKey,keyId:peerKeyId,revision:peerRevision};
 const platformContext=v=>{const t=TARGETS.homolog;return v?.project===PROJECT&&v.environment===t.environment&&v.service===t.service&&v.status==='SUCCESS'&&uuid(v.deployment_id)&&sha(v.sha)&&digest(v.image_digest)&&v.image_reference===image+'@'+v.image_digest&&Number.isFinite(Date.parse(v.deployed_at));};
 const platformBinding=v=>Object.fromEntries(['project','environment','service','status','deployment_id','sha','image_digest','image_reference','deployed_at'].map(k=>[k,v[k]]));
 async function check(request){
  if(!exact(request,['candidate_sha','artifact_digest','challenge_id','deployment_id'])||!sha(request.candidate_sha)||!digest(request.artifact_digest)||!jobId(request.challenge_id)||!uuid(request.deployment_id))throw error('DELIVERY_REQUEST_INVALID',400);
  const h=await platform.homolog();
  if(!platformContext(h)||h.sha!==request.candidate_sha||h.image_digest!==request.artifact_digest||h.deployment_id!==request.deployment_id)throw error('DELIVERY_IMAGE_NOT_VERIFIED');
  const a=await app.read(request.challenge_id);
  const fields=['kind','schema','challenge_id','app_revision','peer_revision','started_at','completed_at','recorded_at','audit_request_id','audit_record_id','challenge_message_id','reply_message_id','sender_ack','reply_received','peer_receipt'];
  if(!exact(a,fields)||a.kind!=='app_probe_observation'||a.schema!==1||a.challenge_id!==request.challenge_id||a.app_revision!==h.sha||a.peer_revision!==pin.revision||!jobId(a.audit_request_id)||!Number.isSafeInteger(a.audit_record_id)||a.audit_record_id<1||!message(a.challenge_message_id)||!message(a.reply_message_id)||a.challenge_message_id===a.reply_message_id||!Number.isInteger(a.sender_ack)||a.sender_ack<3||a.sender_ack>5||a.reply_received!==true)throw error('DELIVERY_APP_NOT_VERIFIED');
  const p=verifyPeerObservation(a.peer_receipt,{publicKey:pin.publicKey,expectedKeyId:pin.keyId,peerRevision:pin.revision,challengeId:request.challenge_id,challengeMessageId:a.challenge_message_id,now});
  const times=[a.started_at,a.completed_at,a.recorded_at].map(Date.parse),observed=Date.parse(p.observed_at),clock=now();
  if(times.some((v,i)=>!Number.isFinite(v)||new Date(v).toISOString()!==a[['started_at','completed_at','recorded_at'][i]])||p.reply_message_id!==a.reply_message_id||Date.parse(p.started_at)!==times[0]||times[0]<Date.parse(h.deployed_at)||times[0]>observed||observed>times[1]||times[1]-times[0]>=90000||times[2]<times[1]||times[2]-times[1]>30000||times[2]>clock+30000||clock-times[0]>900000)throw error('DELIVERY_TIME_NOT_VERIFIED');
  const latest=await platform.homolog();
  if(!platformContext(latest)||hash(platformBinding(h))!==hash(platformBinding(latest)))throw error('DELIVERY_PLATFORM_CHANGED');
  // Never let slow provider reads renew proof freshness.
  if(now()-times[0]>900000)throw error('DELIVERY_EVIDENCE_EXPIRED');
  const delivery={kind:'whatsapp_delivery',mode:'cross_account',project:PROJECT,environment:TARGETS.homolog.environment,app_service:TARGETS.homolog.service,peer_service:p.peer_service,candidate_sha:h.sha,deployment_id:h.deployment_id,artifact_digest:h.image_digest,challenge_id:a.challenge_id,sender_identity:p.sender_identity,receiver_identity:p.receiver_identity,challenge_message_id:a.challenge_message_id,reply_message_id:a.reply_message_id,challenge_seen:true,reply_received:true,sender_ack:a.sender_ack,reply_ack:p.reply_ack,started_at:a.started_at,completed_at:a.completed_at,synthetic:false};
  return {delivery,peer_receipt_hash:hash({peer:a.peer_receipt,app:a,platform:platformBinding(h)})};
 }
 return Object.freeze({check,peerKeyId:pin.keyId});
}
