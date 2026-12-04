// Lesson 12: finite educational World; synthetic source bank and independent arithmetic enumeration.
export const OBJECTS=[{"id":"T","label":"T · Theorem statement","kind":"Formal World","content":"For integers a,b in 0…20, if a ≥ 10 and b ≥ 10, then a + b ≥ 20.","detail":"Identifies the bounded claim and its hypotheses."},{"id":"D","label":"D · Domain and threshold","kind":"Formal World","content":"Domain: {0,1,…,20}. Meets threshold means n ≥ 10.","detail":"Defines the admissible values and the declared condition."},{"id":"L","label":"L · Arithmetic dependency","kind":"Formal World","content":"Adding two nonnegative integers gives a nonnegative integer. Write a + b − 20 = (a − 10) + (b − 10).","detail":"Provides the mathematical relation supporting T."},{"id":"V","label":"V · Archived check record","kind":"Evidence record","content":"Synthetic archived record at revision W1: T checked over 441 ordered pairs, 121 satisfying the hypotheses, zero counterexamples.","detail":"A stipulated historical check record, not a new execution."},{"id":"S","label":"S · Original observation","kind":"Source World","content":"Synthetic source record at W1: a = 12, b = 14. Both belong to the declared domain.","detail":"The source values needed to apply T to this example."}];
export function finiteCheck(){
 let tested=0,applicable=0,counterexamples=0;
 for(let a=0;a<=20;a++)for(let b=0;b<=20;b++){tested++;if(a>=10&&b>=10){applicable++;if(a+b<20)counterexamples++;}}
 return {tested,applicable,counterexamples,passed:counterexamples===0};
}
export function evaluateWorld(scope,requested,s){
 const keys=["residence","read","check"];
 if(!["basic","extended"].includes(scope)||!Array.isArray(requested)||requested.some(k=>!OBJECTS.some(o=>o.id===k))||new Set(requested).size!==requested.length||!s||typeof s!=="object"||Array.isArray(s)||Object.keys(s).length!==keys.length||keys.some(k=>!Object.prototype.hasOwnProperty.call(s,k)||typeof s[k]!=="boolean"))throw new RangeError("Expected registered scope, distinct World objects and three Boolean conditions.");
 const permitted=scope==="basic"?["T","D"]:OBJECTS.map(o=>o.id);
 const inspected=OBJECTS.map(o=>o.id).filter(k=>requested.includes(k)&&permitted.includes(k)&&s.residence&&s.read);
 const has=k=>inspected.includes(k);
 const dependencies=["T","D","L"].every(has);
 const archived=has("V");
 const canCheck=dependencies&&s.check;
 const application=dependencies&&has("S");
 return {inspected,withheld:requested.filter(k=>!inspected.includes(k)),statement:has("T"),dependencies,archived,canCheck,application,sourcePreserved:true,admission:false};
}
export function runIndependent(scope,requested,s){
 const r=evaluateWorld(scope,requested,s);
 return r.canCheck?{status:"checked",...finiteCheck()}:{status:"withheld",tested:0,applicable:0,counterexamples:null,passed:false};
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("world-lab");
 if(lab){
  const scope=lab.querySelector("#scope-select"),inputs=[...lab.querySelectorAll("[data-condition]")],objects=[...lab.querySelectorAll("[data-object]")],button=lab.querySelector("#run-check");
  const state=()=>Object.fromEntries(inputs.map(el=>[el.dataset.condition,el.checked]));
  const requested=()=>objects.filter(el=>el.checked).map(el=>el.dataset.object);
  function render(){
   const r=evaluateWorld(scope.value,requested(),state());
   for(const el of lab.querySelectorAll("[data-record]")){
    const k=el.dataset.record,seen=r.inspected.includes(k);el.dataset.inspected=String(seen);
    el.querySelector("[data-status]").textContent=seen?"Inspected":r.withheld.includes(k)?"Withheld":"Not requested";el.querySelector("[data-content]").hidden=!seen;
   }
   for(const k of ["statement","dependencies","archived","canCheck","application"]){const el=lab.querySelector('[data-result="'+k+'"]');el.dataset.available=String(r[k]);el.querySelector("[data-state]").textContent=r[k]?"Yes":"No";}
   lab.querySelector("#world-verdict").dataset.standing=r.application?"proposal":"withheld";
   lab.querySelector("#world-state").textContent=!state().residence?"Residence requires reconciliation.":!state().read?"Source inspection withheld.":r.application?"Scoped source application established.":r.dependencies?"Mathematical dependency coverage established.":r.statement?"Statement encountered; coverage remains partial.":"The theorem statement has not been encountered.";
   const reasons=[r.withheld.length?"Requested objects withheld: "+r.withheld.join(", ")+".":"No requested object withheld.",r.dependencies?"T, D and L are inspected.":"The declared dependency coverage is incomplete.",r.archived?"Archived check record accessible.":"Archived check record not inspected.",r.canCheck?"A fresh check is eligible.":"A fresh check requires dependency coverage and check authorization."];
   lab.querySelector("#world-reason").textContent=reasons.join(" ");
   lab.querySelector("#application-result").hidden=!r.application;
   button.disabled=false;lab.querySelector("#check-result").dataset.outcome="none";lab.querySelector("#check-state").textContent="No new check performed.";lab.querySelector("#check-detail").textContent="An archived verification record and a newly performed check have distinct standing.";
  }
  [scope,...inputs,...objects].forEach(el=>el.addEventListener("change",render));
  lab.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>{
   const p=btn.dataset.preset,selected=p==="statement"?["T"]:p==="trace"?["T","D","L"]:p==="archive"?["T","D","L","V"]:OBJECTS.map(o=>o.id);
   scope.value=p==="statement"||p==="trace"?"basic":"extended";
   inputs.forEach(el=>el.checked=el.dataset.condition!=="check"||p==="full");
   objects.forEach(el=>el.checked=selected.includes(el.dataset.object));render();
  }));
  button.addEventListener("click",()=>{
   const r=runIndependent(scope.value,requested(),state());lab.querySelector("#check-result").dataset.outcome=r.status;
   lab.querySelector("#check-state").textContent=r.status==="checked"?"Independent finite check completed.":"Independent check withheld.";
   lab.querySelector("#check-detail").textContent=r.status==="checked"?r.tested+" pairs examined; "+r.applicable+" satisfy the hypotheses; "+r.counterexamples+" counterexamples. Original source unchanged; no admission performed.":"Dependency coverage and separate check authorization are required. No computation performed.";
   button.disabled=true;
  });
  render();lab.querySelector("#world-controls").disabled=false;
 }
}
