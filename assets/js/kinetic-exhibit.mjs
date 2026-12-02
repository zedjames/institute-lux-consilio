import {TAU,REF,REF_CHI,PREPARATIONS,createEnsemble,observe,advance,radial,ringEvolution,rateIntegrals,G,WEIGHTS,rowSums,multiply,comparison,countProcess,advanceCount,bandProbability,rng} from './kinetic-models.mjs';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const palette=['#77d9c8','#eac284','#7eb8ea','#dca6ce'],paper='#ecf5f4',muted='#9bb5c2',line='#314e60',bg='#0a2335';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),fmt=(x,n=3)=>Number(x).toFixed(n);
function canvas(c,h=280){const w=Math.max(160,c.clientWidth||400),d=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.fillStyle=bg;g.fillRect(0,0,w,h);return {g,w,h}}
function label(g,s,x,y,color=muted,size=11,align='left'){g.fillStyle=color;g.font=size+'px system-ui,sans-serif';g.textAlign=align;g.fillText(s,x,y);g.textAlign='left'}
function seg(g,x,y,u,v,color=line,width=1){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=color;g.lineWidth=width;g.stroke()}
function dot(g,x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function plot(g,points,color,width=1.8){if(!points.length)return;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.stroke()}
function axes(g,x,y,w,h,ys,lo,hi,xMax,xLabel='time',decimals=1){for(let k=0;k<=4;k++){const yy=y+k*h/4;seg(g,x,yy,x+w,yy,line);label(g,fmt(hi-(hi-lo)*k/4,decimals),x-7,yy+4,muted,10,'right')}for(let k=0;k<=4;k++){const xx=x+k*w/4;seg(g,xx,y,xx,y+h,line);label(g,fmt(xMax*k/4,0),xx,y+h+15,muted,10,'center')}label(g,ys,x,y-9,paper,11);label(g,xLabel,x+w,y+h+29,muted,10,'right')}
function arrow(g,x,y,u,v,color){seg(g,x,y,u,v,color,1.7);const a=Math.atan2(v-y,u-x);g.beginPath();g.moveTo(u,v);g.lineTo(u-7*Math.cos(a-.45),v-7*Math.sin(a-.45));g.lineTo(u-7*Math.cos(a+.45),v-7*Math.sin(a+.45));g.closePath();g.fillStyle=color;g.fill()}
const instruments=[];
function register(id,tick,draw,reset,opts={}){
 const root=$('#'+id);let running=false,visible=false;
 const btn=$('[data-play]',root),rst=$('[data-reset]',root);
 const setRun=v=>{running=v;btn.textContent=v?'Pause':'Play';btn.setAttribute('aria-pressed',String(v))};
 btn.addEventListener('click',()=>setRun(!running));rst?.addEventListener('click',()=>{reset();draw();setRun(false)});
 const instrument={root,draw,step(dt){if(visible&&running){try{if(tick(dt)===false)setRun(false);draw()}catch(e){setRun(false);const out=$('[data-status]',root);if(out)out.textContent='Run stopped: '+e.message;else console.error(e)}}},setRun};
 instruments.push(instrument);if('IntersectionObserver'in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;}, {threshold:0}).observe(root);else visible=true;
 if(opts.auto&&!reduced)setRun(true);
 draw();return instrument;
}
let last=0;
function frame(now){const dt=last?Math.min(.05,(now-last)/1000):0;last=now;for(const i of instruments)i.step(dt);requestAnimationFrame(frame)}
window.addEventListener('resize',()=>instruments.forEach(x=>x.draw()));
document.addEventListener('visibilitychange',()=>{last=0});
$('#pause-all').addEventListener('click',()=>instruments.forEach(i=>i.setRun(false)));

