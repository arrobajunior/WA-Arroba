import {Client} from 'pg';
import http from 'node:http';
import {randomBytes} from 'node:crypto';
import {readFile,writeFile,rename,lstat,mkdir,unlink} from 'node:fs/promises';
import {passwordHash} from '../auth.mjs';
import {assertHomolog,homologDatabaseUrl} from '../postgres/homolog-policy.mjs';
import {runPostgresRuntime} from '../postgres/runtime.mjs';
const env=process.env,dir='/app/data',configFile=dir+'/postgres-runtime.json';let client;
async function privateFile(file,data){
 const temp=file+'.'+randomBytes(6).toString('hex');try{await writeFile(temp,data,{mode:0o600,flag:'wx'});await rename(temp,file);}finally{await unlink(temp).catch(()=>{});}
}
try{
 assertHomolog(env);if(!env.HOMOLOG_CA_PEM?.includes('BEGIN CERTIFICATE'))throw Error('HOMOLOG_CA_REQUIRED');
 await mkdir(dir,{recursive:true,mode:0o700});await privateFile(dir+'/postgres-root.crt',env.HOMOLOG_CA_PEM);
 let configured=false;try{const info=await lstat(configFile);if(!info.isFile()||info.isSymbolicLink()||(info.mode&0o077))throw Error('HOMOLOG_CONFIG_INSECURE');const current=JSON.parse(await readFile(configFile,'utf8'));homologDatabaseUrl(current.databaseUrl,{runtime:true});if(current.schema!=='wa_app')throw Error('HOMOLOG_CONFIG_INVALID');configured=true;}catch(e){if(e.code!=='ENOENT')throw e;}
 if(!configured){
  const source=homologDatabaseUrl(env.HOMOLOG_DATABASE_URL);
  if(!/^[a-f0-9]{64}$/.test(env.HOMOLOG_RUNTIME_PASSWORD||'')||!env.HOMOLOG_ADMIN_EMAIL||!/^.{24,256}$/.test(env.HOMOLOG_ADMIN_PASSWORD||''))throw Error('HOMOLOG_INITIAL_CREDENTIALS_REQUIRED');
  client=new Client({connectionString:source.toString(),ssl:{ca:env.HOMOLOG_CA_PEM,rejectUnauthorized:true},connectionTimeoutMillis:10000});await client.connect();
  await client.query('BEGIN');await client.query("SELECT pg_advisory_xact_lock(hashtext('wa-homolog-bootstrap'))");
  const existing=(await client.query("SELECT to_regnamespace('wa_app') AS schema")).rows[0];
  if(!existing.schema){
   const tables=(await client.query("SELECT count(*)::int AS n FROM pg_tables WHERE schemaname NOT IN ('pg_catalog','information_schema')")).rows[0];if(tables.n!==0)throw Error('HOMOLOG_DATABASE_NOT_EMPTY');
   await client.query("CREATE ROLE wa_homolog_runtime LOGIN PASSWORD '"+env.HOMOLOG_RUNTIME_PASSWORD+"' NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS");
   await client.query('CREATE SCHEMA wa_app;SET LOCAL search_path TO wa_app,pg_catalog');
   await client.query(await readFile(new URL('../postgres/schema.sql',import.meta.url),'utf8'));
   await client.query(await readFile(new URL('../postgres/invariants.sql',import.meta.url),'utf8'));
   await client.query('INSERT INTO wa_app.users(id,name,email,password_hash,role,created_at,is_master) VALUES($1,$2,$3,$4,$5,$6,1)',[randomBytes(12).toString('hex'),'Arroba · HOMOLOG',env.HOMOLOG_ADMIN_EMAIL.toLowerCase(),await passwordHash(env.HOMOLOG_ADMIN_PASSWORD),'admin',new Date().toISOString()]);
   await client.query("INSERT INTO wa_app.branding(id,name) VALUES(1,'MF WhatsAPI · HOMOLOG');INSERT INTO wa_app.general_settings(id,alert_email) VALUES(1,'')");
   await client.query('REVOKE ALL ON SCHEMA public FROM PUBLIC;GRANT USAGE ON SCHEMA wa_app TO wa_homolog_runtime;GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA wa_app TO wa_homolog_runtime;GRANT USAGE,SELECT ON ALL SEQUENCES IN SCHEMA wa_app TO wa_homolog_runtime');
  }else{const mark=(await client.query('SELECT name FROM wa_app.branding WHERE id=1')).rows[0];if(mark?.name!=='MF WhatsAPI · HOMOLOG')throw Error('HOMOLOG_MARKER_MISMATCH');}
  await client.query('COMMIT');await client.end();client=null;
  source.username='wa_homolog_runtime';source.password=env.HOMOLOG_RUNTIME_PASSWORD;
  await privateFile(configFile,JSON.stringify({databaseUrl:source.toString(),schema:'wa_app'}));
 }
 try{await writeFile(dir+'/master.key',randomBytes(32),{mode:0o600,flag:'wx'});}catch(e){if(e.code!=='EEXIST')throw e;}
 // No admin bootstrap credential is exposed by the running application.
 for(const name of ['HOMOLOG_DATABASE_URL','HOMOLOG_RUNTIME_PASSWORD','HOMOLOG_ADMIN_PASSWORD','HOMOLOG_CA_PEM'])delete env[name];
 env.PG_RUNTIME_ENABLED='true';env.PG_SCHEMA='wa_app';env.PG_RUNTIME_CONFIG_FILE=configFile;env.PG_CA_FILE=dir+'/postgres-root.crt';
 const result=await runPostgresRuntime();if(result.server?.readiness()){
  const publicHost=new URL(env.PUBLIC_URL).host;
  for(const route of ['/api/dashboard','/api/general-admin/ai','/api/general-admin/ai/peer/receipt']){
   const status=await new Promise((resolve,reject)=>{const req=http.get({hostname:'127.0.0.1',port:Number(env.PORT||3210),path:route,headers:{Host:publicHost}},res=>{res.resume();res.on('end',()=>resolve(res.statusCode));});req.setTimeout(5000,()=>req.destroy());req.on('error',reject);});
   if(status!==401){await result.stop(true);throw Error('HOMOLOG_AUTH_PROBE_FAILED');}
  }
  console.log('[homolog] Banco isolado, TLS validado, runtime restrito e APIs sem sessão recusadas.');
 }
}catch{
 await client?.query('ROLLBACK').catch(()=>{});await client?.end().catch(()=>{});process.exitCode=1;console.error('[homolog] Inicialização recusada. Confira a configuração exclusiva de HOMOLOG.');
}
