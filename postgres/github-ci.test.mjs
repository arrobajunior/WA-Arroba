import test from 'node:test';
import assert from 'node:assert/strict';
import {createGithubCiObserver} from './github-ci.mjs';
import {createReleaseFlow} from './release-flow.mjs';
import {postgresFixture} from './test-fixture.mjs';
const sha='a'.repeat(40),repo='arrobajunior/WA-Arroba';
const names=['Existing and embedded tests','Build separate PostgreSQL image','Image refuses implicit activation','Real TCP TLS privileges ownership concurrency and dump restore','Build isolated HOMOLOG image','HOMOLOG image refuses missing isolated context'];
const run=()=>({id:123,run_attempt:2,head_sha:sha,head_branch:'homolog/central-ia',event:'push',path:'.github/workflows/postgres-rehearsal.yml',repository:{full_name:repo},head_repository:{full_name:repo},status:'completed',conclusion:'success'});
const job=()=>({run_id:123,head_sha:sha,name:'synthetic-rehearsal',status:'completed',conclusion:'success',steps:names.map(name=>({name,status:'completed',conclusion:'success'}))});
const json=value=>new Response(JSON.stringify(value));
function fixture({runs=[run()],jobs=[job()],count=jobs.length}={}){let calls=[];return {calls,fetcher:async(url,opts)=>{calls.push({url,opts});return url.includes('/attempts/')?json({total_count:count,jobs}):json({workflow_runs:runs});}};}
test('CI observer uses exact public repo/workflow/commit/attempt, read-only requests and an immutable bounded cache',async()=>{
 let clock=100000;const f=fixture(),observer=createGithubCiObserver({sourceSha:sha,fetcher:f.fetcher,now:()=>clock});
 const [a,b]=await Promise.all([observer.read(),observer.read()]);assert.equal(a.ci_passed,true);assert.deepEqual(a,b);assert.equal(f.calls.length,2);assert.equal(a.run_id,123);assert.equal(a.attempt,2);assert.equal(a.url,'https://github.com/'+repo+'/actions/runs/123');
 assert.match(f.calls[0].url,/head_sha=aaaa/);assert.match(f.calls[1].url,/runs\/123\/attempts\/2\/jobs/);
 for(const c of f.calls){assert.equal(c.opts.method,'GET');assert.equal(c.opts.redirect,'error');assert.equal(c.opts.headers.Authorization,undefined);assert.equal(c.opts.body,undefined);assert.ok(c.url.startsWith('https://api.github.com/repos/'+repo+'/'));}
 a.checks[0].state='forged';assert.equal((await observer.read()).checks[0].state,'passed');assert.equal(f.calls.length,2);clock+=120001;await observer.read();assert.equal(f.calls.length,4);
});
test('fork, different revision/event/workflow/branch and malformed identifiers cannot provide a matching run',async()=>{
 for(const patch of [{head_sha:'b'.repeat(40)},{event:'pull_request'},{path:'.github/workflows/other.yml'},{head_branch:'main'},{head_repository:{full_name:'other/repo'}},{repository:{full_name:'other/repo'}},{id:'123'},{run_attempt:0}]){const f=fixture({runs:[{...run(),...patch}]}),r=await createGithubCiObserver({sourceSha:sha,fetcher:f.fetcher}).read();assert.equal(r.ci_passed,false);assert.equal(r.status,'not_found');assert.equal(f.calls.length,1);}
});
test('missing, skipped or duplicate steps, failed job/run and incomplete pagination never pass CI',async()=>{
 const altered=job();altered.steps[0].conclusion='skipped';const skipped=await createGithubCiObserver({sourceSha:sha,fetcher:fixture({jobs:[altered]}).fetcher}).read();assert.equal(skipped.checks[0].state,'skipped');
 for(const options of [{jobs:[]},{jobs:[{...job(),steps:job().steps.slice(1)}]},{jobs:[altered]},{jobs:[{...job(),steps:[...job().steps,job().steps[0]]}]},{jobs:[{...job(),conclusion:'failure'}]},{runs:[{...run(),conclusion:'failure'}]},{jobs:[job(),job()]},{count:21}]){const f=fixture(options),r=await createGithubCiObserver({sourceSha:sha,fetcher:f.fetcher}).read();assert.equal(r.ci_passed,false);}
 const f=fixture({runs:[{...run(),status:'queued',conclusion:null}],jobs:[]});const pending=await createGithubCiObserver({sourceSha:sha,fetcher:f.fetcher}).read();assert.equal(pending.status,'queued');assert.ok(pending.checks.every(c=>c.state==='pending'));
});
test('invalid configuration, HTTP errors, response cap and arbitrary upstream errors are contained without private text',async()=>{
 let calls=0;const off=createGithubCiObserver({sourceSha:'main',fetcher:()=>calls++});assert.equal((await off.read()).status,'not_configured');assert.equal(calls,0);
 for(const fetcher of [async()=>new Response('private-body',{status:403}),async()=>{throw Error('private-secret');},async()=>new Response('x'.repeat(262145)),async()=>json({workflow_runs:'private'})]){const o=createGithubCiObserver({sourceSha:sha,fetcher});const result=await o.read();assert.equal(result.status,'unavailable');assert.ok(!JSON.stringify(result).includes('private'));}
});
test('CI observation is audited once per cached report and never creates final verification or authorization',async t=>{
 const f=await postgresFixture();t.after(f.close);const ff=fixture(),ciObserver=createGithubCiObserver({sourceSha:sha,fetcher:ff.fetcher});
 const flow=createReleaseFlow({db:f.db,ownership:{assert:async()=>{}},ciObserver});const actor={...f.root,active:1,is_master:1};
 await assert.rejects(flow.observeCi({...f.user,active:1}),e=>e.status===403);await flow.observeCi(actor);await flow.observeCi(actor);
 const rows=await f.db.all("SELECT action,details FROM instance_activity WHERE action LIKE 'ci.%' OR action LIKE 'release.%'");assert.equal(rows.length,1);assert.equal(rows[0].action,'ci.observed');const view=await flow.list();assert.equal(view.ci.ci_passed,true);assert.equal(view.verification_ready,false);assert.equal(view.publishing_ready,false);assert.deepEqual(view.proposals,[]);
});