// I — actual manuscript equations, finite ensemble approximation. A common
// time, fixed physical laws, independent seeded preparations, recorded replay.
{
 const root=$('#many-beginnings'),speed=$('[data-speed]',root),nSelect=$('[data-n]',root),metric=$('[data-metric]',root),scrub=$('[data-scrub]',root);
 const canvases=$$('canvas[data-phase]',root),chart=$('canvas[data-traces]',root);
 let ensembles,history,acc=0,replay=null,variant=0,latest,selected=0,generated=0;
 const stop=20,dt=.005,interval=20;
 function snap(e){const o=observe(e),pts=[];const stride=Math.max(1,Math.ceil(e.z.length/270));for(let n=0;n<e.z.length;n+=stride)pts.push([e.q[n],e.p[n],e.z[n]]);return {...o,pts}}
 function reset(){ensembles=PREPARATIONS.map((_,i)=>createEnsemble(i,+nSelect.value,1729,variant));history=[ensembles.map(snap)];latest=history[0];generated=0;acc=0;replay=null;selected=0;scrub.max=0;scrub.value=0;$('[data-status]',root).textContent='Ready · seeded numerical preparations on the same nominal inventory leaf.'}
 function tick(elapsed){
  if(replay!==null){replay=Math.min(history.length-1,replay+elapsed*10*+speed.value);selected=Math.floor(replay);scrub.value=selected;latest=history[selected];if(selected>=history.length-1)replay=null;return true}
  if(ensembles[0].time>=stop-1e-8)return false;
  acc+=elapsed*+speed.value;
  // bounded work per frame; never catch up hidden-tab time
  let steps=Math.min(18,Math.floor(acc/dt));acc-=steps*dt;acc=Math.min(acc,.1);
  while(steps--&&ensembles[0].time<stop-1e-8){
   for(const e of ensembles)advance(e,dt);generated++;
   if(generated%interval===0){latest=ensembles.map(snap);history.push(latest);selected=history.length-1;scrub.max=selected;scrub.value=selected;}
  }
  return ensembles[0].time<stop-1e-8;
 }
 function draw(){
  if(!latest)return;
  $('[data-time]',root).textContent=fmt(latest[0].time,2);
  $('[data-resolution]',root).textContent=nSelect.value+' samples / preparation · Δt = 0.005';
  for(let i=0;i<3;i++){
   const o=latest[i],{g,w,h}=canvas(canvases[i],230),x=33,y=20,pw=w-46,ph=150;
   for(let k=0;k<=4;k++){seg(g,x,y+k*ph/4,x+pw,y+k*ph/4);seg(g,x+k*pw/4,y,x+k*pw/4,y+ph)}
   label(g,'p',12,15,paper);label(g,'q →',x+pw,y+ph+17,muted,10,'right');label(g,'+5',x-5,y+4,muted,10,'right');label(g,'0',x-5,y+ph/2+4,muted,10,'right');label(g,'−5',x-5,y+ph+4,muted,10,'right');
   let outside=0;for(const [q,p,z] of o.pts){if(Math.abs(p)>5){outside++;continue}g.globalAlpha=.72;dot(g,x+q*pw,y+(5-p)/10*ph,1.8,palette[z]);g.globalAlpha=1}
   let u=x;for(let z=0;z<4;z++){g.fillStyle=palette[z];g.fillRect(u,193,pw*o.P[z],10);u+=pw*o.P[z]}
   label(g,'Phase occupations',x,188,paper,10);label(g,'Displayed samples outside ±5: '+outside,x,219,muted,10);
   const out=$('[data-readout="'+i+'"]',root);out.textContent='χ '+fmt(o.chi)+'   ·   a '+fmt(o.a)+'   ·   r '+fmt(o.r)+'   ·   ⟨p²⟩ '+fmt(o.moment,2);
  }
  const {g,w,h}=canvas(chart,260),x=47,y=23,pw=w-64,ph=190,key=metric.value;
  const def={chi:['Charge χ',o=>o.chi,REF_CHI],a:['ATP store a',o=>o.a,REF.a],r:['Right store r',o=>o.r,REF.r],p:['Momentum second moment',o=>o.moment,null],J0:['Binding current J₀',o=>o.J[0],REF.J],J1:['ATP current J₁',o=>o.J[1],REF.J],J2:['Release current J₂',o=>o.J[2],REF.J],J3:['Reset current J₃',o=>o.J[3],REF.J],P2:['Phase 2 occupation',o=>o.P[2],REF_CHI-REF.r]}[key];
  const data=history.slice(0,selected+1),all=data.flatMap(row=>row.map(def[1]));if(def[2]!==null)all.push(def[2]);let lo=Math.min(...all),hi=Math.max(...all);const pad=Math.max(.06,(hi-lo)*.12);lo-=pad;hi+=pad;
  axes(g,x,y,pw,ph,def[0],lo,hi,stop,'source time',2);
  const yy=v=>y+ph*(hi-v)/(hi-lo),xx=t=>x+pw*t/stop;
  if(def[2]!==null){g.setLineDash([4,4]);seg(g,x,yy(def[2]),x+pw,yy(def[2]),'#dce7e6');g.setLineDash([]);label(g,'reference candidate',x+pw-2,clamp(yy(def[2])-6,y+10,y+ph-2),paper,10,'right')}
  for(let i=0;i<3;i++){const pts=data.map(row=>[xx(row[i].time),yy(def[1](row[i]))]);plot(g,pts,palette[i],1.7);dot(g,...pts.at(-1),3,palette[i])}
  if(selected<history.length-1)label(g,'Recorded replay',x+pw,y+11,paper,11,'right');
  $('[data-status]',root).textContent='Recorded '+fmt(history.at(-1)[0].time,2)+' / '+stop+' source-time units. Finite ensemble noise and time-discretization error are not certified.';
 }
 reset();const ctrl=register('many-beginnings',tick,draw,reset);
 metric.addEventListener('change',draw);nSelect.addEventListener('change',()=>{ctrl.setRun(false);reset();draw()});
 $('[data-new]',root).addEventListener('click',()=>{variant++;ctrl.setRun(false);reset();draw()});
 scrub.addEventListener('input',()=>{ctrl.setRun(false);selected=+scrub.value;latest=history[selected];replay=selected<history.length-1?selected:null;draw()});
}

