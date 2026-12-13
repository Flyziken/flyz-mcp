// Expected results transcribed from the public FixtureKit QUICKSTART, not executed here.
export const demoExamples=Object.freeze({
 "json-clean":{sample:{temperature:21},expectedExitCode:0,expectedRules:[]},
 "json-finding":{sample:{password:"SYNTHETIC_ONLY"},expectedExitCode:1,expectedRules:["sensitive-field"]},
 "har-masked":{sample:{log:{entries:[{request:{headers:[{name:"Authorization",value:"<redacted>"}]},response:{cookies:[{name:"demo",value:"<redacted>"}]}}]}},expectedExitCode:0,expectedRules:[]},
 "har-unmasked":{sample:{log:{entries:[{request:{headers:[{name:"Authorization",value:"DEMO_VALUE"}]},response:{cookies:[{name:"demo",value:"DEMO_VALUE"}]}}]}},expectedExitCode:1,expectedRules:["har-sensitive-header","har-unmasked-cookie"]}
});
export function fixtureExample(id){
 if(!Object.hasOwn(demoExamples,id))throw Error("Unknown example");
 return {...demoExamples[id],synthetic:true,fixturekitVersion:"0.1.0a10",note:"Documented expected result, not a live audit. Run FixtureKit locally to verify.",guide:"https://github.com/Flyziken/fixturekit/blob/main/QUICKSTART.md"};
}
