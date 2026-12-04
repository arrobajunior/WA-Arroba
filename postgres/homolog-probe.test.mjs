import test from 'node:test';import assert from 'node:assert/strict';
import {postgresFixture} from './test-fixture.mjs';
import {createHomologProbe} from './homolog-probe.mjs';
import {generateKeyPairSync} from 'node:crypto';
import {createPeerObservationSigner} from '../automation/peer-observation.mjs';
import {createPeerReceiptCollector} from './peer-receipt.mjs';
const id='b'.repeat(24),revision='a'.repeat(40),peerRevision='c'.repeat(40),owner={assert:async()=>{}};
async function fixture(t,{ack='server',received=true,challengeId='synthetic-challenge',cross=false,replyAck=2,signed=false,badSignature=false,receiptPending=false,auditFails=false,auditGate}={}){
 const f=await postgresFixture();t.after(f.close);let now=1796290000000,queued=0;
 const armed={mode:cross?'cross_account':'same_account_sync',id,revision:peerRevision,started_at:now,expires_at:now+90000,challenge_seen:false,challenge_id:null,reply_sent:false,reply_id:null,reply_ack:0,error:null};
 const peer={configured:true,status:async()=>({state:'connected'}),armProbe:async()=>armed,probeReport:async()=>({...armed,challenge_seen:true,challenge_id:challengeId,reply_sent:true,reply_id:'synthetic-reply',reply_ack:replyAck})};
 let receiptCollector;
 if(signed){const signer=createPeerObservationSigner({privateKey:generateKeyPairSync('ed25519').privateKey,phone:'15550000000',appPhone:'15551111111',revision:peerRevision,now:()=>now});const info=signer.publicInfo();
  peer.probeReceipt=async()=>{if(receiptPending)return null;const v=signer.attest({mode:'cross_account',revision:peerRevision,id,started_at:armed.started_at,expires_at:armed.expires_at,challenge_seen:true,challenge_id:challengeId,challenge_seen_at:now,reply_sent:true,reply_id:'synthetic-reply',reply_sent_at:now,reply_delivered_at:now,reply_ack_evidence:3,error:null});if(badSignature)v.signature='A'.repeat(86)+'==';return v;};
  receiptCollector=createPeerReceiptCollector({pin:{publicKey:info.public_key,keyId:info.key_id,peerRevision},peer,now:()=>now});
 }
 // Restrict queries only for synthetic message evidence; real audit and limits use PostgreSQL.
 const db={...f.db,get:async(sql,args)=>sql.startsWith('SELECT status,ack')?{status:'sent',ack,provider_id:'synthetic-challenge'}:sql.startsWith('SELECT id FROM messages')?(received?{id:'reply'}:null):f.db.get(sql,args),run:(sql,args)=>sql.includes("WHERE id=$1 AND status='queue'")?Promise.resolve():f.db.run(sql,args)};
 if(auditFails)db.transaction=async()=>{throw Error('synthetic audit failure');};
 if(auditGate)db.transaction=async fn=>{await auditGate();return f.db.transaction(fn);};
 const transport={state:()=>({status:'authenticated'}),probeSelf:async(instance,run)=>{assert.equal(instance,'6abb881f');assert.equal(run,id);queued++;return 'synthetic-sent';}};
 const options={db,ownership:owner,transport,peer,revision,crossProbe:cross?{instanceId:'6abb881f'}:undefined,receiptCollector,now:()=>now,wait:async()=>{now+=100000;}};
 const probe=createHomologProbe(options);t.after(probe.close);
 return {...f,probe,actor:{...f.root,is_master:1,role:'admin'},queued:()=>queued,options,advance:ms=>now+=ms};
}
test('real stored self-chat evidence is audit-persisted but never marks release verified',async t=>{
 const f=await fixture(t);await assert.rejects(f.probe.start({...f.actor,is_master:0}),e=>e.status===403);await f.probe.start(f.actor);await f.probe.close();const s=await f.probe.status();assert.equal(s.mode,'same_account_sync');assert.equal(s.state,'sync_verified');assert.equal(s.reply_received,true);assert.equal(f.queued(),1);
 const records=await f.db.all("SELECT action,after_value FROM instance_activity ORDER BY id");assert.ok(records.some(v=>v.action==='probe.completed'));assert.ok(records.every(v=>v.action!=='release.verified'));assert.ok(!JSON.stringify(records).includes('WA-HOMOLOG-REPLY'));
});
test('peer observation without database receipt times out; missing ACK remains explicitly partial',async t=>{
 const a=await fixture(t,{received:false});await a.probe.start(a.actor);await a.probe.close();assert.equal((await a.probe.status()).state,'incomplete');
 const b=await fixture(t,{ack:'pending'});await b.probe.start(b.actor);await new Promise(setImmediate);await b.probe.close();assert.equal((await b.probe.status()).state,'sync_verified_ack_pending');
});
test('restart expires only queued self-probe work and shows interrupted request instead of previous success',async t=>{
 const f=await fixture(t);await f.db.run('UPDATE instances SET id=$1 WHERE id=$2',['6abb881f',f.ids[0]]);
 for(const [message,reference,body]of [['probe','probe:'+id,'WA-HOMOLOG:'+id],['ordinary','ordinary','normal synthetic']])await f.db.run("INSERT INTO messages(id,instance_id,recipient,body,type,status,ack,created_at,reference_id) VALUES($1,'6abb881f','15550000000',$2,'chat','queue','pending',$3,$4)",[message,body,new Date().toISOString(),reference]);
 await f.probe.initialize();assert.equal((await f.db.get("SELECT status FROM messages WHERE id='probe'")).status,'expired');assert.equal((await f.db.get("SELECT status FROM messages WHERE id='ordinary'")).status,'queue');
 await f.db.run("INSERT INTO instance_activity(created_at,actor_name,actor_kind,action,outcome,source,request_id,details) VALUES($1,'Master','user','probe.requested','requested','panel',$2,$3)",[new Date().toISOString(),id,JSON.stringify({revision})]);
 const interrupted=await f.probe.status();assert.equal(interrupted.error,'PROBE_INTERRUPTED');assert.equal(interrupted.state,'incomplete');assert.equal(f.queued(),0);
});

