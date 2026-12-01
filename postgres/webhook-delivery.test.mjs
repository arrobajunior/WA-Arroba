import test from 'node:test';import assert from 'node:assert/strict';
import {deliverWebhook} from './webhook-delivery.mjs';
const base={url:'https://receiver.example.test/secret?token=private',payload:{event_type:'message_received',data:{body:'private-message',from:'5511999999999'}},instanceId:'aaaa1111',retryMs:0};
test('webhook HTTP failures are attributed without logging URL, payload, response or arbitrary errors',async()=>{
 let calls=0,report;const result=await deliverWebhook({...base,fetcher:async()=>{calls++;return new Response('private response',{status:503});},onFailure:async r=>report=r});assert.equal(calls,3);assert.equal(result.delivered,false);assert.equal(report.instance_id,'aaaa1111');assert.equal(report.http_status,503);assert.equal(report.category,'http');assert.equal(report.event,'message_received');assert.equal(report.destination_fingerprint.length,16);
 for(const secret of ['private-message','5511999999999','private response','secret?','token='])assert.ok(!JSON.stringify(report).includes(secret));
});
test('webhook distinguishes timeout/network, stops after success and cancels without failure noise',async()=>{
 let report,calls=0;const sender=async()=>{calls++;if(calls<3)throw Error('temporary private');};assert.equal((await deliverWebhook({...base,sender,onFailure:async()=>assert.fail()})).delivered,true);assert.equal(calls,3);
 await deliverWebhook({...base,sender:async()=>{throw Error('private DNS');},onFailure:async r=>report=r});assert.equal(report.category,'network');assert.equal(report.http_status,null);
 await deliverWebhook({...base,timeoutMs:2,sender:async(_url,_payload,{signal})=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error('timeout private')),{once:true})),onFailure:async r=>report=r});assert.equal(report.category,'timeout');
 assert.equal((await deliverWebhook({...base,valid:()=>false,onFailure:async()=>assert.fail()})).cancelled,true);
});
