import assert from "node:assert/strict";
import {evaluateGovernance} from "../assets/js/projection-governance-lesson03.mjs";
const keys=["mandate","source","reviewer","packet","feedback","release","reviewReceipt","evidence"];
// Independent staged event construction: permissions are not execution receipts.
function reference(s){
 const records=new Set();
 if(s.mandate&&s.source)records.add("analysis-path");
 if(records.has("analysis-path")&&s.reviewer&&s.packet)records.add("review-path");
 if(records.has("review-path")&&s.feedback)records.add("feedback-path");
 if(records.has("review-path")&&s.release)records.add("release-path");
 if(records.has("release-path")&&s.reviewReceipt&&s.evidence)records.add("accepted");
 return ["analysis-path","review-path","feedback-path","release-path","accepted"].map(x=>records.has(x));
}
let accepted=0;
for(let mask=0;mask<256;mask++){
 const state=Object.fromEntries(keys.map((k,i)=>[k,Boolean(mask&(1<<i))]));
 const r=evaluateGovernance(state), expected=reference(state);
 assert.deepEqual([r.analysis,r.review,r.feedback,r.releasePath,r.accepted],expected);
 assert.equal(r.capacityCount,expected.slice(0,3).filter(Boolean).length);
 assert.equal(r.accepted,r.blockers.length===0);
 accepted+=Number(r.accepted);
}
assert.equal(accepted,2); // feedback is independently governed, not required for release.
const all=Object.fromEntries(keys.map(k=>[k,true]));
for(const bad of [null,[],{}, {...all,source:1},{...all,extra:true},{...all,evidence:null}]) assert.throws(()=>evaluateGovernance(bad),RangeError);
console.log("Lesson 3: all 256 configurations match independent staged construction, two accepted; invalid controls passed.");
