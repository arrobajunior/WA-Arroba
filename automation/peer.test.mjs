import test from 'node:test';import assert from 'node:assert/strict';import {EventEmitter} from 'node:events';
import {PEER_CONTEXT,peerConfig} from './peer-config.mjs';
import {createPeerController} from './peer-controller.mjs';
import {createPeerServer} from './peer-runtime.mjs';
import {peerHeaders,verifyPeerRequest,peerEnvelope,verifyPeerEnvelope,createPeerClient} from './peer-protocol.mjs';
const secret='1'.repeat(64),revision='a'.repeat(40),phone='15550000000',clock=()=>1796290000000;
const env=()=>({RAILWAY_PROJECT_ID:PEER_CONTEXT.project,RAILWAY_ENVIRONMENT_ID:PEER_CONTEXT.environment,RAILWAY_SERVICE_ID:PEER_CONTEXT.service,PEER_RUNTIME_ENABLED:'true',DATA_DIR:'/app/data',PORT:'3210',PEER_BRIDGE_SECRET:secret,PEER_TEST_PHONE:phone,WA_WEB_VERSION:'2.3000.1031640065',RAILWAY_GIT_COMMIT_SHA:revision});
test('peer only starts in its exact isolated context without administrative credentials',()=>{
 assert.equal(peerConfig(env()).phone,phone);
 for(const patch of [{RAILWAY_ENVIRONMENT_ID:'production'},{RAILWAY_SERVICE_ID:'other'},{PEER_RUNTIME_ENABLED:'false'},{DATA_DIR:'/app/production'},{WA_WEB_VERSION:''},{GITHUB_TOKEN:'synthetic'},{DATABASE_URL:'synthetic'},{OPEN_AI_KEY:'synthetic'},{SES_SMTP_PASS:'synthetic'}])assert.throws(()=>peerConfig({...env(),...patch}));
});
test('private request and response signatures bind action, fresh nonce, content and time',()=>{
 const path='/internal/peer/qr',h=peerHeaders(secret,path,{now:clock});const nonce=verifyPeerRequest(secret,path,h,{now:clock});assert.equal(nonce,h['x-peer-nonce']);
 for(const args of [[secret,'/internal/peer/connect',h,{now:clock}],[secret,path,{...h,'x-peer-nonce':'2'.repeat(24)},{now:clock}],[secret,path,h,{now:()=>clock()+60001}]])assert.throws(()=>verifyPeerRequest(...args));
 const envelope=peerEnvelope(secret,nonce,{qr:null},{now:clock});assert.deepEqual(verifyPeerEnvelope(secret,nonce,envelope,{now:clock}),{qr:null});assert.throws(()=>verifyPeerEnvelope(secret,nonce,{...envelope,data:{qr:'forged'}},{now:clock}));assert.throws(()=>verifyPeerEnvelope(secret,'2'.repeat(24),envelope,{now:clock}));
});
test('controller does not connect until requested, reuses socket, rejects wrong number, expires QR and never logs out',async()=>{
 let made=0,ended=0,logout=0,saved=0,time=clock();const ev=new EventEmitter(),socket={ev,user:{id:phone+':2@s.whatsapp.net'},end:()=>ended++,logout:()=>logout++};
 const auth={state:{creds:{registered:false}},save:async()=>saved++,close:async()=>{}};
 const c=createPeerController({auth,phone,revision,version:[2,3000,1031640065],socketFactory:()=>{made++;return socket;},qrImage:async()=> 'data:image/png;base64,c3ludGhldGlj',now:()=>time});
 c.restore();assert.equal(made,0);c.connect();c.connect();assert.equal(made,1);ev.emit('creds.update',{});ev.emit('connection.update',{qr:'synthetic-not-for-pairing'});await Promise.resolve();assert.ok(c.qr().qr);time+=45001;assert.equal(c.qr().qr,null);
 ev.emit('connection.update',{connection:'open'});assert.equal(c.status().state,'connected');assert.equal(saved,1);assert.ok(!JSON.stringify(c.status()).includes(phone));await c.close();assert.equal(ended,1);assert.equal(logout,0);
 const wrong=createPeerController({auth,phone,revision,version:[2,3000,1031640065],socketFactory:()=>({ev,user:{id:'15559999999@s.whatsapp.net'},end:()=>ended++})});wrong.connect();ev.emit('connection.update',{connection:'open'});assert.equal(wrong.status().state,'blocked');await wrong.close();
});
test('private peer API refuses unsigned requests and replay; client authenticates reports and cannot request arbitrary actions',async t=>{
 let connections=0;const config={secret,port:0};const report={mode:'pairing_only',state:'idle',revision,phone_suffix:'0000',qr_available:false,code:0};const controller={status:()=>report,qr:()=>({qr:null}),connect:()=>{connections++;return report;},close:async()=>{}};
 const runtime=await createPeerServer({config,controller,host:'127.0.0.1',now:clock});t.after(()=>runtime.close());const origin='http://127.0.0.1:'+runtime.server.address().port;
 assert.equal((await fetch(origin+'/health')).status,200);assert.equal((await fetch(origin+'/send',{method:'POST'})).status,404);assert.equal((await fetch(origin+'/internal/peer/status',{method:'POST',body:'{}',headers:{'content-type':'application/json'}})).status,401);
 const path='/internal/peer/connect',headers=peerHeaders(secret,path,{now:clock});let response=await fetch(origin+path,{method:'POST',headers,body:'{}'});assert.equal(response.status,200);verifyPeerEnvelope(secret,headers['x-peer-nonce'],await response.json(),{now:clock});assert.equal(connections,1);
 assert.equal((await fetch(origin+path,{method:'POST',headers,body:'{}'})).status,401);assert.equal(connections,1);
 const urls=[];const client=createPeerClient({enabled:true,secret,now:clock,fetcher:(url,options)=>{urls.push(url);assert.equal(options.redirect,'error');assert.equal(options.body,'{}');return fetch(origin+new URL(url).pathname,options);}});assert.equal((await client.status()).state,'idle');assert.deepEqual(await client.qr(),{qr:null});assert.ok(urls.every(u=>u.startsWith('http://wa-probe-peer.railway.internal:3210/internal/peer/')));
 const forged=createPeerClient({enabled:true,secret,fetcher:async()=>new Response(JSON.stringify({data:report}))});await assert.rejects(forged.status(),{code:'PEER_UNAVAILABLE'});
});
test('manual attempts reset network budget and pairing restart drains credentials after QR expiry',async()=>{
 const sockets=[],timers=[];let drained=0;
 const auth={state:{creds:{}},save:async()=>{},drain:async()=>{drained++;},close:async()=>{}};
 const c=createPeerController({auth,phone,revision,version:[2,3000,1],socketFactory:()=>{const s={ev:new EventEmitter(),end:()=>{},user:{id:phone+'@s.whatsapp.net'}};sockets.push(s);return s;},setTimer:fn=>{timers.push(fn);return 1;},clearTimer:()=>{}});
 const closed=code=>sockets.at(-1).ev.emit('connection.update',{connection:'close',lastDisconnect:{error:{output:{statusCode:code}}}});
 c.connect();for(let i=0;i<4;i++){closed(408);if(i<3){timers.shift()();await new Promise(setImmediate);}}
 assert.equal(timers.length,0);c.connect();closed(515);assert.equal(timers.length,1);timers.shift()();await new Promise(setImmediate);assert.equal(drained,4);assert.equal(c.status().state,'connecting');
 sockets.at(-1).ev.emit('connection.update',{connection:'open'});assert.equal(c.status().state,'connected');await c.close();
});
test('only explicit renewal after logout replaces own auth; concurrent and connected renewals refused',async()=>{
 let renewed=0,resolve;const sockets=[];const auth={state:{creds:{}},save:async()=>{},close:async()=>{},renew:async()=>{renewed++;await new Promise(r=>resolve=r);}};
 const c=createPeerController({auth,phone,revision,version:[2,3000,1],socketFactory:()=>{const s={ev:new EventEmitter(),end:()=>{}};sockets.push(s);return s;}});
 await assert.rejects(c.renew());c.connect();sockets[0].ev.emit('connection.update',{connection:'close',lastDisconnect:{error:{output:{statusCode:401}}}});assert.throws(()=>c.connect());const pending=c.renew();await assert.rejects(c.renew());resolve();await pending;assert.equal(renewed,1);assert.equal(sockets.length,2);assert.equal(c.status().state,'connecting');await c.close();
});

