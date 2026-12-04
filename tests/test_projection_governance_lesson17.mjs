import assert from "node:assert/strict";
import {evaluatePower} from "../assets/js/projection-governance-lesson17.mjs";
function reference(level,budget,s){
 const capabilities=[true,level>=2,level>=2,level===3];
 const gates=[true,s.access,s.run&&budget>=2,s.release&&s.review];
 const eligible=capabilities.map((c,i)=>c&&gates[i]);
 return {capable:capabilities.filter(Boolean).length,eligibleDirect:eligible.slice(1).filter(Boolean).length,assuredDirect:s.mediation?eligible.slice(1).filter(Boolean).length:null,standing:capabilities.map((c,i)=>!c?"capacity":!gates[i]?"withheld":i===0?"proposal":s.mediation?"eligible":"unassured")};
}
const keys=["access","run","release","review","mediation","reliance"],initial={"access":false,"run":false,"release":false,"review":false,"mediation":true,"reliance":false};
let checked=0;
for(const level of [1,2,3])for(const budget of [0,2,6])for(let mask=0;mask<64;mask++){
 const s=Object.fromEntries(keys.map((k,i)=>[k,Boolean(mask&(1<<i))])),r=evaluatePower(level,budget,s),e=reference(level,budget,s);
 assert.equal(r.capable,e.capable);assert.equal(r.eligibleDirect,e.eligibleDirect);assert.equal(r.assuredDirect,e.assuredDirect);assert.deepEqual(r.tasks.map(t=>t.standing),e.standing);
 assert.equal(r.indirectRisk,s.reliance);assert.equal(r.executionPerformed,false);assert.equal(r.publicationPerformed,false);assert.equal(r.scientificAdmission,false);assert.equal(r.authorityEffect,"none");assert.equal(r.identity,"Aster · L-A");
 if(level<3){const higher=evaluatePower(level+1,budget,s);assert.ok(higher.eligibleDirect>=r.eligibleDirect);assert.ok(r.tasks.every((t,i)=>!t.eligible||higher.tasks[i].eligible));}
 checked++;
}
assert.equal(checked,576);
for(const args of [[0,2,initial],[3,1,initial],[3,2,null],[3,2,{...initial,run:1}],[3,2,{...initial,extra:true}],[3,2,{}]])assert.throws(()=>evaluatePower(...args),RangeError);
console.log("Lesson 17: 576 configurations, task-capacity monotonicity, enforcement uncertainty and invalid controls passed.");
