import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const project='aaa52ca9-db93-4190-8841-62ce4971395c';
const targets={homolog:{environment:'a85be781-cc85-4f7d-91f5-da9d00c7c417',service:'7648aac8-b2b6-4411-8e15-5bb79b894a2b',entry:'./start-homolog.mjs'},production:{environment:'256c6883-7180-42fc-882b-493fd89691a9',service:'8f52ce78-cb2b-4c56-89f5-2253f7c14e57',entry:'./start-postgres.mjs'}};
const fail=()=>Object.assign(Error('RELEASE_CONTEXT_REFUSED'),{code:'RELEASE_CONTEXT_REFUSED'});
export function releaseContext(env,manifest){
 if(!manifest||Object.keys(manifest).sort().join()!=='kind,schema,source_sha'||manifest.kind!=='wa_postgres_release'||manifest.schema!==1||!/^[a-f0-9]{40}$/.test(manifest.source_sha||''))throw fail();
 const mode=env.WA_RUNTIME_MODE,target=targets[mode];
 if(!Object.hasOwn(targets,mode)||env.RAILWAY_PROJECT_ID!==project||env.RAILWAY_ENVIRONMENT_ID!==target.environment||env.RAILWAY_SERVICE_ID!==target.service||env.DATA_DIR!=='/app/data')throw fail();
 if(mode==='production'){
  if(env.PG_RUNTIME_ENABLED!=='true'||env.PG_SCHEMA!=='wa_app'||env.PG_RUNTIME_CONFIG_FILE!=='/app/data/postgres-runtime.json'||env.PG_CA_FILE!=='/app/data/postgres-root.crt'||Object.keys(env).some(k=>/^(HOMOLOG_|PEER_|PROBE_|REPAIR_)/.test(k)))throw fail();
 }
 return {mode,source_sha:manifest.source_sha,entry:target.entry};
}
export async function runRelease({env=process.env,readManifest=()=>readFile(new URL('../release-image.json',import.meta.url),'utf8'),load=entry=>import(entry),log=value=>process.stdout.write(JSON.stringify(value)+'\n')}={}){
 const manifest=JSON.parse(await readManifest()),context=releaseContext(env,manifest);
 // The build embeds this revision in the image. Railway's Git metadata is absent
 // for registry sources and must never be substituted with a caller's revision.
 env.RAILWAY_GIT_COMMIT_SHA=context.source_sha;
 log({action:'image.runtime',mode:context.mode,source_sha:context.source_sha});
 await load(context.entry);return context;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)runRelease().catch(()=>{process.stderr.write('RELEASE_START_REFUSED\n');process.exitCode=1;});
