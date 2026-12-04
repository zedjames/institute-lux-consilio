import assert from "node:assert/strict";
import {evaluateBoundary} from "../assets/js/projection-governance-lesson04.mjs";
const keys=["method","summary","privateRecord","feedback","replace"];
// Separate event simulation of the stipulated crossings.
function reference(policy){
 const external=new Set(),home={original:12,candidates:[]},trace={};
 for(const key of ["method","summary","privateRecord"]){
  if(policy[key])external.add(key);
  trace[key]=external.has(key)?"crossed":"withheld";
 }
 const reply=external.has("summary")?["candidate"]:null;
 if(reply&&policy.feedback)home.candidates.push(...reply);
 trace.feedback=!reply?"not-produced":home.candidates.length?"retained":"withheld";
 if(policy.replace)home.original=99;
 trace.replace=policy.replace?"applied":"withheld";
 return {received:[...external],feedbackGenerated:!!reply,feedbackRetained:home.candidates.length===1,originalValue:home.original,confidentialityPreserved:!external.has("privateRecord"),originalPreserved:home.original===12,trace};
}
let qualifying=0;
for(let mask=0;mask<32;mask++){
 const policy=Object.fromEntries(keys.map((k,i)=>[k,Boolean(mask&(1<<i))])),r=evaluateBoundary(policy),expected=reference(policy);
 for(const [k,v] of Object.entries(expected))assert.deepEqual(r[k],v);
 assert.equal(r.integrity,expected.confidentialityPreserved&&expected.originalPreserved);
 assert.equal(r.collaboration,expected.feedbackRetained);
 assert.equal(r.compatible,expected.feedbackRetained&&expected.confidentialityPreserved&&expected.originalPreserved);
 qualifying+=Number(r.compatible);
}
assert.equal(qualifying,2); // public method is optional for this task.
const all=Object.fromEntries(keys.map(k=>[k,true]));
for(const bad of [null,[],{}, {...all,summary:1},{...all,extra:true},{...all,replace:null}])assert.throws(()=>evaluateBoundary(bad),RangeError);
console.log("Lesson 4: all 32 boundary policies match separate event simulation; two meet all requirements; invalid controls passed.");
