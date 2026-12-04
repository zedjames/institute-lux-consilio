import assert from "node:assert/strict";
import {CAPABILITIES,PROFILES,PHASES,REQUIREMENTS,effectiveCapabilities,nextStates,evaluateHealth} from "../assets/js/projection-governance-lesson16.mjs";
function reference(mode,phase,q,h,s){
 const requested=PROFILES[mode],d=s.diagnostics;
 const flags={diagnostics:d,audit:d,maintenance:d,repair:d&&s.repair,source:d&&s.source,provider:d&&phase==="ready",inquiry:d&&s.source&&phase==="ready",expanded:d&&s.source&&phase==="ready"&&s.expanded};
 const present=requested.includes(q)&&flags[q];
 const recursive=(m,p,steps)=>{
  const cap=k=>PROFILES[m].includes(k)&&({diagnostics:d,audit:d,maintenance:d,repair:d&&s.repair,source:d&&s.source,provider:d&&p==="ready",inquiry:d&&s.source&&p==="ready",expanded:d&&s.source&&p==="ready"&&s.expanded})[k];
  if(cap(q))return true;if(steps===0)return false;
  if(s.select&&d&&Object.keys(PROFILES).some(n=>n!==m&&recursive(n,p,steps-1)))return true;
  if(p==="failed"&&cap("repair")&&recursive(m,"repaired",steps-1))return true;
  return p==="repaired"&&s.restore&&d&&recursive(m,"ready",steps-1);
 };
 return {present,viable:recursive(mode,phase,h),effective:CAPABILITIES.filter(c=>requested.includes(c.id)&&flags[c.id]).map(c=>c.id)};
}
const keys=["diagnostics","source","repair","expanded","select","restore"],all={"diagnostics":true,"source":true,"repair":true,"expanded":true,"select":true,"restore":true};
let count=0;
for(const mode of Object.keys(PROFILES))for(const phase of Object.keys(PHASES))for(const q of Object.keys(REQUIREMENTS))for(const h of [0,2,4])for(let mask=0;mask<64;mask++){
 const s=Object.fromEntries(keys.map((k,i)=>[k,Boolean(mask&(1<<i))])),r=evaluateHealth(mode,phase,q,h,s),e=reference(mode,phase,q,h,s);
 assert.equal(r.present,e.present);assert.equal(r.viable,e.viable);assert.deepEqual(r.capabilities.filter(c=>c.standing==="effective").map(c=>c.id),e.effective);
 assert.equal(r.executionPerformed,false);assert.equal(r.authorityEffect,"none");assert.equal(r.historyPreserved,true);
 if(r.witness){let m=mode,p=phase;for(const action of r.witness){const n=nextStates(m,p,s).find(n=>n.action===action);assert.ok(n);m=n.mode;p=n.phase;}assert.ok(effectiveCapabilities(m,p,s).some(c=>c.id===q&&c.standing==="effective"));assert.ok(r.witness.length<=h);}
 count++;
}
assert.equal(count,8640);
assert.equal(evaluateHealth("Flow","failed","inquiry",4,all).witness.length,4);
assert.equal(evaluateHealth("Flow","failed","inquiry",2,all).viable,false);
assert.equal(evaluateHealth("Flow","repaired","inquiry",2,all).witness.length,1);
assert.equal(evaluateHealth("Nova","ready","expanded",4,{...all,expanded:false}).viable,false);
for(const args of [["bad","ready","audit",4,all],["Flow","bad","audit",4,all],["Flow","ready","bad",4,all],["Flow","ready","audit",1,all],["Flow","ready","audit",4,{...all,source:1}],["Flow","ready","audit",4,{...all,extra:true}]])assert.throws(()=>evaluateHealth(...args),RangeError);
console.log("Lesson 16: 8640 configurations match independent recursive reachability and closed-form capability reference; witnesses and invalid controls checked.");
