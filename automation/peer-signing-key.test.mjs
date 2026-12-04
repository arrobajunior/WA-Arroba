import test from 'node:test';import assert from 'node:assert/strict';import {mkdtemp,readFile,writeFile,chmod,stat,symlink,link,rm} from 'node:fs/promises';import {join} from 'node:path';import {tmpdir} from 'node:os';
import {openPeerSigningKey} from './peer-signing-key.mjs';import {createPeerObservationSigner} from './peer-observation.mjs';
test('peer key persists with owner-only permissions and stable public identity across restarts',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'peer-key-'));try{
  const a=await openPeerSigningKey(dir),file=join(dir,'peer-observation.ed25519.pem'),bytes=await readFile(file),b=await openPeerSigningKey(dir);
  assert.equal(a.keyId,b.keyId);assert.equal(a.publicKey,b.publicKey);assert.equal((await stat(file)).mode&0o777,0o600);assert.deepEqual(await readFile(file),bytes);
  const info=createPeerObservationSigner({privateKey:b.privateKey,phone:'15550000000',appPhone:'15551111111',revision:'a'.repeat(40)}).publicInfo();assert.equal(info.key_id,a.keyId);assert.ok(!JSON.stringify(info).includes('PRIVATE KEY'));
 }finally{await rm(dir,{recursive:true,force:true});}
});
test('corrupt, permissive, symlinked or hard-linked keys are never regenerated or followed',async()=>{
 for(const kind of ['corrupt','permissions','symlink','hardlink','directory-permissions']){
  const dir=await mkdtemp(join(tmpdir(),'peer-key-refuse-'));try{
   const file=join(dir,'peer-observation.ed25519.pem');
   if(kind==='corrupt')await writeFile(file,'do-not-overwrite',{mode:0o600});
   else if(kind==='symlink'){await writeFile(join(dir,'target'),'unchanged');await symlink(join(dir,'target'),file);}
   else{await openPeerSigningKey(dir);if(kind==='permissions')await chmod(file,0o644);if(kind==='hardlink')await link(file,join(dir,'other'));if(kind==='directory-permissions')await chmod(dir,0o755);}
   const before=await readFile(file);await assert.rejects(openPeerSigningKey(dir),e=>e.code==='PEER_SIGNING_KEY_UNAVAILABLE'&&!e.message.includes('PRIVATE KEY'));assert.deepEqual(await readFile(file),before);
  }finally{await rm(dir,{recursive:true,force:true});}
 }
});
