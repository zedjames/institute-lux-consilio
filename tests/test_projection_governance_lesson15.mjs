import assert from "node:assert/strict";
import {evaluateContinuity} from "../assets/js/projection-governance-lesson15.mjs";
const keys=["history1","memory1","check2","history2","memory2","science2","disclosure"];
// Independent staged event reference. Each scenario begins from an empty teaching ledger.
function reference(stage,scope,provider,flags){
 const history=[],memory=[],scientific=[];
 if(flags.history1){history.push("H1");if(flags.memory1)memory.push("M1");}
 let checked=false;
 if(stage>=2){
  checked=flags.check2;
  if(flags.history2){history.push("H2");if(checked&&flags.memory2)memory.push("M2");if(checked&&flags.science2)scientific.push("N21");}
 }
 const matching=stage!==3||scope==="matched";
 return {history,memory,checked,scientific:scientific.length>0,matching,currentExclusion:scientific.length>0&&matching,projected:stage===3&&flags.disclosure?memory:[],provider:stage===3?provider:"A"};
}
let checked=0;
for(const stage of [1,2,3])for(const scope of ["matched","changed"])for(const provider of ["A","B"])for(let mask=0;mask<128;mask++){
 const s=Object.fromEntries(keys.map((k,i)=>[k,Boolean(mask&(1<<i))])),r=evaluateContinuity(stage,scope,provider,s),expected=reference(stage,scope,provider,s);
 for(const [k,v] of Object.entries(expected))assert.deepEqual(r[k],v);
 assert.equal(r.identity,"Aster · L-A");assert.equal(r.originalProposalStanding,"Proposal");assert.equal(r.originalBoundPreserved,true);assert.equal(r.worldMutated,false);
 assert.equal(r.history1,r.history.includes("H1"));assert.equal(r.history2,r.history.includes("H2"));assert.equal(r.memory1,r.memory.includes("M1"));assert.equal(r.memory2,r.memory.includes("M2"));
 assert.equal(r.standing,!r.matching?"Current applicability unresolved":r.checked?"Refuted in the original scope":"Unresolved proposal");
 assert.equal(r.reuse,!r.scientific?"No admitted exclusion":r.currentExclusion?"Exact current exclusion reusable":"Historical exclusion · revalidation required");
 checked++;
}
assert.equal(checked,1536);
const all=Object.fromEntries(keys.map(k=>[k,true]));
for(const args of [[0,"matched","A",all],[1,"bad","A",all],[1,"matched","bad",all],[1,"matched","A",null],[1,"matched","A",{...all,history1:1}],[1,"matched","A",{...all,extra:true}]])assert.throws(()=>evaluateContinuity(...args),RangeError);
assert.ok(10>=10&&10+10<21);
console.log("Lesson 15: 1536 configurations agree with staged reference; historical, Memory, scope and lineage invariants and invalid controls passed.");
