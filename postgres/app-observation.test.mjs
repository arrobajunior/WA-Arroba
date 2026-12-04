import test from 'node:test';import assert from 'node:assert/strict';import {generateKeyPairSync,sign} from 'node:crypto';
import {postgresFixture} from './test-fixture.mjs';import {createPostgresInstanceActivity} from './instance-activity.mjs';
import {createAppObservationReader} from '../automation/app-observation.mjs';import {createPeerObservationSigner} from '../automation/peer-observation.mjs';
import {createDeliveryVerifier} from '../automation/delivery-verifier.mjs';import {createEvidenceVerifier,evidenceBytes} from '../automation/evidence-verifier.mjs';import {PROJECT,TARGETS,REPOSITORY} from '../automation/policy.mjs';
const clock=1796400000000,now=()=>clock,iso=n=>new Date(clock+n).toISOString(),challenge='d'.repeat(24),revision='a'.repeat(40),peerRevision='c'.repeat(40),sender='15551111111',receiver='15550000000';
async function fixture(t,{patch={},noFinish=false}={}){
 const f=await postgresFixture();t.after(f.close);const instance=f.ids[0],keys=generateKeyPairSync('ed25519'),signer=createPeerObservationSigner({privateKey:keys.privateKey,phone:receiver,appPhone:sender,revision:peerRevision,now:()=>clock-2000}),info=signer.publicInfo();
 const receipt=signer.attest({mode:'cross_account',revision:peerRevision,id:challenge,started_at:clock-5000,expires_at:clock+85000,challenge_seen:true,challenge_id:'challenge',challenge_seen_at:clock-4000,reply_sent:true,reply_id:'reply',reply_sent_at:clock-3000,reply_delivered_at:clock-2000,reply_ack_evidence:3,error:null});
 const value={mode:'cross_account',state:'delivery_verified',id:challenge,revision,peer_revision:peerRevision,started_at:clock-5000,finished_at:clock-1000,challenge_seen:true,reply_received:true,sender_ack:'device',peer_reply_ack:3,error:null,peer_receipt_evidence:receipt,peer_receipt_context:{challengeId:challenge,peerRevision,startedAt:clock-5000,expiresAt:clock+85000,challengeMessageId:'challenge',replyMessageId:'reply'}};
 Object.assign(value,patch);
 const activity=createPostgresInstanceActivity(f.db,{now:()=>clock-900}),ctx=await activity.begin({actor:activity.userActor(f.root),action:'probe.requested',details:{mode:'cross_account',revision}});
 const record=await activity.record({actor:ctx.actor,action:'probe.completed',outcome:'success',request_id:ctx.request_id,after:value});if(!noFinish)await activity.finish(ctx,{after:{id:challenge,mode:'cross_account',state:'delivery_verified'}});
 await f.db.run('UPDATE instances SET phone=$1 WHERE id=$2',[sender,instance]);
 await f.db.run("INSERT INTO messages(id,instance_id,recipient,body,type,status,ack,created_at,provider_id,direction,reference_id) VALUES($1,$2,$3,$4,'chat','sent','device',$5,'challenge','out',$6)",['1'.repeat(24),instance,receiver,'WA-HOMOLOG:'+challenge,iso(-5000),'probe:'+challenge]);
 await f.db.run("INSERT INTO messages(id,instance_id,recipient,body,type,status,ack,created_at,provider_id,direction) VALUES($1,$2,$3,$4,'chat','received','device',$5,'reply','in')",['2'.repeat(24),instance,'synthetic-lid@lid','WA-HOMOLOG-REPLY:'+challenge,iso(-2000)]);
 const context={project:PROJECT,environment:TARGETS.homolog.environment,service:TARGETS.homolog.service},options={db:f.db,context,instanceId:instance,senderPhone:sender,receiverPhone:receiver};
 return {...f,value,record,ctx,options,info,reader:createAppObservationReader(options)};
}
test('reader correlates real persisted audit and rows in one read-only snapshot without selecting secrets or exposing body/phone',async t=>{
 const f=await fixture(t),start=f.queries.length,a=await f.reader.read(challenge);assert.equal(a.challenge_message_id,'challenge');assert.equal(a.reply_message_id,'reply');assert.equal(a.sender_ack,3);assert.equal(a.audit_record_id,f.record);
 const queries=f.queries.slice(start);assert.ok(queries.includes('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY'));assert.ok(queries.every(q=>!/(sessions|wa_keys|token|password_hash|SELECT \*)/.test(q)));assert.ok(!JSON.stringify(a).includes(sender));assert.ok(!JSON.stringify(a).includes(receiver));assert.ok(!JSON.stringify(a).includes('WA-HOMOLOG'));
});
test('absent or mutated message evidence cannot be replaced by booleans in the completed audit',async t=>{
 const f=await fixture(t);
 for(const [column,value,good] of [['ack','server','device'],['direction','in','out'],['provider_id','other','challenge'],['recipient','15559999999',receiver],['status','unknown','sent'],['body','other','WA-HOMOLOG:'+challenge]]){
  await f.db.run('UPDATE messages SET '+column+'=$1 WHERE id=$2',[value,'1'.repeat(24)]);await assert.rejects(f.reader.read(challenge),{code:'APP_OBSERVATION_NOT_VERIFIED'});await f.db.run('UPDATE messages SET '+column+'=$1 WHERE id=$2',[good,'1'.repeat(24)]);
 }
 await f.db.run('DELETE FROM messages WHERE id=$1',['2'.repeat(24)]);await assert.rejects(f.reader.read(challenge),{code:'APP_OBSERVATION_NOT_VERIFIED'});
});
test('duplicate completion, incomplete audit and changed outer nonce/revision/instance identity fail closed',async t=>{
 for(const patch of [{mode:'same_account_sync'},{id:'e'.repeat(24)},{revision:'e'.repeat(40)},{started_at:clock-6000},{peer_reply_ack:2},{finished_at:clock+90000}])await t.test(JSON.stringify(patch),async child=>{const f=await fixture(child,{patch});await assert.rejects(f.reader.read(challenge),{code:'APP_OBSERVATION_NOT_VERIFIED'});});
 await t.test('incomplete lifecycle',async child=>{const f=await fixture(child,{noFinish:true});await assert.rejects(f.reader.read(challenge));});
 await t.test('duplicate completion',async child=>{const f=await fixture(child);const a=createPostgresInstanceActivity(f.db,{now});await a.record({action:'probe.completed',outcome:'success',request_id:f.ctx.request_id,after:f.value});await assert.rejects(f.reader.read(challenge));});
 await t.test('changed instance',async child=>{const f=await fixture(child);await f.db.run('UPDATE instances SET phone=$1 WHERE id=$2',['15559999999',f.ids[0]]);await assert.rejects(f.reader.read(challenge));});
});
test('foreign environment, same account and raw database errors are refused without leaking details',async t=>{
 const f=await fixture(t);assert.throws(()=>createAppObservationReader({...f.options,context:{...f.options.context,environment:TARGETS.production.environment}}));assert.throws(()=>createAppObservationReader({...f.options,receiverPhone:sender}));
 const bad=createAppObservationReader({...f.options,db:{transaction:async()=>{throw Error('private database address/password');}}});await assert.rejects(bad.read(challenge),e=>e.message==='APP_OBSERVATION_NOT_VERIFIED');await assert.rejects(f.reader.read('not-a-challenge'));
});
test('persisted DB rows plus signed peer observation integrate into the existing OCI verifier without granting peer app claims',async t=>{
 const f=await fixture(t),digest='sha256:'+'e'.repeat(64),workflow='9'.repeat(40),base='b'.repeat(40),tree='8'.repeat(40);
 const h={project:PROJECT,environment:TARGETS.homolog.environment,service:TARGETS.homolog.service,status:'SUCCESS',deployment_id:'10000000-0000-4000-a000-000000000001',sha:revision,image_digest:digest,image_reference:'ghcr.io/arrobajunior/wa-arroba-homolog-private@'+digest,deployed_at:iso(-10000)};
 const p={project:PROJECT,environment:TARGETS.production.environment,service:TARGETS.production.service,status:'SUCCESS',deployment_id:'20000000-0000-4000-a000-000000000002',sha:base,image_digest:'sha256:'+'0'.repeat(64)};
 const platform={homolog:async()=>({...h}),production:async()=>({...p})},delivery=createDeliveryVerifier({app:f.reader,platform,peerPublicKey:f.info.public_key,peerKeyId:f.info.key_id,peerRevision,now});
 const buildKey=generateKeyPairSync('ed25519'),build={kind:'oci_image',repository:REPOSITORY,candidate_sha:revision,source_tree:tree,artifact_digest:digest,workflow_blob:workflow,ci_run_id:1,ci_attempt:1,built_at:iso(-20000),synthetic:false};
 const options={buildPublicKey:buildKey.publicKey.export({type:'spki',format:'pem'}),peerPublicKey:f.info.public_key,workflowBlob:workflow,platform,delivery,github:{candidate:async()=>({parent_sha:base,source_tree:tree,files:['postgres/transport.mjs']}),ci:async()=>({sha:revision,workflow_blob:workflow,status:'completed',conclusion:'success',run_id:1,attempt:1,latest_attempt:1,harness_verified:true})},artifact:{read:async()=>({payload:build,signature:sign(null,evidenceBytes(build),buildKey.privateKey).toString('base64')})},now};
 const verifier=createEvidenceVerifier(options),request={proposal_id:'f'.repeat(24),candidate_sha:revision,base_sha:base,artifact_digest:digest,challenge_id:challenge},manifest=await verifier.check(request);assert.equal(manifest.checks.whatsapp_receive,true);assert.equal(manifest.checks.whatsapp_send_ack,true);assert.equal(manifest.homolog_deployment_id,h.deployment_id);
 assert.throws(()=>createEvidenceVerifier({...options,peer:{read:async()=>null}}),{code:'VERIFIER_NOT_CONFIGURED'});assert.throws(()=>createEvidenceVerifier({...options,delivery:{...delivery,peerKeyId:'0'.repeat(64)}}),{code:'VERIFIER_PEER_PIN_MISMATCH'});
 delete h.image_reference;await assert.rejects(verifier.check(request),{code:'DELIVERY_IMAGE_NOT_VERIFIED'});
});
