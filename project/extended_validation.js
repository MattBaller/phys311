import {World,Body,Vec2,SCENES,mulberry32} from './engine/World.js';
import {NewtonGravity,QuadraticDrag} from './engine/Forces.js';
import {resolvePair} from './engine/Collisions.js';
const dt=1/240;
function orbit(method,stress=false){
 const w=new World({dt,integrator:method});
 const v=stress?.12:.25;
 w.add(new Body({pos:new Vec2(-2,0),vel:new Vec2(.1,v),radius:.01}));
 w.add(new Body({pos:new Vec2(2,0),vel:new Vec2(.1,-v),radius:.01}));
 w.addForce(new NewtonGravity(1,0));
 const L=()=>w.bodies.reduce((s,b)=>s+b.mass*b.pos.cross(b.vel)+b.I*b.omega,0);
 const E=w.mechanical(), P=w.momentum(), A=L(); let de=0,dp=0,dl=0,r=Infinity;
 for(let i=0;i<28800;i++){w.step(dt);de=Math.max(de,Math.abs((w.mechanical()-E)/E));dp=Math.max(dp,w.momentum().sub(P).len()/P.len());dl=Math.max(dl,Math.abs((L()-A)/A));r=Math.min(r,w.bodies[0].pos.sub(w.bodies[1].pos).len());}
 console.log('orbit',method,stress,{E,P:P.len(),A,de,dp,dl,r,collisions:w.collisions,steps:w.steps});
}
for(const m of ['euler','ec','verlet'])orbit(m);orbit('verlet',true);
for(const h of [1/60,1/120,1/240,1/480]){
 const w=SCENES.conservativeLauncher({dt:h,integrator:'verlet',restitution:.4}).world;
 const b=w.bodies[0];b.locked=false;b.vel.set(22,3);w.markReference();let err=0;
 for(let i=0;i<Math.round(10/h);i++){w.step(h);err=Math.max(err,Math.abs(w.driftE()));}
 console.log('tower',h,{err,collisions:w.collisions,wallHits:w.wallHits,defeated:w.bodies.filter(b=>b.defeated).length});
}
const w=new World({dt,integrator:'verlet'});const b=w.add(new Body({pos:new Vec2(0,0),vel:new Vec2(10,0),mass:1}));w.addForce(new QuadraticDrag(.1));const E=w.mechanical();let work=0;
for(let i=0;i<1200;i++){const p=.1*b.vel.len()**3;w.step(dt);work+=.5*(p+.1*b.vel.len()**3)*dt;}
console.log('drag',{loss:E-w.mechanical(),work,ledger:w.dissipated,analytic:50-.5*(10/(1+.1*10*5))**2,velocity:b.vel.x});
const rnd=mulberry32(12345);let dp=0,inc=0,fail=0;
for(let i=0;i<1000;i++){const a=new Body({pos:new Vec2(0,0),vel:new Vec2(2+8*rnd(),4*rnd()-2),mass:.5+4*rnd(),radius:.5});const b=new Body({pos:new Vec2(.99,0),vel:new Vec2(-2-8*rnd(),4*rnd()-2),mass:.5+4*rnd(),radius:.5});const p=a.momentum().add(b.momentum()),k=a.kinetic()+b.kinetic();const hit=resolvePair(a,b,rnd());const d=a.momentum().add(b.momentum()).sub(p).len()/(a.mass*10+b.mass*10);const q=a.kinetic()+b.kinetic()-k;dp=Math.max(dp,d);inc=Math.max(inc,q);if(!hit||d>1e-12||q>1e-10)fail++;}console.log('random collisions',{dp,inc,fail});
