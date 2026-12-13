// Local diagnostic only; no network, no parallel load or production estimates.
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
const env={RATE_LIMITER:{limit:async()=>({success:true})}};
const calls=[
 ['tools/list',{}],
 ['tools/call',{name:'timecode_to_frames',arguments:{rate:'25',timecode:'01:00:00:00'}}],
 ['tools/call',{name:'chapters_to_csv',arguments:{chapters:Array.from({length:200},(_,i)=>Math.floor(i/60)+':'+String(i%60).padStart(2,'0')+' Title').join('\n')}}]
];
for(const [method,params] of calls){
 const times=[];
 let bytes=0;
 for(let i=0;i<21;i++){
   const request=new Request('http://localhost/mcp',{method:'POST',headers:{
     'content-type':'application/json',accept:'application/json, text/event-stream'
   },body:JSON.stringify({jsonrpc:'2.0',method,params,id:1})});
   const start=performance.now();
   const response=await worker.fetch(request,env);
   const body=await response.text();
   if(i)times.push(performance.now()-start);
   assert.equal(response.status,200);
   const payload=JSON.parse(body);
   assert.ok(payload.result && !payload.result.isError);
   bytes=Buffer.byteLength(body);
   assert.ok(bytes<65536);
 }
 times.sort((a,b)=>a-b);
 console.log(params.name||method,'n=20, ms p50',times[9].toFixed(2),'p95',times[18].toFixed(2),'bytes',bytes);
}
