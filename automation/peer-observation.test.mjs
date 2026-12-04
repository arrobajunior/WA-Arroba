import test from 'node:test';import assert from 'node:assert/strict';import {generateKeyPairSync} from 'node:crypto';
import {createPeerProbe} from './peer-probe.mjs';import {peerConfig} from './peer-config.mjs';
import {createPeerObservationSigner,verifyPeerObservation,readPeerObservation,readPeerSigningInfo,observationKeyId,OBSERVATION_CONTEXT} from './peer-observation.mjs';
import {createPeerServer} from './peer-runtime.mjs';
import {createPeerClient,peerHeaders} from './peer-protocol.mjs';
const phone='15550000000',appPhone='15551111111',revision='a'.repeat(40),secret='1'.repeat(64);
function fixture(){
 let time=1796400000000;const now=()=>time,key=generateKeyPairSync('ed25519'),signer=createPeerObservationSigner({privateKey:key.privateKey,phone,appPhone,revision,now});
 const probe=createPeerProbe({phone,appPhone,revision,now,observationSigner:signer}),run=probe.arm(true);
 const socket={sendMessage:async()=>({key:{id:'signed-reply',remoteJid:appPhone+'@s.whatsapp.net'}})};
 const challenge={key:{id:'signed-challenge',remoteJid:appPhone+'@s.whatsapp.net',fromMe:false},message:{conversation:'WA-HOMOLOG:'+run.id}};
 const update=(status=3,patch={})=>({key:{id:'signed-reply',remoteJid:appPhone+'@s.whatsapp.net',fromMe:true,...patch},update:{status}});
 const expect={publicKey:signer.publicInfo().public_key,expectedKeyId:signer.publicInfo().key_id,challengeId:run.id,peerRevision:revision,challengeMessageId:'signed-challenge',now};
 return {probe,signer,run,key,socket,challenge,update,expect,now,advance:n=>time+=n,receive:async()=>probe.observe(socket,{type:'notify',messages:[challenge]},true)};
}
test('peer-owned receipt signs direct observations with a pinned Ed25519 key and excludes phone numbers and app claims',async()=>{
 const f=fixture();assert.equal(f.probe.receipt(),null);f.advance(10);await f.receive();assert.equal(f.probe.receipt(),null);f.advance(10);f.probe.acknowledge([f.update()]);
 const signed=f.probe.receipt(),r=verifyPeerObservation(signed,f.expect);assert.equal(r.reply_ack,3);assert.equal(r.release_eligible,false);assert.equal(r.scope,'peer_events_only');assert.equal(r.peer_revision,revision);
 for(const forbidden of [phone,appPhone,'sender_ack','reply_received','artifact_digest','deployment_id','candidate_sha','PRIVATE KEY','WA-HOMOLOG:'])assert.ok(!JSON.stringify(signed).includes(forbidden),forbidden);
 assert.deepEqual(readPeerSigningInfo(f.signer.publicInfo()),f.signer.publicInfo());assert.equal(observationKeyId(f.key.publicKey),f.expect.expectedKeyId);
 signed.payload.reply_ack=5;assert.equal(f.probe.receipt().payload.reply_ack,3);assert.deepEqual(verifyPeerObservation(f.probe.receipt(),f.expect),r);
});
test('unrelated ACKs, missing or wrong conversation, own-message spoof and pending delivery cannot produce signatures',async()=>{
 const f=fixture();await f.receive();
 for(const u of [f.update(2),f.update(3,{id:'other'}),f.update(3,{fromMe:false}),f.update(3,{remoteJid:'999@g.us'}),f.update(3,{remoteJid:'999@g.us',remoteJidAlt:appPhone+'@s.whatsapp.net'}),f.update(3,{remoteJid:'15559999999@s.whatsapp.net'}),f.update(3,{remoteJid:'15559999999@s.whatsapp.net',remoteJidAlt:appPhone+'@s.whatsapp.net'}),f.update(3,{remoteJid:undefined})]){f.probe.acknowledge([u]);assert.equal(f.probe.receipt(),null);}
 f.probe.acknowledge([f.update(3,{remoteJid:appPhone+':4@s.whatsapp.net'})]);assert.ok(f.probe.receipt());
});
test('forged envelope, wrong key or pin, changed challenge/revision/time and added release assertions fail verification',async()=>{
 const f=fixture();await f.receive();f.probe.acknowledge([f.update()]);const value=f.probe.receipt();
 for(const change of [v=>v.signature='A'.repeat(86)+'==',v=>v.payload.reply_message_id='other',v=>v.payload.release_eligible=true,v=>v.payload.candidate_sha='b'.repeat(40),v=>v.extra=true]){const v=structuredClone(value);change(v);assert.throws(()=>verifyPeerObservation(v,f.expect),{code:'PEER_OBSERVATION_NOT_VERIFIED'});}
 for(const patch of [{expectedKeyId:'0'.repeat(64)},{publicKey:generateKeyPairSync('ed25519').publicKey},{challengeId:'2'.repeat(24)},{peerRevision:'b'.repeat(40)},{challengeMessageId:'other'},{now:()=>f.now()+900001},{now:()=>f.now()-30001}])assert.throws(()=>verifyPeerObservation(value,{...f.expect,...patch}));
 assert.throws(()=>readPeerSigningInfo({...f.signer.publicInfo(),public_key:f.key.privateKey.export({type:'pkcs8',format:'pem'})}));
 assert.throws(()=>verifyPeerObservation(value,{publicKey:f.expect.publicKey}));
});
test('expired, cancelled, same-account and restarted probes do not sign old observations',async()=>{
 for(const mode of ['expired','cancelled']){const f=fixture();await f.receive();f.probe.acknowledge([f.update()]);if(mode==='expired')f.advance(90000);else f.probe.cancel();assert.equal(f.probe.receipt(),null);}
 const f=fixture(),same=createPeerProbe({phone,revision,observationSigner:f.signer});assert.equal(same.receipt(),null);
 assert.throws(()=>createPeerObservationSigner({privateKey:f.key.privateKey,phone,appPhone:phone,revision}));
 assert.equal(createPeerProbe({phone,appPhone,revision,observationSigner:f.signer}).receipt(),null);
});
test('receipt routes are read-only with exact empty body; bridge access cannot submit a payload for signing',async t=>{
 const f=fixture();await f.receive();f.probe.acknowledge([f.update()]);
 const controller={probeReceipt:()=>f.probe.receipt(),receiptStatus:()=>f.signer.publicInfo(),close:async()=>{}};
 const service=await createPeerServer({config:{secret,port:0},controller,host:'127.0.0.1',now:f.now});t.after(()=>service.close());const origin='http://127.0.0.1:'+service.server.address().port;
 const client=createPeerClient({enabled:true,secret,now:f.now,fetcher:(url,opts)=>fetch(origin+new URL(url).pathname,opts)});
 assert.equal((await client.receiptStatus()).key_id,f.expect.expectedKeyId);assert.equal(verifyPeerObservation(await client.probeReceipt(),f.expect).reply_ack,3);
 const path='/internal/peer/probe-receipt';assert.equal((await fetch(origin+path,{method:'POST',headers:{'content-type':'application/json'},body:'{}'})).status,401);
 assert.equal((await fetch(origin+path,{method:'POST',headers:peerHeaders(secret,path,{now:f.now}),body:'{"payload":true}'})).status,401);
 assert.equal((await fetch(origin+'/internal/peer/sign',{method:'POST',body:'{}'})).status,404);
 assert.deepEqual(readPeerObservation(await client.probeReceipt()),f.probe.receipt());
});
test('signing is opt-in and forbidden in same-account configuration',()=>{
 const env={RAILWAY_PROJECT_ID:OBSERVATION_CONTEXT.project,RAILWAY_ENVIRONMENT_ID:OBSERVATION_CONTEXT.environment,RAILWAY_SERVICE_ID:OBSERVATION_CONTEXT.peer_service,PEER_RUNTIME_ENABLED:'true',DATA_DIR:'/app/data',PORT:'3210',PEER_BRIDGE_SECRET:secret,PEER_TEST_PHONE:phone,WA_WEB_VERSION:'2.3000.1031640065',RAILWAY_GIT_COMMIT_SHA:revision};
 assert.equal(peerConfig(env).receiptsEnabled,false);assert.throws(()=>peerConfig({...env,PEER_RECEIPTS_ENABLED:'true'}));assert.throws(()=>peerConfig({...env,PEER_RECEIPTS_ENABLED:'yes'}));assert.equal(peerConfig({...env,PEER_APP_PHONE:appPhone,PEER_RECEIPTS_ENABLED:'true'}).receiptsEnabled,true);
});
test('ACK LID already identified by the fresh challenge signs the exact reply even when send returned PN',async()=>{
 const f=fixture();f.challenge.key.remoteJid='12345@lid';f.challenge.key.senderPn=appPhone+'@s.whatsapp.net';
 await f.receive();await f.probe.acknowledge([f.update(3,{remoteJid:'12345:4@lid'})]);
 assert.equal(verifyPeerObservation(f.probe.receipt(),f.expect).reply_ack,3);
});
test('Baileys PN challenge with senderLid binds the same direct account for its later LID ACK',async()=>{
 const f=fixture();f.challenge.key.senderLid='12345:7@lid';await f.receive();
 await f.probe.acknowledge([f.update(3,{remoteJid:'12345@lid'})]);assert.equal(verifyPeerObservation(f.probe.receipt(),f.expect).reply_ack,3);
});
test('conflicting phone identity on a challenge cannot bind a trusted LID',async()=>{
 const f=fixture();f.challenge.key.remoteJid='12345@lid';f.challenge.key.senderPn=appPhone+'@s.whatsapp.net';f.challenge.key.remoteJidAlt='15559999999@s.whatsapp.net';
 f.socket.signalRepository={lidMapping:{getPNForLID:async()=>appPhone+'@s.whatsapp.net'}};
 await f.receive();assert.equal(f.probe.snapshot().challenge_seen,false);assert.equal(f.probe.receipt(),null);
});
test('unknown ACK LID requires the existing socket identity map; wrong PN, missing chat, group and conflicting alt stay rejected',async()=>{
 for(const result of [undefined,'15559999999@s.whatsapp.net',Error('private mapping failure')]){
  const f=fixture();await f.receive();const socket={signalRepository:{lidMapping:{getPNForLID:async()=>{if(result instanceof Error)throw result;return result;}}}};
  await f.probe.acknowledge([f.update(3,{remoteJid:'12345@lid'})],socket);assert.equal(f.probe.receipt(),null);
 }
 const f=fixture();await f.receive();let calls=0;const socket={signalRepository:{lidMapping:{getPNForLID:async jid=>{calls++;assert.equal(jid,'12345@lid');return appPhone+':9@s.whatsapp.net';}}}};
 for(const patch of [{remoteJid:undefined},{remoteJid:'999@g.us'},{remoteJid:'15559999999@s.whatsapp.net'},{remoteJid:'12345@lid',remoteJidAlt:'15559999999@s.whatsapp.net'}]){
  await f.probe.acknowledge([f.update(3,patch)],socket);assert.equal(f.probe.receipt(),null);
 }
 assert.equal(calls,0);await f.probe.acknowledge([f.update(3,{remoteJid:'12345@lid'})],socket);
 await f.probe.acknowledge([f.update(4,{remoteJid:'12345@lid'})],socket);assert.equal(calls,1);
 assert.equal(verifyPeerObservation(f.probe.receipt(),f.expect).reply_ack,4);
});
test('late identity lookup cannot attest an expired, cancelled or replaced nonce',async()=>{
 for(const mode of ['expired','cancelled','replaced']){
  const f=fixture();await f.receive();let resolve;const mapped=new Promise(r=>resolve=r);
  const pending=f.probe.acknowledge([f.update(3,{remoteJid:'12345@lid'})],{signalRepository:{lidMapping:{getPNForLID:()=>mapped}}});
  if(mode==='cancelled')f.probe.cancel();else f.advance(mode==='replaced'?120001:90001);
  if(mode==='replaced')f.probe.arm(true);resolve(appPhone+'@s.whatsapp.net');await pending;assert.equal(f.probe.receipt(),null);
 }
});
test('receipt diagnostics contain only bounded fixed states and never raw identities or errors',async()=>{
 let time=1796400000000;const states=[],signer={};const probe=createPeerProbe({phone,appPhone,revision,now:()=>time,observationSigner:signer,onReceiptState:value=>states.push(value)}),r=probe.arm(true);
 await probe.observe({sendMessage:async()=>({key:{id:'reply',remoteJid:appPhone+'@s.whatsapp.net'}})},{type:'notify',messages:[{key:{id:'challenge',remoteJid:appPhone+'@s.whatsapp.net',fromMe:false},message:{conversation:'WA-HOMOLOG:'+r.id}}]},true);
 const u={key:{id:'reply',fromMe:true,remoteJid:'12345@lid'},update:{status:3}};let calls=0;const socket={signalRepository:{lidMapping:{getPNForLID:async()=>{calls++;throw Error('sensitive mapping');}}}};
 for(let n=0;n<10;n++)await probe.acknowledge([u],socket);
 assert.equal(calls,1);assert.deepEqual(states,[{state:'ack_lid_unresolved'}]);
 assert.ok(!JSON.stringify(states).includes(appPhone));assert.ok(!JSON.stringify(states).includes('12345'));assert.ok(!JSON.stringify(states).includes('sensitive'));
});
