// Standalone tests of the decision policy on fictional rows. Not a host or SDK test.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {review} from './point-range.mjs';

const fixture=name=>readFileSync(new URL('./fixtures/'+name,import.meta.url));
const lines=fixture('SHA256SUMS').toString().trim().split('\n');
assert.equal(lines.length,5);
for(const line of lines){
  const [sha,name]=line.trim().split(/\s+/);
  assert(/^[A-E]-[a-z0-9]+\.(csv|txt|srt)$/.test(name));
  assert.equal(createHash('sha256').update(fixture(name)).digest('hex'),sha);
}
const intro={id:'C1',name:'Intro',seconds:20,durationSeconds:0,markerType:'Comment'};
const point={...intro,id:'C2',name:'First flight',seconds:44};
const range={...point,id:'D1',durationSeconds:2,markerType:'Chapter'};
const empty={checked:true,markers:[]};
let checks=0;
function check(incoming,decision,options={}){
  const args={incoming,target:empty,policy:'skip',fps:25,...options};
  const copy=structuredClone(args);
  const result=review(args);
  assert.deepEqual(args,copy);
  assert.equal(result.decision,decision);
  assert.deepEqual(result.rows.map(r=>r.id),incoming.map(r=>r.id));
  assert(!('add' in result || 'remove' in result));
  checks++;
  return result;
}
for(const input of [[intro,point,range],[range,intro,point]]){
  const hold=check(input,'HOLD');
  assert.deepEqual(hold.conflicts[0].flags,['POINT_AND_RANGE','CHECK_TYPE']);
  assert.deepEqual(hold.counts,{incoming:3,excluded:0,queuePairs:1,targetPairs:0});
  for(const id of ['C2','D1']){
    const one=check(input.map(r=>r.id===id?{...r,excluded:true}:r),'REVIEW_ONLY');
    assert.equal(one.counts.excluded,1);
    assert.equal(one.rows.find(r=>r.id==='C1').excluded,false);
  }
  // Simulate an editor choosing an explicit new name. The gate never edits the original.
  const both=check(input.map(r=>r.id==='C2'?{...r,name:'First flight [point]'}:r),'REVIEW_ONLY');
  assert.equal(both.separateLabels.length,1);
  assert.deepEqual(both.rows.map(r=>r.durationSeconds),input.map(r=>r.durationSeconds));
}
const old=(durationSeconds,durationObserved)=>({checked:true,markers:[{...range,id:'existing',durationSeconds,durationObserved}]});
for(const [d,known,flag] of [[0,false,'DURATION_UNCONFIRMED'],[0,true,'POINT_AND_RANGE'],[1,true,'DIFFERENT_DURATION'],[2,true,'REPEATED_FIELDS']]){
  const q=check([range],'HOLD',{target:old(d,known)});
  assert.deepEqual(q.conflicts[0].flags,[flag]);
  assert.equal(q.onTarget[0].durationSeconds,known?d:null);
}
assert.equal(check([point],'HOLD',{target:null}).onTarget,null);
assert.equal(check([intro],'HOLD',{fps:29.97}).reasons[0],'CHECK_TARGET_RATE');
const drift=check([{...point,id:'E2',seconds:1319*1001/30000},range],'HOLD',{fps:30000/1001});
assert.deepEqual(drift.rows.map(r=>r.frame),[1319,1319]);
assert(drift.conflicts[0].flags.includes('DIFFERENT_SECONDS_SAME_FRAME'));
const edge=check([{...point,seconds:44.01996},{...range,seconds:44.02004}],'HOLD');
assert(edge.conflicts[0].flags.includes('NEAR_ACROSS_FRAME_EDGE'));
check([{...point,seconds:44.02}],'HOLD');
assert.equal(check([point,{...range,seconds:44.04}],'REVIEW_ONLY').conflicts.length,0);
for (const [queued,pending,reason] of [[['D'],['B'],'MAPPING_PENDING'],[['D','B'],[],'ORDER_CHANGED'],[['D'],[],'SOURCE_SET_CHANGED']]){
  // Even two unrelated labels must not silently change source order.
  const r=check([intro,range],'HOLD',{sourceOrder:{submitted:['B','D'],queued,pending}});
  assert(r.reasons.includes(reason));
}
check([intro,range],'REVIEW_ONLY',{sourceOrder:{submitted:['B','D'],queued:['B','D'],pending:[]}});
check([point],'HOLD',{sourceIssues:['PILOT_OFFSET_REAPPLIED']});
check([point],'HOLD',{policy:'keep'});
assert.throws(()=>review({incoming:[point,point],target:empty,fps:25,policy:'skip'}),/distinct/);
console.log('Verified',checks,'synthetic reviews, duplicate ID rejection and',lines.length,'fixture digests. Premiere not tested.');
