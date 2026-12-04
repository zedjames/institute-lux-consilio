// Lesson 1: a deterministic four-count educational model. No audio, network, storage or provider calls.
export function evaluateEnsemble(starts) {
  if (!Array.isArray(starts) || starts.length !== 3 || starts.some(n=>!Number.isInteger(n)||n<1||n>4)) throw new RangeError("Three start counts in 1–4 are required.");
  const rows=starts.map(start=>Array.from({length:4},(_,i)=>((i+1-start+4)%4)<2));
  const countTotals=Array.from({length:4},(_,i)=>rows.reduce((sum,row)=>sum+Number(row[i]),0));
  const sharedCounts=countTotals.flatMap((n,i)=>n===3?[i+1]:[]);
  const individualEvents=countTotals.reduce((a,b)=>a+b,0);
  const meetsScore=sharedCounts.length===2&&sharedCounts[0]===1&&sharedCounts[1]===2;
  return {rows,countTotals,sharedCounts,individualEvents,meetsScore};
}
export function describeEnsemble(result) {
 const shared=result.sharedCounts;
 return {
  verdict:result.meetsScore?"Target phrase realized.":"Target phrase not yet realized.",
  explanation:result.meetsScore?"All three musicians play on counts 1 and 2 and rest on 3 and 4. The same six individual sound events now realize the specified organization.":shared.length===0?"The individual voices contribute six sound events. There is no count on which all three play together.":`The six individual events are retained. All three play together on ${shared.length===1?"count":"counts"} ${shared.join(" and ")}. Compare those counts with the declared target of 1 and 2.`
 };
}
if (typeof document !== "undefined") {
 const instrument=document.getElementById("ensemble");
 if(instrument){
  const controls=instrument.querySelector("#ensemble-controls"), selects=[...instrument.querySelectorAll("[data-start]")];
  const reset=[1,2,3];
  function render(){
   const result=evaluateEnsemble(selects.map(el=>Number(el.value)));
   const bodyRows=[...instrument.querySelectorAll("#score-rows tr")];
   result.rows.forEach((row,i)=>row.forEach((on,j)=>{
    const cell=bodyRows[i].cells[j+1];
    cell.textContent=on?"Play":"Rest";cell.dataset.active=String(on);
   }));
   instrument.querySelectorAll("[data-count]").forEach((el,i)=>{el.textContent=String(result.countTotals[i]);el.dataset.count=String(result.countTotals[i]);});
   instrument.querySelector("#ensemble-events").textContent=String(result.individualEvents);
   instrument.querySelector("#ensemble-shared").textContent=`${result.sharedCounts.length} ${result.sharedCounts.length===1?"count":"counts"}`;
   const message=describeEnsemble(result);
   instrument.querySelector("#ensemble-result").dataset.met=String(result.meetsScore);
   instrument.querySelector("#ensemble-verdict").textContent=message.verdict;
   instrument.querySelector("#ensemble-explanation").textContent=message.explanation;
  }
  selects.forEach(el=>el.addEventListener("change",render));
  const presets={aligned:[1,1,1],alternate:[3,3,3],reset};
  instrument.querySelectorAll("[data-preset]").forEach(button=>button.addEventListener("click",()=>{const preset=presets[button.dataset.preset];selects.forEach((el,i)=>{el.value=String(preset[i]);});render();}));
  render(); controls.disabled=false;
 }
}
