import {createPostgresInstanceActivity} from './instance-activity.mjs';

const fail=(code,status=409)=>Object.assign(Error(code),{code,status});
// Evidence is a self-chat synchronization smoke test, never a release approval.
export function createHomologProbe({db,ownership,transport,peer,revision,crossProbe,receiptCollector,now=Date.now,wait=ms=>new Promise(r=>setTimeout(r,ms))}={}){
 if(!/^[a-f0-9]{40}$/.test(revision||'')||!peer?.configured)throw fail('PROBE_CONTEXT_REQUIRED');
 const INSTANCE=crossProbe?.instanceId||'6abb881f',mode=crossProbe?'cross_account':'same_account_sync';if(!/^[a-f0-9]{8}$/.test(INSTANCE))throw fail('PROBE_INSTANCE_INVALID');
 const activity=createPostgresInstanceActivity(db,{now});let current=null,currentReceipt=null,currentReceiptContext=null,currentAudited=false,busy=false,closed=false,job;
 const receiptStatus=()=>receiptCollector?.status()??{enabled:false,scope:'peer_events_only',release_eligible:false};
 function publicResult(value,envelope,context,audited=true){
  const result=structuredClone(value);delete result.peer_receipt_evidence;delete result.peer_receipt_context;
  if(envelope&&context){
   if(value.mode!=='cross_account'||value.id!==context.challengeId||value.peer_revision!==context.peerRevision||value.started_at!==context.startedAt)result.peer_receipt={state:'invalid',scope:'peer_events_only',release_eligible:false,error_code:'PEER_RECEIPT_CONTEXT_CHANGED'};
   else if(!audited){result.state='running';result.finished_at=null;result.peer_receipt={state:'pending',scope:'peer_events_only',release_eligible:false};}
   else result.peer_receipt=receiptCollector?.recheck(envelope,context).summary??{state:'disabled',scope:'peer_events_only',release_eligible:false};
  }
  else if(result.peer_receipt?.state==='verified')result.peer_receipt={state:'invalid',scope:'peer_events_only',release_eligible:false,error_code:'PEER_RECEIPT_EVIDENCE_MISSING'};
  return result;
 }
 async function status(){
  if(current)return publicResult(current,currentReceipt,currentReceiptContext,currentAudited);
  const row=await db.get("SELECT after_value FROM instance_activity WHERE action='probe.completed' AND outcome='success' ORDER BY id DESC LIMIT 1");
  const last=await db.get("SELECT request_id,created_at,details FROM instance_activity WHERE action='probe.requested' AND outcome='requested' ORDER BY id DESC LIMIT 1");
  if(last){const completed=await db.get("SELECT request_id FROM instance_activity WHERE action='probe.completed' AND outcome='success' ORDER BY id DESC LIMIT 1");if(completed?.request_id!==last.request_id)return {mode,state:'incomplete',id:last.request_id,revision:JSON.parse(last.details).revision,peer_revision:null,started_at:Date.parse(last.created_at),finished_at:null,challenge_seen:false,reply_received:false,sender_ack:'pending',peer_reply_ack:0,error:'PROBE_INTERRUPTED'};}
  if(!row)return null;const stored=JSON.parse(row.after_value);return publicResult(stored,stored.peer_receipt_evidence,stored.peer_receipt_context);
 }
 async function start(actor,peerIp=''){
  if(actor?.role!=='admin'||!actor.is_master)throw fail('PROBE_MASTER_REQUIRED',403);
  if(closed||busy)throw fail('PROBE_BUSY');busy=true;
  let context;
  try{
   await ownership.assert(db);
   if(transport.state(INSTANCE).status!=='authenticated')throw fail('PROBE_APP_DISCONNECTED');
   if((await peer.status()).state!=='connected')throw fail('PROBE_PEER_DISCONNECTED');
   const count=await db.get("SELECT count(*) AS n FROM instance_activity WHERE action='probe.requested' AND outcome='requested' AND created_at>=$1",[new Date(now()-86400000).toISOString()]);
   if(Number(count.n)>=4)throw fail('PROBE_DAILY_LIMIT',429);
   const latest=await db.get("SELECT created_at FROM instance_activity WHERE action='probe.requested' ORDER BY id DESC LIMIT 1");
   if(latest&&now()-Date.parse(latest.created_at)<120000)throw fail('PROBE_COOLDOWN',429);
   context=await activity.begin({actor:activity.userActor(actor),action:'probe.requested',source:'panel',peer_ip:peerIp,details:{mode,revision}});
   const armed=await peer.armProbe();
   if(!armed||armed.mode!==mode||Math.abs(now()-armed.started_at)>15000||armed.expires_at<=now()||armed.challenge_seen||armed.challenge_id||armed.reply_sent||armed.reply_id)throw fail('PROBE_ARM_INVALID');
   currentReceipt=null;currentReceiptContext=null;currentAudited=false;
   current={mode,state:'running',id:armed.id,revision,peer_revision:armed.revision,started_at:armed.started_at,finished_at:null,challenge_seen:false,reply_received:false,sender_ack:'pending',peer_reply_ack:0,error:null,peer_receipt:{state:receiptCollector?.configured?'pending':'disabled',scope:'peer_events_only',release_eligible:false}};
   const messageId=await transport.probeSelf(INSTANCE,armed.id);
   job=observe(armed,messageId,context);return {...current};
  }catch(error){busy=false;if(current?.state==='running')current={...current,state:'incomplete',finished_at:now(),error:'PROBE_START_FAILED'};if(context)await activity.finish(context,{error});throw error;}
 }
 async function observe(armed,messageId,context){
  try{
   while(!closed&&now()<armed.expires_at){
    await ownership.assert(db);const report=await peer.probeReport();
    if(!report||report.mode!==mode||report.id!==armed.id||report.revision!==armed.revision||report.started_at!==armed.started_at||report.expires_at!==armed.expires_at)throw fail('PROBE_REPORT_CHANGED');
    const sent=await db.get('SELECT status,ack,provider_id FROM messages WHERE id=$1 AND instance_id=$2',[messageId,INSTANCE]);
    const reply=report.reply_id?await db.get('SELECT id FROM messages WHERE instance_id=$1 AND provider_id=$2 AND body=$3 AND created_at>=$4 LIMIT 1',[INSTANCE,report.reply_id,'WA-HOMOLOG-REPLY:'+armed.id,new Date(armed.started_at-2000).toISOString()]):null;
    if(report.challenge_seen&&report.challenge_id!==sent?.provider_id)throw fail('PROBE_CHALLENGE_MISMATCH');
    current={...current,challenge_seen:report.challenge_seen,reply_received:Boolean(reply),sender_ack:sent?.ack||'pending',peer_reply_ack:report.reply_ack,peer_observations:report.observations||{}};
    if(report.error||['unsent','unknown','expired'].includes(sent?.status))throw fail(report.error||'PROBE_SEND_UNCERTAIN');
    if(report.challenge_seen&&report.reply_sent&&reply){
     if(!crossProbe){current.state=['server','device','read','played'].includes(current.sender_ack)?'sync_verified':'sync_verified_ack_pending';break;}
     if(['device','read','played'].includes(current.sender_ack)&&report.reply_ack>=3){
      if(receiptCollector?.configured){
       const result=await receiptCollector.collect({challengeId:armed.id,peerRevision:armed.revision,challengeMessageId:sent.provider_id,replyMessageId:report.reply_id,startedAt:armed.started_at,expiresAt:armed.expires_at});
       current.peer_receipt=result.summary;currentReceipt=result.envelope;currentReceiptContext=result.context;
       if(result.summary.state==='pending'){await wait(1500);continue;}
      }
      current.state='delivery_verified';break;
     }
    }
    if(transport.state(INSTANCE).status!=='authenticated')throw fail('PROBE_APP_DISCONNECTED');
    await wait(1500);
   }
   if(current.state==='running'){
    const roundTrip=!closed&&crossProbe&&current.challenge_seen&&current.reply_received;
    current.state=roundTrip?(['device','read','played'].includes(current.sender_ack)&&current.peer_reply_ack>=3?'delivery_verified':'delivery_ack_pending'):'incomplete';
    current.error=closed?'PROBE_INTERRUPTED':roundTrip?null:'PROBE_TIMEOUT';
   }
  }catch(error){current={...current,state:'incomplete',error:/^[A-Z_]{1,60}$/.test(error.code||'')?error.code:'PROBE_FAILED'};}
  finally{
   current.finished_at=now();
   try{
    await ownership.assert(db);
    // Cancel only unsent test work. Delivery-uncertain work is never retried here.
    await db.run("UPDATE messages SET status='expired',error='Teste encerrado antes do envio.' WHERE id=$1 AND status='queue'",[messageId]);
    await db.transaction(async tx=>{const audit=createPostgresInstanceActivity(tx,{now});
     await audit.record({actor:context.actor,action:'probe.completed',outcome:'success',source:'panel',request_id:context.request_id,after:{...current,...(currentReceipt?{peer_receipt_evidence:currentReceipt,peer_receipt_context:currentReceiptContext}:{})}});
     await audit.finish(context,{after:{id:current.id,state:current.state,mode:current.mode},...(current.state==='incomplete'?{error:fail(current.error)}:{})});
    });
    currentAudited=true;
   }catch{currentReceipt=null;currentReceiptContext=null;current={...current,state:'incomplete',error:'PROBE_AUDIT_FAILED',peer_receipt:{state:'unavailable',scope:'peer_events_only',release_eligible:false,error_code:'PEER_RECEIPT_AUDIT_FAILED'}};}
   busy=false;
  }
 }
 async function initialize(){
  await ownership.assert(db);
  await db.run("UPDATE messages SET status='expired',error='Ensaio interrompido antes do envio.' WHERE instance_id=$1 AND status='queue' AND reference_id ~ '^probe:[a-f0-9]{24}$' AND body='WA-HOMOLOG:'||substring(reference_id from 7)",[INSTANCE]);
 }
 return {start,status,receiptStatus,initialize,close:async()=>{closed=true;await job;}};
}
