import {createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import {readPeerObservation,readPeerSigningInfo} from './peer-observation.mjs';
export const PEER_ORIGIN='http://wa-probe-peer.railway.internal:3210';
export const PEER_PATHS=Object.freeze(['/internal/peer/status','/internal/peer/connect','/internal/peer/qr','/internal/peer/renew','/internal/peer/probe-arm','/internal/peer/probe-report','/internal/peer/probe-receipt','/internal/peer/receipt-status']);
const validSecret=s=>/^[a-f0-9]{64}$/.test(s||'');
const fail=()=>{throw Object.assign(Error('PEER_AUTH_REJECTED'),{code:'PEER_AUTH_REJECTED',status:401});};
const mac=(secret,value)=>createHmac('sha256',secret).update(value).digest('hex');
const equal=(a,b)=>typeof b==='string'&&/^[a-f0-9]{64}$/.test(b)&&timingSafeEqual(Buffer.from(a,'hex'),Buffer.from(b,'hex'));
export function peerHeaders(secret,path,{now=Date.now,nonce=randomBytes(12).toString('hex')}={}){
 if(!validSecret(secret)||!PEER_PATHS.includes(path)||!/^[a-f0-9]{24}$/.test(nonce))fail();const time=String(now());
 return {'Content-Type':'application/json','x-peer-time':time,'x-peer-nonce':nonce,'x-peer-signature':mac(secret,[time,nonce,'POST',path,'{}'].join('\n'))};
}
export function verifyPeerRequest(secret,path,headers,{now=Date.now}={}){
 const time=headers['x-peer-time'],nonce=headers['x-peer-nonce'];if(!validSecret(secret)||!PEER_PATHS.includes(path)||typeof time!=='string'||!/^\d{13}$/.test(time)||Math.abs(now()-Number(time))>60000||typeof nonce!=='string'||!/^[a-f0-9]{24}$/.test(nonce))fail();
 if(!equal(mac(secret,[time,nonce,'POST',path,'{}'].join('\n')),headers['x-peer-signature']))fail();return nonce;
}
export function peerEnvelope(secret,nonce,data,{now=Date.now}={}){if(!validSecret(secret)||!/^[a-f0-9]{24}$/.test(nonce))fail();const value={nonce,time:now(),data};return {...value,signature:mac(secret,JSON.stringify(value))};}
export function verifyPeerEnvelope(secret,nonce,value,{now=Date.now}={}){
 if(!validSecret(secret)||!value||value.nonce!==nonce||!Number.isSafeInteger(value.time)||Math.abs(now()-value.time)>60000||!equal(mac(secret,JSON.stringify({nonce:value.nonce,time:value.time,data:value.data})),value.signature))fail();return value.data;
}
export function safePeerStatus(value){
 if(!value||value.mode!=='pairing_only'||!['idle','connecting','qr','connected','disconnected','logged_out','blocked'].includes(value.state)||!/^[a-f0-9]{40}$/.test(value.revision||'')||!/^\d{4}$/.test(value.phone_suffix||''))throw Error('PEER_REPORT_INVALID');
 return {mode:'pairing_only',state:value.state,revision:value.revision,phone_suffix:value.phone_suffix,qr_available:value.qr_available===true,code:Number.isInteger(value.code)&&value.code>=0&&value.code<=999?value.code:0};
}
export function safeProbeReport(v){
 if(v===null)return null;
 if(!v||!['same_account_sync','cross_account'].includes(v.mode)||!/^[a-f0-9]{24}$/.test(v.id||'')||!/^[a-f0-9]{40}$/.test(v.revision||'')||!Number.isSafeInteger(v.started_at)||!Number.isSafeInteger(v.expires_at)||v.expires_at>v.started_at+90000||!Number.isInteger(v.reply_ack)||v.reply_ack<0||v.reply_ack>5||!(v.reply_id===null||/^[A-Za-z0-9_-]{1,160}$/.test(v.reply_id||''))||!(v.challenge_id===null||/^[A-Za-z0-9_-]{1,160}$/.test(v.challenge_id||''))||![null,'PEER_REPLY_FAILED'].includes(v.error))throw Error('PEER_PROBE_REPORT_INVALID');
 const observations={};for(const k of ['notify','append','unreadable','exact','self']){const n=v.observations?.[k]??0;if(!Number.isInteger(n)||n<0||n>1000)throw Error('PEER_PROBE_REPORT_INVALID');observations[k]=n;}
 return {mode:v.mode,id:v.id,revision:v.revision,started_at:v.started_at,expires_at:v.expires_at,challenge_seen:v.challenge_seen===true,challenge_id:v.challenge_id,reply_sent:v.reply_sent===true,reply_id:v.reply_id,reply_ack:v.reply_ack,error:v.error,observations};
}
export function createPeerClient({enabled=false,secret,fetcher=fetch,now=Date.now}={}){
 const configured=enabled&&validSecret(secret);
 async function call(action){
  if(!configured)throw Object.assign(Error('PEER_DISABLED'),{code:'PEER_DISABLED',status:503});
  try{const path='/internal/peer/'+action,headers=peerHeaders(secret,path,{now});const response=await fetcher(PEER_ORIGIN+path,{method:'POST',redirect:'error',headers,body:'{}',signal:AbortSignal.timeout(10000)});
   if(response.status!==200){await response.body?.cancel().catch(()=>{});throw Error();}let bytes=0;const parts=[];for await(const part of response.body){bytes+=part.length;if(bytes>196608)throw Error();parts.push(part);}
   const data=verifyPeerEnvelope(secret,headers['x-peer-nonce'],JSON.parse(Buffer.concat(parts).toString('utf8')),{now});
   if(action==='probe-receipt')return readPeerObservation(data);
   if(action==='receipt-status')return readPeerSigningInfo(data);
   if(action.startsWith('probe-'))return safeProbeReport(data);
   if(action!=='qr')return safePeerStatus(data);
   if(data?.qr===null)return {qr:null};if(!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(data?.qr||'')||data.qr.length>180000)throw Error();return {qr:data.qr};
  }catch{throw Object.assign(Error('PEER_UNAVAILABLE'),{code:'PEER_UNAVAILABLE',status:503});}
 }
 return {configured,armProbe:()=>call('probe-arm'),probeReport:()=>call('probe-report'),probeReceipt:()=>call('probe-receipt'),receiptStatus:()=>call('receipt-status'),status:()=>call('status'),connect:()=>call('connect'),renew:()=>call('renew'),qr:()=>call('qr')};
}
