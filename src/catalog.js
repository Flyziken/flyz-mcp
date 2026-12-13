export const projects = Object.freeze([
 {id:"fixturekit",name:"IoT FixtureKit",tags:["iot","testing","privacy","json","har","home assistant"],url:"https://fixturekit.flyz.dev",status:"Experimental alpha 0.1.0a10; independent security review pending",summary:"Local-first diagnostics projection, JSON/HAR fixture auditing and regression testing. No cloud upload required.",repo:"https://github.com/Flyziken/fixturekit",quickstart:"https://github.com/Flyziken/fixturekit/blob/main/QUICKSTART.md"},
 {id:"markershuttle",name:"MarkerShuttle",tags:["premiere","markers","timecode","video","editing"],url:"https://markershuttle.flyz.dev",status:"Preview; distribution not confirmed",summary:"Import chapter lists, OBS markers, SRT and CSV into Premiere sequence markers."},
 {id:"mixer-transfer",name:"Mixer Transfer",tags:["premiere","audio","video","editing"],url:"https://mixertransfer.flyz.dev",status:"Preview",summary:"Copy a sequence mix and track effects into another Premiere sequence and verify the transfer."},
 {id:"strollshot",name:"Strollshot",tags:["chrome","screenshot","browser"],url:"https://strollshot.flyz.dev",status:"Chrome Web Store",summary:"Capture an entire webpage or scrolling panel."},
 {id:"chat-vault",name:"Flyz Chat Vault",tags:["chrome","ai","chat","export","privacy"],url:"https://chatvault.flyz.dev",status:"Browser extension",summary:"Save selected AI chats locally in your browser and export them."},
 {id:"scrubline",name:"Scrubline",tags:["chrome","instagram","reels","video"],url:"https://scrubline.flyz.dev",status:"Preview; store availability not verified",summary:"Playback controls and rotation for Instagram Reels."}
]);
export const catalogDate = "2026-12-13";
export function searchProjects(query) {
 const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 return projects.map(p=>({p,score:terms.filter(t=>[p.id,p.name,p.summary,...p.tags].join(" ").toLowerCase().includes(t)).length})).filter(x=>!terms.length||x.score>0).sort((a,b)=>b.score-a.score).map(x=>x.p);
}
