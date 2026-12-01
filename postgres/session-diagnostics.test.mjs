import test from 'node:test';import assert from 'node:assert/strict';
import {installSafeSessionLogs,withSessionLogContext} from './session-diagnostics.mjs';
const fixture=()=>{const lines=[],obj=Object.fromEntries(['info','warn','error'].map(level=>[level,(...args)=>lines.push({level,args})]));return {obj,lines};};
test('libsignal key objects, raw stacks and peer identifiers never reach logs or callbacks',async()=>{
 const {obj,lines}=fixture(),events=[],guard=installSafeSessionLogs({consoleObject:obj});
 await withSessionLogContext('aaaa1111',event=>events.push(event),async()=>{await Promise.resolve();obj.info('Closing session:',{privateKey:'secret-key',peer:'5511999999999'});obj.warn('Session already closed',{privateKey:'secret-key'});obj.error('Session error:SessionError: Over 2000 messages into the future!','stack with secret 5511999999999');});
 const data=JSON.stringify({lines,events});for(const secret of ['secret-key','5511999999999','stack with secret'])assert.ok(!data.includes(secret));assert.equal(events[0].instance_id,'aaaa1111');assert.equal(events[0].category,'counter_gap');assert.equal(lines[0].level,'info');guard.restore();
});
test('routine rekey is bounded informational output; error reports are deduplicated per instance and category',()=>{
 const {obj,lines}=fixture(),events=[];let time=1000;const guard=installSafeSessionLogs({consoleObject:obj,now:()=>time,intervalMs:100});
 withSessionLogContext('aaaa1111',e=>events.push(e),()=>{obj.warn('Closing open session in favor of incoming prekey bundle');obj.error('Failed to decrypt message with any known session...');obj.error('Failed to decrypt message with any known session...');});assert.equal(lines.length,2);assert.equal(lines[0].level,'info');assert.equal(events.length,1);
 time+=101;withSessionLogContext('aaaa1111',e=>events.push(e),()=>obj.error('Failed to decrypt message with any known session...'));assert.equal(events[1].count,2);guard.restore();
});
test('unrelated logs remain intact, absent context is explicit, and failed observer cannot break protocol work',()=>{
 const {obj,lines}=fixture(),guard=installSafeSessionLogs({consoleObject:obj});const originalError=Error('synthetic application error');obj.error('[postgres] unrelated',originalError);assert.equal(lines[0].args[1],originalError);
 obj.info('Opening session:',{key:'private'});assert.match(lines[1].args[0],/unknown/);
 assert.doesNotThrow(()=>withSessionLogContext('aaaa1111',()=>{throw Error('private observer');},()=>obj.error('Session error:synthetic')));guard.restore();
});
