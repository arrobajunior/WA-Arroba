import {readdir} from 'node:fs/promises';
import {spawn} from 'node:child_process';
// This runner is protected by the candidate file-scope gate and executes inside
// the restricted container only. It never invokes Docker, publishes or calls AI.
const files=['server.test.mjs','transport.test.mjs','media-storage.test.mjs','media-relay.test.mjs','connection-alerts.test.mjs','instance-activity.test.mjs'];
for(const dir of ['postgres','automation'])for(const file of (await readdir(new URL('../'+dir+'/',import.meta.url))).sort())if(file.endsWith('.test.mjs'))files.push(dir+'/'+file);
// Run database fixtures sequentially inside the fixed 2 GiB sandbox budget.
const child=spawn(process.execPath,['--test','--test-concurrency=1','--test-reporter=tap',...files],{cwd:new URL('../',import.meta.url),stdio:'inherit',env:{PATH:process.env.PATH,HOME:'/tmp',TMPDIR:'/tmp',CI:'true',NODE_ENV:'test'}});
child.once('error',()=>{process.exitCode=1;});child.once('exit',(code,signal)=>{process.exitCode=signal||code!==0?1:0;});
for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>child.kill(signal));
