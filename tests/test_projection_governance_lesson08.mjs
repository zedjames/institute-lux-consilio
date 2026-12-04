import assert from "node:assert/strict";
import {evaluateReturn,RECORDS,PROPOSALS} from "../assets/js/projection-governance-lesson08.mjs";
const keys=["dispatch","binding","history","memory","verify","world"];
// Independent truth-table for evidence standing; staged event simulation for consequences.
const standingTable={partial:{local:"supported",universal:"unresolved",counterexample:"unresolved",suggestion:"suggestion"},complete:{local:"supported",universal:"contradicted",counterexample:"supported",suggestion:"suggestion"}};
function reference(scope,p,s){
 const events=new Set();
 if(s.dispatch){events.add("dispatched");events.add("returned");}
 if(events.has("returned")&&s.binding)events.add("received");
 const standing=events.has("received")?standingTable[scope][p]:"unavailable";
 if(events.has("received")&&s.history)events.add("history");
 if(events.has("history")&&s.memory)events.add("experience");
 if(events.has("received")&&s.verify&&standing==="supported")events.add("verified");
 if(events.has("history")&&events.has("verified")&&s.world)events.add("admitted");
 return {...Object.fromEntries(["dispatched","returned","received","history","experience","verified","admitted"].map(k=>[k,events.has(k)])),standing};
}
let checked=0,admitted=0;
for(const scope of ["partial","complete"])for(const p of PROPOSALS.map(x=>x.id))for(let mask=0;mask<64;mask++){
 const s=Object.fromEntries(keys.map((k,i)=>[k,Boolean(mask&(1<<i))])),r=evaluateReturn(scope,p,s),expected=reference(scope,p,s);
 for(const [k,v] of Object.entries(expected))assert.equal(r[k],v);
 assert.equal(r.visible.length,s.dispatch?(scope==="partial"?1:3):0);
 assert.equal(r.originalUnchanged,true);assert.equal(r.publication,false);
 assert.deepEqual(RECORDS.map(x=>x.value),[12,14,8]);
 admitted+=Number(r.admitted);checked++;
}
assert.equal(checked,512);assert.equal(admitted,6);
const all=Object.fromEntries(keys.map(k=>[k,true]));
for(const args of [["bad","local",all],["partial","bad",all],["partial","local",null],["partial","local",{}],["partial","local",{...all,verify:1}],["partial","local",{...all,extra:true}]])assert.throws(()=>evaluateReturn(...args),RangeError);
console.log("Lesson 8: all 512 configurations agree with independent staged reference; six admission configurations and invalid controls passed.");
