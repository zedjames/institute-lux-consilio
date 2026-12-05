// Render scientific program landing pages directly in HTML, from the same
// versioned research catalog as the permanent publication records.
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {renderEssencePublications} from "./build-essence-publications.mjs";
import {loadDirections,renderProgramDirections} from "./build-research-directions.mjs";
import {renderChGseIndex,chGseAssets} from "./build-ch-guided-encounters.mjs";
function htmlSafe(t){return String(t??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));}
function pubPath(x){return x.localPage || "publication-"+x.id+".html";}
function usDate(s){return new Date(s+"T12:00:00Z").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"});}
function renderResearchInquiry(detail){
 return detail&&detail.heading
  ? `<section class="section section--mist" aria-label="The inquiry behind this research series"><div class="wrap statement"><div><p class="eyebrow">${htmlSafe(detail.eyebrow||"Foundational inquiry")}</p><h2>${htmlSafe(detail.heading)}</h2></div><div class="statement__body"><p><strong>${htmlSafe(detail.intro||"")}</strong></p>${(detail.paragraphs||[]).map(x=>`<p>${htmlSafe(x)}</p>`).join("")}${detail.centralQuestion?`<blockquote style="margin:26px 0;padding:0 0 0 20px;border-left:3px solid currentColor;font-size:1.15em;line-height:1.55"><strong>${htmlSafe(detail.centralQuestion)}</strong></blockquote>`:""}${detail.closing?`<p>${htmlSafe(detail.closing)}</p>`:""}</div></div></section>\n`
  : "";
}
function renderProgramContent(d,id){
 const p=d.programs.find(x=>x.id===id);if(!p)throw Error("Unknown program: "+id);
 const publicDirections=loadDirections(process.cwd(),d);
 const directionsHtml=renderProgramDirections(publicDirections,d,id);
 const detail=(d.programDetails||{})[id]||{};
 const all=(d.publications||[]).filter(x=>x.program===id);
 const pubs=(id==="rmmo"?all.filter(x=>x.seriesId==="rmmo"):all).sort((a,b)=>(a.order||0)-(b.order||0));
 const related=id==="rmmo"?all.filter(x=>x.seriesId!=="rmmo"):[];
 const seriesIds=[...new Set(pubs.map(x=>x.seriesId))], series=(d.series||[]).filter(s=>seriesIds.includes(s.id));
 const metrics=(detail.metrics||[]).map(m=>`<div><strong>${htmlSafe(m.value)}</strong><span>${htmlSafe(m.label)}</span></div>`).join("");
 const artifacts=(detail.artifacts||[]).map(a=>`<a class="artifact-row" href="${htmlSafe(a.href)}"><span class="artifact-row__kind">${htmlSafe(a.kind)}</span><strong>${htmlSafe(a.label)}</strong><span class="artifact-row__arrow">↗</span></a>`).join("");
 const questions=(detail.openQuestions||[]).map((q,i)=>`<li><span>${String(i+1).padStart(2,"0")}</span><p>${htmlSafe(q)}</p></li>`).join("");
 const narrative=(detail.narrative||[]).map(t=>`<p>${htmlSafe(t)}</p>`).join("");
 const inquiry=renderResearchInquiry(detail.inquiry);
 const exhibit=detail.exhibit&&detail.exhibit.href?`<section class="section section--mist" aria-label="Curated scientific exhibit"><div class="wrap statement"><div><p class="eyebrow">${htmlSafe(detail.exhibit.eyebrow||"Scientific exhibit")}</p><h2>${htmlSafe(detail.exhibit.heading)}</h2></div><div class="statement__body"><p>${htmlSafe(detail.exhibit.description)}</p><p><a class="arrow-link" href="${htmlSafe(detail.exhibit.href)}">${htmlSafe(detail.exhibit.label||"Explore the exhibit →")}</a></p>${detail.exhibit.inquiry?.href?`<p><a class="arrow-link" href="${htmlSafe(detail.exhibit.inquiry.href)}">${htmlSafe(detail.exhibit.inquiry.label||"Investigate a research question →")}</a></p>`:""}</div></div></section>\n`:"";
 const foundation=detail.foundation&&Array.isArray(detail.foundation.paragraphs)?`<section class="section section--mist"><div class="wrap"><article class="prose" style="max-width:880px"><p class="eyebrow">Scientific purpose</p><h2>${htmlSafe(detail.foundation.title)}</h2>${detail.foundation.paragraphs.map(x=>`<p>${htmlSafe(x)}</p>`).join("")}</article></div></section>\n`:"";
 const methods=(detail.methods||[]).map(t=>`<li>${htmlSafe(t)}</li>`).join("");
 const paperCard=(x,i)=>`<article class="paper-stage"><div class="paper-stage__num">${String(x.order||i+1).padStart(2,"0")}</div><div><p class="meta">${htmlSafe(usDate(x.date))}${x.version?" · v"+htmlSafe(String(x.version).replace(/^v/,"")):""}</p><h3><a href="${htmlSafe(pubPath(x))}">${htmlSafe(x.title)}</a></h3>${x.subtitle?`<p class="paper-stage__subtitle">${htmlSafe(x.subtitle)}</p>`:""}<p>${htmlSafe(x.summary)}</p><div class="archive-item__links"><a href="${htmlSafe(pubPath(x))}">ILC record →</a>${x.doi?`<a href="https://doi.org/${encodeURIComponent(x.doi)}" target="_blank" rel="noopener">DOI ↗</a>`:""}</div></div></article>`;
 const status=series.length?htmlSafe(series.map(s=>s.status).join(" · ")):"The public sequence is maintained as part of ILC’s scholarly archive.";
 // One-click, continuously refreshed full-series PDF collection. These are
 // published as GitHub Release assets, outside the GitHub Pages source tree.
 const seriesDownloads=pubs.length && series.length===1
  ? (()=>{const sid=series[0].id;if(!/^[a-z0-9-]+$/.test(sid))throw Error("Invalid series ID");
      const name="ilc-"+sid+"-latest.zip";
      const href="https://github.com/zedjames/institute-lux-consilio/releases/download/series-latest/"+name;
      return `<div class="series-download" style="margin:24px 0 28px;padding:20px 24px;border:1px solid var(--line,rgba(18,49,65,.18));border-radius:12px"><a class="action action--light" href="${htmlSafe(href)}" aria-label="Download all ${pubs.length} published papers in the ${htmlSafe(series[0].label)} series as a single ZIP archive">Download complete series (ZIP) ↓</a><p style="margin:12px 0 0;font-size:14px;line-height:1.5">All ${pubs.length} published papers · latest verified editions · individual DOI and checksum manifest included.</p></div>`;
     })()
  : "";

 return `
<section class="program-hero"><div class="wrap"><p class="eyebrow">${htmlSafe(p.domain)} · ${htmlSafe(p.status)}</p><h1>${htmlSafe(p.title)}</h1><p class="lede">${htmlSafe(p.desc)}</p>${detail.question?`<div class="program-question"><span>Guiding question</span><p>${htmlSafe(detail.question)}</p></div>`:""}${id==="kinetic"?`<figure class="program-research-visual"><img src="assets/img/kinetic-selection-comparison-f07eec98.png" alt="Calculated nested weighted comparison enclosures contracting toward zero deviation and the stationary state, indexed by comparison steps rather than physical time." width="2400" height="1350" decoding="async"><figcaption>Global selection of collective kinetic organization: the weighted complete-orbit comparison contracts the admissible normalized deviation enclosures to a singleton. The geometry is calculated from the rational comparison bound 24939/25000 and the original source weights. <a href="publication-kobf5.html">Paper V</a> · <a href="research/visual-provenance/kinetic.json">Formal provenance and verification status</a> · <a href="research-kinetic-global-selection.html">Explore the mathematical instruments</a>.</figcaption></figure>`:""}${id==="celestial"?`<figure class="program-research-visual"><img src="assets/img/ch-observed-quadratic-2d94ea58.png" alt="Calculated quadratic normal-form projection and exact 64-site sampling lattice, with osculating dimensions 320, 326, 347 and 347." width="2400" height="1350" decoding="async"><figcaption>Nonlinear gravitational metric response: the calculated two-control quadratic normal form and exact 64-site observation lattice of <a href="publication-gps9.html">Paper IX</a>. The common-profile radiative observation range extends from dimension 320 through 326 → 347 → 347, with exact closure at second order. <a href="research/visual-provenance/celestial.json">Formal provenance and rendering</a> · <a href="limits-of-representation.html">Representational adequacy and its limits</a>.</figcaption></figure>`:""}${id==="qg"?`<figure class="program-research-visual"><img src="assets/img/qg-marginal-boundary-ea025700.png" alt="Calculated equatorial material worldtube and mass-radius comparison meeting at the marginal clock, alongside the positive normalized geometric shortening coefficient over initial compactness." width="2400" height="1350" decoding="async"><figcaption>Physical continuation and geometric boundary response: the phase-zero Einstein–scalar material radius and transported mass meet at the first marginal clock, with a regular positive boundary clock. The normalized geometric shortening coefficient is positive throughout the declared positive-mass, initially untrapped clock-zero anchor class. <a href="publication-sqg11.html">Paper XI — Geometric Boundary Response and Physical Continuation</a> · <a href="research/visual-provenance/qg.json">Formal provenance and rendering</a>.</figcaption></figure>`:""}</div></section>
${foundation}${inquiry}${id==="celestial"?`<section class="section section--mist" id="scattering-emergence" aria-label="Developing CH scattering research"><div class="wrap statement"><div><p class="eyebrow">CH · Developing scientific research · December 5, 2026</p><h2>From gravitational interaction to celestial information.</h2></div><div class="statement__body"><p>Three complementary inquiries organize the developing program: dynamical organization, informational determination and geometric reconstruction. Celestial representation, faithful interacting-system correspondence and physical reconstruction sufficiency require distinct mathematical relationships.</p><p>The chosen uncut original-source extension now has full-Fock wave isometries and free-time covariance. The original restricted comparison has a uniquely determined weak energy response and an exact optical identity. Local source continuation requires nonlinear normal metric information beyond the inherited radiative range. Their correspondence, physical extension selection, complete BRST evolution, asymptotic completeness and continuum celestial transport remain active.</p><p><a class="action action--light" style="background:#e5f1f7;color:#17364b" href="from-gravitational-interaction-to-celestial-information.html">Explore the scientific perspective →</a></p><p><a class="arrow-link" href="research-ch-scattering-observatory.html">Enter the Gravitational Scattering Observatory →</a></p><p><a class="arrow-link" href="when-gravitational-interaction-becomes-scattering.html">Read the scattering research sequence →</a> · <a href="limits-of-representation.html">The Limits of Representation in Physical Science</a></p></div></div></section>
${renderChGseIndex()}
`:""}${id==="formal"?`<section class="section section--mist" aria-label="Kinetic numerical and comparison exhibit"><div class="wrap statement"><div><p class="eyebrow">Mathematical certification in practice</p><h2>Experience the original selection problem.</h2></div><div class="statement__body"><p>The Kinetic exhibit connects physical evolution, complete histories and the strict weighted comparison to the computational proof obligations required for global selection. The numerical experiments and illustrative models remain distinct from rigorous source certification.</p><p><a class="arrow-link" href="research-kinetic-global-selection.html#comparison">Explore the mathematical instruments →</a></p></div></div></section>
`:""}${id==="kinetic"?`<section class="section section--mist" id="global-selection-exhibit" aria-label="Interactive global selection exhibit"><div class="wrap statement"><div><p class="eyebrow">Explore the physics · Six interactive instruments</p><h2>How does physical organization become inevitable?</h2></div><div class="statement__body"><p>From the diversity of kinetic preparations to a single maintained organization, the singleton-attractor target classifies the complete long-time dynamics of the original physical system. Its stationary law may sustain continuous material circulation, chemical regeneration and energy exchange. Explore the distinction through six animated scientific investigations.</p><p><strong>Movement → interaction → collective evolution → maintained organization → global selection → regenerative persistence.</strong> Papers I–IV establish the foundations at their respective scopes; Paper V's replacement selection argument retains its outstanding numerical premises, and regenerative persistence is a continuing investigation.</p><p><a class="action action--light" style="background:#e5f1f7;color:#17364b" href="research-kinetic-global-selection.html">Enter the interactive scientific exhibit →</a></p></div></div></section>
`:""}${exhibit}${id==="celestial"?`<section class="section section--mist" aria-label="Curated celestial research exhibit"><div class="wrap statement"><div><p class="eyebrow">Mathematical inheritance</p><h2>Nine Papers. One Continuing Scientific Inquiry.</h2></div><div class="statement__body"><p>Follow the established constructions and obstructions across the nine-paper series, examine the two physical observation spaces of Paper IX, and explore source-scoped questions for continuing research.</p><p><a class="arrow-link" href="support/concordia/research/">Explore the scientific exhibit →</a></p></div></div></section>\n`:""}<section class="section"><div class="wrap program-layout"><article class="program-main"><p class="eyebrow">Program</p><h2>Research trajectory</h2><div class="program-narrative">${narrative||"<p>Public research program details are being consolidated.</p>"}</div></article><aside class="program-aside"><p class="eyebrow">Methods</p><ul class="method-list">${methods}</ul></aside></div></section>
${metrics?`<section class="section section--tight section--alt"><div class="wrap"><div class="program-metrics">${metrics}</div></div></section>`:""}
<section class="section section--alt"><div class="wrap"><div class="sec-head"><div><p class="eyebrow">Paper sequence</p><h2>Published stages of the program.</h2></div><p>${status}</p></div>${seriesDownloads}<div class="paper-sequence">${pubs.length?pubs.map(paperCard).join(""):'<p class="muted">No public papers are attached to this program yet.</p>'}</div></div></section>
${related.length?`<section class="section section--tight"><div class="wrap"><div class="sec-head"><div><p class="eyebrow">Related scientific work</p><h2>Adjacent research</h2></div></div><div class="paper-sequence">${related.map((x,i)=>paperCard(x,i)).join("")}</div></div></section>`:""}
<section class="section"><div class="wrap program-layout"><article class="program-main"><p class="eyebrow">Current frontier</p><h2>What the public record hands forward.</h2><p class="frontier-copy">${htmlSafe(detail.frontier||"The program remains active and will be updated as additional public results are released.")}</p></article><aside class="program-aside"><p class="eyebrow">Open questions</p><ol class="open-question-list">${questions}</ol></aside></div></section>
${directionsHtml}${artifacts?`<section class="section section--deep"><div class="wrap"><div class="sec-head"><div><p class="eyebrow" style="color:#c8ae83">Artifacts</p><h2>Research objects and verification surfaces.</h2></div><p style="color:#c7cfca">Papers and reproducible research records make the program inspectable.</p></div><div class="artifact-list">${artifacts}</div></div></section>`:""}
<section class="section section--tight"><div class="wrap"><a class="link-arrow" href="research.html">← Return to all research programs</a></div></section>
`;
}
const PROGRAM_IDS=["formal","celestial","ns","rmmo","qg","kinetic"];
function rewriteProgramPage(html, d, programId){
 const start='<main id="main">',end='</main>',a=html.indexOf(start),b=html.indexOf(end,a+start.length);
 if(a<0||b<a||html.indexOf(start,a+start.length)!==-1)throw Error("Unexpected research page main");
 const inner=renderProgramContent(d,programId);
 let out=html.slice(0,a)+start+'\n<!-- ILC_PROGRAM_START -->'+inner+'<!-- ILC_PROGRAM_END -->\n'+html.slice(b);
 const matcher=/<script src="assets\/data\/research\.js(?:\?[^"]*)?"><\/script>/g;
 if((out.match(matcher)||[]).length!==1)throw Error("Program page missing original catalog script");
 out=out.replace(matcher,"");
 return out;
}
export {PROGRAM_IDS, renderProgramContent, renderResearchInquiry};
export function updateFiles(root=process.cwd()){
 const raw=fs.readFileSync(path.join(root,"assets/data/research.js"),"utf8").trim();
 if(!raw.startsWith("window.ILC_DATA="))throw Error("Unknown catalog format");
 const data=JSON.parse(raw.slice("window.ILC_DATA=".length).replace(/;\s*$/,""));
 for(const id of PROGRAM_IDS){
  const program=data.programs.find(x=>x.id===id);
  if(!program||!program.href)throw Error("Unknown program "+id);
  const file=path.join(root,program.href), html=fs.readFileSync(file,"utf8");
  // Future updates replace only the main section; script removal is idempotent.
  const start='<main id="main">',end='</main>',a=html.indexOf(start),b=html.indexOf(end,a+start.length);
  if(a<0||b<a)throw Error("Malformed static program page "+program.href);
  const markerStart="<!-- ILC_PROGRAM_START -->",markerEnd="<!-- ILC_PROGRAM_END -->";
  let output=html.slice(0,a)+start+"\n"+markerStart+renderProgramContent(data,id)+markerEnd+"\n"+html.slice(b);
  output=output.replace(/<script src="assets\/data\/research\.js(?:\?[^"]*)?"><\/script>/g,"");
  if(output.includes('id="program-detail"'))throw Error("Client-side program route remains");
  if(id==="celestial")output=chGseAssets(output);
  fs.writeFileSync(file,output);
 }
 const healthFile=path.join(root,"research-health-formally-defined.html");
 const healthHtml=fs.readFileSync(healthFile,"utf8");
 const healthStart="<!-- ILC_HEALTH_INQUIRY_START -->",healthEnd="<!-- ILC_HEALTH_INQUIRY_END -->";
 const i=healthHtml.indexOf(healthStart),j=healthHtml.indexOf(healthEnd,i+healthStart.length);
 if(i<0||j<i)throw Error("Health page inquiry markers missing");
 const rendered=renderResearchInquiry(data.programDetails.health.inquiry);
 let healthOut=healthHtml.slice(0,i+healthStart.length)+"\n"+rendered+healthHtml.slice(j);
 const visible=loadDirections(root,data);
 function replaceDirectionBlock(html,marker,content,before){
  const a="<!-- "+marker+"_START -->",b="<!-- "+marker+"_END -->";
  if(html.includes(a)&&html.includes(b)){
   const i=html.indexOf(a)+a.length,j=html.indexOf(b,i);
   return html.slice(0,i)+"\n"+content+"\n"+html.slice(j);
  }
  const at=html.indexOf(before);
  if(at<0)throw Error("Missing insertion point for "+marker);
  return html.slice(0,at)+a+"\n"+content+"\n"+b+"\n"+html.slice(at);
 }
 healthOut=replaceDirectionBlock(healthOut,"ILC_HEALTH_DIRECTIONS",
  renderProgramDirections(visible,data,"health"),"</main>");
 // Health uses a curated static page. Never allow the generic client renderer
 // to replace its authored research sequence, artwork or download controls.
 healthOut=healthOut.replace('id="program-detail"','id="health-program-content"')
  .replace('<body data-program-id="health">','<body>')
  .replace(/<script src="assets\/data\/research\.js(?:\?[^"]*)?"><\/script>/g,"");
 if(healthOut.includes('id="program-detail"'))throw Error("Client-side Health program route remains");
 fs.writeFileSync(healthFile,healthOut);
 const epcPath="research-essence-physical-constitution.html";
 const epcFile=path.join(root,epcPath);
 const epcHtml=fs.readFileSync(epcFile,"utf8");
 let epcOutput=replaceDirectionBlock(epcHtml,"ILC_EPC_DIRECTIONS",
  renderProgramDirections(visible,data,epcPath),
  '<section class="epc-section epc-section--mist"><div class="wrap"><p class="epc-eyebrow">Continue exploring</p>');
 const essence=JSON.parse(fs.readFileSync(path.join(root,"research/essence-physical-constitution.json"),"utf8"));
 epcOutput=replaceDirectionBlock(epcOutput,"ILC_EPC_PUBLICATIONS",renderEssencePublications(essence,data),'<section class="epc-section" id="foundational-proposition">');
 fs.writeFileSync(epcFile,epcOutput);
 console.log("Updated "+PROGRAM_IDS.length+" static scientific program pages.");
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))updateFiles();
