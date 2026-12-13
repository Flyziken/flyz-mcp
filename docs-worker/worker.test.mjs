import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import worker from './worker.mjs';
const canonical='https://flyz.dev/mcp/';
const request=(url=canonical,method='GET')=>worker.fetch(new Request(url,{method}));
test('GET returns exactly the reviewed preview artifact and its own content hashes',async()=>{
 const r=request();const html=await r.text();
 assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'text/html; charset=utf-8');
 assert.equal(r.headers.get('cache-control'),'no-store');
 assert.equal(r.headers.get('x-content-type-options'),'nosniff');
 assert.equal(r.headers.get('x-robots-tag'),null);assert.doesNotMatch(html,/noindex/);
 assert.equal(html,readFileSync(new URL('./preview.html',import.meta.url),'utf8'));
 assert.equal(createHash('sha256').update(html).digest('hex'),'9c53dc15865b8e5ff4854081893389007e91094af4e5263925fd4688a4f66f7c');
 for(const tag of ['script','style']){
  const s=html.match(new RegExp('<'+tag+'(?: [^>]*)?>([\\s\\S]*?)</'+tag+'>'))[1];
  const h=createHash('sha256').update(s).digest('base64');
  assert.ok(r.headers.get('content-security-policy').includes(tag+"-src 'sha256-"+h+"'"));
 }
 assert.doesNotMatch(r.headers.get('content-security-policy'),/unsafe-inline|unsafe-eval/);
});
test('HEAD has the same headers and no body',async()=>{
 const r=request(canonical,'HEAD');assert.equal(r.status,200);
 assert.deepEqual([...r.headers],[...request().headers]);assert.equal(await r.text(),'');
});
test('Only canonicalizes slash; does not reflect query parameters or host',()=>{
 for(const method of ['GET','HEAD']) {const r=request('https://flyz.dev/mcp?ref=example',method);assert.equal(r.status,308);assert.equal(r.headers.get('location'),canonical);}
 assert.equal(request(canonical+'?ref=example').status,200);
});
test('Unknown hosts, paths and schemes are not served',()=>{
 for(const url of ['https://flyz.dev/','https://www.flyz.dev/mcp/','https://mcp.flyz.dev/mcp','http://flyz.dev/mcp/','https://flyz.dev:8443/mcp/','https://flyz.dev/mcp//','https://flyz.dev/mcp/site','https://flyz.dev/mcpstuff','https://flyz.dev/MCP/','https://flyz.dev/mcp%2F'])
  assert.equal(request(url).status,404,url);
});
test('Unsupported methods do not redirect or serve preview HTML',()=>{
 for(const url of ['https://flyz.dev/mcp',canonical]) for(const method of ['PUT','POST','DELETE','OPTIONS']){
  const r=request(url,method);assert.equal(r.status,405);assert.equal(r.headers.get('allow'),'GET, HEAD');
 }
});
