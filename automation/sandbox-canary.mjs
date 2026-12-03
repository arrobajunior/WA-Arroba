import assert from 'node:assert/strict';
import {readFile,writeFile,access} from 'node:fs/promises';
import {networkInterfaces} from 'node:os';
export async function verifySandbox(){
 assert.equal(process.getuid(),1000,'sandbox_uid');
 const status=await readFile('/proc/self/status','utf8');assert.match(status,/^NoNewPrivs:\s+1$/m);assert.match(status,/^CapEff:\s+0+$/m);
 const exposed=Object.keys(process.env).filter(k=>/TOKEN|SECRET|PASSWORD|DATABASE_URL|OPENAI|OPEN_AI|RAILWAY_|AWS_|S3_/i.test(k));assert.deepEqual(exposed,[],'sandbox_credential_environment');
 assert.ok(Object.keys(networkInterfaces()).every(k=>k==='lo'),'sandbox_network');
 for(const path of ['/var/run/docker.sock','/app/.git','/root/.ssh','/host'])await assert.rejects(access(path));
 await assert.rejects(writeFile('/app/sandbox-write-denied','x'),e=>['EROFS','EACCES'].includes(e.code));
 await writeFile('/tmp/sandbox-write-allowed','synthetic-only',{mode:0o600});
 return {uid:1000,no_new_privileges:true,capabilities_dropped:true,network:'none',root_filesystem:'read_only',host_mounts:false,credential_environment:false};
}
if(import.meta.url==='file://'+process.argv[1])verifySandbox().then(report=>process.stdout.write(JSON.stringify(report)+'\n')).catch(()=>{process.stderr.write('SANDBOX_RESTRICTIONS_FAILED\n');process.exitCode=1;});
// Qualification run checks container restrictions before executing synthetic tests.
