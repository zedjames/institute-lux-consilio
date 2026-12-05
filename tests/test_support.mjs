import crypto from "node:crypto";
import fs from "node:fs";
import assert from "node:assert/strict";
const read=p=>fs.readFileSync(p,"utf8");
const shared=JSON.parse(read("support/content.json")),community=JSON.parse(read("support/community.json")),demo=JSON.parse(read("support/scientific-demonstration.json"));
const routes=["support/","support/concordia/","support/concordia/research/","support/concordia/brief/",...shared.participationRoutes.map(x=>x.path),...shared.reportRoutes.map(x=>x.path)];
assert.equal(new Set(routes).size,routes.length);
const sourceMap=new Map(routes.map(route=>[route+"index.html",read(route+"index.html")]));
for(const route of routes){
 const p=route+"index.html",s=sourceMap.get(p);
 assert.ok(s.includes('<base href="/">'),p+": missing root base");
 assert.ok(s.includes('<link rel="canonical" href="https://instituteluxconsilio.org/'+route+'">'),p+": missing canonical");
 assert.equal((s.match(/<h1>/g)||[]).length,1,p+": h1");
 const ids=[...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,p+": duplicate ids");
 for(const dest of routes.filter(r=>!shared.reportRoutes.some(x=>x.path===r)))assert.ok(s.includes('href="'+dest+'"'),p+": missing section route "+dest);
 for(const m of s.matchAll(/(?:href|src)="([^"]+)"/g)){
  const l=m[1];if(/^https?:|^mailto:|^data:/.test(l))continue;
  let [q,a]=l.split("#");q=q.split("?")[0].replace(/^\//,"");q=q?(q.endsWith("/")?q+"index.html":q):p;
  assert.ok(fs.existsSync(q),p+": unresolved path "+l);
  if(a&&q.endsWith(".html"))assert.ok(read(q).includes('id="'+a+'"'),p+": unresolved anchor "+l);
 }
 assert.ok(read("sitemap.xml").includes("<loc>https://instituteluxconsilio.org/"+route+"</loc>"),p+": sitemap route missing");
}
assert.equal(demo.exhibit.records.length,9);
assert.equal(community.fellowship.status,"In development · Applications are not open");
assert.equal(community.fellowship.title,"ILC Fellowship in Symplocology");
assert.equal(community.fellowship.phases.length,7);
assert.equal(community.fellowship.capacities.length,4);
assert.equal(community.fellowship.evaluation.length,6);
assert.equal(shared.participationRoutes.find(x=>x.path==="support/fellowships/").title,community.fellowship.title);
assert.ok(sourceMap.get("support/fellowships/index.html").includes("not applications, selections or beta invitations"));
assert.ok(sourceMap.get("support/stewardship/index.html").includes("not numerical targets or achieved outcomes"));
for(const r of community.reports){
 assert.ok(r.sourceRevision&&r.period&&r.unreported.length);
 const s=sourceMap.get(r.route+"index.html");assert.ok(s.includes(r.sourceRevision)&&s.includes(r.inventory.commit)&&s.includes("No zero values or achieved outcomes are inferred."));
}
console.log("Support section verified:",routes.length,"public routes, static navigation, internal links and source-qualified program states.");


// The baseline is a frozen reporting edition, not an automatically live counter.
const baseline=community.reports.find(r=>r.id==="2026-development-baseline");
const baselinePage=sourceMap.get(baseline.route+"index.html");
const inventory=JSON.parse(read("concordia/inventory/snapshots.json"));
assert.deepEqual(baseline.inventory,inventory.snapshots.find(s=>s.commit===baseline.inventory.commit),"Baseline census must reproduce a documented inventory snapshot");
assert.ok(baseline.revisionHistory.length>0,"Preserve prior baseline edition");
for(const old of baseline.revisionHistory){
 assert.ok(old.sourceRevision&&old.editionRevision&&old.catalog&&old.inventory);
 assert.ok(baselinePage.includes(old.editionRevision)&&baselinePage.includes(old.period));
}
for(const [label,key] of [["Research publication records","researchRecords"],["Registered public research directions","directions"],["Schwarzschild Quantum Gravity papers","qgPapers"],["Foundational Symplocology principles","foundationalPrinciples"],["Qualified principle–research relationships","principleRelationships"],["External scientific interfaces","externalInterfaces"]]){
 assert.ok(Number.isInteger(baseline.catalog[key])&&baseline.catalog[key]>=0);
 assert.ok(baselinePage.includes('<th scope="row">'+label+'</th><td>'+baseline.catalog[key]+'</td>'));
}
assert.ok(baselinePage.includes("not counts of independently checked or scientifically established theorems"));
if(baseline.inventory.fullLeanBuildPassed)assert.ok(baselinePage.includes("institution-reported successful full Lean build")&&baselinePage.includes("independent build log was not supplied"));
assert.ok(baselinePage.includes("not established collaborations")&&baselinePage.includes("not a count of universal laws"));
assert.ok(sourceMap.get("support/stewardship/index.html").includes(baseline.period));

// Preserve the exact formerly public evidence without requiring public Git access.
for(const revision of new Set([baseline.sourceRevision,...baseline.revisionHistory.flatMap(x=>[x.sourceRevision,x.editionRevision])])){
 const manifest=JSON.parse(read("support/stewardship/evidence/"+revision+"/index.json"));
 assert.equal(manifest.sourceRevision,revision);
 assert.equal(manifest.schema,"ilc-public-stewardship-evidence/v1");
 assert.ok(manifest.files.length);
 for(const f of manifest.files){
  assert.ok(f.archivePath.startsWith("support/stewardship/evidence/"+revision+"/"));
  const bytes=fs.readFileSync(f.archivePath);
  const gitBlob=crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
  assert.equal(gitBlob,f.gitBlobSha,"Archived evidence bytes differ: "+f.sourcePath);
 }
}
assert.ok(!baselinePage.includes("https://github.com/zedjames/institute-lux-consilio/"),"Baseline must use public evidence links");
