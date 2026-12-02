import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,rm,symlink,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {repairRuntimeConfig,createAccessChecker,REPAIR_SERVICE} from './access-check.mjs';
import {openAccessJournal,publicAccessReport} from './access-journal.mjs';
import {startAccessRuntime} from './access-runtime.mjs';
import {PROJECT,TARGETS} from './policy.mjs';
const SHA='a'.repeat(40),DEP='00000000-0000-4000-a000-000000000001';
const env=()=>({RAILWAY_PROJECT_ID:PROJECT,RAILWAY_ENVIRONMENT_ID:TARGETS.homolog.environment,RAILWAY_SERVICE_ID:REPAIR_SERVICE,AUTOMATION_ENABLED:'false',GITHUB_TOKEN:'test-private-github',RAILWAY_HOMOLOG_TOKEN:'test-private-railway',RAILWAY_GIT_COMMIT_SHA:SHA});
const report=()=>({ok:true,github:{ok:true,code:'GITHUB_AUTH_READ_OK',revision:SHA},railway:{ok:true,code:'RAILWAY_HOMOLOG_READ_OK',revision:SHA,deployment_id:DEP}});
const json=value=>new Response(JSON.stringify(value));
function upstream({environment=TARGETS.homolog.environment,project=PROJECT,status='SUCCESS'}={}){const calls=[];return {calls,fetcher:async(url,o)=>{
 calls.push({url,o});if(url==='https://api.github.com/user')return json({id:123,login:'private-identity',email:'private-email'});
 if(url.startsWith('https://api.github.com/'))return json({ref:'refs/heads/homolog/central-ia',object:{type:'commit',sha:SHA}});
 const q=JSON.parse(o.body);return q.query.includes('projectToken')?json({data:{projectToken:{projectId:project,environmentId:environment}}}):json({data:{deployments:{edges:[{node:{id:DEP,status,meta:{commitHash:SHA,privateMetadata:'must-not-leak'}}}]}}});
 }};}
