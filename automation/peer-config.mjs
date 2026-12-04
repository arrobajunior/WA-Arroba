export const PEER_CONTEXT=Object.freeze({project:'aaa52ca9-db93-4190-8841-62ce4971395c',environment:'a85be781-cc85-4f7d-91f5-da9d00c7c417',service:'08a24b04-6cfe-4dca-a7e7-140c64f1fca4'});
export function peerConfig(env){
 if(env.RAILWAY_PROJECT_ID!==PEER_CONTEXT.project||env.RAILWAY_ENVIRONMENT_ID!==PEER_CONTEXT.environment||env.RAILWAY_SERVICE_ID!==PEER_CONTEXT.service||env.PEER_RUNTIME_ENABLED!=='true'||env.DATA_DIR!=='/app/data'||env.PORT!=='3210')throw Error('PEER_CONTEXT_REQUIRED');
 if(Object.keys(env).some(k=>/^(DATABASE_URL|HOMOLOG_DATABASE_URL|PG_RUNTIME_CONFIG_FILE|PERSISTENCE_KEY_BASE64|OPEN_AI_KEY|OPENAI_API_KEY|GITHUB_TOKEN|RAILWAY_HOMOLOG_TOKEN|SES_SMTP_.*|S3_.*)$/.test(k)))throw Error('PEER_UNEXPECTED_CREDENTIAL');
 if(!/^[a-f0-9]{64}$/.test(env.PEER_BRIDGE_SECRET||'')||!/^\d{6,20}$/.test(env.PEER_TEST_PHONE||'')||!/^[a-f0-9]{40}$/.test(env.RAILWAY_GIT_COMMIT_SHA||'')||!/^2\.3000\.[1-9]\d{5,9}$/.test(env.WA_WEB_VERSION||''))throw Error('PEER_CONFIG_REQUIRED');
 if(env.PEER_APP_PHONE!==undefined&&(!/^\d{6,20}$/.test(env.PEER_APP_PHONE)||env.PEER_APP_PHONE===env.PEER_TEST_PHONE))throw Error('PEER_CROSS_ACCOUNT_INVALID');
 if(![undefined,'false','true'].includes(env.PEER_RECEIPTS_ENABLED)||env.PEER_RECEIPTS_ENABLED==='true'&&!env.PEER_APP_PHONE)throw Error('PEER_RECEIPTS_CONTEXT_INVALID');
 const version=env.WA_WEB_VERSION.split('.').map(Number);if(version[2]>2147483647)throw Error('PEER_CONFIG_REQUIRED');return {dataDir:env.DATA_DIR,secret:env.PEER_BRIDGE_SECRET,phone:env.PEER_TEST_PHONE,appPhone:env.PEER_APP_PHONE||env.PEER_TEST_PHONE,receiptsEnabled:env.PEER_RECEIPTS_ENABLED==='true',version,revision:env.RAILWAY_GIT_COMMIT_SHA,port:3210};
}
