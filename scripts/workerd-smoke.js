import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {execFile} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {promisify} from 'node:util';
const config=JSON.parse(readFileSync('wrangler.jsonc','utf8'));
const {name,...quota}=config.ratelimits[0];
const {binding,...dataset}=config.analytics_engine_datasets[0];
const mf=new Miniflare(convertV4MiniflareOptions({host:'127.0.0.1',port:0,workers:[{
 name:config.name,modules:true,scriptPath:'dist/worker.js',
 compatibilityDate:config.compatibility_date,compatibilityFlags:config.compatibility_flags,
 ratelimits:{[name]:quota},analyticsEngineDatasets:{[binding]:dataset}
}]}));
try{
 const url=new URL('/mcp',await mf.ready);
 console.log(url.href);
 console.log((await promisify(execFile)(process.argv[2]||'python3',['-B','scripts/smoke_client.py',url.href],{timeout:20000})).stdout);
}finally{await mf.dispose()}
