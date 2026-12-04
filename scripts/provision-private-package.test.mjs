import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,readdir,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join,dirname} from 'node:path';import {execFile} from 'node:child_process';import {promisify} from 'node:util';import {fileURLToPath} from 'node:url';
import {PACKAGE_POLICY as p,context,validateIdentity,privateUnlinked,packageApi,MARKER_DOCKERFILE,provision} from './provision-private-package.mjs';
const env={GITHUB_REPOSITORY:p.repository,GITHUB_REF:p.branch,GITHUB_EVENT_NAME:'push',GITHUB_SHA:'a'.repeat(40),GITHUB_RUN_ID:'123',GITHUB_RUN_ATTEMPT:'1'};
const pkg=()=>({name:p.name,package_type:'container',visibility:'private',owner:{login:p.owner},repository:null});
test('only fixed repository/branch and GitHub execution context can provision',()=>{
 assert.equal(context(env),'bootstrap-123-1');
 for(const patch of [{GITHUB_REPOSITORY:'other/repo'},{GITHUB_REF:'refs/heads/main'},{GITHUB_EVENT_NAME:'pull_request'},{GITHUB_SHA:'main'},{GITHUB_RUN_ID:'1;echo token'},{GITHUB_RUN_ATTEMPT:''}])assert.throws(()=>context({...env,...patch}));
});
test('credential must belong to fixed owner with package-only scopes',()=>{
 validateIdentity({login:p.owner},'write:packages, read:packages');
 for(const scopes of ['',null,'repo, write:packages','write:packages, delete:packages','read:packages','write:packages, workflow'])assert.throws(()=>validateIdentity({login:p.owner},scopes));
 assert.throws(()=>validateIdentity({login:'attacker'},'write:packages'));
});
test('public, foreign, linked, missing and different package metadata are rejected',()=>{
 assert.equal(privateUnlinked(pkg()).production_eligible,false);
 for(const patch of [{visibility:'public'},{repository:{full_name:p.repository}},{owner:{login:'other'}},{name:'wa-arroba-homolog-proof'},{package_type:'npm'}])assert.throws(()=>privateUnlinked({...pkg(),...patch}));
 assert.throws(()=>privateUnlinked(null));
 assert.ok(MARKER_DOCKERFILE.startsWith('FROM scratch\n'));assert.ok(!MARKER_DOCKERFILE.includes('org.opencontainers.image.source'));assert.ok(!MARKER_DOCKERFILE.includes('RUN '));
});
test('existing private unlinked package is idempotent and never pushes',async()=>{
 let calls=0;await provision({env,api:async path=>path==='/user'?{data:{login:p.owner},scopes:'write:packages'}:{data:pkg()},runner:async()=>{throw Error('must not run');},report:async r=>{calls++;assert.equal(r.created,false);}});assert.equal(calls,1);
});
test('missing package permits only marker then requires real private unlinked metadata',async()=>{
 for(const after of [{data:pkg()},{missing:true},{data:{...pkg(),visibility:'public'}},{data:{...pkg(),repository:{full_name:p.repository}}}]){
  let reads=0,pushes=0,reports=0;
  const run=()=>provision({env,api:async path=>path==='/user'?{data:{login:p.owner},scopes:'write:packages'}:++reads===1?{missing:true}:after,runner:async tag=>{pushes++;assert.equal(tag,'bootstrap-123-1');},report:async()=>{reports++;}});
  if(after.data?.visibility==='private'&&!after.data.repository)await run();else await assert.rejects(run());
  assert.equal(pushes,1);assert.equal(reports,after.data?.visibility==='private'&&!after.data.repository?1:0);
 }
});
test('public existing package and invalid credentials never reach the writer; uncertain push never retries',async()=>{
 for(const badToken of [false,true]){
  let pushes=0;await assert.rejects(provision({env,api:async path=>path==='/user'?{data:{login:p.owner},scopes:badToken?'repo, write:packages':'write:packages'}:{data:{...pkg(),visibility:'public'}},runner:async()=>{pushes++;},report:async()=>{}}));assert.equal(pushes,0);
 }
 let pushes=0;await assert.rejects(provision({env,api:async path=>path==='/user'?{data:{login:p.owner},scopes:'write:packages'}:{missing:true},runner:async()=>{pushes++;throw Error('uncertain');},report:async()=>{throw Error('must not report');}}));assert.equal(pushes,1);
});
test('API permits only exact GET routes, never forwards redirects/errors or unbounded content',async()=>{
 const seen=[],api=packageApi({token:'synthetic-secret',fetcher:async(url,opts)=>{seen.push({url,opts});return new Response(JSON.stringify({login:p.owner}),{headers:{'x-oauth-scopes':'write:packages'}});}});
 await api('/user');assert.equal(seen[0].opts.method,'GET');assert.equal(seen[0].opts.redirect,'error');
 for(const path of ['/users/other/packages/container/'+p.name,'/repos/'+p.repository,'https://attacker.test'])await assert.rejects(api(path));assert.equal(seen.length,1);
 const missing=packageApi({token:'synthetic',fetcher:async()=>new Response('',{status:404})});assert.equal((await missing('/users/'+p.owner+'/packages/container/'+p.name)).missing,true);await assert.rejects(missing('/user'));
 for(const fetcher of [async()=>{throw Error('synthetic-secret');},async()=>new Response('x'.repeat(131073)),async()=>new Response('secret',{status:403})])await assert.rejects(packageApi({token:'synthetic',fetcher})('/user'),e=>!e.message.includes('synthetic-secret'));
});
test('CLI keeps registry credentials outside Docker build context, scrubs child env and removes temporary credentials',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wa-package-test-')),audit=join(dir,'audit.jsonl'),summary=join(dir,'summary.md');
 try{
  const docker=`#!${process.execPath}\nimport fs from 'node:fs';import path from 'node:path';\nconst args=process.argv.slice(2);let input='';for await(const c of process.stdin)input+=c;\nif(process.env.PRIVATE_GHCR_PUBLISH_TOKEN||process.env.GITHUB_TOKEN)process.exit(21);\nconst config=process.env.DOCKER_CONFIG;let row={command:args[0],root:path.dirname(config)};\nif(args[0]==='login'){if(input!=='synthetic-private-token\\n')process.exit(22);fs.writeFileSync(path.join(config,'config.json'),'synthetic credential file');}\nif(args[0]==='build'){const context=args.at(-1);row.files=fs.readdirSync(context).sort();if(config.startsWith(context+'/'))process.exit(23);}\nfs.appendFileSync(${JSON.stringify(audit)},JSON.stringify(row)+'\\n');\n`;
  await writeFile(join(dir,'docker'),docker,{mode:0o700});
  const preload=join(dir,'preload.mjs');await writeFile(preload,`let reads=0;globalThis.fetch=async url=>{if(url.endsWith('/user'))return new Response(JSON.stringify({login:'arrobajunior'}),{headers:{'x-oauth-scopes':'write:packages'}});if(++reads===1)return new Response('',{status:404});return new Response(JSON.stringify(${JSON.stringify(pkg())}));};`);
  const script=fileURLToPath(new URL('./provision-private-package.mjs',import.meta.url));
  const result=await promisify(execFile)(process.execPath,['--import',preload,script],{env:{...env,PATH:dir,HOME:dir,GITHUB_STEP_SUMMARY:summary,PRIVATE_GHCR_PUBLISH_TOKEN:'synthetic-private-token',GITHUB_TOKEN:'synthetic-github-token'}});
  assert.ok(result.stdout.includes('PRIVATE_PACKAGE_CONFIRMED'));assert.ok(!result.stdout.includes('synthetic-private-token'));assert.equal(result.stderr,'');
  const rows=(await readFile(audit,'utf8')).trim().split('\n').map(JSON.parse);assert.deepEqual(rows.map(r=>r.command),['login','build','push']);assert.deepEqual(rows[1].files,['Dockerfile','marker.txt']);
  await assert.rejects(readdir(rows[0].root),{code:'ENOENT'});assert.ok(!(await readFile(summary,'utf8')).includes('synthetic-private-token'));
 }finally{await rm(dir,{recursive:true,force:true});}
});
