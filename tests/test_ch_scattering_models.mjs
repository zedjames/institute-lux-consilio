import assert from 'node:assert/strict';
import {packet,waveError,scatterProbability,normalizedDominance,overlap} from '../assets/js/ch-scattering-model.mjs';
for(const t of [-7,-3,0,3,7])for(const x of [-3,0,3])for(const g of [0,.65,2]){
 const [a,b,r]=packet(x,t,g);assert.ok(a>=0&&b>=0&&Math.abs(a+b-r)<1e-12);
 if(t===-7||g===0)assert.equal(b,0);
}
assert.ok(waveError(8,.65)<waveError(1,.65));
assert.ok(waveError(-8,.65)<waveError(-1,.65));
assert.equal(scatterProbability(0),0);assert.ok(Math.abs(scatterProbability(Math.PI/4)-1)<1e-12);
assert.equal(normalizedDominance(.5).strict,true);assert.equal(normalizedDominance(0).strict,false);assert.equal(normalizedDominance(1).strict,false);assert.equal(overlap(0,1),0);assert.equal(overlap(0,.5),.5);
console.log('CH teaching-model probability, finite-time wave convergence, normalized inequality and interval support verified.');
