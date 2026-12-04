// Lesson 18: synthetic independent-genesis model; no actual resident or authority.
export const ROLES={"orientation":"Orient visitors to approved institutional material","research":"Guide an inquiry into registered scientific material"},SCOPES={"public":"Approved public orientation catalog","scientific":"Registered scientific World"},FACULTIES={"orientation":"Read the approved orientation catalog","research":"Inspect registered scientific sources"};
export function evaluateGenesis(role,scope,faculty,s){
 const keys=["sponsor","ratify","qualify","isolate","authorize","replay","residence","dialogue"];
 if(!Object.hasOwn(ROLES,role)||!Object.hasOwn(SCOPES,scope)||!Object.hasOwn(FACULTIES,faculty)||!s||typeof s!=="object"||Array.isArray(s)||Object.keys(s).length!==keys.length||keys.some(k=>!Object.hasOwn(s,k)||typeof s[k]!=="boolean"))throw new RangeError("Expected registered role, source scope, faculty and eight Boolean conditions.");
 const coherent=(role==="orientation"&&scope==="public"&&faculty==="orientation")||(role==="research"&&scope==="scientific"&&faculty==="research");
 const sponsored=coherent&&s.sponsor,ratified=sponsored&&s.ratify,prepared=ratified&&s.qualify&&s.isolate;
 const recorded=prepared&&s.authorize,verified=recorded&&s.replay,resident=verified&&s.residence,dialogue=resident&&s.dialogue;
 const standing=!coherent?"incoherent":dialogue?"dialogue":resident?"residence":verified?"verified":recorded?"recorded":prepared?"prepared":ratified?"ratified":sponsored?"sponsored":"draft";
 return {coherent,sponsored,ratified,prepared,recorded,verified,resident,dialogue,standing,identity:recorded?"Lumen · fictional lineage L-L":"Prospective Lumen · no genesis event",parent:null,publicAccess:false,actualGenesis:false,actualProviderCall:false,authorityEffect:"none",asterUnchanged:true};
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("genesis-lab");
 if(lab){
  const role=lab.querySelector("#role-select"),scope=lab.querySelector("#scope-select"),faculty=lab.querySelector("#faculty-select"),inputs=[...lab.querySelectorAll("[data-condition]")];
  const initial={"sponsor":false,"ratify":false,"qualify":false,"isolate":true,"authorize":false,"replay":false,"residence":false,"dialogue":false},messages={"incoherent":["Design requires revision.","The selected purpose, scope and faculty do not agree with either registered teaching pattern."],"draft":["Coherent design proposal; no inhabitant constituted.","Institutional sponsorship and exact ratification are still required."],"sponsored":["Purpose sponsored; constitution awaits ratification.","The exact proposed relationships require the owner's ratification."],"ratified":["Constitution ratified; genesis not yet recorded.","The release-bound plan and isolated state must be qualified before execution."],"prepared":["Qualified isolated plan; genesis not yet recorded.","The exact genesis operation still requires a separate authorization."],"recorded":["Genesis recorded; independent replay pending.","The modeled origin exists, while verified continuity and operational participation remain withheld."],"verified":["Independent genesis verified.","The inhabitant has a new lineage. Scoped local residence and service still require their own grant."],"residence":["Scoped local residence available.","The modeled resident may participate through its local read faculty. Cognitive dialogue remains separately governed."],"dialogue":["Bounded local cognitive pathway eligible.","The stipulated local route conditions agree. No model call or actual service is performed."]},keys=["coherent","sponsored","ratified","prepared","recorded","verified","resident","dialogue"];
  const setFlags=s=>inputs.forEach(el=>el.checked=s[el.dataset.condition]);
  function render(){
   const s=Object.fromEntries(inputs.map(el=>[el.dataset.condition,el.checked])),r=evaluateGenesis(role.value,scope.value,faculty.value,s);
   for(const k of keys){const el=lab.querySelector('[data-result="'+k+'"]');el.dataset.available=String(r[k]);el.querySelector("[data-state]").textContent=r[k]?"Yes":"No";}
   const v=lab.querySelector("#genesis-verdict");v.dataset.stage=r.standing;v.dataset.standing=r.verified?"proposal":"withheld";
   lab.querySelector("#genesis-state").textContent=messages[r.standing][0];lab.querySelector("#genesis-reason").textContent=messages[r.standing][1];
   lab.querySelector("#identity-state").textContent=r.identity;
  }
  [role,scope,faculty].forEach(el=>el.addEventListener("change",()=>{setFlags({...initial,isolate:false});render();}));
  inputs.forEach(el=>el.addEventListener("change",render));
  lab.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>{
   const p=btn.dataset.preset;
   role.value=p==="research"?"research":"orientation";scope.value=p==="research"?"scientific":"public";faculty.value=p==="research"||p==="mismatch"?"research":"orientation";
   const flags=p==="draft"?initial:p==="ratified"?{...initial,sponsor:true,ratify:true}:p==="recorded"?{...initial,sponsor:true,ratify:true,qualify:true,authorize:true}:Object.fromEntries(inputs.map(el=>[el.dataset.condition,el.dataset.condition!=="dialogue"||p==="research"||p==="mismatch"]));
   setFlags(flags);render();
  }));
  render();lab.querySelector("#genesis-controls").disabled=false;
 }
}
