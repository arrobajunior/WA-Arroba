import {readFile,writeFile} from 'node:fs/promises';import {pathToFileURL} from 'node:url';
import {packageApi,validateIdentity,privateUnlinked} from './provision-private-package.mjs';
export const RELEASE_IMAGE_POLICY=Object.freeze({repository:'arrobajunior/WA-Arroba',branch:'refs/heads/infra/imagem-promovivel',source:'7b445d31269223bca17db1a212185afe3b84136e',sourceTree:'fb9f299bdd3d814b4fa2dab5e6284a9b37ad833d',ciRun:47414906454,ciAttempt:1,ciBranch:'preparacao/imagem-promovivel',ciWorkflow:'.github/workflows/postgres-rehearsal.yml',ciBlob:'b3d0e55116bd7ab873c9d13eb63827ed078caeef',image:'ghcr.io/arrobajunior/wa-arroba-homolog-private',package:'wa-arroba-homolog-private',workflow:'.github/workflows/release-image.yml',predicate:'https://github.com/arrobajunior/WA-Arroba/attestations/release-image/v1'});
const fail=code=>Object.assign(Error(code),{code});
const sha=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v),digest=v=>typeof v==='string'&&/^sha256:[a-f0-9]{64}$/.test(v);
const canonical=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
export const REQUIRED_SOURCE_STEPS=['Existing and embedded tests','Build separate PostgreSQL image','Image refuses implicit activation','Build isolated HOMOLOG image','HOMOLOG image refuses missing isolated context','Test universal release entry and evidence composition','Build universal promotable image','Release image refuses missing context without database or WhatsApp','Start disposable PostgreSQL with verified TLS','Real TCP TLS privileges ownership concurrency and dump restore','Clean disposable container','Save bounded synthetic test evidence'];
export function sourceProof(run,jobs,blob){
 const p=RELEASE_IMAGE_POLICY;
 if(run?.id!==p.ciRun||run.run_attempt!==p.ciAttempt||run.head_sha!==p.source||run.head_branch!==p.ciBranch||run.path!==p.ciWorkflow||run.event!=='push'||run.repository?.full_name!==p.repository||run.head_repository?.full_name!==p.repository||run.status!=='completed'||run.conclusion!=='success'||blob?.sha!==p.ciBlob)throw fail('RELEASE_SOURCE_CI_NOT_VERIFIED');
 const j=jobs?.jobs?.[0];if(jobs?.total_count!==1||jobs.jobs.length!==1||j?.run_id!==p.ciRun||j.run_attempt!==p.ciAttempt||j.status!=='completed'||j.conclusion!=='success'||!Array.isArray(j.steps)||new Set(j.steps.map(s=>s.name)).size!==j.steps.length||j.steps.some(s=>s.status!=='completed'||s.conclusion!=='success')||REQUIRED_SOURCE_STEPS.some(n=>!j.steps.some(s=>s.name===n)))throw fail('RELEASE_SOURCE_JOBS_NOT_VERIFIED');
 return {source_sha:p.source,source_tree:p.sourceTree,source_ci_run_id:p.ciRun,source_ci_attempt:p.ciAttempt,source_ci_workflow_blob:p.ciBlob};
}
export function releasePredicate({imageDigest,builderRevision,buildRun,buildAttempt,now=Date.now}={}){
 if(!digest(imageDigest)||!sha(builderRevision)||!Number.isSafeInteger(buildRun)||buildRun<1||!Number.isSafeInteger(buildAttempt)||buildAttempt<1)throw fail('RELEASE_BUILD_IDENTITY_INVALID');
 const p=RELEASE_IMAGE_POLICY;return {schema:1,scope:'release_candidate',production_authorized:false,repository:p.repository,image:p.image,artifact_digest:imageDigest,source_sha:p.source,source_tree:p.sourceTree,source_ci_run_id:p.ciRun,source_ci_attempt:p.ciAttempt,source_ci_workflow_blob:p.ciBlob,builder_workflow:p.workflow,builder_revision:builderRevision,builder_run_id:buildRun,builder_attempt:buildAttempt,built_at:new Date(now()).toISOString()};
}
// This is policy AFTER gh attestation verify has authenticated the Sigstore
// bundle, certificate, issuer, exact workflow/revision and source ref. JSON alone
// is never a cryptographic proof and this function does not activate publication.
export function verifiedRelease(rows,predicate,identity,{now=Date.now}={}){
 const at=Date.parse(predicate?.built_at);if(!Number.isFinite(at)||at>now()+30000||now()-at>3600000)throw fail('RELEASE_ATTESTATION_EXPIRED');
 const expected=releasePredicate({...identity,now:()=>at});if(canonical(predicate)!==canonical(expected)||!Array.isArray(rows)||!rows.length||rows.length>30)throw fail('RELEASE_ATTESTATION_NOT_VERIFIED');
 const valid=rows.some(row=>{const s=row?.verificationResult?.statement;return s?.predicateType===RELEASE_IMAGE_POLICY.predicate&&s.subject?.length===1&&s.subject[0].name===RELEASE_IMAGE_POLICY.image&&s.subject[0].digest?.sha256===expected.artifact_digest.slice(7)&&canonical(s.predicate)===canonical(expected);});
 if(!valid)throw fail('RELEASE_ATTESTATION_NOT_VERIFIED');return {...expected,cryptographic_verification:'gh_attestation_verify',production_authorized:false};
}
export function releaseApi({token,fetcher=fetch}={}){
 const p=RELEASE_IMAGE_POLICY,paths=new Set(['/repos/'+p.repository+'/actions/runs/'+p.ciRun,'/repos/'+p.repository+'/actions/runs/'+p.ciRun+'/jobs?filter=latest&per_page=100','/repos/'+p.repository+'/contents/'+p.ciWorkflow+'?ref='+p.source,'/users/arrobajunior/packages/container/'+p.package]);
 return async path=>{if(!token||!paths.has(path))throw fail('RELEASE_API_SCOPE_INVALID');try{const r=await fetcher('https://api.github.com'+path,{method:'GET',redirect:'error',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2026-03-10'},signal:AbortSignal.timeout(15000)});if(!r.ok){await r.body?.cancel();throw Error();}let size=0,parts=[];for await(const c of r.body){size+=c.length;if(size>1048576)throw Error();parts.push(c);}return JSON.parse(Buffer.concat(parts).toString());}catch{throw fail('RELEASE_API_UNAVAILABLE');}};
}
async function main(){
 const p=RELEASE_IMAGE_POLICY,e=process.env,command=process.argv[2],directory=e.RUNNER_TEMP+'/release-image-evidence';
 if(e.GITHUB_REPOSITORY!==p.repository||e.GITHUB_REF!==p.branch||!sha(e.GITHUB_SHA)||e.GITHUB_EVENT_NAME!=='push')throw fail('RELEASE_BUILDER_CONTEXT_INVALID');
 const api=releaseApi({token:e.GH_TOKEN}),pkgPath='/users/arrobajunior/packages/container/'+p.package;
 if(command==='publish-token'){const api=packageApi({token:e.PRIVATE_GHCR_PUBLISH_TOKEN}),r=await api('/user');validateIdentity(r.data,r.scopes);return;}
 if(command==='preflight'){
  const [run,jobs,blob,pkg]=await Promise.all([api('/repos/'+p.repository+'/actions/runs/'+p.ciRun),api('/repos/'+p.repository+'/actions/runs/'+p.ciRun+'/jobs?filter=latest&per_page=100'),api('/repos/'+p.repository+'/contents/'+p.ciWorkflow+'?ref='+p.source),api(pkgPath)]);const source=sourceProof(run,jobs,blob);privateUnlinked(pkg);await writeFile(directory+'/source-proof.json',JSON.stringify(source,null,2)+'\n',{mode:0o600});
 }else if(command==='package-state'){const v=privateUnlinked(await api(pkgPath));await writeFile(directory+'/package.json',JSON.stringify(v,null,2)+'\n',{mode:0o600});
 }else if(command==='predicate'){
  const value=releasePredicate({imageDigest:e.IMAGE_DIGEST,builderRevision:e.GITHUB_SHA,buildRun:Number(e.GITHUB_RUN_ID),buildAttempt:Number(e.GITHUB_RUN_ATTEMPT)});await writeFile(directory+'/predicate.json',JSON.stringify(value,null,2)+'\n',{mode:0o600});
 }else if(command==='verify-result'){
  const predicate=JSON.parse(await readFile(directory+'/predicate.json','utf8')),rows=JSON.parse(await readFile(directory+'/cryptographic-verification.json','utf8'));
  const receipt=verifiedRelease(rows,predicate,{imageDigest:e.IMAGE_DIGEST,builderRevision:e.GITHUB_SHA,buildRun:Number(e.GITHUB_RUN_ID),buildAttempt:Number(e.GITHUB_RUN_ATTEMPT)});privateUnlinked(await api(pkgPath));
  await writeFile(directory+'/verified-image.json',JSON.stringify({...receipt,private_package:true,verification_job:'read_only'},null,2)+'\n',{mode:0o600});process.stdout.write('VERIFIED_RELEASE_IMAGE '+JSON.stringify({image:p.image,digest:receipt.artifact_digest,source_sha:p.source,production_authorized:false})+'\n');
 }else throw fail('RELEASE_COMMAND_INVALID');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{process.stderr.write((/^[A-Z_]{1,70}$/.test(e.code||'')?e.code:'RELEASE_IMAGE_CHECK_FAILED')+'\n');process.exitCode=1;});
