// Public educational numerical models and exact mathematical examples.
// Paper V working revision, 2 December 2026: original source formulas.
// The particle discretization is NOT the native finite-population process,
// a certified PDE solution, or a proof of global selection.
export const TAU=2*Math.PI;
export const wrap=q=>q-Math.floor(q);
export const A=.3;
export const REF=Object.freeze({r:.357944481042425,a:.965485322134428,psi:.283200167769336,J:.103034714511286});
export const REF_CHI=4*REF.psi;
export const WEIGHTS=Object.freeze([.111812,.305550,1]);
export const G=Object.freeze([[.0449641070,.0320501622,.0960484240],[.1750535163,.2278724531,.2136509014],[.1319090747,.1789375015,.9221287951]].map(Object.freeze));
export const ALPHA=625/621;
export const weightedMatrix=G.map((row,i)=>row.map((g,j)=>ALPHA*g*WEIGHTS[j]/WEIGHTS[i]));
export const rowSums=weightedMatrix.map(r=>r.reduce((a,b)=>a+b,0));
export const multiply=(x)=>weightedMatrix.map(r=>r.reduce((s,v,j)=>s+v*x[j],0));
export function comparison(x,n){let y=x.slice();for(let k=0;k<n;k++)y=multiply(y);return y}
export function rng(seed=1){let s=seed>>>0;return ()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^(s>>>15),1|s);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;}}
export function normal(random){return Math.sqrt(-2*Math.log(Math.max(Number.MIN_VALUE,random())))*Math.cos(TAU*random())}
export function potential(q,z){return A*(1-Math.cos(TAU*(q-z/4)))}
export function force(q,z){return -A*TAU*Math.sin(TAU*(q-z/4))}
export function environment(P,r,a){
 const l=4-r-P[1]-P[2],chi=r+P[2],d=2-a;
 if(!(r>0&&a>0&&d>0&&l>0))throw Error("Nonpositive physical resource: stop numerical run");
 const U=[Math.exp(.5)*Math.sqrt(l/2),Math.exp(3-chi/8)*Math.sqrt(a)/d,Math.exp(-1.5)*Math.sqrt(2/r),1];
 return {r,a,l,chi,d,U,JL:Math.sinh(.5*(Math.log(l/r)-2-chi/4)),JM:d/Math.sqrt(a)-Math.sqrt(a)/d};
}
export function rates(q,z,U){
 const forward=U[z]*Math.exp(-(potential(q,(z+1)%4)-potential(q,z))/2);
 const j=(z+3)%4;
 const reverse=Math.exp((potential(q,z)-potential(q,j))/2)/U[j];
 return [forward,reverse];
}
export const PREPARATIONS=Object.freeze([
 {name:"A · concentrated",P:[.60,.08,.22,.10],q:.16,qSpread:.10,p:1.8,pSpread:.65,r:.18,a:.45},
 {name:"B · opposing motion",P:[.10,.08,.18,.64],q:.70,qSpread:.17,p:-1.7,pSpread:.85,r:.75,a:1.06},
 {name:"C · dispersed",P:[.18,.18,.55,.09],q:.5,qSpread:0,p:0,pSpread:2.2,r:.45,a:.90}
]);
export function createEnsemble(index,N=768,seed=1729,variant=0){
 const b=PREPARATIONS[index],random=rng(seed+index*1009+variant*104729),q=new Float64Array(N),p=new Float64Array(N),z=new Uint8Array(N);
 for(let n=0;n<N;n++){let u=random(),s=0,j=0;while(j<3&&(s+=b.P[j])<u)j++;z[n]=j;q[n]=b.qSpread?wrap(b.q+b.qSpread*normal(random)):random();p[n]=b.p+b.pSpread*normal(random);}
 return {q,p,z,r:b.r,a:b.a,time:0,random,variant};
}
export function observe(e){
 const N=e.z.length,P=[0,0,0,0],J=[0,0,0,0];let moment=0;
 for(let n=0;n<N;n++){P[e.z[n]]+=1/N;moment+=e.p[n]**2/N}
 const env=environment(P,e.r,e.a);
 for(let n=0;n<N;n++){const z=e.z[n],[f,b]=rates(e.q[n],z,env.U);J[z]+=f/N;J[(z+3)%4]-=b/N;}
 return {...env,P,J,moment,time:e.time};
}
export function advance(e,dt=.005){
 const o=observe(e),N=e.z.length,decay=Math.exp(-dt),noise=Math.sqrt(1-decay*decay);
 const r=e.r+dt*(o.J[2]+o.JL),a=e.a+dt*(o.JM-o.J[1]);
 // Reject instead of silently clipping a nonpositive numerical step.
 environment(o.P,r,a);
 for(let n=0;n<N;n++){
  const z=e.z[n],q=e.q[n],p=e.p[n],[f,b]=rates(q,z,o.U),total=f+b;
  if(e.random()<-Math.expm1(-total*dt))e.z[n]=(z+(e.random()<f/total?1:3))%4;
  e.q[n]=wrap(q+dt*p);
  e.p[n]=decay*p+(1-decay)*force(q,z)+noise*normal(e.random);
 }
 e.r=r;e.a=a;e.time+=dt;
 return e;
}
// Exact planar comparison systems: common angular speed; scalar radius
// r'=-r for the singleton, piecewise quadratic for competing dynamics.
// r=a is an unstable invariant circle, r=b is a stable periodic orbit.
export function radial(r,t,competing=false){
 if(!competing)return r*Math.exp(-t);
 const a=.43,b=.83;
 if(r===a||r===0||r===b)return r;
 if(r<a){const k=r/(a-r)*Math.exp(-a*t);return a*k/(1+k)}
 const y=r-a,L=b-a;
 return a+L/(1+(L/y-1)*Math.exp(-L*t));
}
// Exact circulant four-phase propagator for prescribed forward/reverse
// rate integrals F,B. The Fourier modes commute at all times.
export function ringEvolution(p,F,B){
 return p.map((_,j)=>p.reduce((s,v,k)=>{
  const d=j-k;return s+v*(.25+.5*Math.exp(-(F+B))*Math.cos(d*Math.PI/2-(F-B))+.25*Math.exp(-2*(F+B))*(-1)**d);
 },0));
}
export function rateIntegrals(t,different=false){
 // f(t)=2+0.65 sin(t), b(t)=1+0.3 cos(0.7t).
 // Alternative past differs by a compact sine-squared pulse on [0,2].
 const s=Math.min(t,2),pulse=different?.8*(s/2-Math.sin(Math.PI*s)/(2*Math.PI)):0;
 return [2*t+.65*(1-Math.cos(t))+pulse,t+.3*Math.sin(.7*t)/.7];
}
export function binomial(N,p,k){if(k<0||k>N)return 0;let log=0;for(let i=1;i<=k;i++)log+=Math.log((N-i+1)/i);return Math.exp(log+k*Math.log(p)+(N-k)*Math.log1p(-p))}
export function bandProbability(N,p=.25,lo=.1,hi=.4){let s=0;for(let k=Math.ceil(lo*N);k<=Math.floor(hi*N);k++)s+=binomial(N,p,k);return Math.min(1,s)}
// Independent two-state birth/death teaching model, exact event clock.
// Count n: upward rate N-n, downward rate 3n. Start at nearest N/4.
export function countProcess(N,seed=4801){
 const random=rng(seed+N),o={N,n:Math.round(N/4),t:0,next:0,up:false,exit:null,random};
 schedule(o);if(o.n/N<.1||o.n/N>.4)o.exit=0;return o;
}
function schedule(o){const u=o.N-o.n,d=3*o.n,total=u+d;o.next=o.t-Math.log(Math.max(Number.MIN_VALUE,o.random()))/total;o.up=o.random()<u/total}
export function advanceCount(o,t){
 while(o.next<=t){o.t=o.next;o.n+=o.up?1:-1;if(o.exit===null&&(o.n/o.N<.1||o.n/o.N>.4))o.exit=o.t;schedule(o)}
 return o.n/o.N;
}
