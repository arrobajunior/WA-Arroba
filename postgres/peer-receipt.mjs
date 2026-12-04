import {createHash} from 'node:crypto';
import {observationBytes,observationKeyId,verifyPeerObservation} from '../automation/peer-observation.mjs';
const id=v=>typeof v==='string'&&/^[a-f0-9]{24}$/.test(v);
const sha=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v);
const message=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,160}$/.test(v);
const fail=()=>Object.assign(Error('PEER_RECEIPT_PIN_INVALID'),{code:'PEER_RECEIPT_PIN_INVALID'});
export function peerReceiptPin({publicKey,keyId,peerRevision}={}){
 try{if(typeof publicKey!=='string'||publicKey.length>200||!publicKey.startsWith('-----BEGIN PUBLIC KEY-----')||!/^[a-f0-9]{64}$/.test(keyId||'')||!sha(peerRevision)||observationKeyId(publicKey)!==keyId)throw Error();return Object.freeze({publicKey,keyId,peerRevision});}catch{throw fail();}
}
// Only deployment configuration supplies the pin. This collector never reads
// receipt-status to discover or accept a trust anchor from the bridge.
export function createPeerReceiptCollector({pin,peer,now=Date.now}={}){
 const trusted=pin?peerReceiptPin(pin):null;
 if(trusted&&typeof peer?.probeReceipt!=='function')throw fail();
 const summary=(state,extra={})=>({state,scope:'peer_events_only',release_eligible:false,...(trusted?{key_id:trusted.keyId,peer_revision:trusted.peerRevision}:{}),...extra});
 const status=()=>({enabled:!!trusted,scope:'peer_events_only',release_eligible:false,...(trusted?{key_id:trusted.keyId,peer_revision:trusted.peerRevision,trust_source:'deployment_configuration'}:{})});
 function checkContext(c){if(!c||!id(c.challengeId)||!sha(c.peerRevision)||c.peerRevision!==trusted?.peerRevision||!message(c.challengeMessageId)||!message(c.replyMessageId)||c.challengeMessageId===c.replyMessageId||!Number.isSafeInteger(c.startedAt)||!Number.isSafeInteger(c.expiresAt)||c.expiresAt-c.startedAt!==90000)throw Error();}
 function recheck(envelope,context){
  if(!trusted)return {summary:summary('disabled'),envelope:null,context:null};
  try{
   checkContext(context);
   // Authenticate the bytes/context first, even when returning an expired state.
   const p=verifyPeerObservation(envelope,{publicKey:trusted.publicKey,expectedKeyId:trusted.keyId,challengeId:context.challengeId,peerRevision:context.peerRevision,challengeMessageId:context.challengeMessageId,now:()=>Math.min(now(),context.expiresAt)});
   if(p.reply_message_id!==context.replyMessageId||Date.parse(p.started_at)!==context.startedAt||Date.parse(p.observed_at)>=context.expiresAt)throw Error();
   if(now()-context.startedAt>900000)return {summary:summary('expired',{observed_at:p.observed_at}),envelope:null,context:null};
   return {summary:summary('verified',{observed_at:p.observed_at,receipt_hash:createHash('sha256').update(observationBytes(envelope)).digest('hex')}),envelope:structuredClone(envelope),context:structuredClone(context)};
  }catch{return {summary:summary('invalid',{error_code:'PEER_RECEIPT_NOT_VERIFIED'}),envelope:null,context:null};}
 }
 async function collect(context){
  if(!trusted)return {summary:summary('disabled'),envelope:null,context:null};
  try{checkContext(context);}catch{return {summary:summary('invalid',{error_code:'PEER_RECEIPT_CONTEXT_CHANGED'}),envelope:null,context:null};}
  try{const envelope=await peer.probeReceipt();return envelope===null?{summary:summary('pending'),envelope:null,context:null}:recheck(envelope,context);}catch{return {summary:summary('unavailable',{error_code:'PEER_RECEIPT_UNAVAILABLE'}),envelope:null,context:null};}
 }
 return Object.freeze({configured:!!trusted,status,collect,recheck});
}