// II — exact competing and singleton planar flows, same launch points.
{
 const root=$('#competing'),cs=$$('canvas',root);let points,t=0;
 function reset(){const random=rng(719);points=Array.from({length:26},(_,i)=>({r:.10+.88*random(),a:TAU*random(),birth:0,c:palette[i%4]}));t=0}
 function draw(){cs.forEach((c,idx)=>{const {g,w,h}=canvas(c,300),cx=w/2,cy=143,R=Math.min(w/2-20,125),circle=(r,color,dash=[])=>{g.beginPath();g.arc(cx,cy,r*R,0,TAU);g.strokeStyle=color;g.setLineDash(dash);g.stroke();g.setLineDash([])};
  circle(1,line);if(idx===0){circle(.43,'#7893a6',[4,4]);circle(.83,palette[1]);label(g,'unstable boundary',cx,cy-.43*R-6,muted,10,'center');label(g,'stable periodic orbit',cx,cy+.83*R+16,palette[1],11,'center')}
  for(const p of points){const age=t-p.birth,n=Math.min(42,Math.ceil(age*8)),trail=[];for(let j=0;j<=n;j++){const s=Math.max(0,age-(n-j)*.14),r=radial(p.r,s,idx===0),a=p.a+1.2*s;trail.push([cx+R*r*Math.cos(a),cy+R*r*Math.sin(a)])}g.globalAlpha=.6;plot(g,trail,p.c,1.2);g.globalAlpha=1;dot(g,...trail.at(-1),3,p.c)}
  dot(g,cx,cy,4,palette[0]);label(g,'fixed state',cx+8,cy-8,paper,10);
 });$('[data-time]',root).textContent=fmt(t,1);$('[data-count]',root).textContent=points.length+' matched preparations'}
 reset();const ctrl=register('competing',dt=>{t+=dt*1.7;return true},draw,reset);
 cs.forEach(c=>c.addEventListener('pointerdown',ev=>{const r=c.getBoundingClientRect(),R=Math.min(r.width/2-20,125),x=ev.clientX-r.left-r.width/2,y=(ev.clientY-r.top)*300/r.height-143,rr=Math.min(.99,Math.hypot(x,y)/R);points.push({r:rr,a:Math.atan2(y,x),birth:t,c:palette[points.length%4]});if(points.length>80)points.shift();draw()}));
 $('[data-add]',root).addEventListener('click',()=>{points.push({r:points.length%2?.68:.23,a:points.length*2.39996,birth:t,c:palette[points.length%4]});if(points.length>80)points.shift();draw()});
}

