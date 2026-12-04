// Lesson 20: original finite exchange model; no live exchanges, authorization or expenditure.
export const SCOPES={"sum":"Sum only · 26","exact":"Exact task packet · a=12, b=14 and theorem reference","excess":"Exact task packet plus unrelated private note"};
export function evaluateExchange(scope,budget,s){
 const keys=["theoryOut","theoryIn","packetOut","packetIn","receiptOut","receiptIn","resultOut","resultIn","current","review"];
 if(!Object.hasOwn(SCOPES,scope)||![0,1,2].includes(budget)||!s||typeof s!=="object"||Array.isArray(s)||Object.keys(s).length!==keys.length||keys.some(k=>!Object.hasOwn(s,k)||typeof s[k]!=="boolean"))throw new RangeError("Expected registered projection, budget and ten explicit Boolean conditions.");
 const adequate=scope!=="sum",minimal=scope==="exact",theory=s.theoryOut&&s.theoryIn,application=theory&&s.current;
 const packet=application&&adequate&&minimal&&s.packetOut&&s.packetIn,computed=packet&&budget>=2,receipt=computed&&s.receiptOut&&s.receiptIn,reviewed=receipt&&s.review,returned=reviewed&&s.resultOut&&s.resultIn;
 return {adequate,minimal,theory,application,packet,computed,receipt,reviewed,returned,arithmetic:computed?{a:12,b:14,sum:12+14,hypotheses:12>=10&&14>=10,bound:12+14>=20}:null,units:computed?2:0,localObservationPreserved:true,theoremPreserved:true,ownersPreserved:true,actualExchange:false,actualAdmission:false,actualExpenditure:false,authorityEffect:"none"};
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("exchange-lab");
 if(lab){
  const scope=lab.querySelector("#scope-select"),budget=lab.querySelector("#budget-select"),inputs=[...lab.querySelectorAll("[data-condition]")],initial={"theoryOut":true,"theoryIn":true,"packetOut":false,"packetIn":false,"receiptOut":false,"receiptIn":false,"resultOut":false,"resultIn":false,"current":true,"review":false},all={"theoryOut":true,"theoryIn":true,"packetOut":true,"packetIn":true,"receiptOut":true,"receiptIn":true,"resultOut":true,"resultIn":true,"current":true,"review":true};
  const setFlags=s=>inputs.forEach(el=>el.checked=s[el.dataset.condition]);
  function render(){
   const s=Object.fromEntries(inputs.map(el=>[el.dataset.condition,el.checked])),r=evaluateExchange(scope.value,Number(budget.value),s);
   for(const k of ["theory","application","packet","computed","receipt","reviewed","returned"]){const el=lab.querySelector('[data-result="'+k+'"]');el.dataset.available=String(r[k]);el.querySelector("[data-state]").textContent=r[k]?"Yes":"No";}
   for(const k of ["theory","packet","receipt","returned"])lab.querySelector('[data-edge="'+k+'"]').dataset.active=String(r[k]);
   lab.querySelector("#adequacy-state").textContent=r.adequate?"Adequate":"Insufficient";
   lab.querySelector("#minimal-state").textContent=r.minimal?"Established":scope.value==="sum"?"Incomplete":"Excessive";
   lab.querySelector("#resource-state").textContent=r.units+" / "+budget.value;
   const verdict=lab.querySelector("#exchange-verdict");verdict.dataset.standing=r.returned?"proposal":"withheld";verdict.dataset.complete=String(r.returned);
   lab.querySelector("#exchange-state").textContent=r.returned?"The declared collective inquiry is realized.":r.reviewed?"Reviewed result retained in laboratory; return incomplete.":r.application?"Local application available; shared inquiry incomplete.":r.theory?"Theorem received; current correspondence unresolved.":"The theorem exchange remains unestablished.";
   lab.querySelector("#exchange-reason").textContent=r.returned?"The independent check, receipt, review and authorized return agree in the teaching model.":r.computed&&!r.receipt?"The check is completed within the model; its receipt return is not established.":r.packet&&!r.computed?"The exact packet is available; two resource units are required.":r.receipt&&!r.reviewed?"The bound receipt is available; independent review is still required.":"The independently checked and reviewed contribution has not completed its return relationship.";
   const a=lab.querySelector("#arithmetic-state");a.hidden=!r.arithmetic;a.textContent=r.arithmetic?"Modeled finite check: 12 ≥ 10, 14 ≥ 10, 12 + 14 = "+r.arithmetic.sum+" ≥ 20.":"";
   const w=lab.querySelector("#scope-witness");w.hidden=scope.value==="exact";w.textContent=scope.value==="sum"?"Exact insufficiency witness: (12,14) and (6,20) both sum to 26, while only the first meets both hypotheses.":scope.value==="excess"?"The exact packet is adequate, while the unrelated private note is unnecessary for the declared question.":"";
  }
  scope.addEventListener("change",()=>{for(const el of inputs)if(["packetOut","packetIn","receiptOut","receiptIn","resultOut","resultIn","review"].includes(el.dataset.condition))el.checked=false;render();});
  [budget,...inputs].forEach(el=>el.addEventListener("change",render));
  lab.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>{const p=btn.dataset.preset;scope.value=p==="sum"?"sum":p==="excess"?"excess":"exact";budget.value="2";setFlags(p==="local"?initial:p==="withdraw"?{...all,resultIn:false}:p==="stale"?{...all,current:false}:all);render();}));
  render();lab.querySelector("#exchange-controls").disabled=false;
 }
}
