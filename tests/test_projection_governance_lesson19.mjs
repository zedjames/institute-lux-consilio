import assert from "node:assert/strict";
import {SETTINGS,PURPOSES,PROJECTIONS,ROUTES,MEMORY,ACTIONS,assessCharter,charterText} from "../assets/js/projection-governance-lesson19.mjs";
function reference(c,mask){
 const task=c.purpose==="orient"?0:1,project=["summary","working","excess"].indexOf(c.projection),external=c.route==="hosted",cost=[[1,2],[2,4]][task][Number(external)];
 const required=1|2|8|16|32|(external&&project>0?4:0)|(c.action==="release"?64:0);
 const met=[!!(mask&1),project>=task,project===task,!!(mask&2),!external||project===0||!!(mask&4),c.budget>=cost,!!(mask&8),!!(mask&16),!!(mask&32),c.action==="proposal"||!!(mask&64)];
 return {cost,met,coherent:project===task&&c.budget>=cost&&(mask&required)===required};
}
const keys=["owner","route","external","review","retention","recovery","release"],defaults={"setting":"library","purpose":"orient","projection":"summary","route":"local","budget":2,"memory":"session","action":"proposal"},initial={"owner":false,"route":false,"external":false,"review":false,"retention":false,"recovery":false,"release":false};
let checked=0,coherent=0;
for(const setting of Object.keys(SETTINGS))for(const purpose of Object.keys(PURPOSES))for(const projection of Object.keys(PROJECTIONS))for(const route of Object.keys(ROUTES))for(const budget of [0,2,4])for(const memory of Object.keys(MEMORY))for(const action of Object.keys(ACTIONS))for(let mask=0;mask<128;mask++){
 const c={setting,purpose,projection,route,budget,memory,action},s=Object.fromEntries(keys.map((k,i)=>[k,Boolean(mask&(1<<i))])),r=assessCharter(c,s),e=reference(c,mask);
 assert.equal(r.cost,e.cost);assert.equal(r.coherent,e.coherent);assert.deepEqual(r.rows.map(x=>x.met),e.met);assert.equal(r.unresolved.length,e.met.filter(x=>!x).length);
 assert.equal(r.actualAuthorization,false);assert.equal(r.actualGenesis,false);assert.equal(r.actualExecution,false);assert.equal(r.actualPublication,false);assert.equal(r.authorityEffect,"none");
 checked++;coherent+=Number(r.coherent);
}
assert.deepEqual([checked,coherent],[55296,234]);
for(const args of [[{"setting":"bad","purpose":"orient","projection":"summary","route":"local","budget":2,"memory":"session","action":"proposal"},{"owner":false,"route":false,"external":false,"review":false,"retention":false,"recovery":false,"release":false}],[{"setting":"library","purpose":"orient","projection":"summary","route":"local","budget":1,"memory":"session","action":"proposal"},{"owner":false,"route":false,"external":false,"review":false,"retention":false,"recovery":false,"release":false}],[{"setting":"library","purpose":"orient","projection":"bad","route":"local","budget":2,"memory":"session","action":"proposal"},{"owner":false,"route":false,"external":false,"review":false,"retention":false,"recovery":false,"release":false}],[{"setting":"library","purpose":"orient","projection":"summary","route":"local","budget":2,"memory":"session","action":"proposal"},null],[{"setting":"library","purpose":"orient","projection":"summary","route":"local","budget":2,"memory":"session","action":"proposal"},{"owner":1,"route":false,"external":false,"review":false,"retention":false,"recovery":false,"release":false}],[{"setting":"library","purpose":"orient","projection":"summary","route":"local","budget":2,"memory":"session","action":"proposal"},{"owner":false,"route":false,"external":false,"review":false,"retention":false,"recovery":false,"release":false,"extra":true}]])assert.throws(()=>assessCharter(...args),RangeError);
const text=charterText(defaults,initial);assert.ok(text.startsWith("EDUCATIONAL GOVERNANCE CHARTER — DRAFT ONLY"));assert.ok(text.includes("[OPEN] Purpose and stewardship"));assert.ok(text.includes("Actual authority: none"));assert.ok(text.includes("Unrelated private records: outside scope"));
const all=Object.fromEntries(keys.map(k=>[k,true]));assert.ok(charterText(defaults,all).includes("Coherent for further review"));assert.ok(charterText({...defaults,projection:"excess"},all).includes("[OPEN] Purpose-limited disclosure"));
console.log("Lesson 19: "+checked+" finite charter configurations, "+coherent+" coherent designs; independent reference, export and invalid controls passed.");