// III — moving balance diagram of an exact stationary identity, candidate
// numeric reference annotation. Dots symbolize net currents, not trajectories.
{
 const root=$('#inside'),c=$('canvas',root);let t=0;const show=$('[data-view]',root);
 function draw(){const {g,w,h}=canvas(c,340),cx=w/2,cy=160,R=Math.min(98,w*.25);
  label(g,'Stationary collective law',cx,24,paper,13,'center');
  g.beginPath();g.arc(cx,cy,R,0,TAU);g.strokeStyle='#446878';g.lineWidth=2;g.stroke();
  for(let j=0;j<4;j++){const a=-Math.PI/2+j*Math.PI/2,x=cx+R*Math.cos(a),y=cy+R*Math.sin(a);dot(g,x,y,22,'#1e4053');g.strokeStyle=palette[j];g.lineWidth=1.5;g.stroke();label(g,'P'+j,x,y+4,palette[j],12,'center');const b=a+.73;arrow(g,cx+R*Math.cos(b-.12),cy+R*Math.sin(b-.12),cx+R*Math.cos(b+.12),cy+R*Math.sin(b+.12),palette[0]);}
  for(let j=0;j<16;j++){let a=t*.65+j*TAU/16;dot(g,cx+R*Math.cos(a),cy+R*Math.sin(a),2.8,palette[0])}
  if(show.value==='microscopic'){for(let j=0;j<54;j++){const a=j*2.39996+t*(.6+(j%5)*.08),r=R*.63*(.65+.28*Math.sin(j*1.7+t*.5));dot(g,cx+r*Math.cos(a),cy+r*Math.sin(a),1.6,palette[j%4])}label(g,'symbolic microscopic motion',cx,cy+R*.72,paper,10,'center')}
  else{label(g,'dX*/dt = 0',cx,cy-8,paper,15,'center');label(g,'net J* > 0',cx,cy+14,palette[0],13,'center')}
  arrow(g,14,cy,cx-R-25,cy,palette[1]);arrow(g,cx+R+25,cy,w-14,cy,palette[1]);label(g,'supply',14,cy-10,palette[1],10);label(g,'heat',w-14,cy-10,palette[1],10,'right');
  label(g,'J₀ = J₁ = J₂ = J₃ = Jᴍ = −Jʟ',cx,290,paper,12,'center');label(g,'constant inventories · continuing net transport',cx,310,muted,11,'center');
 }
 register('inside',dt=>{t+=dt;return true},draw,()=>{t=0},{auto:true});show.addEventListener('change',draw);
}

