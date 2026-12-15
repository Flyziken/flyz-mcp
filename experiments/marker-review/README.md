# A point and a range at the same frame

A marker at 44 seconds **and** a subtitle from 44 to 46 seconds can both be intentional. A title and a start time are not enough to decide which one to discard. This is an **offline decision experiment**, not a new public tool or a Premiere integration.

```sh
node verify.mjs
```

Run from this directory with Node 24. No packages or network are required. The checks cover 24 synthetic reviews, duplicate ID rejection and five fixture digests. They do not run the app, SDK or Premiere.

## Review policy

Feed `review` all incoming rows in their original order, after explicit edits and exclusions, **before** an importer drops duplicates. Preserve unique temporary row IDs. Use a checked local target snapshot, not the incoming rows as evidence of what already exists. A reported zero with no confirmed duration reading stays unknown.

- `HOLD`: pause for an editor decision. Show both sources, exact seconds, nearest zero-based frame, duration, marker type, and whether the other row is queued or already on the sequence. Report **pairs** separately from skipped or excluded rows.
- `REVIEW_ONLY`: no unresolved collision in this narrow check. This is not authorization to write. Neither result contains an import plan.
- When the editor wants both, try an explicit new name for one, then review again. To keep only one, exclude only the other row. Never sort to force a winner, auto-rename, widen an importer's tolerance, or substitute a point for an unobserved duration.
- For multi-file selection pass `sourceOrder` with `submitted`, `queued` and `pending` arrays of temporary IDs. Mapping still pending, an omitted input, or a changed queue order stops the review. Do not rely on file-picker order to express priority.
- The local adapter must check source rate, applied offsets and snapshot freshness. Pass unresolved conditions as `sourceIssues`. Rebuild on any change before considering an import. Never send the target, project, or private titles to a public MCP.

Only 25 and 30000/1001 fps are in scope. The experiment flags equal labels within 0.1 ms or on the same nearest frame. Different labels at the same instant remain visible separately. Half-frame boundaries need confirmation. This is a small pairwise check, not a full timeline validator.

## Reproduce the scenario

These fictional files are safe to inspect offline. A and D are independent inputs. B is the ordinary chapter conversion. C and E are outputs from the [opt-in pilot](https://github.com/Flyziken/flyz-mcp/pull/6) with `offsetMs: 20000`. No active service is needed.

| Fixture | Panel start | Expectation |
|---|---:|---|
| A-clip.txt | 20 s | Intro at 20 s and First flight at 44 s |
| B-generic.csv | 20 s | Map seconds and title. Same point positions as A |
| C-pilot25.csv | 0 s | Two Comment points at frames 500 and 1100 |
| D-range.srt | 0 s | First flight at 44 s, duration 2 s |
| E-pilot2997.csv | 0 s | Separate 30000/1001 target, frames 599 and 1319 |

Use fine adjustment zero. At 25 fps compare C then D against D then C on separate blank, disposable sequences. If the point and range compete, **stop before import**. Explicitly changing the point to “First flight [point]” should leave three distinct rows including Intro. For B and D compare a single selection with mapping B first and adding D later. Record actual queue order, not just the order selected. At 30000/1001 compare A against E separately: the nearest frames can agree while elapsed seconds differ.

**Native validation is pending.** To pass, verify name, position, duration and type on the timeline and in a fresh sequence export, then preview the same resolved input again with zero additional writes. Verify each supported host independently. A queued list export alone is not evidence.
