import {createHash} from 'node:crypto';
export const REPOSITORY='arrobajunior/WA-Arroba';
export const PROJECT='aaa52ca9-db93-4190-8841-62ce4971395c';
export const TARGETS=Object.freeze({homolog:Object.freeze({environment:'a85be781-cc85-4f7d-91f5-da9d00c7c417',service:'7648aac8-b2b6-4411-8e15-5bb79b894a2b'}),production:Object.freeze({environment:'256c6883-7180-42fc-882b-493fd89691a9',service:'8f52ce78-cb2b-4c56-89f5-2253f7c14e57'})});
export const EDITABLE=Object.freeze(['postgres/transport.mjs','postgres/webhook-delivery.mjs','media-input.mjs','image-convert.mjs']);
export const error=(code,status=409)=>Object.assign(Error(code),{code,status});
export const sha=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v);
export const jobId=v=>typeof v==='string'&&/^[a-f0-9]{24}$/.test(v);
export const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
export function validatePatch(value,sources){
 if(!value||typeof value!=='object'||Object.keys(value).sort().join()!=='files,summary'||typeof value.summary!=='string'||!value.summary.trim()||value.summary.length>1600||!Array.isArray(value.files)||!value.files.length||value.files.length>EDITABLE.length)throw error('PATCH_INVALID',400);
 const paths=new Set();let size=0;
 const files=value.files.map(f=>{
  if(!f||Object.keys(f).sort().join()!=='content,path'||!EDITABLE.includes(f.path)||paths.has(f.path)||typeof f.content!=='string'||!f.content.trim()||f.content.includes('\0')||f.content===sources[f.path])throw error('PATCH_INVALID',400);
  paths.add(f.path);size+=Buffer.byteLength(f.content);if(size>180000||Buffer.byteLength(f.content)>100000)throw error('PATCH_TOO_LARGE',400);
  if(!Object.hasOwn(sources,f.path)||typeof sources[f.path]!=='string')throw error('PATCH_BASE_MISSING',400);
  // Extra guard, not a JavaScript security boundary. Candidate code runs only in isolated CI/HOMOLOG.
  if(/(?:sk-(?:proj-)?[A-Za-z0-9_-]{24,}|github_pat_[A-Za-z0-9_]{24,}|ghp_[A-Za-z0-9]{24,})/.test(f.content))throw error('PATCH_SECRET_DETECTED',400);
  return {path:f.path,content:f.content};
 });return {summary:value.summary,files};
}
export function manifestBinding(input){
 const keys=['proposal_id','candidate_sha','base_sha','source_tree','ci_run_id','homolog_deployment_id','checked_at','expires_at','checks','synthetic'];
 if(!input||!jobId(input.proposal_id)||!['candidate_sha','base_sha','source_tree'].every(k=>sha(input[k]))||!Number.isSafeInteger(input.ci_run_id)||input.ci_run_id<1||!/^[-a-f0-9]{36}$/.test(input.homolog_deployment_id||'')||typeof input.synthetic!=='boolean'||!['unit','isolated_boot','whatsapp_send_ack','whatsapp_receive'].every(k=>typeof input.checks?.[k]==='boolean'))throw error('MANIFEST_INVALID',400);
 const checked=Date.parse(input.checked_at),expires=Date.parse(input.expires_at);if(!Number.isFinite(checked)||!Number.isFinite(expires)||expires<=checked||expires-checked>3600000)throw error('MANIFEST_INVALID',400);
 const manifest=Object.fromEntries(keys.map(k=>[k,k==='checks'?Object.fromEntries(['unit','isolated_boot','whatsapp_send_ack','whatsapp_receive'].map(c=>[c,input.checks[c]])):input[k]]));
 return {...manifest,artifact_kind:'git_commit',artifact_digest:'sha256:'+hash({repository:REPOSITORY,candidate_sha:input.candidate_sha,source_tree:input.source_tree}),manifest_hash:hash(manifest)};
}
export function validateApproval(manifest,approval,{now=Date.now,baseSha,homologSha}={}){
 const m=manifestBinding(manifest);if(manifest.manifest_hash!==m.manifest_hash||manifest.artifact_digest!==m.artifact_digest||manifest.artifact_kind!=='git_commit')throw error('MANIFEST_CHANGED');
 if(m.synthetic||!Object.values(m.checks).every(Boolean))throw error('TESTS_NOT_VERIFIED');
 if(Date.parse(m.checked_at)>now()+60000||Date.parse(m.expires_at)<=now())throw error('EVIDENCE_EXPIRED');
 if(baseSha!==m.base_sha||homologSha!==m.candidate_sha)throw error('DEPLOYMENT_CHANGED');
 if(!jobId(approval?.master_id)||approval.manifest_hash!==m.manifest_hash||Date.parse(approval.approved_at)>now()+60000||Date.parse(approval.approved_at)<Date.parse(m.checked_at)||!Number.isFinite(Date.parse(approval.approved_at)))throw error('MASTER_APPROVAL_REQUIRED',403);
 return m;
}
