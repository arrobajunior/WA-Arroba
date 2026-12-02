import {constants} from 'node:fs';
import {open,mkdir,lstat} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {ACCESS_CODES} from './access-check.mjs';
import {sha,error} from './policy.mjs';
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
export function publicAccessReport(report){
 const project=entry=>{
  if(typeof entry?.ok!=='boolean'||!ACCESS_CODES.includes(entry?.code))throw error('REPAIR_REPORT_INVALID');
  const value={ok:entry.ok,code:entry.code};if(sha(entry.revision))value.revision=entry.revision;
  if(/^[a-f0-9-]{36}$/.test(entry.deployment_id||''))value.deployment_id=entry.deployment_id;return value;
 };
 const result={github:project(report?.github),railway:project(report?.railway)};return {ok:result.github.ok&&result.railway.ok,...result};
}
export async function openAccessJournal(directory,{now=Date.now,maxBytes=8388608}={}){
 await mkdir(directory,{recursive:true,mode:0o700});const dir=await lstat(directory);if(!dir.isDirectory()||dir.isSymbolicLink())throw error('REPAIR_DATA_INVALID');
 const file=await open(join(directory,'access-audit.ndjson'),constants.O_CREAT|constants.O_RDWR|constants.O_APPEND|constants.O_NOFOLLOW,0o600);
 try{
  const stat=await file.stat();if(!stat.isFile()||stat.size>maxBytes)throw error('REPAIR_AUDIT_FULL');await file.chmod(0o600);
  const raw=await file.readFile('utf8');let previous='0'.repeat(64),sequence=0,lastReport=null,lastTime=0,bytes=stat.size;
  for(const line of raw.split('\n').filter(Boolean)){
   let record;try{record=JSON.parse(line);}catch{throw error('REPAIR_AUDIT_INVALID');}
   const {hash,...value}=record;if(hash!==digest(value)||value.previous!==previous||value.sequence!==sequence+1||!['access.checked','service.started'].includes(value.action)||!Number.isFinite(Date.parse(value.at)))throw error('REPAIR_AUDIT_INVALID');
   if(value.action==='access.checked'){lastReport=publicAccessReport(value.report);lastTime=Date.parse(value.at);}
   previous=hash;sequence++;
  }
  let chain=Promise.resolve();
  const append=(action,data)=>{const promise=chain.then(async()=>{
   if(!['access.checked','service.started'].includes(action))throw error('REPAIR_AUDIT_INVALID');
   const report=action==='access.checked'?publicAccessReport(data):null;
   // Repeat checks still run, but the journal records changes or a daily heartbeat.
   if(report&&JSON.stringify(report)===JSON.stringify(lastReport)&&now()-lastTime<86400000)return null;
   const at=new Date(now()).toISOString(),value={sequence:sequence+1,previous,at,action,...(report?{report}:{}),...(action==='service.started'?{revision:sha(data?.revision)?data.revision:null,automation_enabled:false}: {})};
   const hash=digest(value),record={...value,hash},line=JSON.stringify(record)+'\n';if(bytes+Buffer.byteLength(line)>maxBytes)throw error('REPAIR_AUDIT_FULL');
   await file.writeFile(line);await file.sync();bytes+=Buffer.byteLength(line);previous=hash;sequence++;if(report){lastReport=report;lastTime=Date.parse(at);}return record;
  });chain=promise.catch(()=>{});return promise;};
  return {append,close:async()=>{await chain;await file.close();},get sequence(){return sequence;}};
 }catch(e){await file.close();throw e;}
}
