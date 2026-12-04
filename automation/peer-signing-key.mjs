import {constants} from 'node:fs';import {open,lstat,realpath} from 'node:fs/promises';import {join,isAbsolute} from 'node:path';
import {generateKeyPairSync,createPrivateKey,createPublicKey} from 'node:crypto';import {observationKeyId} from './peer-observation.mjs';
const fail=()=>Object.assign(Error('PEER_SIGNING_KEY_UNAVAILABLE'),{code:'PEER_SIGNING_KEY_UNAVAILABLE'});
export async function openPeerSigningKey(dataDir){
 let file;
 try{
  if(!isAbsolute(dataDir)||await realpath(dataDir)!==dataDir)throw Error();
  const dir=await lstat(dataDir),uid=process.getuid();if(!dir.isDirectory()||dir.isSymbolicLink()||dir.uid!==uid||(dir.mode&0o077)!==0)throw Error();
  const path=join(dataDir,'peer-observation.ed25519.pem');
  try{file=await open(path,constants.O_RDONLY|constants.O_NOFOLLOW);}catch(e){
   if(e.code!=='ENOENT')throw e;
   const writer=await open(path,constants.O_WRONLY|constants.O_CREAT|constants.O_EXCL|constants.O_NOFOLLOW,0o600);
   try{const key=generateKeyPairSync('ed25519').privateKey;await writer.writeFile(key.export({type:'pkcs8',format:'pem'}));await writer.sync();}finally{await writer.close();}
   const directory=await open(dataDir,constants.O_RDONLY);try{await directory.sync();}finally{await directory.close();}
   file=await open(path,constants.O_RDONLY|constants.O_NOFOLLOW);
  }
  const stat=await file.stat();if(!stat.isFile()||stat.uid!==uid||stat.nlink!==1||(stat.mode&0o777)!==0o600||stat.size<1||stat.size>4096)throw Error();
  const key=createPrivateKey(await file.readFile());if(key.asymmetricKeyType!=='ed25519')throw Error();
  const publicKey=createPublicKey(key).export({type:'spki',format:'pem'});return {privateKey:key,publicKey,keyId:observationKeyId(publicKey)};
 }catch{throw fail();}finally{await file?.close();}
}
