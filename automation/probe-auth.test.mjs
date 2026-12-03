import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,readdir,rm,stat,writeFile,chmod} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openProbeAuth} from './probe-auth.mjs';
const temporary=async t=>{const d=await mkdtemp(join(tmpdir(),'wa-probe-auth-'));t.after(()=>rm(d,{recursive:true,force:true}));return d;};
test('peer auth is encrypted, durable, serial and independent between volumes',async t=>{
 const a=await temporary(t),b=await temporary(t),one=await openProbeAuth(a),two=await openProbeAuth(b);
 one.state.creds.registered=true;await one.save();
 const value={key:Buffer.from('synthetic-session-material')};const saving=one.state.keys.set({'session':{'a':value}});value.key.fill(0);await saving;
 await Promise.all([one.state.keys.set({'session':{'b':{n:1}}}),one.state.keys.set({'session':{'c':{n:2}}})]);await one.close();await two.close();
 const file=join(a,'probe-auth','session.enc'),disk=await readFile(file,'utf8');assert.ok(!disk.includes('synthetic-session-material'));assert.ok(!disk.includes('registered'));assert.equal((await stat(file)).mode&0o777,0o600);
 assert.notDeepEqual(await readFile(join(a,'probe-auth','master.key')),await readFile(join(b,'probe-auth','master.key')));
 const reopened=await openProbeAuth(a);assert.equal(reopened.state.creds.registered,true);const saved=await reopened.state.keys.get('session',['a','b','c']);assert.equal(saved.a.key.toString(),'synthetic-session-material');assert.equal(saved.b.n,1);assert.equal(saved.c.n,2);
 saved.a.key.fill(0);assert.equal((await reopened.state.keys.get('session',['a'])).a.key.toString(),'synthetic-session-material');await reopened.state.keys.set({'session':{'a':null}});assert.equal((await reopened.state.keys.get('session',['a'])).a,null);await reopened.close();
 assert.deepEqual((await readdir(join(a,'probe-auth'))).sort(),['initialized','master.key','session.enc']);
});
test('missing, corrupt or insecure key/session refuses restoration without regenerating or clearing',async t=>{
 const d=await temporary(t),a=await openProbeAuth(d);await a.save();await a.close();const key=join(d,'probe-auth','master.key'),session=join(d,'probe-auth','session.enc'),original=await readFile(key);
 await chmod(key,0o644);await assert.rejects(openProbeAuth(d));assert.deepEqual(await readFile(key),original);await chmod(key,0o600);
 await writeFile(session,'corrupt');await assert.rejects(openProbeAuth(d),{code:'PROBE_AUTH_UNREADABLE'});assert.equal(await readFile(session,'utf8'),'corrupt');
 await rm(key);await assert.rejects(openProbeAuth(d),{code:'PROBE_MASTER_KEY_MISSING'});await assert.rejects(readFile(key),{code:'ENOENT'});
});
test('explicit peer renewal archives encrypted auth, preserves master key and survives reopening',async t=>{
 const d=await temporary(t),a=await openProbeAuth(d);a.state.creds.registered=true;await a.state.keys.set({session:{old:{key:Buffer.from('synthetic-retired')}}});await a.save();const dir=join(d,'probe-auth'),master=await readFile(join(dir,'master.key'));await a.renew();assert.equal(a.state.creds.registered,false);assert.equal((await a.state.keys.get('session',['old'])).old,null);await a.close();
 assert.deepEqual(await readFile(join(dir,'master.key')),master);const files=await readdir(dir),backup=files.find(n=>n.startsWith('retired-'));assert.ok(backup);assert.ok(!(await readFile(join(dir,backup),'utf8')).includes('synthetic-retired'));assert.equal((await stat(join(dir,backup))).mode&0o777,0o600);const b=await openProbeAuth(d);assert.equal(b.state.creds.registered,false);await b.close();
});
