import test from 'node:test';
import assert from 'node:assert/strict';
import {ociFixture} from '../automation/oci-fixture.mjs';
import {bindOciManifest} from '../automation/oci-manifest.mjs';
import {createReleaseFlow} from './release-flow.mjs';
import {createPostgresInstanceActivity} from './instance-activity.mjs';
import {postgresFixture} from './test-fixture.mjs';
import {apiFixture} from './api-fixture.mjs';
const diagnosis={summary:'Causa ainda não confirmada.',hypothesis:'Verificar protocolo.',confidence:'low',evidence:[],missing_evidence:['Testes reais'],proposed_tests:['Validar número exclusivo'],risk:'medium'};
async function seed(db,synthetic=false){const id=(synthetic?'c':'d').repeat(24),a=createPostgresInstanceActivity(db);await a.record({action:'ai.started',request_id:id,details:{input:{reason:synthetic?'SYNTHETIC_TEST':'UNKNOWN_PATTERN'}}});await a.record({action:'ai.diagnosed',request_id:id,details:{diagnosis}});return id;}
const owner={active:()=>true,assert:async()=>{}};
const master=f=>({...f.root,active:1,is_master:1});
const evidence=ociFixture;
test('plans persist, concurrent preparation is deduplicated and incomplete diagnoses cannot be promoted',async t=>{
 const f=await postgresFixture();t.after(f.close);const id=await seed(f.db),opts={db:f.db,ownership:owner},flow=createReleaseFlow(opts);
 const results=await Promise.all([flow.propose(id,master(f)),flow.propose(id,master(f))]);assert.equal(results[0].id,results[1].id);assert.equal(results[0].state,'awaiting_evidence');
 const reloaded=await createReleaseFlow(opts).list();assert.equal(reloaded.proposals.length,1);assert.equal(reloaded.publishing_ready,false);assert.equal(reloaded.proposals[0].can_approve,false);await assert.rejects(flow.propose('e'.repeat(24)),e=>e.code==='diagnosis_incomplete');
 await assert.rejects(flow.propose(id,{...f.user,active:1}),e=>e.status===403);
});
test('browser claims cannot replace trusted verification; master cannot approve with missing executor or publisher',async t=>{
 const f=await postgresFixture();t.after(f.close);const id=await seed(f.db),flow=createReleaseFlow({db:f.db,ownership:owner});const p=await flow.propose(id);
 await assert.rejects(flow.recordVerification(p.id,evidence(p.id,Date.now())),e=>e.code==='verification_unavailable');
 await assert.rejects(flow.decide(p.id,{decision:'approve',manifest_hash:'forged'},master(f)),e=>e.code==='approval_not_ready');
 await assert.rejects(flow.decide(p.id,{decision:'reject',checks:{unit:true}},master(f)),e=>e.code==='invalid_decision');
 await assert.rejects(flow.decide(p.id,{decision:'reject'},{...master(f),is_master:0}),e=>e.code==='master_required');
 assert.equal((await flow.decide(p.id,{decision:'reject'},master(f))).state,'rejected');await assert.rejects(flow.decide(p.id,{decision:'approve'},master(f)),e=>e.code==='proposal_closed');
});
test('trusted attestation binds exact revision/artifact/base/checks; changed hash and concurrent approvals are rejected',async t=>{
 const f=await postgresFixture();t.after(f.close);let clock=Date.now(),report;const flow=createReleaseFlow({db:f.db,ownership:owner,now:()=>clock,verifyEvidence:async receipt=>{assert.ok(receipt==='opaque-receipt'||receipt.proposal_id===report.proposal_id);return report;},publisherReady:true});
 const p=await flow.propose(await seed(f.db));report=evidence(p.id,clock);const checked=await flow.recordVerification(p.id,'opaque-receipt');assert.equal(checked.state,'awaiting_approval');assert.equal(checked.can_approve,true);
 await assert.rejects(flow.decide(p.id,{decision:'approve',manifest_hash:'bad'},master(f)),e=>e.code==='manifest_changed');
 const decisions=await Promise.allSettled([1,2].map(()=>flow.decide(p.id,{decision:'approve',manifest_hash:checked.manifest.manifest_hash},master(f))));assert.equal(decisions.filter(x=>x.status==='fulfilled').length,1);
 const done=(await flow.list()).proposals[0];assert.equal(done.state,'approved');assert.equal(done.events.at(-1).details.candidate_sha,report.candidate_sha);assert.equal(done.events.at(-1).actor_name,f.root.name);assert.equal(done.events.some(e=>e.action==='release.published'),false);
 await assert.rejects(flow.recordVerification(p.id,'opaque-receipt'),e=>e.code==='proposal_already_evaluated');clock+=900001;assert.equal((await flow.list()).proposals[0].state,'expired');
});
test('failed, expired and synthetic tests never authorize production',async t=>{
 const f=await postgresFixture();t.after(f.close);let clock=Date.now(),report;const flow=createReleaseFlow({db:f.db,ownership:owner,now:()=>clock,verifyEvidence:async()=>report,publisherReady:true});
 let p=await flow.propose(await seed(f.db));report=evidence(p.id,clock);report.checks.whatsapp_receive=false;await assert.rejects(flow.recordVerification(p.id,'opaque'),e=>e.code==='invalid_evidence');await assert.rejects(flow.decide(p.id,{decision:'approve'},master(f)),e=>e.code==='approval_not_ready');
 p=await flow.propose(await seed(f.db,true));report=evidence(p.id,clock);await flow.recordVerification(p.id,'opaque');assert.equal((await flow.list()).proposals[0].can_approve,false);await assert.rejects(flow.decide(p.id,{decision:'approve'},master(f)),e=>e.code==='approval_not_ready');clock+=900001;await assert.rejects(flow.decide(p.id,{decision:'approve'},master(f)),e=>e.code==='proposal_closed');
});
test('unverified identifiers, missing checks, stale or mismatched receipts are rejected before audit',async t=>{
 const f=await postgresFixture();t.after(f.close);const time=Date.now();let report;const flow=createReleaseFlow({db:f.db,ownership:owner,now:()=>time,verifyEvidence:async()=>report});const p=await flow.propose(await seed(f.db));
 for(const patch of [{proposal_id:'e'.repeat(24)},{candidate_sha:'main'},{artifact_digest:'latest'},{checked_at:new Date(time-900001).toISOString()},{checked_at:new Date(time+60001).toISOString()},{checks:{unit:true}}]){report={...evidence(p.id,time),...patch};await assert.rejects(flow.recordVerification(p.id,'receipt'),e=>e.code==='invalid_evidence');}
 assert.equal((await flow.list()).proposals[0].events.length,1);
});
test('panel approval rechecks the exact proof outside the DB lock and never renews its original expiry',async t=>{
 const f=await postgresFixture();t.after(f.close);let clock=Date.now(),report,reads=0;const flow=createReleaseFlow({db:f.db,ownership:owner,now:()=>clock,publisherReady:true,verifyEvidence:async()=>{reads++;return report;}});
 const p=await flow.propose(await seed(f.db));report=evidence(p.id,clock);const checked=await flow.recordVerification(p.id,'receipt');assert.equal(checked.manifest.expires_at,report.expires_at);
 const original=report,{manifest_hash,...binding}=report;report=bindOciManifest({...binding,base_artifact_digest:'sha256:'+'3'.repeat(64)});
 await assert.rejects(flow.decide(p.id,{decision:'approve',manifest_hash:checked.manifest.manifest_hash},master(f)),e=>e.code==='evidence_changed');assert.equal((await flow.list()).proposals[0].state,'awaiting_approval');
 clock+=1000;report=bindOciManifest({...binding,checked_at:new Date(clock).toISOString(),expires_at:new Date(clock+900000).toISOString()});
 const done=await flow.decide(p.id,{decision:'approve',manifest_hash:checked.manifest.manifest_hash},master(f));assert.equal(done.state,'approved');assert.equal(done.manifest.expires_at,original.expires_at);assert.equal(reads,3);assert.equal(done.events.at(-1).details.base_artifact_digest,original.base_artifact_digest);
});
test('HTTP proposal and decision routes require admin session/CSRF and reject arbitrary evidence',async t=>{
 const f=await apiFixture(t,{releaseFlowFactory:opts=>createReleaseFlow(opts)}),id=await seed(f.db),cookie=await f.login();
 assert.equal((await f.request('/api/general-admin/ai/proposals',{method:'POST',data:{diagnosis_id:id}})).status,401);
 const userCookie=await f.login(f.user);assert.equal((await f.request('/api/general-admin/ai/proposals',{method:'POST',cookie:userCookie,data:{diagnosis_id:id}})).status,403);
 assert.equal((await f.request('/api/general-admin/ai/proposals',{method:'POST',cookie,data:{diagnosis_id:id},headers:{'X-Requested-With':''}})).status,403);
 assert.equal((await f.request('/api/general-admin/ai/proposals',{method:'POST',cookie,data:{diagnosis_id:id,checks:{unit:true}}})).status,400);
 const r=await f.request('/api/general-admin/ai/proposals',{method:'POST',cookie,data:{diagnosis_id:id}});assert.equal(r.status,201);const url='/api/general-admin/ai/proposals/'+r.body.proposal.id+'/decision';
 assert.equal((await f.request(url,{method:'POST',cookie,data:{decision:'approve',manifest_hash:'forged'}})).status,409);
 assert.equal((await f.request(url,{method:'POST',cookie,data:{decision:'reject'}})).status,200);
});
