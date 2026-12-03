import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {postgresFixture} from '../postgres/test-fixture.mjs';
import {createAutomationStore} from './store.mjs';
import {createOciPublisher} from './oci-publisher.mjs';
import {bindOciManifest,validateOciManifest} from './oci-manifest.mjs';
import {ociFixture} from './oci-fixture.mjs';
import {PROJECT,TARGETS} from './policy.mjs';
import {createPublishEngine} from './engine.mjs';
const id='9'.repeat(24),deployed='30000000-0000-4000-a000-000000000003';
test('canonical publisher refuses legacy branch-deployment composition',()=>{
 assert.equal(createPublishEngine,createOciPublisher);
 assert.throws(()=>createPublishEngine({production:{configured:true,deploy:async()=>{throw Error('must not execute');}},verifyProbe:async()=>({send_ack:true,received:true})}),{code:'OCI_PUBLISHER_NOT_CONFIGURED'});
});
async function fixture(t){
 const f=await postgresFixture();t.after(f.close);await f.engine.exec(await readFile(new URL('./schema.sql',import.meta.url),'utf8'));
 let clock=Date.now(),manifest=ociFixture(id,clock),calls=0;const store=createAutomationStore(f.db),now=()=>clock;
 const row={project:PROJECT,...TARGETS.production,deployment_id:deployed,status:'SUCCESS',sha:manifest.candidate_sha,image_digest:manifest.artifact_digest,current:true};
 const production={...TARGETS.production,project:PROJECT,imageOnly:true,publishImage:async input=>{calls++;assert.equal(input.artifact_digest,manifest.artifact_digest);assert.deepEqual(input.expected,{deployment_id:manifest.production_deployment_id,candidate_sha:manifest.base_sha,artifact_digest:manifest.base_artifact_digest});assert.equal(Object.hasOwn(input,'branch'),false);return {id:deployed};},status:async()=>row};
 const verifier={check:async()=>structuredClone(manifest)},actor={...f.root,active:1,is_master:1};
 const opts={store,verifier,production,now};return {...f,store,opts,actor,row,create:()=>createOciPublisher(opts),get manifest(){return manifest;},set manifest(v){manifest=v;},advance:ms=>clock+=ms,calls:()=>calls};
}
test('immutable publisher binds approval to evidence, submits once, and confirms actual deployment before published',async t=>{
 const f=await fixture(t),p=f.create(),o=await p.prepare({});assert.equal(o.state,'awaiting_approval');assert.equal(f.calls(),0);
 await assert.rejects(p.approve(id,o.manifest.manifest_hash,{...f.actor,is_master:0}),{code:'OCI_MASTER_REQUIRED'});
 await assert.rejects(p.approve(id,'forged',f.actor),{code:'OCI_MANIFEST_CHANGED'});
 const approvals=await Promise.allSettled([1,2].map(()=>p.approve(id,o.manifest.manifest_hash,f.actor)));assert.equal(approvals.filter(x=>x.status==='fulfilled').length,1);
 await Promise.all([p.publish(id),p.publish(id)]);assert.equal(f.calls(),1);assert.equal((await f.store.offerFor(id)).state,'deploying');
 assert.equal((await p.reconcile(id)).state,'published');assert.equal(await p.publish(id),null);assert.equal(f.calls(),1);
});
test('changed production image, deployment, signed receipt or CI attempt invalidates approval',async t=>{
 const f=await fixture(t),p=f.create(),o=await p.prepare({});
 for(const change of [{base_artifact_digest:'sha256:'+'3'.repeat(64)},{production_deployment_id:deployed},{peer_receipt_hash:'4'.repeat(64)},{ci_attempt:2}]){
  const {manifest_hash,...m}=o.manifest;f.manifest=bindOciManifest({...m,...change});await assert.rejects(p.approve(id,o.manifest.manifest_hash,f.actor),{code:'OCI_EVIDENCE_CHANGED'});
 }assert.equal(f.calls(),0);assert.equal((await f.store.offerFor(id)).state,'awaiting_approval');
});
test('evidence expiring during recheck and non-OCI legacy reports cannot authorize',async t=>{
 const f=await fixture(t),p=f.create(),o=await p.prepare({});f.opts.verifier.check=async()=>{f.advance(900001);return f.manifest;};
 await assert.rejects(p.approve(id,o.manifest.manifest_hash,f.actor),{code:'OCI_EVIDENCE_EXPIRED'});assert.equal(f.calls(),0);
 const legacy={...o.manifest,artifact_kind:'git_commit'};assert.throws(()=>validateOciManifest(legacy),{code:'OCI_MANIFEST_INVALID'});
 assert.throws(()=>createOciPublisher({...f.opts,production:{...f.opts.production,imageOnly:false}}),{code:'OCI_PUBLISHER_NOT_CONFIGURED'});
});
test('dispatch uncertainty never repeats and blocks a second proposal until manual reconciliation',async t=>{
 const f=await fixture(t);let attempts=0;f.opts.production.publishImage=async()=>{attempts++;throw Error('private-provider-body');};const p=f.create(),o=await p.prepare({});await p.approve(id,o.manifest.manifest_hash,f.actor);
 assert.equal((await p.publish(id)).state,'review_required');await p.publish(id);await p.recover();assert.equal(attempts,1);
 f.manifest=ociFixture('8'.repeat(24),Date.now());const other=await p.prepare({});await p.approve(other.id,other.manifest.manifest_hash,f.actor);await assert.rejects(p.publish(other.id),{code:'PUBLICATION_ALREADY_ACTIVE'});assert.equal(attempts,1);
 assert.ok(!JSON.stringify(await f.store.list()).includes('private-provider-body'));
});
test('audit failure after dispatch is recorded as uncertain without redispatch',async t=>{
 const f=await fixture(t);let first=true;const wrapped={...f.store,finishPublish:async(...args)=>{if(first){first=false;throw Error('audit down');}return f.store.finishPublish(...args);}};const p=createOciPublisher({...f.opts,store:wrapped}),o=await p.prepare({});await p.approve(id,o.manifest.manifest_hash,f.actor);await p.publish(id);assert.equal(f.calls(),1);assert.equal((await f.store.offerFor(id)).state,'review_required');await p.publish(id);assert.equal(f.calls(),1);
});
test('interruption after durable claim never dispatches automatically on restart',async t=>{
 const f=await fixture(t),p=f.create(),o=await p.prepare({});await p.approve(id,o.manifest.manifest_hash,f.actor);await f.store.claimApproved(id);await f.create().recover();assert.equal((await f.store.offerFor(id)).state,'review_required');assert.equal(await p.publish(id),null);assert.equal(f.calls(),0);
});
test('changes after approval and an expired original authorization stop before dispatch',async t=>{
 for(const changed of [true,false]){
  const f=await fixture(t),p=f.create(),o=await p.prepare({});await p.approve(id,o.manifest.manifest_hash,f.actor);
  if(changed){const {manifest_hash,...m}=f.manifest;f.manifest=bindOciManifest({...m,peer_receipt_hash:'4'.repeat(64)});}else f.advance(900001);
  assert.equal((await p.publish(id)).state,'blocked');assert.equal(f.calls(),0);assert.equal(await p.publish(id),null);
 }
});
test('success with a wrong image, revision, scope or a replaced deployment never counts as published',async t=>{
 for(const change of [{image_digest:'sha256:'+'3'.repeat(64)},{sha:'f'.repeat(40)},{service:TARGETS.homolog.service},{current:false}]){
  const f=await fixture(t),p=f.create(),o=await p.prepare({});await p.approve(id,o.manifest.manifest_hash,f.actor);await p.publish(id);Object.assign(f.row,change);
  assert.equal((await p.reconcile(id)).state,'review_required');assert.equal(f.calls(),1);
 }
});
test('two separately approved proposals cannot dispatch production concurrently',async t=>{
 const f=await fixture(t),p=f.create(),one=await p.prepare({});await p.approve(id,one.manifest.manifest_hash,f.actor);
 const secondId='8'.repeat(24),second=ociFixture(secondId,Date.now());f.opts.verifier.check=async req=>req?.proposal_id===id?one.manifest:second;
 const two=await p.prepare({proposal_id:secondId});await p.approve(secondId,two.manifest.manifest_hash,f.actor);
 const outcomes=await Promise.allSettled([p.publish(id),p.publish(secondId)]);assert.equal(outcomes.filter(r=>r.status==='fulfilled'&&r.value?.state==='deploying').length,1);assert.equal(f.calls(),1);
});
