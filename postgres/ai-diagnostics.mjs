// Technical summaries only. Never accept raw logs, messages, names, URLs or keys.
const count=v=>Number.isSafeInteger(v)&&v>=0&&v<=1000000?v:0;
const version=v=>Array.isArray(v)&&v.length===3&&v[0]===2&&v[1]===3000&&Number.isInteger(v[2])&&v[2]>0?v.slice():null;
export function diagnosticInput(input={}){
 return {classification:['protocol_405','unknown'].includes(input.classification)?input.classification:'unknown',
  reason:['UNKNOWN_PATTERN','NO_NEWER_VERSION','RECOVERY_STOPPED','SYNTHETIC_TEST'].includes(input.reason)?input.reason:'UNKNOWN_PATTERN',
  affected:count(input.affected),total:count(input.total),threshold:count(input.threshold),protocol:version(input.protocol),
  error_codes:[...new Set((Array.isArray(input.error_codes)?input.error_codes:[]).filter(v=>Number.isInteger(v)&&v>=100&&v<=599))].slice(0,10),
  scope:'technical_metadata_only',live_research:false};
}
const properties={summary:{type:'string'},hypothesis:{type:'string'},confidence:{type:'string',enum:['low','medium','high']},
 evidence:{type:'array',items:{type:'string'}},missing_evidence:{type:'array',items:{type:'string'}},
 proposed_tests:{type:'array',items:{type:'string'}},risk:{type:'string',enum:['low','medium','high']}};
export function validateDiagnosis(value){
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).sort().join()!==Object.keys(properties).sort().join())throw Error('AI_INVALID_OUTPUT');
 for(const k of ['summary','hypothesis'])if(typeof value[k]!=='string'||!value[k].trim()||value[k].length>1600)throw Error('AI_INVALID_OUTPUT');
 for(const k of ['evidence','missing_evidence','proposed_tests'])if(!Array.isArray(value[k])||value[k].length>6||value[k].some(v=>typeof v!=='string'||v.length>400))throw Error('AI_INVALID_OUTPUT');
 if(!['low','medium','high'].includes(value.confidence)||!['low','medium','high'].includes(value.risk))throw Error('AI_INVALID_OUTPUT');
 return Object.fromEntries(Object.keys(properties).map(k=>[k,Array.isArray(value[k])?value[k].slice():value[k]]));
}
export function createAiDiagnostics({apiKey,model='gpt-6.1-terra',fetcher=fetch,timeoutMs=35000}={}){
 if(!/^[a-zA-Z0-9._-]{1,80}$/.test(model))throw Error('AI_INVALID_MODEL');
 return {configured:Boolean(apiKey),model,async analyze(input,{signal}={}){
  if(!apiKey)throw Error('AI_NOT_CONFIGURED');
  try{
   const response=await fetcher('https://api.openai.com/v1/responses',{method:'POST',redirect:'error',
    headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
    signal:AbortSignal.any([signal||new AbortController().signal,AbortSignal.timeout(timeoutMs)]),
    body:JSON.stringify({model,store:false,max_output_tokens:2400,
     instructions:'Responda em português. Você é um analista de incidentes de integração WhatsApp. Recebe SOMENTE metadados técnicos. Separe fatos fornecidos de hipóteses. Não tem acesso à internet, código, infraestrutura ou conversas. Não afirme ter pesquisado, executado testes, corrigido algo ou identificado uma mudança externa. Proponha verificações em HOMOLOG isolado. Nunca recomende apagar sessões, contornar TLS ou executar alterações em produção. Sua resposta é consultiva e não autoriza ações. No máximo 6 itens por lista, 400 caracteres por item, 1600 caracteres por texto.',
     input:JSON.stringify(diagnosticInput(input)),text:{format:{type:'json_schema',name:'incident_diagnosis',strict:true,schema:{type:'object',additionalProperties:false,properties,required:Object.keys(properties)}}}})});
   if(!response.ok){await response.body?.cancel().catch(()=>{});throw Error(response.status===401?'AI_AUTH_FAILED':response.status===429?'AI_RATE_OR_QUOTA_LIMIT':'AI_PROVIDER_UNAVAILABLE');}
   let size=0,chunks=[];for await(const chunk of response.body){size+=chunk.length;if(size>131072)throw Error('AI_INVALID_OUTPUT');chunks.push(chunk);}
   const result=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(result.status!=='completed')throw Error('AI_INCOMPLETE_OUTPUT');
   const texts=(result.output||[]).filter(v=>v.type==='message').flatMap(v=>v.content||[]).filter(v=>v.type==='output_text').map(v=>v.text);
   if(texts.length!==1)throw Error('AI_INVALID_OUTPUT');
   return {diagnosis:validateDiagnosis(JSON.parse(texts[0])),usage:{input_tokens:count(result.usage?.input_tokens),output_tokens:count(result.usage?.output_tokens)}};
  }catch(error){throw Error(['AI_AUTH_FAILED','AI_RATE_OR_QUOTA_LIMIT','AI_PROVIDER_UNAVAILABLE','AI_INVALID_OUTPUT','AI_INCOMPLETE_OUTPUT'].includes(error?.message)?error.message:'AI_REQUEST_FAILED');}
 }};
}