test('HTTP CI refresh requires admin session and CSRF and refuses caller-supplied revisions or URLs',async t=>{
 const {apiFixture}=await import('./api-fixture.mjs'),ff=fixture();
 const f=await apiFixture(t,{releaseFlowFactory:opts=>createReleaseFlow({...opts,ciObserver:createGithubCiObserver({sourceSha:sha,fetcher:ff.fetcher})})});
 const path='/api/general-admin/ai/ci',cookie=await f.login(),userCookie=await f.login(f.user);
 assert.equal((await f.request(path,{method:'POST',data:{}})).status,401);
 assert.equal((await f.request(path,{method:'POST',cookie:userCookie,data:{}})).status,403);
 assert.equal((await f.request(path,{method:'POST',cookie,data:{},headers:{'X-Requested-With':''}})).status,403);
 assert.equal((await f.request(path,{method:'POST',cookie,data:{sourceSha:'forged',url:'https://private.invalid'}})).status,400);assert.equal(ff.calls.length,0);
 const r=await f.request(path,{method:'POST',cookie,data:{}});assert.equal(r.status,200);assert.equal(r.body.ci.candidate_sha,sha);assert.equal(r.body.ci.ci_passed,true);assert.equal(ff.calls.length,2);
 assert.equal((await f.request(path,{cookie})).status,405);
});

 test('candidate CI is bound to one generated branch and cannot reuse stable-branch evidence',async()=>{
 const id='b'.repeat(24),candidateRun={...run(),head_branch:'automation/candidate/'+id};
 const f=fixture({runs:[candidateRun]});const report=await createGithubCiObserver({sourceSha:sha,candidateId:id,fetcher:f.fetcher}).read();assert.equal(report.ci_passed,true);assert.ok(f.calls[0].url.includes('automation%2Fcandidate%2F'));
 const wrong=await createGithubCiObserver({sourceSha:sha,candidateId:id,fetcher:fixture().fetcher}).read();assert.equal(wrong.ci_passed,false);
 for(const candidateId of ['../main','',null+'x','a'.repeat(23)]){let calls=0;const report=await createGithubCiObserver({sourceSha:sha,candidateId,fetcher:()=>calls++}).read();assert.equal(report.status,'not_configured');assert.equal(calls,0);}
});

test('collector preparation CI uses only its fixed deployment branch and cannot select arbitrary branches',async()=>{
 for(const sourceBranch of ['preparacao/coletor-recibos','preparacao/imagem-promovivel']){const f=fixture({runs:[{...run(),head_branch:sourceBranch}]}),report=await createGithubCiObserver({sourceSha:sha,sourceBranch,fetcher:f.fetcher}).read();assert.equal(report.ci_passed,true);assert.ok(f.calls[0].url.includes('branch='+encodeURIComponent(sourceBranch)));}
 for(const sourceBranch of ['main','../main','https://attacker.test']){let calls=0;const r=await createGithubCiObserver({sourceSha:sha,sourceBranch,fetcher:()=>calls++}).read();assert.equal(r.status,'not_configured');assert.equal(calls,0);}
});
