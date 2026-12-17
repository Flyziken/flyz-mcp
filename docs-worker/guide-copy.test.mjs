import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
const html=readFileSync(new URL('./preview.html',import.meta.url),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const inner=html.match(/<pre id="chapter-prompt">([\s\S]*?)<\/pre>/)[1].replace(/<[^>]+>/g,'');
const ui=(clipboard, selectable)=>{
 const copy={hidden:true,addEventListener(name,fn){this[name]=fn;}};
 const prompt={textContent:inner},status={};
 let selected;
 const controls={querySelectorAll:()=>[]};
 runInNewContext(script,{navigator:{clipboard},window:{getSelection:()=>selectable?{selectAllChildren:(p)=>{selected=p;}}:null},document:{querySelector:()=>controls,getElementById:(id)=>({'copy-chapters':copy,'chapter-prompt':prompt,'copy-status':status})[id]}});
 return {copy,prompt,status,selected:()=>selected};
};
test('example comes before catalogue and retains the verified prompt',()=>{
 assert.ok(html.indexOf('id="one-frame-short"') < html.indexOf('id="tools"'));
 assert.equal(createHash('sha256').update(inner).digest('hex'),'89fdf4fc4e62508ac3ed0fe66b77403d9fdee6e0ea3fead65e2828d9d3237387');
 assert.match(html,/239 of 2,399 frames/);
});
test('clipboard success writes exactly the prompt',async()=>{
 let payload;
 const x=ui({writeText:async s=>{payload=s;}},true);
 assert.equal(x.copy.hidden,false);
 await x.copy.click();
 assert.equal(payload,inner);
 assert.equal(x.status.textContent,'Prompt copied.');
 assert.equal(x.selected(),undefined);
});
for(const [label,clipboard] of [['denied',{writeText:async()=>{throw new Error('denied');}}],['not exposed',undefined]]){
 test('clipboard '+label+' falls back to selecting only the prompt',async()=>{
  const x=ui(clipboard,true);
  await x.copy.click();
  assert.equal(x.selected(),x.prompt);
  assert.match(x.status.textContent,/Prompt selected/);
 });
}
test('missing clipboard and selection still offers a manual next step',async()=>{
 const x=ui(undefined,false);
 await x.copy.click();
 assert.match(x.status.textContent,/copy it manually/);
 assert.equal(x.selected(),undefined);
});
