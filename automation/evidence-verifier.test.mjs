import test from 'node:test';import assert from 'node:assert/strict';
import {generateKeyPairSync,sign} from 'node:crypto';
import {createEvidenceVerifier,evidenceBytes} from './evidence-verifier.mjs';
import {PROJECT,REPOSITORY,TARGETS} from './policy.mjs';
import {createPeerObservationSigner} from './peer-observation.mjs';
function fixture(){
 const build=generateKeyPairSync('ed25519'),peerKey=generateKeyPairSync('ed25519'),now=1796318000000,iso=n=>new Date(now+n).toISOString(),workflow='d'.repeat(40),candidate='c'.repeat(40),base='b'.repeat(40),tree='e'.repeat(40),digest='sha256:'+'f'.repeat(64);
 const request={proposal_id:'a'.repeat(24),candidate_sha:candidate,base_sha:base,artifact_digest:digest,challenge_id:'1'.repeat(24)};
 const platformRow=(target,sha,id)=>({project:PROJECT,environment:TARGETS[target].environment,service:TARGETS[target].service,status:'SUCCESS',deployment_id:id,sha,image_digest:digest});
 const h=platformRow('homolog',candidate,'10000000-0000-4000-a000-000000000001'),p={...platformRow('production',base,'20000000-0000-4000-a000-000000000002'),image_digest:'sha256:'+'0'.repeat(64)};
 const b={kind:'oci_image',repository:REPOSITORY,candidate_sha:candidate,source_tree:tree,artifact_digest:digest,workflow_blob:workflow,ci_run_id:1,ci_attempt:2,built_at:iso(-100000),synthetic:false};
 const r={kind:'whatsapp_delivery',mode:'cross_account',project:PROJECT,environment:TARGETS.homolog.environment,app_service:TARGETS.homolog.service,peer_service:'08a24b04-6cfe-4dca-a7e7-140c64f1fca4',candidate_sha:candidate,deployment_id:h.deployment_id,artifact_digest:digest,challenge_id:request.challenge_id,sender_identity:'2'.repeat(24),receiver_identity:'3'.repeat(24),challenge_message_id:'challenge',reply_message_id:'reply',challenge_seen:true,reply_received:true,sender_ack:3,reply_ack:3,started_at:iso(-5000),completed_at:iso(-1000),synthetic:false};
 const envelope=(v,k)=>({payload:v,signature:sign(null,evidenceBytes(v),k).toString('base64')});
 let readH=()=>({...h}),readP=()=>({...p});const ci={sha:candidate,workflow_blob:workflow,status:'completed',conclusion:'success',run_id:1,attempt:2,latest_attempt:2,harness_verified:true};const scope={parent_sha:base,source_tree:tree,files:['postgres/transport.mjs']};
 const opts={buildPublicKey:build.publicKey.export({type:'spki',format:'pem'}),peerPublicKey:peerKey.publicKey.export({type:'spki',format:'pem'}),workflowBlob:workflow,github:{candidate:async()=>scope,ci:async()=>ci},platform:{homolog:async()=>readH(),production:async()=>readP()},artifact:{read:async()=>envelope(b,build.privateKey)},peer:{read:async()=>envelope(r,peerKey.privateKey)},now:()=>now};
 return {request,b,r,h,p,ci,scope,opts,create:()=>createEvidenceVerifier(opts),setProduction:fn=>readP=fn};
}
test('independent signatures, OCI digest, restricted scope, latest CI and cross-account ACKs produce bound manifest',async()=>{const f=fixture(),r=await f.create().check(f.request);assert.equal(r.artifact_kind,'oci_image');assert.equal(r.artifact_digest,f.request.artifact_digest);assert.equal(r.checks.whatsapp_send_ack,true);assert.match(r.manifest_hash,/^[a-f0-9]{64}$/);});
test('same account, pending ACK, stale receipt, changed revision or synthetic evidence never verify',async()=>{
 for(const patch of [{mode:'same_account_sync'},{sender_ack:1},{reply_ack:0},{sender_identity:'3'.repeat(24)},{completed_at:'2020-01-01T00:00:00.000Z'},{candidate_sha:'9'.repeat(40)},{synthetic:true}]){const f=fixture();Object.assign(f.r,patch);await assert.rejects(f.create().check(f.request));}
});
test('forged app report, caller booleans, a source hash in place of image digest and modified harness are refused',async()=>{
 const f=fixture();await assert.rejects(f.create().check({...f.request,passed:true}));f.opts.peer.read=async()=>({payload:f.r,signature:'A'.repeat(86)+'=='});await assert.rejects(f.create().check(f.request),{code:'EVIDENCE_SIGNATURE_INVALID'});
 const a=fixture();a.b.kind='git_commit';await assert.rejects(a.create().check(a.request));const c=fixture();c.ci.workflow_blob='9'.repeat(40);await assert.rejects(c.create().check(c.request));
});
test('candidate must be based on current production with only allowed files; artifact and platform must agree',async()=>{
 for(const mutate of [f=>f.scope.parent_sha='9'.repeat(40),f=>f.scope.files=['public/app.js'],f=>f.h.image_digest='sha256:'+'1'.repeat(64),f=>f.b.artifact_digest='sha256:'+'2'.repeat(64)]){const f=fixture();mutate(f);await assert.rejects(f.create().check(f.request));}
});
test('platform change during verification and reused signing keys fail closed',async()=>{
 const f=fixture();let n=0;f.setProduction(()=>({...f.p,sha:++n>1?'9'.repeat(40):f.p.sha}));await assert.rejects(f.create().check(f.request),{code:'VERIFICATION_BASE_CHANGED'});const a=fixture();a.opts.peerPublicKey=a.opts.buildPublicKey;assert.throws(a.create,{code:'VERIFIER_SEPARATE_KEYS_REQUIRED'});
});
test('valid signature of peer-only events cannot replace complete WhatsApp release evidence',async()=>{
 const f=fixture(),keys=generateKeyPairSync('ed25519'),now=f.opts.now;
 const signer=createPeerObservationSigner({privateKey:keys.privateKey,phone:'15550000000',appPhone:'15551111111',revision:'a'.repeat(40),now});
 const envelope=signer.attest({mode:'cross_account',revision:'a'.repeat(40),id:f.request.challenge_id,started_at:now()-5000,expires_at:now()+5000,challenge_seen:true,challenge_id:'challenge',challenge_seen_at:now()-4000,reply_sent:true,reply_id:'reply',reply_sent_at:now()-3000,reply_delivered_at:now()-1000,reply_ack_evidence:3,error:null});
 f.opts.peerPublicKey=signer.publicInfo().public_key;f.opts.peer.read=async()=>envelope;
 await assert.rejects(f.create().check(f.request),{code:'WHATSAPP_CONTEXT_INVALID'});
});
test('slow final platform reads cannot renew the peer or build evidence window',async()=>{
 const f=fixture();let at=f.opts.now(),reads=0;f.opts.now=()=>at;
 f.opts.platform.homolog=async()=>{if(++reads>1)at+=900001;return {...f.h};};
 await assert.rejects(f.create().check(f.request),{code:'VERIFICATION_EVIDENCE_EXPIRED'});
});
