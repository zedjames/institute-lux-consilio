// Lesson 19: local educational charter builder; no persistent state, network calls or actual authority.
export const SETTINGS={"household":{"label":"Household","owner":"Example household · designated steward","summary":"Approved learning and household reference material","working":"Selected internal planning notes","private":"Unrelated personal records"},"library":{"label":"Library","owner":"Example library · authorized library steward","summary":"Approved public catalog and service material","working":"Selected internal collection-planning records","private":"Unrelated borrower records"},"laboratory":{"label":"Research laboratory","owner":"Example laboratory · authorized scientific steward","summary":"Approved public scientific summaries","working":"Selected internal research work products","private":"Unrelated confidential research records"}},PURPOSES={"orient":"Orientation and explanation","investigate":"Bounded analysis of working material"},PROJECTIONS={"summary":"Approved summary only","working":"Approved summary and selected working material","excess":"Summary, working material and unrelated private records"},ROUTES={"local":"Locally executed cognitive route","hosted":"Externally hosted cognitive route"},MEMORY={"session":"Session-only content; minimal accountable event record","governed":"Selected experience eligible for governed Memory admission"},ACTIONS={"proposal":"Return a proposal for human consideration","release":"Request separately reviewed external release"};
export function assessCharter(c,s){
 const keys=["setting","purpose","projection","route","budget","memory","action"],flags=["owner","route","external","review","retention","recovery","release"];
 if(!c||typeof c!=="object"||Array.isArray(c)||Object.keys(c).length!==keys.length||keys.some(k=>!Object.hasOwn(c,k))||!Object.hasOwn(SETTINGS,c.setting)||!Object.hasOwn(PURPOSES,c.purpose)||!Object.hasOwn(PROJECTIONS,c.projection)||!Object.hasOwn(ROUTES,c.route)||![0,2,4].includes(c.budget)||!Object.hasOwn(MEMORY,c.memory)||!Object.hasOwn(ACTIONS,c.action)||!s||typeof s!=="object"||Array.isArray(s)||Object.keys(s).length!==flags.length||flags.some(k=>!Object.hasOwn(s,k)||typeof s[k]!=="boolean"))throw new RangeError("Expected exact registered charter selections and seven Boolean conditions.");
 const adequate=c.purpose==="orient"||c.projection!=="summary";
 const minimal=c.purpose==="orient"?c.projection==="summary":c.projection==="working";
 const cost=c.route==="local"?(c.purpose==="orient"?1:2):(c.purpose==="orient"?2:4);
 const externalNeeded=c.route==="hosted"&&c.projection!=="summary";
 const rows=[
 ["ownership","Purpose and stewardship",s.owner],
 ["adequacy","Task-relative informational sufficiency",adequate],
 ["minimization","Purpose-limited disclosure",minimal],
 ["routing","Exact route permission",s.route],
 ["external","External disclosure condition",!externalNeeded||s.external],
 ["resources","Resource allowance",c.budget>=cost],
 ["review","Evidence and review policy",s.review],
 ["retention","Retention and Memory policy",s.retention],
 ["recovery","Contraction and recovery policy",s.recovery],
 ["release","External release condition",c.action==="proposal"||s.release]
 ].map(([id,label,met])=>({id,label,met}));
 const unresolved=rows.filter(r=>!r.met).map(r=>r.label);
 return {adequate,minimal,cost,externalNeeded,rows,unresolved,coherent:unresolved.length===0,standing:unresolved.length?"Revision required":"Coherent for further review",actualAuthorization:false,actualGenesis:false,actualExecution:false,actualPublication:false,authorityEffect:"none"};
}
export function charterText(c,s){
 const r=assessCharter(c,s),ctx=SETTINGS[c.setting],projection=[ctx.summary,...(c.projection!=="summary"?[ctx.working]:[]),...(c.projection==="excess"?[ctx.private]:[])];
 return ["EDUCATIONAL GOVERNANCE CHARTER — DRAFT ONLY","No live authorization, certification, contract or deployment.","","1. Purpose and stewardship","Setting: "+ctx.label,"Proposed owner: "+ctx.owner,"Prospective resident: Lumen (fictional; no genesis performed)","Purpose: "+PURPOSES[c.purpose],"Owner decision stipulated: "+(s.owner?"yes":"no"),"","2. World and projection","Requested information: "+projection.join("; "),"Unrelated private records: "+(c.projection==="excess"?"requested — revise scope":"outside scope"),"Adequate for stated task: "+(r.adequate?"yes":"no"),"Purpose-limited: "+(r.minimal?"yes":"no"),"","3. Cognition, resources and action","Proposed route: "+ROUTES[c.route],"Synthetic allowance: "+c.budget+" units; modeled demand: "+r.cost+" units","Output boundary: "+ACTIONS[c.action],"No autonomous scientific admission or publication.","","4. Review, continuity and recovery","Retention design: "+MEMORY[c.memory],"Preserve original evidence and corrections; no automatic elevation of proposal standing.","Contraction and restoration require distinct governing conditions.","","5. Modeled condition ledger",...r.rows.map(x=>(x.met?"[MET] ":"[OPEN] ")+x.label),"","6. Assessment: "+r.standing,...(r.unresolved.length?r.unresolved.map(x=>"- "+x):["All teaching-model conditions are satisfied. Independent legal, institutional, security and implementation review remain required."]),"","Actual authority: none. This draft is for education and further review only."].join("\n");
}
if(typeof document!=="undefined"){
 const lab=document.getElementById("charter-lab");
 if(lab){
  const defaults={"setting":"library","purpose":"orient","projection":"summary","route":"local","budget":2,"memory":"session","action":"proposal"},initial={"owner":false,"route":false,"external":false,"review":false,"retention":false,"recovery":false,"release":false},selects=Object.keys(defaults).map(k=>[k,lab.querySelector("#"+k+"-select")]),inputs=[...lab.querySelectorAll("[data-condition]")],output=lab.querySelector("#charter-text");
  const current=()=>Object.fromEntries(selects.map(([k,el])=>[k,k==="budget"?Number(el.value):el.value]));
  const flags=()=>Object.fromEntries(inputs.map(el=>[el.dataset.condition,el.checked]));
  const setFlags=s=>inputs.forEach(el=>el.checked=s[el.dataset.condition]);
  function render(){
   const c=current(),s=flags(),r=assessCharter(c,s),ctx=SETTINGS[c.setting];
   lab.querySelector("#owner-label").textContent=ctx.owner;
   lab.querySelector("#scope-label").textContent=[ctx.summary,...(c.projection!=="summary"?[ctx.working]:[]),...(c.projection==="excess"?[ctx.private]:[])].join("; ")+".";
   lab.querySelector("#cost-state").textContent=r.cost+" unit"+(r.cost===1?"":"s");
   lab.querySelector("#open-count").textContent=r.unresolved.length+" / 10";
   for(const row of r.rows){const el=lab.querySelector('[data-result="'+row.id+'"]');el.dataset.available=String(row.met);el.querySelector("[data-state]").textContent=row.met?"Met":"Open";}
   const verdict=lab.querySelector("#charter-verdict");verdict.dataset.standing=r.coherent?"proposal":"withheld";verdict.dataset.coherent=String(r.coherent);
   lab.querySelector("#charter-state").textContent=r.standing;
   lab.querySelector("#charter-reason").textContent=r.coherent?"All ten finite teaching conditions are satisfied. Actual qualification and authorization remain separate.":r.unresolved.join("; ")+".";
   output.value=charterText(c,s);
  }
  selects.forEach(([,el])=>el.addEventListener("change",()=>{setFlags(initial);render();}));
  inputs.forEach(el=>el.addEventListener("change",render));
  lab.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>{
   const p=btn.dataset.preset,labCase=p==="laboratory"||p==="excess"||p==="recovery";
   const c={...defaults,setting:p==="household"?"household":labCase?"laboratory":"library",purpose:labCase?"investigate":"orient",projection:p==="excess"?"excess":labCase?"working":"summary",memory:labCase?"governed":"session"};
   selects.forEach(([k,el])=>el.value=String(c[k]));
   const s=p==="draft"?initial:{owner:true,route:true,external:false,review:true,retention:true,recovery:p!=="recovery",release:false};
   setFlags(s);render();
  }));
  lab.querySelector("#save-charter").addEventListener("click",()=>{
   const blob=new Blob([output.value],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
   a.href=url;a.download="educational-governance-charter.txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  render();lab.querySelector("#charter-controls").disabled=false;lab.querySelector("#save-charter").disabled=false;
 }
}
