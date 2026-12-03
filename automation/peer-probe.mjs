import {randomBytes} from 'node:crypto';
// Ephemeral, single-use self-chat challenge. No arbitrary recipient or message API.
export function createPeerProbe({phone,revision,now=Date.now}={}){
 let run=null;
 const snapshot=()=>run?{mode:'same_account_sync',id:run.id,revision,started_at:run.started,expires_at:run.expires,challenge_seen:run.seen,challenge_id:run.challengeId,reply_sent:run.sent,reply_id:run.replyId,reply_ack:run.ack,error:run.error}:null;
 function arm(connected){
  if(!connected)throw Error('PEER_NOT_CONNECTED');
  if(run&&now()-run.started<120000)throw Error('PEER_PROBE_COOLDOWN');
  run={id:randomBytes(12).toString('hex'),started:now(),expires:now()+90000,seen:false,challengeId:null,sent:false,replyId:null,ack:0,error:null};return snapshot();
 }
 const live=()=>run&&now()<run.expires;
 async function observe(socket,{messages,type},connected){
  if(!connected||type!=='notify'||!live()||run.seen)return;
  const own=run;
  for(const msg of messages||[]){
   const jid=String(msg.key?.remoteJid||''),alt=String(msg.key?.remoteJidAlt||''),self=phone+'@s.whatsapp.net';
   const selfChat=jid===self||alt===self||(socket.user?.lid&&jid===socket.user.lid);
   const text=msg.message?.conversation??msg.message?.extendedTextMessage?.text;
   if(!selfChat||msg.key?.fromMe!==true||text!=='WA-HOMOLOG:'+own.id)continue;
   if(!/^[A-Za-z0-9_-]{1,160}$/.test(msg.key?.id||''))continue;
   own.seen=true;own.challengeId=msg.key.id;
   try{const result=await socket.sendMessage(self,{text:'WA-HOMOLOG-REPLY:'+own.id});if(run!==own)return;const id=result?.key?.id;if(typeof id!=='string'||!/^[A-Za-z0-9_-]{1,160}$/.test(id))throw Error();own.replyId=id;own.sent=true;}catch{own.error='PEER_REPLY_FAILED';}return;
  }
 }
 function acknowledge(updates){if(!live())return;for(const v of updates||[])if(run.replyId&&v.key?.id===run.replyId&&v.key?.fromMe===true&&Number.isInteger(v.update?.status)&&v.update.status>=0&&v.update.status<=5)run.ack=Math.max(run.ack,v.update.status);}
 return {arm,snapshot,observe,acknowledge,cancel:()=>{if(run)run.expires=now();}};
}
