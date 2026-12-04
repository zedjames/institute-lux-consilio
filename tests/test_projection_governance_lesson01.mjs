import assert from "node:assert/strict";
import {evaluateEnsemble,describeEnsemble} from "../assets/js/projection-governance-lesson01.mjs";
let qualifying=0, checked=0;
for(let a=1;a<=4;a++)for(let b=1;b<=4;b++)for(let c=1;c<=4;c++){
 const starts=[a,b,c], r=evaluateEnsemble(starts);
 // Independently enumerate the two played counts as explicit sets.
 const sets=starts.map(s=>new Set([s,s===4?1:s+1]));
 const shared=[1,2,3,4].filter(n=>sets.every(s=>s.has(n)));
 assert.deepEqual(r.sharedCounts,shared);
 assert.equal(r.individualEvents,6);
 assert.deepEqual(r.countTotals,[1,2,3,4].map(n=>sets.filter(s=>s.has(n)).length));
 assert.equal(r.meetsScore,a===1&&b===1&&c===1);
 assert.equal(describeEnsemble(r).verdict,r.meetsScore?"Target phrase realized.":"Target phrase not yet realized.");
 qualifying+=Number(r.meetsScore);checked++;
}
assert.equal(checked,64);assert.equal(qualifying,1);
for(const bad of [[],[0,1,2],[1,2,5],[1,1,1.5],["1",1,1]]) assert.throws(()=>evaluateEnsemble(bad),RangeError);
console.log("Lesson 1: all 64 timing configurations and invalid-input controls passed.");
