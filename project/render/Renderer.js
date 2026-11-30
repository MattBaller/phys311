// Renderer.js — draws a World. Reads the world, never mutates it.
export class Renderer {
  constructor(canvas, camera) {
    this.canvas = canvas;
    this.ctx    = canvas.getContext('2d');
    this.cam    = camera;
    this.dpr    = 1;
    this.showTrails = true;
    this.showForce = false;
    this.showVelocity = false;
    this.trails = new Map();             // body.id -> array of [x,y]
    this.maxTrail = 160;
    this.reducedMotion = false;
  }

  // Handle Retina / high-DPI screens: back the canvas with more device pixels
  // than CSS pixels, then scale the context once so all drawing stays in CSS units.
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    this.canvas.width  = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.dpr = dpr;
    this.cam.resize(w, h);
  }

  clearTrails() { this.trails.clear(); }

  drawVector(body, vector, color, scale = 1) {
  const ctx = this.ctx;
  const cam = this.cam;

  const start = cam.toScreen(body.pos.x, body.pos.y);

  const end = cam.toScreen(
    body.pos.x + vector.x * scale,
    body.pos.y + vector.y * scale
  );

  const dx = end[0] - start[0];
  const dy = end[1] - start[1];

  const angle = Math.atan2(dy, dx);
  const head = 8;

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(...start);
  ctx.lineTo(...end);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(...end);
  ctx.lineTo(
    end[0] - head * Math.cos(angle - Math.PI / 6),
    end[1] - head * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    end[0] - head * Math.cos(angle + Math.PI / 6),
    end[1] - head * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();
}


  recordTrails(world) {
    if (!this.showTrails || this.reducedMotion) return;
    for (const b of world.bodies) {
      if (b.fixed || b.locked) continue;
      if (!this.trails.has(b.id)) this.trails.set(b.id, []);
      const t = this.trails.get(b.id);
      // Keep only distinct positions; stationary bodies add no trail points.
      const last = t[t.length - 1];
      if (last && Math.hypot(b.pos.x - last[0], b.pos.y - last[1]) < 1e-6) continue;
      t.push([b.pos.x, b.pos.y]);
      if (t.length > this.maxTrail) t.shift();
    }
  }

  draw(world, { grabbed = null } = {}) {
    const ctx = this.ctx, cam = this.cam;
    ctx.clearRect(0, 0, cam.w, cam.h);

    if (world.bounds) this._bounds(world.bounds);

    if (this.showTrails && !this.reducedMotion) {
      ctx.lineWidth = 1.5;
      for (const b of world.bodies) {
        const t = this.trails.get(b.id);
        if (!t || t.length < 2) continue;
        ctx.strokeStyle = b.color + '66';
        ctx.beginPath();
        t.forEach(([x, y], i) => {
          const [px, py] = cam.toScreen(x, y);
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        });
        ctx.stroke();
      }
    }

    for (const f of world.forces)
      if (f.constructor.name === 'Spring' && f.enabled) {
        const [ax, ay] = cam.toScreen(f.a.pos.x, f.a.pos.y);
        const [bx, by] = cam.toScreen(f.b.pos.x, f.b.pos.y);
        ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      }

    
    this._aimGuide(world);

// ---------- Draw bodies ----------

for (const b of world.bodies) {

  const [px, py] = cam.toScreen(b.pos.x, b.pos.y);

  ctx.save();

  // Move drawing origin to center of mass
  ctx.translate(px, py);

  ctx.fillStyle = b.defeated ? '#555555' : b.color;

  ctx.beginPath();

  if (b.shape === 'rectangle') {

    // Rotate rectangle to its current orientation
    ctx.rotate(-(b.angle ?? 0));

    // Convert dimensions from meters to pixels
    const width = b.width * cam.scale;
    const height = b.height * cam.scale;

    // Rectangle centered at its center of mass
    ctx.rect(
      -width / 2,
      -height / 2,
      width,
      height
    );

  } else {

    // Original circular bodies
    const r = Math.max(2.5, b.radius * cam.scale);

    ctx.arc(0, 0, r, 0, Math.PI * 2);
  }

  // Fill body
  ctx.fill();

  // Body outlines
  if (b === grabbed) {

    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

  } else if (b.fixed) {

    ctx.lineWidth = 2;
    ctx.strokeStyle = '#333333';
    ctx.stroke();

  } else if (b.shape === 'rectangle') {

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#654321';
    ctx.stroke();
  }

  // Restore original drawing coordinates
  ctx.restore();
}


// Velocity vectors
if (this.showVelocity) {
  for (const b of world.bodies) {
    this.drawVector(b, b.vel, '#00ccff', 0.1);
  }
}

// Force vectors
if (this.showForce) {
  for (const b of world.bodies) {
    this.drawVector(b, b.force, '#ff9f43', 10);
  }
}

  
    this._scaleBar(world);
  }

  // Uniform gravity: analytical free flight. Space: directional guide.
  _aimGuide(world) {
    const pointer = world.pointer;
    const b = pointer?.grabbed;
    if (!pointer?.active || !pointer.slingshotMode ||
        !b || !b.locked || b.tag !== 'projectile') return;
    const dx = b.pos.x - pointer.target.x;
    const dy = b.pos.y - pointer.target.y;
    const length = Math.hypot(dx, dy);
    if (!Number.isFinite(length) || length < 1e-6) return;
    const gravity = world.forces.find(f => f.constructor.name === 'UniformGravity' && f.enabled);
    if (gravity) {
      this._ballisticGuide(world, b, dx, dy, length, gravity.g);
      return;
    }
    const ctx = this.ctx, cam = this.cam;
    const start = cam.toScreen(b.pos.x, b.pos.y);
    const direction = cam.toScreen(b.pos.x + dx / length, b.pos.y + dy / length);
    const sx = direction[0] - start[0], sy = direction[1] - start[1];
    const norm = Math.hypot(sx, sy);
    if (!(norm > 0)) return;
    const reach = Math.min(4 * length * cam.scale, Math.hypot(cam.w, cam.h));
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.setLineDash([0, 8]);
    ctx.beginPath();
    ctx.moveTo(...start);
    ctx.lineTo(start[0] + reach * sx / norm, start[1] + reach * sy / norm);
    ctx.stroke();
    ctx.restore();
  }

  // Match PointerInput's launchScale=3 and maxLaunchSpeed=20.
  // Draw the exact constant-gravity free-flight curve, not future impacts.
  _ballisticGuide(world, b, dx, dy, pull, g) {
    const ctx = this.ctx, cam = this.cam;
    const factor = Math.min(3, 20 / pull);
    const vx = dx * factor, vy = dy * factor;
    const reach = Math.min(4 * pull * cam.scale, Math.hypot(cam.w, cam.h));
    const floor = world.bounds ? world.bounds.ymin + b.radius : -Infinity;
    let tEnd = 3;
    if (g > 0 && Number.isFinite(floor)) {
      tEnd = Math.min(tEnd, Math.max(0, (vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * (b.pos.y - floor)))) / g));
    }
    const point = t => cam.toScreen(b.pos.x + vx * t, b.pos.y + vy * t - 0.5 * g * t * t);
    let prev = point(0), distance = 0;
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.setLineDash([0, 8]);
    ctx.beginPath();
    ctx.moveTo(...prev);
    for (let i = 1; i <= Math.ceil(tEnd / 0.01); i++) {
      const t = Math.min(i * 0.01, tEnd);
      const next = point(t);
      const segment = Math.hypot(next[0] - prev[0], next[1] - prev[1]);
      if (distance + segment >= reach && segment > 0) {
        const f = (reach - distance) / segment;
        ctx.lineTo(prev[0] + f * (next[0] - prev[0]), prev[1] + f * (next[1] - prev[1]));
        break;
      }
      ctx.lineTo(...next);
      distance += segment;
      prev = next;
    }
    ctx.stroke();
    ctx.restore();
  }

  // A camera-calibrated ruler in CSS pixels, independent of device pixel ratio.
  _scaleBar(world) {
    const ctx = this.ctx, cam = this.cam;
    if (!(cam.scale > 0) || cam.w < 80 || cam.h < 55) return;
    const target = Math.min(100, cam.w * 0.28) / cam.scale;
    const power = 10 ** Math.floor(Math.log10(target));
    const length = ([5, 2, 1].find(n => n * power <= target) || 1) * power;
    const pixels = length * cam.scale;
    const unit = world.forces.some(f => f.constructor.name === 'NewtonGravity') ? 'LU' : 'm';
    const label = `${Number(length.toPrecision(6))} ${unit}`;
    const x = 16, y = cam.h - 16;
    ctx.save();
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(x - 7, y - 28, Math.max(pixels, ctx.measureText(label).width) + 14, 38);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, x, y - 8);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4);
    ctx.moveTo(x, y); ctx.lineTo(x + pixels, y);
    ctx.moveTo(x + pixels, y - 4); ctx.lineTo(x + pixels, y + 4);
    ctx.stroke();
    ctx.restore();
  }

  _bounds(bn) {
    const ctx = this.ctx, cam = this.cam;
    const [x0, y1] = cam.toScreen(bn.xmin, bn.ymax);
    const [x1, y0] = cam.toScreen(bn.xmax, bn.ymin);
    ctx.strokeStyle = '#ff8200'; ctx.lineWidth = 2;
    ctx.strokeRect(x0, y1, x1 - x0, y0 - y1);
  }
}
