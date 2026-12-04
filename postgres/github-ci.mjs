// Read-only public GitHub metadata. No token, logs, artifacts or arbitrary URL is accepted.
const repo='arrobajunior/WA-Arroba',workflow='.github/workflows/postgres-rehearsal.yml';
const required=['Existing and embedded tests','Build separate PostgreSQL image','Image refuses implicit activation','Real TCP TLS privileges ownership concurrency and dump restore','Build isolated HOMOLOG image','HOMOLOG image refuses missing isolated context'];
const states=['queued','in_progress','completed','waiting','pending','requested'];
const conclusions=['success','failure','cancelled','skipped','timed_out','action_required','neutral','stale'];
const number=v=>Number.isSafeInteger(v)&&v>0;
export function createGithubCiObserver({sourceSha,sourceBranch='homolog/central-ia',candidateId=null,fetcher=fetch,now=Date.now,cacheMs=120000}={}){
 const validCandidate=candidateId===null||typeof candidateId==='string'&&/^[a-f0-9]{24}$/.test(candidateId);
 const branch=candidateId===null?sourceBranch:'automation/candidate/'+candidateId;
 const configured=validCandidate&&['homolog/central-ia','preparacao/coletor-recibos','preparacao/imagem-promovivel'].includes(sourceBranch)&&/^[a-f0-9]{40}$/.test(sourceSha||'');let cached,expires=0,active;
 async function get(path){
  const r=await fetcher('https://api.github.com/repos/'+repo+'/'+path,{method:'GET',redirect:'error',headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2026-03-10','User-Agent':'WA-Arroba-HOMOLOG-CI'},signal:AbortSignal.timeout(8000)});
  if(!r.ok){await r.body?.cancel().catch(()=>{});throw Error('CI_UNAVAILABLE');}
  let size=0,parts=[];for await(const part of r.body){size+=part.length;if(size>262144)throw Error('CI_UNAVAILABLE');parts.push(part);}return JSON.parse(Buffer.concat(parts).toString('utf8'));
 }
 async function inspect(){
  const base={candidate_sha:sourceSha,observed_at:new Date(now()).toISOString(),mode:'ci_observation_only',ci_passed:false};
  try{
   const runs=await get('actions/workflows/postgres-rehearsal.yml/runs?'+new URLSearchParams({event:'push',head_sha:sourceSha,branch,per_page:'5',exclude_pull_requests:'true'}));
   if(!Array.isArray(runs.workflow_runs)||runs.workflow_runs.length>5)throw Error('CI_UNAVAILABLE');
   const matches=runs.workflow_runs.filter(r=>number(r.id)&&r.head_sha===sourceSha&&r.head_branch===branch&&r.event==='push'&&r.path===workflow&&r.repository?.full_name===repo&&r.head_repository?.full_name===repo&&number(r.run_attempt));
   matches.sort((a,b)=>b.id-a.id);const run=matches[0];if(!run)return {...base,status:'not_found',checks:[]};
   if(!states.includes(run.status)||run.conclusion!==null&&!conclusions.includes(run.conclusion))throw Error('CI_UNAVAILABLE');
   const jobs=await get('actions/runs/'+run.id+'/attempts/'+run.run_attempt+'/jobs?per_page=20');
   if(!Array.isArray(jobs.jobs)||!Number.isSafeInteger(jobs.total_count)||jobs.total_count>20||jobs.jobs.length!==jobs.total_count)throw Error('CI_UNAVAILABLE');
   const candidates=jobs.jobs.filter(j=>j.name==='synthetic-rehearsal'&&j.run_id===run.id&&j.head_sha===sourceSha);if(candidates.length>1)throw Error('CI_UNAVAILABLE');const job=candidates[0];
   if(job&&!Array.isArray(job.steps))throw Error('CI_UNAVAILABLE');
   const checks=required.map(name=>{const steps=(job?.steps||[]).filter(s=>s.name===name);const step=steps.length===1?steps[0]:null;return {name,state:step?.status==='completed'?(step.conclusion==='success'?'passed':step.conclusion==='skipped'?'skipped':'failed'):run.status==='completed'?'missing':'pending'};});
   const passed=run.status==='completed'&&run.conclusion==='success'&&job?.status==='completed'&&job?.conclusion==='success'&&checks.every(c=>c.state==='passed');
   return {...base,status:run.status,conclusion:run.conclusion,run_id:run.id,attempt:run.run_attempt,url:'https://github.com/'+repo+'/actions/runs/'+run.id,checks,ci_passed:passed};
  }catch{return {...base,status:'unavailable',checks:[]};}
 }
 async function read(){
  if(!configured)return {status:'not_configured',ci_passed:false,checks:[],mode:'ci_observation_only'};
  if(cached&&now()<expires)return structuredClone(cached);if(active)return active.then(structuredClone);
  active=inspect();try{cached=await active;expires=now()+cacheMs;return structuredClone(cached);}finally{active=null;}
 }
 return {configured,sourceSha:configured?sourceSha:null,read};
}