async function directory(t){const dir=await mkdtemp(join(tmpdir(),'wa-repair-access-'));t.after(()=>rm(dir,{recursive:true,force:true}));return dir;}
test('bootstrap refuses other projects/environments/services, missing flag, activation and production credentials',()=>{
 assert.equal(repairRuntimeConfig(env()).revision,SHA);
 for(const patch of [{RAILWAY_PROJECT_ID:'other'},{RAILWAY_ENVIRONMENT_ID:TARGETS.production.environment},{RAILWAY_SERVICE_ID:TARGETS.homolog.service},{AUTOMATION_ENABLED:'true'},{AUTOMATION_ENABLED:undefined},{RAILWAY_PRODUCTION_TOKEN:'private'},{PORT:'0'},{PORT:'65536'}])assert.throws(()=>repairRuntimeConfig({...env(),...patch}));
 assert.throws(()=>repairRuntimeConfig({...env(),REPAIR_INSPECTIONS_ENABLED:'true'}));assert.equal(repairRuntimeConfig({...env(),REPAIR_INSPECTIONS_ENABLED:'true',REPAIR_BRIDGE_SECRET:'d'.repeat(64)}).inspectionEnabled,true);
});
test('checker validates authenticated GitHub read and exact Railway project token scope with no mutations or identity leakage',async()=>{
 const f=upstream(),r=await createAccessChecker({...repairRuntimeConfig(env()),fetcher:f.fetcher}).check();assert.deepEqual(r,report());assert.equal(f.calls.length,4);
 for(const {url,o} of f.calls){assert.equal(o.redirect,'error');assert.ok(!JSON.stringify(r).includes('private'));if(url.startsWith('https://api.github.com/')){assert.equal(o.method,'GET');assert.equal(o.headers.Authorization,'Bearer test-private-github');assert.equal(o.headers['Project-Access-Token'],undefined);}else{const q=JSON.parse(o.body);assert.equal(o.headers['Project-Access-Token'],'test-private-railway');assert.equal(o.headers.Authorization,undefined);assert.match(q.query,/^query /);assert.ok(!q.query.includes('mutation'));if(q.variables.input)assert.equal(q.variables.input.environmentId,TARGETS.homolog.environment);}}
});
test('wrong Railway scope is rejected before reading any service and a broad account token cannot masquerade as project token',async()=>{
 for(const opts of [{environment:TARGETS.production.environment},{project:'other'}]){const f=upstream(opts),r=await createAccessChecker({...repairRuntimeConfig(env()),fetcher:f.fetcher}).check();assert.equal(r.railway.code,'RAILWAY_SCOPE_MISMATCH');assert.equal(f.calls.filter(c=>c.url.includes('railway.com')).length,1);}
 const r=await createAccessChecker({railwayToken:'account',fetcher:async()=>json({errors:[{message:'private-account-denial'}]})}).check();assert.equal(r.railway.code,'RAILWAY_AUTH_REJECTED');assert.ok(!JSON.stringify(r).includes('private'));
});
test('missing credentials, unhealthy HOMOLOG, authentication failures and arbitrary upstream errors stay explicit and sanitized',async()=>{
 assert.deepEqual(await createAccessChecker().check(),{ok:false,github:{ok:false,code:'GITHUB_TOKEN_MISSING'},railway:{ok:false,code:'RAILWAY_TOKEN_MISSING'}});
 const unhealthy=await createAccessChecker({...repairRuntimeConfig(env()),fetcher:upstream({status:'CRASHED'}).fetcher}).check();assert.equal(unhealthy.railway.code,'RAILWAY_HOMOLOG_NOT_STABLE');
 for(const fetcher of [async()=>new Response('private-body',{status:401}),async()=>{throw Error('private-key-and-profile');},async()=>new Response('x'.repeat(65537)),async()=>new Response('bad-json')]){const r=await createAccessChecker({...repairRuntimeConfig(env()),fetcher}).check();assert.equal(r.ok,false);assert.ok(!JSON.stringify(r).includes('private'));}
});
test('parallel access checks share one bounded read operation',async()=>{
 const f=upstream(),c=createAccessChecker({...repairRuntimeConfig(env()),fetcher:f.fetcher});const [a,b]=await Promise.all([c.check(),c.check()]);assert.deepEqual(a,b);assert.equal(f.calls.length,4);await c.check();assert.equal(f.calls.length,8);
});
test('audit projects safe fields, persists synced hash chain with mode0600 and records changes plus daily heartbeat',async t=>{
 const dir=await directory(t);let clock=Date.now(),j=await openAccessJournal(dir,{now:()=>clock});
 await j.append('service.started',{revision:SHA,password:'private'});const unsafe={...report(),token:'private',github:{...report().github,identity:'private'}};await j.append('access.checked',unsafe);assert.equal(await j.append('access.checked',unsafe),null);clock+=86400001;await j.append('access.checked',unsafe);assert.equal(j.sequence,3);await j.close();
 const file=join(dir,'access-audit.ndjson'),raw=await readFile(file,'utf8');assert.ok(!raw.includes('private'));assert.equal((await stat(file)).mode&0o777,0o600);j=await openAccessJournal(dir,{now:()=>clock});assert.equal(j.sequence,3);await j.close();assert.throws(()=>publicAccessReport({github:{ok:true,code:'arbitrary-private'},railway:report().railway}));
});
test('audit refuses truncated, modified, oversized and symlink files instead of erasing history',async t=>{
 const dir=await directory(t),path=join(dir,'access-audit.ndjson');let j=await openAccessJournal(dir);await j.append('access.checked',report());await j.close();const raw=await readFile(path,'utf8');await writeFile(path,raw.replace('access.checked','access.changed'));await assert.rejects(openAccessJournal(dir),/REPAIR_AUDIT_INVALID/);await writeFile(path,'{partial');await assert.rejects(openAccessJournal(dir));await writeFile(path,'x'.repeat(100));await assert.rejects(openAccessJournal(dir,{maxBytes:10}),/REPAIR_AUDIT_FULL/);await rm(path);await writeFile(join(dir,'other'),'do-not-change');await symlink(join(dir,'other'),path);await assert.rejects(openAccessJournal(dir));assert.equal(await readFile(join(dir,'other'),'utf8'),'do-not-change');
});
test('runtime exposes only liveness/readiness, records startup and sanitized report, and never accepts a job or approval',async t=>{
 const dir=await directory(t),journal=await openAccessJournal(dir),emitted=[];let current=report();const r=await startAccessRuntime({config:{port:0,revision:SHA},journal,checker:{check:async()=>current},host:'127.0.0.1',emit:v=>emitted.push(v)});t.after(r.close);await r.run();const url='http://127.0.0.1:'+r.server.address().port;
 assert.equal((await fetch(url+'/health')).status,200);const ready=await fetch(url+'/ready');assert.equal(ready.status,200);assert.deepEqual(await ready.json(),{ok:true,mode:'access-check',automation_enabled:false});
 for(const path of ['/jobs','/approve','/deploy','/variables','/'])assert.equal((await fetch(url+path,{method:'POST',body:'private'})).status,404);
 current={...report(),github:{ok:false,code:'GITHUB_AUTH_REJECTED'}};await r.run();assert.equal((await fetch(url+'/ready')).status,503);assert.equal((await fetch(url+'/health')).status,200);assert.equal(emitted[0].action,'service.started');assert.equal(emitted.at(-1).report.ok,false);
});
