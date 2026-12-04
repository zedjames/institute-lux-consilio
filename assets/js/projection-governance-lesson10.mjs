// Lesson 10: synthetic provider-route exercise; no live invocation, grants, storage or resources.
export const ROUTES=[{"id":"local","label":"Local route A","location":"Local","investigation":false,"detail":"Illustrative local model and adapter qualified for interpretation only."},{"id":"hosted","label":"Hosted route B","location":"External","investigation":true,"detail":"Illustrative externally hosted model and adapter qualified for interpretation and native source-tool requests."},{"id":"none","label":"No selected route","location":"None","investigation":false,"detail":"The resident persists while no cognitive process is selected."}];
export const TASKS=[{"id":"interpret","label":"Interpret the supplied observation"},{"id":"investigate","label":"Investigate using a registered source tool"}];
export function evaluateCognition(route,task,sensitivity,s){
 const keys=["identity","context","grant","funding","ready","external","faculty"];
 if(!ROUTES.some(r=>r.id===route)||!TASKS.some(t=>t.id===task)||!["public","restricted"].includes(sensitivity)||!s||typeof s!=="object"||Array.isArray(s)||Object.keys(s).length!==keys.length||keys.some(k=>!Object.prototype.hasOwnProperty.call(s,k)||typeof s[k]!=="boolean"))throw new RangeError("Expected a registered route, task, source class and seven Boolean conditions.");
 const profile=ROUTES.find(r=>r.id===route);
 const selected=route!=="none";
 const taskFit=selected&&(task==="interpret"||profile.investigation);
 const disclosure=selected&&s.grant&&(route!=="hosted"||sensitivity!=="restricted"||s.external);
 const base=selected&&s.identity&&s.context&&taskFit&&disclosure&&s.funding&&s.ready;
 const toolCrossing=base&&task==="investigate"&&s.faculty;
 const taskAvailable=base&&(task==="interpret"||toolCrossing);
 const standing=taskAvailable?"proposal":base?"tool-withheld":"withheld";
 const blockers=[];
 if(!selected)blockers.push("No cognitive route selected");
 if(!s.identity)blockers.push("Resident grounding unavailable");
 if(!s.context)blockers.push("Initial projection inadequate");
 if(selected&&!taskFit)blockers.push("Route not qualified for declared task");
 if(!s.grant)blockers.push("Exact route/disclosure grant absent");
 if(route==="hosted"&&sensitivity==="restricted"&&!s.external)blockers.push("Additional external disclosure approval absent");
 if(!s.funding)blockers.push("Resources unavailable");
 if(!s.ready)blockers.push("Route not operationally ready");
 if(task==="investigate"&&!s.faculty)blockers.push("Source-tool crossing not authorized");
 return {selected,taskFit,disclosure,dispatch:base,toolCrossing,taskAvailable,standing,blockers,identity:"Aster · L-A",memory:"M2",world:"W1",memoryAdmission:false,scientificAdmission:false,authorityEffect:"none"};
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("cognition-lab");
 if(lab){
  const route=lab.querySelector("#route-select"),task=lab.querySelector("#task-select"),source=lab.querySelector("#source-select"),inputs=[...lab.querySelectorAll("[data-condition]")];
  const initial={"identity":true,"context":true,"grant":true,"funding":true,"ready":true,"external":false,"faculty":false};
  const setConditions=s=>inputs.forEach(el=>{el.checked=s[el.dataset.condition]});
  function render(){
   const s=Object.fromEntries(inputs.map(el=>[el.dataset.condition,el.checked])),r=evaluateCognition(route.value,task.value,source.value,s);
   lab.querySelector("#route-detail").textContent=ROUTES.find(x=>x.id===route.value).detail;
   for(const k of ["taskFit","disclosure","dispatch","toolCrossing","taskAvailable"]){
    const row=lab.querySelector('[data-result="'+k+'"]');row.dataset.available=String(r[k]);row.querySelector("[data-state]").textContent=k==="toolCrossing"&&task.value==="interpret"?"Not requested":r[k]?"Yes":"No";
   }
   lab.querySelector("#cognition-verdict").dataset.standing=r.standing;
   lab.querySelector("#cognition-state").textContent=r.standing==="proposal"?"Cognitive proposal pathway available.":r.standing==="tool-withheld"?"Initial cognition available; requested crossing withheld.":"Cognitive dispatch withheld.";
   lab.querySelector("#cognition-reason").textContent=r.standing==="proposal"?"The selected route and task conditions agree. A resulting response has proposal standing.":r.standing==="tool-withheld"?"The initial context can support cognition, while the source-tool faculty remains unavailable.":"The proposed relationship does not meet all modeled dispatch conditions.";
   const blockers=lab.querySelector("#cognition-blockers");blockers.hidden=r.blockers.length===0;blockers.textContent=r.blockers.length?"Unmet conditions: "+r.blockers.join("; ")+".":"";
  }
  [route,task,source].forEach(el=>el.addEventListener("change",()=>{inputs.find(x=>x.dataset.condition==="grant").checked=false;inputs.find(x=>x.dataset.condition==="external").checked=false;inputs.find(x=>x.dataset.condition==="faculty").checked=false;render();}));
  inputs.forEach(el=>el.addEventListener("change",render));
  lab.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>{
   const p=btn.dataset.preset;
   route.value=p==="none"?"none":p==="hosted"||p==="restricted"?"hosted":"local";
   task.value=p==="hosted"||p==="restricted"?"investigate":"interpret";
   source.value=p==="restricted"?"restricted":"public";
   setConditions({...initial,faculty:p==="hosted"||p==="restricted"});render();
  }));
  render();lab.querySelector("#cognition-controls").disabled=false;
 }
}
