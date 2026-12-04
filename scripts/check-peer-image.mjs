import assert from 'node:assert/strict';
import {readFile,lstat} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {peerHeaders,verifyPeerEnvelope} from '/app/automation/peer-protocol.mjs';
for(let n=0;n<30;n++){try{if((await fetch('http://127.0.0.1:3210/health')).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
assert.equal((await fetch('http://127.0.0.1:3210/health')).status,200);
assert.equal((await fetch('http://127.0.0.1:3210/send',{method:'POST'})).status,404);
assert.equal((await fetch('http://127.0.0.1:3210/internal/peer/status',{method:'POST',headers:{'content-type':'application/json'},body:'{}'})).status,401);
const uid=(await readFile('/proc/1/status','utf8')).split('\n').find(l=>l.startsWith('Uid:'));assert.deepEqual(uid.split(/\s+/).slice(1),['1000','1000','1000','1000']);
assert.equal((await lstat('/app/data/probe-auth/master.key')).mode&0o777,0o600);assert.equal((await lstat('/app/data/probe-auth/session.enc')).mode&0o777,0o600);
assert.equal(spawnSync('flock',['--nonblock','/app/data/peer.lock','true']).status,1,'only one process may own the test session');
const path='/internal/peer/status',headers=peerHeaders(process.env.PEER_BRIDGE_SECRET,path),response=await fetch('http://127.0.0.1:3210'+path,{method:'POST',headers,body:'{}'});assert.equal(response.status,200);
const report=verifyPeerEnvelope(process.env.PEER_BRIDGE_SECRET,headers['x-peer-nonce'],await response.json());assert.equal(report.state,'idle');assert.equal(report.mode,'pairing_only');assert.equal(report.qr_available,false);
if(process.env.PEER_RECEIPTS_ENABLED==='true'){
 assert.equal((await lstat('/app/data/peer-observation.ed25519.pem')).mode&0o777,0o600);
 const keyPath='/internal/peer/receipt-status',keyHeaders=peerHeaders(process.env.PEER_BRIDGE_SECRET,keyPath),keyResponse=await fetch('http://127.0.0.1:3210'+keyPath,{method:'POST',headers:keyHeaders,body:'{}'});
 assert.equal(keyResponse.status,200);const info=verifyPeerEnvelope(process.env.PEER_BRIDGE_SECRET,keyHeaders['x-peer-nonce'],await keyResponse.json());
 assert.equal(info.algorithm,'Ed25519');assert.equal(info.release_eligible,false);assert.match(info.key_id,/^[a-f0-9]{64}$/);assert.ok(info.public_key.startsWith('-----BEGIN PUBLIC KEY-----'));
 const receiptPath='/internal/peer/probe-receipt',receiptHeaders=peerHeaders(process.env.PEER_BRIDGE_SECRET,receiptPath),receiptResponse=await fetch('http://127.0.0.1:3210'+receiptPath,{method:'POST',headers:receiptHeaders,body:'{}'});
 assert.equal(receiptResponse.status,200);assert.equal(verifyPeerEnvelope(process.env.PEER_BRIDGE_SECRET,receiptHeaders['x-peer-nonce'],await receiptResponse.json()),null);
}
process.stdout.write('Pairing-only image, nonroot startup, private authentication and exclusive session lock verified\n');
