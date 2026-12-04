// Lesson 2: finite directed information-transfer model. No live systems, audio, storage or network.
export function evaluateLaboratory(active){
 const allowed=["M>A","A>M","A>R","R>A","M>R","R>M"];
 if(!Array.isArray(active)||active.some(x=>!allowed.includes(x))||new Set(active).size!==active.length)throw new RangeError("Expected distinct registered directed relationships.");
 const nodes=["M","A","R"];
 const reach=Object.fromEntries(nodes.map(n=>[n,new Set([n])]));
 for(const e of active){const [a,b]=e.split(">");reach[a].add(b);}
 for(const k of nodes)for(const i of nodes)if(reach[i].has(k))for(const j of reach[k])reach[i].add(j);
 const analysis=reach.M.has("A");
 const review=analysis&&reach.M.has("R")&&reach.A.has("R");
 const feedback=review&&reach.R.has("M");
 const capacities=[analysis,review,feedback];
 return {relationshipCount:active.length,analysis,review,feedback,capacityCount:capacities.filter(Boolean).length,reachable:Object.fromEntries(nodes.map(n=>[n,nodes.filter(x=>reach[n].has(x))]))};
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("laboratory");
 if(lab){
  const controls=lab.querySelector("#lab-controls"), inputs=[...lab.querySelectorAll("[data-edge]")];
  const presets={forward:["M>A","A>R"],reverse:["A>M","R>A"],cycle:["M>A","A>R","R>M"],clear:[]};
  function render(){
   const active=inputs.filter(el=>el.checked).map(el=>el.dataset.edge),result=evaluateLaboratory(active);
   lab.querySelector("#lab-relationships").textContent=String(result.relationshipCount);
   lab.querySelector("#lab-capacities").textContent=result.capacityCount+" / 3";
   lab.querySelectorAll("[data-relationship]").forEach(path=>{
    const enabled=active.includes(path.dataset.relationship);path.dataset.enabled=String(enabled);
    path.setAttribute("stroke",enabled?"#075d86":"#b7c6ce");
    path.setAttribute("stroke-width",enabled?"3":"1.2");
    if(enabled){path.removeAttribute("stroke-dasharray");path.setAttribute("marker-end","url(#pgl2-lab-arrow)");}
    else{path.setAttribute("stroke-dasharray","4 6");path.removeAttribute("marker-end");}
   });
   const messages={
    analysis:result.analysis?"Observations can reach Analysis.":"Observations cannot reach Analysis.",
    review:result.review?"Both materials can reach Review.":!result.analysis?"The derived analysis is not yet available.":"The observations and derived analysis cannot both reach Review.",
    feedback:result.feedback?"Review can send feedback to Measurement.":!result.review?"The review conditions are not yet satisfied.":"Review has no route to Measurement."
   };
   for(const key of ["analysis","review","feedback"]){
    const el=lab.querySelector('[data-capacity="'+key+'"]');
    el.dataset.available=String(result[key]);el.querySelector("[data-state]").textContent=result[key]?"Available":"Unavailable";el.querySelector("[data-explanation]").textContent=messages[key];
   }
  }
  inputs.forEach(el=>el.addEventListener("change",render));
  lab.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>{const active=presets[btn.dataset.preset];inputs.forEach(el=>{el.checked=active.includes(el.dataset.edge)});render()}));
  render();controls.disabled=false;
 }
}
