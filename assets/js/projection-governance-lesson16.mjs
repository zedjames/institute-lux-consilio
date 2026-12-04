// Lesson 16: original finite capability and reachability model; no live actions or health assessment.
export const CAPABILITIES=[{"id":"diagnostics","label":"Local diagnostics","deps":[]},{"id":"audit","label":"Audit inspection","deps":["diagnostics"]},{"id":"maintenance","label":"Local maintenance","deps":["diagnostics"]},{"id":"repair","label":"Active repair","deps":["diagnostics"]},{"id":"source","label":"Source inspection","deps":["diagnostics"]},{"id":"provider","label":"Cognitive dispatch","deps":["diagnostics"]},{"id":"inquiry","label":"Source-grounded investigation","deps":["source","provider"]},{"id":"expanded","label":"Expanded research faculty","deps":["inquiry"]}];
export const PROFILES={"Closed":["diagnostics","audit"],"Sleep":["diagnostics","maintenance"],"Recovery":["diagnostics","audit","repair","source"],"Flow":["diagnostics","audit","source","provider","inquiry"],"Nova":["diagnostics","audit","source","provider","inquiry","expanded"]};
export const PHASES={"ready":"Ready and restored","failed":"Provider failed","repaired":"Provider repaired; restoration pending"};
export const REQUIREMENTS={"audit":"Inspect the local audit record","inquiry":"Conduct source-grounded research","expanded":"Use the expanded research faculty"};
export function effectiveCapabilities(mode,phase,s){
 const requested=PROFILES[mode],effective=new Set(requested);
 const direct=k=>k==="diagnostics"?s.diagnostics:k==="source"?s.source:k==="repair"?s.repair:k==="expanded"?s.expanded:k==="provider"?phase==="ready":true;
 for(const k of requested)if(!direct(k))effective.delete(k);
 let changed=true;
 while(changed){changed=false;for(const c of CAPABILITIES)if(effective.has(c.id)&&c.deps.some(k=>!effective.has(k))){effective.delete(c.id);changed=true;}}
 return CAPABILITIES.map(c=>({id:c.id,standing:!requested.includes(c.id)?"outside":!direct(c.id)?"direct":effective.has(c.id)?"effective":"dependent"}));
}
export function nextStates(mode,phase,s){
 const eff=new Set(effectiveCapabilities(mode,phase,s).filter(c=>c.standing==="effective").map(c=>c.id)),out=[];
 if(s.select&&eff.has("diagnostics"))for(const m of Object.keys(PROFILES))if(m!==mode)out.push({mode:m,phase,action:"Select "+m});
 if(phase==="failed"&&eff.has("repair"))out.push({mode,phase:"repaired",action:"Repair provider in Recovery"});
 if(phase==="repaired"&&s.restore&&eff.has("diagnostics"))out.push({mode,phase:"ready",action:"Authorize explicit restoration"});
 return out;
}
export function evaluateHealth(mode,phase,requirement,horizon,s){
 const keys=["diagnostics","source","repair","expanded","select","restore"];
 if(!Object.hasOwn(PROFILES,mode)||!Object.hasOwn(PHASES,phase)||!Object.hasOwn(REQUIREMENTS,requirement)||![0,2,4].includes(horizon)||!s||typeof s!=="object"||Array.isArray(s)||Object.keys(s).length!==keys.length||keys.some(k=>!Object.hasOwn(s,k)||typeof s[k]!=="boolean"))throw new RangeError("Expected registered profile, provider state, requirement, horizon and six Boolean conditions.");
 const capabilities=effectiveCapabilities(mode,phase,s),present=capabilities.some(c=>c.id===requirement&&c.standing==="effective");
 const queue=[{mode,phase,path:[]}],seen=new Set([mode+"|"+phase]);
 let witness=null;
 for(let i=0;i<queue.length;i++){
  const q=queue[i];
  if(effectiveCapabilities(q.mode,q.phase,s).some(c=>c.id===requirement&&c.standing==="effective")){witness=q.path;break;}
  if(q.path.length>=horizon)continue;
  for(const n of nextStates(q.mode,q.phase,s)){const id=n.mode+"|"+n.phase;if(!seen.has(id)){seen.add(id);queue.push({mode:n.mode,phase:n.phase,path:[...q.path,n.action]});}}
 }
 return {capabilities,present,viable:witness!==null,witness,identity:"Aster · L-A",historyPreserved:true,authorityEffect:"none",executionPerformed:false};
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("health-lab");
 if(lab){
  const mode=lab.querySelector("#mode-select"),phase=lab.querySelector("#phase-select"),requirement=lab.querySelector("#requirement-select"),horizon=lab.querySelector("#horizon-select"),inputs=[...lab.querySelectorAll("[data-condition]")];
  const names={"outside":"Outside profile","direct":"Directly unavailable","dependent":"Dependency blocked","effective":"Effective"};
  function render(){
   const s=Object.fromEntries(inputs.map(el=>[el.dataset.condition,el.checked])),r=evaluateHealth(mode.value,phase.value,requirement.value,Number(horizon.value),s);
   for(const c of r.capabilities){const el=lab.querySelector('[data-capability="'+c.id+'"]');el.dataset.standing=c.standing;el.querySelector("[data-status]").textContent=names[c.standing];}
   lab.querySelector("#present-state").textContent=r.present?"Available":"Unavailable";lab.querySelector("#viable-state").textContent=r.viable?"Available":"Unestablished";
   const verdict=lab.querySelector("#health-verdict");verdict.dataset.standing=r.viable?"proposal":"withheld";verdict.dataset.present=String(r.present);verdict.dataset.viable=String(r.viable);
   lab.querySelector("#health-state").textContent=r.present?"The present organization realizes the requirement.":r.viable?"Present capacity contracted; continuation remains possible.":"No lawful witness within the declared horizon.";
   lab.querySelector("#health-reason").textContent=r.present?"The zero-transition path is sufficient.":r.viable?"A lawful finite recovery path exists within "+horizon.value+" transitions.":"The requirement remains unresolved under these fixed conditions and the selected horizon.";
   const list=lab.querySelector("#recovery-path");list.replaceChildren();
   for(const action of r.witness||[]){const li=document.createElement("li");li.textContent=action;list.append(li);}
  }
  [mode,phase,requirement,horizon,...inputs].forEach(el=>el.addEventListener("change",render));
  lab.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>{const p=btn.dataset.preset;mode.value=p==="closed"?"Closed":p==="nova"?"Nova":"Flow";phase.value=p==="repaired"?"repaired":p==="nova"?"ready":"failed";requirement.value=p==="closed"?"audit":p==="nova"?"expanded":"inquiry";horizon.value="4";inputs.forEach(el=>el.checked=!(p==="nova"&&el.dataset.condition==="expanded"));render();}));
  render();lab.querySelector("#health-controls").disabled=false;
 }
}
