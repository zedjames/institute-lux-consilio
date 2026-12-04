// Lesson 3: finite governance teaching model; no live authority, storage or external calls.
export function evaluateGovernance(s){
 const keys=["mandate","source","reviewer","packet","feedback","release","reviewReceipt","evidence"];
 if(!s||typeof s!=="object"||Array.isArray(s)||Object.keys(s).length!==keys.length||keys.some(k=>!Object.prototype.hasOwnProperty.call(s,k)||typeof s[k]!=="boolean"))throw new RangeError("Expected eight explicit boolean conditions.");
 const analysis=s.mandate&&s.source;
 const review=analysis&&s.reviewer&&s.packet;
 const feedback=review&&s.feedback;
 const releasePath=review&&s.release;
 const accepted=releasePath&&s.reviewReceipt&&s.evidence;
 return {analysis,review,feedback,releasePath,accepted,capacityCount:[analysis,review,feedback].filter(Boolean).length,
  blockers:[...(!s.mandate?["Analysis responsibility absent"]:[]),...(!s.source?["Source authorization absent"]:[]),...(!s.reviewer?["Independent reviewer not appointed"]:[]),...(!s.packet?["Review packet authorization absent"]:[]),...(!s.release?["Release authorization absent"]:[]),...(!s.reviewReceipt?["Positive independent review receipt absent"]:[]),...(!s.evidence?["Original evidence binding absent"]:[])]};
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("governance-lab");
 if(lab){
  const inputs=[...lab.querySelectorAll("[data-condition]")],fields=[...lab.querySelectorAll("fieldset")];
  const initial={"mandate":true,"source":true,"reviewer":true,"packet":true,"feedback":true,"release":true,"reviewReceipt":false,"evidence":true};
  const constitutive=["mandate","source","reviewer","packet","feedback","release"];
  function render(){
   const state=Object.fromEntries(inputs.map(el=>[el.dataset.condition,el.checked]));
   const result=evaluateGovernance(state);
   lab.querySelector("#lab-relationships").textContent=constitutive.filter(k=>state[k]).length+" / 6";
   lab.querySelector("#lab-capacities").textContent=result.capacityCount+" / 3";
   const messages={
    analysis:result.analysis?"Responsibility and source authorization are established.":"Analysis responsibility and source authorization are both required.",
    review:result.review?"The reviewer and review packet relationship are established.":!result.analysis?"The analysis pathway is unavailable.":"Independent appointment and packet authorization are both required.",
    feedback:result.feedback?"The reviewer's feedback can return to measurement.":!result.review?"The review pathway is unavailable.":"The return relationship is not authorized.",
    releasePath:result.releasePath?"The governing permission for a reviewed release is established.":!result.review?"The review pathway is unavailable.":"Release authorization is absent."
   };
   for(const k of ["analysis","review","feedback","releasePath"]){
    const row=lab.querySelector('[data-capacity="'+k+'"]');
    row.dataset.available=String(result[k]);row.querySelector("[data-state]").textContent=result[k]?"Available":"Unavailable";row.querySelector("[data-explanation]").textContent=messages[k];
   }
   lab.querySelector("#release-verdict").dataset.accepted=String(result.accepted);
   lab.querySelector("#release-state").textContent=result.accepted?"Candidate admissible under the modeled rule.":"Release withheld.";
   lab.querySelector("#release-reason").textContent=result.accepted?"The review pathway, release authorization, positive review receipt and evidence binding are all present. No publication has been performed.":result.blockers.join("; ")+".";
  }
  inputs.forEach(el=>el.addEventListener("change",render));
  lab.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>{
   const kind=btn.dataset.preset;
   inputs.forEach(el=>{const k=el.dataset.condition;if(kind==="reset")el.checked=initial[k];else if(constitutive.includes(k))el.checked=kind==="complete"||(kind==="inquiry"&&k!=="release");});
   render();
  }));
  render();fields.forEach(el=>el.disabled=false);
 }
}
