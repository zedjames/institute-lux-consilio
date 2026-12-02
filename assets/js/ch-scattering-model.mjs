// Independent exact translation teaching model and display-only interval arithmetic.
// No private gravitational coefficients or simulated gravitational amplitudes.
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function packet(x,t,g){const tau=t+7,y=x-tau,angle=g*(Math.tanh(x)-Math.tanh(y));const rho=Math.exp(-(((y+7)/.9)**2))/(.9*Math.sqrt(Math.PI));return [rho*Math.cos(angle)**2,rho*Math.sin(angle)**2,rho]}
export function waveError(t,g,x=0){const a=g*(Math.tanh(x+t)-(t<0?-1:1));return 2*Math.abs(Math.sin(a/2))}
export const scatterProbability=g=>Math.sin(2*g)**2;
export const normalizedDominance=x=>({linear:x,quadratic:x*x,strict:x>0&&x<1});
export const overlap=(a,b,width=1)=>Math.max(0,Math.min(a+width,b+width)-Math.max(a,b));
