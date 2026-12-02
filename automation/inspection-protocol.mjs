import {createHash,createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import {publicAccessReport} from './access-journal.mjs';
export const INSPECTION_ORIGIN='https://wa-homolog-homolog.up.railway.app';
export const INSPECTION_PATHS=Object.freeze(['/api/internal/repair/status','/api/internal/repair/claim','/api/internal/repair/result']);
const fail=()=>{throw Object.assign(Error('inspection_auth_rejected'),{status:401,code:'inspection_auth_rejected'});};
const payload=(path,input,time,nonce)=>[time,nonce,'POST',path,createHash('sha256').update(JSON.stringify(input)).digest('hex')].join('\n');
export function inspectionHeaders(secret,path,input,{now=Date.now,nonce=randomBytes(12).toString('hex')}={}){
 if(!/^[a-f0-9]{64}$/.test(secret||'')||!INSPECTION_PATHS.includes(path)||!/^[a-f0-9]{24}$/.test(nonce))fail();
 const time=String(now()),signature=createHmac('sha256',secret).update(payload(path,input,time,nonce)).digest('hex');
 return {'Content-Type':'application/json','X-Requested-With':'wa-platform','x-repair-time':time,'x-repair-nonce':nonce,'x-repair-signature':signature};
}
export function verifyInspectionHeaders(secret,path,input,headers,{now=Date.now}={}){
 const time=headers['x-repair-time'],nonce=headers['x-repair-nonce'],signature=headers['x-repair-signature'];
 if(!/^[a-f0-9]{64}$/.test(secret||'')||!INSPECTION_PATHS.includes(path)||typeof time!=='string'||!/^\d{13}$/.test(time)||Math.abs(now()-Number(time))>60000||typeof nonce!=='string'||!/^[a-f0-9]{24}$/.test(nonce)||typeof signature!=='string'||!/^[a-f0-9]{64}$/.test(signature))fail();
 const expected=createHmac('sha256',secret).update(payload(path,input,time,nonce)).digest();if(!timingSafeEqual(expected,Buffer.from(signature,'hex')))fail();return nonce;
}
export function inspectionReport(value){
 const r=publicAccessReport(value);
 for(const [provider,entry] of [['GITHUB',r.github],['RAILWAY',r.railway]])if(!entry.code.startsWith(provider+'_')||entry.ok!==(entry.code===(provider==='GITHUB'?'GITHUB_AUTH_READ_OK':'RAILWAY_HOMOLOG_READ_OK')))throw Object.assign(Error('inspection_report_invalid'),{status:400,code:'inspection_report_invalid'});
 return r;
}