// IV — exact instantaneous obstruction and prescribed-rate toy forgetting.
{
 const root=$('#history'),c=$('canvas[data-history]',root),h=$('canvas[data-obstruction]',root),mix=$('[data-mix]',root),mode=$('[data-mode]',root);let t=0;
 function draw(){const lambda=+mix.value;let a=canvas(h,210),x=40,y=24,pw=a.w-58,ph=136,g=a.g;
  axes(g,x,y,pw,ph,'Momentum density',0,1.05,2,'p',1);
  const common=(1-lambda)/2,aa=common+lambda,bb=common;g.fillStyle='#77d9c84d';g.fillRect(x,y+ph*(1-aa/1.05),pw/2,ph*aa/1.05);g.fillRect(x+pw/2,y+ph*(1-bb/1.05),pw/2,ph*bb/1.05);
  plot(g,[[x,y+ph],[x,y+ph*(1-aa/1.05)],[x+pw/2,y+ph*(1-aa/1.05)],[x+pw/2,y+ph*(1-bb/1.05)],[x+pw,y+ph*(1-bb/1.05)],[x+pw,y+ph]],palette[0]);
  plot(g,[[x,y+ph],[x,y+ph*(1-bb/1.05)],[x+pw/2,y+ph*(1-bb/1.05)],[x+pw/2,y+ph*(1-aa/1.05)],[x+pw,y+ph*(1-aa/1.05)],[x+pw,y+ph]],palette[1]);
  $('[data-l1]',root).textContent=fmt(2*lambda,2);$('[data-lambda]',root).textContent=fmt(lambda,2);
  const {g:gg,w,h:hh}=canvas(c,305),px=39,py=22,ww=w-55,ht=112,T=5;
  axes(gg,px,py,ww,ht,'Prescribed rate histories',0,3.5,T,'history time',1);
  for(const [which,col] of [[false,palette[0]],[true,palette[1]]]){let pts=[];for(let i=0;i<=150;i++){const s=t*i/150;const v=2+.65*Math.sin(s)+(which&&mode.value==='different'&&s<2?.8*Math.sin(Math.PI*s/2)**2:0);pts.push([px+ww*s/T,py+ht*(3.5-v)/3.5])}plot(gg,pts,col)}
  const [F,B]=rateIntegrals(t),[F2,B2]=rateIntegrals(t,mode.value==='different'),p=ringEvolution([.8,.1,.05,.05],F,B),q=ringEvolution([.05,.05,.1,.8],F2,B2);
  label(gg,'Exact toy phase probabilities',px,py+ht+48,paper,11);
  for(let j=0;j<4;j++){const bx=px+j*ww/4,bw=ww/4*.68;gg.fillStyle=palette[0];gg.fillRect(bx,260-p[j]*100,bw/2,p[j]*100);gg.fillStyle=palette[1];gg.fillRect(bx+bw/2,260-q[j]*100,bw/2,q[j]*100);label(gg,'P'+j,bx+bw/2,275,muted,10,'center')}
  $('[data-distance]',root).textContent=fmt(p.reduce((s,v,j)=>s+Math.abs(v-q[j]),0),5);$('[data-time]',root).textContent=fmt(t,2)
 }
 register('history',dt=>{t=Math.min(5,t+dt*.65);return t<5},draw,()=>{t=0});
 mix.addEventListener('input',draw);mode.addEventListener('change',()=>{t=0;draw()});
}

