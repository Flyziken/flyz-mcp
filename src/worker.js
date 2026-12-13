import {WebStandardStreamableHTTPServerTransport} from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import {makeServer} from "./server.js";
import {projects} from "./catalog.js";

const MAX=65536;
const destinations=new Map(projects.map(({id,url})=>{
  const target=new URL(url);
  if(target.protocol!=="https:" || !target.hostname.endsWith(".flyz.dev") ||
     target.username || target.password || target.port || target.pathname!=="/" ||
     target.search || target.hash) throw Error("Catalog destination is not a public product root");
  return ["/go/"+id,{id,url}];
}));

// Separate per-location budgets for MCP and redirects. Never key by caller identity.
const MCP_QUOTA_KEY="flyz-mcp-public-v1";
const REDIRECT_QUOTA_KEY="flyz-redirect-public-v1";
async function quota(env,key){
  try{
    const limit=await env.RATE_LIMITER.limit({key});
    if(!limit.success)return new Response("Busy",{status:429,headers:{"Retry-After":"60"}});
  }catch{return new Response("Service unavailable",{status:503});}
}

async function visit(request,url,env){
  if(request.method!=="GET")return new Response(null,{status:405,headers:{Allow:"GET"}});
  if(url.search)return new Response("No query parameters",{status:400});
  const target=destinations.get(url.pathname);
  if(!target)return new Response("Not found",{status:404});
  const limit=await quota(env,REDIRECT_QUOTA_KEY);
  if(limit)return limit;
  try{
    env.USAGE?.writeDataPoint({blobs:["product",target.id,"redirect"],doubles:[1]});
  }catch{ /* Optional telemetry cannot block a visit. */ }
  return new Response(null,{status:302,headers:{
    Location:target.url,"Cache-Control":"no-store","Referrer-Policy":"no-referrer"
  }});
}

export default {async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==="/health"&&request.method==="GET")return Response.json({status:"ok",version:"0.1.3"});
  if(url.pathname.startsWith("/go/"))return visit(request,url,env);
  if(url.pathname!=="/mcp")return new Response("Not found",{status:404});
  if(request.headers.has("Origin"))return new Response("Browser origins not supported",{status:403});
  if(request.method!=="POST")return new Response(null,{status:405,headers:{Allow:"POST"}});
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type")||""))return new Response("JSON required",{status:415});
  if(Number(request.headers.get("content-length")||0)>MAX)return new Response("Too large",{status:413});
  const limit=await quota(env,MCP_QUOTA_KEY);
  if(limit)return limit;
  const reader=request.body?.getReader();
  if(!reader)return new Response("Body required",{status:400});
  let parsed;
  try{
    const chunks=[];
    let size=0;
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      size+=value.byteLength;
      if(size>MAX){
        await reader.cancel();
        return new Response("Too large",{status:413});
      }
      chunks.push(value);
    }
    parsed=JSON.parse(await new Blob(chunks).text());
  }catch{return new Response("Invalid JSON",{status:400});}
  // Streamable HTTP carries exactly one JSON-RPC message per POST.
  if(parsed===null || typeof parsed!=="object" || Array.isArray(parsed)){
    return Response.json({jsonrpc:"2.0",id:null,error:{
      code:-32600,message:"Expected one JSON-RPC message per POST"
    }},{status:400,headers:{"Cache-Control":"no-store"}});
  }
  const server=makeServer(env.USAGE);
  const transport=new WebStandardStreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true});
  await server.connect(transport);
  try{return await transport.handleRequest(request,{parsedBody:parsed});}
  finally{await server.close();}
}};
