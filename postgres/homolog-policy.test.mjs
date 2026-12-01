import test from 'node:test';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';
import {HOMOLOG_ENV,HOMOLOG_APP,assertHomolog,homologDatabaseUrl,homologTransportPolicy} from './homolog-policy.mjs';
const env={RAILWAY_ENVIRONMENT_ID:HOMOLOG_ENV,RAILWAY_SERVICE_ID:HOMOLOG_APP,WA_RUNTIME_MODE:'homolog',DATA_DIR:'/app/data'};
test('HOMOLOG initialization refuses production, other service, data path, database, role and TLS query overrides',()=>{
 assert.doesNotThrow(()=>assertHomolog(env));for(const change of [{RAILWAY_ENVIRONMENT_ID:'production'},{RAILWAY_SERVICE_ID:'other'},{WA_RUNTIME_MODE:undefined},{DATA_DIR:'/prod/data'}])assert.throws(()=>assertHomolog({...env,...change}));
 const url='postgresql://postgres:synthetic@wa-homolog-db.railway.internal:5432/wa_homolog';assert.equal(homologDatabaseUrl(url).hostname,'wa-homolog-db.railway.internal');
 for(const other of [url.replace('wa-homolog-db','postgres'),url.replace('/wa_homolog','/railway'),url+'?sslmode=disable',url.replace('postgresql:','postgres:'),url.replace('postgres:synthetic','wa_runtime:synthetic')])assert.throws(()=>homologDatabaseUrl(other));
 assert.doesNotThrow(()=>homologDatabaseUrl(url.replace('postgres:synthetic','wa_homolog_runtime:synthetic'),{runtime:true}));
});
test('HOMOLOG denies all recipients/webhooks by default and only permits exact configured test destinations',()=>{
 const blocked=homologTransportPolicy(env);assert.equal(blocked.allowRecipient('5511000000000@s.whatsapp.net'),false);assert.equal(blocked.allowWebhook('https://production.test/hook'),false);
 const policy=homologTransportPolicy({...env,HOMOLOG_TEST_PHONES:'5511000000000',HOMOLOG_WEBHOOK_ORIGINS:'https://test.example'});assert.equal(policy.allowRecipient('5511000000000@s.whatsapp.net'),true);
 for(const jid of ['5511000000001@s.whatsapp.net','5511000000000@g.us','123@lid','5511000000000:1@s.whatsapp.net'])assert.equal(policy.allowRecipient(jid),false);
 assert.equal(policy.allowWebhook('https://test.example/hook'),true);assert.equal(policy.allowWebhook('https://test.example.attacker.test/hook'),false);assert.equal(policy.allowWebhook('http://test.example/hook'),false);
 for(const changes of [{HOMOLOG_TEST_PHONES:'5511,unsafe'},{HOMOLOG_WEBHOOK_ORIGINS:'http://private.test'},{HOMOLOG_WEBHOOK_ORIGINS:'https://test.example/path'}])assert.throws(()=>homologTransportPolicy({...env,...changes}));
});
test('HOMOLOG entrypoint refuses wrong environment before connecting or writing files and redacts values',async()=>{
 const child=spawn(process.execPath,[new URL('../scripts/start-homolog.mjs',import.meta.url).pathname],{env:{PATH:process.env.PATH,RAILWAY_ENVIRONMENT_ID:'production',HOMOLOG_DATABASE_URL:'private-credential-do-not-log'}});let output='';child.stdout.on('data',d=>output+=d);child.stderr.on('data',d=>output+=d);const code=await new Promise(resolve=>child.on('exit',resolve));assert.equal(code,1);assert.match(output,/Inicialização recusada/);assert.ok(!output.includes('private-credential'));
});
