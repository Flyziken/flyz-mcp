const rates=Object.freeze({"24":[24,24,1],"25":[25,25,1],"30":[30,30,1],"50":[50,50,1],"60":[60,60,1],"23.976":[24,24000,1001],"29.97":[30,30000,1001],"59.94":[60,60000,1001]});
export const rateNames=Object.keys(rates);
export function timecodeToFrames(tc,rate,drop=false){
 if(!Object.hasOwn(rates,rate))throw Error("Unknown rate");
 const [nom,num,den]=rates[rate];
 const m=/^(\d{2}):(\d{2}):(\d{2})([:;])(\d{2})$/.exec(tc);
 if(!m)throw Error("Invalid timecode");
 const [h,min,s,f]=[m[1],m[2],m[3],m[5]].map(Number);
 if(h>23||min>59||s>59||f>=nom)throw Error("Timecode component out of range");
 if(drop!==(m[4]===";"))throw Error("Use semicolon for drop-frame and colon for non-drop-frame");
 const skip=drop?(rate==="29.97"?2:rate==="59.94"?4:0):0;
 if(drop&&!skip)throw Error("Drop-frame supported only at 29.97 or 59.94");
 if(skip&&min%10!==0&&s===0&&f<skip)throw Error("This drop-frame label does not exist");
 const minutes=h*60+min;
 const frames=((minutes*60+s)*nom+f)-skip*(minutes-Math.floor(minutes/10));
 return {frames,seconds:frames*den/num,rate,dropFrame:drop};
}
function parseChapters(text){
 if(text.length>16000)throw Error("Input too large");
 const lines=text.split(/\r?\n/).filter(x=>x.trim());
 if(!lines.length||lines.length>200)throw Error("Expected 1–200 chapters");
 return lines.map(line=>{
 const m=/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\s+(.{1,200})$/.exec(line.trim());
 if(!m)throw Error("Expected HH:MM:SS title or MM:SS title");
 const h=Number(m[1]||0),min=Number(m[2]),s=Number(m[3]);
 if(min>59||s>59)throw Error("Invalid chapter timestamp");
 const seconds=h*3600+min*60+s;

 let title=m[4].trim();
 if(!title||/[\x00-\x1f\x7f]/.test(title))throw Error("Invalid title");
 return {seconds,title};
 });
}

export function validateYoutubeChapters(text,durationSeconds){
 const entries=parseChapters(text);
 const issues=[];
 if(entries.length<3)issues.push('At least three chapters required.');
 if(entries[0].seconds!==0)issues.push('First chapter must start at zero.');
 entries.forEach(({seconds},i)=>{
   const next=entries[i+1]?.seconds??durationSeconds;
   if(next===undefined)return;
   if(next<=seconds)issues.push(i+1===entries.length?'Last chapter must start before video end.':'Chapter '+(i+2)+' must follow the previous chapter.');
   else if(next-seconds<10)issues.push('Chapter '+(i+1)+' is shorter than 10 seconds.');
 });
 return {count:entries.length,status:issues.length?'invalid':durationSeconds===undefined?'incomplete':'valid',
   lastDurationChecked:durationSeconds!==undefined,issues,
   note:'Timing only, not platform eligibility. Supply durationSeconds to check the last chapter.'};
}

export function chaptersToCsv(text){
 let previous=-1;
 const rows=parseChapters(text).map(({seconds,title})=>{
 if(seconds<=previous)throw Error("Chapters must be strictly increasing");
 previous=seconds;
 if(/^[=+\-@＝＋－＠]/u.test(title))title="'"+title;
 return [seconds,'"'+title.replaceAll('"','""')+'"'].join(",");
 });
 return {csv:["seconds,title",...rows].join("\n"),count:rows.length,format:"Generic seconds/title CSV; Premiere import compatibility not yet verified."};
}
export function failureScenario(kind){
 const failures={timeout:{error:"timeout"},disconnect:{error:"connection_lost"},http503:{status:503}};
 if(!Object.hasOwn(failures,kind))throw Error("Unknown failure type");
 const failure=failures[kind];
 const native=kind==="http503"?{
   format:"FixtureKit offline scenario v1 (source checkout required)",
   manifest:{schema_version:1,steps:[
     {response:{status:200,temperature:19},expected:{status:"available",temperature:19}},
     {advance_ms:1000,response:{status:503},expected:{status:"unavailable"}},
     {advance_ms:29000,response:{status:503},expected:{status:"unavailable"}},
     {advance_ms:1000,response:{status:200,temperature:23},expected:{status:"available",temperature:23}}
   ]}
 }:{format:"Illustrative scenario (not FixtureKit native format)"};
 return {synthetic:true,...native,events:[{atMs:0,status:200},{atMs:1000,...failure},{atMs:30000,...failure},{atMs:31000,status:200}],expected:["failure observed","recovery observed"],guide:"https://github.com/Flyziken/fixturekit/blob/main/QUICKSTART.md"};
}
