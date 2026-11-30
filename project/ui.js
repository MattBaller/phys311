
// Controls.js — binds the simplified control panel to the simulation state.

export class Controls {
  constructor(state, { onChange, onRebuild, onAction }) {
    this.state = state;
    this.onChange = onChange;
    this.onRebuild = onRebuild;
    this.onAction = onAction;

    this._wire();
    this.syncToDOM();
  }

  $(id) {
    return document.getElementById(id);
  }

  _wire() {
    const s = this.state;


    // Level selector: rebuild only when the selected scene changes.
    this.$('scene')?.addEventListener('change', e => {
      if (s.scene === e.target.value) return;
      s.scene = e.target.value;
      this.onRebuild();
    });

    // Integrator selector
    this.$('integrator')?.addEventListener('change', e => {
     s.integrator = e.target.value;
      this.onRebuild();
    });
    
    // Timestep slider
    this.$('dt')?.addEventListener('input', e => {
      s.dt = parseFloat(e.target.value);

    this.$('dt-out').textContent =
        `${s.dt.toFixed(3)} s`;

     this.onChange();
    });

// Simulation speed slider
this.$('speed')?.addEventListener('input', e => {
  s.speed = parseFloat(e.target.value);
  this.$('speed-out').textContent = `${s.speed.toFixed(2)}×`;
  this.onChange();
});

// Physics parameter sliders
for (const id of ['G', 'restitution', 'drag']) {
  this.$(id)?.addEventListener('input', e => {
    s[id] = parseFloat(e.target.value);

    const precision = id === 'G' ? 2 : id === 'restitution' ? 2 : 3;
    this.$(`${id}-out`).textContent = s[id].toFixed(precision);

    this.onChange();
  });
}

// Visualization toggles
for (const [id, key] of [
  ['show-force', 'showForce'],
  ['show-velocity', 'showVelocity'],
  ['show-trails', 'showTrails']
]) {
  this.$(id)?.addEventListener('change', e => {
    s[key] = e.target.checked;
    this.onChange();
  });
}

    // Simulation buttons
    for (const [id, act] of [
      ['btn-play', 'togglePause'],
      ['btn-step', 'stepOnce'],
      ['btn-reset', 'reset'],
      ['btn-link', 'copyLink']
    ]) {
      this.$(id)?.addEventListener('click', () => {
        this.onAction(act);
      });
    }
  }

  // Synchronize the selected integrator with the simulation state.
  syncToDOM() {
    const scene = this.$('scene');
    if (scene) scene.value = this.state.scene;
    const G = this.$('G');
    if (G) G.disabled = this.state.scene !== 'spaceLauncher';
    const restitution = this.$('restitution');
    if (restitution) restitution.disabled = this.state.scene === 'conservative';

    const integrator = this.$('integrator');

    if (integrator) {
      integrator.value = this.state.integrator;
    }
    
// Timestep and simulation speed
    for (const [id, key, precision, suffix] of [
      ['dt', 'dt', 3, ' s'],
      ['speed', 'speed', 2, '×']
    ]) {
      const slider = this.$(id);
      const output = this.$(`${id}-out`);

      if (slider) slider.value = this.state[key];

      if (output) {
        output.textContent =
          this.state[key].toFixed(precision) + suffix;
      }
    }

    for (const [id, key] of [
  ['show-force', 'showForce'],
  ['show-velocity', 'showVelocity'],
  ['show-trails', 'showTrails']
]) {
  const checkbox = this.$(id);
  if (checkbox) checkbox.checked = this.state[key];
}

    for (const id of ['G', 'restitution', 'drag']) {
  const slider = this.$(id);
  const output = this.$(`${id}-out`);

  if (slider) slider.value = id === 'restitution' && this.state.scene === 'conservative' ? 1 : this.state[id];

  if (output) {
    const precision = id === 'G' ? 2 : id === 'restitution' ? 2 : 3;
    output.textContent = (id === 'restitution' && this.state.scene === 'conservative' ? 1 : id === 'G' && this.state.scene === 'conservative' ? 1 : this.state[id]).toFixed(precision);
  }
}
  }

  setPlayLabel(paused) {
    const button = this.$('btn-play');

    if (!button) return;

    button.textContent = paused ? '▶ Play' : '⏸ Pause';
    button.setAttribute('aria-pressed', String(!paused));
  }
  
}






// StateURL.js — encode the control-panel state into the URL hash so a student
// can send a link that reproduces the EXACT configuration they are asking about.
// Deliberately tiny and human-readable: no base64, no JSON blob.
export const StateURL = {
  encode(s) {
    const p = new URLSearchParams();
    p.set('scene', s.scene);
    p.set('int',   s.integrator);
    p.set('dt',    String(s.dt));
    p.set('e',     String(s.restitution));
    p.set('G',     String(s.G));
    p.set('drag',  String(s.drag));
    p.set('speed', String(s.speed));
    for (const k of ['showTrails', 'showForce', 'showVelocity', 'spawnMode'])
      if (typeof s[k] === 'boolean') p.set(k, String(s[k]));
    return '#' + p.toString();
  },

  decode(hash, defaults) {
    const p = new URLSearchParams((hash || '').replace(/^#/, ''));
    const num = (k, d) => {
      const v = parseFloat(p.get(k));
      return Number.isFinite(v) && (k !== 'dt' || v > 0) && (k !== 'speed' || v >= 0) ? v : d;
    };
    return {
      scene:       p.get('scene') || defaults.scene,
      integrator:  p.get('int') === 'eulerCromer' ? 'ec' : (['euler', 'ec', 'verlet'].includes(p.get('int')) ? p.get('int') : defaults.integrator),
      dt:          num('dt',    defaults.dt),
      restitution: num('e',     defaults.restitution),
      G:           num('G', defaults.G),
      drag:        num('drag',  defaults.drag),
      speed:       num('speed', defaults.speed),
      ...Object.fromEntries(['showTrails', 'showForce', 'showVelocity', 'spawnMode'].map(k => [k, p.get(k) === 'true' ? true : p.get(k) === 'false' ? false : defaults[k]]))
    };
  },

  write(s) {
    // replaceState, not location.hash: no history entry per slider nudge.
    if (typeof history !== 'undefined' && history.replaceState)
      history.replaceState(null, '', StateURL.encode(s));
  }
};
