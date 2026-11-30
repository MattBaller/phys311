// Run: node project/benchmark.js
import { performance } from 'node:perf_hooks';
import { World, Body, Vec2 } from './engine/World.js';
const dt = 1/240, budget = 1000*dt;
function build(n, iterations) {
  const w = new World({dt, integrator:'verlet', solverIterations:iterations, useHash:false});
  for(let i=0;i<n;i++) w.add(new Body({pos:new Vec2(2*(i%20),2*Math.floor(i/20)),radius:.25,mass:1}));
  return w;
}
console.log('Physics-only, stationary separated circles, no forces; median of 3 batches of 120 steps');
for(const iterations of [1,16]) {
  console.log(`Solver iterations: ${iterations}; real-time budget ${budget.toFixed(3)} ms/step`);
  console.log('Bodies | pairs/iteration | ms/step | steps/s | real-time factor');
  for(const n of [12,25,50,100,200,400]) {
    const w=build(n,iterations);
    for(let i=0;i<30;i++) w.step(dt);
    const times=[];
    for(let k=0;k<3;k++) {
      const start=performance.now();
      for(let i=0;i<120;i++) w.step(dt);
      times.push((performance.now()-start)/120);
    }
    const ms=times.sort((a,b)=>a-b)[1];
    console.log(`${n} | ${n*(n-1)/2} | ${ms.toFixed(4)} | ${(1000/ms).toFixed(1)} | ${(budget/ms).toFixed(3)}x`);
  }
}
