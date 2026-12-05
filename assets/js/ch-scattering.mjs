import {packet,waveError,scatterProbability,normalizedDominance,overlap} from './ch-scattering-model.mjs';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const teal='#77d9c8',gold='#eac284',blue='#8cbfea',ink='#eaf5f3',muted='#b4ccd5',line='#38586b';
const fmt=(x,n=3)=>Number(x).toFixed(n);
const canvas=(c)=>{const w=c.clientWidth||320,h=c.clientHeight||300,d=Math.min(2,window.devicePixelRatio||1);if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.fillStyle='#0d2b40';g.fillRect(0,0,w,h);return {g,w,h}};
function text(g,s,x,y,col=muted,sz=11,align='left'){g.fillStyle=col;g.font=sz+'px system-ui,sans-serif';g.textAlign=align;g.fillText(s,x,y);g.textAlign='left'}
function seg(g,x,y,u,v,col=line,width=1){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=col;g.lineWidth=width;g.stroke()}
function path(g,pts,col,width=2){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=col;g.lineWidth=width;g.stroke()}
function dot(g,x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()}
function fillCurve(g,pts,bottom,col){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineTo(pts.at(-1)[0],bottom);g.lineTo(pts[0][0],bottom);g.closePath();g.fillStyle=col;g.fill()}
function input(r,id){return $('[data-input="'+id+'"]',r)}
function out(r,id,v){$('[data-value="'+id+'"]',r).textContent=v}
const loops=[],draws=[];
function setup(id,draw,tick,reset){const r=$('#'+id);let playing=false,visible=true,btn=$('[data-play]',r);
 const set=v=>{playing=v;if(btn){btn.textContent=v?'Pause':'Play';btn.setAttribute('aria-pressed',String(v))}};
 if(btn)btn.addEventListener('click',()=>set(!playing));$('[data-reset]',r)?.addEventListener('click',()=>{set(false);reset();draw()});
 if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting},{threshold:0}).observe(r);
 loops.push({set,tick(dt){if(playing&&visible){if(tick(dt)===false)set(false);draw()}}});draws.push(draw);draw();return set;
}
let last=0;
function frame(now){const dt=last?Math.min(.05,(now-last)/1000):0;last=now;loops.forEach(i=>i.tick(dt));requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)loops.forEach(i=>i.set(false))});
$('#ch-pause-all').addEventListener('click',()=>loops.forEach(i=>i.set(false)));
window.addEventListener('resize',()=>draws.forEach(d=>d()));
{
 const r=$('#wave-lab'),tIn=input(r,'time'),gIn=input(r,'g'),c=$('canvas',r);let t=+tIn.value;
 function draw(){let g0=+gIn.value;out(r,'time',fmt(t,2));out(r,'g',fmt(g0,2));tIn.value=t;
 const {g,w,h}=canvas(c),x=39,y=34,pw=w-53,ph=h-104,base=y+ph,xx=u=>x+(u+10)*pw/20,yy=v=>base-v*ph/.68;
 for(let i=0;i<=4;i++){seg(g,x,y+i*ph/4,x+pw,y+i*ph/4);text(g,fmt(.68*(1-i/4),2),x-5,y+i*ph/4+4,muted,9,'right')}
 for(const u of [-10,-5,0,5,10]){seg(g,xx(u),y,xx(u),base);text(g,String(u),xx(u),base+16,muted,10,'center')}
 g.fillStyle='#eac28418';g.fillRect(xx(-1.5),y,xx(1.5)-xx(-1.5),ph);text(g,'interaction',xx(0),20,gold,10,'center');
 let p=[[],[],[]];for(let i=0;i<=250;i++){const u=-10+20*i/250;packet(u,t,g0).forEach((v,j)=>p[j].push([xx(u),yy(v)]))}
 fillCurve(g,p[0],base,'#77d9c833');fillCurve(g,p[1],base,'#eac28444');path(g,p[0],teal);path(g,p[1],gold);g.setLineDash([4,5]);path(g,p[2],ink,1.1);g.setLineDash([]);
 text(g,'Position x',x+pw,base+29,muted,10,'right');text(g,'Channel 1',x,h-14,teal,11);text(g,'Channel 2',x+Math.min(92,pw*.34),h-14,gold,11);text(g,'Total',x+Math.min(186,pw*.68),h-14,ink,11);
 $('[data-wave-error]',r).textContent=fmt(waveError(t,g0),6);$('[data-wave-prob]',r).textContent=fmt(100*scatterProbability(g0),2)+'%';$('[data-wave-angle]',r).textContent=fmt(2*g0,2)+' rad';
 }
 const set=setup('wave-lab',draw,dt=>{t=Math.min(7,t+dt*1.6);return t<7},()=>{t=-7;gIn.value=.65});
 tIn.addEventListener('input',()=>{set(false);t=+tIn.value;draw()});gIn.addEventListener('input',draw);
}
{
 const r=$('#dominance-lab'),s=input(r,'lambda'),c=$('canvas',r);
 function draw(){const v=+s.value,o=normalizedDominance(v);out(r,'lambda',fmt(v,2));$('[data-linear]',r).textContent=fmt(o.linear);$('[data-quadratic]',r).textContent=fmt(o.quadratic);$('[data-dominance]',r).textContent=o.strict?'Strict dominance':'No strict conclusion';
 const {g,w,h}=canvas(c),x=37,y=24,pw=w-54,ph=h-65,xx=u=>x+pw*u/1.5,yy=u=>y+ph*(1-u/2.25);
 g.fillStyle='#77d9c81b';g.fillRect(x,y,pw/1.5,ph);
 for(let i=0;i<=3;i++){seg(g,x,y+i*ph/3,x+pw,y+i*ph/3);text(g,fmt(2.25*(1-i/3),2),x-5,y+i*ph/3+4,muted,9,'right')}
 for(const u of [0,.5,1,1.5]){seg(g,xx(u),y,xx(u),y+ph);text(g,fmt(u,1),xx(u),y+ph+15,muted,10,'center')}
 path(g,[[xx(0),yy(0)],[xx(1.5),yy(1.5)]],teal);path(g,Array.from({length:151},(_,i)=>[xx(i/100),yy((i/100)**2)]),gold);
 seg(g,xx(v),y,xx(v),y+ph,ink);dot(g,xx(v),yy(v),4,teal);dot(g,xx(v),yy(v*v),4,gold);text(g,'normalized coupling',x+pw,h-9,muted,10,'right');text(g,'linear',x+5,15,teal);text(g,'quadratic',x+68,15,gold)
 }s.addEventListener('input',draw);draws.push(draw);draw();
}
{
 const r=$('#energy-lab'),a=input(r,'in'),b=input(r,'out'),c=$('canvas',r);
 function draw(){let v=+a.value,u=+b.value,o=overlap(v,u);out(r,'in',fmt(v,2));out(r,'out',fmt(u,2));$('[data-overlap]',r).textContent=fmt(o,2);$('[data-energy-result]',r).textContent=o===0?'Exactly zero operator':'Overlap: nonzero not proved';
 const {g,w,h}=canvas(c),x=32,pw=w-49,xx=z=>x+z/5*pw;
 for(let i=0;i<=5;i++){seg(g,xx(i),26,xx(i),105);text(g,String(i),xx(i),119,muted,10,'center')}
 g.fillStyle=teal;g.fillRect(xx(v),34,pw/5,16);g.fillStyle=gold;g.fillRect(xx(u),78,pw/5,16);
 text(g,'Incoming',x,26,teal);text(g,'Outgoing',x,70,gold);
 const n=5,sz=Math.min(25,(w-76)/5),mx=(w-n*sz)/2,my=148;for(let i=0;i<n;i++){text(g,String(i+1),mx-9,my+i*sz+sz*.7,muted,9,'right');for(let j=0;j<n;j++){g.fillStyle=i===j?'#77d9c85c':'#25465a';g.fillRect(mx+j*sz,my+i*sz,sz-2,sz-2);text(g,i===j?'S':'0',mx+j*sz+(sz-2)/2,my+i*sz+sz*.68,i===j?ink:muted,10,'center')}}
 text(g,'Disjoint spectral bins',w/2,139,muted,10,'center')
 }[a,b].forEach(s=>s.addEventListener('input',draw));draws.push(draw);draw();
}
{
 const r=$('#routes-lab'),s=input(r,'stage');let stage=0,acc=0;const descriptions=['Shared source action.','Source coefficients obtained through two construction routes.','Both bounded self-adjoint perturbations define unitary time evolution.','Original equal wave ranges; reduced incoming and outgoing isometries.','Original comparison is unitary; reduced comparison is contractive.','Open: equality, difference or qualified equivalence of the two comparisons.'];
 function draw(){out(r,'stage',String(stage+1)+' / 6');s.value=stage;$$('[data-stage]',r).forEach(n=>{if(+n.dataset.stage===stage)n.setAttribute('data-lit','');else n.removeAttribute('data-lit')});$('[data-route-status]',r).textContent=descriptions[stage]}
 const set=setup('routes-lab',draw,dt=>{acc+=dt;if(acc>.95){acc=0;stage=Math.min(5,stage+1)}return stage<5},()=>{stage=0;acc=0});
 s.addEventListener('input',()=>{set(false);stage=+s.value;draw()});
}
{
 const r=$('#poisson-lab'),s=input(r,'epsilon'),c=$('canvas',r);
 const cauchy=(x,center,width)=>width/(Math.PI*((x-center)**2+width**2));
 function draw(){
  const e=+s.value;out(r,'epsilon',fmt(e,2));$('[data-poisson-width]',r).textContent=fmt(e,2);
  const {g,w,h}=canvas(c),x=36,y=30,pw=w-51,ph=h-92,base=y+ph;
  const xx=u=>x+(u+5)*pw/10,yy=v=>base-v*ph/1.05;
  for(const u of [-4,-2,0,2,4]){seg(g,xx(u),y,xx(u),base);text(g,String(u),xx(u),base+16,muted,10,'center')}
  for(const v of [0,.25,.5,.75,1]){seg(g,x,yy(v),x+pw,yy(v));text(g,fmt(v,2),x-5,yy(v)+3,muted,9,'right')}
  const curve=(center,width,amp)=>Array.from({length:401},(_,i)=>{const u=-5+i/40;return [xx(u),yy(amp*cauchy(u,center,width))]});
  g.setLineDash([4,5]);path(g,curve(-1,.35,1),teal,1.2);path(g,curve(1,.5,.6),gold,1.2);g.setLineDash([]);
  path(g,curve(-1,.35+e,1),teal);path(g,curve(1,.5+e,.6),gold);
  text(g,'Real',x,16,teal,11);text(g,'Imaginary',x+55,16,gold,11);
  text(g,'Energy (teaching units)',x+pw,base+31,muted,10,'right');
  text(g,'Dashed: input · solid: smoothed',w/2,h-10,muted,10,'center');
 }s.addEventListener('input',draw);draws.push(draw);draw();
}
{
 const r=$('#fock-lab'),c=$('canvas',r);let n=3,mode='uncut';
 const active=k=>k>0&&(mode==='uncut'||k<=2);
 const contact=k=>active(k)&&k>=2;
 const link=k=>k>=1&&(mode==='uncut'||k===1);
 const names={reduced:'Nonlinear reduced zero extension',cutoff:'Original bound-one cutoff',uncut:'Original uncut chosen extension'};
 function draw(){
  const interacting=active(n);
  $$('[data-sector]',r).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.sector===n)));
  $$('[data-fock-mode]',r).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fockMode===mode)));
  $('[data-sector-name]',r).textContent=n===5?'5+':String(n);
  $('[data-sector-action]',r).textContent=!interacting?'Exactly zero':mode==='uncut'?(n===1?'Cubic raising':'Raising, lowering, contact'):'Supported in one/pair block';
  $('[data-sector-wave]',r).textContent=interacting?'Established isometries':'Exact identity';
  $('[data-sector-scattering]',r).textContent=interacting?'Contractive globally':'Exact identity';
  $('[data-sector-detail]',r).textContent=!interacting
    ? (n===0?'The vacuum is fixed by this construction. Both wave maps and the scattering comparison act as the identity.':'The selected higher occupation sector is exactly free in this construction; both wave maps and its scattering comparison act as the identity.')
    :mode==='uncut'
    ? (n===1?'The one-graviton input admits the cubic raising channel into the pair sector. The chosen uncut wave maps exist; a nonzero scattering transition is not asserted.':'The selected occupation admits the original lowering, raising and contact rows. The chosen uncut wave maps exist; their asymptotic comparison may involve intermediate occupations. The drawn channels do not assert nonzero scattering transitions.')
    :mode==='cutoff'
    ? 'The original normalized bound-one cutoff retains the one/pair interaction, with an exact free complement. Equality to the nonlinear reduced block is not established.'
    : 'The nonlinear reduced cubic/contact block is supported in the embedded one/pair image, with an exact free complement.';
  const {g,w,h}=canvas(c),x=10,pw=w-20,gap=Math.max(9,Math.min(22,pw*.035)),bw=(pw-gap*5)/6,center=i=>x+i*(bw+gap)+bw/2;
  text(g,names[mode],w/2,21,ink,w<380?10:13,'center');
  for(let i=0;i<6;i++){
   const bx=x+i*(bw+gap);
   g.fillStyle=active(i)?'#77d9c833':'#314e60';g.fillRect(bx,43,bw,94);
   g.strokeStyle=i===n?gold:active(i)?teal:line;g.lineWidth=i===n?2.5:1;g.strokeRect(bx,43,bw,94);
   text(g,i===5?'5+':String(i),center(i),62,ink,12,'center');
   for(let k=0;k<Math.min(i,5);k++)dot(g,center(i)+(k%3-(Math.min(i,3)-1)/2)*Math.min(7,bw/4),82+Math.floor(k/3)*9,2.4,active(i)?teal:muted);
   if(contact(i)){g.strokeStyle=gold;g.lineWidth=1.5;g.beginPath();g.arc(center(i),120,Math.min(7,bw*.2),-.3,Math.PI*1.65);g.stroke();dot(g,center(i)+Math.min(7,bw*.2)*Math.cos(Math.PI*1.65),120+Math.min(7,bw*.2)*Math.sin(Math.PI*1.65),2,gold)}
   text(g,i===0?'Fixed':active(i)?'Active':'Free',center(i),151,active(i)?teal:muted,w<380?9:11,'center');
   if(i<5&&link(i)){const a=bx+bw+1,b=bx+bw+gap-1,m=101;seg(g,a,m,b,m,teal,1.5);const h0=Math.min(3,(b-a)/2);path(g,[[a+h0,m-3],[a,m],[a+h0,m+3]],teal,1.2);path(g,[[b-h0,m-3],[b,m],[b-h0,m+3]],teal,1.2)}
  }
  text(g,mode==='uncut'?'Occupation hierarchy continues → ∞':'One/pair support · exact free complement',w/2,178,teal,w<380?10:12,'center');
  text(g,'Wave limits established on every occupation',w/2,205,muted,w<380?10:12,'center');
 }
 $$('[data-sector]',r).forEach(b=>b.addEventListener('click',()=>{n=+b.dataset.sector;draw()}));
 $$('[data-fock-mode]',r).forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.fockMode;draw()}));
 draws.push(draw);draw();
}
document.documentElement.dataset.chReady='true';requestAnimationFrame(frame);
