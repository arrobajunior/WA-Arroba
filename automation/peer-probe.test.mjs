import test from 'node:test';import assert from 'node:assert/strict';
import {createPeerProbe} from './peer-probe.mjs';
import {safeProbeReport} from './peer-protocol.mjs';
const phone='15550000000',revision='a'.repeat(40);
test('peer replies only once to a fresh armed self-chat challenge, never history or other contacts',async()=>{
 let time=1796290000000,sends=[];const c=createPeerProbe({phone,revision,now:()=>time}),socket={user:{id:phone+'@s.whatsapp.net'},sendMessage:async(jid,body)=>{sends.push({jid,body});return{key:{id:'synthetic-reply'}};}};
 assert.throws(()=>c.arm(false));const run=c.arm(true);assert.throws(()=>c.arm(true));
 const msg={key:{id:'synthetic-challenge',remoteJid:phone+'@s.whatsapp.net',fromMe:true},message:{conversation:'WA-HOMOLOG:'+run.id}};
 await c.observe(socket,{type:'append',messages:[msg]},true);await c.observe(socket,{type:'notify',messages:[{...msg,key:{...msg.key,remoteJid:'15559999999@s.whatsapp.net'}}]},true);await c.observe(socket,{type:'notify',messages:[{...msg,key:{...msg.key,fromMe:false}}]},true);assert.equal(sends.length,0);
 await c.observe(socket,{type:'notify',messages:[msg,msg]},true);await c.observe(socket,{type:'notify',messages:[msg]},true);assert.equal(sends.length,1);assert.equal(sends[0].jid,phone+'@s.whatsapp.net');assert.equal(sends[0].body.text,'WA-HOMOLOG-REPLY:'+run.id);
 c.acknowledge([{key:{id:'unrelated',fromMe:true},update:{status:5}}]);assert.equal(c.snapshot().reply_ack,0);c.acknowledge([{key:{id:'synthetic-reply',fromMe:true},update:{status:3}}]);assert.equal(c.snapshot().reply_ack,3);safeProbeReport(c.snapshot());assert.ok(!JSON.stringify(c.snapshot()).includes(phone));
 time+=120001;const another=c.arm(true);time+=90001;await c.observe(socket,{type:'notify',messages:[{...msg,message:{conversation:'WA-HOMOLOG:'+another.id}}]},true);assert.equal(sends.length,1);
});
test('safe report rejects forged revisions and unbounded receipt or content fields',()=>{
 assert.equal(safeProbeReport(null),null);assert.throws(()=>safeProbeReport({mode:'same_account_sync',id:'a'.repeat(24),revision:'bad'}));
});

test('fresh append self-sync with device-qualified LID is accepted while stale history is ignored',async()=>{
 const now=1796290000000,c=createPeerProbe({phone,revision,now:()=>now});const run=c.arm(true);let sends=0;const socket={user:{lid:'12345:7@lid'},sendMessage:async()=>{sends++;return{key:{id:'append-reply'}};}};
 const msg={key:{id:'append-challenge',remoteJid:'12345@lid',fromMe:true},messageTimestamp:now/1000,message:{deviceSentMessage:{message:{conversation:'WA-HOMOLOG:'+run.id}}}};
 await c.observe(socket,{type:'append',messages:[{...msg,messageTimestamp:(now-10000)/1000}]},true);assert.equal(sends,0);await c.observe(socket,{type:'append',messages:[msg]},true);assert.equal(sends,1);assert.equal(c.snapshot().challenge_id,'append-challenge');assert.equal(c.snapshot().observations.append,2);
});
