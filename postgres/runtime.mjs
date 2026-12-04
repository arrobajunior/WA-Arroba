import {readFile,lstat} from 'node:fs/promises';
import {createPostgresApp} from './server.mjs';
import {HOMOLOG_ENV,homologTransportPolicy,assertHomolog} from './homolog-policy.mjs';
import {INSPECTION_ORIGIN} from '../automation/inspection-protocol.mjs';
import {readVerifiedProtocol} from './connection-guard.mjs';
import {postgresPoolOptions} from './database.mjs';
import {peerReceiptPin} from './peer-receipt.mjs';

const invalid=()=>{throw Error('INVALID_POSTGRES_RUNTIME_CONFIG');};
export async function postgresRuntimeConfig(env){
  if(env.PG_RUNTIME_ENABLED!=='true')throw Error('POSTGRES_RUNTIME_NOT_ENABLED');
  const integer=(name,fallback,min,max)=>{const raw=env[name]??String(fallback);if(!/^\d+$/.test(raw))invalid();const value=Number(raw);if(!Number.isSafeInteger(value)||value<min||value>max)invalid();return value;};
  const port=integer('PORT',3210,1,65535),host=env.HOST||'127.0.0.1';
  if(!host||/[\s/]/.test(host))invalid();
  let url;try{url=new URL(env.PUBLIC_URL);}catch{invalid();}
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.pathname!=='/'||url.search||url.hash)invalid();
  let fileConfig;
  if(env.PG_RUNTIME_CONFIG_FILE){
    try{const info=await lstat(env.PG_RUNTIME_CONFIG_FILE);if(!info.isFile()||(info.mode&0o077)!==0)invalid();fileConfig=JSON.parse(await readFile(env.PG_RUNTIME_CONFIG_FILE,'utf8'));if(!fileConfig||typeof fileConfig.databaseUrl!=='string'||typeof fileConfig.schema!=='string'||Object.keys(fileConfig).some(k=>!['databaseUrl','schema'].includes(k)))invalid();if(env.PG_SCHEMA&&env.PG_SCHEMA!==fileConfig.schema)invalid();}catch{throw Error('POSTGRES_RUNTIME_FILE_INVALID');}
  }
  const databaseUrl=fileConfig?fileConfig.databaseUrl:env.DATABASE_URL;
  const schema=env.PG_SCHEMA||fileConfig?.schema||'wa_app';if(!/^wa_(app|rehearsal_[a-z0-9_]{1,40})$/.test(schema))invalid();
  if(env.PG_RESTORE_CONNECTIONS!==undefined&&!['true','false'].includes(env.PG_RESTORE_CONNECTIONS))invalid();
  const max=integer('PG_POOL_MAX',10,1,30),perOwnerLimit=integer('PG_INSTANCE_LIMIT',50,1,10000);
  let waVersion;if(env.WA_WEB_VERSION!==undefined){if(!/^2\.3000\.[1-9]\d{5,9}$/.test(env.WA_WEB_VERSION))invalid();waVersion=env.WA_WEB_VERSION.split('.').map(Number);if(waVersion[2]>2147483647)invalid();}
  for(const key of ['WA_GUARD_ENABLED','WA_GUARD_AUTO_RECOVER','WA_AI_ENABLED'])if(env[key]!==undefined&&!['true','false'].includes(env[key]))invalid();
  if(env.WA_WATCHDOG_TOKEN!==undefined&&!/^[a-f0-9]{64}$/.test(env.WA_WATCHDOG_TOKEN))invalid();
  const guardEnabled=env.WA_GUARD_ENABLED==='true',guardAuto=env.WA_GUARD_AUTO_RECOVER==='true',baselineVersion=waVersion&&[...waVersion];if(guardAuto&&(!guardEnabled||!waVersion||!env.DATA_DIR))invalid();
  if(guardEnabled){const saved=await readVerifiedProtocol(env.DATA_DIR,waVersion);if(saved)waVersion=saved;}
  if(env.OPENAI_DIAGNOSTIC_MODEL!==undefined&&!/^[a-zA-Z0-9._-]{1,80}$/.test(env.OPENAI_DIAGNOSTIC_MODEL))invalid();
  if(env.REPAIR_INSPECTIONS_ENABLED!==undefined&&!['true','false'].includes(env.REPAIR_INSPECTIONS_ENABLED))invalid();
  const inspections=env.REPAIR_INSPECTIONS_ENABLED==='true';if(inspections){assertHomolog(env);if(url.origin!==INSPECTION_ORIGIN||!/^[a-f0-9]{64}$/.test(env.REPAIR_BRIDGE_SECRET||''))invalid();}
  if(env.PROBE_PEER_ENABLED!==undefined&&!['true','false'].includes(env.PROBE_PEER_ENABLED))invalid();
  const peer=env.PROBE_PEER_ENABLED==='true';if(peer){assertHomolog(env);if(url.origin!==INSPECTION_ORIGIN||!/^[a-f0-9]{64}$/.test(env.PEER_BRIDGE_SECRET||'')||env.PEER_BRIDGE_SECRET===env.REPAIR_BRIDGE_SECRET)invalid();}
  let crossProbe;
  const probeFields=['HOMOLOG_PROBE_INSTANCE_ID','HOMOLOG_PROBE_SENDER_PHONE','HOMOLOG_PROBE_RECEIVER_PHONE'];
  if(probeFields.some(k=>env[k]!==undefined)){
   assertHomolog(env);if(!peer||!/^[a-f0-9]{8}$/.test(env.HOMOLOG_PROBE_INSTANCE_ID||''))invalid();
   const sender=env.HOMOLOG_PROBE_SENDER_PHONE,receiver=env.HOMOLOG_PROBE_RECEIVER_PHONE,allowed=new Set((env.HOMOLOG_TEST_PHONES||'').split(','));
   if(!/^\d{6,20}$/.test(sender||'')||!/^\d{6,20}$/.test(receiver||'')||sender===receiver||!allowed.has(sender)||!allowed.has(receiver))invalid();
   crossProbe={instanceId:env.HOMOLOG_PROBE_INSTANCE_ID,sender,receiver};
  }
  const receiptKeys=['HOMOLOG_PEER_PUBLIC_KEY_BASE64','HOMOLOG_PEER_KEY_ID','HOMOLOG_PEER_EXPECTED_REVISION'];let receiptPin;
  if(receiptKeys.some(k=>env[k]!==undefined)){
   assertHomolog(env);if(!peer||!crossProbe||!receiptKeys.every(k=>typeof env[k]==='string'&&env[k]))invalid();
   try{const encoded=env.HOMOLOG_PEER_PUBLIC_KEY_BASE64;if(encoded.length>300||Buffer.from(encoded,'base64').toString('base64')!==encoded)invalid();receiptPin=peerReceiptPin({publicKey:Buffer.from(encoded,'base64').toString('utf8'),keyId:env.HOMOLOG_PEER_KEY_ID,peerRevision:env.HOMOLOG_PEER_EXPECTED_REVISION});}catch{invalid();}
  }
  if(env.HOMOLOG_CI_BRANCH!==undefined){assertHomolog(env);if(!['homolog/central-ia','preparacao/coletor-recibos','preparacao/imagem-promovivel'].includes(env.HOMOLOG_CI_BRANCH))invalid();}
  let ssl;if(env.PG_CA_FILE){try{ssl={ca:await readFile(env.PG_CA_FILE,'utf8')};}catch{throw Error('POSTGRES_CA_UNAVAILABLE');}if(!ssl.ca.trim())invalid();}
  // Validate before constructing the application; never log the input URL/key or filesystem errors.
  postgresPoolOptions({databaseUrl,max,ssl});
  if(!env.DATA_DIR&&!env.PERSISTENCE_KEY_BASE64)throw Error('MASTER_KEY_REQUIRED');
  return {host,port,options:{publicUrl:url.origin,restoreConnections:env.PG_RESTORE_CONNECTIONS==='true',perOwnerLimit,peerOptions:{enabled:peer,secret:peer?env.PEER_BRIDGE_SECRET:undefined,crossProbe,receiptPin},inspectionOptions:{enabled:inspections,secret:inspections?env.REPAIR_BRIDGE_SECRET:undefined},ciOptions:{sourceSha:env.RAILWAY_ENVIRONMENT_ID===HOMOLOG_ENV?env.RAILWAY_GIT_COMMIT_SHA:undefined,sourceBranch:env.HOMOLOG_CI_BRANCH},watchdogToken:env.WA_WATCHDOG_TOKEN,aiOptions:{enabled:env.WA_AI_ENABLED==='true',apiKey:env.OPEN_AI_KEY,model:env.OPENAI_DIAGNOSTIC_MODEL},guardOptions:{enabled:guardEnabled,autoRecover:guardAuto,baselineVersion,dataDir:env.DATA_DIR},transportOptions:{...(crossProbe?{probeTarget:crossProbe}:{}),...(waVersion?{waVersion}:{}),...(env.RAILWAY_ENVIRONMENT_ID===HOMOLOG_ENV?homologTransportPolicy(env):{})},storeOptions:{databaseUrl,schema,max,ssl,dataDir:env.DATA_DIR,keyBase64:env.PERSISTENCE_KEY_BASE64}}};
}

