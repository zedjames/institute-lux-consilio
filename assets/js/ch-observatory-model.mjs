// Independent five-channel separable continuum benchmark, version 1.
// B is declared below. No original gravitational coefficient is included.
// H0 = multiplication by E on L2(R; C^5), Jc = f(E)c,
// |f(E)|^2 = gamma/[pi((E-center)^2+gamma^2)].
// M(z) = (z-center+i gamma)^-1 I for Im z > 0.
// S(E) = (I-M(E-i0)lambda B)(I-M(E+i0)lambda B)^-1.
export const N=5;
export const LABELS=['1:+','1:−','2:++','2:sym','2:−−'];
export const COLORS=['#7bdcca','#8bb9ee','#f0c783','#d9a5de','#f4a39a'];
export const BA=[[0,0,.82,-.31,.46],[0,0,.27,.70,-.34],[.82,.27,.38,.22,.19],[-.31,.70,.22,-.57,-.28],[.46,-.34,.19,-.28,.44]];
export const BR=[[0,0,.60,-.64,0],[0,0,.51,.39,0],[.60,.51,.76,-.32,0],[-.64,.39,-.32,-.14,0],[0,0,0,0,0]];
export const C=(r=0,i=0)=>[r,i];
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
export const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]];
export const scale=(a,s)=>[a[0]*s,a[1]*s];
export const conj=a=>[a[0],-a[1]];
export const abs2=a=>a[0]*a[0]+a[1]*a[1];
export const abs=a=>Math.sqrt(abs2(a));
export const div=(a,b)=>scale(mul(a,conj(b)),1/abs2(b));
export const phase=a=>Math.atan2(a[1],a[0]);
export const cis=t=>[Math.cos(t),Math.sin(t)];
export const zeros=n=>Array.from({length:n},()=>C());
export const eye=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?1:0));
export const norm=x=>Math.sqrt(x.reduce((s,z)=>s+abs2(z),0));
export const inner=(x,y)=>x.reduce((s,z,i)=>add(s,mul(conj(z),y[i])),C());
export const apply=(M,x)=>M.map(r=>r.reduce((s,z,j)=>add(s,mul(z,x[j])),C()));
export const difference=(A,B)=>A.map((r,i)=>r.map((z,j)=>sub(z,B[i][j])));
export const frobenius=A=>Math.sqrt(A.flat().reduce((s,z)=>s+abs2(z),0));
export function mixBank(delta){return BA.map((r,i)=>r.map((v,j)=>v+delta*(BR[i][j]-v)))}
export function jacobi(A,tol=1e-13){
 const n=A.length,a=A.map(r=>r.slice()),v=eye(n);
 for(let it=0;it<100*n*n;it++){
  let p=0,q=1,m=0;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(Math.abs(a[i][j])>m){m=Math.abs(a[i][j]);p=i;q=j}
  if(m<tol)break;
  const t=.5*Math.atan2(2*a[p][q],a[q][q]-a[p][p]),c=Math.cos(t),s=Math.sin(t),app=a[p][p],aqq=a[q][q],apq=a[p][q];
  for(let i=0;i<n;i++)if(i!==p&&i!==q){const x=a[i][p],y=a[i][q];a[i][p]=a[p][i]=c*x-s*y;a[i][q]=a[q][i]=s*x+c*y}
  a[p][p]=c*c*app-2*c*s*apq+s*s*aqq;a[q][q]=s*s*app+2*c*s*apq+c*c*aqq;a[p][q]=a[q][p]=0;
  for(let i=0;i<n;i++){const x=v[i][p],y=v[i][q];v[i][p]=c*x-s*y;v[i][q]=s*x+c*y}
 }
 const order=Array.from({length:n},(_,i)=>i).sort((i,j)=>a[i][i]-a[j][j]);
 return {values:order.map(i=>a[i][i]),vectors:v.map(r=>order.map(i=>r[i]))}
}
export function scattering(E,lambda,center,gamma,eig){
 const x=E-center;
 // Scalar phase factor with no singular real-energy denominator for gamma>0.
 const vals=eig.values.map(b=>{const u=lambda*b;return div(mul(C(x-u,-gamma),C(x,gamma)),mul(C(x-u,gamma),C(x,-gamma)))});
 const S=Array.from({length:N},(_,i)=>Array.from({length:N},(_,j)=>vals.reduce((z,s,k)=>add(z,scale(s,eig.vectors[i][k]*eig.vectors[j][k])),C())));
 return {S,values:vals}
}
export function unitarity(S){
 let sum=0;for(let i=0;i<N;i++)for(let j=0;j<N;j++){let z=C(i===j?-1:0);for(let k=0;k<N;k++)z=add(z,mul(conj(S[k][i]),S[k][j]));sum+=abs2(z)}return Math.sqrt(sum)
}
export function svdProbe(D){
 // Hermitian Gram -> real symmetric 2N representation. Singular values
 // repeat twice. Top eigenvector gives a complex maximizing probe.
 const H=Array.from({length:N},(_,i)=>Array.from({length:N},(_,j)=>D.reduce((s,r)=>add(s,mul(conj(r[i]),r[j])),C())));
 const R=Array.from({length:2*N},(_,i)=>Array.from({length:2*N},(_,j)=>{const z=H[i%N][j%N];return i<N&&j>=N?-z[1]:i>=N&&j<N?z[1]:z[0]}));
 const e=jacobi(R,1e-14),k=2*N-1;let witness=Array.from({length:N},(_,i)=>C(e.vectors[i][k],e.vectors[i+N][k]));
 const w=norm(witness);witness=witness.map(z=>scale(z,1/w));
 const sv=Array.from({length:N},(_,i)=>Math.sqrt(Math.max(0,(e.values[2*i]+e.values[2*i+1])/2))).reverse();
 return {sv,witness,largest:sv[0]}
}
export function state(i,j,mix,phi){let v=zeros(N);v[i]=C(Math.sqrt(1-mix));v[j]=add(v[j],scale(cis(phi),Math.sqrt(mix)));const n=norm(v);return n>1e-12?v.map(z=>scale(z,1/n)):zeros(N).map((z,k)=>k===i?C(1):z)}
export function bankProbe(B,psi){let a=0,c=0;for(let i=0;i<2;i++){let z=C();for(let j=2;j<N;j++)z=add(z,scale(psi[j],B[i][j]));a+=abs2(z)}for(let i=2;i<N;i++){let z=C();for(let j=2;j<N;j++)z=add(z,scale(psi[j],B[i][j]));c+=abs2(z)}return {cubic:Math.sqrt(a),contact:Math.sqrt(c),pairNorm:Math.sqrt(psi.slice(2).reduce((s,z)=>s+abs2(z),0))}}
export const EA=jacobi(BA);
export function sample(E,p,eig,psi){const a=scattering(E,p.lambda,p.center,p.gamma,EA),b=scattering(E,p.lambda,p.center,p.gamma,eig),D=difference(b.S,a.S),ya=apply(a.S,psi),yb=apply(b.S,psi);return {a,b,D,ya,yb,dist:norm(yb.map((z,i)=>sub(z,ya[i]))),frob:frobenius(D)}}
export function packetIntegral(p,eig,psi,count=241){
 // Truncated Gaussian spectral packet, renormalized over its displayed
 // interval [E0-5sigma,E0+5sigma]; trapezoidal quadrature, not certified.
 const outA=Array(N).fill(0),outB=Array(N).fill(0);let weight=0,dist2=0,over=C();
 const lo=p.energy-5*p.bandwidth,hi=p.energy+5*p.bandwidth,step=(hi-lo)/(count-1);
 for(let k=0;k<count;k++){const E=lo+k*step,w=Math.exp(-.5*((E-p.energy)/p.bandwidth)**2)*(k===0||k===count-1?.5:1);const v=sample(E,p,eig,psi);weight+=w;dist2+=w*v.dist*v.dist;over=add(over,scale(inner(v.ya,v.yb),w));for(let j=0;j<N;j++){outA[j]+=w*abs2(v.ya[j]);outB[j]+=w*abs2(v.yb[j])}}
 return {lo,hi,count,a:outA.map(v=>v/weight),b:outB.map(v=>v/weight),dist:Math.sqrt(dist2/weight),overlap:scale(over,1/weight)}
}
