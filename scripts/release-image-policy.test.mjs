import test from 'node:test';import assert from 'node:assert/strict';import {RELEASE_IMAGE_POLICY as p,REQUIRED_SOURCE_STEPS,sourceProof,releasePredicate,verifiedRelease,releaseApi} from './release-image-policy.mjs';
import {readFile} from 'node:fs/promises';
function fixture(){return {run:{id:p.ciRun,run_attempt:1,head_sha:p.source,head_branch:p.ciBranch,path:p.ciWorkflow,event:'push',repository:{full_name:p.repository},head_repository:{full_name:p.repository},status:'completed',conclusion:'success'},jobs:{total_count:1,jobs:[{run_id:p.ciRun,run_attempt:1,status:'completed',conclusion:'success',steps:REQUIRED_SOURCE_STEPS.map(name=>({name,status:'completed',conclusion:'success'}))}]},blob:{sha:p.ciBlob}};}
const identity={imageDigest:'sha256:'+'e'.repeat(64),builderRevision:'a'.repeat(40),buildRun:123,buildAttempt:1},now=()=>1796400000000;
const predicate=()=>releasePredicate({...identity,now});
const row=v=>({verificationResult:{statement:{predicateType:p.predicate,subject:[{name:p.image,digest:{sha256:identity.imageDigest.slice(7)}}],predicate:v}}});
test('exact source, successful CI attempt, reviewed harness and every required step are mandatory',()=>{const f=fixture();assert.equal(sourceProof(f.run,f.jobs,f.blob).source_sha,p.source);
 for(const patch of [{head_sha:'b'.repeat(40)},{head_branch:'main'},{conclusion:'failure'},{run_attempt:2},{head_repository:{full_name:'other/fork'}}])assert.throws(()=>sourceProof({...f.run,...patch},f.jobs,f.blob));
 for(const mutate of [v=>v.jobs[0].steps.pop(),v=>v.jobs[0].steps[0].conclusion='skipped',v=>v.jobs[0].steps.push(v.jobs[0].steps[0]),v=>v.jobs[0].run_attempt=2]){const f=fixture();mutate(f.jobs);assert.throws(()=>sourceProof(f.run,f.jobs,f.blob));}
});
test('candidate provenance is exact and never authorizes production or accepts bootstrap assertions',()=>{
 const expected=predicate();assert.equal(verifiedRelease([row(expected)],expected,identity,{now}).production_authorized,false);
 for(const mutate of [v=>v.production_authorized=true,v=>v.source_sha='b'.repeat(40),v=>v.artifact_digest='sha256:'+'0'.repeat(64),v=>v.source_tree='f'.repeat(40),v=>v.scope='homolog_bootstrap']){const v=predicate();mutate(v);assert.throws(()=>verifiedRelease([row(v)],v,identity,{now}));}
 const wrong=row(expected);wrong.verificationResult.statement.subject[0].name='other';assert.throws(()=>verifiedRelease([wrong],expected,identity,{now}));
 assert.throws(()=>verifiedRelease([row(expected)],expected,identity,{now:()=>now()+3600001}));
});
test('read-only GitHub routes, response limits and redacted errors preserve API scope',async()=>{
 let calls=0;const api=releaseApi({token:'synthetic',fetcher:async(url,o)=>{calls++;assert.equal(o.method,'GET');assert.equal(o.redirect,'error');return new Response('{}');}});await api('/repos/'+p.repository+'/actions/runs/'+p.ciRun);
 for(const path of ['/user','https://evil.test','/repos/'+p.repository+'/actions/runs/1'])await assert.rejects(api(path),{code:'RELEASE_API_SCOPE_INVALID'});assert.equal(calls,1);
 const bad=releaseApi({token:'synthetic',fetcher:async()=>{throw Error('secret upstream');}});await assert.rejects(bad('/repos/'+p.repository+'/actions/runs/'+p.ciRun),e=>e.message==='RELEASE_API_UNAVAILABLE');
});
test('workflow builds only pinned source and verifies with a separate read-only identity without deployment tools',async()=>{
 const workflow=await readFile(new URL('../.github/workflows/release-image.yml',import.meta.url),'utf8'),verifier=workflow.split('  verify:')[1];
 assert.ok(workflow.includes('ref: '+p.source));assert.ok(workflow.includes('build-args: WA_SOURCE_SHA='+p.source));assert.ok(workflow.includes('--source-ref '+p.branch));assert.ok(workflow.includes('--signer-digest "$GITHUB_SHA"'));assert.ok(workflow.includes('--source-digest "$GITHUB_SHA"'));assert.ok(workflow.includes('--deny-self-hosted-runners'));
 assert.ok(verifier);assert.ok(!/PRIVATE_GHCR_PUBLISH_TOKEN|id-token: write|attestations: write|packages: write/.test(verifier));assert.ok(!/railway |RAILWAY_TOKEN|PRODUCTION_TOKEN|workflow_dispatch|inputs:/.test(workflow));
});
