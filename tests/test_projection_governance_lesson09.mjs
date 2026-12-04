import assert from "node:assert/strict";
import {evaluateIdentity,EVENTS,PROVIDERS} from "../assets/js/projection-governance-lesson09.mjs";
const keys=["genesis","parent","authority","memory","world"];
// Separate transition table for the synthetic original and distinct descendant.
const validTransitions={continue:["aster-original","E3",true,false],restore:["aster-original","E3-R",true,false],fork:["aster-descendant","E3-F",false,true]};
let checked=0,accepted=0;
for(const event of EVENTS.map(e=>e.id))for(const provider of PROVIDERS.map(p=>p.id))for(let mask=0;mask<32;mask++){
 const conditions=Object.fromEntries(keys.map((k,i)=>[k,Boolean(mask&(1<<i))])),r=evaluateIdentity(event,provider,conditions);
 const expected=mask===31?validTransitions[event]:undefined;
 assert.equal(r.accepted,!!expected);
 assert.deepEqual([r.identity,r.head,r.same,r.forked],expected||["unbound","unchanged",false,false]);
 assert.equal(r.canExpress,!!expected&&provider!=="offline");
 assert.equal(r.originalUnchanged,!r.same);assert.equal(r.originalHistoryPreserved,true);
 assert.equal(r.parent,expected?"E2":"unbound");assert.equal(r.memory,expected?"M2":"unverified");assert.equal(r.world,expected?"W1":"unverified");
 assert.equal(r.failures.length,keys.filter(k=>!conditions[k]).length);
 accepted+=Number(r.accepted);checked++;
}
assert.equal(checked,384);assert.equal(accepted,9);
const all=Object.fromEntries(keys.map(k=>[k,true]));
for(const args of [["other","p1",all],["continue","other",all],["continue","p1",null],["continue","p1",{}],["continue","p1",{...all,memory:1}],["continue","p1",{...all,extra:true}]])assert.throws(()=>evaluateIdentity(...args),RangeError);
console.log("Lesson 9: all 384 event/provider/condition configurations agree with independent transition table; nine accepted; invalid controls passed.");
