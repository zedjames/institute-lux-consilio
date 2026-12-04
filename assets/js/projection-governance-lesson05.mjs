// Lesson 5: exact finite occupancy projections, no network, storage or live data.
export const OBJECTS={"A":[[0,0,0],[1,0,0],[0,1,0],[0,1,1]],"B":[[0,0,0],[1,0,0],[0,1,0],[1,0,1]]};
export const VIEWS={"top":{"axes":["x","y"],"dropped":"z","label":"Top · x–y"},"front":{"axes":["x","z"],"dropped":"y","label":"Front · x–z"},"side":{"axes":["y","z"],"dropped":"x","label":"Side · y–z"}};
export function projectVoxels(cells,view){
 const indices={top:[0,1],front:[0,2],side:[1,2]};
 if(!Object.prototype.hasOwnProperty.call(indices,view)||!Array.isArray(cells)||cells.some(c=>!Array.isArray(c)||c.length!==3||c.some(v=>v!==0&&v!==1))||new Set(cells.map(c=>c.join(","))).size!==cells.length)throw new RangeError("Expected distinct binary voxel coordinates and a registered view.");
 const [u,v]=indices[view];return Array.from({length:2},(_,row)=>Array.from({length:2},(_,col)=>cells.some(c=>c[u]===col&&c[v]===1-row)));
}
export function compareObjects(view){return JSON.stringify(projectVoxels(OBJECTS.A,view))===JSON.stringify(projectVoxels(OBJECTS.B,view));}
if(typeof document!=="undefined"){
 const lab=document.getElementById("projection-lab");
 if(lab){
  const object=lab.querySelector("#object-select"),view=lab.querySelector("#view-select"),reveal=lab.querySelector("#reveal-source");
  function paint(container,rows,axes,name){
   const table=container.querySelector("table");table.setAttribute("aria-label",name);
   table.querySelector("thead th").textContent=axes[1]+" / "+axes[0];
   rows.forEach((row,i)=>row.forEach((on,j)=>{
    const cell=table.querySelector('[data-cell="'+i+'-'+j+'"]');
    cell.dataset.filled=String(on);cell.firstElementChild.textContent=on?"●":"○";cell.lastElementChild.textContent=on?"Occupied":"Empty";
   }));
  }
  function layer(cells,z){return Array.from({length:2},(_,r)=>Array.from({length:2},(_,c)=>cells.some(v=>v[0]===c&&v[1]===1-r&&v[2]===z)));}
  function render(){
   const cells=OBJECTS[object.value],v=VIEWS[view.value],p=projectVoxels(cells,view.value);
   lab.querySelector("#source-panel").hidden=!reveal.checked;
   lab.querySelector(".pgl5-arrow").hidden=!reveal.checked;
   lab.querySelector(".pgl5-panels").dataset.revealed=String(reveal.checked);
   lab.querySelector("#source-name").textContent="Object "+object.value;
   lab.querySelector("#source-count").textContent=String(cells.length);
   paint(lab.querySelector("#layer-upper"),layer(cells,1),["x","y"],"Upper source layer");
   paint(lab.querySelector("#layer-lower"),layer(cells,0),["x","y"],"Lower source layer");
   lab.querySelector("#view-name").textContent=v.label;
   paint(lab.querySelector("#view-grid"),p,v.axes,v.label+" projection");
   lab.querySelector("#view-description").textContent="Retains "+v.axes.join(" and ")+"; records occupancy along "+v.dropped+" without retaining depth or multiplicity.";
   lab.querySelector("#view-count").textContent=String(p.flat().filter(Boolean).length);
   const same=compareObjects(view.value);
   lab.querySelector("#projection-result").dataset.same=String(same);
   lab.querySelector("#comparison-state").textContent="Objects A and B have "+(same?"the same":"different")+" "+view.value+" projection"+(same?".":"s.");
   lab.querySelector("#comparison-reason").textContent=same?"This view leaves their different upper-layer positions indistinguishable. The original objects remain distinct.":"This view distinguishes the two underlying objects through the different positions of their upper cubes.";
  }
  [object,view,reveal].forEach(el=>el.addEventListener("change",render));
  render();lab.querySelector("#projection-controls").disabled=false;
 }
}
