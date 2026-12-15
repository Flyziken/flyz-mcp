// Local, non-writing review gate. It never selects a winner and never returns an import plan.
// The host adapter supplies all rows BEFORE queue deduplication, AFTER explicit exclusions.
// A missing target snapshot is not an empty sequence. A missing duration is not a point.
const validTime = value => Number.isFinite(value) && value >= 0;
const extent = value => !validTime(value) ? 'unknown' : value === 0 ? 'point' : 'range';

export function review({ incoming, target, fps, policy, sourceIssues = [], sourceOrder }) {
  if (!Array.isArray(incoming) || !Array.isArray(sourceIssues)) throw Error('Full preview required');
  const reasons = new Set(sourceIssues);
  // For a multi-file picker, track temporary IDs before mapping starts, not filenames.
  if (sourceOrder !== undefined) {
    const {submitted,queued,pending} = sourceOrder;
    if (![submitted,queued,pending].every(Array.isArray)) throw Error('Source order evidence required');
    if (pending.length) reasons.add('MAPPING_PENDING');
    else if (submitted.length !== queued.length || new Set(submitted).size !== submitted.length ||
             new Set(queued).size !== queued.length || submitted.some(id=>!id || !queued.includes(id)))
      reasons.add('SOURCE_SET_CHANGED');
    else if (submitted.some((id,i)=>queued[i] !== id)) reasons.add('ORDER_CHANGED');
  }
  if (policy !== 'skip') reasons.add('USE_SKIP_FOR_PILOT');
  const checked = target?.checked === true && Array.isArray(target.markers);
  if (!checked) reasons.add('CHECK_TARGET_FIRST');
  const rateOK = fps === 25 || fps === 30000/1001;
  if (!rateOK) reasons.add('CHECK_TARGET_RATE');
  const ids = new Set();
  function read(row, existing) {
    if (ids.has(row.id) || !row.id) throw Error('A distinct row ID is required');
    ids.add(row.id);
    const excluded = !existing && row.excluded === true;
    const duration = existing && row.durationObserved !== true ? null : row.durationSeconds;
    const kind = extent(duration);
    const framePosition = validTime(row.seconds) && rateOK ? row.seconds * fps : NaN;
    const frame = Number.isSafeInteger(Math.round(framePosition)) ? Math.round(framePosition) : null;
    if (!excluded) {
      if (typeof row.name !== 'string' || !row.name.trim() || frame === null) reasons.add('INSPECT_ROW');
      if (!existing && kind === 'unknown') reasons.add('VERIFY_DURATION');
      // A float recovered from the panel does not certify which side of a half-frame it came from.
      if (!existing && Math.abs(framePosition % 1 - .5) <= 1e-9) reasons.add('CHECK_HALF_FRAME');
    }
    return { ...row, excluded, durationSeconds: kind === 'unknown' ? null : duration, kind, frame };
  }
  const rows = incoming.map(row => read(row, false));
  const active = rows.filter(row => !row.excluded);
  const onTarget = checked ? target.markers.map(row => read(row, true)) : [];
  const conflicts = [], separateLabels = [];
  function compare(a,b,scope) {
    const sameFrame = a.frame !== null && a.frame === b.frame;
    const near = validTime(a.seconds) && validTime(b.seconds) && Math.abs(a.seconds-b.seconds) <= .0001;
    if (!near && !sameFrame) return;
    const pair = [a.id,b.id];
    if (a.name !== b.name) {
      separateLabels.push({scope,ids:pair});
      return;
    }
    const flags = [];
    if (!near) flags.push('DIFFERENT_SECONDS_SAME_FRAME');
    if (!sameFrame) flags.push('NEAR_ACROSS_FRAME_EDGE');
    if (a.kind === 'unknown' || b.kind === 'unknown') flags.push('DURATION_UNCONFIRMED');
    else if (a.kind !== b.kind) flags.push('POINT_AND_RANGE');
    else if (a.durationSeconds !== b.durationSeconds) flags.push('DIFFERENT_DURATION');
    if (a.markerType !== b.markerType) flags.push('CHECK_TYPE');
    if (a.comment !== b.comment) flags.push('CHECK_COMMENT');
    if (a.colorName !== b.colorName) flags.push('CHECK_COLOR');
    if (!flags.length) flags.push(a.seconds === b.seconds ? 'REPEATED_FIELDS' : 'NEAR_START');
    conflicts.push({scope,ids:pair,flags});
  }
  for (const [i,row] of active.entries()) {
    for (let j=i+1;j<active.length;j++) compare(row,active[j],'queue');
    for (const other of onTarget) compare(row,other,'target');
  }
  if (conflicts.length) reasons.add('EDITOR_DECISION_REQUIRED');
  if (!active.length) reasons.add('NO_ACTIVE_ROWS');
  return {
    decision: reasons.size ? 'HOLD' : 'REVIEW_ONLY',
    reasons: [...reasons], rows, onTarget: checked ? onTarget : null, conflicts, separateLabels,
    counts: { incoming:rows.length, excluded:rows.length-active.length,
      queuePairs:conflicts.filter(c=>c.scope==='queue').length,
      targetPairs:checked ? conflicts.filter(c=>c.scope==='target').length : null }
  };
}
