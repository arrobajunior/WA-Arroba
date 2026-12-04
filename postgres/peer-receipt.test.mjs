import test from 'node:test';import assert from 'node:assert/strict';import {generateKeyPairSync} from 'node:crypto';
import {createPeerObservationSigner} from '../automation/peer-observation.mjs';import {createPeerReceiptCollector,peerReceiptPin} from './peer-receipt.mjs';
function fixture(){let time=1796400000000;const now=()=>time,revision='c'.repeat(40),signer=createPeerObservationSigner({privateKey:generateKeyPairSync('ed25519').privateKey,phone:'15550000000',appPhone:'15551111111',revision,now});
 const c={challengeId:'b'.repeat(24),peerRevision:revision,challengeMessageId:'challenge',replyMessageId:'reply',startedAt:time,expiresAt:time+90000};
 const envelope=signer.attest({mode:'cross_account',revision,id:c.challengeId,started_at:time,expires_at:time+90000,challenge_seen:true,challenge_id:'challenge',challenge_seen_at:time,reply_sent:true,reply_id:'reply',reply_sent_at:time,reply_delivered_at:time,reply_ack_evidence:3,error:null});
 const info=signer.publicInfo(),pin={publicKey:info.public_key,keyId:info.key_id,peerRevision:revision};let value=envelope,calls=0;
 const peer={probeReceipt:async()=>{calls++;return value;},receiptStatus:async()=>{throw Error('must never trust discovery');}};
 return {now,pin,c,envelope,peer,set:v=>value=v,advance:ms=>time+=ms,calls:()=>calls};
}
test('collector verifies only the deployment-pinned key and exact stored challenge/reply context',async()=>{
 const f=fixture(),collector=createPeerReceiptCollector({...f});const r=await collector.collect(f.c);
 assert.equal(r.summary.state,'verified');assert.equal(r.summary.release_eligible,false);assert.match(r.summary.receipt_hash,/^[a-f0-9]{64}$/);assert.equal(collector.status().trust_source,'deployment_configuration');assert.equal(f.calls(),1);
 assert.ok(!JSON.stringify(r.summary).includes('challenge_message_id'));assert.ok(!JSON.stringify(r.summary).includes('PUBLIC KEY'));assert.deepEqual(collector.recheck(r.envelope,r.context).summary,r.summary);
 r.envelope.payload.reply_ack=5;assert.equal((await collector.collect(f.c)).summary.state,'verified');
});
test('disabled collector never discovers a key or calls the peer; invalid pins never configure',async()=>{
 const f=fixture(),off=createPeerReceiptCollector({peer:f.peer});assert.equal((await off.collect(f.c)).summary.state,'disabled');assert.equal(f.calls(),0);
 for(const patch of [{keyId:'0'.repeat(64)},{peerRevision:'main'},{publicKey:'-----BEGIN PRIVATE KEY-----fake'}])assert.throws(()=>peerReceiptPin({...f.pin,...patch}),{code:'PEER_RECEIPT_PIN_INVALID'});
});
test('forged signature, changed message, nonce, revision or observation interval never verify',async()=>{
 for(const patch of [{signature:'A'.repeat(86)+'=='}]){const f=fixture();f.set({...f.envelope,...patch});assert.equal((await createPeerReceiptCollector({...f}).collect(f.c)).summary.state,'invalid');}
 for(const patch of [{challengeId:'d'.repeat(24)},{peerRevision:'d'.repeat(40)},{challengeMessageId:'other'},{replyMessageId:'other'},{startedAt:1796399999999},{expiresAt:1796400090001}]){const f=fixture();const r=await createPeerReceiptCollector({...f}).collect({...f.c,...patch});assert.equal(r.summary.state,'invalid');assert.equal(r.envelope,null);}
});
test('missing receipt and upstream errors stay explicit; persisted receipt expires and pin replacement invalidates it',async()=>{
 const f=fixture(),collector=createPeerReceiptCollector({...f});f.set(null);assert.equal((await collector.collect(f.c)).summary.state,'pending');
 f.peer.probeReceipt=async()=>{throw Error('private upstream contents');};const unavailable=await collector.collect(f.c);assert.equal(unavailable.summary.state,'unavailable');assert.ok(!JSON.stringify(unavailable).includes('upstream contents'));
 const r=collector.recheck(f.envelope,f.c);f.advance(900001);assert.equal(collector.recheck(r.envelope,r.context).summary.state,'expired');
 const other=fixture();assert.equal(createPeerReceiptCollector({pin:other.pin,peer:other.peer,now:f.now}).recheck(f.envelope,f.c).summary.state,'invalid');
});
