import {INSPECTION_ORIGIN,inspectionHeaders,inspectionReport} from './inspection-protocol.mjs';
export function createInspectionWorker({secret,revision,checker,fetcher=fetch,now=Date.now}={}){
 if(!/^[a-f0-9]{64}$/.test(secret||'')||!/^[a-f0-9]{40}$/.test(revision||''))throw Error('INSPECTION_CONFIG_INVALID');
 let active=null,lastStatus=0;
 async function post(action,input){
  const path='/api/internal/repair/'+action,r=await fetcher(INSPECTION_ORIGIN+path,{method:'POST',headers:inspectionHeaders(secret,path,input,{now}),body:JSON.stringify(input),redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!r.ok){await r.body?.cancel().catch(()=>{});throw Error('INSPECTION_BRIDGE_UNAVAILABLE');}let bytes=0,parts=[];for await(const c of r.body){bytes+=c.length;if(bytes>8192)throw Error('INSPECTION_RESPONSE_INVALID');parts.push(c);}return JSON.parse(Buffer.concat(parts).toString());
 }
 return {tick(){if(active)return active;active=(async()=>{
  if(now()-lastStatus>=900000){await post('status',{worker_revision:revision,report:inspectionReport(await checker.check())});lastStatus=now();}
  const {task}=await post('claim',{worker_revision:revision});if(!task)return {state:'idle'};
  if(!/^[a-f0-9]{24}$/.test(task.id||'')||!/^[a-f0-9]{24}$/.test(task.claim_id||'')||task.kind!=='access_inspection')throw Error('INSPECTION_TASK_INVALID');
  const report=inspectionReport(await checker.check());const result=await post('result',{task_id:task.id,claim_id:task.claim_id,worker_revision:revision,report});
  if(result.id!==task.id||!['blocked','failed'].includes(result.state))throw Error('INSPECTION_RESPONSE_INVALID');return result;
 })().finally(()=>{active=null;});return active;},idle:()=>active};
}
