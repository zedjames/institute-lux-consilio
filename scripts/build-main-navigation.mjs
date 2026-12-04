// Central static header navigation: browser JavaScript is not required.
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {ensureCloudflareAnalytics} from "./cloudflare-analytics.mjs";
export const MAIN_NAV = Object.freeze([
 {id:"research",label:"Research",href:"research.html"},
 {id:"publications",label:"Publications",href:"publications.html"},
 {id:"concordia",label:"Concordia",href:"concordia/"},
 {id:"methods",label:"Methods",href:"methods.html"},
 {id:"about",label:"About",href:"institute.html"},
 {id:"collaborate",label:"Collaborate",href:"collaborate.html"},
 {id:"support",label:"Support",href:"support/"}
]);
export function activeForPage(p) {
 p=String(p).replaceAll("\\","/");
 if(p.startsWith("support/"))return "support";
 if(p.startsWith("concordia/"))return "concordia";
 if(p==="publications.html"||p==="publication.html"||/^publication-[a-z0-9-]+\.html$/.test(p))return "publications";
 if(p.startsWith("exhibits/")||p==="research.html"||p==="program.html"||p.startsWith("research/")||/^research-[a-z0-9-]+\.html$/.test(p))return "research";
 if(p==="methods.html")return "methods";
 if(p==="institute.html"||p==="symplocology.html"||p==="governance.html"||p==="ai-scientific-continuity.html")return "about";
 if(p==="collaborate.html"||p==="contact.html")return "collaborate";
 return null;
}
export function renderMainNav(active=null){
 return '<nav class="nav__links site-nav" aria-label="Main navigation">'+
  MAIN_NAV.map(x=>'<a href="'+x.href+'"'+(active===x.id?' aria-current="page"':'')+'>'+x.label+'</a>').join("")+'</nav>';
}
export function rewriteMainNav(html,p){
 const re=/<nav class="nav__links site-nav" aria-label="Main navigation">[\s\S]*?<\/nav>/g;
 if([...html.matchAll(re)].length!==1)throw Error("Expected one main navigation: "+p);
 return html.replace(re,renderMainNav(activeForPage(p)));
}
export function rewriteSupportFooter(html){
 const marker="<h3>Get involved</h3>";
 if(html.includes('<a href="support/">Support ILC</a>'))return html;
 if(html.includes(marker))return html.replace(marker,marker+'<a href="support/">Support ILC</a>');
 const email='<a href="mailto:contact@instituteluxconsilio.org">Email ILC</a>';
 return html.replace(email,'<a href="support/">Support ILC</a>'+email);
}
export function updateFiles(root=process.cwd()){
 const pages=fs.readdirSync(root).filter(p=>p.endsWith(".html")&&!p.startsWith("preview-"))
  .concat(["concordia/index.html","concordia/inventory/index.html","concordia/runtime/index.html","research/atlas/index.html","research/quantum-gravity-formal-lineage/index.html","exhibits/projection-and-governance/index.html","exhibits/projection-and-governance/lesson-01/index.html","exhibits/projection-and-governance/lesson-02/index.html","exhibits/projection-and-governance/lesson-03/index.html","exhibits/projection-and-governance/lesson-04/index.html","exhibits/projection-and-governance/lesson-05/index.html","exhibits/projection-and-governance/lesson-06/index.html","exhibits/projection-and-governance/lesson-07/index.html","exhibits/projection-and-governance/lesson-08/index.html","exhibits/projection-and-governance/lesson-09/index.html","exhibits/projection-and-governance/lesson-10/index.html","exhibits/projection-and-governance/lesson-11/index.html","exhibits/projection-and-governance/lesson-12/index.html","exhibits/projection-and-governance/lesson-13/index.html","exhibits/projection-and-governance/lesson-14/index.html","exhibits/projection-and-governance/lesson-15/index.html","exhibits/projection-and-governance/lesson-16/index.html","exhibits/projection-and-governance/lesson-17/index.html","exhibits/projection-and-governance/lesson-18/index.html","exhibits/projection-and-governance/lesson-19/index.html","exhibits/projection-and-governance/lesson-20/index.html","support/index.html","support/concordia/index.html","support/concordia/research/index.html","support/concordia/brief/index.html","support/patrons/index.html","support/partnerships/index.html","support/fellowships/index.html","support/stewardship/index.html","support/stewardship/2026-baseline/index.html"]);
 for(const p of pages){const filepath=path.join(root,p),old=fs.readFileSync(filepath,"utf8"),next=ensureCloudflareAnalytics(rewriteSupportFooter(rewriteMainNav(old,p)),p);
  if(old!==next)fs.writeFileSync(filepath,next);}
 console.log("Refreshed the canonical static main navigation on "+pages.length+" pages.");
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))updateFiles();
