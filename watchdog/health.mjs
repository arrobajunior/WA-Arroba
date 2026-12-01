import http from 'node:http';import {pathToFileURL} from 'node:url';import {readFile,writeFile,rename,mkdir} from 'node:fs/promises';import path from 'node:path';
import {sendGuardEmail} from '../guard-email.mjs';import {smtpReady} from '../alert-email.mjs';
export function createAvailabilityMonitor({probe,notify,readState=async()=>null,saveState=async()=>{},now=Date.now,failures=3,successes=2,retryMs=600000}={}){
 let state={down:false,alerted:false,failed:0,passed:0,nextNotice:0,lastCheck:0},running=null;
 async function init(){const saved=await readState();if(saved&&typeof saved.down==='boolean'&&typeof saved.alerted==='boolean'&&Number.isFinite(saved.nextNotice))state={...state,down:saved.down,alerted:saved.alerted,nextNotice:saved.nextNotice};}
 async function check(){let ok=false;try{ok=await probe();}catch{}state.lastCheck=now();state.failed=ok?0:state.failed+1;state.passed=ok?state.passed+1:0;
  if(state.failed>=failures)state.down=true;if(state.passed>=successes)state.down=false;
  const kind=state.down&&!state.alerted?'unavailable':!state.down&&state.alerted?'available':null;
  if(kind&&now()>=state.nextNotice){try{await notify(kind);state.alerted=state.down;state.nextNotice=0;}catch{state.nextNotice=now()+retryMs;}}
  await saveState({down:state.down,alerted:state.alerted,nextNotice:state.nextNotice});return {...state};
 }
 function tick(){if(!running)running=check().finally(()=>running=null);return running;}
 return {init,tick,state:()=>({...state}),idle:async()=>running};
}
export async function runAvailabilityWatchdog(env=process.env){
 const url=new URL(env.WATCHDOG_TARGET||'');if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('INVALID_TARGET');
 let to=env.WATCHDOG_ALERT_EMAIL||'';const settingsToken=env.WATCHDOG_SETTINGS_TOKEN;if(settingsToken!==undefined&&!/^[a-f0-9]{64}$/.test(settingsToken))throw Error('INVALID_SETTINGS_TOKEN');if(!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(to)||!smtpReady())throw Error('WATCHDOG_ALERT_NOT_CONFIGURED');
 const dir=env.WATCHDOG_DATA_DIR||'/watchdog-data';await mkdir(dir,{recursive:true,mode:0o700});const file=path.join(dir,'availability.json');let stopped=false,timer,controller,lastAvailable,synced=false;
 const monitor=createAvailabilityMonitor({probe:async()=>{controller=new AbortController();try{const r=await fetch(new URL('/api/ready',url),{redirect:'error',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(10000)])});const data=r.ok?await r.json():null,available=r.ok&&data?.ok===true&&!data.maintenance;if(available!==lastAvailable){console.log('[watchdog] Aplicação alvo '+(available?'disponível.':'sem confirmação de disponibilidade.'));lastAvailable=available;}if(available&&settingsToken)try{const config=await fetch(new URL('/api/watchdog/settings',url),{redirect:'error',headers:{Authorization:'Bearer '+settingsToken},signal:AbortSignal.any([controller.signal,AbortSignal.timeout(10000)])});if(config.ok){const settings=await config.json();if(/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(settings.alert_email||'')){if(!synced||to!==settings.alert_email)console.log('[watchdog] Destinatário sincronizado com o cadastro administrativo.');to=settings.alert_email;synced=true;}}}catch{}return available;}finally{controller=null;}},notify:async kind=>{await sendGuardEmail({to,kind,publicUrl:url.origin});console.log('[watchdog] '+(kind==='unavailable'?'Alerta de indisponibilidade enviado.':'Recuperação de disponibilidade comunicada.'));},readState:async()=>{try{const saved=JSON.parse(await readFile(file,'utf8'));if(/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(saved.recipient||''))to=saved.recipient;return saved;}catch{return null;}},saveState:async state=>{const temp=file+'.tmp';await writeFile(temp,JSON.stringify({...state,recipient:to}),{mode:0o600});await rename(temp,file);}});
 await monitor.init();const tick=()=>{if(!stopped)void monitor.tick().catch(()=>console.error('[watchdog] Falha ao registrar verificação.'));};
 const server=http.createServer((req,res)=>{const ready=!stopped&&Date.now()-monitor.state().lastCheck<120000;res.writeHead(req.url==='/health'&&ready?200:503,{'Content-Type':'application/json'});res.end(JSON.stringify({ok:ready}));});
 const stop=async()=>{if(stopped)return;stopped=true;clearInterval(timer);controller?.abort();await monitor.idle();await new Promise(r=>server.close(r));};for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>void stop());
 server.listen(Number(env.PORT||3210),'0.0.0.0');tick();timer=setInterval(tick,30000);console.log('[watchdog] Monitor externo iniciado; intervalo de 30 segundos.');return {monitor,stop};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)runAvailabilityWatchdog().catch(()=>{console.error('[watchdog] Configuração inválida ou armazenamento indisponível.');process.exitCode=1;});
