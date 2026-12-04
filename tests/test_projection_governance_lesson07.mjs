import assert from "node:assert/strict";
import {evaluateProjection,FIELDS,ROLES,TASKS,STATES} from "../assets/js/projection-governance-lesson07.mjs";
assert.equal(STATES.length,24);assert.equal(new Set(STATES.map(s=>JSON.stringify([s.role,s.outcome,s.reference,s.privateNote]))).size,24);
// Independent closed-form information test on the Cartesian state bank, and separate policy matrix.
function reference(role,task,grant,selected){
 const set=new Set(selected);
 const sufficient=task==="orientation"?set.has("role"):task==="completion"?set.has("complete")||set.has("outcome"):set.has("outcome")&&set.has("reference");
 const allowed=role==="visitor"&&task!=="orientation"?[]:task==="orientation"?["role"]:task==="completion"?["role","complete"]:role==="operator"||(role==="provider"&&grant)?["role","complete","outcome","reference"]:["role","complete"];
 const taskAllowed=role!=="visitor"||task==="orientation";
 const permitted=taskAllowed&&selected.every(k=>allowed.includes(k));
 return {sufficient,allowed,permitted,taskAllowed,eligible:sufficient&&permitted};
}
let checked=0,eligible=0;
for(const role of ROLES.map(r=>r.id))for(const task of TASKS.map(t=>t.id))for(const grant of [false,true])for(let mask=0;mask<32;mask++){
 const selected=FIELDS.filter((_,i)=>mask&(1<<i)).map(f=>f.id);
 const r=evaluateProjection(role,task,grant,selected),expected=reference(role,task,grant,selected);
 for(const [k,v] of Object.entries(expected))assert.deepEqual(r[k],v);
 assert.equal(r.witness===null,r.sufficient);
 if(r.witness){
  const a=STATES.find(s=>s.id===r.witness.a),b=STATES.find(s=>s.id===r.witness.b);
  assert.deepEqual(selected.map(k=>a[k]),selected.map(k=>b[k]));
  assert.notDeepEqual(r.witness.aAnswer,r.witness.bAnswer);
 }
 assert.equal(r.preview.length,r.eligible?selected.length:0);
 assert.ok(!r.preview.some(p=>p.field==="privateNote"));
 if(r.sufficient)assert.deepEqual(r.removable,r.ordered.filter(k=>reference(role,task,grant,selected.filter(x=>x!==k)).sufficient));
 eligible+=Number(r.eligible);checked++;
}
assert.equal(checked,576);
assert.equal(evaluateProjection("provider","outcome",false,["role","complete"]).sufficient,false);
assert.equal(evaluateProjection("provider","outcome",false,["outcome","reference"]).eligible,false);
assert.equal(evaluateProjection("provider","outcome",true,["outcome","reference"]).eligible,true);
assert.equal(evaluateProjection("provider","outcome",true,["outcome","reference","privateNote"]).eligible,false);
assert.equal(evaluateProjection("provider","completion",true,["outcome"]).permitted,false);
for(const args of [["other","orientation",false,[]],["visitor","bad",false,[]],["visitor","orientation",1,[]],["visitor","orientation",false,null],["visitor","orientation",false,["role","role"]],["visitor","orientation",false,["other"]]])assert.throws(()=>evaluateProjection(...args),RangeError);
console.log("Lesson 7: all 576 policy/representation configurations match independent criteria; "+eligible+" eligible; witnesses and invalid controls passed.");
