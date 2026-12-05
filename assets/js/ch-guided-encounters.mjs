// Local enhancement only. The shared copy control reads the current textarea.
// Download the exact selected prompt; no provider or network call is made.
for(const panel of document.querySelectorAll(".gce-panel")) {
 const data=panel.querySelector("[data-gse-prompts]"),entry=panel.querySelector("[data-gse-entry]"),orientation=panel.querySelector("[data-gse-orientation]"),area=panel.querySelector("textarea"),link=panel.querySelector("[data-gse-download]");
 if(!data||!entry||!orientation||!area||!link)continue;
 const prompts=JSON.parse(data.textContent);let objectUrl=null;
 function update(){
  area.value=prompts[entry.value]+(orientation.value?"\nMy chosen orientation: "+orientation.value+".\n":"");
  if(objectUrl)URL.revokeObjectURL(objectUrl);
  objectUrl=URL.createObjectURL(new Blob([area.value],{type:"text/plain;charset=utf-8"}));
  link.href=objectUrl;link.download=(entry.value||"gse-ch-01")+".txt";
 }
 entry.addEventListener("change",update);orientation.addEventListener("change",update);
 panel.querySelector(".gse-choices").hidden=false;update();
}
