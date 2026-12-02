import assert from 'node:assert/strict';
import {REF,REF_CHI,environment,rates,potential,createEnsemble,observe,advance,radial,ringEvolution,rateIntegrals,rowSums,comparison,countProcess,advanceCount,bandProbability} from '../assets/js/kinetic-models.mjs';
const approx=(x,y,e=1e-9)=>assert.ok(Math.abs(x-y)<e,[x,y]);
for(const q of [.01,.2,.71])for(let z=0;z<4;z++){const U=[2,4,.5,1];approx(rates(q,z,U)[0]*rates(q,(z+1)%4,U)[1],1)}
for(let i=0;i<3;i++){const e=createEnsemble(i,128);for(let j=0;j<300;j++)advance(e);const o=observe(e);approx(o.P.reduce((a,b)=>a+b),1);approx(o.l+o.r+o.P[1]+o.P[2],4);approx(o.chi,o.r+o.P[2]);approx(o.a+o.d,2);assert.ok(e.q.every(q=>q>=0&&q<1)&&e.p.every(Number.isFinite));assert.ok(o.J.every(Number.isFinite));}
for(const r of [.1,.3,.43,.55,.83,.98]){approx(radial(r,0,true),r);assert.ok(radial(r,80)<1e-9);if(r<.43)assert.ok(radial(r,80,true)<1e-9);else if(r>.43)approx(radial(r,80,true),.83,1e-9)}
for(let t of [0,.1,1,10]){const [F,B]=rateIntegrals(t);const p=ringEvolution([.8,.1,.05,.05],F,B);approx(p.reduce((a,b)=>a+b),1);assert.ok(p.every(v=>v>=-1e-12))}
assert.ok(rowSums.every(s=>s<499/500));assert.ok(Math.max(...comparison([1,1,1],2000))<(499/500)**2000+1e-10);
for(const N of [10,100,1000]){const o=countProcess(N);for(let i=0;i<100;i++){let v=advanceCount(o,i/10);assert.ok(v>=0&&v<=1)}assert.ok(bandProbability(N)>=0&&bandProbability(N)<=1)}
console.log('Kinetic mathematical instruments: source rate reciprocity, conserved coordinates, finite numerical samples, exact teaching flows, matrix threshold and event clock verified.');
