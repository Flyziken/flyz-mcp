import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import {z} from "zod";
import {projects,searchProjects,catalogDate} from "./catalog.js";
import {timecodeToFrames,chaptersToCsv,validateYoutubeChapters,failureScenario,rateNames} from "./core.js";
import {fixtureExample,demoExamples} from "./fixture-demo.js";
const annotations={readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false};
const result=value=>({structuredContent:value,content:[{type:"text",text:JSON.stringify(value)}]});
const safe=fn=>async args=>{try{return result(fn(args));}catch(e){return {isError:true,content:[{type:"text",text:e.message}]};}};
const text=z.string();
const count=z.number().int().nonnegative();
const project={
 id:text,name:text,tags:z.array(text),url:text.url(),status:text,summary:text,
 repo:text.url().optional(),quickstart:text.url().optional()
};
const step=z.object({
 advance_ms:count.optional(),
 response:z.object({status:count,temperature:z.number().optional()}),
 expected:z.object({status:text,temperature:z.number().optional()})
});
const outputs={
 search_projects:{asOf:text,projects:z.array(z.object(project))},
 get_project:{asOf:text,...project},
 fixturekit_audit_example:{
   sample:z.record(z.string(),z.unknown()),expectedExitCode:count,expectedRules:z.array(text),
   synthetic:z.literal(true),fixturekitVersion:text,note:text,guide:text.url()
 },
 synthetic_recovery_scenario:{
   synthetic:z.literal(true),format:text,
   events:z.array(z.object({atMs:count,status:count.optional(),error:text.optional()})),
   expected:z.array(text),guide:text.url(),
   manifest:z.object({schema_version:z.literal(1),steps:z.array(step)}).optional()
 },
 timecode_to_frames:{frames:count,seconds:z.number(),rate:text,dropFrame:z.boolean()},
 chapters_to_csv:{csv:text,count,format:text},
 validate_youtube_chapters:{count,status:z.enum(["valid","invalid","incomplete"]),lastDurationChecked:z.boolean(),issues:z.array(text),note:text}
};
export function makeServer(usage){
 const server=new McpServer({name:"flyz-mcp",version:"0.1.1"},{maxToolInputElements:32,instructions:"Free deterministic developer and creator tools. Do not send real diagnostics, HAR files, secrets or personal data. FixtureKit demos use fixed synthetic samples only."});
 function tool(name,description,inputSchema,fn){
   const handler=safe(fn);
   server.registerTool(name,{
     description,inputSchema:z.object(inputSchema).strict(),
     outputSchema:z.object(outputs[name]).strict(),annotations
   },async args=>{
     const response=await handler(args);
     // Only names supplied at registration, never caller-provided labels.
     try{
       usage?.writeDataPoint({blobs:["tool",name,response.isError?"error":"ok"],doubles:[1]});
     }catch{ /* Counters are optional and must not interrupt tool calls. */ }
     return response;
   });
 }
 tool("search_projects","Find public Flyz projects by task or keyword. Status is a dated snapshot.",{query:z.string().max(120)},({query})=>({asOf:catalogDate,projects:searchProjects(query)}));
 tool("get_project","Get public links and status for a Flyz product.",{id:z.enum(projects.map(p=>p.id))},({id})=>({asOf:catalogDate,...projects.find(p=>p.id===id)}));
 tool("fixturekit_audit_example","Show documented expected results for fixed synthetic JSON or HAR examples. No live audit or uploads.",{sample:z.enum(Object.keys(demoExamples))},({sample})=>fixtureExample(sample));
 tool("synthetic_recovery_scenario","Generate a FixtureKit offline replay manifest for http503. Timeout and disconnect are illustrative only. No live network calls.",{kind:z.enum(["timeout","disconnect","http503"])},({kind})=>failureScenario(kind));
 tool("timecode_to_frames","Convert SMPTE timecode to frame count and exact-rate seconds. Supports drop-frame 29.97/59.94.",{timecode:z.string().max(11),rate:z.enum(rateNames),dropFrame:z.boolean().default(false)},({timecode,rate,dropFrame})=>timecodeToFrames(timecode,rate,dropFrame));
 tool("chapters_to_csv","Convert timestamped chapters to generic seconds/title CSV. Do not submit private content.",{chapters:z.string().max(16000)},({chapters})=>chaptersToCsv(chapters));
 tool("validate_youtube_chapters","Check chapter timing, not YouTube eligibility. Supply total video duration to check the last chapter. Use public titles only.",{chapters:z.string().max(16000),durationSeconds:z.number().finite().positive().optional()},({chapters,durationSeconds})=>validateYoutubeChapters(chapters,durationSeconds));
 return server;
}
