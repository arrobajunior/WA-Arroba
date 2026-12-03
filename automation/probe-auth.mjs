import {mkdir,readdir,lstat,readFile,open,rename,unlink,copyFile} from 'node:fs/promises';
import {constants} from 'node:fs';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {BufferJSON,initAuthCreds,proto} from '@whiskeysockets/baileys';
import {loadPersistenceCrypto} from '../postgres/persistence-crypto.mjs';
const fail=code=>Object.assign(Error(code),{code});
// Dedicated peer volume only. Caller must hold an OS flock for the whole lifetime.
// Never import production credentials, use plaintext multi-file auth, or reset on error.
export async function openProbeAuth(dataDir){
 const dir=join(dataDir,'probe-auth');await mkdir(dir,{mode:0o700}).catch(e=>{if(e.code!=='EEXIST')throw e;});
 const info=await lstat(dir);if(!info.isDirectory()||info.isSymbolicLink()||(info.mode&0o077))throw fail('PROBE_AUTH_PERMISSIONS');
 const names=await readdir(dir),master=join(dir,'master.key');
 if(!names.includes('master.key')){
  if(names.length)throw fail('PROBE_MASTER_KEY_MISSING');
  const file=await open(master,'wx',0o600);try{await file.writeFile(randomBytes(32));await file.sync();}finally{await file.close();}
 }
 const crypto=await loadPersistenceCrypto({dataDir:dir}),filename=join(dir,'session.enc');let saved;
 try{const stat=await lstat(filename);if(!stat.isFile()||stat.isSymbolicLink()||(stat.mode&0o077)||stat.size>24*1024*1024)throw fail('PROBE_AUTH_FILE_INVALID');saved=JSON.parse(crypto.decrypt(await readFile(filename,'utf8')),BufferJSON.reviver);}
 catch(e){if(e.code!=='ENOENT'||names.includes('initialized'))throw fail('PROBE_AUTH_UNREADABLE');}
 if(saved&&(!saved.creds||!Array.isArray(saved.keys)||saved.keys.some(e=>!Array.isArray(e)||e.length!==2||typeof e[0]!=='string')))throw fail('PROBE_AUTH_INVALID');
 let creds=saved?.creds||initAuthCreds();const values=new Map(saved?.keys||[]);let chain=Promise.resolve(),closed=false;
 const clone=value=>JSON.parse(JSON.stringify(value,BufferJSON.replacer),BufferJSON.reviver);
 const key=(type,id)=>{if(typeof type!=='string'||type.length>80||typeof id!=='string'||id.length>500)throw fail('PROBE_KEY_INVALID');return JSON.stringify([type,id]);};
 function persist(){
  if(closed)throw fail('PROBE_AUTH_CLOSED');
  // Capture before awaiting: Baileys can mutate the credentials while I/O is pending.
  const snapshot=JSON.stringify({creds,keys:[...values]},BufferJSON.replacer);if(Buffer.byteLength(snapshot)>16*1024*1024)throw fail('PROBE_AUTH_LIMIT');
  const encrypted=crypto.encrypt(snapshot);
  chain=chain.then(async()=>{const temp=join(dir,'write-'+randomBytes(12).toString('hex'));let file;
   try{file=await open(temp,'wx',0o600);await file.writeFile(encrypted);await file.sync();await file.close();file=null;await rename(temp,filename);const directory=await open(dir,'r');try{await directory.sync();}finally{await directory.close();}}
   finally{await file?.close();await unlink(temp).catch(e=>{if(e.code!=='ENOENT')throw e;});}
  });return chain;
 }
 const state={creds,keys:{
  get:async(type,ids)=>{await chain;if(closed)throw fail('PROBE_AUTH_CLOSED');return Object.fromEntries(ids.map(id=>{let value=values.get(key(type,id));if(value!=null)value=clone(value);if(type==='app-state-sync-key'&&value)value=proto.Message.AppStateSyncKeyData.fromObject(value);return [id,value??null];}));},
  set:data=>{if(closed)throw fail('PROBE_AUTH_CLOSED');for(const [type,entries] of Object.entries(data))for(const [id,value] of Object.entries(entries)){const k=key(type,id);if(value==null)values.delete(k);else values.set(k,clone(value));}return persist();}
 }};
 if(!names.includes('initialized')){await persist();const marker=await open(join(dir,'initialized'),'wx',0o600);try{await marker.writeFile('probe-auth-v1');await marker.sync();}finally{await marker.close();}}
 async function renew(){
  if(closed)throw fail('PROBE_AUTH_CLOSED');await chain;
  // Explicit Master action only: retain encrypted old session and the original key.
  const backups=(await readdir(dir)).filter(n=>/^retired-[a-f0-9]{24}\.enc$/.test(n));
  if(backups.length>=5)throw fail('PROBE_RENEW_LIMIT');
  const retired=join(dir,'retired-'+randomBytes(12).toString('hex')+'.enc');await copyFile(filename,retired,constants.COPYFILE_EXCL);
  const backup=await open(retired,'r');try{await backup.sync();}finally{await backup.close();}
  creds=initAuthCreds();state.creds=creds;values.clear();await persist();
 }
 return {state,renew,save:persist,drain:()=>chain,close:async()=>{closed=true;await chain;}};
}
