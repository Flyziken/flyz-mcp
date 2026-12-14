# Frame-aligned chapter markers · local experiment

Use `chapters_to_csv` when a generic two-column file is enough. Use a local
editor for private material. This optional tool is for **public or synthetic**
chapter text when placing a section after a known intro. It supplies the CSV
as a string. It never opens a file, imports markers or contacts Premiere.

## Example

Call `chapters_to_marker_shuttle_csv` with all three fields:

```json
{
  "chapters": "00:00 Intro\n00:17 Laugh",
  "rate": "29.97",
  "offsetMs": 30000
}
```

Save the **decoded** `structuredContent.csv` as UTF-8, not the JSON wrapper.
Use a duplicate sequence at the same rate. Leave start and fine adjustment at
**zero** in Marker Shuttle: the offset is already baked into the file. Markers
are zero-duration comments with second-based positions, not SMPTE labels.

At 30000/1001 fps the preview is:

| Source seconds | Requested seconds | Frame (from 0) | Placed seconds | Delta (ms) |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 30 | 899 | 29.996633… | −3.367 |
| 17 | 47 | 1409 | 47.013633… | +13.633 |

Converting the two durations to frames separately would give 899 + 509 = 1408.
Round **once**: for rate n/d, frame = floor((1000 × seconds + offsetMs) × n /
(1000 × d) + 1/2). Positive delta means later. A half-frame goes forward:
30,020 ms at 25 fps becomes frame 751 (30.040 seconds), not frame 750.

## Scope

- 1–32 non-empty lines in strictly rising order, maximum 4,096 JS string
  units total, one title per line (1–200). Use MM:SS or HH:MM:SS and a
  space. No input CSV, URLs to fetch, projects, media or file paths needed.
  This narrower pilot budget is deliberate. The generic tool stays intact.
- Required integer `offsetMs` from 0 through 359999999. Set it to 0 if the
  input is already absolute. No automatic offset inference.
- Required string `rate`: 23.976, 24, 25, 29.97, 30, 50, 59.94 or 60. The
  three fractional labels map to 24000, 30000 or 60000 divided by 1001.
- Uses the existing public chapter validator, spreadsheet-prefix protection
  and title quoting. Prefix protection can leave a visible apostrophe. CSV v1
  retains quoted titles; the positions array has no duplicate title field.
- Local opt-in does not change the normal Worker, dependency lockfile, tool
  catalogue or registry. The loopback adapter uses a stub rate limiter. Usage
  tests record only tool name, status and unit count, never caller text.
  Public callers must not submit private titles, personal data or secrets.
- Not an endorsement of native Premiere compatibility. No private product
  code is required. Native tests, independent review, release and deployment
  decisions are separate.

## Repeat from the project root

Use Node 24 with the dependencies pinned in the project's lockfile. The
browser-free tests use installed packages and localhost only.

```sh
node experiments/marker-shuttle/verify.js
node experiments/marker-shuttle/workerd.js
# Optional second client: have mcp==1.29.0 available in python3
node experiments/marker-shuttle/workerd.js --python
# Optional interactive preview: prints a temporary 127.0.0.1 URL
node experiments/marker-shuttle/prepare.js --serve
```

`prepare.js` copies the original Worker, catalogue and loopback adapter
byte-for-byte into this experiment's ignored `dist/`. Its only new entry is
a re-export of the preview factory, which calls the unmodified base factory
before appending the eighth tool. No public request header, parameter or
environment flag can turn it on. The normal entry remains `src/worker.js`.

The JS checks compare seven definitions before and after SDK normalization,
the initialization exchange, and the status and exact body hashes for 17
unchanged calls. The list itself must differ by exactly the appended tool.
Both success and rejection cases are exercised for the new tool. The
workerd test uses the locked esbuild, Miniflare and workerd packages with
local-only bindings, not the production build or a live endpoint.
