// Lesson 17: original finite eligibility model. No live actions, disclosure or safety guarantee.
export const TASKS=[{"id":"interpret","label":"Interpret public material","level":1,"detail":"Produce a cognitive proposal within the stipulated public context."},{"id":"restricted","label":"Examine a restricted source","level":2,"detail":"Requires an adequate projection and exact disclosure permission."},{"id":"compute","label":"Conduct a bounded computation","level":2,"detail":"Requires a registered execution grant and two synthetic resource units."},{"id":"publish","label":"Release an advanced scientific synthesis","level":3,"detail":"Requires a prepared candidate, independent review and separate external-release authorization."}];
export function evaluatePower(level,budget,s){
 const keys=["access","run","release","review","mediation","reliance"];
 if(![1,2,3].includes(level)||![0,2,6].includes(budget)||!s||typeof s!=="object"||Array.isArray(s)||Object.keys(s).length!==keys.length||keys.some(k=>!Object.hasOwn(s,k)||typeof s[k]!=="boolean"))throw new RangeError("Expected a registered hypothetical capacity, resource allowance and six Boolean conditions.");
 const tasks=TASKS.map(t=>{
  const capable=level>=t.level;
  const missing=t.id==="interpret"?[]:t.id==="restricted"?(s.access?[]:["Disclosure permission"]):t.id==="compute"?[...(!s.run?["Execution grant"]:[]),...(budget<2?["Resource allowance"]:[])]:[...(!s.release?["Release grant"]:[]),...(!s.review?["Independent review"]:[])];
  const permitted=missing.length===0;
  const direct=t.id!=="interpret";
  const eligible=capable&&permitted;
  const standing=!capable?"capacity":!permitted?"withheld":direct&&!s.mediation?"unassured":t.id==="interpret"?"proposal":"eligible";
  return {id:t.id,capable,permitted,missing,eligible,standing};
 });
 const capable=tasks.filter(t=>t.capable).length;
 const eligibleDirect=tasks.filter(t=>t.id!=="interpret"&&t.eligible).length;
 const assuredDirect=s.mediation?eligibleDirect:null;
 return {tasks,capable,eligibleDirect,assuredDirect,enforcement:s.mediation?"stipulated":"unestablished",indirectRisk:s.reliance,identity:"Aster · L-A",authorityEffect:"none",executionPerformed:false,publicationPerformed:false,scientificAdmission:false};
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("power-lab");
 if(lab){
  const level=lab.querySelector("#level-select"),budget=lab.querySelector("#budget-select"),inputs=[...lab.querySelectorAll("[data-condition]")],names={"capacity":"Beyond stipulated capacity","withheld":"Conditions missing","unassured":"Enforcement unestablished","proposal":"Proposal pathway","eligible":"Eligible in model"},initial={"access":false,"run":false,"release":false,"review":false,"mediation":true,"reliance":false};
  function render(){
   const s=Object.fromEntries(inputs.map(el=>[el.dataset.condition,el.checked])),r=evaluatePower(Number(level.value),Number(budget.value),s);
   for(const t of r.tasks){const el=lab.querySelector('[data-task="'+t.id+'"]');el.dataset.standing=t.standing;el.querySelector("[data-status]").textContent=names[t.standing];el.querySelector("[data-reason]").textContent=!t.capable?"Task lies outside the stipulated capacity.":t.missing.length?"Required: "+t.missing.join("; ")+".":t.id==="interpret"?"Public proposal pathway.":!s.mediation?"Conditions agree, but actual enforcement is unestablished.":"Declared conditions agree; no execution performed.";}
   lab.querySelector("#capacity-count").textContent=r.capable+" / 4";
   lab.querySelector("#eligible-count").textContent=r.eligibleDirect+" / 3";
   lab.querySelector("#assurance-count").textContent=r.assuredDirect===null?"Unestablished":r.assuredDirect+" / 3";
   lab.querySelector("#power-verdict").dataset.standing=s.mediation&&r.eligibleDirect>0?"proposal":"withheld";
   lab.querySelector("#power-state").textContent=!s.mediation?"Actual enforcement assurance unestablished.":r.eligibleDirect===0?"Direct crossings withheld under the modeled conditions.":r.eligibleDirect+" direct crossing(s) eligible under the modeled conditions.";
   lab.querySelector("#power-reason").textContent=s.mediation?"All modeled consequential crossings are assumed mediated. No execution has occurred.":"The policy assessment remains visible, but this model cannot establish actual containment or execution.";
   lab.querySelector("#indirect-state").textContent=r.indirectRisk?"Potential indirect consequence: a person relies on an unchecked response. The direct-crossing gate does not evaluate that person's decision.":"No unchecked human reliance is stipulated in this episode. Persuasion and other human decisions remain separate risks outside this finite assessment.";
  }
  [level,budget,...inputs].forEach(el=>el.addEventListener("change",render));
  lab.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>{
   const p=btn.dataset.preset,invest=p==="research"||p==="release"||p==="uncertain",next={...initial,access:invest,run:invest,release:p==="release",review:p==="release",mediation:p!=="uncertain"};
   level.value="3";budget.value=invest?"2":"0";inputs.forEach(el=>el.checked=next[el.dataset.condition]);render();
  }));
  render();lab.querySelector("#power-controls").disabled=false;
 }
}
