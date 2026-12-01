import {createHash} from 'node:crypto';
const events=new Set(['message_received','message_create','message_ack']);
export async function deliverWebhook({url,payload,instanceId,valid=()=>true,fetcher=fetch,sender,retryMs=1500,timeoutMs=8000,controllers=new Set(),onFailure=async()=>{}}){
 for(let attempt=1;attempt<=3;attempt++){
  if(!valid())return {cancelled:true};
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeoutMs);controllers.add(controller);let category='network',http_status=null;
  try{
   if(sender)await sender(url,payload,{signal:controller.signal});
   else {const response=await fetcher(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal});http_status=response.status;await response.body?.cancel().catch(()=>{});if(!response.ok){category='http';throw Error('HTTP');}}
   return {delivered:true};
  }catch{
   if(!valid())return {cancelled:true};if(controller.signal.aborted)category='timeout';
   if(attempt===3){const report={instance_id:/^[a-f0-9]{8}$/.test(instanceId||'')?instanceId:'unknown',event:events.has(payload?.event_type)?payload.event_type:'unknown',category,http_status,attempts:3,destination_fingerprint:createHash('sha256').update(url).digest('hex').slice(0,16)};
    await onFailure(report);return {delivered:false,report};}
  }finally{clearTimeout(timer);controllers.delete(controller);}
  await new Promise(resolve=>setTimeout(resolve,retryMs));
 }
}
