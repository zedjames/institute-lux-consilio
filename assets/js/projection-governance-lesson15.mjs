// Lesson 15: fictional three-episode continuity model, no live Memory or scientific mutation.
export function evaluateContinuity(stage,scope,provider,s){
 const keys=["history1","memory1","check2","history2","memory2","science2","disclosure"];
 if(![1,2,3].includes(stage)||!["matched","changed"].includes(scope)||!["A","B"].includes(provider)||!s||typeof s!=="object"||Array.isArray(s)||Object.keys(s).length!==keys.length||keys.some(k=>!Object.prototype.hasOwnProperty.call(s,k)||typeof s[k]!=="boolean"))throw new RangeError("Expected a registered episode, scope, provider and seven Boolean conditions.");
 const second=stage>=2,third=stage===3;
 const checked=second&&s.check2&&10>=10&&10+10<21;
 const history1=s.history1,history2=second&&s.history2;
 const memory1=history1&&s.memory1,memory2=history2&&checked&&s.memory2;
 const scientific=history2&&checked&&s.science2;
 const matching=!third||scope==="matched";
 const history=[...(history1?["H1"]:[]),...(history2?["H2"]:[])];
 const memory=[...(memory1?["M1"]:[]),...(memory2?["M2"]:[])];
 const projected=third&&s.disclosure?[...memory]:[];
 const currentExclusion=scientific&&matching;
 return {checked,history1,history2,memory1,memory2,scientific,matching,history,memory,projected,currentExclusion,standing:!matching?"Current applicability unresolved":checked?"Refuted in the original scope":"Unresolved proposal",reuse:!scientific?"No admitted exclusion":currentExclusion?"Exact current exclusion reusable":"Historical exclusion · revalidation required",identity:"Aster · L-A",provider:third?provider:"A",originalBoundPreserved:true,originalProposalStanding:"Proposal",worldMutated:false};
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("memory-lab");
 if(lab){
  const episode=lab.querySelector("#episode-select"),scope=lab.querySelector("#scope-select"),provider=lab.querySelector("#provider-select"),inputs=[...lab.querySelectorAll("[data-condition]")];
  const initial={"history1":true,"memory1":true,"check2":true,"history2":true,"memory2":true,"science2":true,"disclosure":true};
  function render(){
   const stage=Number(episode.value),s=Object.fromEntries(inputs.map(el=>[el.dataset.condition,el.checked])),r=evaluateContinuity(stage,scope.value,provider.value,s);
   for(const node of lab.querySelectorAll("[data-episode]"))node.dataset.reached=String(Number(node.dataset.episode)<=stage);
   lab.querySelector("[data-episode='3'] [data-provider]").textContent="Provider "+provider.value;
   const update=(id,present,text,status)=>{const el=lab.querySelector("#"+id);el.dataset.present=String(present);el.querySelector("[data-content]").textContent=text;el.querySelector("[data-state]").textContent=status;};
   update("history-one",r.history1,r.history1?"Proposed: a,b ≥ 10 ⇒ a+b ≥ 21. Standing at encounter: proposal.":"The original proposal is not retained in the modeled history.",r.history1?"Retained":"Not retained");
   update("history-two",r.history2,stage<2?"Encounter not yet reached.":!r.history2?"The later encounter is not retained in the modeled history.":r.checked?"Examined (10,10): sum 20 refutes the proposed bound of 21 in its original scope.":"Counterexample proposed; independent examination withheld.",stage<2?"Not yet reached":r.history2?"Retained":"Not retained");
   update("memory-one",r.memory1,r.memory1?"Encountered stronger-bound proposal; original standing retained.":"No admitted account of the first experience.",r.memory1?"Admitted":"Not admitted");
   update("memory-two",r.memory2,stage<2?"Encounter not yet reached.":r.memory2?"Encountered checked correction of the stronger-bound proposal in the original scope.":"No admitted correction experience; retained checked evidence and permission are required.",stage<2?"Not yet reached":r.memory2?"Admitted":"Not admitted");
   lab.querySelector("#science-verdict").dataset.standing=r.currentExclusion?"proposal":"withheld";lab.querySelector("#science-state").textContent=r.standing;lab.querySelector("#science-reuse").textContent=r.reuse+".";
   lab.querySelector("#projection-state").textContent=stage<3?"The resumed encounter has not yet been reached.":!s.disclosure?"Memory disclosure withheld.":r.projected.length?"Provider "+r.provider+" receives selected experiences: "+r.projected.join(", ")+".":"No admitted experiences available to project.";
   lab.querySelector("#projection-standing").textContent=stage<3?"No Memory projection has been constructed.":r.projected.includes("M2")?"Correction experience is accessible with its original scope. Its scientific reuse remains independently governed.":r.projected.includes("M1")?"Earlier proposal experience is accessible as historical experience, not established truth.":"No experience content projected. Scientific standing remains a separate relationship.";
  }
  [episode,scope,provider,...inputs].forEach(el=>el.addEventListener("change",render));
  lab.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>{
   const p=btn.dataset.preset;episode.value=p==="history"?"2":p==="continue"||p==="changed"?"3":"1";scope.value=p==="changed"?"changed":"matched";provider.value="B";
   const next=p==="history"?{...initial,memory2:false,science2:false}:initial;inputs.forEach(el=>el.checked=next[el.dataset.condition]);render();
  }));
  render();lab.querySelector("#memory-controls").disabled=false;
 }
}
