// Synthetic inputs only. Uses the official JS SDK on two loopback transports.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import {localServer} from '../../scripts/local-http.js';
import {prepare} from './prepare.js';

const marker = 'chapters_to_marker_shuttle_csv';
const chapters = '00:00 Giriş\n00:14 Işık, gölge ve renk\n01:08 "Bir daha" dedi\n01:02:03 Kapanış';
const cases = {
  search_projects: [{query:'editing'}, {query:'testing'}, {query:'zzzzzzzz'}],
  get_project: [{id:'fixturekit'}, {id:'markershuttle'}],
  fixturekit_audit_example: [{sample:'json-clean'}, {sample:'har-masked'}],
  synthetic_recovery_scenario: [{kind:'http503'}, {kind:'timeout'}, {kind:'disconnect'}],
  timecode_to_frames: [{timecode:'01:00:00;00',rate:'29.97',dropFrame:true}, {timecode:'00:00:01:00',rate:'25'}],
  chapters_to_csv: [{chapters}, {chapters:'00:00 +1 tekrar\n00:12 Demo'}],
  validate_youtube_chapters: [{chapters:'00:00 Intro\n00:10 Middle\n00:20 End',durationSeconds:30},
    {chapters:'00:00 Start\n00:10 Middle\n00:20 End'}, {chapters:'00:00 Start'}]
};
const digest = value => createHash('sha256').update(value).digest('hex');

async function session(endpoint, on) {
  const url = new URL(endpoint);
  assert.equal(url.origin, 'http://127.0.0.1:' + url.port);
  assert.equal(url.pathname, '/mcp');
  const wires = [];
  let originalWireSchemas;
  const transport = new StreamableHTTPClientTransport(url, {fetch: async (request, options) => {
    assert.equal(request.toString(), url.href);
    const response = await fetch(request, {...options, redirect:'error'});
    if (options.method === 'POST') {
      const rpc = JSON.parse(options.body);
      const raw = Buffer.from(await response.clone().arrayBuffer());
      if (rpc.method === 'tools/list') {
        const tools = JSON.parse(raw.toString('utf8')).result.tools;
        originalWireSchemas = digest(JSON.stringify(tools.slice(0,Object.keys(cases).length)));
      }
      if (rpc.method === 'notifications/initialized') {
        assert.equal(response.status,202); assert.equal(raw.length,0);
      } else assert.equal(response.status,200);
      wires.push({method:rpc.method,tool:rpc.params?.name ?? null,status:response.status,
        request:digest(options.body), response:digest(raw), bytes:Buffer.byteLength(raw)});
    }
    return response;
  }});
  const client = new Client({name:'flyz-marker-local',version:'1'});
  try {
    await client.connect(transport);
    assert.equal(transport.protocolVersion,'2025-11-25');
    const {tools} = await client.listTools();
    const originals = Object.keys(cases);
    assert.deepEqual(tools.map(t => t.name), on ? [...originals,marker] : originals);
    const common = tools.slice(0,originals.length);
    const call = async (name, args, ok = true) => {
      const value = await client.callTool({name, arguments:args});
      if (!ok) {
        assert.equal(value.isError,true);
        assert.equal(value.structuredContent, undefined);
        return;
      }
      assert.ok(!value.isError,name);
      assert.deepEqual(value.structuredContent,JSON.parse(value.content[0].text));
      return value.structuredContent;
    };
    for (const [name,inputs] of Object.entries(cases)) {
      for (const args of inputs) await call(name,args);
    }
    assert.deepEqual(wires.slice(0,3).map(w=>w.method),['initialize','notifications/initialized','tools/list']);
    const baselineWires = wires.filter(w=>w.method!=='tools/list');
    assert.equal(baselineWires.length,2 + Object.values(cases).flat().length);
    assert.ok(originalWireSchemas);
    const result = {originalWireSchemas, schemas:digest(JSON.stringify(common)), baselineWires, list:wires[2]};
    if (!on) return result;

    const definition = tools.at(-1);
    assert.deepEqual(definition.inputSchema.required,['chapters','rate','offsetMs']);
    assert.equal(definition.inputSchema.additionalProperties,false);
    assert.equal(definition.outputSchema.additionalProperties,false);
    assert.deepEqual(definition.annotations,{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false});
    const place = args => call(marker,args);
    const sample25 = await place({chapters,rate:'25',offsetMs:30000});
    assert.deepEqual(sample25.placements.map(p=>p.frame),[750,1100,2450,93825]);
    assert.ok(sample25.csv.includes('"Işık, gölge ve renk"'));
    assert.ok(sample25.csv.includes('"""Bir daha"" dedi"'));
    const half = {chapters:'00:00 Test',rate:'25',offsetMs:30020};
    const tie = await place(half);
    assert.deepEqual(tie.placements,[{chapterSeconds:0,frame:751,startSeconds:30.04,deltaMs:20}]);
    const ntsc = await place({chapters:'00:00 Giriş\n00:17 Kahkaha',rate:'29.97',offsetMs:30000});
    assert.deepEqual(ntsc.placements.map(p=>p.frame),[899,1409]);
    assert.equal(ntsc.placements[0].deltaMs,-101/30);
    assert.equal(ntsc.placements[1].deltaMs,409/30);
    assert.equal(Math.round(17*30000/1001) + Math.round(30*30000/1001),1408);
    const rates = {'23.976':[24000,1001],'24':[24,1],'25':[25,1],'29.97':[30000,1001],
      '30':[30,1],'50':[50,1],'59.94':[60000,1001],'60':[60,1]};
    assert.deepEqual([...definition.inputSchema.properties.rate.enum].sort(), Object.keys(rates).sort());
    const group = [];
    for (const [rate,[n,d]] of Object.entries(rates)) {
      const args = {chapters:'00:00 Açılış\r\n00:17 +1 tekrar\r\n01:01:01 "Işık, gölge"\r\n99:59:59 Son',rate,offsetMs:31457};
      const out = await place(args);
      assert.deepEqual([out.fpsNumerator,out.fpsDenominator,out.rate,out.offsetMs,out.count],[n,d,rate,31457,4]);
      assert.ok(out.csv.includes('"\'+1 tekrar"'));
      assert.ok(out.csv.endsWith('\r\n'));
      assert.equal(out.csv.split('\r\n').length,6);
      assert.equal(out.placements.length,4);
      for (const [i,seconds] of [0,17,3661,359999].entries()) {
        const p = out.placements[i];
        const requestedMs = 1000*seconds+31457;
        const frame = Math.round(requestedMs*n/(1000*d));
        assert.equal(p.chapterSeconds,seconds);
        assert.equal(p.frame,frame);
        assert.equal(p.startSeconds,frame*d/n);
        assert.ok(Math.abs(p.deltaMs)<=500*d/n);
        assert.ok(Math.abs(p.deltaMs-(p.startSeconds*1000-requestedMs))<0.000001);
      }
      group.push({rate, csv:digest(out.csv), frames:out.placements.map(p=>p.frame)});
    }
    const lines = k => Array.from({length:k},(_,i)=>'00:'+String(i).padStart(2,'0')+' Take '+i).join('\n');
    const edge = await place({chapters:lines(32),rate:'60',offsetMs:359999999});
    assert.equal(edge.count,32);
    assert.equal(edge.placements.at(-1).frame,21601860);
    const zero = await place({...half,offsetMs:0});
    assert.deepEqual(zero.placements,[{chapterSeconds:0,frame:0,startSeconds:0,deltaMs:0}]);
    const rejected = {
      missingRate:{chapters:half.chapters,offsetMs:0},missingOffset:{chapters:half.chapters,rate:half.rate},
      fractionalMs:{...half,offsetMs:0.5}, negativeOffset:{...half,offsetMs:-1},tooLate:{...half,offsetMs:360000000},
      unsupportedRate:{...half,rate:'29.970'},secondOffset:{...half,panelOffsetMs:1},
      genericCsv:{...half,chapters:'seconds,title\n0,"Intro"'},
      outOfOrder:{...half,chapters:'00:25 End\n00:00 Start'},sameTime:{...half,chapters:'00:00 A\n00:00 B'},
      invalidSeconds:{...half,chapters:'00:60 End'}, longTitle:{...half,chapters:'00:00 '+'X'.repeat(201)},
      tooMany:{...half,chapters:lines(33)}
    };
    const accepts = wires.length - baselineWires.length - 1;
    for (const args of Object.values(rejected)) await call(marker,args,false);
    return {...result,definition,sample25,tie,ntsc,group,accepts,rejected:Object.keys(rejected)};
  } finally {
    await client.close();
  }
}

