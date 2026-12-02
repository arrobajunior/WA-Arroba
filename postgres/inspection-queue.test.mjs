import test from 'node:test';
import assert from 'node:assert/strict';
import {createInspectionQueue,INSPECTION_BLOCKERS} from './inspection-queue.mjs';
import {postgresFixture} from './test-fixture.mjs';
import {createPostgresInstanceActivity} from './instance-activity.mjs';
import {apiFixture} from './api-fixture.mjs';
import {inspectionHeaders,verifyInspectionHeaders,INSPECTION_ORIGIN} from '../automation/inspection-protocol.mjs';
import {createInspectionWorker} from '../automation/inspection-worker.mjs';
const SECRET='e'.repeat(64),REV='a'.repeat(40),DIAG='b'.repeat(24),NONCE='c'.repeat(24);
const report=()=>({ok:true,github:{ok:true,code:'GITHUB_AUTH_READ_OK',revision:REV},railway:{ok:true,code:'RAILWAY_HOMOLOG_READ_OK',revision:REV,deployment_id:'00000000-0000-4000-a000-000000000001'}});
async function seed(db,id=DIAG){const a=createPostgresInstanceActivity(db);await a.record({action:'ai.started',request_id:id,details:{input:{reason:'SYNTHETIC_TEST'}}});await a.record({action:'ai.diagnosed',request_id:id,details:{diagnosis:{summary:'private-not-sent-to-worker'}}});}
async function fixture(t,opts={}){const f=await postgresFixture();t.after(f.close);await seed(f.db);const q=createInspectionQueue({db:f.db,ownership:{assert:async()=>{}},enabled:true,...opts});return {...f,q,actor:{...f.root,active:1}};}
test('inspection queue requires a completed diagnosis/admin, deduplicates durably and enforces two tasks per day',async t=>{
 const f=await fixture(t),{q,actor}=f;await assert.rejects(q.enqueue(DIAG,{...actor,role:'user'}),e=>e.status===403);await assert.rejects(q.enqueue('bad',actor));await assert.rejects(q.enqueue('d'.repeat(24),actor));
 const a=await q.enqueue(DIAG,actor);assert.equal(a.state,'queued');assert.equal(a.synthetic,true);assert.equal((await q.enqueue(DIAG,actor)).id,a.id);
 await seed(f.db,'d'.repeat(24));await seed(f.db,'f'.repeat(24));await q.enqueue('d'.repeat(24),actor);await assert.rejects(q.enqueue('f'.repeat(24),actor),e=>e.code==='inspection_daily_limit');
 const restarted=createInspectionQueue({db:f.db,ownership:{assert:async()=>{}},enabled:true});assert.equal((await restarted.list()).tasks.length,2);assert.ok(!JSON.stringify(await restarted.list()).includes('private-not-sent'));
});
test('two workers cannot claim the same task; terminal report stays blocked and cannot create release evidence',async t=>{
 const f=await fixture(t),task=await f.q.enqueue(DIAG,f.actor);const claims=await Promise.all([f.q.claim(REV,NONCE),f.q.claim(REV,'d'.repeat(24))]);assert.equal(claims.filter(Boolean).length,1);const claimed=claims.find(Boolean);assert.equal(claimed.id,task.id);assert.ok(!JSON.stringify(claimed).includes('diagnosis'));
 await assert.rejects(f.q.claim(REV,NONCE),e=>e.code==='inspection_replay');await assert.rejects(f.q.complete({task_id:task.id,claim_id:claimed.claim_id,worker_revision:'f'.repeat(40),report:report()}));
 await f.q.complete({task_id:task.id,claim_id:claimed.claim_id,worker_revision:REV,report:report()});const result=(await f.q.list()).tasks[0];assert.equal(result.state,'blocked');assert.deepEqual(result.blockers,INSPECTION_BLOCKERS);assert.ok(!JSON.stringify(result).includes(claimed.claim_id));
 assert.equal((await f.db.get("SELECT count(*) AS n FROM instance_activity WHERE action IN ('release.verified','release.approved')")).n,0);await assert.rejects(f.q.complete({task_id:task.id,claim_id:claimed.claim_id,worker_revision:REV,report:report()}));
});
test('expired claim becomes interrupted rather than repeating an uncertain task after worker restart',async t=>{
 let clock=Date.now();const f=await fixture(t,{now:()=>clock}),task=await f.q.enqueue(DIAG,f.actor),claim=await f.q.claim(REV,NONCE);clock+=120001;
 await assert.rejects(f.q.complete({task_id:task.id,claim_id:claim.claim_id,worker_revision:REV,report:report()}));assert.equal(await f.q.claim(REV,'d'.repeat(24)),null);assert.equal((await f.q.list()).tasks[0].state,'interrupted');
});
test('worker status is projected, deduplicated and cannot store keys, profiles or caller-supplied tests',async t=>{
 const f=await fixture(t);await f.q.workerStatus(REV,{...report(),token:'private-token',tests_passed:true});await f.q.workerStatus(REV,report());const rows=await f.db.all("SELECT details FROM instance_activity WHERE action='repair.worker_checked'");assert.equal(rows.length,1);assert.ok(!rows[0].details.includes('private-token'));assert.ok(!rows[0].details.includes('tests_passed'));
 await assert.rejects(f.q.workerStatus(REV,{...report(),github:{ok:true,code:'GITHUB_TOKEN_MISSING'}}));
});
test('bridge signatures bind timestamp, nonce, body and path and expire after sixty seconds',()=>{
 const path='/api/internal/repair/claim',data={worker_revision:REV},now=()=>1796230000000,headers=inspectionHeaders(SECRET,path,data,{now,nonce:NONCE});assert.equal(verifyInspectionHeaders(SECRET,path,data,headers,{now}),NONCE);
 for(const change of [()=>verifyInspectionHeaders('f'.repeat(64),path,data,headers,{now}),()=>verifyInspectionHeaders(SECRET,'/api/internal/repair/status',data,headers,{now}),()=>verifyInspectionHeaders(SECRET,path,{worker_revision:'f'.repeat(40)},headers,{now}),()=>verifyInspectionHeaders(SECRET,path,data,headers,{now:()=>now()+60001})])assert.throws(change,e=>e.status===401);
});
test('HTTP signed worker processes one inspection end to end; browser sessions and forged evidence cannot use bridge',async t=>{
 let queue;const f=await apiFixture(t,{inspectionFactory:({db,ownership})=>({inspectionQueue:queue=createInspectionQueue({db,ownership,enabled:true}),inspectionSecret:SECRET})});await seed(f.db);const path='/api/general-admin/ai/inspections',cookie=await f.login(),user=await f.login(f.user);
 assert.equal((await f.request(path,{method:'POST',data:{diagnosis_id:DIAG}})).status,401);assert.equal((await f.request(path,{method:'POST',cookie:user,data:{diagnosis_id:DIAG}})).status,403);
 assert.equal((await f.request(path,{method:'POST',cookie,data:{diagnosis_id:DIAG,url:'https://private.invalid'}})).status,400);assert.equal((await f.request(path,{method:'POST',cookie,data:{diagnosis_id:DIAG}})).status,201);
 const claim='/api/internal/repair/claim',input={worker_revision:REV},headers=inspectionHeaders(SECRET,claim,input);
 assert.equal((await f.request(claim,{method:'POST',data:input})).status,401);assert.equal((await f.request(claim,{method:'POST',cookie,data:input,headers})).status,401);assert.equal((await f.request(claim,{method:'POST',data:{...input,tests_passed:true},headers})).status,401);
 const calls=[],worker=createInspectionWorker({secret:SECRET,revision:REV,checker:{check:async()=>report()},fetcher:async(url,o)=>{
  calls.push(url);assert.ok(url.startsWith(INSPECTION_ORIGIN+'/api/internal/repair/'));assert.equal(o.redirect,'error');assert.equal(o.headers.Authorization,undefined);const r=await f.request(url.slice(INSPECTION_ORIGIN.length),{method:'POST',data:JSON.parse(o.body),headers:o.headers});return new Response(JSON.stringify(r.body),{status:r.status});
 }});
 const result=await worker.tick();assert.equal(result.state,'blocked');assert.equal(calls.length,3);assert.equal((await queue.list()).tasks[0].state,'blocked');await worker.tick();assert.equal(calls.length,4);
 const value=(await queue.list()).tasks[0];assert.ok(value.events.some(e=>e.actor_name==='WA-Reparo'));assert.ok(!JSON.stringify(value).includes('private-not-sent'));
});
