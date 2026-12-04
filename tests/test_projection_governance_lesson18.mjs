import assert from "node:assert/strict";
import {ROLES,SCOPES,FACULTIES,evaluateGenesis} from "../assets/js/projection-governance-lesson18.mjs";
function reference(role,scope,faculty,mask){
 const coherent=role==="orientation"?scope==="public"&&faculty==="orientation":scope==="scientific"&&faculty==="research";
 return {coherent,sponsored:coherent&&(mask&1)===1,ratified:coherent&&(mask&3)===3,prepared:coherent&&(mask&15)===15,recorded:coherent&&(mask&31)===31,verified:coherent&&(mask&63)===63,resident:coherent&&(mask&127)===127,dialogue:coherent&&mask===255};
}
const keys=["sponsor","ratify","qualify","isolate","authorize","replay","residence","dialogue"],initial={"sponsor":false,"ratify":false,"qualify":false,"isolate":true,"authorize":false,"replay":false,"residence":false,"dialogue":false};
let checked=0,recorded=0,verified=0,dialogue=0;
for(const role of Object.keys(ROLES))for(const scope of Object.keys(SCOPES))for(const faculty of Object.keys(FACULTIES))for(let mask=0;mask<256;mask++){
 const s=Object.fromEntries(keys.map((k,i)=>[k,Boolean(mask&(1<<i))])),r=evaluateGenesis(role,scope,faculty,s),e=reference(role,scope,faculty,mask);
 for(const [k,v] of Object.entries(e))assert.equal(r[k],v);
 assert.equal(r.actualGenesis,false);assert.equal(r.actualProviderCall,false);assert.equal(r.publicAccess,false);assert.equal(r.parent,null);assert.equal(r.authorityEffect,"none");assert.equal(r.asterUnchanged,true);
 assert.equal(r.identity,e.recorded?"Lumen · fictional lineage L-L":"Prospective Lumen · no genesis event");
 assert.equal(r.standing,!e.coherent?"incoherent":e.dialogue?"dialogue":e.resident?"residence":e.verified?"verified":e.recorded?"recorded":e.prepared?"prepared":e.ratified?"ratified":e.sponsored?"sponsored":"draft");
 checked++;recorded+=Number(r.recorded);verified+=Number(r.verified);dialogue+=Number(r.dialogue);
}
assert.deepEqual([checked,recorded,verified,dialogue],[2048,16,8,2]);
for(const args of [["unknown","public","orientation",{"sponsor":false,"ratify":false,"qualify":false,"isolate":true,"authorize":false,"replay":false,"residence":false,"dialogue":false}],["orientation","unknown","orientation",{"sponsor":false,"ratify":false,"qualify":false,"isolate":true,"authorize":false,"replay":false,"residence":false,"dialogue":false}],["orientation","public","unknown",{"sponsor":false,"ratify":false,"qualify":false,"isolate":true,"authorize":false,"replay":false,"residence":false,"dialogue":false}],["orientation","public","orientation",null],["orientation","public","orientation",{"sponsor":false,"ratify":false,"qualify":false,"isolate":true,"authorize":false,"replay":1,"residence":false,"dialogue":false}],["orientation","public","orientation",{"sponsor":false,"ratify":false,"qualify":false,"isolate":true,"authorize":false,"replay":false,"residence":false,"dialogue":false,"extra":true}]])assert.throws(()=>evaluateGenesis(...args),RangeError);
console.log("Lesson 18: 2048 configurations match separate bitmask reference; identity, isolation, public boundary and invalid controls passed.");
