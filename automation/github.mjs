import {REPOSITORY,EDITABLE,sha,jobId,validatePatch,hash,error} from './policy.mjs';
import {createGithubCiObserver} from '../postgres/github-ci.mjs';
export function createAutomationGithub({token,fetcher=fetch}={}){
 async function api(path,{method='GET',body,optional=false}={}){
  try{
   const r=await fetcher('https://api.github.com/repos/'+REPOSITORY+'/'+path,{method,redirect:'error',headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2026-03-10','User-Agent':'WA-Arroba-isolated-controller',...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},signal:AbortSignal.timeout(15000),...(body?{body:JSON.stringify(body)}:{})});
   if(optional&&r.status===404){await r.body?.cancel().catch(()=>{});return null;}
   if(!r.ok){await r.body?.cancel().catch(()=>{});throw error(r.status===401||r.status===403?'GITHUB_ACCESS_REQUIRED':'GITHUB_REJECTED');}
   let size=0,parts=[];for await(const p of r.body){size+=p.length;if(size>1048576)throw error('GITHUB_RESPONSE_TOO_LARGE');parts.push(p);}return JSON.parse(Buffer.concat(parts).toString());
  }catch(e){if(/^GITHUB_[A-Z_]+$/.test(e?.code||''))throw e;throw error(method==='GET'?'GITHUB_UNAVAILABLE':'GITHUB_WRITE_UNCERTAIN');}
 }
 async function commit(revision){if(!sha(revision))throw error('REVISION_INVALID',400);const c=await api('git/commits/'+revision);if(c.sha!==revision||!sha(c.tree?.sha))throw error('GITHUB_REVISION_MISMATCH');return c;}
 async function sources(revision){
  if(!sha(revision))throw error('REVISION_INVALID',400);const files={};
  for(const path of EDITABLE){const f=await api('contents/'+path+'?ref='+revision);if(f.type!=='file'||f.encoding!=='base64'||f.size>100000||typeof f.content!=='string')throw error('GITHUB_SOURCE_INVALID');files[path]=Buffer.from(f.content,'base64').toString('utf8');}
  return files;
 }
 async function candidate({id,baseSha,patch,sourceFiles}){
  if(!token)throw error('GITHUB_ACCESS_REQUIRED');if(!jobId(id)||!sha(baseSha))throw error('CANDIDATE_INVALID',400);const safe=validatePatch(patch,sourceFiles),base=await commit(baseSha);
  const branch='automation/candidate/'+id;if(await api('git/ref/heads/'+branch,{optional:true}))throw error('CANDIDATE_ALREADY_EXISTS');
  const tree=await api('git/trees',{method:'POST',body:{base_tree:base.tree.sha,tree:safe.files.map(f=>({path:f.path,mode:'100644',type:'blob',content:f.content}))}});if(!sha(tree.sha))throw error('GITHUB_RESPONSE_INVALID');
  const created=await api('git/commits',{method:'POST',body:{message:'HOMOLOG: proposta automática '+id,tree:tree.sha,parents:[baseSha]}});if(!sha(created.sha))throw error('GITHUB_RESPONSE_INVALID');
  await api('git/refs',{method:'POST',body:{ref:'refs/heads/'+branch,sha:created.sha}});
  return {candidate_sha:created.sha,source_tree:tree.sha,branch,patch_hash:hash(safe.files),summary:safe.summary};
 }
 async function verifyCandidate({id,baseSha,candidateSha}){
  if(!jobId(id)||!sha(baseSha)||!sha(candidateSha))throw error('CANDIDATE_INVALID',400);
  const c=await commit(candidateSha);if(c.parents?.length!==1||c.parents[0].sha!==baseSha)throw error('CANDIDATE_BASE_CHANGED');
  const ref=await api('git/ref/heads/automation/candidate/'+id);if(ref.object?.sha!==candidateSha)throw error('CANDIDATE_BRANCH_CHANGED');
  const diff=await api('compare/'+baseSha+'...'+candidateSha);if(diff.status!=='ahead'||diff.total_commits!==1||!Array.isArray(diff.files)||!diff.files.length||diff.files.length>EDITABLE.length||diff.files.some(f=>!EDITABLE.includes(f.filename)||f.status!=='modified'||f.previous_filename))throw error('CANDIDATE_SCOPE_CHANGED');
  const tree=await api('git/trees/'+c.tree.sha+'?recursive=1');if(tree.truncated||!Array.isArray(tree.tree)||diff.files.some(f=>!tree.tree.some(e=>e.path===f.filename&&e.mode==='100644'&&e.type==='blob')))throw error('CANDIDATE_TREE_INVALID');
  return {candidate_sha:candidateSha,source_tree:c.tree.sha,files:diff.files.map(f=>f.filename)};
 }
 return {configured:Boolean(token),sources,candidate,verifyCandidate,commit,ci:({id,candidateSha})=>createGithubCiObserver({sourceSha:candidateSha,candidateId:id,fetcher}).read()};
}
