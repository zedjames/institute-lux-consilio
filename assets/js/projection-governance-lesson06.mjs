// Lesson 6: exact finite representation-sufficiency model. All source records are synthetic.
import {projectVoxels} from "./projection-governance-lesson05.mjs";
export const BASE=[[0,0,0],[1,0,0],[0,1,0]];
export const STATES=[{"id":"A","left":true,"right":false},{"id":"B","left":false,"right":true},{"id":"C","left":false,"right":false},{"id":"D","left":true,"right":true}];
export const QUESTIONS=[{"id":"upper","label":"Is there any upper cube?"},{"id":"left","label":"Is the left upper position occupied?"},{"id":"four","label":"Are exactly four cubes present?"}];
export const REPS=[{"id":"top","label":"Top occupancy view"},{"id":"count","label":"Total cube count"},{"id":"front","label":"Front occupancy view"},{"id":"quotient","label":"Declared answers only"}];
export function cellsFor(s){return [...BASE,...(s.left?[[0,1,1]]:[]),...(s.right?[[1,0,1]]:[])];}
export function answer(s,q){if(q==="upper")return s.left||s.right;if(q==="left")return s.left;if(q==="four")return s.left!==s.right;throw new RangeError("Unregistered question");}
export function assess(rep,queryIds){
 if(!REPS.some(r=>r.id===rep)||!Array.isArray(queryIds)||queryIds.some(q=>!QUESTIONS.some(x=>x.id===q))||new Set(queryIds).size!==queryIds.length)throw new RangeError("Expected a registered representation and distinct registered questions.");
 const selected=QUESTIONS.filter(q=>queryIds.includes(q.id)).map(q=>q.id);
 const rows=STATES.map(s=>{
  const cells=cellsFor(s),answers=selected.map(q=>answer(s,q));
  const value=rep==="top"||rep==="front"?projectVoxels(cells,rep):rep==="count"?cells.length:answers;
  return {id:s.id,value,answers,valueKey:JSON.stringify(value),answerKey:JSON.stringify(answers)};
 });
 const group=(key)=>{const map=new Map();for(const row of rows){if(!map.has(row[key]))map.set(row[key],[]);map.get(row[key]).push(row.id);}return [...map.values()];};
 const representationGroups=group("valueKey"),answerGroups=group("answerKey");
 let witness=null;
 for(let i=0;i<rows.length&&!witness;i++)for(let j=i+1;j<rows.length&&!witness;j++)if(rows[i].valueKey===rows[j].valueKey&&rows[i].answerKey!==rows[j].answerKey){const k=rows[i].answers.findIndex((a,n)=>a!==rows[j].answers[n]);witness={a:rows[i].id,b:rows[j].id,question:selected[k],aAnswer:rows[i].answers[k],bAnswer:rows[j].answers[k]};}
 const minimal=!witness&&rows.every(a=>rows.every(b=>a.answerKey!==b.answerKey||a.valueKey===b.valueKey));
 return {rows,selected,representationGroups,answerGroups,witness,sufficient:!witness,minimal};
}
function valueText(rep,v){if(rep==="top"||rep==="front")return v.map(r=>r.map(x=>x?"1":"0").join(" ")).join(" / ");if(rep==="count")return String(v);return v.length?v.map(x=>x?"Yes":"No").join(" · "):"No declared answers";}
if(typeof document!=="undefined"){
 const lab=document.getElementById("sufficiency-lab");
 if(lab){
  const qs=[...lab.querySelectorAll("[data-query]")],rep=lab.querySelector("#representation-select");
  const groupText=groups=>groups.map(g=>g.join(", ")).join(" | ");
  const classText=n=>n+" "+(n===1?"class":"classes");
  const yesNo=b=>b?"Yes":"No";
  function render(){
   const r=assess(rep.value,qs.filter(q=>q.checked).map(q=>q.dataset.query));
   lab.querySelector("#query-order").textContent=r.selected.map(id=>QUESTIONS.find(q=>q.id===id).label).join(" · ")||"None (empty family)";
   for(const row of r.rows){
    const el=lab.querySelector('[data-state="'+row.id+'"]');
    el.querySelector("[data-value]").textContent=valueText(rep.value,row.value);
    el.querySelector("[data-answer]").textContent=row.answers.length?row.answers.map(yesNo).join(" · "):"—";
   }
   lab.querySelector("#representation-key").textContent=rep.value==="top"||rep.value==="front"?"For occupancy views, 1 means occupied and 0 means empty; the slash separates upper and lower displayed rows.":rep.value==="count"?"The count retains only the total number of cubes.":"The answer profile assumes the declared answers have already been established.";
   lab.querySelector("#representation-groups").textContent=groupText(r.representationGroups);
   lab.querySelector("#answer-groups").textContent=groupText(r.answerGroups);
   lab.querySelector("#representation-count").textContent=classText(r.representationGroups.length);
   lab.querySelector("#answer-count").textContent=classText(r.answerGroups.length);
   const verdict=lab.querySelector("#sufficiency-verdict");
   verdict.dataset.sufficient=String(r.sufficient);verdict.dataset.minimal=String(r.minimal);
   lab.querySelector("#sufficiency-state").textContent=!r.sufficient?"Insufficient for the declared questions.":r.minimal?"Sufficient — exactly the required distinctions.":"Sufficient — retains additional distinctions.";
   lab.querySelector("#sufficiency-reason").textContent=r.witness?"Objects "+r.witness.a+" and "+r.witness.b+" have the same representation but different answers to “"+QUESTIONS.find(q=>q.id===r.witness.question).label+"” ("+yesNo(r.witness.aAnswer)+" and "+yesNo(r.witness.bAnswer)+").":r.minimal?"The representation groups coincide with the required answer groups.": "Every representation group lies entirely inside one answer group; some answer groups are further divided.";
  }
  [...qs,rep].forEach(el=>el.addEventListener("change",render));
  lab.querySelector("[data-preset='reset']").addEventListener("click",()=>{qs.forEach(q=>q.checked=q.dataset.query==="upper");rep.value="top";render();});
  lab.querySelector("[data-preset='minimal']").addEventListener("click",()=>{rep.value="quotient";render();});
  render();lab.querySelector("#sufficiency-controls").disabled=false;
 }
}
