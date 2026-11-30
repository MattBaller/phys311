import { World, Body, Vec2 } from './engine/World.js';
console.log('DT | speed | travel/step | collision | final vx');
for (const dt of [1/60,1/120,1/240,1/480]) {
 for (const speed of [10,30,60,120,240,480,960]) {
  const w = new World({dt,integrator:'verlet',restitution:1});
  const a=w.add(new Body({pos:new Vec2(-3,0),vel:new Vec2(speed,0),mass:1,radius:.5}));
  w.add(new Body({pos:new Vec2(0,0),mass:1,radius:.5,fixed:true}));
  for(let i=0;i<Math.ceil((6/speed)/dt)+2;i++) w.step(dt);
  console.log(`${dt.toFixed(7)} | ${speed} | ${(speed*dt).toFixed(4)} | ${w.collisions>0?'HIT':'MISSED'} | ${a.vel.x.toFixed(3)}`);
 }
}
