// No external traffic. Two ephemeral local workerd instances; the same tests
// run through each transport. Never deploys or uses remote bindings.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {build, version} from 'esbuild';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {compare} from './verify.js';
import {prepare} from './prepare.js';

const root = new URL('../../',import.meta.url);
const config = JSON.parse(await readFile(new URL('wrangler.jsonc',root),'utf8'));
const {name,...quota} = config.ratelimits[0];
const {binding,...dataset} = config.analytics_engine_datasets[0];
let outbound = 0;
async function local(dir, preview) {
  const built = await build({
    absWorkingDir:fileURLToPath(root), entryPoints:[fileURLToPath(new URL('src/worker.js',dir))],
    bundle:true, write:false, platform:'browser', format:'esm', target:'es2022',
    external:['node:*'], conditions:['workerd','worker','browser'], minify:true,
    define:{'process.env.NODE_ENV':'"production"'}
  });
  const script = built.outputFiles[0].text;
  assert.equal(script.includes('chapters_to_marker_shuttle_csv'),preview);
  const mf = new Miniflare(convertV4MiniflareOptions({
    host:'127.0.0.1', port:0, workers:[{
      name:'flyz-marker-local',modules:true,script,
      compatibilityDate:config.compatibility_date,compatibilityFlags:config.compatibility_flags,
      ratelimits:{[name]:quota},analyticsEngineDatasets:{[binding]:dataset},
      outboundService:() => {outbound++; return new Response('Disabled',{status:503});}
    }]
  }));
  const url = new URL('/mcp',await mf.ready).href;
  return {url,mf,bundle:{bytes:Buffer.byteLength(script),sha256:createHash('sha256').update(script).digest('hex')}};
}

const a = await local(root,false);
try {
  const b = await local(await prepare(),true);
  try {
    const proof = await compare(a.url,b.url);
    const python = process.argv.includes('--python') ?
      JSON.parse(execFileSync('python3',['-B',fileURLToPath(new URL('./python_smoke.py',import.meta.url)),b.url],
        {encoding:'utf8',timeout:30000})) : null;
    if (python) assert.equal(python.csv,createHash('sha256').update(proof.ntsc.csv).digest('hex'));
    assert.equal(outbound,0);
    console.log(JSON.stringify({
      esbuild:version,original:a.bundle,preview:b.bundle,outbound,python,proof
    },null,2));
  } finally { await b.mf.dispose(); }
} finally { await a.mf.dispose(); }
