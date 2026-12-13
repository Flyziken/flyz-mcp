// Integration adapter only. Production uses the Web Standard Worker directly.
import {createServer} from 'node:http';
import {Readable} from 'node:stream';
import {pathToFileURL} from 'node:url';
import worker from '../src/worker.js';

export async function localServer(){
 const server=createServer(async(req,res)=>{
   const init={method:req.method,headers:req.headers};
   if(!['GET','HEAD'].includes(req.method)){
     init.body=Readable.toWeb(req);
     init.duplex='half';
   }
   const request=new Request('http://127.0.0.1'+req.url,init);
   const result=await worker.fetch(request,{RATE_LIMITER:{limit:async()=>({success:true})}});
   res.writeHead(result.status,Object.fromEntries(result.headers));
   res.end(Buffer.from(await result.arrayBuffer()));
 });
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
 return {url:'http://127.0.0.1:'+server.address().port+'/mcp',close:()=>server.close()};
}
if(import.meta.url===pathToFileURL(process.argv[1]).href)console.log((await localServer()).url);
