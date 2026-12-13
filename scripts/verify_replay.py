"""Use only a reviewed, trusted local FixtureKit source checkout."""
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

source = Path(sys.argv[1]).resolve(strict=True)
manifest = subprocess.check_output([
    "node", "--input-type=module", "-e",
    "import {failureScenario} from './src/core.js';"
    "console.log(JSON.stringify(failureScenario('http503').manifest))"
])
with TemporaryDirectory() as root:
    path = Path(root) / "generated.json"
    path.write_bytes(manifest)
    data = json.loads(subprocess.check_output([
        sys.executable, "-B", "-m", "examples.scenario.offline_regression",
        "--manifest", str(path)
    ], cwd=source, timeout=15))
    assert data["status"] == "pass"
    result = data["scenarios"][0]
    assert result["observations"] == 4 and result["virtual_elapsed_ms"] == 31000
    print(result)
