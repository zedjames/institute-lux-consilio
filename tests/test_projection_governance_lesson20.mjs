import assert from "node:assert/strict";
import {SCOPES,evaluateExchange} from "../assets/js/projection-governance-lesson20.mjs";
function reference(scope,budget,mask){
 const theory=(mask&3)===3,application=theory&&!!(mask&256),packet=application&&scope==="exact"&&(mask&12)===12,computed=packet&&budget===2,receipt=computed&&(mask&48)===48,reviewed=receipt&&!!(mask&512),returned=reviewed&&(mask&192)===192;
 return {adequate:scope!=="sum",minimal:scope==="exact",theory,application,packet,computed,receipt,reviewed,returned,units:computed?2:0};
}
const keys=["theoryOut","theoryIn","packetOut","packetIn","receiptOut","receiptIn","resultOut","resultIn","current","review"];
let checked=0,complete=0;
for(const scope of Object.keys(SCOPES))for(const budget of [0,1,2])for(let mask=0;mask<1024;mask++){
 const s=Object.fromEntries(keys.map((k,i)=>[k,Boolean(mask&(1<<i))])),r=evaluateExchange(scope,budget,s),e=reference(scope,budget,mask);
 for(const [k,v] of Object.entries(e))assert.equal(r[k],v);
 assert.equal(r.localObservationPreserved,true);assert.equal(r.theoremPreserved,true);assert.equal(r.ownersPreserved,true);assert.equal(r.actualExchange,false);assert.equal(r.actualAdmission,false);assert.equal(r.actualExpenditure,false);assert.equal(r.authorityEffect,"none");
 assert.deepEqual(r.arithmetic,e.computed?{a:12,b:14,sum:26,hypotheses:true,bound:true}:null);
 checked++;complete+=Number(r.returned);
}
assert.deepEqual([checked,complete],[9216,1]);
for(const args of [["bad",2,{"theoryOut":true,"theoryIn":true,"packetOut":true,"packetIn":true,"receiptOut":true,"receiptIn":true,"resultOut":true,"resultIn":true,"current":true,"review":true}],["exact",3,{"theoryOut":true,"theoryIn":true,"packetOut":true,"packetIn":true,"receiptOut":true,"receiptIn":true,"resultOut":true,"resultIn":true,"current":true,"review":true}],["exact",2,null],["exact",2,{"theoryOut":true,"theoryIn":true,"packetOut":true,"packetIn":true,"receiptOut":true,"receiptIn":true,"resultOut":true,"resultIn":true,"current":true,"review":1}],["exact",2,{"theoryOut":true,"theoryIn":true,"packetOut":true,"packetIn":true,"receiptOut":true,"receiptIn":true,"resultOut":true,"resultIn":true,"current":true,"review":true,"extra":true}],["exact",2,{}]])assert.throws(()=>evaluateExchange(...args),RangeError);
assert.equal(12+14,6+20);assert.ok(12>=10&&14>=10&&6<10);
console.log("Lesson 20: 9216 configurations matched independent bitmask reference; exact insufficiency witness, local preservation and invalid controls passed.");
