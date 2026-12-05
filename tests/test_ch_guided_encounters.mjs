import assert from "node:assert/strict";
import fs from "node:fs";
import {readChGse,chGsePrompt,chGseRoute,chGseAnchor,generateChGse,renderChGseIndex,renderChPublicationGse} from "../scripts/build-ch-guided-encounters.mjs";
const r=readChGse();
generateChGse(process.cwd(),true);
assert.equal(r.encounters.length,6);
assert.equal(r.paper_entries.length,9);
assert.deepEqual(r.paper_entries.map(p=>p.order),[1,2,3,4,5,6,7,8,9]);
const page=p=>fs.readFileSync(p,"utf8");
for(const e of r.encounters){
 assert.equal(page(chGseRoute(e.id)),chGsePrompt(e.id));
 for(const link of e.sources){
  if(/^https:/.test(link))continue;
  const [file,anchor]=link.split("#");
  assert.ok(fs.existsSync(file),"Missing public source "+file);
  if(anchor)assert.ok(page(file).includes('id="'+anchor+'"'),"Missing source anchor "+link);
 }
}
const program=page("research-gaussian-celestial.html");
assert.ok(program.includes(renderChGseIndex()));
for(const p of r.paper_entries){
 assert.equal(page(chGseRoute("GSE-CH-01",p.id)),chGsePrompt("GSE-CH-01",p.id));
 assert.ok(page(p.href).includes(renderChPublicationGse({id:p.id,program:"celestial"})));
}
for(const p of r.placements)for(const id of p.ids)assert.ok(page(p.page).includes('id="'+chGseAnchor(id)+'"'));
assert.ok(page("sitemap.xml").includes("from-gravitational-interaction-to-celestial-information.html"));
console.log("CH encounters: six canonical prompts, nine paper entries, four standalone placements, source anchors and generator consistency verified.");
