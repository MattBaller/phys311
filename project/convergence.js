// convergence.js — no canvas, no rendering, pure physics.
// Possible ONLY because nothing in engine/ mentions ctx or document.
import { SCENES } from "./engine/World.js";

function runTo(tEnd, dt) {

  const state = {
  dt: dt,
  integrator: "verlet",
  restitution: 0.4,
  G: 1,
  drag: 0,
  speed: 1
  };

  const { world } = SCENES.traditionalLauncher(state);          // identical initial conditions
  const projectile = world.bodies[0];                           // Launch the first projectile with identical initial conditions.

  projectile.locked = false;
  projectile.vel.set(8, 10);

  world.markReference();

  const n = Math.round(tEnd / dt);
  for (let i = 0; i < n; i++) world.step(dt);
  return world;                        // measure whatever you like
}

console.log("dt (s)     Position X     Position Y     Energy");

for (const dt of [1/60, 1/120, 1/240, 1/480]) {
  const w = runTo(1.0, dt);

  console.log(
    dt.toFixed(5),
    w.bodies[0].pos.x.toFixed(8),
    w.bodies[0].pos.y.toFixed(8),
    w.energy().toFixed(8)
  );
}
// Variable-acceleration orbit: four test steps and a much finer reference.
import { World, Body, Vec2 } from './engine/World.js';
import { NewtonGravity } from './engine/Forces.js';
function orbit(dt, integrator) {
  const w = new World({dt, integrator});
  const b = w.add(new Body({pos:new Vec2(-2,0),vel:new Vec2(0,.25),mass:1}));
  w.add(new Body({pos:new Vec2(2,0),vel:new Vec2(0,-.25),mass:1}));
  w.addForce(new NewtonGravity(1,0));
  for(let i=0;i<Math.round(20/dt);i++) w.step(dt);
  return b.pos;
}
const ref=orbit(1/7680,'verlet');
for(const method of ['euler','ec','verlet']) {
  console.log('\n'+method+' | dt | x | y | error | ratio | order');
  let previous;
  for(const dt of [1/60,1/120,1/240,1/480]) {
    const p=orbit(dt,method), error=p.sub(ref).len(), ratio=previous/error;
    console.log(dt.toPrecision(8),p.x.toFixed(10),p.y.toFixed(10),error.toExponential(8),previous===undefined?'--':ratio.toFixed(5),previous===undefined?'--':Math.log2(ratio).toFixed(5));
    previous=error;
  }
}
console.log('Reference (dt=1/7680):',ref);
