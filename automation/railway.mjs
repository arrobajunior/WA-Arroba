import {PROJECT,TARGETS,sha,error} from './policy.mjs';
// Each instance is permanently bound to one service/environment and a project-scoped credential.
export function createAutomationRailway({target,token,fetcher=fetch}={}){
 if(!Object.hasOwn(TARGETS,target))throw error('RAILWAY_TARGET_INVALID',400);const scope=TARGETS[target];
 async function query(document,variables,mutation=false){
  if(!token)throw error('RAILWAY_ACCESS_REQUIRED');
  try{
   const r=await fetcher('https://backboard.railway.com/graphql/v2',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json','Project-Access-Token':token},body:JSON.stringify({query:document,variables}),signal:AbortSignal.timeout(20000)});
   if(!r.ok){await r.body?.cancel().catch(()=>{});throw error('RAILWAY_REJECTED');}
   let size=0,parts=[];for await(const c of r.body){size+=c.length;if(size>131072)throw error('RAILWAY_RESPONSE_INVALID');parts.push(c);}const out=JSON.parse(Buffer.concat(parts).toString());if(out.errors?.length||!out.data)throw error('RAILWAY_REJECTED');return out.data;
  }catch(e){if(/^RAILWAY_[A-Z_]+$/.test(e?.code||''))throw e;throw error(mutation?'RAILWAY_DEPLOY_UNCERTAIN':'RAILWAY_UNAVAILABLE');}
 }
 async function deployments(){
  const data=await query('query ControllerDeployments($input: DeploymentListInput!) { deployments(input:$input, first:20) { edges { node { id status meta } } } }',{input:{projectId:PROJECT,serviceId:scope.service,environmentId:scope.environment}});
  const rows=data.deployments?.edges;if(!Array.isArray(rows)||rows.length>20)throw error('RAILWAY_RESPONSE_INVALID');
  return rows.map(e=>{let meta=e.node?.meta;try{if(typeof meta==='string')meta=JSON.parse(meta);}catch{meta=null;}return {id:e.node?.id,status:e.node?.status,sha:sha(meta?.commitHash)?meta.commitHash:null};});
 }
 async function current(){const rows=await deployments();if(!rows[0]?.id||rows[0].status!=='SUCCESS'||!rows[0].sha)throw error('RAILWAY_NOT_STABLE');return rows[0];}
 async function deploy(revision,{expectedCurrent}={}){
  if(!sha(revision)||!sha(expectedCurrent))throw error('REVISION_INVALID',400);const live=await current();if(live.sha!==expectedCurrent)throw error('RAILWAY_BASE_CHANGED');
  const data=await query('mutation ControllerDeploy($serviceId:String!,$environmentId:String!,$commitSha:String!) { serviceInstanceDeployV2(serviceId:$serviceId,environmentId:$environmentId,commitSha:$commitSha) }',{serviceId:scope.service,environmentId:scope.environment,commitSha:revision},true);
  const id=data.serviceInstanceDeployV2;if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))throw error('RAILWAY_DEPLOY_UNCERTAIN');return {id,sha:revision};
 }
 async function status(id){if(!/^[a-f0-9-]{36}$/.test(id||''))throw error('DEPLOYMENT_INVALID',400);const row=(await deployments()).find(r=>r.id===id);if(!row)throw error('DEPLOYMENT_NOT_FOUND');return row;}
 return {configured:Boolean(token),target,scope,current,deploy,status};
}
