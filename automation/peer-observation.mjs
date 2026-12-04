import {createPrivateKey,createPublicKey,createHash,createHmac,sign,verify} from 'node:crypto';
export const OBSERVATION_CONTEXT=Object.freeze({project:'aaa52ca9-db93-4190-8841-62ce4971395c',environment:'a85be781-cc85-4f7d-91f5-da9d00c7c417',peer_service:'08a24b04-6cfe-4dca-a7e7-140c64f1fca4'});
const fail=code=>Object.assign(Error(code),{code});
const id=v=>typeof v==='string'&&/^[a-f0-9]{24}$/.test(v);
const sha=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v);
const message=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,160}$/.test(v);
const keys=['kind','schema','scope','release_eligible','project','environment','peer_service','peer_revision','challenge_id','sender_identity','receiver_identity','challenge_message_id','reply_message_id','started_at','challenge_seen_at','reply_sent_at','reply_delivered_at','observed_at','reply_ack'];
const exact=(v,list)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join() === [...list].sort().join();
export const observationBytes=v=>Buffer.from(JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x));
export function observationKeyId(publicKey){const k=publicKey?.type==='public'?publicKey:createPublicKey(publicKey);if(k.asymmetricKeyType!=='ed25519')throw fail('PEER_SIGNING_KEY_INVALID');return createHash('sha256').update(k.export({type:'spki',format:'der'})).digest('hex');}
export function readPeerSigningInfo(value){
 if(value===null)return null;
 try{if(!exact(value,['schema','algorithm','key_id','public_key','scope','release_eligible'])||value.schema!==1||value.algorithm!=='Ed25519'||value.scope!=='peer_events_only'||value.release_eligible!==false||typeof value.public_key!=='string'||value.public_key.length>200||!value.public_key.startsWith('-----BEGIN PUBLIC KEY-----')||observationKeyId(value.public_key)!==value.key_id)throw Error();return structuredClone(value);}catch{throw fail('PEER_SIGNING_INFO_INVALID');}
}
function payloadShape(p){
 if(!exact(p,keys)||p.kind!=='whatsapp_peer_observation'||p.schema!==1||p.scope!=='peer_events_only'||p.release_eligible!==false||Object.entries(OBSERVATION_CONTEXT).some(([k,v])=>p[k]!==v)||!sha(p.peer_revision)||!id(p.challenge_id)||!id(p.sender_identity)||!id(p.receiver_identity)||p.sender_identity===p.receiver_identity||!message(p.challenge_message_id)||!message(p.reply_message_id)||p.challenge_message_id===p.reply_message_id||!Number.isInteger(p.reply_ack)||p.reply_ack<3||p.reply_ack>5)throw fail('PEER_OBSERVATION_INVALID');
 const times=['started_at','challenge_seen_at','reply_sent_at','reply_delivered_at','observed_at'].map(k=>Date.parse(p[k]));
 if(times.some(t=>!Number.isSafeInteger(t))||times.some((t,i)=>i&&t<times[i-1])||times.at(-1)-times[0]>120000)throw fail('PEER_OBSERVATION_INVALID');
 return p;
}
// Structural projection only. A bridge HMAC or caller-supplied public key never
// authenticates this object; verification requires an independently pinned key.
export function readPeerObservation(envelope){
 if(envelope===null)return null;
 try{if(!exact(envelope,['payload','signature'])||typeof envelope.signature!=='string'||!/^[A-Za-z0-9+/]{86}==$/.test(envelope.signature)||observationBytes(envelope).length>12000)throw Error();payloadShape(envelope.payload);return structuredClone(envelope);}catch{throw fail('PEER_OBSERVATION_INVALID');}
}
export function verifyPeerObservation(envelope,{publicKey,expectedKeyId,challengeId,peerRevision,challengeMessageId,now=Date.now}={}){
 try{
  const key=publicKey?.type==='public'?publicKey:createPublicKey(publicKey);
  if(!/^[a-f0-9]{64}$/.test(expectedKeyId||'')||observationKeyId(key)!==expectedKeyId||!id(challengeId)||!sha(peerRevision)||!message(challengeMessageId))throw Error();
  const value=readPeerObservation(envelope);if(!value||!verify(null,observationBytes(value.payload),key,Buffer.from(value.signature,'base64')))throw Error();
  const p=value.payload,at=Date.parse(p.observed_at);if(p.challenge_id!==challengeId||p.peer_revision!==peerRevision||p.challenge_message_id!==challengeMessageId||at>now()+30000||now()-Date.parse(p.started_at)>900000)throw Error();
  return structuredClone(p);
 }catch{throw fail('PEER_OBSERVATION_NOT_VERIFIED');}
}
// Only the isolated peer runtime receives this factory's private key. HTTP
// routes have no payload input or access to this function.
export function createPeerObservationSigner({privateKey,phone,appPhone,revision,now=Date.now}={}){
 const key=privateKey?.type==='private'?privateKey:createPrivateKey(privateKey);
 if(key.asymmetricKeyType!=='ed25519'||!/^\d{6,20}$/.test(phone||'')||!/^\d{6,20}$/.test(appPhone||'')||phone===appPhone||!sha(revision))throw fail('PEER_SIGNER_CONTEXT_INVALID');
 const identityKey=createHash('sha256').update('wa-peer-identity-v1\0').update(key.export({type:'pkcs8',format:'der'})).digest();
 const identity=number=>createHmac('sha256',identityKey).update(number).digest('hex').slice(0,24);
 const publicKey=createPublicKey(key).export({type:'spki',format:'pem'}),keyId=observationKeyId(publicKey);
 return Object.freeze({publicInfo:()=>({schema:1,algorithm:'Ed25519',key_id:keyId,public_key:publicKey,scope:'peer_events_only',release_eligible:false}),
  attest:run=>{
   if(run?.mode!=='cross_account'||run.revision!==revision||run.challenge_seen!==true||run.reply_sent!==true||run.error!==null||!Number.isInteger(run.reply_ack_evidence)||run.reply_ack_evidence<3||run.reply_ack_evidence>5||now()>=run.expires_at)throw fail('PEER_OBSERVATION_INCOMPLETE');
   const iso=t=>{if(!Number.isSafeInteger(t))throw fail('PEER_OBSERVATION_INCOMPLETE');return new Date(t).toISOString();};
   const payload=payloadShape({kind:'whatsapp_peer_observation',schema:1,scope:'peer_events_only',release_eligible:false,...OBSERVATION_CONTEXT,peer_revision:revision,challenge_id:run.id,sender_identity:identity(appPhone),receiver_identity:identity(phone),challenge_message_id:run.challenge_id,reply_message_id:run.reply_id,started_at:iso(run.started_at),challenge_seen_at:iso(run.challenge_seen_at),reply_sent_at:iso(run.reply_sent_at),reply_delivered_at:iso(run.reply_delivered_at),observed_at:iso(now()),reply_ack:run.reply_ack_evidence});
   return {payload,signature:sign(null,observationBytes(payload),key).toString('base64')};
  }});
}