// Signals are registered before async startup. A signal during startup waits for the
// acquired resources to be returned, then drains them without opening the listener.
export async function runPostgresRuntime({env=process.env,processObject=process,createApp=createPostgresApp,log=console,monitorMs=1000}={}){
  let server,timer,stopping=false,stopPromise,requested=false,startupDone;
  const startup=new Promise(resolve=>startupDone=resolve);
  const report=()=>log.error('[postgres] Falha no serviço. Consulte a configuração e a disponibilidade do banco.');
  const remove=()=>{clearInterval(timer);for(const signal of ['SIGINT','SIGTERM'])processObject.removeListener(signal,onSignal);};
  function stop(failed=false){
    requested=true;if(failed)processObject.exitCode=1;
    if(stopPromise)return stopPromise;
    stopPromise=(async()=>{await startup;stopping=true;clearInterval(timer);try{await server?.shutdown();}catch{processObject.exitCode=1;report();}finally{remove();}})();return stopPromise;
  }
  const onSignal=()=>{void stop();};
  for(const signal of ['SIGINT','SIGTERM'])processObject.on(signal,onSignal);
  try{
    const config=await postgresRuntimeConfig(env);if(config.options.transportOptions.waVersion)log.info('[whatsapp] Versão de protocolo configurada: '+config.options.transportOptions.waVersion.join('.'));server=await createApp(config.options);
    if(requested){startupDone();await stop();return {server,stop};}
    await new Promise((resolve,reject)=>{
      const failed=error=>{server.removeListener('listening',ready);reject(error);};
      const ready=()=>{server.removeListener('error',failed);resolve();};
      server.once('error',failed);server.once('listening',ready);server.listen(config.port,config.host);
    });
    startupDone();
    server.on('error',()=>{report();void stop(true);});
    if(requested){await stop();return {server,stop};}
    timer=setInterval(()=>{if(!stopping&&!server.readiness()){report();void stop(true);}},monitorMs);timer.unref();
    log.info('[postgres] Serviço iniciado.');return {server,stop};
  }catch{startupDone();processObject.exitCode=1;report();await stop(true);return {server,stop};}
}
