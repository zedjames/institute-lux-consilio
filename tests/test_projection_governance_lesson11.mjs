import assert from "node:assert/strict";
import {evaluateIntention,simulateAttempt} from "../assets/js/projection-governance-lesson11.mjs";
const keys=["mandate","commission","permission","selection","route","ledger"];
// Separate transition reference and explicit allowed request population.
function reference(scope,units,time,s){
 const events=new Set();
 if(s.mandate)events.add("mandate");
 if(events.has("mandate")&&s.commission)events.add("commission");
 if(events.has("commission")&&s.permission)events.add("permission");
 if(events.has("permission")&&s.selection)events.add("selected");
 const eligible=events.has("selected")&&s.route&&s.ledger&&scope==="public"&&time==="active"&&[1,2].includes(units);
 return {...Object.fromEntries(["mandate","commission","permission","selected"].map(k=>[k,events.has(k)])),eligible};
}
let checked=0,eligible=0;
for(const scope of ["public","restricted"])for(const units of [1,2,3,5])for(const time of ["active","expired"])for(let mask=0;mask<64;mask++){
 const s=Object.fromEntries(keys.map((k,i)=>[k,Boolean(mask&(1<<i))])),r=evaluateIntention(scope,units,time,s),a=simulateAttempt(scope,units,time,s),expected=reference(scope,units,time,s);
 for(const [k,v] of Object.entries(expected))assert.equal(r[k],v);
 assert.equal(r.eligible,r.blockers.length===0);
 assert.equal(a.charged,expected.eligible?units:0);assert.equal(a.receipt,expected.eligible?"SIM-EXEC-01":null);assert.equal(a.outcome,expected.eligible?"simulated":"withheld");
 assert.equal(a.remaining,s.ledger?2-a.charged:null);assert.equal(a.authorityEffect,"none");assert.equal(a.memoryAdmission,false);assert.equal(a.scientificAdmission,false);
 eligible+=Number(r.eligible);checked++;
}
assert.equal(checked,1024);assert.equal(eligible,2);
const all=Object.fromEntries(keys.map(k=>[k,true]));
for(const args of [["bad",1,"active",all],["public",0,"active",all],["public",1,"bad",all],["public",1,"active",null],["public",1,"active",{...all,route:1}],["public",1,"active",{...all,extra:true}]])assert.throws(()=>evaluateIntention(...args),RangeError);
console.log("Lesson 11: all 1024 configurations agree with separate reference; two eligible; receipt and admission invariants passed.");
