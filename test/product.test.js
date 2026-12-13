import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../src/core.js';
import worker from '../src/worker.js';

const sample = '00:00 One\n00:10 Two\n00:20 End';
for (const [name, input, duration, expected] of [
 ['exact minimum',sample,30,'valid'],
 ['unknown end',sample,undefined,'incomplete'],
 ['short end',sample,29,'invalid'],
 ['outside',sample,19,'invalid'],
 ['too few','00:00 One\n00:20 End',60,'invalid'],
 ['late start',sample.replace('00:00','00:01'),30,'invalid'],
 ['short middle',sample.replace('00:10','00:12'),30,'invalid'],
 ['out of order',sample.replace('00:10','00:21'),60,'invalid'],
]) test(name,()=>assert.equal(core.validateYoutubeChapters(input,duration).status,expected));
test('native HTTP 503 replay only',()=>{
 const {manifest}=core.failureScenario('http503');
 assert.equal(manifest.schema_version,1);
 assert.deepEqual(manifest.steps.map(s=>s.response.status),[200,503,503,200]);
 assert.equal(core.failureScenario('timeout').manifest,undefined);
});
const post=()=>new Request('http://localhost/mcp',{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/list'})});
test('quota unavailable',async()=>assert.equal((await worker.fetch(post(),{})).status,503));
test('quota reached',async()=>{
 let observed;
 const r=await worker.fetch(post(),{RATE_LIMITER:{limit:async input=>{observed=input;return {success:false}}}});
 assert.equal(r.status,429);
 assert.equal(r.headers.get('Retry-After'),'60');
 assert.deepEqual(observed,{key:'flyz-mcp-public-v1'});
});

test('aggregate metrics never carry search text or caller metadata',async()=>{
 const points=[];
 const req=new Request('http://localhost/mcp',{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:123,method:'tools/call',params:{name:'search_projects',arguments:{query:'fictional'}}})});
 const response=await worker.fetch(req,{
   RATE_LIMITER:{limit:async()=>({success:true})},
   USAGE:{writeDataPoint:p=>points.push(p)}
 });
 assert.equal(response.status,200);
 assert.equal(points.length,1);
 assert.deepEqual(points[0],{blobs:['tool','search_projects','ok'],doubles:[1]});
});
test('redirect metrics count only explicit visits',async()=>{
 const points=[];
 const env={USAGE:{writeDataPoint:point=>points.push(point)},RATE_LIMITER:{limit:async()=>({success:true})}};
 const go=(path,method='GET')=>worker.fetch(new Request('https://mcp.flyz.dev/go/'+path,{method}),env);
 assert.equal((await go('unlisted')).status,404);
 assert.equal((await go('strollshot?lang=en')).status,400);
 assert.equal((await go('strollshot','POST')).status,405);
 assert.deepEqual(points,[]);
 const r=await go('strollshot');
 assert.equal(r.status,302);
 assert.equal(r.headers.get('Location'),'https://strollshot.flyz.dev');
 assert.equal(r.headers.get('Referrer-Policy'),'no-referrer');
 assert.equal(r.headers.get('Cache-Control'),'no-store');
 assert.deepEqual(points,[{blobs:['product','strollshot','redirect'],doubles:[1]}]);
});
test('MCP and redirects use separate anonymous quota keys',async()=>{
 const observed=[];
 const env={RATE_LIMITER:{limit:async input=>{observed.push(input);return {success:true}}}};
 const rpc=await worker.fetch(post(),env);
 assert.equal(rpc.status,200);
 for(const id of ['fixturekit','strollshot']){
   const redirect=await worker.fetch(new Request('https://mcp.flyz.dev/go/'+id),env);
   assert.equal(redirect.status,302);
 }
 assert.deepEqual(observed.map(x=>Object.keys(x)),[['key'],['key'],['key']]);
 const [api,redirect,otherRedirect]=observed.map(x=>x.key);
 assert.equal(api,'flyz-mcp-public-v1');
 assert.equal(redirect,otherRedirect);
 assert.notEqual(api,redirect);
});
