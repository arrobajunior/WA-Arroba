import {randomBytes} from 'node:crypto';
// Ephemeral, single-use self-chat challenge. No arbitrary recipient or message API.
export function createPeerProbe({phone,appPhone=phone,revision,now=Date.now,observationSigner=null,onReceiptState=()=>{}}={}){
 if(!/^\d{6,20}$/.test(appPhone||''))throw Error('PEER_APP_PHONE_INVALID');
 const cross=appPhone!==phone;let run=null;
 const snapshot=()=>run?{mode:cross?'cross_account':'same_account_sync',id:run.id,revision,started_at:run.started,expires_at:run.expires,challenge_seen:run.seen,challenge_id:run.challengeId,reply_sent:run.sent,reply_id:run.replyId,reply_ack:run.ack,error:run.error,observations:{...run.observations}}:null;
 function arm(connected){
  if(!connected)throw Error('PEER_NOT_CONNECTED');
  if(run&&now()-run.started<120000)throw Error('PEER_PROBE_COOLDOWN');
  const started=now();run={id:randomBytes(12).toString('hex'),started,expires:started+90000,seen:false,challengeId:null,sent:false,replyId:null,ack:0,error:null,observations:{notify:0,append:0,unreadable:0,exact:0,self:0}};return snapshot();
 }
 const live=()=>run&&now()<run.expires;
 async function observe(socket,{messages,type},connected){
  if(!connected||!['notify','append'].includes(type)||!live()||run.seen)return;
  const own=run;
  for(const msg of messages||[]){
   const bump=k=>own.observations[k]=Math.min(1000,own.observations[k]+1);bump(type);
   const normalize=value=>String(value||'').replace(/:\d+(?=@)/,'');
   const jid=normalize(msg.key?.remoteJid),alt=normalize(msg.key?.remoteJidAlt),self=phone+'@s.whatsapp.net';
   let expectedChat=jid===self||alt===self||(socket.user?.lid&&jid===normalize(socket.user.lid));
   if(cross){const expected=appPhone+'@s.whatsapp.net',sender=normalize(msg.key?.senderPn),conflict=[alt,sender].some(v=>v.endsWith('@s.whatsapp.net')&&v!==expected);expectedChat=!conflict&&(jid===expected||(jid.endsWith('@lid')&&(alt===expected||sender===expected)));if(!conflict&&!expectedChat&&jid.endsWith('@lid'))try{expectedChat=normalize(await socket.signalRepository?.lidMapping?.getPNForLID?.(jid))===expected;}catch{}}
   if(expectedChat)bump('self');
   let content=msg.message;for(let depth=0;depth<3;depth++){const inner=content?.ephemeralMessage?.message||content?.viewOnceMessage?.message||content?.deviceSentMessage?.message;if(!inner)break;content=inner;}
   if(!content)bump('unreadable');const text=content?.conversation??content?.extendedTextMessage?.text;if(text==='WA-HOMOLOG:'+own.id)bump('exact');
   // Offline self synchronization is delivered as append. Accept only a fresh,
   // armed nonce; the application additionally binds the real queued message ID.
   if(type==='append'){const at=Number(msg.messageTimestamp)*1000;if(!Number.isFinite(at)||at<own.started-2000||at>now()+2000)continue;}
   if(!expectedChat||msg.key?.fromMe!==!cross||text!=='WA-HOMOLOG:'+own.id)continue;
   if(!/^[A-Za-z0-9_-]{1,160}$/.test(msg.key?.id||''))continue;
   if(run!==own||own.seen||!live())return;
   own.seen=true;own.challengeId=msg.key.id;own.challengeSeenAt=now();
   // This LID has already been bound to the expected account by the fresh
   // incoming challenge. A later ACK may use it instead of the send result's PN.
   const senderLid=normalize(msg.key?.senderLid);
   own.challengeChat=jid.endsWith('@lid')?jid:jid===appPhone+'@s.whatsapp.net'&&senderLid.endsWith('@lid')?senderLid:null;
   try{const result=await socket.sendMessage(appPhone+'@s.whatsapp.net',{text:'WA-HOMOLOG-REPLY:'+own.id});if(run!==own)return;const id=result?.key?.id;if(typeof id!=='string'||!/^[A-Za-z0-9_-]{1,160}$/.test(id))throw Error();own.replyId=id;own.sent=true;own.replySentAt=now();const chat=String(result?.key?.remoteJid||'').replace(/:\d+(?=@)/,'');own.replyChat=chat.endsWith('@lid')?chat:appPhone+'@s.whatsapp.net';}catch{own.error='PEER_REPLY_FAILED';}return;
  }
 }
 function report(own,state){if(!observationSigner)return;own.receiptStates??=new Set();if(own.receiptStates.has(state))return;own.receiptStates.add(state);try{onReceiptState({state});}catch{}}
 async function acknowledge(updates,socket){if(!live())return;const own=run;for(const v of updates||[])if(own.replyId&&v.key?.id===own.replyId&&v.key?.fromMe===true&&Number.isInteger(v.update?.status)&&v.update.status>=0&&v.update.status<=5){
  own.ack=Math.max(own.ack,v.update.status);
  const normalize=jid=>String(jid||'').replace(/:\d+(?=@)/,'');
  const jid=normalize(v.key.remoteJid),alt=normalize(v.key.remoteJidAlt),expected=appPhone+'@s.whatsapp.net';
  const contradiction=alt.endsWith('@s.whatsapp.net')&&alt!==expected;
  let matches=!contradiction&&(jid===expected||(jid.endsWith('@lid')&&(jid===own.replyChat||jid===own.challengeChat||alt===expected)));
  if(v.update.status<3)continue;
  if(!matches&&!contradiction&&jid.endsWith('@lid')){
   // Resolve only the exact reply ACK's direct LID through this socket's
   // existing Signal identity map. Never accept a missing/wrong PN or group.
   own.ackLids??=new Map();
   if(!own.ackLids.has(jid)&&own.ackLids.size<2)own.ackLids.set(jid,Promise.resolve().then(()=>socket?.signalRepository?.lidMapping?.getPNForLID?.(jid)).then(normalize,()=>''));
   matches=await own.ackLids.get(jid)===expected;
   if(run!==own||!live())return;
   report(own,matches?'ack_lid_resolved':'ack_lid_unresolved');
  }
  if(matches){own.receiptAck=Math.max(own.receiptAck||0,v.update.status);own.replyDeliveredAt??=now();report(own,'ack_identity_verified');}
  else report(own,contradiction?'ack_identity_conflict':jid.endsWith('@lid')?'ack_lid_unresolved':'ack_conversation_rejected');
 }}
 function receipt(){
  if(!run||!observationSigner)return null;if(run.receipt)return structuredClone(run.receipt);
  if(!cross||!live()||!run.seen||!run.sent||run.error||!run.replyDeliveredAt||!(run.receiptAck>=3))return null;
  run.receipt=observationSigner.attest({...snapshot(),challenge_seen_at:run.challengeSeenAt,reply_sent_at:run.replySentAt,reply_delivered_at:run.replyDeliveredAt,reply_ack_evidence:run.receiptAck});return structuredClone(run.receipt);
 }
 return {arm,snapshot,observe,acknowledge,receipt,cancel:()=>{if(run)run.expires=now();}};
}
