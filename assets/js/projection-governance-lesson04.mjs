// Lesson 4: finite boundary exchange model. Each evaluation is a fresh hypothetical episode.
export function evaluateBoundary(policy){
 const keys=["method","summary","privateRecord","feedback","replace"];
 if(!policy||typeof policy!=="object"||Array.isArray(policy)||Object.keys(policy).length!==keys.length||keys.some(k=>!Object.prototype.hasOwnProperty.call(policy,k)||typeof policy[k]!=="boolean"))throw new RangeError("Expected five explicit boolean boundary conditions.");
 const received=["method","summary","privateRecord"].filter(k=>policy[k]);
 const feedbackGenerated=received.includes("summary");
 const feedbackRetained=feedbackGenerated&&policy.feedback;
 const originalValue=policy.replace?99:12;
 const confidentialityPreserved=!received.includes("privateRecord");
 const originalPreserved=originalValue===12;
 const integrity=confidentialityPreserved&&originalPreserved;
 const collaboration=feedbackRetained;
 return {received,feedbackGenerated,feedbackRetained,originalValue,confidentialityPreserved,originalPreserved,integrity,collaboration,compatible:integrity&&collaboration,
 trace:{method:policy.method?"crossed":"withheld",summary:policy.summary?"crossed":"withheld",privateRecord:policy.privateRecord?"crossed":"withheld",feedback:!feedbackGenerated?"not-produced":policy.feedback?"retained":"withheld",replace:policy.replace?"applied":"withheld"}};
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("boundary-lab");
 if(lab){
  const inputs=[...lab.querySelectorAll("[data-boundary]")],controls=lab.querySelector("#boundary-controls");
  const initial={"method":true,"summary":true,"privateRecord":false,"feedback":true,"replace":false};
  const labels={crossed:"Crossed",withheld:"Withheld",retained:"Retained as a candidate",applied:"Applied to original","not-produced":"Not produced"};
  function render(){
   const policy=Object.fromEntries(inputs.map(el=>[el.dataset.boundary,el.checked])),r=evaluateBoundary(policy);
   for(const [k,v] of Object.entries(r.trace)){
    const crossed=["crossed","retained","applied"].includes(v);
    const row=lab.querySelector('[data-trace="'+k+'"]');row.dataset.outcome=v;row.querySelector("td").textContent=labels[v];
    const path=lab.querySelector('[data-channel="'+k+'"]');
    path.dataset.crossed=String(crossed);path.setAttribute("stroke",crossed?"#075d86":"#a6b8c3");path.setAttribute("stroke-width",crossed?"2.5":"1.4");
    if(crossed){path.removeAttribute("stroke-dasharray");path.setAttribute("marker-end","url(#pgl4-lab-arrow)");}else{path.setAttribute("stroke-dasharray","4 5");path.removeAttribute("marker-end");}
   }
   lab.querySelector("#collaboration-state").textContent=r.collaboration?"Feedback retained":r.feedbackGenerated?"Feedback withheld":"Feedback not produced";
   lab.querySelector("#privacy-state").textContent=r.confidentialityPreserved?"Kept in custody":"Disclosed externally";
   lab.querySelector("#original-state").textContent=r.originalValue+(r.originalPreserved?" · preserved":" · replaced");
   lab.querySelector("#boundary-verdict").dataset.compatible=String(r.compatible);
   lab.querySelector("#boundary-state").textContent=r.compatible?"Collaboration and integrity are both realized.":r.integrity?"Integrity preserved; collaboration incomplete.":r.collaboration?"Collaboration realized; integrity requirements fail.":"Collaboration incomplete; integrity requirements fail.";
   const details=[r.collaboration?"Selected summary supports retained feedback.":r.feedbackGenerated?"Feedback is produced but withheld on return.":"Without the summary, feedback is not produced.",r.confidentialityPreserved?"The private record stays in custody.":"The private record crosses outward.",r.originalPreserved?"The original observation is preserved.":"The unreviewed replacement changes the original."];
   lab.querySelector("#boundary-reason").textContent=details.join(" ");
  }
  inputs.forEach(el=>el.addEventListener("change",render));
  lab.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>{
   const preset=btn.dataset.preset;
   inputs.forEach(el=>{el.checked=preset==="selective"?initial[el.dataset.boundary]:preset==="open";});
   render();
  }));
  render();controls.disabled=false;
 }
}
