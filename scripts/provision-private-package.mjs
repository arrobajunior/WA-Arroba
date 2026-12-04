import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {pathToFileURL} from 'node:url';

export const PACKAGE_POLICY=Object.freeze({owner:'arrobajunior',repository:'arrobajunior/WA-Arroba',branch:'refs/heads/infra/provision-private-package',name:'wa-arroba-homolog-private',image:'ghcr.io/arrobajunior/wa-arroba-homolog-private'});
const fail=code=>Object.assign(Error(code),{code});
export function context(env){
 if(env.GITHUB_REPOSITORY!==PACKAGE_POLICY.repository||env.GITHUB_REF!==PACKAGE_POLICY.branch||!['push','workflow_dispatch'].includes(env.GITHUB_EVENT_NAME)||!/^\d{1,16}$/.test(env.GITHUB_RUN_ID||'')||!/^\d{1,5}$/.test(env.GITHUB_RUN_ATTEMPT||'')||!/^[a-f0-9]{40}$/.test(env.GITHUB_SHA||''))throw fail('PACKAGE_CONTEXT_INVALID');
 return 'bootstrap-'+env.GITHUB_RUN_ID+'-'+env.GITHUB_RUN_ATTEMPT;
}
export function validateIdentity(user,scopeHeader){
 const scopes=new Set((scopeHeader||'').split(',').map(s=>s.trim()).filter(Boolean));
 if(user?.login!==PACKAGE_POLICY.owner||!scopes.has('write:packages')||[...scopes].some(s=>!['read:packages','write:packages'].includes(s)))throw fail('PACKAGE_TOKEN_SCOPE_INVALID');
}
export function privateUnlinked(pkg){
 if(pkg?.name!==PACKAGE_POLICY.name||pkg.package_type!=='container'||pkg.visibility!=='private'||pkg.owner?.login!==PACKAGE_POLICY.owner||pkg.repository!=null)throw fail('PACKAGE_NOT_PRIVATE_UNLINKED');
 return {name:pkg.name,type:pkg.package_type,visibility:pkg.visibility,repository_linked:false,production_eligible:false};
}
export function packageApi({token,fetcher=fetch}={}){
 const route='/users/'+PACKAGE_POLICY.owner+'/packages/container/'+PACKAGE_POLICY.name;
 return async path=>{
  if(!token||!['/user',route].includes(path))throw fail('PACKAGE_API_SCOPE_INVALID');
  try{
   const res=await fetcher('https://api.github.com'+path,{method:'GET',redirect:'error',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2026-03-10'},signal:AbortSignal.timeout(15000)});
   if(res.status===404&&path===route){await res.body?.cancel();return {missing:true};}
   if(!res.ok){await res.body?.cancel();throw fail('PACKAGE_API_REJECTED');}
   let size=0;const chunks=[];for await(const chunk of res.body){size+=chunk.length;if(size>131072)throw fail('PACKAGE_API_LIMIT');chunks.push(chunk);}
   return {data:JSON.parse(Buffer.concat(chunks).toString()),scopes:res.headers.get('x-oauth-scopes')};
  }catch(e){throw fail(['PACKAGE_API_REJECTED','PACKAGE_API_LIMIT'].includes(e.code)?e.code:'PACKAGE_API_UNAVAILABLE');}
 };
}
export const MARKER_DOCKERFILE='FROM scratch\nLABEL app.wa-arroba.scope="registry-bootstrap-only"\nLABEL app.wa-arroba.production-eligible="false"\nCOPY marker.txt /registry-bootstrap.txt\n';
export async function provision({env=process.env,api,runner,report}={}){
 const tag=context(env),identity=await api('/user');validateIdentity(identity.data,identity.scopes);
 const route='/users/'+PACKAGE_POLICY.owner+'/packages/container/'+PACKAGE_POLICY.name;
 const before=await api(route);
 if(!before.missing){const result=privateUnlinked(before.data);await report({...result,created:false});return;}
 // No application source, repository label, build arguments, secret or runtime
 // is included in this marker. Do not retry a push after an uncertain response.
 await runner(tag);
 const after=await api(route);if(after.missing)throw fail('PACKAGE_NOT_OBSERVED');
 await report({...privateUnlinked(after.data),created:true,bootstrap_tag:tag});
}
async function docker(args,{env,input}={}){
 await new Promise((resolve,reject)=>{
  const child=spawn('docker',args,{env,stdio:['pipe','ignore','ignore']});
  const timer=setTimeout(()=>{child.kill('SIGKILL');reject(fail('PACKAGE_DOCKER_TIMEOUT'));},90000);
  child.on('error',()=>{clearTimeout(timer);reject(fail('PACKAGE_DOCKER_FAILED'));});
  child.on('close',code=>{clearTimeout(timer);code===0?resolve():reject(fail('PACKAGE_DOCKER_FAILED'));});
  child.stdin.on('error',()=>{});child.stdin.end(input);
 });
}
async function main(){
 const token=process.env.PRIVATE_GHCR_PUBLISH_TOKEN;
 if(!token)throw fail('PACKAGE_TOKEN_MISSING');
 const api=packageApi({token});let temporary;
 try{
  await provision({api,runner:async tag=>{
   temporary=await mkdtemp(join(tmpdir(),'wa-private-package-'));
   const config=join(temporary,'config'),build=join(temporary,'context');
   await mkdir(config,{mode:0o700});await mkdir(build,{mode:0o700});
   await writeFile(join(build,'Dockerfile'),MARKER_DOCKERFILE,{mode:0o600,flag:'wx'});
   await writeFile(join(build,'marker.txt'),'Registry bootstrap only. No application. Not eligible for production.\n',{mode:0o600,flag:'wx'});
   // Child environment deliberately excludes both GitHub credentials.
   const dockerEnv={PATH:process.env.PATH,HOME:temporary,DOCKER_CONFIG:config};
   await docker(['login','ghcr.io','--username',PACKAGE_POLICY.owner,'--password-stdin'],{env:dockerEnv,input:token+'\n'});
   const image=PACKAGE_POLICY.image+':'+tag;
   await docker(['build','--network=none','--no-cache','--tag',image,build],{env:dockerEnv});
   await docker(['push',image],{env:dockerEnv});
  },report:async result=>{
   await writeFile(process.env.GITHUB_STEP_SUMMARY,'### Private package bootstrap\n\n```json\n'+JSON.stringify(result,null,2)+'\n```\n',{flag:'a',mode:0o600});
   process.stdout.write('PRIVATE_PACKAGE_CONFIRMED '+JSON.stringify(result)+'\n');
  }});
 }finally{if(temporary)await rm(temporary,{recursive:true,force:true});}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{process.stderr.write((/^[A-Z_]{1,70}$/.test(e.code||'')?e.code:'PACKAGE_BOOTSTRAP_FAILED')+'\n');process.exitCode=1;});
