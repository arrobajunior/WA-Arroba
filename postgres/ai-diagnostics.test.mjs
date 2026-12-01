import test from 'node:test';
import assert from 'node:assert/strict';
import {diagnosticInput,createAiDiagnostics,validateDiagnosis} from './ai-diagnostics.mjs';
import {createAiCenter} from './ai-center.mjs';
import {postgresFixture} from './test-fixture.mjs';
const diagnosis={summary:'Interrupção observada.',hypothesis:'Causa ainda desconhecida.',confidence:'low',evidence:['10 sessões afetadas'],missing_evidence:['Verificar versão e infraestrutura'],proposed_tests:['Validar reconexão no número exclusivo'],risk:'medium'};
const response=()=>new Response(JSON.stringify({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(diagnosis)}]}],usage:{input_tokens:100,output_tokens:150}}));
test('AI input is a strict metadata projection and never includes source text or credentials',()=>{
 const source={reason:'UNKNOWN_PATTERN',classification:'unknown',affected:10,total:24,error_codes:[503,405,503,'secret'],protocol:[2,3000,1056670190],body:'private-message',phone:'5511999999999',token:'secret-key',logs:'sensitive-log',url:'https://private.test'};
 const data=diagnosticInput(source);for(const v of ['private-message','5511999999999','secret-key','sensitive-log','private.test'])assert.ok(!JSON.stringify(data).includes(v));assert.deepEqual(data.error_codes,[503,405]);assert.equal(data.live_research,false);
 assert.equal(diagnosticInput({affected:-10,protocol:['secret'],reason:'inject'}).affected,0);
});
test('Responses request has a fixed endpoint, bounded output, no tools or storage, validates completed JSON',async()=>{
 let sent;const ai=createAiDiagnostics({apiKey:'synthetic-secret',fetcher:async(url,options)=>{sent={url,options,body:JSON.parse(options.body)};return response();}});
 const result=await ai.analyze({affected:10,body:'not transmitted'});assert.deepEqual(result.diagnosis,diagnosis);assert.equal(sent.url,'https://api.openai.com/v1/responses');assert.equal(sent.body.store,false);assert.equal(sent.body.max_output_tokens,2400);assert.equal(sent.body.text.format.strict,true);assert.equal(sent.options.redirect,'error');assert.equal(sent.body.tools,undefined);assert.ok(!JSON.stringify(sent.body).includes('not transmitted'));assert.ok(!JSON.stringify(result).includes('synthetic-secret'));
});
test('provider errors, incomplete, refusal, oversized and invalid output are redacted and never treated as findings',async()=>{
 for(const status of [401,429,500]){const ai=createAiDiagnostics({apiKey:'unused',fetcher:async()=>new Response('private-provider-body',{status})});await assert.rejects(ai.analyze({}),e=>/^AI_/.test(e.message)&&!e.message.includes('private'));}
 for(const output of [{status:'incomplete'}, {status:'completed',output:[]}, {status:'completed',output:[{type:'message',content:[{type:'output_text',text:'arbitrary commands'}]}]}])await assert.rejects(createAiDiagnostics({apiKey:'unused',fetcher:async()=>new Response(JSON.stringify(output))}).analyze({}),/^Error: AI_/);
 await assert.rejects(createAiDiagnostics({apiKey:'unused',fetcher:async()=>new Response('x'.repeat(131073))}).analyze({}),/AI_INVALID_OUTPUT/);
 assert.throws(()=>validateDiagnosis({...diagnosis,command:'deploy now'}),/INVALID/);assert.throws(()=>validateDiagnosis({...diagnosis,summary:'x'.repeat(1601)}),/INVALID/);
 await assert.rejects(createAiDiagnostics().analyze({}),/NOT_CONFIGURED/);
});
test('AI budget and incident dedup persist across restart, concurrent calls consume one slot, audit stores advisory only',async t=>{
 const f=await postgresFixture();t.after(f.close);let calls=0,clock=Date.parse('2026-12-01T13:00:00Z');
 const client={configured:true,model:'synthetic-model',analyze:async input=>{calls++;assert.equal(input.scope,'technical_metadata_only');return {diagnosis,usage:{input_tokens:100,output_tokens:150}};}};
 const opts={db:f.db,ownership:{assert:async()=>{},active:()=>true},enabled:true,client,now:()=>clock},center=createAiCenter(opts);t.after(()=>center.close());
 const results=await Promise.all([center.diagnose('incident_one',{affected:10}),center.diagnose('incident_one',{})]);assert.equal(calls,1);assert.equal(results.filter(r=>r.accepted).length,1);
 const restarted=createAiCenter(opts);t.after(()=>restarted.close());assert.equal((await restarted.diagnose('incident_two')).accepted,false);clock+=3600001;assert.equal((await restarted.diagnose('incident_one')).accepted,false);
 for(let i=2;i<=4;i++){assert.equal((await restarted.diagnose('incident_'+i)).accepted,true);clock+=3600001;}
 assert.equal((await restarted.diagnose('incident_five')).accepted,false);assert.equal(calls,4);
 const view=await center.list();assert.equal(view.cases.length,4);assert.equal(view.status.executor_ready,false);assert.equal(view.status.publishing_ready,false);assert.equal(view.status.daily_limit,4);assert.equal(view.cases[0].events[0].details.advisory,true);
});
test('AI failures are isolated, budgeted and audited without raw errors; disabled mode never calls provider',async t=>{
 const f=await postgresFixture();t.after(f.close);const opts={db:f.db,ownership:{assert:async()=>{},active:()=>true},client:{configured:true,model:'synthetic',analyze:async()=>{throw Error('secret-provider-body');}}};
 const off=createAiCenter(opts);assert.equal((await off.diagnose('one')).reason,'disabled');const center=createAiCenter({...opts,enabled:true});t.after(()=>center.close());assert.equal((await center.diagnose('two')).failed,true);assert.equal((await center.diagnose('three')).accepted,false);
 const data=await center.list();assert.ok(!JSON.stringify(data).includes('secret-provider-body'));assert.equal(data.cases[0].events[0].details.reason,'AI_REQUEST_FAILED');await assert.rejects(center.test({...f.user,active:1}),e=>e.status===403);
});
