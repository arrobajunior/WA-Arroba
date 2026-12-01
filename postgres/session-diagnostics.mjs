import {AsyncLocalStorage} from 'node:async_hooks';
const context=new AsyncLocalStorage(),marker=Symbol.for('wa-arroba.safe-session-logs');
export const withSessionLogContext=(instanceId,onEvent,operation)=>context.run({instanceId,onEvent},operation);
const categories=[
 ['Failed to decrypt message with any known session','decryption_failed',true],
 ['Session error:','session_error',true],
 ['V1 session storage migration error: registrationId','migration_error',true],
 ['Closing open session in favor of incoming prekey bundle','session_rekey',false],
 ['Decrypted message with closed session.','closed_session_used',false],
 ['Session already closed','session_closed',false],['Closing session:','session_closed',false],
 ['Session already open','session_opened',false],['Opening session:','session_opened',false],
 ['Removing old closed session:','session_pruned',false],['Migrating session to:','session_migrated',false]
];
// libsignal 6.7.24 uses console directly, including full key objects. Preserve all
// unrelated logs; discard every argument of known session messages, including stacks.
export function installSafeSessionLogs({consoleObject=console,now=Date.now,intervalMs=300000}={}){
 if(consoleObject[marker])return consoleObject[marker];
 const original=Object.fromEntries(['info','warn','error'].map(k=>[k,consoleObject[k].bind(consoleObject)])),counts=new Map();
 for(const level of ['info','warn','error'])consoleObject[level]=(...args)=>{
  const text=typeof args[0]==='string'?args[0]:'',match=categories.find(([prefix])=>text.startsWith(prefix));
  if(!match)return original[level](...args);
  const ctx=context.getStore(),id=/^[a-f0-9]{8}$/.test(ctx?.instanceId||'')?ctx.instanceId:'unknown';
  const category=match[1]==='session_error'&&text.includes('Over 2000 messages into the future!')?'counter_gap':match[1],key=id+':'+category,time=now();
  let item=counts.get(key);if(!item){if(counts.size>=10000)return;item={last:null,count:0};counts.set(key,item);}item.count++;
  if(item.last!==null&&time-item.last<intervalMs)return;
  const report={instance_id:id,category,count:item.count};item.last=time;item.count=0;
  original[match[2]?'warn':'info']('[whatsapp-session] '+JSON.stringify(report));
  if(match[2]&&ctx?.onEvent)try{void Promise.resolve(ctx.onEvent(report)).catch(()=>{});}catch{}
 };
 const handle={restore(){for(const level of ['info','warn','error'])consoleObject[level]=original[level];delete consoleObject[marker];}};consoleObject[marker]=handle;return handle;
}
