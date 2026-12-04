// Lesson 14: claim-specific epistemic standing. All evidence is synthetic.
export const CLAIMS=[{"id":"observation","label":"Source observation","text":"The registered source records a = 12 and b = 14.","requires":["source"],"standing":"Source-established observation"},{"id":"finite","label":"Finite computational claim","text":"Every pair of integers from 0 to 20 with both entries at least 10 has sum at least 20.","requires":["computation"],"standing":"Exact finite computational result"},{"id":"theorem","label":"General mathematical theorem","text":"For all real a,b, a ≥ 10 and b ≥ 10 imply a+b ≥ 20.","requires":["proof"],"standing":"Mathematically established theorem"},{"id":"physical","label":"Physical interpretation","text":"Under the specified additive measurement model, the two readings imply a combined quantity of at least 20 units.","requires":["source","proof","bridge"],"standing":"Conditional physical interpretation"},{"id":"empirical","label":"Empirical generalization","text":"The specified instrument meets its declared accuracy criterion on the tested population under the declared conditions.","requires":["validation"],"standing":"Scoped empirical validation"}];
export const EVIDENCE=[{"id":"source","label":"Authenticated original observation","text":"A source-bound record contains 12 and 14. Its authenticity does not establish calibration."},{"id":"computation","label":"Complete finite enumeration","text":"All 441 ordered pairs in the integer domain were examined; 121 meet the hypotheses and none violates the conclusion."},{"id":"proof","label":"Reviewed general derivation","text":"a+b−20=(a−10)+(b−10)≥0 under the hypotheses. A stipulated mathematically reviewed argument."},{"id":"kernel","label":"Exact kernel-verification record","text":"Stipulated check of the general theorem at its identified definitions, hypotheses and dependency revision."},{"id":"bridge","label":"Justified physical correspondence","text":"Stipulated evidence that the readings are adequate for the stated threshold inference, including units, uncertainty and additive model applicability."},{"id":"validation","label":"Scoped empirical validation record","text":"Stipulated independently examined calibration and test evidence for the declared accuracy criterion and population."}];
export function evaluateStanding(claim,scope,records,admission){
 const keys=["source","computation","proof","kernel","bridge","validation"];
 if(!CLAIMS.some(c=>c.id===claim)||!["matched","changed"].includes(scope)||typeof admission!=="boolean"||!records||typeof records!=="object"||Array.isArray(records)||Object.keys(records).length!==keys.length||keys.some(k=>!Object.prototype.hasOwnProperty.call(records,k)||typeof records[k]!=="boolean"))throw new RangeError("Expected a registered claim, scope, six evidence conditions and explicit admission authorization.");
 const c=CLAIMS.find(c=>c.id===claim),active=keys.filter(k=>records[k]&&scope==="matched");
 const has=k=>active.includes(k);
 const support=k=>k==="proof"?has("proof")||has("kernel"):has(k);
 const missing=c.requires.filter(k=>!support(k)),established=missing.length===0,formal=claim==="theorem"&&has("kernel");
 return {active,missing,established,formal,standing:established?(formal?"Formally verified theorem":c.standing):"Proposal · further evidence required",eligible:established&&admission,admissionPerformed:false,authorityEffect:"none",historical:keys.filter(k=>records[k]&&scope==="changed")};
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("standing-lab");
 if(lab){
  const claim=lab.querySelector("#claim-select"),scope=lab.querySelector("#scope-select"),grant=lab.querySelector("#admission-grant"),inputs=[...lab.querySelectorAll("[data-evidence]")];
  const labels={"source":"Authenticated original observation","computation":"Complete finite enumeration","proof":"General proof (reviewed derivation or exact kernel record)","bridge":"Justified physical correspondence","validation":"Scoped empirical validation record"};
  function render(){
   const records=Object.fromEntries(inputs.map(el=>[el.dataset.evidence,el.checked])),r=evaluateStanding(claim.value,scope.value,records,grant.checked),c=CLAIMS.find(x=>x.id===claim.value);
   lab.querySelector("#claim-text").textContent=c.text;
   const ledger=lab.querySelector("#requirement-ledger");ledger.replaceChildren();
   for(const k of c.requires){const row=document.createElement("div"),name=document.createElement("strong"),status=document.createElement("span");name.textContent=labels[k];status.textContent=r.missing.includes(k)?"Missing":"Established";row.dataset.available=String(!r.missing.includes(k));row.append(name,status);ledger.append(row);}
   for(const k of ["established","formal","eligible"]){const row=lab.querySelector('[data-result="'+k+'"]');row.dataset.available=String(r[k]);row.querySelector("[data-state]").textContent=r[k]?"Yes":"No";}
   lab.querySelector("#standing-verdict").dataset.standing=r.established?"proposal":"withheld";
   lab.querySelector("#standing-state").textContent=r.standing;
   lab.querySelector("#standing-reason").textContent=r.established?(r.eligible?"Claim-specific evidence and modeled admission authorization agree. No admission is performed.":"The claim is established within the stipulated scope; separate admission authorization is absent."):"Required relationships missing: "+r.missing.map(k=>labels[k]).join("; ")+". Other evidence retains its own scope.";
   const note=lab.querySelector("#history-note");note.hidden=r.historical.length===0;note.textContent=r.historical.length?r.historical.length+" selected record(s) remain historical until current correspondence is established.":"";
  }
  [claim,scope].forEach(el=>el.addEventListener("change",()=>{grant.checked=false;render();}));[grant,...inputs].forEach(el=>el.addEventListener("change",render));
  lab.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>{
   const p=btn.dataset.preset;scope.value="matched";grant.checked=false;claim.value=p==="physical"?"physical":p==="empirical"?"empirical":"theorem";
   const selected=p==="formal"?["kernel"]:p==="physical"?["source","proof","bridge"]:p==="empirical"?["validation"]:["source","computation"];
   inputs.forEach(el=>el.checked=selected.includes(el.dataset.evidence));render();
  }));
  render();lab.querySelector("#standing-controls").disabled=false;
 }
}
