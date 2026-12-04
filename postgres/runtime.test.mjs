import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter,once} from 'node:events';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {postgresRuntimeConfig,runPostgresRuntime} from './runtime.mjs';
const env={PG_RUNTIME_ENABLED:'true',DATABASE_URL:'postgres://synthetic:secret@localhost/test',PUBLIC_URL:'http://localhost:3210',DATA_DIR:'/synthetic/key'};
const logger=()=>({messages:[],info(value){this.messages.push(value);},error(value){this.messages.push(value);}});
test('peer proxy is opt-in only in exact HOMOLOG and requires a distinct bridge secret',async()=>{
 const cfg={...env,PROBE_PEER_ENABLED:'true',PEER_BRIDGE_SECRET:'b'.repeat(64),PUBLIC_URL:'https://wa-homolog-homolog.up.railway.app',DATA_DIR:'/app/data',RAILWAY_ENVIRONMENT_ID:'a85be781-cc85-4f7d-91f5-da9d00c7c417',RAILWAY_SERVICE_ID:'7648aac8-b2b6-4411-8e15-5bb79b894a2b',WA_RUNTIME_MODE:'homolog'};
 assert.equal((await postgresRuntimeConfig(cfg)).options.peerOptions.enabled,true);
 for(const patch of [{RAILWAY_ENVIRONMENT_ID:'production'},{PEER_BRIDGE_SECRET:undefined},{REPAIR_BRIDGE_SECRET:'b'.repeat(64)},{PROBE_PEER_ENABLED:'yes'}])await assert.rejects(postgresRuntimeConfig({...cfg,...patch}));
 assert.equal((await postgresRuntimeConfig(env)).options.peerOptions.enabled,false);
});
test('inspection bridge cannot be enabled outside exact HOMOLOG context or without its own secret',async()=>{
 const cfg={...env,REPAIR_INSPECTIONS_ENABLED:'true',REPAIR_BRIDGE_SECRET:'a'.repeat(64),PUBLIC_URL:'https://wa-homolog-homolog.up.railway.app',DATA_DIR:'/app/data',RAILWAY_ENVIRONMENT_ID:'a85be781-cc85-4f7d-91f5-da9d00c7c417',RAILWAY_SERVICE_ID:'7648aac8-b2b6-4411-8e15-5bb79b894a2b',WA_RUNTIME_MODE:'homolog'};
 assert.equal((await postgresRuntimeConfig(cfg)).options.inspectionOptions.enabled,true);
 for(const patch of [{RAILWAY_ENVIRONMENT_ID:'production'},{RAILWAY_SERVICE_ID:'other'},{WA_RUNTIME_MODE:'production'},{REPAIR_BRIDGE_SECRET:undefined},{PUBLIC_URL:'https://other.invalid'},{REPAIR_INSPECTIONS_ENABLED:'yes'}])await assert.rejects(postgresRuntimeConfig({...cfg,...patch}));
});
function fake(){const server=new EventEmitter();let closes=0;server.listen=()=>queueMicrotask(()=>server.emit('listening'));server.shutdown=async()=>{closes++;};server.readiness=()=>true;return {server,closes:()=>closes};}
test('runtime requires explicit activation and validates TLS, origin, limits and key without enabling restoration by default',async()=>{
 await assert.rejects(postgresRuntimeConfig({...env,PG_RUNTIME_ENABLED:undefined}),/NOT_ENABLED/);
 const c=await postgresRuntimeConfig(env);assert.equal(c.options.restoreConnections,false);assert.equal(c.options.storeOptions.max,10);
 assert.equal((await postgresRuntimeConfig({...env,PG_RESTORE_CONNECTIONS:'true'})).options.restoreConnections,true);
 for(const change of [{PORT:'0'},{PG_POOL_MAX:'31'},{PG_INSTANCE_LIMIT:'0'},{PG_RESTORE_CONNECTIONS:'yes'},{PUBLIC_URL:'https://example.test/path'},{PG_SCHEMA:'public'},{DATABASE_URL:env.DATABASE_URL+'?sslmode=disable'},{DATA_DIR:undefined}])await assert.rejects(postgresRuntimeConfig({...env,...change}));
});
test('signals during async startup wait and close exactly once without listening',async()=>{
 const proc=new EventEmitter(),f=fake(),log=logger();let release,entered;const gate=new Promise(r=>release=r),started=new Promise(r=>entered=r);let listened=false;f.server.listen=()=>listened=true;
 const run=runPostgresRuntime({env,processObject:proc,log,createApp:async()=>{entered();await gate;return f.server;}});await started;proc.emit('SIGTERM');proc.emit('SIGINT');release();await run;
 assert.equal(listened,false);assert.equal(f.closes(),1);assert.equal(proc.listenerCount('SIGTERM'),0);
});
test('listen errors redact secrets and drain the constructed server',async()=>{
 const proc=new EventEmitter(),f=fake(),log=logger();f.server.listen=()=>queueMicrotask(()=>f.server.emit('error',Error('secret password and payload')));
 await runPostgresRuntime({env,processObject:proc,log,createApp:async()=>f.server});assert.equal(proc.exitCode,1);assert.equal(f.closes(),1);assert.ok(!JSON.stringify(log.messages).includes('secret'));
});
test('runtime supervises loss of readiness and repeated signals never force duplicate shutdown',async()=>{
 const proc=new EventEmitter(),f=fake(),log=logger();let done;const closed=new Promise(r=>done=r);f.server.readiness=()=>false;f.server.shutdown=async()=>done();
 const running=await runPostgresRuntime({env,processObject:proc,log,createApp:async()=>f.server,monitorMs:10});
 const keep=setTimeout(()=>{},1000);await closed;clearTimeout(keep);await running.stop();assert.equal(proc.exitCode,1);assert.equal(proc.listenerCount('SIGINT'),0);
});
test('signal while listen is pending waits until listener can be safely shut down',async()=>{
 const proc=new EventEmitter(),f=fake();let begin;const pending=new Promise(r=>begin=r);f.server.listen=()=>begin();
 const run=runPostgresRuntime({env,processObject:proc,log:logger(),createApp:async()=>f.server});await pending;proc.emit('SIGTERM');assert.equal(f.closes(),0);f.server.emit('listening');await run;assert.equal(f.closes(),1);
});
test('real occupied TCP port produces clean runtime failure without retaining listener or signals',async()=>{
 const occupied=http.createServer();occupied.listen(0,'127.0.0.1');await once(occupied,'listening');
 try{const proc=new EventEmitter(),server=http.createServer();let closed=false;server.readiness=()=>true;server.shutdown=async()=>{closed=true;if(server.listening)await new Promise(r=>server.close(r));};
 await runPostgresRuntime({env:{...env,HOST:'127.0.0.1',PORT:String(occupied.address().port)},processObject:proc,log:logger(),createApp:async()=>server});assert.equal(proc.exitCode,1);assert.equal(closed,true);assert.equal(server.listening,false);
 }finally{await new Promise(r=>occupied.close(r));}
});
test('executable with only DATABASE_URL exits safely before database access and never prints secrets',async()=>{
 const child=spawn(process.execPath,['scripts/start-postgres.mjs'],{env:{PATH:process.env.PATH,DATABASE_URL:env.DATABASE_URL},stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',c=>output+=c);child.stderr.on('data',c=>output+=c);const [code]=await once(child,'exit');assert.equal(code,1);assert.match(output,/Falha no serviço/);assert.ok(!output.includes('secret'));
});

test('real child process listens and SIGTERM drains before natural exit without forced process.exit',async()=>{
 const script=`import http from 'node:http';import {runPostgresRuntime} from './postgres/runtime.mjs';await runPostgresRuntime({env:${JSON.stringify(env)},createApp:async()=>{const s=http.createServer((q,r)=>r.end('synthetic'));const listen=s.listen.bind(s);s.listen=()=>listen(0,'127.0.0.1');s.readiness=()=>true;s.shutdown=async()=>{await new Promise(r=>s.close(r));console.log('SYNTHETIC_DRAINED');};return s;}});`;
 const child=spawn(process.execPath,['--input-type=module','-e',script],{stdio:['ignore','pipe','pipe']});let output='';
 const ready=new Promise((resolve,reject)=>{child.stdout.on('data',c=>{output+=c;if(output.includes('Serviço iniciado'))resolve();});child.on('error',reject);child.on('exit',()=>{if(!output.includes('Serviço iniciado'))reject(Error('CHILD_START_FAILED'));});});
 const exit=once(child,'exit');await ready;child.kill('SIGTERM');const [code,signal]=await exit;assert.equal(code,0);assert.equal(signal,null);assert.match(output,/SYNTHETIC_DRAINED/);
});

test('separate Docker recipe includes runtime relative import closure and leaves legacy default untouched',async()=>{
 const {readFile}=await import('node:fs/promises');const path=await import('node:path');
 const docker=await readFile('Dockerfile.postgres','utf8'),legacy=await readFile('Dockerfile','utf8'),pkg=JSON.parse(await readFile('package.json','utf8'));assert.match(legacy,/CMD \["node", "server.mjs"\]/);assert.equal(pkg.scripts.start,'node server.mjs');assert.match(docker,/CMD \["node", "scripts\/start-postgres.mjs"\]/);
 const copied=new Set();for(const line of docker.split('\n'))if(line.startsWith('COPY ')){const parts=line.split(/\s+/).slice(1).filter(x=>!x.startsWith('--'));for(const source of parts.slice(0,-1))copied.add(source);}
 const visited=new Set();async function visit(file){if(visited.has(file))return;visited.add(file);assert.ok(copied.has(file),'Missing build source: '+file);const code=await readFile(file,'utf8');for(const match of code.matchAll(/(?:from\s*|import\s*(?:\(\s*)?)['"](\.[^'"]+)['"]/g)){const dep=path.posix.normalize(path.posix.join(path.posix.dirname(file),match[1]));await visit(dep);}}
 await visit('scripts/start-postgres.mjs');assert.ok(copied.has('postgres/transfer.mjs'));assert.ok(copied.has('postgres/schema.sql'));assert.ok(copied.has('postgres/invariants.sql'));assert.ok(copied.has('postgres/manifest.json'));assert.ok(copied.has('public'));assert.ok(![...copied].some(p=>p.includes('test-fixture')));
});

test('restricted credential file overrides admin environment URL and refuses insecure files or schema mismatch',async()=>{
 const {mkdtemp,writeFile,chmod,rm}=await import('node:fs/promises');const {tmpdir}=await import('node:os');const path=await import('node:path');const dir=await mkdtemp(path.join(tmpdir(),'wa-config-')),file=path.join(dir,'runtime.json');
 try{await writeFile(file,JSON.stringify({databaseUrl:'postgres://restricted:synthetic@localhost/test',schema:'wa_app'}),{mode:0o600});
 const result=await postgresRuntimeConfig({...env,PG_RUNTIME_CONFIG_FILE:file});assert.equal(new URL(result.options.storeOptions.databaseUrl).username,'restricted');
 await assert.rejects(postgresRuntimeConfig({...env,PG_RUNTIME_CONFIG_FILE:file,PG_SCHEMA:'wa_rehearsal_other'}));await chmod(file,0o644);await assert.rejects(postgresRuntimeConfig({...env,PG_RUNTIME_CONFIG_FILE:file}));
 }finally{await rm(dir,{recursive:true,force:true});}
});

test('maintenance subprocess stays healthy but blocks API and readiness, then exits cleanly on SIGTERM',async()=>{
 const probe=http.createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');const port=probe.address().port;await new Promise(r=>probe.close(r));
 const child=spawn(process.execPath,['scripts/start-postgres.mjs'],{env:{PATH:process.env.PATH,PG_RUNTIME_ENABLED:'true',PG_MAINTENANCE:'true',HOST:'127.0.0.1',PORT:String(port)},stdio:['ignore','pipe','pipe']});const ended=once(child,'exit');
 try{await new Promise((resolve,reject)=>{child.stdout.on('data',c=>{if(String(c).includes('Ativa'))resolve();});child.on('error',reject);child.on('exit',()=>reject(Error('MAINTENANCE_EARLY_EXIT')));});
 assert.deepEqual(await(await fetch(`http://127.0.0.1:${port}/api/maintenance`)).json(),{maintenance:true});assert.equal((await fetch(`http://127.0.0.1:${port}/api/health`)).status,200);for(const route of ['/api/ready','/api/dashboard','/instanceaaaa1111/messages/chat'])assert.equal((await fetch(`http://127.0.0.1:${port}${route}`)).status,503);
 }finally{child.kill('SIGTERM');const [code]=await ended;assert.equal(code,0);}
});


test('WA protocol override is explicit and validated before constructing the application',async()=>{
 const base=await postgresRuntimeConfig(env);assert.deepEqual(base.options.transportOptions,{});
 const config=await postgresRuntimeConfig({...env,WA_WEB_VERSION:'2.3000.1056670190'});assert.deepEqual(config.options.transportOptions.waVersion,[2,3000,1056670190]);
 for(const version of ['', 'latest','2,3000,1056670190','2.3000.1','3.3000.1056670190','2.3000.9999999999','2.3000.1056670190\n'])await assert.rejects(postgresRuntimeConfig({...env,WA_WEB_VERSION:version}),/INVALID_POSTGRES_RUNTIME_CONFIG/);
 const proc=new EventEmitter(),f=fake(),log=logger();let received;
 const runtime=await runPostgresRuntime({env:{...env,WA_WEB_VERSION:'2.3000.1056670190'},processObject:proc,log,createApp:async options=>{received=options.transportOptions;return f.server;}});
 assert.deepEqual(received,{waVersion:[2,3000,1056670190]});assert.ok(log.messages.some(m=>m.includes('2.3000.1056670190')));await runtime.stop();
});


test('guard flags require explicit activation, data directory and pinned baseline for automatic changes',async()=>{
 const value=await postgresRuntimeConfig({...env,WA_GUARD_ENABLED:'true',WA_GUARD_AUTO_RECOVER:'true',WA_WEB_VERSION:'2.3000.1056670190'});assert.equal(value.options.guardOptions.enabled,true);assert.equal(value.options.guardOptions.autoRecover,true);assert.deepEqual(value.options.guardOptions.baselineVersion,[2,3000,1056670190]);
 for(const change of [{WA_GUARD_ENABLED:'yes'},{WA_GUARD_AUTO_RECOVER:'true'},{WA_GUARD_ENABLED:'true',WA_GUARD_AUTO_RECOVER:'true'}])await assert.rejects(postgresRuntimeConfig({...env,...change}));
});

test('diagnostic key uses exact OPEN_AI_KEY name, needs explicit activation and never enables code/deploy',async()=>{
 const cfg=await postgresRuntimeConfig({...env,OPEN_AI_KEY:'synthetic-only'});assert.equal(cfg.options.aiOptions.apiKey,'synthetic-only');assert.equal(cfg.options.aiOptions.enabled,false);
 const enabled=await postgresRuntimeConfig({...env,OPEN_AI_KEY:'synthetic-only',WA_AI_ENABLED:'true'});assert.equal(enabled.options.aiOptions.enabled,true);
 await assert.rejects(postgresRuntimeConfig({...env,WA_AI_ENABLED:'yes'}));await assert.rejects(postgresRuntimeConfig({...env,OPENAI_DIAGNOSTIC_MODEL:'https://untrusted.test'}));
});
test('cross-account target is complete, distinct, allowlisted and confined to exact HOMOLOG',async()=>{
 const cfg={...env,PROBE_PEER_ENABLED:'true',PEER_BRIDGE_SECRET:'b'.repeat(64),PUBLIC_URL:'https://wa-homolog-homolog.up.railway.app',DATA_DIR:'/app/data',RAILWAY_ENVIRONMENT_ID:'a85be781-cc85-4f7d-91f5-da9d00c7c417',RAILWAY_SERVICE_ID:'7648aac8-b2b6-4411-8e15-5bb79b894a2b',WA_RUNTIME_MODE:'homolog',HOMOLOG_TEST_PHONES:'15550000000,15551111111',HOMOLOG_PROBE_INSTANCE_ID:'eeee0001',HOMOLOG_PROBE_SENDER_PHONE:'15550000000',HOMOLOG_PROBE_RECEIVER_PHONE:'15551111111'};
 const result=await postgresRuntimeConfig(cfg);assert.equal(result.options.peerOptions.crossProbe.instanceId,'eeee0001');assert.equal(result.options.transportOptions.probeTarget.receiver,'15551111111');
 for(const patch of [{RAILWAY_ENVIRONMENT_ID:'production'},{PROBE_PEER_ENABLED:'false'},{HOMOLOG_PROBE_INSTANCE_ID:undefined},{HOMOLOG_PROBE_RECEIVER_PHONE:'15550000000'},{HOMOLOG_TEST_PHONES:'15550000000'}])await assert.rejects(postgresRuntimeConfig({...cfg,...patch}));
});

test('receipt trust anchor requires exact HOMOLOG, cross-account context and complete matching public-key pin',async()=>{
 const {generateKeyPairSync}=await import('node:crypto'),{observationKeyId}=await import('../automation/peer-observation.mjs');const key=generateKeyPairSync('ed25519').publicKey.export({type:'spki',format:'pem'});
 const cfg={...env,PROBE_PEER_ENABLED:'true',PEER_BRIDGE_SECRET:'b'.repeat(64),PUBLIC_URL:'https://wa-homolog-homolog.up.railway.app',DATA_DIR:'/app/data',RAILWAY_ENVIRONMENT_ID:'a85be781-cc85-4f7d-91f5-da9d00c7c417',RAILWAY_SERVICE_ID:'7648aac8-b2b6-4411-8e15-5bb79b894a2b',WA_RUNTIME_MODE:'homolog',HOMOLOG_TEST_PHONES:'15550000000,15551111111',HOMOLOG_PROBE_INSTANCE_ID:'6abb881f',HOMOLOG_PROBE_SENDER_PHONE:'15550000000',HOMOLOG_PROBE_RECEIVER_PHONE:'15551111111',HOMOLOG_PEER_PUBLIC_KEY_BASE64:Buffer.from(key).toString('base64'),HOMOLOG_PEER_KEY_ID:observationKeyId(key),HOMOLOG_PEER_EXPECTED_REVISION:'c'.repeat(40),HOMOLOG_CI_BRANCH:'preparacao/coletor-recibos'};
 const options=(await postgresRuntimeConfig(cfg)).options;assert.equal(options.peerOptions.receiptPin.keyId,cfg.HOMOLOG_PEER_KEY_ID);assert.equal(options.ciOptions.sourceBranch,'preparacao/coletor-recibos');
 assert.equal((await postgresRuntimeConfig({...cfg,HOMOLOG_CI_BRANCH:'preparacao/imagem-promovivel'})).options.ciOptions.sourceBranch,'preparacao/imagem-promovivel');
 for(const patch of [{RAILWAY_ENVIRONMENT_ID:'production'},{HOMOLOG_PEER_EXPECTED_REVISION:undefined},{HOMOLOG_PEER_KEY_ID:'0'.repeat(64)},{HOMOLOG_PEER_PUBLIC_KEY_BASE64:'forged'},{PROBE_PEER_ENABLED:'false'},{HOMOLOG_PROBE_INSTANCE_ID:undefined},{HOMOLOG_CI_BRANCH:'main'}])await assert.rejects(postgresRuntimeConfig({...cfg,...patch}));
});
