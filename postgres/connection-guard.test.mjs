import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtemp,writeFile,chmod,readFile,symlink,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import path from 'node:path';
import {classifyOutage,fetchWhatsAppVersion,readVerifiedProtocol,saveVerifiedProtocol,createConnectionGuard} from './connection-guard.mjs';
import {postgresFixture} from './test-fixture.mjs';
const old=[2,3000,1043857760],next=[2,3000,1056670190];
const owner={active:()=>true,assert:async()=>{}};
async function fixture(t,{code=405,canaryFails=false}={}){
 const f=await postgresFixture(),clock=Date.parse('2026-12-01T12:00:00.000Z'),states=new Map(f.ids.map(id=>[id,{status:'disconnected'}])),calls=[],mails=[],saved=[];let version=old,fetches=0;
 await f.db.run('UPDATE instances SET first_connected_at=$1,last_connected_at=$1',[new Date(clock-3600000).toISOString()]);
 for(const id of f.ids){const incident=await f.db.get("INSERT INTO connection_incidents(instance_id,opened_at,reason,source) VALUES($1,$2,'synthetic','whatsapp') RETURNING id",[id,new Date(clock-60000).toISOString()]);await f.db.run("INSERT INTO connection_incident_events(incident_id,created_at,kind,details) VALUES($1,$2,'connection_update',$3)",[incident.id,new Date(clock-1000).toISOString(),JSON.stringify({code,status:'disconnected',source:'whatsapp'})]);}
 const transport={state:id=>states.get(id)||{status:'disconnected'},protocolVersion:()=>version,setProtocolVersion:v=>{version=v;},recoverProtocol:async(id,v)=>{calls.push({id,v});states.set(id,{status:canaryFails?'qr':'authenticated'});if(!canaryFails)await f.db.run('UPDATE connection_incidents SET resolved_at=$1 WHERE instance_id=$2',[new Date(clock).toISOString(),id]);}};
 const defaults={db:f.db,ownership:owner,transport,baselineVersion:old,dataDir:'/synthetic',enabled:true,autoRecover:true,now:()=>clock,startupGraceMs:0,stableMs:0,stepDelayMs:0,fetchVersion:async()=>{fetches++;return next;},sendEmail:async mail=>mails.push(mail),saveProtocol:async(...args)=>saved.push(args)};
 const guards=[],create=options=>{const guard=createConnectionGuard({...defaults,...options});guards.push(guard);return guard;},guard=create();
 t.after(async()=>{for(const g of guards)await g.close();await f.close();});return {...f,clock,states,calls,mails,saved,transport,guard,create,fetches:()=>fetches};
}
test('mass outage policy ignores manual/old/resolved/duplicate rows and requires minimum and ratio',()=>{
 const now=Date.now(),row={id:1,instance_id:'a',source:'whatsapp',opened_at:new Date(now-1000).toISOString(),last_code:405,last_status:'disconnected',last_source:'whatsapp'},rows=[row,{...row,id:2,instance_id:'b'},{...row,id:3,instance_id:'c'}];
 assert.equal(classifyOutage(rows,10,{now}).mass,true);assert.equal(classifyOutage(rows,11,{now}).mass,false);assert.equal(classifyOutage([...rows,{...row,id:4}],10,{now}).affected.length,3);
 for(const change of [{source:'manual_disconnect'},{resolved_at:'done'},{opened_at:new Date(now-130000).toISOString()}])assert.equal(classifyOutage(rows.map(r=>({...r,...change})),3,{now}).mass,false);
 assert.equal(classifyOutage(rows.map(r=>({...r,last_code:401})),3,{now}).classification,'unknown');
});
test('known 405 outage tests a canary, persists only after success, resumes eligible sessions and deduplicates',async t=>{
 const f=await fixture(t);await Promise.all([f.guard.tick(),f.guard.tick()]);assert.equal(f.calls.length,3);assert.equal(f.saved.length,1);assert.deepEqual(f.transport.protocolVersion(),next);assert.equal(f.guard.status().state,'recovered');assert.equal(f.fetches(),1);
 assert.deepEqual(f.mails.map(m=>m.kind),['detected','recovered']);const rows=await f.db.all("SELECT action FROM instance_activity WHERE action LIKE 'guard.%'");assert.equal(rows.filter(r=>r.action==='guard.canary_passed').length,1);await f.guard.tick();assert.equal(f.calls.length,3);
});
test('unknown error alerts once but later 405 diagnosis may recover without waiting an hour',async t=>{
 const f=await fixture(t,{code:503});await f.guard.tick();await f.guard.tick();assert.equal(f.calls.length,0);assert.equal(f.fetches(),0);assert.equal(f.mails.length,1);
 for(const id of f.ids){const row=await f.db.get('SELECT id FROM connection_incidents WHERE instance_id=$1',[id]);await f.db.run("INSERT INTO connection_incident_events(incident_id,created_at,kind,details) VALUES($1,$2,'connection_update',$3)",[row.id,new Date(f.clock).toISOString(),JSON.stringify({code:405,status:'disconnected',source:'whatsapp'})]);}
 await f.guard.tick();assert.equal(f.calls.length,3);assert.equal(f.mails.filter(m=>m.kind==='detected').length,1);
});
test('failed canary requires intervention without promoting version or touching remaining sessions; cooldown survives restart',async t=>{
 const f=await fixture(t,{canaryFails:true});await f.guard.tick();assert.equal(f.calls.length,1);assert.equal(f.saved.length,0);assert.deepEqual(f.transport.protocolVersion(),old);assert.equal(f.guard.status().state,'needs_attention');f.states.set(f.ids[0],{status:'disconnected'});await f.create().tick();assert.equal(f.calls.length,1);assert.equal(f.fetches(),1);
});
test('same/invalid version and disabled recovery never change a session',async t=>{
 const f=await fixture(t);await f.create({autoRecover:false}).tick();assert.equal(f.fetches(),0);await f.create({fetchVersion:async()=>old}).tick();assert.equal(f.calls.length,0);assert.equal(f.saved.length,0);
});
test('ownership loss after discovery blocks recovery and never persists an update',async t=>{
 const f=await fixture(t);let active=true;const ownership={active:()=>active,assert:async()=>{if(!active)throw Error('LOST');}};
 await f.create({ownership,fetchVersion:async()=>{active=false;return next;}}).tick();assert.equal(f.calls.length,0);assert.equal(f.saved.length,0);
});
test('admin pause persists in immutable audit and blocks recovery across process recreation',async t=>{
 const f=await fixture(t);await assert.rejects(f.guard.setPaused(true,{...f.user,active:1}),/ADMIN/);await f.guard.setPaused(true,{...f.root,active:1});const guard=f.create();await guard.refreshPolicy();assert.equal(guard.status().paused,true);await guard.tick();assert.equal(f.calls.length,0);await guard.setPaused(false,{...f.root,active:1});await guard.tick();assert.equal(f.calls.length,3);
});
test('manual disable between detection and canary cancels mutation',async t=>{
 const f=await fixture(t);await f.create({fetchVersion:async()=>{await f.db.run('UPDATE instances SET active=0 WHERE id=$1',[f.ids[0]]);return next;}}).tick();assert.equal(f.calls.length,0);assert.equal(f.saved.length,0);
});
test('official version discovery bounds content and rejects redirects, unavailable response and malformed revisions',async()=>{
 let seen;const fetcher=async(url,options)=>{seen={url,options};return new Response('x "client_revision":1056670190 y');};assert.deepEqual(await fetchWhatsAppVersion({fetcher}),next);assert.equal(seen.url,'https://web.whatsapp.com/sw.js');assert.equal(seen.options.redirect,'error');
 for(const response of [new Response('error',{status:503}),new Response('nothing'),new Response('"client_revision":999999999999'),new Response('x',{headers:{'content-length':'6000000'}})])await assert.rejects(fetchWhatsAppVersion({fetcher:async()=>response}));
});
test('verified version cache is atomic, private, baseline-scoped and rejects symlinks',async()=>{
 const dir=await mkdtemp(path.join(tmpdir(),'wa-guard-'));try{assert.equal(await readVerifiedProtocol(dir,old),null);await saveVerifiedProtocol(dir,old,next,owner,{});assert.deepEqual(await readVerifiedProtocol(dir,old),next);assert.equal(await readVerifiedProtocol(dir,next),null);await chmod(path.join(dir,'wa-guard-protocol.json'),0o644);assert.equal(await readVerifiedProtocol(dir,old),null);await rm(path.join(dir,'wa-guard-protocol.json'));await writeFile(path.join(dir,'other'),'{}');await symlink(path.join(dir,'other'),path.join(dir,'wa-guard-protocol.json'));assert.equal(await readVerifiedProtocol(dir,old),null);assert.equal((await readFile(path.join(dir,'other'),'utf8')),'{}');}finally{await rm(dir,{recursive:true,force:true});}
});


