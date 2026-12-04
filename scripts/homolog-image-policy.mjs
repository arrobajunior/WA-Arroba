import {writeFile,readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
export const IMAGE_POLICY=Object.freeze({repository:'arrobajunior/WA-Arroba',branch:'refs/heads/infra/imagem-homolog',source:'5be21940f6eb833dfd02e6f4d7ad4633b607f9e0',ciRun:47169114945,ciAttempt:1,ciWorkflow:'.github/workflows/postgres-rehearsal.yml',ciBlob:'5eee61befd8b80fb8ec6ccdfe0b1d216dde10ca7',workflow:'.github/workflows/homolog-image.yml',image:'ghcr.io/arrobajunior/wa-arroba-homolog-private',package:'wa-arroba-homolog-private',predicate:'https://github.com/arrobajunior/WA-Arroba/attestations/homolog-bootstrap/v1'});
const fail=code=>Object.assign(Error(code),{code});
const sha=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v),digest=v=>typeof v==='string'&&/^sha256:[a-f0-9]{64}$/.test(v);
export function validateSourceCi(run,jobs,blob){
 const p=IMAGE_POLICY;
 if(run?.id!==p.ciRun||run.run_attempt!==p.ciAttempt||run.event!=='push'||run.head_branch!=='homolog/central-ia'||run.head_sha!==p.source||run.status!=='completed'||run.conclusion!=='success'||run.path!==p.ciWorkflow||run.repository?.full_name!==p.repository||run.head_repository?.full_name!==p.repository||blob?.sha!==p.ciBlob)throw fail('IMAGE_SOURCE_CI_NOT_VERIFIED');
 const job=jobs?.jobs?.[0];
 const required=['Existing and embedded tests','Build separate PostgreSQL image','Image refuses implicit activation','Build isolated HOMOLOG image','HOMOLOG image refuses missing isolated context','Start disposable PostgreSQL with verified TLS','Real TCP TLS privileges ownership concurrency and dump restore','Clean disposable container','Save bounded synthetic test evidence'];
 if(jobs.total_count!==1||jobs.jobs.length!==1||job?.run_id!==p.ciRun||job.run_attempt!==p.ciAttempt||job.status!=='completed'||job.conclusion!=='success'||!Array.isArray(job.steps)||job.steps.length<required.length||job.steps.some(s=>s.status!=='completed'||s.conclusion!=='success')||new Set(job.steps.map(s=>s.name)).size!==job.steps.length||required.some(n=>!job.steps.some(s=>s.name===n)))throw fail('IMAGE_SOURCE_JOBS_NOT_VERIFIED');
 return {source_sha:p.source,source_ci_run_id:p.ciRun,source_ci_attempt:p.ciAttempt,source_ci_workflow_blob:p.ciBlob};
}
export function bootstrapPredicate({imageDigest,workflowSha,buildRun,buildAttempt,now=Date.now}={}){
 if(!digest(imageDigest)||!sha(workflowSha)||!Number.isSafeInteger(buildRun)||buildRun<1||!Number.isSafeInteger(buildAttempt)||buildAttempt<1)throw fail('IMAGE_BUILD_CONTEXT_INVALID');
 return {schema:1,scope:'homolog_bootstrap',production_eligible:false,repository:IMAGE_POLICY.repository,image:IMAGE_POLICY.image,artifact_digest:imageDigest,image_source_sha:IMAGE_POLICY.source,source_ci_run_id:IMAGE_POLICY.ciRun,source_ci_attempt:IMAGE_POLICY.ciAttempt,source_ci_workflow_blob:IMAGE_POLICY.ciBlob,builder_workflow:IMAGE_POLICY.workflow,builder_revision:workflowSha,builder_run_id:buildRun,builder_attempt:buildAttempt,built_at:new Date(now()).toISOString()};
}
// Additional policy AFTER gh attestation verify authenticates the bundle and
// certificate. Parsing this JSON alone is never signature verification.
export function checkVerifiedStatements(rows,expected){
 if(!Array.isArray(rows)||!rows.length||rows.length>30)throw fail('IMAGE_ATTESTATION_NOT_VERIFIED');
 const canonical=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const good=rows.filter(row=>{const s=row?.verificationResult?.statement;return s?.predicateType===IMAGE_POLICY.predicate&&s.subject?.length===1&&s.subject[0].name===IMAGE_POLICY.image&&s.subject[0].digest?.sha256===expected.artifact_digest.slice(7)&&canonical(s.predicate)===canonical(expected);});
 if(!good.length)throw fail('IMAGE_ATTESTATION_NOT_VERIFIED');
 return {scope:'homolog_bootstrap',production_eligible:false,image:IMAGE_POLICY.image,artifact_digest:expected.artifact_digest,image_source_sha:expected.image_source_sha,builder_revision:expected.builder_revision,builder_run_id:expected.builder_run_id,cryptographic_verification:'gh_attestation_verify'};
}
export function packageIsPrivate(value){if(value?.name!==IMAGE_POLICY.package||value.package_type!=='container'||value.visibility!=='private'||value.owner?.login!=='arrobajunior'||value.repository!=null)throw fail('IMAGE_PACKAGE_MUST_BE_PRIVATE');return true;}
export function imageApi({token,fetcher=fetch}={}){
 return async function get(path,{optional=false}={}){
  const p=IMAGE_POLICY,allowed=new Set(['/repos/'+p.repository+'/actions/runs/'+p.ciRun,'/repos/'+p.repository+'/actions/runs/'+p.ciRun+'/jobs?filter=latest&per_page=100','/repos/'+p.repository+'/contents/'+p.ciWorkflow+'?ref='+p.source,'/users/arrobajunior/packages/container/'+p.package]);
  if(!token||!allowed.has(path))throw fail('IMAGE_API_SCOPE_INVALID');
  try{const r=await fetcher('https://api.github.com'+path,{method:'GET',redirect:'error',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2026-03-10'},signal:AbortSignal.timeout(15000)});
   if(optional&&r.status===404){await r.body?.cancel();return null;}if(!r.ok){await r.body?.cancel();throw fail('IMAGE_API_REJECTED');}
   const parts=[];let bytes=0;for await(const c of r.body){bytes+=c.length;if(bytes>1048576)throw fail('IMAGE_API_LIMIT');parts.push(c);}return JSON.parse(Buffer.concat(parts).toString());
  }catch(e){throw fail(['IMAGE_API_REJECTED','IMAGE_API_LIMIT'].includes(e.code)?e.code:'IMAGE_API_UNAVAILABLE');}
 };
}
async function main(){
 const p=IMAGE_POLICY,command=process.argv[2],directory=process.env.RUNNER_TEMP+'/homolog-image-evidence';
 if(process.env.GITHUB_REPOSITORY!==p.repository||process.env.GITHUB_REF!==p.branch||!sha(process.env.GITHUB_SHA))throw fail('IMAGE_WORKFLOW_CONTEXT_INVALID');
 const api=imageApi({token:process.env.GH_TOKEN});
 if(command==='publish-token'){
  const {packageApi,validateIdentity}=await import('./provision-private-package.mjs');
  const publisher=packageApi({token:process.env.PRIVATE_GHCR_PUBLISH_TOKEN});
  const identity=await publisher('/user');validateIdentity(identity.data,identity.scopes);
  await writeFile(directory+'/publisher-policy.json',JSON.stringify({owner:'arrobajunior',credential:'classic_packages_only',repository_scopes:false,delete_scope:false},null,2)+'\n',{flag:'wx',mode:0o600});
 }else if(command==='package-state'){
  const pkg=await api('/users/arrobajunior/packages/container/'+p.package);packageIsPrivate(pkg);
  await writeFile(directory+'/package-after-push.json',JSON.stringify({name:pkg.name,visibility:pkg.visibility,owner:pkg.owner.login,repository:null},null,2)+'\n',{flag:'wx',mode:0o600});
 }else if(command==='preflight'){
  const [run,jobs,blob,pkg]=await Promise.all([api('/repos/'+p.repository+'/actions/runs/'+p.ciRun),api('/repos/'+p.repository+'/actions/runs/'+p.ciRun+'/jobs?filter=latest&per_page=100'),api('/repos/'+p.repository+'/contents/'+p.ciWorkflow+'?ref='+p.source),api('/users/arrobajunior/packages/container/'+p.package,{optional:true})]);
  const proof=validateSourceCi(run,jobs,blob);packageIsPrivate(pkg);await writeFile(directory+'/source-ci.json',JSON.stringify(proof,null,2)+'\n',{flag:'wx',mode:0o600});
 }else if(command==='predicate'){
  const v=bootstrapPredicate({imageDigest:process.env.IMAGE_DIGEST,workflowSha:process.env.GITHUB_SHA,buildRun:Number(process.env.GITHUB_RUN_ID),buildAttempt:Number(process.env.GITHUB_RUN_ATTEMPT)});await writeFile(directory+'/predicate.json',JSON.stringify(v,null,2)+'\n',{flag:'wx',mode:0o600});
 }else if(command==='verify-result'){
  const expected=JSON.parse(await readFile(directory+'/predicate.json','utf8')),rows=JSON.parse(await readFile(directory+'/cryptographic-verification.json','utf8'));const proof=checkVerifiedStatements(rows,expected);packageIsPrivate(await api('/users/arrobajunior/packages/container/'+p.package));await writeFile(directory+'/verified-image.json',JSON.stringify(proof,null,2)+'\n',{flag:'wx',mode:0o600});
 }else throw fail('IMAGE_COMMAND_INVALID');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{process.stderr.write((/^[A-Z_]{1,70}$/.test(e.code||'')?e.code:'IMAGE_CHECK_FAILED')+'\n');process.exitCode=1;});
