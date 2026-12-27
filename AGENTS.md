# AGENTS.md - flyz-mcp

Flyz MCP: a public, account-free Model Context Protocol server (Streamable HTTP,
`https://mcp.flyz.dev/mcp`) running as a Cloudflare Worker. Tools cover video timecode
math, chapter-list checks and fictional IoT fixture/outage generation.

## Setup, test, run (from package.json / CI)

Node 24 + npm (`engines.node >= 22.19.0`), ES modules (`"type": "module"`).

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test                     # node --test test/core.test.js test/product.test.js
npm run test:integration     # node --test test/mcp.test.js test/clients.test.js
npm run check                # wrangler deploy --dry-run --outdir dist
npm run dev                  # wrangler dev --local -> http://127.0.0.1:8787/mcp
python scripts/verify_fixture_examples.py   # also run in CI
```

Verification note: `npm test` was run with an incomplete `node_modules` (slow `npm ci`
on this host); core tests passed, `product.test.js` needs the full install.

## Layout

- `src/` - `worker.js` (Worker entry), `server.js`, `core.js` (pure tool logic),
  `catalog.js`, `fixture-demo.js`.
- `test/` - `node:test` suites (unit: core/product; integration: mcp/clients).
- `scripts/` - local HTTP server, smoke client, benchmarks, replay/fixture verifiers.
- `docs-worker/` - separate static docs Worker (`node generate.mjs && node --test worker.test.mjs`);
  deployment is a manual operator step, see its README.
- `docs/registry.md`, `server.json` - MCP registry metadata. `wrangler.jsonc` - Worker config.

## Conventions

- Plain JavaScript ESM, no build step, no TypeScript. Tests use `node:test`.
- Keep core logic pure in `core.js`; transport lives in `server.js`/`worker.js`.
- No accounts, API keys or outbound network calls from tools; one MCP message per POST.
- Never commit `.dev.vars*`, `.env*`, `.wrangler/` or `dist/` (git-ignored).
- Do not deploy (`wrangler deploy`) or change routes/DNS from an agent session.

## Hard rules

- Never commit secrets, tokens, credentials, `.env` files or private keys.
- Never push to `main`; never force-push; never merge your own PR.
- Work on a branch named `card/<id>` and open the pull request as a **draft**.
- Do not delete or rewrite history; keep changes scoped to the card.
