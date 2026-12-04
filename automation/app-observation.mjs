import {readPeerObservation} from './peer-observation.mjs';
import {PROJECT,TARGETS} from './policy.mjs';
const id=v=>typeof v==='string'&&/^[a-f0-9]{24}$/.test(v);
const sha=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v);
const message=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,160}$/.test(v);
const fail=()=>Object.assign(Error('APP_OBSERVATION_NOT_VERIFIED'),{code:'APP_OBSERVATION_NOT_VERIFIED'});
const ack=v=>({device:3,read:4,played:5})[v];
const parse=v=>{if(typeof v!=='string'||Buffer.byteLength(v)>20000)throw fail();return JSON.parse(v);};
// Trusted-side adapter only. Supply a separate restricted database connection;
// no application HTTP, caller-provided reports, session tables or write methods.
export function createAppObservationReader({db,context,instanceId,senderPhone,receiverPhone}={}){
 if(context?.project!==PROJECT||context?.environment!==TARGETS.homolog.environment||context?.service!==TARGETS.homolog.service||typeof db?.transaction!=='function'||!/^[a-f0-9]{8}$/.test(instanceId||'')||![senderPhone,receiverPhone].every(p=>/^\d{6,20}$/.test(p||''))||senderPhone===receiverPhone)throw fail();
 async function read(challengeId){
  if(!id(challengeId))throw fail();
  try{return await db.transaction(async tx=>{
   const rows=await tx.all("SELECT id,request_id,created_at,after_value FROM instance_activity WHERE action='probe.completed' AND outcome='success' AND after_value::jsonb->>'id'=$1 ORDER BY id LIMIT 2",[challengeId]);
   if(rows.length!==1)throw fail();const audit=rows[0],v=parse(audit.after_value),c=v.peer_receipt_context,p=readPeerObservation(v.peer_receipt_evidence)?.payload;
   if(!id(audit.request_id)||!Number.isSafeInteger(audit.id)||audit.id<1||!p||!c||v.mode!=='cross_account'||v.state!=='delivery_verified'||v.error!==null||v.id!==challengeId||!sha(v.revision)||v.peer_revision!==p.peer_revision||v.challenge_seen!==true||v.reply_received!==true||!ack(v.sender_ack)||v.peer_reply_ack<3||v.peer_reply_ack>5||c.challengeId!==challengeId||c.peerRevision!==p.peer_revision||c.startedAt!==v.started_at||c.expiresAt-c.startedAt!==90000||c.challengeMessageId!==p.challenge_message_id||c.replyMessageId!==p.reply_message_id||!message(c.challengeMessageId)||!message(c.replyMessageId)||c.challengeMessageId===c.replyMessageId)throw fail();
   const times=[v.started_at,v.finished_at,Date.parse(audit.created_at)];if(times.some(t=>!Number.isSafeInteger(t))||times[1]<times[0]||times[1]>=c.expiresAt||times[2]<times[1]||times[2]-times[1]>30000)throw fail();
   const lifecycle=await tx.all("SELECT action,outcome,after_value,details FROM instance_activity WHERE request_id=$1 AND action='probe.requested' ORDER BY id LIMIT 3",[audit.request_id]);
   if(lifecycle.length!==2||lifecycle[0].outcome!=='requested'||lifecycle[1].outcome!=='success')throw fail();
   const requested=parse(lifecycle[0].details),finished=parse(lifecycle[1].after_value);
   if(requested.mode!=='cross_account'||requested.revision!==v.revision||finished.id!==challengeId||finished.state!=='delivery_verified'||finished.mode!=='cross_account')throw fail();
   const instance=await tx.get('SELECT phone,active FROM instances WHERE id=$1',[instanceId]);if(instance?.phone!==senderPhone||instance.active!==1)throw fail();
   const sends=await tx.all("SELECT provider_id,status,ack,created_at,recipient,type,body,direction FROM messages WHERE instance_id=$1 AND reference_id=$2 ORDER BY id LIMIT 2",[instanceId,'probe:'+challengeId]);
   const replies=await tx.all("SELECT provider_id,status,created_at,type,body,direction FROM messages WHERE instance_id=$1 AND provider_id=$2 ORDER BY id LIMIT 2",[instanceId,c.replyMessageId]);
   if(sends.length!==1||replies.length!==1)throw fail();const sent=sends[0],reply=replies[0];
   if(sent.provider_id!==c.challengeMessageId||sent.status!=='sent'||!ack(sent.ack)||sent.direction!=='out'||sent.recipient!==receiverPhone||sent.type!=='chat'||sent.body!=='WA-HOMOLOG:'+challengeId||reply.status!=='received'||reply.direction!=='in'||reply.type!=='chat'||reply.body!=='WA-HOMOLOG-REPLY:'+challengeId||[sent,reply].some(row=>!Number.isFinite(Date.parse(row.created_at))||Date.parse(row.created_at)<v.started_at-2000||Date.parse(row.created_at)>v.finished_at+2000))throw fail();
   return {kind:'app_probe_observation',schema:1,challenge_id:challengeId,app_revision:v.revision,peer_revision:v.peer_revision,started_at:new Date(v.started_at).toISOString(),completed_at:new Date(v.finished_at).toISOString(),recorded_at:audit.created_at,audit_request_id:audit.request_id,audit_record_id:audit.id,challenge_message_id:sent.provider_id,reply_message_id:reply.provider_id,sender_ack:ack(sent.ack),reply_received:true,peer_receipt:readPeerObservation(v.peer_receipt_evidence)};
  },{readOnly:true,isolation:'REPEATABLE READ'});}catch{throw fail();}
 }
 return Object.freeze({read});
}
