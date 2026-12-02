import {createServer} from 'node:http';
import {mkdir,lstat,chown,chmod} from 'node:fs/promises';
import {repairRuntimeConfig,createAccessChecker} from './access-check.mjs';
import {openAccessJournal,publicAccessReport} from './access-journal.mjs';
export async function startAccessRuntime({config,journal,checker,host='0.0.0.0',intervalMs=900000,emit=record=>process.stdout.write(JSON.stringify(record)+'\n')}={}){
 let ready=false,stopped=false,timer,checking;
 const run=()=>{if(checking)return checking;checking=(async()=>{
  const report=publicAccessReport(await checker.check());if(stopped)return report;const record=await journal.append('access.checked',report);ready=report.ok;if(record)emit(record);return report;
 })().finally(()=>{checking=null;});return checking;};
 const server=createServer((req,res)=>{
  const ok=req.method==='GET'&&(req.url==='/health'||req.url==='/ready'),live=req.url==='/health'||ready;
  res.writeHead(ok?(live?200:503):404,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  res.end(JSON.stringify(ok?{ok:live,mode:'access-check',automation_enabled:false}:{error:'NOT_FOUND'}));
 });server.requestTimeout=5000;server.headersTimeout=5000;server.maxHeadersCount=30;
 const started=await journal.append('service.started',{revision:config.revision});emit(started);
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(config.port,host,resolve);});
 const close=async()=>{if(stopped)return;stopped=true;clearInterval(timer);await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});await checking?.catch(()=>{});await journal.close();};
 // A storage error stops the process instead of continuing without an audit trail.
 const fail=()=>{emit({action:'service.stopped',code:'REPAIR_AUDIT_FAILED',automation_enabled:false});return close();};
 timer=setInterval(()=>run().catch(fail),intervalMs);timer.unref();run().catch(fail);
 return {server,run,close,get ready(){return ready;}};
}
export async function main(){
 process.umask(0o077);const config=repairRuntimeConfig(process.env);
 // Railway mounts fresh volumes as root. Prepare only this service's own directory,
 // then drop privileges before opening HTTP or using any credential.
 if(process.getuid?.()===0){
  await mkdir('/app/data',{recursive:true,mode:0o700});const dir=await lstat('/app/data');if(!dir.isDirectory()||dir.isSymbolicLink())throw Error('REPAIR_DATA_INVALID');
  await chown('/app/data',1000,1000);await chmod('/app/data',0o700);
  try{const file=await lstat('/app/data/access-audit.ndjson');if(!file.isFile()||file.isSymbolicLink())throw Error('REPAIR_DATA_INVALID');await chown('/app/data/access-audit.ndjson',1000,1000);await chmod('/app/data/access-audit.ndjson',0o600);}catch(e){if(e.code!=='ENOENT')throw e;}
  process.setgid(1000);process.setuid(1000);
 }
 if(process.getuid?.()!==1000)throw Error('REPAIR_USER_INVALID');
 const journal=await openAccessJournal('/app/data');
 const runtime=await startAccessRuntime({config,journal,checker:createAccessChecker(config)});
 for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>runtime.close().catch(()=>{}));return runtime;
}