test('guard waits for ordinary reconnection attempts before spending its single recovery attempt',async t=>{
 const f=await fixture(t);for(const id of f.ids)f.states.set(id,{status:'retrying'});await f.guard.tick();assert.equal(f.fetches(),0);assert.equal(f.calls.length,0);for(const id of f.ids)f.states.set(id,{status:'disconnected'});await f.guard.tick();assert.equal(f.calls.length,3);assert.equal(f.fetches(),1);
});


test('staggered mixed outage recovers only a sufficient confirmed 405 cohort, leaving unknown errors untouched',async t=>{
 const f=await fixture(t),extra='dddd4444';await f.db.run("INSERT INTO instances(id,name,phone,token,owner_id,created_at,updated_at,first_connected_at) VALUES($1,'Synthetic extra','', $2,$3,$4,$4,$4)",[extra,f.store.encrypt('synthetic-extra'),f.user.id,new Date(f.clock-1000).toISOString()]);f.states.set(extra,{status:'retrying'});
 const row=await f.db.get("INSERT INTO connection_incidents(instance_id,opened_at,reason,source) VALUES($1,$2,'synthetic','whatsapp') RETURNING id",[extra,new Date(f.clock-1000).toISOString()]);await f.db.run("INSERT INTO connection_incident_events(incident_id,created_at,kind,details) VALUES($1,$2,'connection_update',$3)",[row.id,new Date(f.clock).toISOString(),JSON.stringify({status:'retrying',source:'whatsapp'})]);
 await f.guard.tick();assert.equal(f.calls.length,3);assert.ok(f.calls.every(c=>c.id!==extra));assert.equal(f.states.get(extra).status,'retrying');
});


