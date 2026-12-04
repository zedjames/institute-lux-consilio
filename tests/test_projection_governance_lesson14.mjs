import assert from "node:assert/strict";
import {CLAIMS,evaluateStanding} from "../assets/js/projection-governance-lesson14.mjs";
const keys=["source","computation","proof","kernel","bridge","validation"];
let checked=0,established=0,eligible=0;
for(const claim of CLAIMS.map(c=>c.id))for(const scope of ["matched","changed"])for(let mask=0;mask<64;mask++)for(const grant of [false,true]){
 const records=Object.fromEntries(keys.map((k,i)=>[k,Boolean(mask&(1<<i))])),r=evaluateStanding(claim,scope,records,grant),m=scope==="matched"?mask:0;
 const expected={observation:!!(m&1),finite:!!(m&2),theorem:!!(m&12),physical:(m&17)===17&&!!(m&12),empirical:!!(m&32)}[claim];
 assert.equal(r.established,expected);assert.equal(r.formal,claim==="theorem"&&!!(m&8));assert.equal(r.eligible,expected&&grant);assert.equal(r.missing.length===0,expected);
 assert.equal(r.admissionPerformed,false);assert.equal(r.authorityEffect,"none");
 assert.deepEqual(r.active,keys.filter((_,i)=>m&(1<<i)));assert.deepEqual(r.historical,scope==="changed"?keys.filter((_,i)=>mask&(1<<i)):[]);
 established+=Number(expected);eligible+=Number(expected&&grant);checked++;
}
assert.equal(checked,1280);assert.equal(established,312);assert.equal(eligible,156);
let tested=0,applicable=0,counterexamples=0;
for(let a=0;a<=20;a++)for(let b=0;b<=20;b++){tested++;if(a>=10&&b>=10){applicable++;if(a+b<20)counterexamples++;}}
assert.deepEqual([tested,applicable,counterexamples],[441,121,0]);assert.ok(10>=10&&10>=10&&10+10<21);
const all=Object.fromEntries(keys.map(k=>[k,true]));
for(const args of [["bad","matched",all,true],["theorem","bad",all,true],["theorem","matched",null,true],["theorem","matched",{...all,proof:1},true],["theorem","matched",{...all,extra:true},true],["theorem","matched",all,1]])assert.throws(()=>evaluateStanding(...args),RangeError);
console.log("Lesson 14: all 1280 evidence/claim configurations checked; 312 established, 156 eligible for modeled admission; arithmetic and invalid controls passed.");
