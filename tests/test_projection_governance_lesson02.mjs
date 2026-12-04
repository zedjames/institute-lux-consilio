import assert from "node:assert/strict";
import {evaluateLaboratory} from "../assets/js/projection-governance-lesson02.mjs";
const edges=["M>A","A>M","A>R","R>A","M>R","R>M"], nodes=["M","A","R"];
// Independent event-propagation reference: observations, analysis and feedback are distinct materials.
function reference(active){
 const materials={M:new Set(["obs"]),A:new Set(),R:new Set()};
 let changed=true,review=false;
 while(changed){
  changed=false;
  if(materials.A.has("obs")&&!materials.A.has("analysis")){materials.A.add("analysis");changed=true;}
  if(materials.R.has("obs")&&materials.R.has("analysis")&&!materials.R.has("feedback")){materials.R.add("feedback");review=true;changed=true;}
  for(const e of active){const [a,b]=e.split(">");for(const x of materials[a])if(!materials[b].has(x)){materials[b].add(x);changed=true;}}
 }
 return [materials.A.has("analysis"),review,materials.M.has("feedback")];
}
let checked=0;
for(let mask=0;mask<64;mask++){
 const active=edges.filter((_,i)=>mask&(1<<i)),r=evaluateLaboratory(active),expected=reference(active);
 assert.deepEqual([r.analysis,r.review,r.feedback],expected);
 assert.equal(r.relationshipCount,active.length);assert.equal(r.capacityCount,expected.filter(Boolean).length);
 checked++;
}
assert.equal(checked,64);
assert.deepEqual([["M>A","A>R"],["A>M","R>A"],["M>A","A>R","R>M"],["M>R","R>A"],["M>R","R>A","A>M"]].map(e=>evaluateLaboratory(e).capacityCount),[2,0,3,1,3]);
for(const bad of [null,["M>M"],["M>A","M>A"],["X>A"],[1]])assert.throws(()=>evaluateLaboratory(bad),RangeError);
console.log("Lesson 2: all 64 directed relationship configurations match independent material propagation; invalid-input controls passed.");
