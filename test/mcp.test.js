import test from 'node:test';
import assert from 'node:assert/strict';
import implementation from '../src/worker.js';
const worker={fetch:req=>implementation.fetch(req,{RATE_LIMITER:{limit:async()=>({success:true})}})};
const req=(method,params,id=1,headers={})=>new Request('https://mcp.flyz.dev/mcp',{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream','mcp-protocol-version':'2025-11-25',...headers},body:JSON.stringify({jsonrpc:'2.0',id,method,params})});
test('initialize and list',async()=>{const r=await worker.fetch(req('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'test',version:'1'}}));assert.equal(r.status,200);assert.equal((await r.json()).result.serverInfo.name,'flyz-mcp');const l=await worker.fetch(req('tools/list',{}));assert.equal((await l.json()).result.tools.length,7)});
test('call tool',async()=>{const r=await worker.fetch(req('tools/call',{name:'timecode_to_frames',arguments:{timecode:'00:00:01:00',rate:'25'}}));const j=await r.json();assert.equal(JSON.parse(j.result.content[0].text).frames,25)});
test('origin rejection',async()=>assert.equal((await worker.fetch(req('tools/list',{},1,{origin:'https://evil.invalid'}))).status,403));
test('oversized request',async()=>assert.equal((await worker.fetch(req('tools/list',{a:'a'.repeat(70000)}))).status,413));
test('get unsupported',async()=>assert.equal((await worker.fetch(new Request('https://mcp.flyz.dev/mcp'))).status,405));
test('health, MCP and registry identify the same release',async()=>{
 const health=await worker.fetch(new Request('https://mcp.flyz.dev/health'));
 assert.equal(health.status,200);
 assert.deepEqual(await health.json(),{status:'ok',version:'0.1.3'});
 const init=await worker.fetch(req('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'test',version:'1'}}));
 assert.equal((await init.json()).result.serverInfo.version,'0.1.3');
 const {readFile}=await import('node:fs/promises');
 for(const name of ['package.json','server.json','package-lock.json']){
   const doc=JSON.parse(await readFile(new URL('../'+name,import.meta.url),'utf8'));
   assert.equal(doc.version,'0.1.3',name);
   if(name==='package-lock.json')assert.equal(doc.packages[''].version,'0.1.3');
 }
});
test('a non-object request has a stable single-message boundary error',async()=>{
 for(const body of ['null','[]','false']){
  const r=await worker.fetch(new Request('https://mcp.flyz.dev/mcp',{
   method:'POST',
   headers:{'content-type':'application/json',accept:'application/json, text/event-stream','mcp-protocol-version':'2025-11-25'},
   body
  }));
  assert.equal(r.status,400);
  assert.equal(r.headers.get('cache-control'),'no-store');
  assert.deepEqual(await r.json(),{
   jsonrpc:'2.0',id:null,error:{code:-32600,message:'Expected one JSON-RPC message per POST'}
  });
 }
});
test('a single initialized notification keeps the normal empty response',async()=>{
 const r=await worker.fetch(new Request('https://mcp.flyz.dev/mcp',{
     method:'POST',
     headers:{'content-type':'application/json',accept:'application/json, text/event-stream','mcp-protocol-version':'2025-11-25'},
     body:JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})
   }));
 assert.equal(r.status,202);
 assert.equal(await r.text(),'');
});
