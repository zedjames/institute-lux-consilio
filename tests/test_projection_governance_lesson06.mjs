import assert from "node:assert/strict";
import {assess,STATES,QUESTIONS,REPS} from "../assets/js/projection-governance-lesson06.mjs";
// Independent table of the exact four-state witness, ordered A,B,C,D.
const table=[
 {top:"same",count:4,front:"10/11",upper:true,left:true,four:true},
 {top:"same",count:4,front:"01/11",upper:true,left:false,four:true},
 {top:"same",count:3,front:"00/11",upper:false,left:false,four:false},
 {top:"same",count:5,front:"11/11",upper:true,left:true,four:false}
];
let checked=0;
for(let mask=0;mask<8;mask++){
 const qs=QUESTIONS.filter((_,i)=>mask&(1<<i)).map(q=>q.id);
 for(const rep of REPS.map(r=>r.id)){
  const r=assess(rep,qs),sig=x=>JSON.stringify(qs.map(q=>x[q])),v=x=>rep==="quotient"?sig(x):x[rep];
  const sufficient=table.every(a=>table.every(b=>v(a)!==v(b)||sig(a)===sig(b)));
  const minimal=sufficient&&table.every(a=>table.every(b=>sig(a)!==sig(b)||v(a)===v(b)));
  assert.equal(r.sufficient,sufficient);assert.equal(r.minimal,minimal);
  assert.equal(r.representationGroups.length,new Set(table.map(v)).size);assert.equal(r.answerGroups.length,new Set(table.map(sig)).size);
  if(r.witness){const a=table[STATES.findIndex(s=>s.id===r.witness.a)],b=table[STATES.findIndex(s=>s.id===r.witness.b)];assert.equal(v(a),v(b));assert.notEqual(a[r.witness.question],b[r.witness.question]);}
  checked++;
 }
}
assert.equal(checked,32);
assert.equal(assess("top",["upper"]).sufficient,false);
assert.equal(assess("count",["upper"]).sufficient,true);
assert.equal(assess("count",["upper"]).minimal,false);
assert.equal(assess("count",["upper","left"]).sufficient,false);
assert.equal(assess("front",["upper","left"]).sufficient,true);
assert.equal(assess("quotient",["upper","left"]).minimal,true);
assert.equal(assess("quotient",[]).answerGroups.length,1);
for(const [rep,qs] of [["other",[]],["top",null],["top",["bad"]],["top",["upper","upper"]],["toString",[]]])assert.throws(()=>assess(rep,qs),RangeError);
console.log("Lesson 6: all 32 representation/question-family combinations match independent truth-table comparison; witnesses and invalid inputs passed.");
