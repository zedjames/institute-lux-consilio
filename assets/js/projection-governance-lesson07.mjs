// Lesson 7: original finite governance design exercise. No live information, network, grants or transport.
export const FIELDS=[{"id":"role","label":"Resident role","help":"Public description of institutional function."},{"id":"complete","label":"Review completion","help":"Whether the review has been completed."},{"id":"outcome","label":"Review outcome","help":"Pending, positive or objection recorded."},{"id":"reference","label":"Evidence reference","help":"A synthetic reference to the supporting record, not its proof."},{"id":"privateNote","label":"Private working note","help":"Reserved for the home institution; outside all three modeled tasks."}];
export const ROLES=[{"id":"visitor","label":"Public visitor"},{"id":"operator","label":"Authorized operator"},{"id":"provider","label":"Cognitive provider"}];
export const TASKS=[{"id":"orientation","label":"Understand the resident's role","question":"What is the resident's institutional role?"},{"id":"completion","label":"Determine whether review is complete","question":"Has the review been completed?"},{"id":"outcome","label":"Examine the review outcome and reference","question":"What is the recorded outcome, and which evidence reference accompanies it?"}];
export const STATES=[{"id":"S01","role":"Research resident","complete":false,"outcome":"Pending","reference":"E-17","privateNote":"Synthetic note α"},{"id":"S02","role":"Research resident","complete":false,"outcome":"Pending","reference":"E-17","privateNote":"Synthetic note β"},{"id":"S03","role":"Research resident","complete":false,"outcome":"Pending","reference":"E-23","privateNote":"Synthetic note α"},{"id":"S04","role":"Research resident","complete":false,"outcome":"Pending","reference":"E-23","privateNote":"Synthetic note β"},{"id":"S05","role":"Research resident","complete":true,"outcome":"Positive","reference":"E-17","privateNote":"Synthetic note α"},{"id":"S06","role":"Research resident","complete":true,"outcome":"Positive","reference":"E-17","privateNote":"Synthetic note β"},{"id":"S07","role":"Research resident","complete":true,"outcome":"Positive","reference":"E-23","privateNote":"Synthetic note α"},{"id":"S08","role":"Research resident","complete":true,"outcome":"Positive","reference":"E-23","privateNote":"Synthetic note β"},{"id":"S09","role":"Research resident","complete":true,"outcome":"Objection recorded","reference":"E-17","privateNote":"Synthetic note α"},{"id":"S10","role":"Research resident","complete":true,"outcome":"Objection recorded","reference":"E-17","privateNote":"Synthetic note β"},{"id":"S11","role":"Research resident","complete":true,"outcome":"Objection recorded","reference":"E-23","privateNote":"Synthetic note α"},{"id":"S12","role":"Research resident","complete":true,"outcome":"Objection recorded","reference":"E-23","privateNote":"Synthetic note β"},{"id":"S13","role":"Orientation resident","complete":false,"outcome":"Pending","reference":"E-17","privateNote":"Synthetic note α"},{"id":"S14","role":"Orientation resident","complete":false,"outcome":"Pending","reference":"E-17","privateNote":"Synthetic note β"},{"id":"S15","role":"Orientation resident","complete":false,"outcome":"Pending","reference":"E-23","privateNote":"Synthetic note α"},{"id":"S16","role":"Orientation resident","complete":false,"outcome":"Pending","reference":"E-23","privateNote":"Synthetic note β"},{"id":"S17","role":"Orientation resident","complete":true,"outcome":"Positive","reference":"E-17","privateNote":"Synthetic note α"},{"id":"S18","role":"Orientation resident","complete":true,"outcome":"Positive","reference":"E-17","privateNote":"Synthetic note β"},{"id":"S19","role":"Orientation resident","complete":true,"outcome":"Positive","reference":"E-23","privateNote":"Synthetic note α"},{"id":"S20","role":"Orientation resident","complete":true,"outcome":"Positive","reference":"E-23","privateNote":"Synthetic note β"},{"id":"S21","role":"Orientation resident","complete":true,"outcome":"Objection recorded","reference":"E-17","privateNote":"Synthetic note α"},{"id":"S22","role":"Orientation resident","complete":true,"outcome":"Objection recorded","reference":"E-17","privateNote":"Synthetic note β"},{"id":"S23","role":"Orientation resident","complete":true,"outcome":"Objection recorded","reference":"E-23","privateNote":"Synthetic note α"},{"id":"S24","role":"Orientation resident","complete":true,"outcome":"Objection recorded","reference":"E-23","privateNote":"Synthetic note β"}];
export const SAMPLE={"id":"S05","role":"Research resident","complete":true,"outcome":"Positive","reference":"E-17","privateNote":"Synthetic note α"};
export function evaluateProjection(role,task,grant,selected){
 if(!ROLES.some(r=>r.id===role)||!TASKS.some(t=>t.id===task)||typeof grant!=="boolean"||!Array.isArray(selected)||selected.some(k=>!FIELDS.some(f=>f.id===k))||new Set(selected).size!==selected.length)throw new RangeError("Expected registered role, task, explicit authorization and distinct fields.");
 const ordered=FIELDS.map(f=>f.id).filter(k=>selected.includes(k));
 const taskAllowed=role!=="visitor"||task==="orientation";
 const allowed=taskAllowed?(task==="orientation"?["role"]:task==="completion"?["role","complete"]:role==="operator"||(role==="provider"&&grant)?["role","complete","outcome","reference"]:["role","complete"]):[];
 const unauthorized=ordered.filter(k=>!allowed.includes(k));
 const permitted=taskAllowed&&unauthorized.length===0;
 const target=s=>task==="orientation"?[s.role]:task==="completion"?[s.complete]:[s.outcome,s.reference];
 const encode=(s,fields)=>JSON.stringify(fields.map(k=>s[k]));
 function findWitness(fields){
  const groups=new Map();
  for(const state of STATES){const key=encode(state,fields),answer=JSON.stringify(target(state));if(groups.has(key)&&groups.get(key).answer!==answer){const previous=groups.get(key);return {a:previous.id,b:state.id,aAnswer:previous.answerValue,bAnswer:target(state)};}if(!groups.has(key))groups.set(key,{id:state.id,answer,answerValue:target(state)});}
  return null;
 }
 const witness=findWitness(ordered),sufficient=witness===null;
 const removable=sufficient?ordered.filter(k=>findWitness(ordered.filter(x=>x!==k))===null):[];
 const eligible=permitted&&sufficient;
 return {ordered,allowed,taskAllowed,unauthorized,permitted,sufficient,witness,removable,eligible,preview:eligible?ordered.map(k=>({field:k,value:SAMPLE[k]})):[]};
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("governed-projection");
 if(lab){
  const role=lab.querySelector("#role-select"),task=lab.querySelector("#task-select"),grant=lab.querySelector("#outcome-grant"),inputs=[...lab.querySelectorAll("[data-field]")];
  const labels=Object.fromEntries(FIELDS.map(f=>[f.id,f.label]));
  const display=v=>typeof v==="boolean"?(v?"Yes":"No"):String(v);
  const direct={orientation:["role"],completion:["complete"],outcome:["outcome","reference"]};
  const choose=ids=>inputs.forEach(el=>{el.checked=ids.includes(el.dataset.field);});
  function render(){
   const r=evaluateProjection(role.value,task.value,grant.checked,inputs.filter(el=>el.checked).map(el=>el.dataset.field));
   lab.querySelector("#grant-control").hidden=role.value!=="provider"||task.value!=="outcome";
   lab.querySelector("#task-question").textContent=TASKS.find(t=>t.id===task.value).question;
   for(const row of lab.querySelectorAll("[data-field-row]")){
    const allowed=r.allowed.includes(row.dataset.fieldRow);row.dataset.permitted=String(allowed);
    row.querySelector("[data-allowed]").textContent=allowed?"Permitted":"Withheld";
   }
   lab.querySelector("#task-status").textContent=r.taskAllowed?"Task permitted":"Task outside role";
   lab.querySelector("#permission-status").textContent=r.permitted?"Selected fields permitted":!r.taskAllowed?"Task withheld":r.unauthorized.length+" selected field(s) withheld";
   lab.querySelector("#sufficiency-status").textContent=r.sufficient?"Sufficient":"Insufficient";
   lab.querySelector("#witness-text").textContent=r.witness?r.witness.a+" and "+r.witness.b+" share the selected representation but require different answers: "+r.witness.aAnswer.map(display).join(" · ")+" versus "+r.witness.bAnswer.map(display).join(" · ")+".":"All 24 source states agree on the task answers whenever the selected representation agrees.";
   lab.querySelector("#redundancy-text").textContent=!r.sufficient?"Additional or different information may be needed for this task.":r.removable.length?"Individually removable fields (sufficiency alone): "+r.removable.map(k=>labels[k]).join(", ")+".":"Each selected field is needed within this particular selection.";
   const verdict=lab.querySelector("#projection-verdict");
   verdict.dataset.eligible=String(r.eligible);verdict.dataset.permitted=String(r.permitted);verdict.dataset.sufficient=String(r.sufficient);
   lab.querySelector("#decision-state").textContent=r.eligible?"Projection eligible under the modeled rule.":!r.permitted&&!r.sufficient?"Projection withheld: permission and sufficiency conditions fail.":!r.permitted?"Projection withheld: disclosure conditions fail.":"Projection withheld: information is insufficient.";
   lab.querySelector("#decision-reason").textContent=r.eligible?"The selected representation is permitted and preserves the declared answers. No actual disclosure occurs.":!r.taskAllowed?"The declared task is outside this recipient's standing role.":r.unauthorized.length?"Selected fields outside the policy: "+r.unauthorized.map(k=>labels[k]).join(", ")+".":"The selected information is permitted, but it cannot determine the declared answers on the finite source bank.";
   lab.querySelector("#preview-empty").hidden=r.eligible;
   lab.querySelector("#preview-values").hidden=!r.eligible;
   for(const row of lab.querySelectorAll("[data-preview]"))row.hidden=!r.preview.some(p=>p.field===row.dataset.preview);
  }
  [role,task].forEach(el=>el.addEventListener("change",()=>{grant.checked=false;render();}));
  [grant,...inputs].forEach(el=>el.addEventListener("change",render));
  for(const button of lab.querySelectorAll("[data-preset]"))button.addEventListener("click",()=>{
   const preset=button.dataset.preset;
   if(preset==="reset"){role.value="provider";task.value="outcome";grant.checked=false;choose(["role","complete"]);}
   else if(preset==="task")choose(direct[task.value]);
   else if(preset==="permitted")choose(evaluateProjection(role.value,task.value,grant.checked,[]).allowed);
   else choose([]);
   render();
  });
  render();lab.querySelector("#projection-controls").disabled=false;
 }
}
