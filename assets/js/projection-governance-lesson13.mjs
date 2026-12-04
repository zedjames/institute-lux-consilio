// Lesson 13: synthetic resource model; no execution, real resource consumption or authority.
export function evaluateResources(scope,budget,objective,s){
 const keys=["theorem","source","application","extension","negative","routeA","routeB"];
 if(!["matched","changed"].includes(scope)||![0,3,6,14].includes(budget)||!["cost","latency"].includes(objective)||!s||typeof s!=="object"||Array.isArray(s)||Object.keys(s).length!==keys.length||keys.some(k=>!Object.prototype.hasOwnProperty.call(s,k)||typeof s[k]!=="boolean"))throw new RangeError("Expected registered scope, budget, objective and seven Boolean conditions.");
 const current=scope==="matched";
 const accepted=k=>current&&s[k];
 const obligations=[
 {id:"theorem",label:"Establish the threshold theorem",required:1,covered:Number(accepted("theorem"))},
 {id:"application",label:"Establish the source application",required:2,covered:Number(accepted("source"))+Number(accepted("application"))},
 {id:"extension",label:"Establish the stronger bound",required:1,covered:Number(accepted("extension"))}
 ].map(o=>({...o,standing:o.covered===o.required?"reused":o.covered>0?"partial":"unresolved"}));
 const reused=obligations.filter(o=>o.standing==="reused").length,residual=obligations.length-reused,negative=accepted("negative");
 const investigation=residual>0,presentation=obligations.some(o=>o.covered>0)||negative;
 const purpose=investigation?(presentation?"investigation and presentation":"investigation"):(presentation?"presentation":"none");
 const work=2*residual+Number(presentation);
 const routes=[{id:"A",authorized:s.routeA,cost:work,latency:3*work},{id:"B",authorized:s.routeB,cost:2*work,latency:work}].map(r=>({...r,eligible:work>0&&r.authorized&&r.cost<=budget}));
 const eligible=routes.filter(r=>r.eligible).sort((a,b)=>a[objective]-b[objective]||a.id.localeCompare(b.id));
 return {obligations,reused,residual,negative,remainingScientificRoutes:negative?["alternative"]:["direct","alternative"],investigation,presentation,purpose,work,routes,selected:eligible[0]?.id||null,authorityEffect:"none",dispatch:false,memoryAdmission:false,scientificAdmission:false};
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("resource-lab");
 if(lab){
  const scope=lab.querySelector("#scope-select"),budget=lab.querySelector("#budget-select"),objective=lab.querySelector("#objective-select"),inputs=[...lab.querySelectorAll("[data-condition]")];
  const initial={"theorem":true,"source":true,"application":false,"extension":false,"negative":true,"routeA":true,"routeB":true},names={"reused":"Reused","partial":"Partially reduced","unresolved":"Unresolved"};
  function render(){
   const s=Object.fromEntries(inputs.map(el=>[el.dataset.condition,el.checked])),r=evaluateResources(scope.value,Number(budget.value),objective.value,s);
   for(const o of r.obligations){const el=lab.querySelector('[data-obligation="'+o.id+'"]');el.dataset.standing=o.standing;el.querySelector("[data-standing-label]").textContent=names[o.standing];el.querySelector("[data-coverage]").textContent=o.covered+" of "+o.required+" required relations available";}
   lab.querySelector("#reused-count").textContent=String(r.reused);lab.querySelector("#residual-count").textContent=String(r.residual);lab.querySelector("#work-count").textContent=String(r.work);
   lab.querySelector("#negative-result").textContent=r.negative?"The exact admitted obstruction excludes the direct construction. The alternative remains open to examination if needed; exclusion does not solve an obligation.":"No exact current exclusion is available. Both candidate constructions remain open to examination if needed.";
   lab.querySelector("#residual-verdict").dataset.purpose=r.purpose;
   lab.querySelector("#residual-purpose").textContent=r.purpose.charAt(0).toUpperCase()+r.purpose.slice(1);
   lab.querySelector("#residual-detail").textContent=r.residual+" unresolved obligation(s) require investigation. "+(r.presentation?"Presentation of the retained evidence remains a separate modeled need.":"No retained-evidence presentation need is stipulated.");
   for(const route of r.routes){const tr=lab.querySelector('[data-route="'+route.id+'"]');tr.querySelector("[data-cost]").textContent=String(route.cost);tr.querySelector("[data-latency]").textContent=String(route.latency);tr.querySelector("[data-eligible]").textContent=route.eligible?"Eligible":!route.authorized?"Unauthorized":"Over allowance";}
   lab.querySelector("#route-verdict").dataset.standing=r.selected?"proposal":"withheld";
   lab.querySelector("#selected-route").textContent=r.selected?"Route "+r.selected+" selected for the residual need.":"No eligible route selected.";
   lab.querySelector("#route-detail").textContent=r.selected?"Selection is restricted to authorized routes within the available allowance. No execution or expenditure has occurred.":"The residual inquiry remains identifiable. A resource objective cannot widen authority or the allowance.";
  }
  [scope,budget,objective,...inputs].forEach(el=>el.addEventListener("change",render));
  lab.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>{
   const p=btn.dataset.preset;scope.value=p==="changed"?"changed":"matched";budget.value=p==="full"?"3":"6";objective.value="cost";
   inputs.forEach(el=>el.checked=p==="full"?true:initial[el.dataset.condition]);render();
  }));
  render();lab.querySelector("#resource-controls").disabled=false;
 }
}