test('after canary validation, the same 405 outage includes an earlier exhausted session outside the detection window',async t=>{
 const f=await fixture(t),extra='dddd5555';await f.db.run("INSERT INTO instances(id,name,phone,token,owner_id,created_at,updated_at,first_connected_at) VALUES($1,'Synthetic earlier','',$2,$3,$4,$4,$4)",[extra,f.store.encrypt('synthetic-extra'),f.user.id,new Date(f.clock-300000).toISOString()]);f.states.set(extra,{status:'disconnected'});
 const row=await f.db.get("INSERT INTO connection_incidents(instance_id,opened_at,reason,source) VALUES($1,$2,'synthetic','whatsapp') RETURNING id",[extra,new Date(f.clock-300000).toISOString()]);await f.db.run("INSERT INTO connection_incident_events(incident_id,created_at,kind,details) VALUES($1,$2,'connection_update',$3)",[row.id,new Date(f.clock-180000).toISOString(),JSON.stringify({status:'disconnected',source:'whatsapp',code:405})]);await f.guard.tick();assert.equal(f.calls.length,4);assert.ok(f.calls.some(c=>c.id===extra));
});

test('unknown incidents and failed recovery request advisory diagnostics without giving AI transport commands',async t=>{
 const f=await fixture(t,{code:503}),calls=[],aiCenter={diagnose:async(id,input)=>{calls.push({id,input});}};
 const guard=f.create({aiCenter});await guard.tick();assert.equal(calls.length,1);assert.equal(calls[0].input.reason,'UNKNOWN_PATTERN');assert.deepEqual(calls[0].input.error_codes,[503,503,503]);assert.equal(f.calls.length,0);
 const privacy=JSON.stringify(calls[0].input);assert.ok(!privacy.includes('phone'));assert.ok(!privacy.includes('body'));assert.ok(!privacy.includes('url'));
});
