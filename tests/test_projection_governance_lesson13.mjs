import assert from "node:assert/strict";
import {evaluateResources} from "../assets/js/projection-governance-lesson13.mjs";
const keys=["theorem","source","application","extension","negative","routeA","routeB"];
// Independent bitmask specification of exact coverage and eligible-route selection.
let checked=0;
for(const scope of ["matched","changed"])for(const budget of [0,3,6,14])for(const objective of ["cost","latency"])for(let mask=0;mask<128;mask++){
 const s=Object.fromEntries(keys.map((k,i)=>[k,Boolean(mask&(1<<i))])),r=evaluateResources(scope,budget,objective,s);
 const inherited=scope==="matched"?mask&31:0;
 const reused=Number(!!(inherited&1))+Number((inherited&6)===6)+Number(!!(inherited&8));
 const residual=3-reused,presentation=inherited!==0,work=2*residual+Number(presentation);
 const a=!!(mask&32)&&work<=budget,b=!!(mask&64)&&2*work<=budget;
 const selected=objective==="cost"?(a?"A":b?"B":null):(b?"B":a?"A":null);
 assert.equal(r.reused,reused);assert.equal(r.residual,residual);assert.equal(r.presentation,presentation);assert.equal(r.investigation,residual>0);
 assert.equal(r.work,work);assert.equal(r.negative,!!(inherited&16));assert.deepEqual(r.remainingScientificRoutes,inherited&16?["alternative"]:["direct","alternative"]);
 assert.deepEqual(r.routes.map(x=>x.eligible),[a,b]);assert.equal(r.selected,selected);
 assert.equal(r.dispatch,false);assert.equal(r.authorityEffect,"none");assert.equal(r.memoryAdmission,false);assert.equal(r.scientificAdmission,false);
 checked++;
}
assert.equal(checked,2048);
const all=Object.fromEntries(keys.map(k=>[k,true]));
assert.equal(evaluateResources("matched",3,"cost",all).purpose,"presentation");
assert.equal(evaluateResources("matched",3,"latency",all).selected,"B");
assert.equal(evaluateResources("matched",3,"latency",{...all,routeB:false}).selected,"A");
for(const args of [["bad",3,"cost",all],["matched",1,"cost",all],["matched",3,"bad",all],["matched",3,"cost",null],["matched",3,"cost",{...all,negative:1}],["matched",3,"cost",{...all,extra:true}]])assert.throws(()=>evaluateResources(...args),RangeError);
console.log("Lesson 13: 2048 finite configurations agree with independent bitmask specification; presentation, scope, route and authority controls passed.");
