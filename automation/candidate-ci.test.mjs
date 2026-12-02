import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {createCandidateCiObserver,SANDBOX_WORKFLOW_BLOB,SANDBOX_REQUIRED_STEPS} from './candidate-ci.mjs';
const sha='a'.repeat(40),id='b'.repeat(24),repo='arrobajunior/WA-Arroba';
const run=()=>({id:123,run_attempt:2,head_sha:sha,head_branch:'automation/candidate/'+id,event:'push',path:'.github/workflows/candidate-sandbox.yml',repository:{full_name:repo},head_repository:{full_name:repo},status:'completed',conclusion:'success'});
const job=()=>({name:'isolated-candidate',run_id:123,head_sha:sha,status:'completed',conclusion:'success',steps:SANDBOX_REQUIRED_STEPS.map(name=>({name,status:'completed',conclusion:'success'}))});
function fixture({harness={type:'file',sha:SANDBOX_WORKFLOW_BLOB},runs=[run()],jobs=[job()],total=jobs.length}={}){const calls=[];return {calls,fetcher:async(url,options)=>{calls.push({url,options});return new Response(JSON.stringify(url.includes('/contents/')?harness:url.includes('/attempts/')?{jobs,total_count:total}:{workflow_runs:runs}));}};}
test('candidate CI requires reviewed workflow, exact candidate branch/revision and all steps in latest attempt',async()=>{
 const f=fixture();const r=await createCandidateCiObserver({candidateSha:sha,id,fetcher:f.fetcher}).read();assert.equal(r.ci_passed,true);assert.equal(r.attempt,2);assert.ok(f.calls.at(-1).url.includes('/attempts/2/jobs'));
 for(const {url,options} of f.calls){assert.ok(url.startsWith('https://api.github.com/repos/'+repo+'/'));assert.equal(options.method,'GET');assert.equal(options.redirect,'error');assert.equal(options.headers.Authorization,undefined);assert.equal(options.body,undefined);}
 const content=await readFile(new URL('../.github/workflows/candidate-sandbox.yml',import.meta.url));assert.equal(createHash('sha1').update(Buffer.concat([Buffer.from('blob '+content.length+'\0'),content])).digest('hex'),SANDBOX_WORKFLOW_BLOB);
});
test('harness self-tests, foreign sources, forged workflow and old rehearsal never approve candidates',async()=>{
 for(const change of [{head_branch:'preparacao/executor-ia'},{head_sha:'c'.repeat(40)},{path:'.github/workflows/postgres-rehearsal.yml'},{event:'pull_request'},{repository:{full_name:'foreign/repo'}},{head_repository:{full_name:'foreign/repo'}},{run_attempt:0}]){const f=fixture({runs:[{...run(),...change}]});assert.equal((await createCandidateCiObserver({candidateSha:sha,id,fetcher:f.fetcher}).read()).ci_passed,false);}
 const f=fixture({harness:{type:'file',sha:'c'.repeat(40)}});assert.equal((await createCandidateCiObserver({candidateSha:sha,id,fetcher:f.fetcher}).read()).status,'harness_mismatch');assert.equal(f.calls.length,1);
});
test('skips, duplicates, missing steps, truncated jobs and later failed attempt fail closed',async()=>{
 const good=job();for(const options of [{jobs:[]},{jobs:[good,good]},{total:21},{jobs:[{...good,head_sha:'c'.repeat(40)}]},{jobs:[{...good,steps:good.steps.slice(1)}]},{jobs:[{...good,steps:[...good.steps,good.steps[0]]}]},{jobs:[{...good,steps:good.steps.map((s,i)=>i? s:{...s,conclusion:'skipped'})}]},{runs:[run(),{...run(),id:124,conclusion:'failure'}]}]){const f=fixture(options);assert.equal((await createCandidateCiObserver({candidateSha:sha,id,fetcher:f.fetcher}).read()).ci_passed,false);}
 const f=fixture();const observer=createCandidateCiObserver({candidateSha:sha,id,fetcher:f.fetcher});await observer.read();await observer.read();assert.equal(f.calls.length,6,'no stale cache between publication checks');
 assert.equal((await createCandidateCiObserver({candidateSha:sha,id:'../main'}).read()).status,'not_configured');
 assert.equal((await createCandidateCiObserver({candidateSha:sha,id,fetcher:async()=>{throw Error('private-token');}}).read()).status,'unavailable');
});
