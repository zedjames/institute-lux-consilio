import assert from 'node:assert/strict';
import {BA,BR,N,EA,jacobi,mixBank,scattering,unitarity,svdProbe,difference,state,norm,apply,sub,bankProbe,packetIntegral,sample} from '../assets/js/ch-observatory-model.mjs';
for(const B of [BA,BR,mixBank(.37)]){const e=jacobi(B);for(let i=0;i<N;i++)for(let j=0;j<N;j++){let x=0;for(let k=0;k<N;k++)x+=e.vectors[i][k]*e.values[k]*e.vectors[j][k];assert.ok(Math.abs(x-B[i][j])<1e-10)}}
for(const gamma of [.12,.65,1.4])for(const lambda of [0,.7,2])for(const E of [-4,0,1.2,4])for(const d of [0,.3,1]){
 const p={lambda,center:.2,gamma,energy:E,bandwidth:.4},e=jacobi(mixBank(d)),psi=state(0,3,.41,1.7),s=sample(E,p,e,psi);
 assert.ok(unitarity(s.a.S)<1e-10&&unitarity(s.b.S)<1e-10);
 assert.ok(Math.abs(norm(s.ya)-1)<1e-10&&Math.abs(norm(s.yb)-1)<1e-10);
 const sv=svdProbe(s.D);assert.ok(Math.abs(norm(apply(s.D,sv.witness))-sv.largest)<1e-7);
 assert.ok(s.dist<=sv.largest+1e-8);
 if(d===0||lambda===0)assert.ok(s.frob<1e-10);
}
const invisible=state(4,0,0,0),p={lambda:1,center:0,gamma:.5,energy:.1,bandwidth:.5},e=jacobi(BR);
assert.deepEqual(bankProbe(BR,invisible),{cubic:0,contact:0,pairNorm:1});
const red=scattering(.2,1,0,.5,e);assert.ok(norm(apply(red.S,invisible).map((z,i)=>sub(z,invisible[i])))<1e-12);
const q=packetIntegral(p,e,state(0,3,.4,2));assert.ok(Math.abs(q.a.reduce((x,y)=>x+y)-1)<1e-10&&Math.abs(q.b.reduce((x,y)=>x+y)-1)<1e-10);
console.log('Continuum benchmark: bank eigensystems, exact phase factors, unitarity, maximizing probe, invisible pair, packet normalization passed.');
