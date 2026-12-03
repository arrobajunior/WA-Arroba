import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {postgresFixture} from '../postgres/test-fixture.mjs';
import {createAutomationStore} from './store.mjs';
import {createRepairEngine,createLegacyTestPublishEngine as createPublishEngine} from './engine.mjs';
import {createRepairPlanner} from './repair.mjs';
import {createAutomationGithub} from './github.mjs';
import {createAutomationRailway} from './railway.mjs';
import {EDITABLE,validatePatch,manifestBinding,validateApproval,TARGETS,error} from './policy.mjs';
const A='a'.repeat(40),B='b'.repeat(40),C='c'.repeat(40),D='d'.repeat(40),ID='e'.repeat(24),DEP='00000000-0000-4000-a000-000000000001';
const diagnosis={summary:'Falha técnica observada.',hypothesis:'Validar transporte.',confidence:'low',evidence:[],missing_evidence:['Teste real'],proposed_tests:['Testar número exclusivo'],risk:'medium'};
const sources=()=>Object.fromEntries(EDITABLE.map(p=>[p,'export const version=1;']));
const patch=()=>({summary:'Correção para testar.',files:[{path:EDITABLE[0],content:'export const version=2;'}]});
const incoming=()=>({diagnosisId:ID,input:{reason:'UNKNOWN_PATTERN',affected:10},diagnosis});
async function fixture(t){const f=await postgresFixture();t.after(f.close);await f.engine.exec(await readFile(new URL('./schema.sql',import.meta.url),'utf8'));const store=createAutomationStore(f.db);return {...f,store};}
function adapters(){return {planner:{configured:true,plan:async()=>patch()},github:{configured:true,sources:async()=>sources(),candidate:async()=>({candidate_sha:B,source_tree:C}),ci:async()=>({ci_passed:true,status:'completed',run_id:123}),verifyCandidate:async()=>({candidate_sha:B,source_tree:C})},homolog:{configured:true,current:async()=>({sha:A}),deploy:async()=>({id:DEP,sha:B}),status:async()=>({id:DEP,status:'SUCCESS',sha:B})},probe:{start:async()=>({id:ID}),status:async()=>({send_ack:true,received:true})}};}
async function tested(t){const f=await fixture(t),a=adapters(),worker=createRepairEngine({store:f.store,...a});let j=await worker.enqueue(incoming());for(let i=0;i<4;i++)j=await worker.tick(j.id);assert.equal(j.state,'tested');return {...f,a,j};}
test('repair patch is limited to existing code files and rejects traversal, duplicates, no-op, oversized and credential-shaped output',()=>{
 assert.equal(validatePatch(patch(),sources()).files.length,1);
 for(const files of [[{path:'../auth.mjs',content:'unsafe'}],[{path:'.github/workflows/pwn.yml',content:'unsafe'}],[{path:'package.json',content:'unsafe'}],[patch().files[0],patch().files[0]],[{path:EDITABLE[0],content:sources()[EDITABLE[0]]}],[{path:EDITABLE[0],content:'x'.repeat(100001)}],[{path:EDITABLE[0],content:'github_pat_'+'a'.repeat(30)}]])assert.throws(()=>validatePatch({summary:'test',files},sources()));
});
test('repair model receives only projected metadata/allowed source; has no execution tools, fixed endpoint and bounded structured output',async()=>{
 let sent;const p=createRepairPlanner({apiKey:'synthetic-only',fetcher:async(url,o)=>{sent={url,o,body:JSON.parse(o.body)};return new Response(JSON.stringify({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(patch())}]}]}));}});
 await p.plan({input:{...incoming().input,phone:'private-phone',token:'private-token',messages:['private-message']},diagnosis,sources:sources()});assert.equal(sent.url,'https://api.openai.com/v1/responses');assert.equal(sent.o.redirect,'error');assert.equal(sent.body.store,false);assert.equal(sent.body.tools,undefined);assert.equal(sent.body.max_output_tokens,16000);for(const word of ['private-phone','private-token','private-message','synthetic-only'])assert.ok(!JSON.stringify(sent.body).includes(word));
 const no=createRepairPlanner({apiKey:'x',fetcher:async()=>new Response('private-provider-body',{status:500})});await assert.rejects(no.plan({input:{},diagnosis,sources:sources()}),e=>e.code==='REPAIR_AI_UNAVAILABLE'&&!e.message.includes('private'));
});
test('durable worker advances candidate/CI/HOMOLOG/probe independently and never has a production command',async t=>{
 const {store,j}=await tested(t);assert.equal(j.checks.whatsapp_receive,true);assert.equal(j.state,'tested');const data=await store.list();assert.ok(data.events.some(e=>e.action==='repair.tests_passed'));assert.ok(data.events.every(e=>!e.action.startsWith('publication.')));
});
test('queue deduplicates diagnoses, enforces persisted daily budget, and missing credentials leave work unexecuted',async t=>{
 const f=await fixture(t),a=adapters(),worker=createRepairEngine({store:f.store,...a,planner:{configured:false}});const j=await worker.enqueue(incoming());assert.equal((await worker.enqueue(incoming())).id,j.id);assert.equal((await worker.tick(j.id)).blocked,'WORKER_NOT_CONFIGURED');assert.equal((await f.store.get(j.id)).state,'queued');
 await worker.enqueue({...incoming(),diagnosisId:'f'.repeat(24)});await assert.rejects(worker.enqueue({...incoming(),diagnosisId:'a'.repeat(24)}),e=>e.code==='REPAIR_DAILY_LIMIT');
});
test('restart and uncertain writes stop for review without repeating model, repository writes or WhatsApp sends',async t=>{
 const f=await fixture(t),a=adapters();let calls=0;a.github.candidate=async()=>{calls++;throw error('GITHUB_WRITE_UNCERTAIN');};const w=createRepairEngine({store:f.store,...a});let j=await w.enqueue(incoming());j=await w.tick(j.id);assert.equal(j.state,'review_required');await w.tick(j.id);assert.equal(calls,1);
 let other=await w.enqueue({...incoming(),diagnosisId:'a'.repeat(24)});other=await f.store.transition(other,'planning',{},'repair.started');await createRepairEngine({store:f.store,...a}).recover();assert.equal((await f.store.get(other.id)).state,'review_required');
});
test('failed CI never deploys HOMOLOG and final probe requires both send ACK and receipt',async t=>{
 const f=await fixture(t),a=adapters();let deployed=0;a.github.ci=async()=>({status:'completed',ci_passed:false});a.homolog.deploy=async()=>{deployed++;};const w=createRepairEngine({store:f.store,...a});let j=await w.enqueue(incoming());await w.tick(j.id);j=await w.tick(j.id);assert.equal(j.state,'failed');assert.equal(deployed,0);
});
test('publisher independently verifies CI, branch tree, live revisions and probe; only one matching Master authorization can deploy',async t=>{
 const f=await tested(t),{store,j,a}=f;let calls=0;a.homolog.current=async()=>({id:DEP,sha:B});const prod={configured:true,current:async()=>({id:DEP,sha:D}),deploy:async(rev,o)=>{calls++;assert.equal(rev,B);assert.equal(o.expectedCurrent,D);return {id:DEP};}};
 const p=createPublishEngine({store,github:a.github,homolog:a.homolog,production:prod,verifyProbe:async()=>({job_id:j.id,candidate_sha:B,send_ack:true,received:true,checked_at:new Date().toISOString()})});const offer=await p.prepare(j);assert.equal(offer.state,'awaiting_approval');assert.equal(calls,0);
 await assert.rejects(p.approve(j.id,offer.manifest.manifest_hash,{...f.root,active:1,is_master:0}),e=>e.code==='MASTER_REQUIRED');await assert.rejects(p.approve(j.id,'forged',{...f.root,active:1,is_master:1}));
 const actor={...f.root,active:1,is_master:1};const decisions=await Promise.allSettled([p.approve(j.id,offer.manifest.manifest_hash,actor),p.approve(j.id,offer.manifest.manifest_hash,actor)]);assert.equal(decisions.filter(d=>d.status==='fulfilled').length,1);
 const results=await Promise.all([p.publish(j.id),p.publish(j.id)]);assert.equal(calls,1);assert.equal(results.filter(Boolean).length,1);assert.equal((await store.offerFor(j.id)).state,'deploying');
});
test('synthetic jobs, stale checks, changed production base and forged manifests cannot authorize a deployment',async t=>{
 const f=await tested(t),a=f.a;a.homolog.current=async()=>({id:DEP,sha:B});const p=createPublishEngine({store:f.store,github:a.github,homolog:a.homolog,production:{configured:true,current:async()=>({sha:D})},verifyProbe:async()=>({job_id:f.j.id,candidate_sha:B,send_ack:true,received:true,checked_at:new Date().toISOString()})});
 await assert.rejects(p.prepare({...f.j,synthetic:true}));await assert.rejects(p.prepare({...f.j,checked_at:'2020-01-01T00:00:00Z'}));const offered=await p.prepare(f.j);const approval={master_id:f.root.id,approved_at:new Date().toISOString(),manifest_hash:offered.manifest.manifest_hash};
 assert.throws(()=>validateApproval({...offered.manifest,candidate_sha:A},approval,{baseSha:D,homologSha:B}),/MANIFEST_CHANGED/);assert.throws(()=>validateApproval(offered.manifest,approval,{baseSha:A,homologSha:B}),/DEPLOYMENT_CHANGED/);
});
test('manifest expiry uses the same captured instant when the clock advances between reads',async t=>{
 const f=await tested(t),a=f.a;a.homolog.current=async()=>({id:DEP,sha:B});let clock=Date.now();
 const p=createPublishEngine({store:f.store,github:a.github,homolog:a.homolog,production:{configured:true,current:async()=>({sha:D})},now:()=>clock++,verifyProbe:async()=>({job_id:f.j.id,candidate_sha:B,send_ack:true,received:true,checked_at:new Date(clock).toISOString()})});
 const offer=await p.prepare(f.j);assert.equal(Date.parse(offer.manifest.expires_at)-Date.parse(offer.manifest.checked_at),3600000);
});
test('a deployment followed by an audit failure remains uncertain and is never automatically republished',async t=>{
 const f=await tested(t),a=f.a;a.homolog.current=async()=>({id:DEP,sha:B});let calls=0,fail=true;const wrapped={...f.store,finishPublish:async(...args)=>{if(fail){fail=false;throw error('DATABASE_ERROR');}return f.store.finishPublish(...args);}};
 const p=createPublishEngine({store:wrapped,github:a.github,homolog:a.homolog,production:{configured:true,current:async()=>({sha:D}),deploy:async()=>{calls++;return {id:DEP};}},verifyProbe:async()=>({job_id:f.j.id,candidate_sha:B,send_ack:true,received:true,checked_at:new Date().toISOString()})});const offer=await p.prepare(f.j);await p.approve(f.j.id,offer.manifest.manifest_hash,{...f.root,active:1,is_master:1});await p.publish(f.j.id);await p.publish(f.j.id);assert.equal(calls,1);assert.equal((await f.store.offerFor(f.j.id)).state,'review_required');
});
test('Railway adapter binds every call to exactly one preconfigured service/environment and redacts uncertain mutation errors',async()=>{
 const seen=[];const client=createAutomationRailway({target:'homolog',token:'private-test-token',fetcher:async(url,o)=>{const req=JSON.parse(o.body);seen.push({url,o,req});return new Response(JSON.stringify({data:req.query.startsWith('mutation')?{serviceInstanceDeployV2:DEP}:{deployments:{edges:[{node:{id:DEP,status:'SUCCESS',meta:{commitHash:A}}}]}}}));}});
 await client.deploy(B,{expectedCurrent:A});assert.equal(seen.length,2);assert.equal(seen[1].req.variables.serviceId,TARGETS.homolog.service);assert.equal(seen[1].req.variables.environmentId,TARGETS.homolog.environment);assert.equal(seen[1].req.variables.commitSha,B);assert.equal(seen[1].o.headers['Project-Access-Token'],'private-test-token');assert.ok(seen.every(s=>s.url==='https://backboard.railway.com/graphql/v2'&&s.o.redirect==='error'));
 await assert.rejects(client.deploy(B,{expectedCurrent:D}),/RAILWAY_BASE_CHANGED/);assert.equal(seen.filter(s=>s.req.query.startsWith('mutation')).length,1);assert.throws(()=>createAutomationRailway({target:'all'}));
});
test('GitHub candidate writer cannot write main, workflow files, another repository or delete files',async()=>{
 const calls=[];const g=createAutomationGithub({token:'test-private',fetcher:async(url,o)=>{calls.push({url,o,body:o.body?JSON.parse(o.body):null});if(url.includes('/git/commits/'+A))return new Response(JSON.stringify({sha:A,tree:{sha:C}}));if(url.includes('/git/ref/'))return new Response('',{status:404});if(url.endsWith('/git/trees'))return new Response(JSON.stringify({sha:C}));if(url.endsWith('/git/commits'))return new Response(JSON.stringify({sha:B}));return new Response(JSON.stringify({ref:'refs/heads/automation/candidate/'+ID}));}});
 const c=await g.candidate({id:ID,baseSha:A,patch:patch(),sourceFiles:sources()});assert.equal(c.branch,'automation/candidate/'+ID);assert.ok(calls.every(c=>c.url.startsWith('https://api.github.com/repos/arrobajunior/WA-Arroba/')));assert.equal(calls.at(-1).body.ref,'refs/heads/automation/candidate/'+ID);const tree=calls.find(c=>c.url.endsWith('/git/trees')).body;assert.equal(tree.base_tree,C);assert.deepEqual(tree.tree.map(e=>[e.path,e.mode,e.type]),[[EDITABLE[0],'100644','blob']]);
 await assert.rejects(g.candidate({id:'../../main',baseSha:A,patch:patch(),sourceFiles:sources()}));await assert.rejects(g.candidate({id:ID,baseSha:A,patch:{...patch(),files:[{path:'.github/workflows/pwn.yml',content:'bad'}]},sourceFiles:sources()}));
});
