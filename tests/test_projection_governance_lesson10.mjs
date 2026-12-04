import assert from "node:assert/strict";
import {evaluateCognition,ROUTES,TASKS} from "../assets/js/projection-governance-lesson10.mjs";
const keys=["identity","context","grant","funding","ready","external","faculty"];
// Separate route qualification matrix and staged event reference.
const taskMatrix={local:["interpret"],hosted:["interpret","investigate"],none:[]};
function reference(route,task,source,s){
 const ev=new Set();
 if(route!=="none")ev.add("selected");
 if(taskMatrix[route].includes(task))ev.add("taskFit");
 if(ev.has("selected")&&s.grant&&!(route==="hosted"&&source==="restricted"&&!s.external))ev.add("disclosure");
 if(ev.has("taskFit")&&ev.has("disclosure")&&s.identity&&s.context&&s.funding&&s.ready)ev.add("dispatch");
 if(ev.has("dispatch")&&task==="investigate"&&s.faculty)ev.add("toolCrossing");
 if(ev.has("dispatch")&&(task==="interpret"||ev.has("toolCrossing")))ev.add("taskAvailable");
 return {...Object.fromEntries(["selected","taskFit","disclosure","dispatch","toolCrossing","taskAvailable"].map(k=>[k,ev.has(k)])),standing:ev.has("taskAvailable")?"proposal":ev.has("dispatch")?"tool-withheld":"withheld"};
}
let checked=0,available=0;
for(const route of ROUTES.map(r=>r.id))for(const task of TASKS.map(t=>t.id))for(const source of ["public","restricted"])for(let mask=0;mask<128;mask++){
 const s=Object.fromEntries(keys.map((k,i)=>[k,Boolean(mask&(1<<i))])),r=evaluateCognition(route,task,source,s);
 for(const [k,v] of Object.entries(reference(route,task,source,s)))assert.equal(r[k],v);
 assert.equal(r.identity,"Aster · L-A");assert.equal(r.memory,"M2");assert.equal(r.world,"W1");
 assert.equal(r.memoryAdmission,false);assert.equal(r.scientificAdmission,false);assert.equal(r.authorityEffect,"none");
 assert.equal(r.taskAvailable,r.blockers.length===0);
 available+=Number(r.taskAvailable);checked++;
}
assert.equal(checked,1536);assert.equal(available,17);
const all=Object.fromEntries(keys.map(k=>[k,true]));
for(const args of [["bad","interpret","public",all],["local","bad","public",all],["local","interpret","bad",all],["local","interpret","public",null],["local","interpret","public",{...all,grant:1}],["local","interpret","public",{...all,extra:true}]])assert.throws(()=>evaluateCognition(...args),RangeError);
console.log("Lesson 10: all 1536 configurations agree with staged reference; 17 task pathways available; resident and authority invariants passed.");
