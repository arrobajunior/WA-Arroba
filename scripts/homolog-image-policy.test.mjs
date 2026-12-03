import test from 'node:test';import assert from 'node:assert/strict';
import {IMAGE_POLICY as p,validateSourceCi,bootstrapPredicate,checkVerifiedStatements,packageIsPrivate,imageApi} from './homolog-image-policy.mjs';
const names=['Existing and embedded tests','Build separate PostgreSQL image','Image refuses implicit activation','Build isolated HOMOLOG image','HOMOLOG image refuses missing isolated context','Start disposable PostgreSQL with verified TLS','Real TCP TLS privileges ownership concurrency and dump restore','Clean disposable container','Save bounded synthetic test evidence'];
function fixture(){return {run:{id:p.ciRun,run_attempt:1,event:'push',head_branch:'homolog/central-ia',head_sha:p.source,status:'completed',conclusion:'success',path:p.ciWorkflow,repository:{full_name:p.repository},head_repository:{full_name:p.repository}},jobs:{total_count:1,jobs:[{run_id:p.ciRun,run_attempt:1,status:'completed',conclusion:'success',steps:names.map(name=>({name,status:'completed',conclusion:'success'}))}]},blob:{sha:p.ciBlob}};}
const predicate=()=>bootstrapPredicate({imageDigest:'sha256:'+'f'.repeat(64),workflowSha:'a'.repeat(40),buildRun:123,buildAttempt:1,now:()=>1796320000000});
test('fixed reviewed revision requires its exact successful CI, latest attempt and trusted workflow blob',()=>{const f=fixture();assert.equal(validateSourceCi(f.run,f.jobs,f.blob).source_sha,p.source);});
test('fork, moving branch, a rerun, another workflow or changed CI implementation cannot supply source proof',()=>{
 for(const patch of [{head_repository:{full_name:'attacker/fork'}},{repository:{full_name:'attacker/fork'}},{head_sha:'b'.repeat(40)},{head_branch:'main'},{run_attempt:2},{path:'.github/workflows/other.yml'},{conclusion:'failure'}]){const f=fixture();assert.throws(()=>validateSourceCi({...f.run,...patch},f.jobs,f.blob),{code:'IMAGE_SOURCE_CI_NOT_VERIFIED'});}
 const f=fixture();assert.throws(()=>validateSourceCi(f.run,f.jobs,{sha:'b'.repeat(40)}));
});
test('skipped, failed, duplicated or truncated jobs never satisfy the build gate',()=>{
 for(const mutate of [j=>j.jobs[0].steps[0].conclusion='skipped',j=>j.jobs[0].steps.pop(),j=>j.jobs[0].steps.push({...j.jobs[0].steps[0]}),j=>j.total_count=2,j=>j.jobs[0].run_attempt=2]){const f=fixture();mutate(f.jobs);assert.throws(()=>validateSourceCi(f.run,f.jobs,f.blob),{code:'IMAGE_SOURCE_JOBS_NOT_VERIFIED'});}
});
test('bootstrap predicate is bound to a digest and fixed source and never grants production eligibility',()=>{const v=predicate();assert.equal(v.production_eligible,false);assert.equal(v.scope,'homolog_bootstrap');assert.equal(v.image_source_sha,p.source);assert.equal(v.source_ci_run_id,p.ciRun);assert.throws(()=>bootstrapPredicate({imageDigest:'latest',workflowSha:'main',buildRun:1,buildAttempt:1}));});
test('policy requires the exact verified subject, predicate, source, digest and builder context, independent of JSON key order',()=>{
 const expected=predicate(),statement={predicateType:p.predicate,subject:[{name:p.image,digest:{sha256:expected.artifact_digest.slice(7)}}],predicate:Object.fromEntries(Object.entries(expected).reverse())},row={verificationResult:{statement}};
 assert.equal(checkVerifiedStatements([row],expected).production_eligible,false);
 for(const change of [s=>s.subject[0].digest.sha256='0'.repeat(64),s=>s.predicate.production_eligible=true,s=>s.predicate.image_source_sha='b'.repeat(40),s=>s.subject[0].name='ghcr.io/other/image',s=>s.predicate.builder_revision='c'.repeat(40),s=>s.predicateType='other']){const v=structuredClone(row);change(v.verificationResult.statement);assert.throws(()=>checkVerifiedStatements([v],expected),{code:'IMAGE_ATTESTATION_NOT_VERIFIED'});}
});
test('only a private package of the fixed name and type can be accepted',()=>{const pkg={name:p.package,package_type:'container',visibility:'private'};assert.equal(packageIsPrivate(pkg),true);assert.throws(()=>packageIsPrivate(null),{code:'IMAGE_PACKAGE_MUST_BE_PRIVATE'});for(const patch of [{visibility:'public'},{name:'other'},{package_type:'npm'},{visibility:undefined}])assert.throws(()=>packageIsPrivate({...pkg,...patch}));});
test('API adapter has exact read-only routes, no redirects, bounded bodies and redacted upstream errors',async()=>{
 const seen=[],api=imageApi({token:'synthetic-secret',fetcher:async(url,opts)=>{seen.push({url,opts});return new Response(JSON.stringify({id:p.ciRun}));}});
 await api('/repos/'+p.repository+'/actions/runs/'+p.ciRun);assert.equal(seen[0].opts.method,'GET');assert.equal(seen[0].opts.redirect,'error');assert.equal(seen[0].opts.headers.Authorization,'Bearer synthetic-secret');
 for(const path of ['/user','/repos/'+p.repository+'/../../other','/repos/'+p.repository+'/actions/runs/1','https://attacker.test'])await assert.rejects(api(path),{code:'IMAGE_API_SCOPE_INVALID'});assert.equal(seen.length,1);
 const bad=imageApi({token:'synthetic',fetcher:async()=>{throw Error('private-server-body');}});await assert.rejects(bad('/repos/'+p.repository+'/actions/runs/'+p.ciRun),e=>e.code==='IMAGE_API_UNAVAILABLE'&&!e.message.includes('private'));
 const large=imageApi({token:'synthetic',fetcher:async()=>new Response('x'.repeat(1048577))});await assert.rejects(large('/repos/'+p.repository+'/actions/runs/'+p.ciRun),{code:'IMAGE_API_LIMIT'});
});