test('QR-paired credentials restore using Baileys me identity even without registered flag',async()=>{
 let made=0;const auth={state:{creds:{registered:false,me:{id:phone+'@s.whatsapp.net'}}},save:async()=>{},close:async()=>{}};
 const c=createPeerController({auth,phone,revision,version:[2,3000,1],socketFactory:()=>{made++;return {ev:new EventEmitter(),end:()=>{}};}});c.restore();assert.equal(made,1);await c.close();
});
test('configured cross-account sender is validated without changing the paired peer identity',()=>{
 const config=peerConfig({...env(),PEER_APP_PHONE:'15551111111'});assert.equal(config.appPhone,'15551111111');assert.equal(config.phone,phone);assert.throws(()=>peerConfig({...env(),PEER_APP_PHONE:phone}));assert.throws(()=>peerConfig({...env(),PEER_APP_PHONE:'wrong'}));
});
test('controller passes its current socket identity map to the exact reply ACK verifier',async()=>{
 const appPhone='15551111111',states=[],ev=new EventEmitter();let mapped=0;
 const socket={ev,user:{id:phone+'@s.whatsapp.net'},end:()=>{},sendMessage:async()=>({key:{id:'reply',remoteJid:appPhone+'@s.whatsapp.net'}}),signalRepository:{lidMapping:{getPNForLID:async()=>{mapped++;return appPhone+'@s.whatsapp.net';}}}};
 const auth={state:{creds:{}},save:async()=>{},close:async()=>{}};
 const c=createPeerController({auth,phone,appPhone,revision,version:[2,3000,1],observationSigner:{attest:()=>({synthetic:true})},onReceiptState:v=>states.push(v),socketFactory:()=>socket,now:clock});
 c.connect();ev.emit('connection.update',{connection:'open'});const run=c.armProbe();
 ev.emit('messages.upsert',{type:'notify',messages:[{key:{id:'challenge',remoteJid:appPhone+'@s.whatsapp.net',fromMe:false},message:{conversation:'WA-HOMOLOG:'+run.id}}]});await new Promise(setImmediate);
 ev.emit('messages.update',[{key:{id:'reply',remoteJid:'123@lid',fromMe:true},update:{status:3}}]);await new Promise(setImmediate);
 assert.equal(mapped,1);assert.deepEqual(c.probeReceipt(),{synthetic:true});assert.deepEqual(states,[{state:'ack_lid_resolved'},{state:'ack_identity_verified'}]);await c.close();
});
