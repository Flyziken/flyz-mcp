import test from 'node:test';
import assert from 'node:assert/strict';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import {localServer} from '../scripts/local-http.js';
test('official JS client, stateless Streamable HTTP',async t=>{
 const local=await localServer();
 const client=new Client({name:'flyz-test',version:'1.0'});
 t.after(async()=>{await client.close();local.close()});
 const transport=new StreamableHTTPClientTransport(new URL(local.url));
 await client.connect(transport);
 assert.equal(transport.protocolVersion,'2025-11-25');
 const {tools}=await client.listTools();
 const samples={
   search_projects:{query:'testing'},get_project:{id:'fixturekit'},
   fixturekit_audit_example:{sample:'json-clean'},
   synthetic_recovery_scenario:{kind:'http503'},
   timecode_to_frames:{timecode:'01:00:00;00',rate:'29.97',dropFrame:true},
   chapters_to_csv:{chapters:'00:00 Start'},
   validate_youtube_chapters:{chapters:'00:00 Intro\n00:10 Main\n00:20 End',durationSeconds:30}
 };
 assert.deepEqual(tools.map(t=>t.name).sort(),Object.keys(samples).sort());
 for(const tool of tools){
   assert.equal(tool.outputSchema.type,'object');
   assert.equal(tool.inputSchema.additionalProperties,false);
   const r=await client.callTool({name:tool.name,arguments:samples[tool.name]});
   assert.ok(!r.isError,tool.name+': '+r.content[0].text);
   assert.deepEqual(r.structuredContent,JSON.parse(r.content[0].text));
   if(tool.name==='timecode_to_frames')assert.equal(r.structuredContent.frames,107892);
 }
 const r=await client.callTool({name:'timecode_to_frames',arguments:{timecode:'00:00:00:30',rate:'25'}});
 assert.equal(r.isError,true);
});
