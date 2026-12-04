import test from 'node:test';import assert from 'node:assert/strict';
import {releaseContext,runRelease} from './release-entry.mjs';
const manifest={schema:1,kind:'wa_postgres_release',source_sha:'a'.repeat(40)},project='aaa52ca9-db93-4190-8841-62ce4971395c';
const homolog={WA_RUNTIME_MODE:'homolog',RAILWAY_PROJECT_ID:project,RAILWAY_ENVIRONMENT_ID:'a85be781-cc85-4f7d-91f5-da9d00c7c417',RAILWAY_SERVICE_ID:'7648aac8-b2b6-4411-8e15-5bb79b894a2b',DATA_DIR:'/app/data'};
const production={WA_RUNTIME_MODE:'production',RAILWAY_PROJECT_ID:project,RAILWAY_ENVIRONMENT_ID:'256c6883-7180-42fc-882b-493fd89691a9',RAILWAY_SERVICE_ID:'8f52ce78-cb2b-4c56-89f5-2253f7c14e57',DATA_DIR:'/app/data',PG_RUNTIME_ENABLED:'true',PG_SCHEMA:'wa_app',PG_RUNTIME_CONFIG_FILE:'/app/data/postgres-runtime.json',PG_CA_FILE:'/app/data/postgres-root.crt'};
test('same embedded image selects only exact authorized HOMOLOG or PostgreSQL production context',()=>{
 assert.equal(releaseContext(homolog,manifest).entry,'./start-homolog.mjs');assert.equal(releaseContext(production,manifest).entry,'./start-postgres.mjs');
 for(const patch of [{WA_RUNTIME_MODE:undefined},{WA_RUNTIME_MODE:'toString'},{RAILWAY_PROJECT_ID:'other'},{RAILWAY_ENVIRONMENT_ID:production.RAILWAY_ENVIRONMENT_ID},{RAILWAY_SERVICE_ID:production.RAILWAY_SERVICE_ID},{DATA_DIR:'/other'}])assert.throws(()=>releaseContext({...homolog,...patch},manifest));
 for(const patch of [{PG_RUNTIME_ENABLED:'false'},{PG_SCHEMA:'public'},{PG_RUNTIME_CONFIG_FILE:'/tmp/other'},{PG_CA_FILE:undefined},{HOMOLOG_PEER_KEY_ID:'test'},{PROBE_PEER_ENABLED:'false'},{PEER_BRIDGE_SECRET:'test'},{REPAIR_BRIDGE_SECRET:'test'}])assert.throws(()=>releaseContext({...production,...patch},manifest));
});
test('image metadata, not environment/source branch, supplies runtime revision and import is deferred until context passes',async()=>{
 const env={...homolog,RAILWAY_GIT_COMMIT_SHA:'b'.repeat(40)},loads=[],logs=[];const ctx=await runRelease({env,readManifest:async()=>JSON.stringify(manifest),load:async entry=>loads.push(entry),log:v=>logs.push(v)});
 assert.equal(env.RAILWAY_GIT_COMMIT_SHA,manifest.source_sha);assert.equal(ctx.source_sha,manifest.source_sha);assert.deepEqual(loads,['./start-homolog.mjs']);assert.deepEqual(logs,[{action:'image.runtime',mode:'homolog',source_sha:manifest.source_sha}]);
 for(const value of [{...manifest,source_sha:'main'},{...manifest,extra:true},{...manifest,kind:'sqlite'},null])await assert.rejects(runRelease({env,readManifest:async()=>JSON.stringify(value),load:async()=>{throw Error('must not import');}}));
 let imported=false;await assert.rejects(runRelease({env:{},readManifest:async()=>JSON.stringify(manifest),load:async()=>imported=true}));assert.equal(imported,false);
});
