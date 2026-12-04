import {mkdir,lstat,chown,chmod} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {peerConfig} from '../automation/peer-config.mjs';
async function main(){
 peerConfig(process.env);process.umask(0o077);let child,stopping=false;const stop=signal=>{stopping=true;child?.kill(signal);};for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>stop(signal));
 await mkdir('/app/data',{recursive:true,mode:0o700});const stat=await lstat('/app/data');if(!stat.isDirectory()||stat.isSymbolicLink())throw Error();
 if(process.getuid()===0){await chown('/app/data',1000,1000);await chmod('/app/data',0o700);process.setgid(1000);process.setuid(1000);}if(process.getuid()!==1000)throw Error();
 if(stopping)return;
 const allowed=['PATH','NODE_ENV','PORT','DATA_DIR','PEER_RUNTIME_ENABLED','PEER_BRIDGE_SECRET','PEER_TEST_PHONE','PEER_APP_PHONE','PEER_RECEIPTS_ENABLED','WA_WEB_VERSION','RAILWAY_PROJECT_ID','RAILWAY_ENVIRONMENT_ID','RAILWAY_SERVICE_ID','RAILWAY_GIT_COMMIT_SHA'];
 const env=Object.fromEntries(allowed.filter(k=>process.env[k]!==undefined).map(k=>[k,process.env[k]]));env.HOME='/home/node';
 child=spawn('flock',['--nonblock','--no-fork','/app/data/peer.lock',process.execPath,fileURLToPath(new URL('./run-probe.mjs',import.meta.url))],{env,stdio:'inherit'});
 const result=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',(code,signal)=>resolve({code,signal}));});if(!stopping&&(result.code!==0||result.signal))throw Error();
}
main().catch(()=>{process.stderr.write('PEER_BOOTSTRAP_REFUSED\n');process.exitCode=1;});
