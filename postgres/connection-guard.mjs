import {createHash,randomBytes} from 'node:crypto';
import {readFile,lstat,open,rename,unlink} from 'node:fs/promises';
import path from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {createPostgresInstanceActivity} from './instance-activity.mjs';
import {sendGuardEmail} from '../guard-email.mjs';

export const validVersion=v=>Array.isArray(v)&&v.length===3&&v[0]===2&&v[1]===3000&&Number.isInteger(v[2])&&v[2]>=100000&&v[2]<=2147483647;
export function classifyOutage(rows,total,{now=Date.now(),windowMs=120000,minAffected=3,ratio=.3}={}){
 const unique=new Map();
 for(const row of rows){const at=Date.parse(row.observed_at||row.opened_at);if(row.source!=='whatsapp'||row.resolved_at||!Number.isFinite(at)||at>now||now-at>windowMs)continue;unique.set(row.instance_id,row);}
 const affected=[...unique.values()].sort((a,b)=>a.id-b.id),threshold=Math.max(minAffected,Math.ceil(total*ratio));
 const protocolAffected=affected.filter(r=>r.last_code===405&&r.last_status==='disconnected'&&r.last_source==='whatsapp');return {mass:affected.length>=threshold,threshold,total,affected,protocolAffected,classification:protocolAffected.length>=threshold?'protocol_405':'unknown'};
}
// Fixed official source, bounded response, no arbitrary URLs or credential forwarding.
export async function fetchWhatsAppVersion({signal,fetcher=fetch}={}){
 const response=await fetcher('https://web.whatsapp.com/sw.js',{signal:AbortSignal.any([signal||new AbortController().signal,AbortSignal.timeout(10000)]),redirect:'error'});
 if(!response.ok||Number(response.headers.get('content-length')||0)>5000000)throw Error('VERSION_SOURCE_UNAVAILABLE');
 let text='',size=0;for await(const chunk of response.body){size+=chunk.length;if(size>5000000)throw Error('VERSION_RESPONSE_TOO_LARGE');text+=Buffer.from(chunk).toString('utf8');}
 const match=text.match(/\\?"client_revision\\?":\s*(\d+)/),version=[2,3000,Number(match?.[1])];if(!validVersion(version))throw Error('VERSION_SOURCE_INVALID');return version;
}
export async function readVerifiedProtocol(dataDir,baseline){
 if(!dataDir||!validVersion(baseline))return null;
 try{const file=path.join(dataDir,'wa-guard-protocol.json'),info=await lstat(file);if(!info.isFile()||info.isSymbolicLink()||(info.mode&0o077)||info.size>2048)return null;const saved=JSON.parse(await readFile(file,'utf8'));if(JSON.stringify(saved.baseline)!==JSON.stringify(baseline)||!validVersion(saved.version)||!Number.isFinite(Date.parse(saved.verified_at)))return null;return saved.version;}catch{return null;}
}
export async function saveVerifiedProtocol(dataDir,baseline,version,ownership,db){
 if(!dataDir||!validVersion(baseline)||!validVersion(version))throw Error('PROTOCOL_CACHE_UNAVAILABLE');await ownership.assert(db);
 const target=path.join(dataDir,'wa-guard-protocol.json'),temp=target+'.'+randomBytes(8).toString('hex');
 try{const f=await open(temp,'wx',0o600);try{await f.writeFile(JSON.stringify({baseline,version,verified_at:new Date().toISOString()}));await f.sync();}finally{await f.close();}await ownership.assert(db);await rename(temp,target);}finally{await unlink(temp).catch(()=>{});}
}
export function createConnectionGuard({db,ownership,transport,baselineVersion,dataDir,publicUrl,enabled=false,autoRecover=false,now=Date.now,intervalMs=30000,startupGraceMs=30000,windowMs=120000,cooldownMs=3600000,minAffected=3,ratio=.3,stableMs=30000,connectTimeoutMs=90000,stepDelayMs=5000,fetchVersion=fetchWhatsAppVersion,sendEmail=sendGuardEmail,saveProtocol=saveVerifiedProtocol,aiCenter}={}){
 const pending=new Set(),activity=createPostgresInstanceActivity(db,{now});let stopped=false,paused=false,timer,work=null,controller,startedAt=now();let view={enabled,auto_recover:autoRecover,state:enabled?'watching':'disabled',last_check:null};
 if(!ownership?.assert||!transport?.state)throw Error('GUARD_DEPENDENCIES_REQUIRED');
 const record=async(action,details,outcome='observed',request_id='')=>{await ownership.assert(db);return activity.record({action:'guard.'+action,outcome,request_id,details});};
 const check=async()=>{if(stopped||controller?.signal.aborted)throw Error('GUARD_STOPPED');await ownership.assert(db);};
 async function snapshot(age=windowMs){
  const eligible=await db.all('SELECT i.id FROM instances i JOIN users u ON u.id=i.owner_id WHERE i.active=1 AND u.active=1 AND i.first_connected_at IS NOT NULL');
  const rows=await db.all("SELECT c.id,c.instance_id,c.opened_at,c.resolved_at,c.source,(SELECT e.created_at FROM connection_incident_events e WHERE e.incident_id=c.id AND e.kind IN ('outage_opened','connection_update') ORDER BY e.id DESC LIMIT 1) AS observed_at,(SELECT e.details FROM connection_incident_events e WHERE e.incident_id=c.id AND e.kind IN ('outage_opened','connection_update') ORDER BY e.id DESC LIMIT 1) AS last_details FROM connection_incidents c JOIN instances i ON i.id=c.instance_id JOIN users u ON u.id=i.owner_id WHERE c.resolved_at IS NULL AND c.source='whatsapp' AND i.active=1 AND u.active=1 AND i.first_connected_at IS NOT NULL");
  return classifyOutage(rows.filter(r=>transport.state(r.instance_id).status!=='authenticated').map(r=>{let d={};try{d=JSON.parse(r.last_details||'{}');}catch{}return {...r,last_code:d.code,last_status:d.status,last_source:d.source};}),eligible.length,{now:now(),windowMs:age,minAffected,ratio});
 }
 async function eligible(id){
  const row=await db.get("SELECT (SELECT e.details FROM connection_incident_events e WHERE e.incident_id=c.id AND e.kind IN ('outage_opened','connection_update') ORDER BY e.id DESC LIMIT 1) AS details FROM connection_incidents c JOIN instances i ON i.id=c.instance_id JOIN users u ON u.id=i.owner_id WHERE c.instance_id=$1 AND c.resolved_at IS NULL AND c.source='whatsapp' AND i.active=1 AND u.active=1",[id]);let d={};try{d=JSON.parse(row?.details||'{}');}catch{}return d.code===405&&d.status==='disconnected'&&d.source==='whatsapp'&&transport.state(id).status==='disconnected';
 }
 async function notify(kind,details,run){
  const {alert_email:to}=(await db.get('SELECT alert_email FROM general_settings WHERE id=1'))||{};if(!to)return record('email_unconfigured',{kind},'failed',run);
  try{await sendEmail({to,kind,details,publicUrl});await record('email_sent',{kind},'success',run);}catch{await record('email_failed',{kind},'failed',run);}
 }
 function requestDiagnosis(runId,input){if(!aiCenter)return;void aiCenter.diagnose(runId,input).catch(()=>{});}
 async function waitStable(id){
  const deadline=now()+connectTimeoutMs;let stableSince=null;
  while(now()<deadline){await check();const row=await db.get('SELECT i.active,u.active AS owner_active FROM instances i JOIN users u ON u.id=i.owner_id WHERE i.id=$1',[id]);if(!row?.active||!row.owner_active)throw Error('RECOVERY_CANCELLED');const s=transport.state(id);if(s.status==='authenticated'){stableSince??=now();if(now()-stableSince>=stableMs)return;}else{stableSince=null;if(['qr','disabled','disconnecting'].includes(s.status)||s.status==='disconnected')throw Error('RECOVERY_REQUIRES_INTERVENTION');}await delay(1000,undefined,{signal:controller.signal});}
  throw Error('RECOVERY_TIMEOUT');
 }
 async function run(){
  if(!enabled||stopped||now()-startedAt<startupGraceMs)return;await ownership.assert(db);view.last_check=new Date(now()).toISOString();
  await refreshPolicy();const episode=await snapshot();if(!episode.mass){view.state='watching';return;}
  const last=await db.get("SELECT created_at FROM instance_activity WHERE action='guard.detected' ORDER BY id DESC LIMIT 1"),fresh=!last||now()-Date.parse(last.created_at)>=cooldownMs;
  const runId=createHash('sha256').update(episode.affected.map(r=>r.id).join(',')).digest('hex').slice(0,24),details={classification:episode.classification,affected:episode.affected.length,total:episode.total,threshold:episode.threshold,incident_ids:episode.affected.map(r=>r.id)};
  if(fresh)await record('detected',details,'observed',runId);view={...view,state:'diagnosing',incident:runId,affected:details.affected,classification:details.classification};if(fresh)await notify('detected',details,runId);await check();
  if(!autoRecover||paused||episode.classification!=='protocol_405'){view.state='needs_attention';if(fresh)await record('stopped',{reason:autoRecover?'UNKNOWN_PATTERN':'AUTORECOVERY_DISABLED'},'observed',runId);if(!paused&&episode.classification==='unknown')requestDiagnosis(runId,{...details,reason:'UNKNOWN_PATTERN',protocol:transport.protocolVersion?.(),error_codes:episode.affected.map(r=>r.last_code)});return;}
  if(episode.protocolAffected.filter(r=>transport.state(r.instance_id).status==='disconnected').length<episode.threshold){view.state='diagnosing';return;}
  const previousAttempt=await db.get("SELECT created_at FROM instance_activity WHERE action='guard.recovery_started' ORDER BY id DESC LIMIT 1");if(previousAttempt&&now()-Date.parse(previousAttempt.created_at)<cooldownMs)return;await record('recovery_started',details,'requested',runId);
  const current=transport.protocolVersion(),candidate=await fetchVersion({signal:controller.signal});await check();
  if(!validVersion(candidate)||!validVersion(current)||candidate[2]<=current[2]){view.state='needs_attention';await record('stopped',{reason:'NO_NEWER_VERSION'},'observed',runId);await notify('stopped',{reason:'NO_NEWER_VERSION'},runId);requestDiagnosis(runId,{...details,reason:'NO_NEWER_VERSION',protocol:current,error_codes:[405]});return;}
  const ids=episode.protocolAffected.filter(r=>transport.state(r.instance_id).status==='disconnected').map(r=>r.instance_id),canary=ids.find(id=>transport.state(id).status==='disconnected');if(!canary||!await eligible(canary))throw Error('RECOVERY_CANCELLED');
  await record('canary_started',{instance_id:canary,from_version:current,to_version:candidate},'requested',runId);view.state='testing';
  await check();pending.add(canary);await transport.recoverProtocol(canary,candidate);await waitStable(canary);await record('canary_passed',{instance_id:canary,version:candidate,stable_seconds:stableMs/1000},'success',runId);
  // Persist before promotion. A restart uses only the verified candidate matching the configured baseline.
  await check();await saveProtocol(dataDir,baselineVersion,candidate,ownership,db);await check();transport.setProtocolVersion(candidate);await transport.releaseRecovery?.(canary);pending.delete(canary);view.state='recovering';let recovered=1;
  const older=(await snapshot(900000)).protocolAffected.filter(r=>transport.state(r.instance_id).status==='disconnected').map(r=>r.instance_id),cohort=[...new Set([...ids,...older])];
  for(const id of cohort.filter(id=>id!==canary)){
   await check();if(transport.state(canary).status!=='authenticated')throw Error('CANARY_LOST_CONNECTION');
   await delay(stepDelayMs,undefined,{signal:controller.signal});if(!await eligible(id)){if(transport.state(id).status==='authenticated')continue;throw Error('RECOVERY_CANCELLED');}
   await record('reconnect_started',{instance_id:id,version:candidate},'requested',runId);pending.add(id);await transport.recoverProtocol(id,candidate);await waitStable(id);await transport.releaseRecovery?.(id);pending.delete(id);recovered++;await record('reconnect_passed',{instance_id:id},'success',runId);
  }
  view.state='recovered';await record('recovered',{recovered,version:candidate},'success',runId);await notify('recovered',{recovered,version:candidate},runId);
 }
 function tick(){if(work)return work;if(stopped||!enabled)return Promise.resolve();controller=new AbortController();work=run().catch(async()=>{for(const id of pending)try{await transport.cancelRecovery?.(id,{disableReconnect:!stopped});}catch{}pending.clear();view.state=stopped?'stopped':'needs_attention';if(!stopped&&ownership.active()){try{await record('failed',{reason:'RECOVERY_STOPPED'},'failed',view.incident||'');await notify('stopped',{reason:'RECOVERY_STOPPED'},view.incident||'');if(view.incident&&!paused)requestDiagnosis(view.incident,{classification:view.classification,affected:view.affected,reason:'RECOVERY_STOPPED',protocol:transport.protocolVersion?.()});}catch{}}}).finally(()=>{work=null;});return work;}
 async function refreshPolicy(){const row=await db.get("SELECT details FROM instance_activity WHERE action='guard.policy' ORDER BY id DESC LIMIT 1");try{paused=JSON.parse(row?.details||'{}').paused===true;}catch{paused=true;}view.auto_recover=autoRecover&&!paused;view.paused=paused;}
 async function setPaused(value,actor){if(typeof value!=='boolean'||actor?.role!=='admin'||!actor.active)throw Error('GUARD_ADMIN_REQUIRED');await ownership.assert(db);await activity.record({actor:activity.userActor(actor),action:'guard.policy',outcome:'success',source:'panel',details:{paused:value}});paused=value;view.paused=paused;view.auto_recover=autoRecover&&!paused;if(paused)controller?.abort();return view;}
 function start(){if(enabled&&!timer&&!stopped){timer=setInterval(()=>void tick(),intervalMs);timer.unref();}}
 async function close(){stopped=true;clearInterval(timer);controller?.abort();await work;}
 return {start,tick,close,refreshPolicy,setPaused,status:()=>({...view,version:transport.protocolVersion?.()})};
}
