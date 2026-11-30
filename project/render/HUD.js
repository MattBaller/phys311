// HUD.js — the honesty instrument. Reports drift against a reference captured
// ONCE at scene build time. If you recompute E0 every frame you will always
// read 0.000% and learn nothing (see Exam Q22).
export class HUD {
  constructor(el) { this.el = el; this.fps = 60; this._last = null; }

  tick(now) {
    if (this._last !== null) {
      const inst = 1000 / Math.max(1e-6, now - this._last);
      this.fps = this.fps * 0.9 + inst * 0.1;
    }
    this._last = now;
  }

  update(world, { substeps = 0, paused = false, cursor = null } = {}) {
    const dE = world.driftE();
    const dP = world.driftP();
    const validE = Math.abs(world.E0) >= 1e-12 && Number.isFinite(dE);
    const expectE = world.momentumConserved && !world.pointer?.active;
    const orbital = world.forces.some(f => f.constructor.name === 'NewtonGravity');
    const lengthUnit = orbital ? 'LU' : 'm';
    const energyUnit = orbital ? 'EU' : 'J';
    const absoluteP = world.p0.len() < 1e-12;
    const bad = Math.abs(dE) > 0.01;

    const expectP = world.momentumConserved &&
        !(world.pointer && world.pointer.active);

    const badP = expectP && dP > 1e-6;
    // Track the grabbed projectile, otherwise the most recently unlocked
    // projectile in launch order. In test mode track the first movable body.
    const projectiles = world.bodies.filter(b => b.tag === 'projectile' && !b.destroyed);
    const grabbed = world.pointer?.grabbed;
    const tracked = projectiles.includes(grabbed) ? grabbed
      : [...projectiles].reverse().find(b => !b.locked)
        ?? projectiles[0] ?? world.bodies.find(b => !b.fixed && !b.destroyed);
    const position = tracked ? `(${tracked.pos.x.toFixed(3)}, ${tracked.pos.y.toFixed(3)}) ${lengthUnit}` : 'n/a';
    const speed = tracked ? `${Math.hypot(tracked.vel.x, tracked.vel.y).toFixed(3)} ${lengthUnit}/s` : 'n/a';
    const bodyLabel = tracked ? (projectiles.includes(tracked)
      ? `projectile ${projectiles.indexOf(tracked) + 1}` : 'first movable body') : 'no body';
    this.el.innerHTML = `
      <span class="k">t</span><span class="v">${world.time.toFixed(3)} s</span>
      <span class="k">steps</span><span class="v">${world.steps}</span>
      <span class="k">bodies</span><span class="v">${world.bodies.length}</span>
      <span class="k" title="${bodyLabel}">Position</span><span class="v" title="${bodyLabel}">${position}</span>
      <span class="k" title="${bodyLabel}">Speed</span><span class="v" title="${bodyLabel}">${speed}</span>
      <span class="k">KE</span><span class="v">${world.kinetic().toFixed(3)} ${energyUnit}</span>
      <span class="k">PE</span><span class="v">${world.potential().toFixed(3)} ${energyUnit}</span>
      <span class="k">E mech</span><span class="v">${world.mechanical().toFixed(3)} ${energyUnit}</span>
      <span class="k">E ledger</span><span class="v">${(world.inelastic + world.dissipated).toFixed(3)} ${energyUnit}</span>
      <span class="k">&Delta;E/E&#8320;</span>
      <span class="v ${!validE ? 'na' : bad ? 'bad' : 'ok'}" title="${expectE ? 'Conservation diagnostic' : 'Deviation from initial energy ledger; external work possible'}">${validE ? `${(dE * 100).toFixed(3)} %` : 'n/a (zero reference)'}</span>
      <span class="k">&Delta;p/p&#8320;</span>
      <span class="v ${absoluteP ? 'na' : badP ? 'bad' : (expectP ? 'ok' : 'na')}" title="${expectP ? 'isolated system: must hold' : 'external forces present: not expected to hold'}">${absoluteP ? 'n/a (zero reference)' : dP.toExponential(2) + (expectP ? '' : ' n/a')}</span>
      ${absoluteP ? `<span class="k">|&Delta;p|</span><span class="v ${badP ? 'bad' : (expectP ? 'ok' : 'na')}" title="Absolute momentum deviation; initial momentum is approximately zero">${dP.toExponential(2)} ${orbital ? 'MU·LU/s' : 'kg·m/s'}${expectP ? '' : ' n/a'}</span>` : ''}
      <span class="k">Conservation</span><span class="v na">${expectE && expectP ? 'Expected' : 'Not expected (external effects)'}</span>
      <span class="k">cursor</span>
      <span class="v">${cursor ? `x ${cursor[0].toFixed(2)}, y ${cursor[1].toFixed(2)} ${lengthUnit}` : 'beyond bounds'}</span>
      <span class="k">fps</span><span class="v">${this.fps.toFixed(0)}</span>
      <span class="k">sub/frame</span><span class="v">${substeps}${paused ? ' (paused)' : ''}</span>`;
    // Screen readers: announce only the physics honesty numbers, not fps.
    this.el.setAttribute('aria-label',
      `time ${world.time.toFixed(1)} seconds, ${validE ? `energy deviation ${(dE*100).toFixed(2)} percent` : 'relative energy deviation undefined'}, conservation ${expectE && expectP ? 'expected' : 'not expected'}`);
  }
}