export async function compare(off,on) {
  const a = await session(off,false);
  const b = await session(on,true);
  assert.equal(a.schemas,b.schemas);
  assert.equal(a.originalWireSchemas,b.originalWireSchemas);
  assert.deepEqual(a.baselineWires,b.baselineWires);
  assert.notEqual(a.list.response,b.list.response);
  return {protocol:'2025-11-25', before:7, preview:8, cases,
    identicalCalls:a.baselineWires.length-2, originalList:a.list, ...b};
}

async function usageContract(dest) {
  const {default:worker} = await import(new URL('src/worker.js',dest));
  const points = [];
  const keys = [];
  const env = {
    RATE_LIMITER:{limit:async arg => {keys.push(arg); return {success:true};}},
    USAGE:{writeDataPoint:p=>points.push(p)}
  };
  const invoke = async chapters => {
    const request = new Request('http://127.0.0.1/mcp',{
      method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream'},
      body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',
        params:{name:marker,arguments:{rate:'25',offsetMs:30020,chapters}}})
    });
    const response = await worker.fetch(request,env);
    assert.equal(response.status,200);
    return (await response.json()).result;
  };
  assert.equal((await invoke(chapters)).structuredContent.count,4);
  const rejected = await invoke('00:17 Demo end\n00:01 Demo start');
  assert.equal(rejected.isError,true);
  assert.ok(!JSON.stringify(rejected).includes('Demo'));
  assert.deepEqual(points,['ok','error'].map(tag=>({blobs:['tool',marker,tag],doubles:[1]})));
  env.USAGE.writeDataPoint = () => {throw Error('Counter unavailable');};
  assert.equal((await invoke(chapters)).structuredContent.count,4);
  assert.deepEqual(keys,Array(3).fill({key:'flyz-mcp-public-v1'}));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dest = await prepare();
  await usageContract(dest);
  const preview = await import(new URL('scripts/local-http.js',dest));
  const a = await localServer();
  try {
    const b = await preview.localServer();
    try {
      console.log(JSON.stringify(await compare(a.url,b.url),null,2));
    } finally { b.close(); }
  } finally { a.close(); }
}