// V — exact manuscript rational comparison represented numerically for display.
// Iteration index is mathematical, never physical time.
{
 const root=$('#comparison'),c=$('canvas',root),sliders=$$('input[data-dev]',root),range=$('[data-iteration]',root);let k=0,acc=0;
 function draw(){const x=sliders.map(s=>+s.value),v=comparison(x,k);range.value=k;sliders.forEach((s,i)=>$('[data-dev-value="'+i+'"]',root).textContent=fmt(+s.value,2));
  $('[data-iter]',root).textContent=k;$('[data-max]',root).textContent=fmt(Math.max(...v),6);
  const {g,w,h}=canvas(c,290),px=38,py=25,pw=w-56,ph=198;
  axes(g,px,py,pw,ph,'Weighted comparison amplitude',0,1,2000,'iteration index',1);
  const pts=[[],[],[],[]];let z=x.slice();for(let n=0;n<=2000;n++){if(n%10===0||n===k){z.forEach((a,j)=>pts[j].push([px+pw*n/2000,py+ph*(1-a)]));pts[3].push([px+pw*n/2000,py+ph*(1-Math.max(...x)*(.998**n))])}z=multiply(z)}
  for(let j=0;j<3;j++)plot(g,pts[j],palette[j]);g.setLineDash([4,4]);plot(g,pts[3],'#e0e8e8',1);g.setLineDash([]);seg(g,px+pw*k/2000,py,px+pw*k/2000,py+ph,paper,1);
  v.forEach((a,j)=>dot(g,px+pw*k/2000,py+ph*(1-a),3,palette[j]));
 }
 const ctrl=register('comparison',dt=>{acc+=dt*250;const n=Math.floor(acc);acc-=n;k=Math.min(2000,k+n);return k<2000},draw,()=>{k=0;acc=0});
 range.addEventListener('input',()=>{ctrl.setRun(false);k=+range.value;draw()});sliders.forEach(s=>s.addEventListener('input',()=>{k=0;draw()}));
}

// VI — exact finite independent two-state birth/death paths. Explicitly a
// teaching model; not the original native guarded Kinetic finite-population law.
{
 const root=$('#scales'),c=$('canvas',root),N=$('[data-n]',root),speed=$('[data-speed]',root);let o,t=0,trace=[],acc=0,seed=4801,stationaryProbability=1;
 function reset(){o=N.value==='inf'?null:countProcess(+N.value,seed);stationaryProbability=o?bandProbability(o.N):1;t=0;acc=0;trace=[[0,o?o.n/o.N:.25]]}
 function draw(){const {g,w,h}=canvas(c,280),x=42,y=22,pw=w-60,ph=210,T=Math.max(12,t),start=Math.max(0,t-12),end=start+12;
  const yy=v=>y+ph*(1-v),xx=s=>x+pw*(s-start)/(end-start);g.fillStyle='#77d9c81d';g.fillRect(x,yy(.4),pw,yy(.1)-yy(.4));axes(g,x,y,pw,ph,'Occupied fraction',0,1,12,'rolling time window',2);seg(g,x,yy(.25),x+pw,yy(.25),palette[0]);label(g,'collective value 0.25',x+pw-3,yy(.25)-6,paper,10,'right');
  const p=trace.filter(a=>a[0]>=start);let step=[];for(let i=0;i<p.length;i++){if(i)step.push([xx(p[i][0]),yy(p[i-1][1])]);step.push([xx(p[i][0]),yy(p[i][1])])}plot(g,step,palette[1],2);if(p.length)dot(g,xx(p.at(-1)[0]),yy(p.at(-1)[1]),3,palette[1]);
  $('[data-time]',root).textContent=fmt(t,2);$('[data-value]',root).textContent=fmt(trace.at(-1)[1],3);
  $('[data-exit]',root).textContent=o?.exit!=null?'First exit at '+fmt(o.exit,3):o?'No exit observed yet':'Collective constant';
  $('[data-prob]',root).textContent=o?fmt(100*stationaryProbability,3)+'%':'100%';
 }
 reset();const ctrl=register('scales',dt=>{acc+=dt*+speed.value;let n=Math.min(40,Math.floor(acc/.025));acc-=n*.025;while(n--){t+=.025;const v=o?advanceCount(o,t):.25;trace.push([t,v]);if(trace.length>650)trace.shift()}return true},draw,reset);
 N.addEventListener('change',()=>{ctrl.setRun(false);reset();draw()});$('[data-new]',root).addEventListener('click',()=>{seed++;ctrl.setRun(false);reset();draw()});
}

document.documentElement.dataset.kineticReady='true';
requestAnimationFrame(frame);