test('same text with another WhatsApp message identifier cannot verify the queued challenge',async t=>{
 const f=await fixture(t,{challengeId:'another-message'});await f.probe.start(f.actor);await f.probe.close();const result=await f.probe.status();assert.equal(result.state,'incomplete');assert.equal(result.error,'PROBE_CHALLENGE_MISMATCH');assert.equal(result.reply_received,false);
});

test('external delivery requires both device ACKs and exact receipt, while pending ACK stays partial',async t=>{
 const a=await fixture(t,{cross:true,ack:'device',replyAck:3});await a.probe.start(a.actor);await a.probe.close();assert.equal((await a.probe.status()).state,'delivery_verified');assert.equal((await a.probe.status()).mode,'cross_account');
 const b=await fixture(t,{cross:true,ack:'server',replyAck:2});await b.probe.start(b.actor);await new Promise(setImmediate);await b.probe.close();const r=await b.probe.status();assert.equal(r.state,'delivery_ack_pending');assert.equal(r.error,null);
});
test('verified signed observation persists privately, survives restart and expires without re-signing or resending',async t=>{
 const f=await fixture(t,{cross:true,ack:'device',replyAck:3,signed:true});await f.probe.start(f.actor);await f.probe.close();
 const result=await f.probe.status();assert.equal(result.peer_receipt.state,'verified');assert.equal(result.state,'delivery_verified');assert.equal(result.peer_receipt_evidence,undefined);assert.ok(!JSON.stringify(result).includes('signature'));
 const row=await f.db.get("SELECT after_value FROM instance_activity WHERE action='probe.completed'");assert.ok(JSON.parse(row.after_value).peer_receipt_evidence.signature);
 const changed={...JSON.parse(row.after_value),id:'d'.repeat(24)},mismatchDb={...f.options.db,get:(sql,args)=>sql.startsWith('SELECT after_value')?Promise.resolve({after_value:JSON.stringify(changed)}):f.options.db.get(sql,args)};
 assert.equal((await createHomologProbe({...f.options,db:mismatchDb}).status()).peer_receipt.state,'invalid');
 const restarted=createHomologProbe(f.options);assert.equal((await restarted.status()).peer_receipt.state,'verified');f.advance(900001);assert.equal((await restarted.status()).peer_receipt.state,'expired');assert.equal(f.queued(),1);
 const rows=await f.db.all("SELECT action FROM instance_activity WHERE action LIKE 'release.%'");assert.equal(rows.length,0);
});
test('bad signature and absent receipt never become verified, even when legacy delivery succeeds',async t=>{
 for(const extra of [{badSignature:true},{receiptPending:true}]){const f=await fixture(t,{cross:true,ack:'device',replyAck:3,signed:true,...extra});await f.probe.start(f.actor);await new Promise(setImmediate);await f.probe.close();const result=await f.probe.status();assert.notEqual(result.peer_receipt.state,'verified');assert.equal(result.peer_receipt_evidence,undefined);}
});
test('audit failure clears in-memory receipt validation and never leaves a partially approved receipt row',async t=>{
 const f=await fixture(t,{cross:true,ack:'device',replyAck:3,signed:true,auditFails:true});await f.probe.start(f.actor);await f.probe.close();const result=await f.probe.status();assert.equal(result.error,'PROBE_AUDIT_FAILED');assert.equal(result.peer_receipt.state,'unavailable');assert.ok(!await f.db.get("SELECT id FROM instance_activity WHERE action='probe.completed'"));
});
test('a cryptographically valid receipt stays pending in the panel until its audit transaction commits',async t=>{
 let release,entered;const blocked=new Promise(r=>release=r),waiting=new Promise(r=>entered=r);
 const f=await fixture(t,{cross:true,ack:'device',replyAck:3,signed:true,auditGate:()=>{entered();return blocked;}});
 await f.probe.start(f.actor);await waiting;
 try{const during=await f.probe.status();assert.equal(during.state,'running');assert.equal(during.peer_receipt.state,'pending');assert.equal(during.finished_at,null);}finally{release();}
 await f.probe.close();assert.equal((await f.probe.status()).peer_receipt.state,'verified');assert.equal(f.queued(),1);
});
