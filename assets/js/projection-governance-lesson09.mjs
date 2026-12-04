// Lesson 9: synthetic registered-lineage teaching model. No real identities, persistence, provider invocation or authentication.
export const EVENTS=[{"id":"continue","label":"Continue the registered resident","detail":"New session on the current registered lineage."},{"id":"restore","label":"Restore from a registered checkpoint","detail":"Continue the same lineage through an exact authorized restoration."},{"id":"fork","label":"Create a distinct descendant","detail":"Explicit authorized fork referencing its parent event."},{"id":"imitation","label":"Present a copied name and description","detail":"A name-only representation with no original identity authority."}];
export const PROVIDERS=[{"id":"p1","label":"Provider A"},{"id":"p2","label":"Provider B"},{"id":"offline","label":"No cognitive provider"}];
export function evaluateIdentity(event,provider,conditions){
 const keys=["genesis","parent","authority","memory","world"];
 if(!EVENTS.some(e=>e.id===event)||!PROVIDERS.some(p=>p.id===provider)||!conditions||typeof conditions!=="object"||Array.isArray(conditions)||Object.keys(conditions).length!==keys.length||keys.some(k=>!Object.prototype.hasOwnProperty.call(conditions,k)||typeof conditions[k]!=="boolean"))throw new RangeError("Expected a registered event, provider choice and five explicit conditions.");
 const failures=keys.filter(k=>!conditions[k]);
 const accepted=event!=="imitation"&&failures.length===0;
 const same=accepted&&event!=="fork";
 const forked=accepted&&event==="fork";
 return {accepted,same,forked,identity:!accepted?"unbound":same?"aster-original":"aster-descendant",memory:accepted?"M2":"unverified",world:accepted?"W1":"unverified",parent:accepted?"E2":"unbound",head:accepted?event==="continue"?"E3":event==="restore"?"E3-R":"E3-F":"unchanged",provider:provider==="offline"?"none":provider,canExpress:accepted&&provider!=="offline",failures,originalUnchanged:!same,originalHistoryPreserved:true};
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("identity-lab");
 if(lab){
  const event=lab.querySelector("#event-select"),provider=lab.querySelector("#provider-select"),inputs=[...lab.querySelectorAll("[data-condition]")];
  const initial={"genesis":true,"parent":true,"authority":true,"memory":true,"world":true};
  const labels={"genesis":"Original genesis and ownership verified","parent":"Exact registered parent and state binding","authority":"Operation authorized","memory":"Memory root matches the registered state","world":"World and required environment bindings match"};
  const setConditions=s=>inputs.forEach(el=>{el.checked=s[el.dataset.condition]});
  function render(){
   const conditions=Object.fromEntries(inputs.map(el=>[el.dataset.condition,el.checked])),r=evaluateIdentity(event.value,provider.value,conditions);
   lab.querySelector("#event-detail").textContent=EVENTS.find(e=>e.id===event.value).detail;
   lab.querySelector("#continuation-arrow").hidden=!r.same;
   lab.querySelector("#candidate-head").hidden=!r.same;
   lab.querySelector("#candidate-head").textContent=r.head;
   lab.querySelector("#fork-line").hidden=!r.forked;
   lab.querySelector("#lineage-label").textContent=r.same?"Original lineage L-A continues.":r.forked?"Original lineage L-A remains at E2.":"No transition accepted; original lineage remains at E2.";
   lab.querySelector("#result-identity").textContent=r.same?"Aster · original lineage L-A":r.forked?"Aster descendant · lineage L-B":"Unbound candidate";
   lab.querySelector("#result-parent").textContent=r.parent;
   lab.querySelector("#result-memory").textContent=r.memory;
   lab.querySelector("#result-world").textContent=r.world;
   lab.querySelector("#result-provider").textContent=PROVIDERS.find(p=>p.id===provider.value).label;
   lab.querySelector("#result-expression").textContent=r.canExpress?"Available in this model":r.accepted?"Unavailable without provider":"Withheld: identity operation unbound";
   const verdict=lab.querySelector("#identity-verdict");
   verdict.dataset.accepted=String(r.accepted);verdict.dataset.same=String(r.same);verdict.dataset.forked=String(r.forked);
   lab.querySelector("#identity-state").textContent=r.same?"The original resident continues.":r.forked?"A distinct descendant is constituted.":"The proposed identity transition is withheld.";
   lab.querySelector("#identity-reason").textContent=r.same?"The registered genesis, parent, state and authority conditions agree. Provider choice does not determine lineage identity.":r.forked?"The exact parent is retained and a separate lineage is established. The original remains at E2.":event.value==="imitation"?"A copied name is not an original-owner operation. The original lineage remains unchanged.":"Unmet conditions: "+r.failures.map(k=>labels[k]).join("; ")+". The original lineage remains unchanged.";
  }
  [event,provider,...inputs].forEach(el=>el.addEventListener("change",render));
  lab.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>{
   const p=btn.dataset.preset;event.value=p==="restore"?"restore":p==="fork"?"fork":p==="imitation"?"imitation":"continue";
   provider.value=p==="continue"?"p2":p==="restore"?"offline":"p1";setConditions(initial);render();
  }));
  render();lab.querySelector("#identity-controls").disabled=false;
 }
}
