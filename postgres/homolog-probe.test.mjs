import test from 'node:test';import assert from 'node:assert/strict';
import {postgresFixture} from './test-fixture.mjs';
import {createHomologProbe} from './homolog-probe.mjs';
const id='b'.repeat(24),revision='a'.repeat(40),peerRevision='c'.repeat(40),owner={assert:async()=>{}};
async function fixture(t,{ack='server',received=true,challengeId='synthetic-challenge',cross=false,replyAck=2}={}){
 const f=await postgresFixture();t.after(f.close);let now=1796290000000,queued=0;
 const armed={mode:cross?'cross_account':'same_account_sync',id,revision:peerRevision,started_at:now,expires_at:now+90000,challenge_seen:false,challenge_id:null,reply_sent:false,reply_id:null,reply_ack:0,error:null};
 const peer={configured:true,status:async()=>({state:'connected'}),armProbe:async()=>armed,probeReport:async()=>({...armed,challenge_seen:true,challenge_id:challengeId,reply_sent:true,reply_id:'synthetic-reply',reply_ack:replyAck})};
 // Restrict queries only for synthetic message evidence; real audit and limits use PostgreSQL.
 const db={...f.db,get:async(sql,args)=>sql.startsWith('SELECT status,ack')?{status:'sent',ack,provider_id:'synthetic-challenge'}:sql.startsWith('SELECT id FROM messages')?(received?{id:'reply'}:null):f.db.get(sql,args),run:(sql,args)=>sql.includes("WHERE id=$1 AND status='queue'")?Promise.resolve():f.db.run(sql,args)};
 const transport={state:()=>({status:'authenticated'}),probeSelf:async(instance,run)=>{assert.equal(instance,'6abb881f');assert.equal(run,id);queued++;return 'synthetic-sent';}};
 const probe=createHomologProbe({db,ownership:owner,transport,peer,revision,crossProbe:cross?{instanceId:'6abb881f'}:undefined,now:()=>now,wait:async()=>{now+=100000;}});t.after(probe.close);
 return {...f,probe,actor:{...f.root,is_master:1,role:'admin'},queued:()=>queued};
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
