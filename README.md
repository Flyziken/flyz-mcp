# Flyz MCP

Turn a drop-frame label into an exact frame number, check a chapter list before publishing, or generate a fictional thermostat outage to replay offline. No account or API key required. No connection to a real device or editing project.

**Public Streamable HTTP endpoint:** `https://mcp.flyz.dev/mcp` · [Setup and offline playground](https://flyz.dev/mcp/). Verified with the official TypeScript SDK 1.32.2 and Python SDK 1.29.0 using MCP 2025-11-25. Registry listings are not yet published.

## Try it locally

Use Node 24 and npm. Install from the lockfile:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run test:integration
npm run check
npm run dev
```

Set your MCP client's **Streamable HTTP** URL to `http://127.0.0.1:8787/mcp` (or the port shown by Wrangler). Use a local client; a cloud-hosted client cannot reach your loopback address. This is a stateless JSON-response transport, not legacy SSE or stdio. Requests carrying an Origin header are rejected, including direct browser calls. No GET event stream is provided.

Try asking your agent:

> Convert 01:00:00;00 at 29.97 drop-frame to frames using Flyz. Then check chapters Intro at 00:00, Process at 00:12, Credits at 00:25 for a 33-second video.

Expect **107,892 frames** and an invalid final chapter: 8 seconds instead of at least 10. Here are the exact arguments:

```json
{"timecode":"01:00:00;00","rate":"29.97","dropFrame":true}
```

```json
{"chapters":"00:00 Intro\n00:12 Process\n00:25 Credits","durationSeconds":33}
```

## Tools

All tools are read-only and deterministic. Successful results include structured JSON and the same data as text.

| Tool | What it does |
| --- | --- |
| `timecode_to_frames` | Zero-based SMPTE labels, hours 00–23. Use a string rate: 23.976, 24, 25, 29.97, 30, 50, 59.94 or 60. Fractional rates use 24000, 30000 or 60000 over 1001. Use a semicolon and set `dropFrame: true` only at 29.97 or 59.94. |
| `validate_youtube_chapters` | Checks [manual chapter timing](https://support.google.com/youtube/answer/9884579): first at zero, at least three, ascending, each at least ten seconds. Without `durationSeconds`, an otherwise valid list is incomplete. Does not determine channel eligibility. |
| `chapters_to_csv` | Generic seconds/title CSV, not a native Premiere format. Uses increasing times, quotes fields and prefixes formula-like titles with an apostrophe. |
| `fixturekit_audit_example` | Returns a fixed fictional sample and expected local audit findings. Select `json-clean`, `json-finding`, `har-masked` or `har-unmasked`. No live auditing or file uploads. |
| `synthetic_recovery_scenario` | Use `{"kind":"http503"}` for a four-step [FixtureKit](https://github.com/Flyziken/fixturekit) climate manifest. The timeout and disconnect choices are illustrative only. |
| `search_projects` | Finds dated Flyz product entries by public keyword. Empty query lists all. |
| `get_project` | Returns public links and a snapshot, not a live release check. Example: `{"id":"fixturekit"}`. |

Both chapter tools take one `MM:SS Title` or `HH:MM:SS Title` per line. Limit: 200 chapters, 200 characters per title and 16,000 characters total. No automatic sorting or invented chapters.

## Privacy and limits

- Calling a hosted tool sends the supplied arguments to that host. **Use public or fictional text only.** Never send secrets, personal data, diagnostics, actual HAR files or unreleased titles. Keep sensitive work local. There are no user-provided fetch URLs, filesystem tools or remote shell operations.
- This code does not log payloads or set cookies. Worker observability is disabled in the included configuration. Network providers and your client can still process request metadata under their own policies.
- Production has the optional Analytics Engine binding configured. Where the binding is enabled, each executed handler records its registered tool name, success/error and a count. No arguments, IP, referrer, user ID or search string are added. The optional `GET /go/<product-id>` links count a redirect to a fixed public product homepage, **not** a unique user, installation or conversion. Catalog lookups do not count as visits. Use the direct product URLs to skip the redirect.
- For a self-hosted instance without these counters, omit `analytics_engine_datasets` in the Worker configuration. Only following a redirect link triggers a product visit event.
- Requests are capped at 64 KiB. The MCP endpoint accepts one JSON-RPC message per POST, not batches. MCP and product redirects use separate, approximate quotas of 300 eligible requests per minute each per Cloudflare location. Callers still share the quota for each category; there is no per-person identifier or exact global limit. A full bucket returns HTTP 429 with Retry-After; unavailable quota binding returns 503. For your own deployment, verify that the namespace is unused before assigning it.

## Reproduce local checks

The official TypeScript SDK 1.32.2 client exercises all seven tools and a tool error over loopback. For an independent Python 3.12 check against the built Worker, install the [MCP Python SDK](https://github.com/modelcontextprotocol/python-sdk) in an isolated environment:

```sh
python -m pip install mcp==1.29.0
npm run check
node scripts/workerd-smoke.js python
node scripts/bench.js
```

The local SDK checks negotiated [MCP 2025-11-25](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports). They do not certify newer revisions or named desktop applications. The benchmark only measures small in-process requests.

In a separate Python environment, run the real FixtureKit Alpha 10 CLI against all four fixed audit examples:

```sh
python -m pip install --only-binary=:all: --require-hashes -r scripts/fixturekit-qa.txt
python scripts/verify_fixture_examples.py
```

Optional replay requires a trusted FixtureKit source checkout with the offline scenario examples, not just the wheel. Install the checkout's pinned offline dependencies in that environment, then verify the generated manifest:

```sh
python -m pip install --only-binary=:all: --require-hashes -r ../fixturekit/examples/scenario/requirements-offline.txt
python scripts/verify_replay.py ../fixturekit
```

Expected: four observations over 31 virtual seconds with no differences. The public Worker never runs Python or reads a checkout.

## Distribution

[Registry metadata and release checklist](docs/registry.md).

## License

Original Flyz MCP code: [Apache-2.0](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for the upstream examples and dependencies. Brand names and logos are not licensed for endorsement.
