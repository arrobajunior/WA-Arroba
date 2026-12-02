import {PROJECT,TARGETS,sha,error} from './policy.mjs';
export const REPAIR_SERVICE='f8ab18bf-7f27-41f8-899e-0abaf73e428e';
export const ACCESS_CODES=Object.freeze(['GITHUB_AUTH_READ_OK','GITHUB_TOKEN_MISSING','GITHUB_AUTH_REJECTED','GITHUB_RESPONSE_INVALID','GITHUB_UNAVAILABLE','RAILWAY_HOMOLOG_READ_OK','RAILWAY_TOKEN_MISSING','RAILWAY_AUTH_REJECTED','RAILWAY_SCOPE_MISMATCH','RAILWAY_RESPONSE_INVALID','RAILWAY_HOMOLOG_NOT_STABLE','RAILWAY_UNAVAILABLE']);
export function repairRuntimeConfig(env){
 if(env.RAILWAY_PROJECT_ID!==PROJECT||env.RAILWAY_ENVIRONMENT_ID!==TARGETS.homolog.environment||env.RAILWAY_SERVICE_ID!==REPAIR_SERVICE)throw error('REPAIR_CONTEXT_REFUSED');
 // This bootstrap has no task executor, mutation client, planner, or production credential.
 // Enabling repair requires a later reviewed runtime with CI isolation and real WhatsApp evidence.
 if(env.AUTOMATION_ENABLED!=='false')throw error('REPAIR_EXECUTION_NOT_READY');
 if(env.RAILWAY_PRODUCTION_TOKEN||env.RAILWAY_PRODUCTION_URL||env.PUBLISHER_TOKEN)throw error('REPAIR_PRODUCTION_CREDENTIAL_REFUSED');
 const port=Number(env.PORT||3210);if(!Number.isSafeInteger(port)||port<1||port>65535)throw error('REPAIR_PORT_INVALID');
 const inspectionEnabled=env.REPAIR_INSPECTIONS_ENABLED==='true';if(env.REPAIR_INSPECTIONS_ENABLED!==undefined&&!['true','false'].includes(env.REPAIR_INSPECTIONS_ENABLED)||inspectionEnabled&&(!/^[a-f0-9]{64}$/.test(env.REPAIR_BRIDGE_SECRET||'')||!sha(env.RAILWAY_GIT_COMMIT_SHA)))throw error('REPAIR_INSPECTION_CONFIG_INVALID');
 return {inspectionEnabled,inspectionSecret:inspectionEnabled?env.REPAIR_BRIDGE_SECRET:undefined,port,githubToken:env.GITHUB_TOKEN||'',railwayToken:env.RAILWAY_HOMOLOG_TOKEN||'',revision:sha(env.RAILWAY_GIT_COMMIT_SHA)?env.RAILWAY_GIT_COMMIT_SHA:null};
}
async function responseJson(response,provider){
 if(!response.ok){await response.body?.cancel().catch(()=>{});throw error(provider+'_AUTH_REJECTED');}
 let size=0;const parts=[];for await(const part of response.body){size+=part.length;if(size>65536)throw error(provider+'_RESPONSE_INVALID');parts.push(part);}
 try{return JSON.parse(Buffer.concat(parts).toString('utf8'));}catch{throw error(provider+'_RESPONSE_INVALID');}
}
const safeCode=(e,provider)=>ACCESS_CODES.includes(e?.code)&&e.code.startsWith(provider+'_')?e.code:provider+'_UNAVAILABLE';
export function createAccessChecker({githubToken,railwayToken,fetcher=fetch}={}){
 async function github(){
  if(!githubToken)return {ok:false,code:'GITHUB_TOKEN_MISSING'};
  const headers={Authorization:'Bearer '+githubToken,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2026-03-10','User-Agent':'WA-Arroba-repair-access-check'};
  const read=async path=>responseJson(await fetcher('https://api.github.com/'+path,{method:'GET',headers,redirect:'error',signal:AbortSignal.timeout(12000)}),'GITHUB');
  try{
   // /user rejects invalid credentials even when the repository is public. Discard identity data.
   const user=await read('user');if(!Number.isSafeInteger(user.id)||user.id<1)throw error('GITHUB_RESPONSE_INVALID');
   const ref=await read('repos/arrobajunior/WA-Arroba/git/ref/heads/homolog/central-ia');
   if(ref.ref!=='refs/heads/homolog/central-ia'||ref.object?.type!=='commit'||!sha(ref.object.sha))throw error('GITHUB_RESPONSE_INVALID');
   return {ok:true,code:'GITHUB_AUTH_READ_OK',revision:ref.object.sha};
  }catch(e){return {ok:false,code:safeCode(e,'GITHUB')};}
 }
 async function railway(){
  if(!railwayToken)return {ok:false,code:'RAILWAY_TOKEN_MISSING'};
  const read=async(query,variables)=>{
   const out=await responseJson(await fetcher('https://backboard.railway.com/graphql/v2',{method:'POST',headers:{'Project-Access-Token':railwayToken,'Content-Type':'application/json'},redirect:'error',signal:AbortSignal.timeout(12000),body:JSON.stringify({query,variables})}),'RAILWAY');
   if(out.errors?.length||!out.data)throw error('RAILWAY_AUTH_REJECTED');return out.data;
  };
  try{
   const scope=(await read('query RepairCredentialScope { projectToken { projectId environmentId } }',{})).projectToken;
   if(scope?.projectId!==PROJECT||scope?.environmentId!==TARGETS.homolog.environment)throw error('RAILWAY_SCOPE_MISMATCH');
   const data=await read('query RepairHomologRead($input:DeploymentListInput!) { deployments(input:$input,first:1) { edges { node { id status meta } } } }',{input:{projectId:PROJECT,environmentId:TARGETS.homolog.environment,serviceId:TARGETS.homolog.service}});
   const edges=data.deployments?.edges;if(!Array.isArray(edges)||edges.length!==1)throw error('RAILWAY_RESPONSE_INVALID');
   const node=edges[0].node;let meta=node?.meta;if(typeof meta==='string'){try{meta=JSON.parse(meta);}catch{throw error('RAILWAY_RESPONSE_INVALID');}}
   if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(node?.id||'')||!sha(meta?.commitHash))throw error('RAILWAY_RESPONSE_INVALID');
   if(node.status!=='SUCCESS')throw error('RAILWAY_HOMOLOG_NOT_STABLE');
   return {ok:true,code:'RAILWAY_HOMOLOG_READ_OK',revision:meta.commitHash,deployment_id:node.id};
  }catch(e){return {ok:false,code:safeCode(e,'RAILWAY')};}
 }
 let active;
 return {check(){if(active)return active;active=Promise.all([github(),railway()]).then(([github,railway])=>({ok:github.ok&&railway.ok,github,railway})).finally(()=>{active=null;});return active;}};
}
