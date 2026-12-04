import test from 'node:test';import assert from 'node:assert/strict';import {generateKeyPairSync} from 'node:crypto';
import {createDeliveryVerifier} from './delivery-verifier.mjs';import {createPeerObservationSigner} from './peer-observation.mjs';import {PROJECT,TARGETS} from './policy.mjs';
export function deliveryFixture(){
 let clock=1796400000000;const now=()=>clock,iso=n=>new Date(clock+n).toISOString(),revision='a'.repeat(40),peerRevision='c'.repeat(40),challenge='d'.repeat(24),digest='sha256:'+'e'.repeat(64);
 const signer=createPeerObservationSigner({privateKey:generateKeyPairSync('ed25519').privateKey,phone:'15550000000',appPhone:'15551111111',revision:peerRevision,now:()=>clock-2000});
 const envelope=signer.attest({mode:'cross_account',revision:peerRevision,id:challenge,started_at:clock-5000,expires_at:clock+85000,challenge_seen:true,challenge_id:'challenge',challenge_seen_at:clock-4000,reply_sent:true,reply_id:'reply',reply_sent_at:clock-3000,reply_delivered_at:clock-2000,reply_ack_evidence:3,error:null});
 const a={kind:'app_probe_observation',schema:1,challenge_id:challenge,app_revision:revision,peer_revision:peerRevision,started_at:iso(-5000),completed_at:iso(-1000),recorded_at:iso(-900),audit_request_id:'f'.repeat(24),audit_record_id:3,challenge_message_id:'challenge',reply_message_id:'reply',sender_ack:3,reply_received:true,peer_receipt:envelope};
 const h={project:PROJECT,environment:TARGETS.homolog.environment,service:TARGETS.homolog.service,status:'SUCCESS',deployment_id:'10000000-0000-4000-a000-000000000001',sha:revision,image_digest:digest,image_reference:'ghcr.io/arrobajunior/wa-arroba-homolog-private@'+digest,deployed_at:iso(-10000)};
 const info=signer.publicInfo(),opts={app:{read:async()=>structuredClone(a)},platform:{homolog:async()=>structuredClone(h)},peerPublicKey:info.public_key,peerKeyId:info.key_id,peerRevision,now};
 const request={candidate_sha:revision,artifact_digest:digest,challenge_id:challenge,deployment_id:h.deployment_id};
 return {opts,request,a,h,signer,advance:n=>clock+=n,create:()=>createDeliveryVerifier(opts)};
}
test('separate peer signature, persisted app observation and stable provider image compose a full delivery observation',async()=>{
 const f=deliveryFixture(),v=await f.create().check(f.request);assert.equal(v.delivery.reply_received,true);assert.equal(v.delivery.sender_ack,3);assert.equal(v.delivery.artifact_digest,f.h.image_digest);assert.match(v.peer_receipt_hash,/^[a-f0-9]{64}$/);assert.equal(v.delivery.peer_service,'08a24b04-6cfe-4dca-a7e7-140c64f1fca4');assert.ok(!JSON.stringify(v).includes('PUBLIC KEY'));assert.ok(!JSON.stringify(v).includes('1555'));
});
test('caller reports, bootstrap source builds, tags, wrong digests and foreign deployments cannot pass image gate',async()=>{
 const f=deliveryFixture();await assert.rejects(f.create().check({...f.request,passed:true}),{code:'DELIVERY_REQUEST_INVALID'});
 for(const patch of [{image_digest:null},{image_reference:'ghcr.io/arrobajunior/wa-arroba-homolog-private:latest'},{image_reference:'other@'+f.h.image_digest},{sha:'f'.repeat(40)},{service:TARGETS.production.service},{status:'DEPLOYING'}]){const x=deliveryFixture();Object.assign(x.h,patch);let reads=0;x.opts.app.read=async()=>{reads++;return x.a;};await assert.rejects(x.create().check(x.request),{code:'DELIVERY_IMAGE_NOT_VERIFIED'});assert.equal(reads,0);}
});
test('missing audit, stale or mismatched app context, substituted messages and fake peer signature are rejected',async()=>{
 for(const patch of [{audit_record_id:0},{audit_request_id:''},{app_revision:'f'.repeat(40)},{peer_revision:'f'.repeat(40)},{reply_message_id:'other'},{reply_received:false},{sender_ack:1},{completed_at:'2020-01-01T00:00:00.000Z'},{recorded_at:'2099-01-01T00:00:00.000Z'}]){const f=deliveryFixture();Object.assign(f.a,patch);await assert.rejects(f.create().check(f.request));}
 const f=deliveryFixture();f.a.peer_receipt.signature='A'.repeat(86)+'==';await assert.rejects(f.create().check(f.request),{code:'PEER_OBSERVATION_NOT_VERIFIED'});
});
test('probe before successful deployment, platform movement and expiry during final read fail closed',async()=>{
 const f=deliveryFixture();f.h.deployed_at=f.a.completed_at;await assert.rejects(f.create().check(f.request),{code:'DELIVERY_TIME_NOT_VERIFIED'});
 const g=deliveryFixture();let reads=0;g.opts.platform.homolog=async()=>({...g.h,...(++reads>1?{image_reference:g.h.image_reference+'changed'}:{})});await assert.rejects(g.create().check(g.request),{code:'DELIVERY_PLATFORM_CHANGED'});
 const x=deliveryFixture();let n=0;x.opts.platform.homolog=async()=>{if(++n>1)x.advance(900001);return {...x.h};};await assert.rejects(x.create().check(x.request),{code:'DELIVERY_EVIDENCE_EXPIRED'});
});
test('pins are deployment configuration, cannot be discovered or supplied by the probe request',async()=>{
 const f=deliveryFixture();assert.throws(()=>createDeliveryVerifier({...f.opts,peerKeyId:'0'.repeat(64)}));await assert.rejects(f.create().check({...f.request,peerPublicKey:f.opts.peerPublicKey}));
});
