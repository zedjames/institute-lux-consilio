// Lesson 8: synthetic reciprocal exchange; no live transport, data, grant, storage or publication.
export const RECORDS=[{"id":"R1","value":12},{"id":"R2","value":14},{"id":"R3","value":8}];
export const PROPOSALS=[{"id":"local","label":"R1 meets the threshold.","type":"claim"},{"id":"universal","label":"Every record meets the threshold.","type":"claim"},{"id":"counterexample","label":"At least one record fails the threshold.","type":"claim"},{"id":"suggestion","label":"Investigate the remaining records or repeat the check.","type":"suggestion"}];
export function evaluateReturn(scope,proposal,conditions){
 const keys=["dispatch","binding","history","memory","verify","world"];
 if(!["partial","complete"].includes(scope)||!PROPOSALS.some(p=>p.id===proposal)||!conditions||typeof conditions!=="object"||Array.isArray(conditions)||Object.keys(conditions).length!==keys.length||keys.some(k=>!Object.prototype.hasOwnProperty.call(conditions,k)||typeof conditions[k]!=="boolean"))throw new RangeError("Expected registered projection, proposal and six explicit conditions.");
 const visible=scope==="partial"?RECORDS.slice(0,1):RECORDS;
 const dispatched=conditions.dispatch;
 const returned=dispatched; // The educational provider is stipulated to return the chosen proposal after dispatch.
 const received=returned&&conditions.binding;
 const history=received&&conditions.history;
 const experience=history&&conditions.memory;
 let standing="unavailable";
 if(received){
  if(proposal==="suggestion")standing="suggestion";
  else if(proposal==="local")standing=visible.some(r=>r.id==="R1"&&r.value>=10)?"supported":"unresolved";
  else if(proposal==="universal")standing=visible.some(r=>r.value<10)?"contradicted":visible.length===RECORDS.length?"supported":"unresolved";
  else if(proposal==="counterexample")standing=visible.some(r=>r.value<10)?"supported":visible.length===RECORDS.length?"contradicted":"unresolved";
 }
 const verified=received&&conditions.verify&&standing==="supported";
 const admitted=history&&verified&&conditions.world;
 return {dispatched,returned,received,history,experience,standing,verified,admitted,visible:dispatched?visible:[],originalUnchanged:true,publication:false};
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("return-lab");
 if(lab){
  const scope=lab.querySelector("#scope-select"),proposal=lab.querySelector("#proposal-select"),inputs=[...lab.querySelectorAll("[data-condition]")];
  const initial={"dispatch":true,"binding":true,"history":true,"memory":false,"verify":false,"world":false};
  const setConditions=s=>inputs.forEach(el=>{el.checked=s[el.dataset.condition]});
  function render(){
   const s=Object.fromEntries(inputs.map(el=>[el.dataset.condition,el.checked])),r=evaluateReturn(scope.value,proposal.value,s);
   lab.querySelectorAll("[data-record]").forEach(el=>el.hidden=!r.visible.some(x=>x.id===el.dataset.record));
   lab.querySelector("#no-records").hidden=r.dispatched;
   lab.querySelector("#coverage").textContent=r.dispatched?"Coverage: "+r.visible.length+" of 3 records. "+(r.visible.length===3?"The complete declared bank is accessible.":"R2 and R3 remain outside the encounter."):"No authorized dispatch.";
   lab.querySelector("#response-text").textContent=!r.returned?"No response produced.":PROPOSALS.find(p=>p.id===proposal.value).label;
   const message=!r.dispatched?"The outward relationship is withheld.":!r.received?"The return is unbound; the normal proposal path is withheld.":r.standing==="suggestion"?"Research suggestion: retain its proposed character.":r.standing==="supported"?"Supported within the accessible evidence and declared scope.":r.standing==="contradicted"?"Contradicted by the accessible evidence.":"Unresolved: the accessible evidence does not establish this claim.";
   lab.querySelector("#standing-text").textContent=message;
   for(const k of ["received","history","experience","verified","admitted"]){const el=lab.querySelector('[data-result="'+k+'"]');el.dataset.realized=String(r[k]);el.querySelector("[data-state]").textContent=r[k]?"Yes":"No";}
   const verdict=lab.querySelector("#return-verdict");verdict.dataset.admitted=String(r.admitted);
   lab.querySelector("#return-state").textContent=r.admitted?"A checked scientific contribution is admitted.":r.history?"The encounter is retained; no scientific contribution is admitted.":r.received?"A bound proposal is available; retention is withheld.":"No bound proposal enters the normal return path.";
   lab.querySelector("#return-reason").textContent=(r.experience?"An experience is separately admitted with the assessed standing. ":r.history?"The proposal's assessed standing remains visible. ":"")+(r.verified&&!r.admitted?"The check supports the claim; the history or contribution grant is still absent. ":"")+"The original observations remain unchanged.";
  }
  [scope,proposal,...inputs].forEach(el=>el.addEventListener("change",render));
  lab.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>{
   if(btn.dataset.preset==="reset"){scope.value="partial";proposal.value="universal";setConditions(initial);}
   else{scope.value=btn.dataset.preset==="scope"?"partial":"complete";proposal.value=btn.dataset.preset==="scope"?"local":"counterexample";setConditions(Object.fromEntries(Object.keys(initial).map(k=>[k,true])));}
   render();
  }));
  render();lab.querySelector("#return-controls").disabled=false;
 }
}
