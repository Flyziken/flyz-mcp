import json, subprocess, sys, tempfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
raw=subprocess.check_output(['node','--input-type=module','-e','import {demoExamples} from "./src/fixture-demo.js";console.log(JSON.stringify(demoExamples))'],cwd=root,text=True)
with tempfile.TemporaryDirectory() as tmp:
 for name,example in json.loads(raw).items():
  path=Path(tmp)/('demo.har' if name.startswith('har') else 'demo.json')
  path.write_text(json.dumps(example['sample']),encoding='utf-8')
  r=subprocess.run([sys.executable,'-m','iot_fixturekit.audit',str(path)],capture_output=True,text=True)
  assert r.returncode==example['expectedExitCode'],(name,r.returncode)
  assert sorted(x['rule'] for x in json.loads(r.stdout)['findings'])==sorted(example['expectedRules']),name
  assert 'DEMO_VALUE' not in r.stdout+r.stderr and 'SYNTHETIC_ONLY' not in r.stdout+r.stderr,name
  print(name,'PASS')
