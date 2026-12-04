import {readFile,writeFile} from 'node:fs/promises';import {pathToFileURL} from 'node:url';
import {IMAGE_POLICY as p,imageApi,packageIsPrivate,bootstrapPredicate,checkVerifiedStatements} from './homolog-image-policy.mjs';
export const FIXED_IMAGE=Object.freeze({digest:'sha256:3323f50df19d0ca6ac2ed6f6559faa2b979831c746481c40d64d73fe93f35b2b',builderSha:'b6fb95764f594ca75199d484bb6bb5b596f59917',builderRun:47343715419,builderAttempt:1});
const fail=code=>Object.assign(Error(code),{code});
const canonical=v=>JSON.stringify(v,(_,a)=>a&&typeof a==='object'&&!Array.isArray(a)?Object.fromEntries(Object.keys(a).sort().map(k=>[k,a[k]])):a);
export function fixedPredicate(value,{now=Date.now}={}){
 const at=Date.parse(value?.built_at);if(!Number.isFinite(at)||at>now()+30000||now()-at>3600000)throw fail('IMAGE_PREDICATE_EXPIRED');
 const expected=bootstrapPredicate({imageDigest:FIXED_IMAGE.digest,workflowSha:FIXED_IMAGE.builderSha,buildRun:FIXED_IMAGE.builderRun,buildAttempt:FIXED_IMAGE.builderAttempt,now:()=>at});
 if(canonical(value)!==canonical(expected))throw fail('IMAGE_FIXED_PREDICATE_CHANGED');return expected;
}
export function packageMetadata(value){return {name:typeof value?.name==='string'?value.name.slice(0,120):null,type:value?.package_type??null,visibility:value?.visibility??null,owner:value?.owner?.login??null,repository:value?.repository?.full_name??null};}
async function main(){
 if(process.env.GITHUB_REPOSITORY!==p.repository||process.env.GITHUB_REF!==p.branch)throw fail('IMAGE_VERIFY_CONTEXT_INVALID');
 const dir=process.env.RUNNER_TEMP+'/independent-image-evidence',api=imageApi({token:process.env.GH_TOKEN});
 const pkg=await api('/users/arrobajunior/packages/container/'+p.package);const metadata=packageMetadata(pkg);
 process.stdout.write('PACKAGE_METADATA '+JSON.stringify(metadata)+'\n');
 await writeFile(dir+'/package-metadata.json',JSON.stringify(metadata,null,2)+'\n',{flag:'wx',mode:0o600});
 packageIsPrivate(pkg);
 const expected=fixedPredicate(JSON.parse(await readFile(dir+'/predicate.json','utf8')));
 const rows=JSON.parse(await readFile(dir+'/cryptographic-verification.json','utf8'));
 const receipt=checkVerifiedStatements(rows,expected);
 await writeFile(dir+'/independent-verification.json',JSON.stringify({...receipt,private_package:true,verifier_run_id:Number(process.env.GITHUB_RUN_ID),verifier_revision:process.env.GITHUB_SHA,verification_permissions:'read_only'},null,2)+'\n',{flag:'wx',mode:0o600});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{process.stderr.write((/^[A-Z_]{1,70}$/.test(e.code||'')?e.code:'IMAGE_INDEPENDENT_CHECK_FAILED')+'\n');process.exitCode=1;});
