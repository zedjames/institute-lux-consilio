import assert from "node:assert/strict";
import {projectVoxels,compareObjects,OBJECTS} from "../assets/js/projection-governance-lesson05.mjs";
const cells=Array.from({length:8},(_,n)=>[n&1,(n>>1)&1,(n>>2)&1]);
function reference(state,view){
 const occupied=new Set(state.map(c=>c.join(",")));
 const coordinates={top:(u,v,w)=>[u,v,w],front:(u,v,w)=>[u,w,v],side:(u,v,w)=>[w,u,v]};
 return [1,0].map(v=>[0,1].map(u=>[0,1].some(w=>occupied.has(coordinates[view](u,v,w).join(",")))));
}
let checked=0;
for(let mask=0;mask<256;mask++){
 const state=cells.filter((_,i)=>mask&(1<<i));
 for(const view of ["top","front","side"]){assert.deepEqual(projectVoxels(state,view),reference(state,view));checked++;}
}
assert.equal(checked,768);
assert.equal(compareObjects("top"),true);assert.equal(compareObjects("front"),false);assert.equal(compareObjects("side"),false);
assert.equal(OBJECTS.A.length,4);assert.equal(OBJECTS.B.length,4);assert.notDeepEqual(OBJECTS.A,OBJECTS.B);
for(const [state,view] of [[null,"top"],[[[2,0,0]],"top"],[[[0,0]],"top"],[[[0,0,0],[0,0,0]],"top"],[[],"diagonal"],[[],"toString"]])assert.throws(()=>projectVoxels(state,view),RangeError);
console.log("Lesson 5: all 768 finite projections match independent viewing-line enumeration; witness and invalid controls passed.");
