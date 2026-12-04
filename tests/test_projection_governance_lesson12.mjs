import assert from "node:assert/strict";
import {evaluateWorld,runIndependent,finiteCheck,OBJECTS} from "../assets/js/projection-governance-lesson12.mjs";
const keys=["residence","read","check"],ids=OBJECTS.map(o=>o.id);
let checked=0,eligible=0;
for(const scope of ["basic","extended"])for(let mask=0;mask<32;mask++)for(let gates=0;gates<8;gates++){
 const request=ids.filter((_,i)=>mask&(1<<i)),s=Object.fromEntries(keys.map((k,i)=>[k,Boolean(gates&(1<<i))]));
 const r=evaluateWorld(scope,request,s),actual=(gates&3)===3?mask&(scope==="basic"?3:31):0;
 const dep=(actual&7)===7,archived=Boolean(actual&8),application=dep&&Boolean(actual&16),canCheck=dep&&Boolean(gates&4);
 assert.deepEqual(r.inspected,ids.filter((_,i)=>actual&(1<<i)));
 assert.deepEqual(r.withheld,request.filter(k=>!r.inspected.includes(k)));
 assert.equal(r.statement,Boolean(actual&1));assert.equal(r.dependencies,dep);assert.equal(r.archived,archived);assert.equal(r.application,application);assert.equal(r.canCheck,canCheck);
 const result=runIndependent(scope,request,s);
 assert.equal(result.status,canCheck?"checked":"withheld");assert.equal(result.tested,canCheck?441:0);
 assert.equal(result.applicable,canCheck?121:0);assert.equal(result.counterexamples,canCheck?0:null);
 assert.equal(r.sourcePreserved,true);assert.equal(r.admission,false);
 eligible+=Number(canCheck);checked++;
}
assert.equal(checked,512);assert.equal(eligible,4);
const independent=Array.from({length:21},(_,a)=>Array.from({length:21},(_,b)=>[a,b])).flat();
const applicable=independent.filter(([a,b])=>Math.min(a,b)>=10);
assert.deepEqual(finiteCheck(),{tested:independent.length,applicable:applicable.length,counterexamples:applicable.filter(([a,b])=>a+b<20).length,passed:true});
const all={residence:true,read:true,check:true};
for(const args of [["bad",[],all],["basic",null,all],["basic",["X"],all],["basic",["T","T"],all],["basic",[],{...all,read:1}],["basic",[],{...all,extra:true}]])assert.throws(()=>evaluateWorld(...args),RangeError);
console.log("Lesson 12: 512 configurations, four eligible check pathways, 441-pair arithmetic check and invalid controls passed.");
