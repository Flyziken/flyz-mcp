// Local-only composition. The normal Worker does not import this module.
import {z} from 'zod';
import {makeServer as makeBaseServer} from '../../src/server.js';
import {chaptersToCsv, rateNames} from '../../src/core.js';

const name = 'chapters_to_marker_shuttle_csv';
const header = 'schemaVersion,sourceSequence,sourceFps,startSeconds,startTimecode,durationSeconds,name,comment,type,colorName,colorIndex';
const note = 'Zero-based frames. Offset already applied: use the same sequence rate and leave panel start and fine adjustment at zero. A leading apostrophe may be visible for spreadsheet safety. Not tested in Premiere.';
const maxRows = 32;
const rate = z.enum(rateNames);
const nonnegative = z.number().int().nonnegative();
const offsetMs = nonnegative.max(359999999);
const inputSchema = z.object({
  chapters: z.string().min(1).max(4096).describe('1–32 strictly increasing MM:SS or HH:MM:SS lines, each followed by a public title (1–200 characters).'),
  rate: rate.describe('Sequence frames per second. 23.976, 29.97 and 59.94 mean 24000, 30000 and 60000 over 1001.'),
  offsetMs: offsetMs.describe('Additional start offset in whole milliseconds, applied once. Pass 0 for absolute chapter positions.')
}).strict();
const outputSchema = z.object({
  format: z.literal('Marker Shuttle CSV v1'),
  csv: z.string(),
  rate,
  fpsNumerator: z.number().int().positive(),
  fpsDenominator: z.number().int().positive(),
  offsetMs,
  count: z.number().int().min(1).max(maxRows),
  placements: z.array(z.object({
    chapterSeconds: nonnegative,
    frame: nonnegative,
    startSeconds: z.number().nonnegative(),
    deltaMs: z.number().describe('Placed minus requested time in milliseconds; positive is later.')
  }).strict()).min(1).max(maxRows),
  note: z.literal(note)
}).strict();

function exactRate(label) {
  switch (label) {
    case '23.976': return [24000, 1001];
    case '29.97': return [30000, 1001];
    case '59.94': return [60000, 1001];
    default:
      if (!/^(24|25|30|50|60)$/.test(label)) throw Error('Unsupported rate');
      return [Number(label), 1];
  }
}

// Reuse public input validation, title protection and quoting. Read only our
// own canonical seconds,"title" rows, not caller-supplied CSV or project data.
function convert({chapters, rate, offsetMs}) {
  const lines = chapters.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  if (lines.length > maxRows || lines.some(s => !/^\d{1,2}:(?:\d{2}:)?\d{2}\s+/.test(s))) return null;
  let parsed;
  try { parsed = chaptersToCsv(chapters); } catch { return null; }
  const [first, ...rows] = parsed.csv.split('\n');
  if (first !== 'seconds,title' || rows.length !== parsed.count) throw Error('CSV contract changed');
  const [n, d] = exactRate(rate);
  const divisor = 1000n * BigInt(d);
  const csv = [header];
  const placements = rows.map(row => {
    const split = row.indexOf(',');
    const quotedTitle = row.slice(split + 1);
    if (split < 1 || !quotedTitle.startsWith('"') || !quotedTitle.endsWith('"')) throw Error('CSV contract changed');
    const chapterSeconds = Number(row.slice(0, split));
    const ms = chapterSeconds * 1000 + offsetMs;
    // One rounding after addition, with half-frames going forward.
    const frame = Number((BigInt(ms) * BigInt(n) + divisor / 2n) / divisor);
    const startSeconds = frame * d / n;
    const deltaMs = (frame * d * 1000 - ms * n) / n;
    csv.push(['1', 'Imported Markers', n / d, startSeconds, '', 0, quotedTitle, '', 'Comment', '', ''].join(','));
    return {chapterSeconds, frame, startSeconds, deltaMs};
  });
  return {
    format: 'Marker Shuttle CSV v1', csv: csv.join('\r\n') + '\r\n',
    rate, fpsNumerator: n, fpsDenominator: d, offsetMs, count: placements.length, placements, note
  };
}

export function makeServer(usage) {
  const server = makeBaseServer(usage);
  server.registerTool(name, {
    description: 'Preview: convert public or synthetic chapter text to frame-aligned Marker Shuttle CSV v1. No private titles, recordings, project files, personal data or secrets. Does not open Premiere or edit a sequence.',
    inputSchema, outputSchema,
    annotations: {readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false}
  }, async args => {
    let value;
    let message = 'Use 1–32 ascending MM:SS or HH:MM:SS lines with short public titles.';
    try { value = convert(args); } catch { message = 'Marker conversion unavailable.'; }
    try {
      usage?.writeDataPoint({blobs: ['tool', name, value ? 'ok' : 'error'], doubles: [1]});
    } catch { /* Counting is optional. */ }
    if (!value) return {isError: true, content: [{type: 'text', text: message}]};
    return {structuredContent: value, content: [{type: 'text', text: JSON.stringify(value)}]};
  });
  return server;
}
