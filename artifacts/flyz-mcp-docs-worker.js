// generated.mjs
var html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Flyz MCP | Timecode, chapters and synthetic fixtures</title><meta name="description" content="Explore drop-frame timecode, chapter CSV and synthetic FixtureKit examples. Read the Flyz MCP catalogue and setup for VS Code and Claude Code."><link rel="canonical" href="https://flyz.dev/mcp/"><meta property="og:title" content="Flyz MCP | Timecode, chapters and synthetic fixtures"><meta property="og:description" content="Explore drop-frame timecode, chapter CSV and synthetic FixtureKit examples. Read the Flyz MCP catalogue and setup for VS Code and Claude Code."><meta property="og:type" content="website"><meta property="og:url" content="https://flyz.dev/mcp/"><meta name="theme-color" content="#1d1f23"><meta name="referrer" content="no-referrer"><style>
      :root{color-scheme:dark;--chrome:#1d1f23;--chrome-2:#26292e;--line:#3a3e45;--ink:#e6e4df;--ink-dim:#b6b9c0;--lav:#a9aaff;--rec:#ff4a3d;--video:#9a9cf5;--ai:#5ee2c9;--paper:#d6d4cf;--dark:#121316;--mono:"IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace;font:100%/1.5 "Archivo","Helvetica Neue",Arial,sans-serif;background:var(--chrome);color:var(--ink)}
      *{box-sizing:border-box}body,h1,h2,h3,p,ul,pre,figure,dl,dd{margin:0}body{overflow-wrap:anywhere}
      a{color:inherit;text-decoration-thickness:1px;text-underline-offset:4px}
      a:hover{text-decoration-thickness:2px}a:focus-visible,button:focus-visible,summary:focus-visible{outline:3px solid var(--lav);outline-offset:4px}
      .paper :focus-visible{outline-color:#121316}.skip{position:absolute;left:8px;top:-200px;background:var(--ink);color:var(--dark);padding:.6rem;z-index:2}.skip:focus{top:8px}
      header,footer,nav,.bar,.controls,.identity{display:flex;align-items:center;flex-wrap:wrap;gap:.6rem 1.25rem}
      header,footer,.bar{justify-content:space-between}header,footer{border-block-end:1px solid var(--line);padding:.7rem clamp(1rem,5vw,5rem)}
      header a,footer a{display:inline-flex;min-height:44px;align-items:center;text-decoration:none}header a:hover,footer a:hover{text-decoration:underline}
      .logo,h1,h2,h3,.frames{font-weight:850;font-stretch:118%;letter-spacing:-.035em;line-height:1.02}.logo{font-size:1.5rem}
      .identity span{border-inline-start:1px solid #686c74;padding-inline-start:1rem}nav,.muted,footer,.bar,figcaption{font-size:.94rem;color:var(--ink-dim)}
      .shell{max-width:88rem;margin:auto;padding:clamp(2.5rem,6vw,6rem) clamp(1rem,5vw,5rem)}
      .hero,.piece{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,6fr);gap:clamp(1.6rem,5vw,5rem)}
      .hero{align-items:center}h1{font-size:clamp(3.4rem,7.1vw,7.6rem)}h2{font-size:clamp(2.25rem,4.7vw,4.5rem)}h3{font-size:1.35rem}
      p{max-width:40ch;margin-top:1rem}.intro{font-size:clamp(1.12rem,1.65vw,1.42rem);line-height:1.38}
      .hero .muted{border-left:3px solid var(--ai);padding-left:.8rem}.hero .muted a{display:inline-block}
      figure{background:#16181c;min-width:0;border:1px solid #50545c}.bar{padding:.8rem 1.25rem;border-bottom:1px solid var(--line)}
      .console{padding:clamp(1rem,3vw,2rem)}.controls{gap:.45rem;margin-bottom:1.3rem}
      button{font:inherit;color:inherit;cursor:pointer;background:var(--chrome-2);border:1px solid #818690;border-radius:2px;padding:.45rem .78rem;min-height:44px}
      button[aria-pressed=true]{background:var(--video);color:#121316;border-color:var(--video);box-shadow:inset 0 -3px 0 #333566;font-weight:700}
      button:hover{border-color:white}.screen{display:grid;gap:.35rem}
      code,pre,.tc,.rate,.track,.frames{font-family:var(--mono);font-variant-numeric:tabular-nums}
      .tc{color:var(--ai);font-size:clamp(1.35rem,2.6vw,2.53rem)}.result{display:flex;flex-wrap:wrap;align-items:baseline;gap:.6rem}
      .frames{font-size:clamp(2.4rem,5.3vw,5rem);letter-spacing:-.065em}
      .track{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:end;margin:1.1rem 0 1rem;gap:.65rem;font-size:.84rem}
      .track b{line-height:2.3rem;font-weight:500}.strip{background:repeating-linear-gradient(90deg,#767b85 0 1px,transparent 1px 10%) top left/100% 7px no-repeat,linear-gradient(to bottom,transparent 0 13px,var(--chrome-2) 13px);height:3.1rem;position:relative;padding-top:13px}
      .clip{display:block;background:var(--video);height:100%;position:relative;width:100%}
      .clip::after{content:"";position:absolute;top:-13px;bottom:-4px;right:0;width:2px;background:var(--rec)}
      .clip::before{content:"";position:absolute;top:-13px;right:-5px;border:6px solid transparent;border-top:8px solid var(--rec)}
      figcaption{line-height:1.45;padding:0 clamp(1rem,3vw,2rem) 1.2rem}.console{padding-bottom:0!important}figcaption p{margin-top:.6rem}.note{color:var(--ink);font-weight:600}
      .paper{background:var(--paper);color:var(--dark)}.paper .muted{color:#373940}.catalogue{border-top:1px solid #727477}
      details{border-bottom:1px solid #727477}summary{cursor:pointer;padding:1.08rem .1rem;font-weight:700;font-size:1.14rem}
      summary::marker{font-size:.82rem}summary code{display:block;font-size:.87rem;padding-top:.35rem;font-weight:500}
      details p{margin-top:0}details pre{margin-bottom:1.25rem}pre{color:var(--ink);background:#16181c;padding:1rem;font-size:.91rem;line-height:1.6;margin-top:.8rem;white-space:pre-wrap;overflow-wrap:anywhere}
      .install{display:grid;align-content:start;gap:2.4rem;min-width:0}.install div{min-width:0}
      .privacy{border-top:1px solid #575b64}.privacy p{margin-top:0}.privacy p+p{margin-top:1rem}footer{border-top:1px solid var(--line);padding-block:1.3rem}
      [hidden]{display:none!important}
      @media(max-width:850px){.hero,.piece{grid-template-columns:1fr}.hero h1{font-size:clamp(3.4rem,13vw,5.4rem)}.frames{font-size:clamp(2.55rem,11vw,5rem)}.console{padding:1.25rem}.intro{font-size:1.18rem}}
      @media(max-width:460px){header{gap:.2rem}.identity{width:100%}nav{gap:1.2rem}.controls{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}button{padding:.3rem .1rem;font-size:.88rem}.bar{padding:.65rem 1rem;font-size:.83rem;gap:.3rem}.console{padding:1rem}pre{font-size:.81rem;padding:.7rem}}
    </style></head><body><a class="skip" href="#main">Skip to content</a><header><div class="identity"><a class="logo" href="/">Flyz</a><span>MCP</span></div><nav aria-label="On this page"><a href="#tools">Tools</a><a href="#setup">Setup</a><a href="#privacy">Privacy</a></nav></header><main id="main" tabindex="-1"><section class="hero shell" aria-labelledby="headline"><div><h1 id="headline">Flyz MCP</h1><p class="intro">Which frame is one hour into a drop-frame edit? Flyz MCP is a Model Context Protocol server for editing and developer tools. Start with the exact frame count.</p><p class="muted">Try the fixed example without connecting or signing in.</p></div><figure aria-labelledby="demo"><div class="bar"><strong id="demo">Local simulation</strong><span class="rate">29.97 fps \xB7 DF</span></div><div class="console"><div hidden class="controls" role="group" aria-label="Choose a timecode"><button type="button" data-index="0" aria-pressed="false">1 minute</button><button type="button" data-index="1" aria-pressed="false">10 minutes</button><button type="button" data-index="2" aria-pressed="true">1 hour</button></div><div class="screen" aria-live="polite" aria-atomic="true"><div class="tc">01:00:00;00</div><div class="result"><span class="frames">107,892</span> <span>frames</span></div><span class="note">108 skipped labels</span></div><div class="track" aria-hidden="true"><b>V1</b><div class="strip"><i class="clip"></i></div></div></div><figcaption><p id="why">Six ten-minute blocks skip 108 labels. Reading the same digits as non-drop would put the cut 108 frames later.</p><p>Drop-frame skips timecode numbers, never pictures. The first frame is numbered zero.</p><noscript><p>At 00:01:00;02 the count is 1,800. At 00:10:00;00 it is 17,982.</p></noscript></figcaption></figure></section><section class="paper" id="tools" aria-labelledby="catalogue-title"><div class="piece shell"><div><h2 id="catalogue-title">Tool catalogue</h2><p>Seven tools are available in v0.1.0. Open a row to see a sample input. Your client reports what the endpoint currently serves.</p><p>For real JSON or HAR files, run <a href="https://fixturekit.flyz.dev/">FixtureKit locally</a>. Only invented examples belong here.</p></div><div class="catalogue"><details id="timecode-to-frames"><summary>Find the edit point<code>timecode_to_frames</code></summary><p>Turn a timecode into a zero-based frame count. Use a semicolon for drop-frame labels.</p><pre><code>{
  &quot;timecode&quot;: &quot;01:00:00;00&quot;,
  &quot;rate&quot;: &quot;29.97&quot;,
  &quot;dropFrame&quot;: true
}</code></pre></details><details id="chapters-to-csv"><summary>Make a chapter sheet<code>chapters_to_csv</code></summary><p>Turn a timestamped list into seconds and titles. This is generic CSV, not a verified Premiere import.</p><pre><code>{
  &quot;chapters&quot;: &quot;00:00 Intro\\n00:24 First flight&quot;
}</code></pre></details><details id="validate-youtube-chapters"><summary>Check your chapter breaks<code>validate_youtube_chapters</code></summary><p>Include the duration to check the final chapter. Valid timestamps do not guarantee YouTube eligibility.</p><pre><code>{
  &quot;chapters&quot;: &quot;00:00 Intro\\n00:12 First flight\\n00:32 Landing&quot;,
  &quot;durationSeconds&quot;: 48
}</code></pre></details><details id="fixturekit-audit-example"><summary>Read a fixture finding<code>fixturekit_audit_example</code></summary><p>Inspect an expected result for a built-in sample. No file upload or hosted audit of your diagnostics.</p><pre><code>{
  &quot;sample&quot;: &quot;json-finding&quot;
}</code></pre></details><details id="synthetic-recovery-scenario"><summary>Plan a recovery test<code>synthetic_recovery_scenario</code></summary><p>Preview a synthetic HTTP 503 and recovery sequence without contacting a device.</p><pre><code>{
  &quot;kind&quot;: &quot;http503&quot;
}</code></pre></details><details id="search-projects"><summary>Find a public project<code>search_projects</code></summary><p>Search a dated catalogue of public tools by task. No private repositories or real-time inventory.</p><pre><code>{
  &quot;query&quot;: &quot;markers&quot;
}</code></pre></details><details id="get-project"><summary>Get the project links<code>get_project</code></summary><p>Look up the public description and documentation for a known project ID.</p><pre><code>{
  &quot;id&quot;: &quot;fixturekit&quot;
}</code></pre></details></div></div></section><section class="piece shell" id="setup" aria-labelledby="setup-title"><div><h2 id="setup-title">Set up Flyz MCP</h2><p><a href="#vs-code">VS Code</a> \xB7 <a href="#claude-code">Claude Code</a></p><p>Connect to the public endpoint over Streamable HTTP. No Flyz account or API key is needed.</p><p class="muted">The setup below follows the clients\u2019 official documentation. The server uses MCP SDK 1.32.2. The official JavaScript SDK verified all seven tools against production.</p></div><div class="install"><div><h3 id="vs-code">VS Code</h3><p>Merge the server entry into <code>.vscode/mcp.json</code> in a trusted workspace. Keep any existing servers.</p><pre><code>{
  &quot;servers&quot;: {
    &quot;flyz&quot;: {
      &quot;type&quot;: &quot;http&quot;,
      &quot;url&quot;: &quot;https://mcp.flyz.dev/mcp&quot;
    }
  }
}</code></pre><p><a href="https://code.visualstudio.com/docs/agents/reference/mcp-configuration">VS Code configuration reference</a></p></div><div><h3 id="claude-code">Claude Code</h3><p>From the project folder, register the server and check its status.</p><pre><code>claude mcp add --transport http flyz https://mcp.flyz.dev/mcp
claude mcp get flyz</code></pre><p><a href="https://code.claude.com/docs/en/mcp">Claude Code MCP guide</a></p></div><div><h3>Check the answer</h3><p>Review the tool list before granting access. If the converter is present, ask for <code>01:00:00;00</code> at 29.97 drop-frame. Expect <strong>107,892 frames</strong>.</p></div></div></section><section class="shell piece privacy" id="privacy" aria-labelledby="privacy-title"><h2 id="privacy-title">What leaves your device?</h2><div><p>Changing the timecode above makes no network requests. The examples run in this page, with no files, cookies or saved inputs.</p><p>A remote MCP call is different. Your client sends the tool arguments to the server. Never include private footage, diagnostics, secrets, file paths or customer details.</p><p><a href="https://flyz.dev/open-source/fixturekit/">Read the local FixtureKit guide</a></p></div></section></main><footer><a href="/">Back to Flyz</a><a href="#main">Back to top \u2191</a></footer><script>(function(){const examples = [{"label":"1 minute","timecode":"00:01:00;02","frames":1800,"skipped":2,"explanation":"The first minute rolls from 00:00:59;29 to 00:01:00;02. Two frame numbers are skipped."},{"label":"10 minutes","timecode":"00:10:00;00","frames":17982,"skipped":18,"explanation":"At minute ten the counter keeps ;00 and ;01. Only nine of the first ten minute marks skip numbers."},{"label":"1 hour","timecode":"01:00:00;00","frames":107892,"skipped":108,"explanation":"Six ten-minute blocks skip 108 labels. Reading the same digits as non-drop would put the cut 108 frames later."}];

      const controls = document.querySelector('.controls');
      const buttons = controls.querySelectorAll('button');
      for (const button of buttons) {
        button.addEventListener('click', () => {
          const example = examples[Number(button.dataset.index)];
          for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
          document.querySelector('.tc').textContent = example.timecode;
          document.querySelector('.frames').textContent = example.frames.toLocaleString('en-US');
          document.querySelector('.note').textContent = example.skipped + ' skipped labels';
          document.querySelector('#why').textContent = example.explanation;
          document.querySelector('.clip').style.width = 100 * example.frames / examples[2].frames + '%';
        });
      }
      controls.hidden = false;
    })();<\/script></body></html>`;
var csp = "default-src 'none'; script-src 'sha256-naCYIAjvAYHlG7WFkrMK/DXaTi3vO35iNsLJEYMCMHI='; style-src 'sha256-Mza6/ZPvtEs2sve9YevLwOAExJF82kMDKNrMkgDYfhU='; base-uri 'none'; frame-ancestors 'none'; form-action 'none'";

// worker.mjs
var origin = "https://flyz.dev";
var worker_default = {
  fetch(request) {
    const url = new URL(request.url);
    const headers = {
      "Cache-Control": "no-store",
      "Content-Security-Policy": csp,
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
    };
    if (url.origin !== origin || !["/mcp", "/mcp/"].includes(url.pathname))
      return new Response(null, { status: 404, headers });
    if (!["GET", "HEAD"].includes(request.method))
      return new Response(null, { status: 405, headers: { ...headers, Allow: "GET, HEAD" } });
    if (url.pathname === "/mcp")
      return new Response(null, { status: 308, headers: { ...headers, Location: origin + "/mcp/" } });
    return new Response(request.method === "HEAD" ? null : html, {
      headers: { ...headers, "Content-Type": "text/html; charset=utf-8" }
    });
  }
};
export {
  worker_default as default
};
