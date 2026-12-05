import fs from "node:fs";
import assert from "node:assert/strict";
import {chEncounters,chPrompt,renderCHEncounter,renderCHPublicationEncounter,chEncounterAssets} from "./ch-scientific-encounters.mjs";
const check=process.argv.includes("--check"),root="research/guided-encounters/ch/";
const read=p=>fs.readFileSync(p,"utf8");
const catalog=JSON.parse(read("assets/data/research.js").trim().replace(/^window\.ILC_DATA=/,"").replace(/;\s*$/,""));
const records=chEncounters();
assert.equal(records.length,6);
assert.equal(new Set(records.map(r=>r.id)).size,6);
function write(file,value){if(check)assert.equal(read(file),value,file+" must be regenerated");else fs.writeFileSync(file,value);}
function local(url){if(/^https:\/\/doi.org\//.test(url))return;const [path,fragment]=url.split("#");assert.ok(fs.existsSync(path),"Missing encounter source "+url);if(fragment)assert.ok(read(path).includes('id="'+fragment+'"'),"Missing source anchor "+url);}
for(const r of records){for(const src of r.sources)local(src);write(root+r.slug+".txt",chPrompt(r.id));}
for(const paper of catalog.publications.filter(p=>p.program==="celestial")){write(root+paper.id+".txt",chPrompt("GSE-CH-01",paper));if(check)assert.ok(read("publication-"+paper.id+".html").includes(renderCHPublicationEncounter(paper)));}
if(check){const main=read("from-gravitational-interaction-to-celestial-information.html");for(const r of records)assert.ok(main.includes(renderCHEncounter(r.id)),"Missing canonical encounter "+r.id);for(const [page,ids] of [["research-gaussian-celestial.html",["GSE-CH-01"]],["what-must-a-celestial-dictionary-preserve.html",["GSE-CH-06"]],["when-gravitational-interaction-becomes-scattering.html",["GSE-CH-02","GSE-CH-05"]],["research-ch-scattering-observatory.html",["GSE-CH-02"]]]){const html=read(page);assert.ok(html.includes(chEncounterAssets));for(const id of ids)assert.ok(html.includes(renderCHEncounter(id)),page+" "+id);}}
console.log("CH: six guided encounters and paper-specific prompts "+(check?"verified":"generated"));
