export const HOMOLOG_ENV='a85be781-cc85-4f7d-91f5-da9d00c7c417';
export const HOMOLOG_APP='7648aac8-b2b6-4411-8e15-5bb79b894a2b';
export const HOMOLOG_DB_HOST='wa-homolog-db.railway.internal';
export function assertHomolog(env){
 if(env.RAILWAY_ENVIRONMENT_ID!==HOMOLOG_ENV||env.RAILWAY_SERVICE_ID!==HOMOLOG_APP||env.WA_RUNTIME_MODE!=='homolog'||env.DATA_DIR!=='/app/data')throw Error('HOMOLOG_CONTEXT_REQUIRED');
}
export function homologDatabaseUrl(raw,{runtime=false}={}){
 let u;try{u=new URL(raw);}catch{throw Error('HOMOLOG_DATABASE_INVALID');}
 if(u.protocol!=='postgresql:'||u.hostname!==HOMOLOG_DB_HOST||u.port!=='5432'||u.pathname!=='/wa_homolog'||u.search||u.hash||u.username!==(runtime?'wa_homolog_runtime':'postgres')||!u.password)throw Error('HOMOLOG_DATABASE_INVALID');return u;
}
export function homologTransportPolicy(env){
 assertHomolog(env);
 const phones=(env.HOMOLOG_TEST_PHONES||'').split(',').filter(Boolean),origins=(env.HOMOLOG_WEBHOOK_ORIGINS||'').split(',').filter(Boolean);
 if(phones.length>10||phones.some(v=>!/^\d{6,20}$/.test(v))||origins.length>5)throw Error('HOMOLOG_ALLOWLIST_INVALID');
 const allowed=new Set(phones),hosts=new Set(origins.map(raw=>{const u=new URL(raw);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('HOMOLOG_ALLOWLIST_INVALID');return u.origin;}));
 return {allowRecipient:jid=>{const match=String(jid).match(/^(\d{6,20})@s\.whatsapp\.net$/);return Boolean(match&&allowed.has(match[1]));},allowWebhook:raw=>{try{return hosts.has(new URL(raw).origin);}catch{return false;}}};
}
