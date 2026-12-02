// Read-only metadata from a fixed public repository, outside candidate execution.
// A green synthetic CI is a prerequisite; it is never proof of WhatsApp delivery.
const repo='arrobajunior/WA-Arroba',workflow='.github/workflows/candidate-sandbox.yml';
export const SANDBOX_WORKFLOW_BLOB='a8d0b40f2ed5bbb5d08eb33bbecbe81ef1ccc254';
export const SANDBOX_REQUIRED_STEPS=['Verify candidate branch and immutable harness scope','Check host output and time bounds','Build test image without running application code','Enforce container restrictions and run tests','Save synthetic sandbox evidence'];
const positive=v=>Number.isSafeInteger(v)&&v>0;
export function createCandidateCiObserver({candidateSha,id,fetcher=fetch,now=Date.now}={}){
 const configured=/^[a-f0-9]{40}$/.test(candidateSha||'')&&/^[a-f0-9]{24}$/.test(id||'');const branch='automation/candidate/'+id;
 async function get(path){
  const r=await fetcher('https://api.github.com/repos/'+repo+'/'+path,{method:'GET',redirect:'error',headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2026-03-10','User-Agent':'WA-Arroba-independent-candidate-CI'},signal:AbortSignal.timeout(8000)});
  if(!r.ok){await r.body?.cancel().catch(()=>{});throw Error('CI_UNAVAILABLE');}
  let bytes=0;const parts=[];for await(const part of r.body){bytes+=part.length;if(bytes>524288)throw Error('CI_UNAVAILABLE');parts.push(part);}return JSON.parse(Buffer.concat(parts).toString('utf8'));
 }
 async function read(){
  const base={mode:'candidate_sandbox_observation_only',candidate_sha:configured?candidateSha:null,observed_at:new Date(now()).toISOString(),ci_passed:false,checks:[]};
  if(!configured)return {...base,status:'not_configured'};
  try{
   // Bind to the reviewed immutable workflow, not just job/step names supplied by a branch.
   const harness=await get('contents/'+workflow+'?ref='+candidateSha);
   if(harness.type!=='file'||harness.sha!==SANDBOX_WORKFLOW_BLOB)return {...base,status:'harness_mismatch'};
   const data=await get('actions/workflows/candidate-sandbox.yml/runs?'+new URLSearchParams({event:'push',branch,per_page:'10',exclude_pull_requests:'true'}));
   if(!Array.isArray(data.workflow_runs)||data.workflow_runs.length>10)throw Error('CI_UNAVAILABLE');
   const run=data.workflow_runs.filter(r=>positive(r.id)&&positive(r.run_attempt)&&r.head_sha===candidateSha&&r.head_branch===branch&&r.event==='push'&&r.path===workflow&&r.repository?.full_name===repo&&r.head_repository?.full_name===repo).sort((a,b)=>b.id-a.id)[0];
   if(!run)return {...base,status:'not_found'};
   if(!['queued','in_progress','completed','waiting','pending','requested'].includes(run.status)||run.conclusion!==null&&!['success','failure','cancelled','skipped','timed_out','action_required','neutral','stale'].includes(run.conclusion))throw Error('CI_UNAVAILABLE');
   const jobs=await get('actions/runs/'+run.id+'/attempts/'+run.run_attempt+'/jobs?per_page=20');
   if(!Array.isArray(jobs.jobs)||!Number.isSafeInteger(jobs.total_count)||jobs.total_count>20||jobs.jobs.length!==jobs.total_count)throw Error('CI_UNAVAILABLE');
   const matching=jobs.jobs.filter(j=>j.name==='isolated-candidate'&&j.run_id===run.id&&j.head_sha===candidateSha);if(matching.length>1)throw Error('CI_UNAVAILABLE');const job=matching[0];
   if(job&&!Array.isArray(job.steps))throw Error('CI_UNAVAILABLE');
   const checks=SANDBOX_REQUIRED_STEPS.map(name=>{const matches=(job?.steps||[]).filter(s=>s.name===name);const s=matches.length===1?matches[0]:null;return {name,state:s?.status==='completed'?(s.conclusion==='success'?'passed':s.conclusion==='skipped'?'skipped':'failed'):run.status==='completed'?'missing':'pending'};});
   return {...base,status:run.status,conclusion:run.conclusion,run_id:run.id,attempt:run.run_attempt,url:'https://github.com/'+repo+'/actions/runs/'+run.id,checks,ci_passed:run.status==='completed'&&run.conclusion==='success'&&job?.status==='completed'&&job?.conclusion==='success'&&checks.every(c=>c.state==='passed')};
  }catch{return {...base,status:'unavailable'};}
 }
 return {configured,read};
}
