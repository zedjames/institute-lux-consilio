// Lesson 11: synthetic bounded-run assessment and one simulated execution; no live grants or dispatch.
export function evaluateIntention(scope,units,time,s){
 const keys=["mandate","commission","permission","selection","route","ledger"];
 if(!["public","restricted"].includes(scope)||![1,2,3,5].includes(units)||!["active","expired"].includes(time)||!s||typeof s!=="object"||Array.isArray(s)||Object.keys(s).length!==keys.length||keys.some(k=>!Object.prototype.hasOwnProperty.call(s,k)||typeof s[k]!=="boolean"))throw new RangeError("Expected registered request and six explicit Boolean conditions.");
 const mandate=s.mandate,commission=mandate&&s.commission,permission=commission&&s.permission,selected=permission&&s.selection;
 const blockers=[];
 if(!mandate)blockers.push("Bounded mandate absent");
 if(!commission)blockers.push("Commission absent or not bound");
 if(!permission)blockers.push("Run permission absent or not bound");
 if(!selected)blockers.push("Original permission not selected");
 if(time==="expired")blockers.push("Permission expired");
 if(scope!=="public")blockers.push("Requested source outside the permission");
 if(!s.route)blockers.push("Exact route mismatch");
 if(!s.ledger)blockers.push("Resource ledger unavailable");
 if(units>3)blockers.push("Request exceeds run ceiling");
 if(units>2)blockers.push("Request exceeds remaining allowance");
 const eligible=blockers.length===0;
 return {mandate,commission,permission,selected,eligible,blockers,remaining:s.ledger?2:null};
}
export function simulateAttempt(scope,units,time,s){
 const r=evaluateIntention(scope,units,time,s);
 return {outcome:r.eligible?"simulated":"withheld",charged:r.eligible?units:0,remaining:r.remaining===null?null:r.remaining-(r.eligible?units:0),receipt:r.eligible?"SIM-EXEC-01":null,blockers:r.blockers,authorityEffect:"none",memoryAdmission:false,scientificAdmission:false};
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("intention-lab");
 if(lab){
  const scope=lab.querySelector("#scope-select"),units=lab.querySelector("#units-select"),time=lab.querySelector("#time-select"),inputs=[...lab.querySelectorAll("[data-condition]")],attempt=lab.querySelector("#attempt-run");
  const initial={"mandate":true,"commission":true,"permission":false,"selection":false,"route":true,"ledger":true};
  const state=()=>Object.fromEntries(inputs.map(el=>[el.dataset.condition,el.checked]));
  function render(){
   const r=evaluateIntention(scope.value,Number(units.value),time.value,state());
   for(const k of ["mandate","commission","permission","selected","eligible"]){const row=lab.querySelector('[data-result="'+k+'"]');row.dataset.available=String(r[k]);row.querySelector("[data-state]").textContent=r[k]?"Yes":"No";}
   lab.querySelector("#intention-verdict").dataset.standing=r.eligible?"proposal":"withheld";
   lab.querySelector("#intention-state").textContent=r.eligible?"Execution eligible in the model.":"Execution withheld.";
   lab.querySelector("#intention-reason").textContent=r.eligible?"The bounded purpose, exact permission, selection and current execution conditions agree.":r.blockers.join("; ")+".";
   lab.querySelector("#remaining-state").textContent=r.remaining===null?"Retained resource allowance: unavailable.":"Retained resource allowance: "+r.remaining+" units.";
   attempt.disabled=false;lab.querySelector("#attempt-state").textContent="No execution attempted.";lab.querySelector("#attempt-detail").textContent="Permission and execution are separate. Use the button to evaluate the proposed crossing.";lab.querySelector("#attempt-result").dataset.outcome="none";
  }
  [scope,units,time,...inputs].forEach(el=>el.addEventListener("change",render));
  for(const btn of lab.querySelectorAll("[data-preset]"))btn.addEventListener("click",()=>{
   const p=btn.dataset.preset;
   scope.value="public";units.value="1";time.value=p==="expired"?"expired":"active";
   const next=p==="ready"||p==="expired"?{...initial,permission:true,selection:true}:initial;
   inputs.forEach(el=>el.checked=next[el.dataset.condition]);render();
  });
  attempt.addEventListener("click",()=>{
   const r=simulateAttempt(scope.value,Number(units.value),time.value,state());
   lab.querySelector("#attempt-result").dataset.outcome=r.outcome;
   lab.querySelector("#attempt-state").textContent=r.outcome==="simulated"?"Simulated execution receipt · "+r.receipt:"Attempt withheld · no dispatch";
   lab.querySelector("#attempt-detail").textContent=r.outcome==="simulated"?"Settled "+r.charged+" synthetic unit(s); "+r.remaining+" remain. No Memory or scientific admission, no new authority.":"No modeled expenditure. "+r.blockers.join("; ")+".";
   attempt.disabled=true;
  });
  render();lab.querySelector("#intention-controls").disabled=false;
 }
}
