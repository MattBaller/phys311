# Physics-Based Projectile Launcher
An interactive Angry Birds-style game that demonstrates computational mechanics through projectile motion, orbital gravity and rigid-body collisions. [Live demo](https://mattballer.github.io/phys311/project/)

## What it does
Pull and release projectiles to defeat pigs in three levels: Traditional Launcher, Space Launcher and Wooden Tower. Users can change the timestep, integrator and applicable physics parameters to observe trajectories, impacts and structural motion. A separate Conservative Test Mode allows comparison of numerical energy and momentum conservation without gameplay interactions.

## The physics
The engine advances translational and rotational motion using Newton's laws:

- Newton's second law: $\mathbf{F}_{\mathrm{net}}=m\mathbf{a}$ and $\tau=I\alpha$.
- Uniform gravity: $\mathbf{F}_g=-mg\hat{\mathbf{y}}$, with $g=9.81\,\mathrm{m/s^2}$.
- Newtonian gravity: $\mathbf{F}_{ij}=Gm_im_j(\mathbf{r}_j-\mathbf{r}_i)/|\mathbf{r}_j-\mathbf{r}_i|^3$.
- Slingshot launch: $\mathbf{v}_0=-k_L\Delta\mathbf{r}$, where the pull displacement determines the launch velocity.
- Collision restitution: $v_{n,\mathrm{rel}}^+=-e v_{n,\mathrm{rel}}^-$ for an isolated normal impact. Contact impulses also account for rotation and friction.
- Mechanical energy: $E=\sum_i(\tfrac12 m_i v_i^2+\tfrac12 I_i\omega_i^2)+U$.

Velocity Verlet is the default integrator because it provides second-order convergence for smooth position-dependent forces and better long-term energy behavior than Euler. Euler and Euler-Cromer remain selectable for comparison. Physics uses a fixed timestep independent of rendering, with a default of 1/167 s and a maximum of 64 substeps per frame.

Terrestrial levels use meters, kilograms and seconds; orbital levels use normalized length and mass units (LU and MU), seconds and a default normalized G of 1. The canvas scale bar identifies the length unit. Restitution defaults to 0.4 in gameplay; conservative mode uses 1.

**Beyond a textbook exercise:** movable rectangular structures use rotational collision impulses, SAT collision detection, static and kinetic friction, and iterative contact resolution. The Traditional Launcher uses six solver iterations per step and Wooden Tower uses sixteen, allowing users to investigate sustained contact and structural response as well as simple projectile motion.

## Validation

| Test | Condition | Expected | Measured | Pass |
|---|---|---|---|---|
| Regression suite | Headless Node.js | All assertions pass | 28 passed, 0 failed | Yes |
| Conservative energy | Verlet, 120 s, DT = 1/240 s | Drift < 0.3% | 0.0004882767% | Yes |
| Collision momentum | Isolated pair, e = 0.6 | Relative error < 10⁻⁹ | 0 | Yes |
| Inelastic collision | Same pair | KE decreases to 2.44 J | 5.00 → 2.44 J | Yes |
| Landing speed | DT = 1/120 vs 1/240 s | Difference < 0.5% | 0.0004391955% | Yes |
| Orbital convergence | Four DTs, 20 s | Euler/EC order ≈ 1; Verlet ≈ 2 | 0.973, 1.006, 2.004 | Yes |
| Randomized collisions | 1,000 seeded circle-pair tests | Momentum near roundoff; no KE increase | Max normalized residual 2.44 × 10⁻¹⁶; zero KE increases | Yes |
| Drag work | Headless, 5 s, DT = 1/240 s | Work/loss discrepancy < 0.5% (chosen tolerance) | 0.284% independent work discrepancy | Yes |
| Fixed timestep | 60 and 144 Hz, 10 s | 2,400 steps at each rate | 2,400 at each rate | Yes |

The recorded tests support the selected integrator, collision response and fixed-timestep architecture. Verlet's energy error increased to 0.496698% in a close-approach stress test, showing that accuracy depends on the physical conditions. Gameplay energy deviations may reflect external launch work and contact corrections rather than integration error alone. See [VALIDATION.md](VALIDATION.md) for full results and [DECISIONS.md](DECISIONS.md) for design trade-offs. These results predate the latest UI-only changes; final regression and live/mobile checks remain unconfirmed.

## Limitations
- DT was tested from 1/480 to 1/60 s (approximately 0.00208–0.01667 s); this is not a universally valid stability range. Smaller steps may be necessary for fast impacts or close gravitational encounters.
- Discrete collision detection can miss impacts: in the tested head-on geometry at DT = 1/240 s, 240 LU/s hit and 480 LU/s missed.
- Single-point contact approximations can cause jitter and artificial energy changes; friction coefficients are illustrative, not experimentally calibrated.
- The headless benchmark at DT = 1/240 s sustained real-time stepping through 200 separated bodies with one solver iteration and 50 with sixteen iterations on the tested machine. Rendering and dense contacts add cost.
- Wind, gameplay aerodynamic drag, scoring and mid-flight actions are deferred. External launch work is not independently integrated into the energy ledger.

## Architecture
`engine/` — physics and numerical state, no rendering or DOM dependencies.  
`render/` — drawing and diagnostics, no mutation of physics state.

| Module | Responsibility |
|---|---|
| `engine/Vec2.js` | Two-dimensional vector operations. |
| `engine/Body.js` | Mass, geometry, position, velocity and rotational state. |
| `engine/Forces.js` | Gravity, drag, springs and pointer forces. |
| `engine/Integrators.js` | Euler, Euler-Cromer and Velocity Verlet stepping. |
| `engine/Collisions.js` | Contact detection, impulses and friction. |
| `engine/World.js` | Scene construction, fixed stepping, collision solving and diagnostics. |
| `render/Camera.js` | World-to-screen coordinate transformations. |
| `render/Renderer.js` | Bodies, actual trails, vectors, boundaries and scale bar. |
| `render/HUD.js` | Energy, momentum, motion and performance readouts. |
| `input.js` | Pointer and keyboard interaction. |
| `ui.js` | Controls and URL configuration. |
| `main.js` | Connects engine, input, rendering and frame loop. |
| `index.html` / `styles.css` | Interface, physics explainer and responsive layout. |
| `validate.js` | Headless regression tests. |
| `convergence.js` | Timestep convergence experiments. |
| `extended_validation.js` | Conservation, drag and randomized collision experiments. |
| `benchmark.js` | Headless performance measurements. |
| `tunneling.js` | Discrete collision detection limits. |

## Run locally

```bash
git clone https://github.com/mattballer/phys311.git
cd phys311
python -m http.server 8000
```

Open [http://localhost:8000/project/index.html](http://localhost:8000/project/index.html), or use VS Code Live Server on `project/index.html`. ES modules require HTTP serving rather than opening the HTML through `file://`.

From the repository root, run `node project/validate.js` to execute the regression suite.

## Credits & references
- PHYS 311 course materials and laboratory exercises on projectile motion, collisions, orbital mechanics, rotational dynamics and numerical integration (Labs 01, 04, 05, 06 and 07).
- Standard computational mechanics techniques: Euler, Euler-Cromer, Velocity Verlet, Separating Axis Theorem and impulse-based contact resolution.
- OpenAI ChatGPT: AI assistance with code development, debugging, validation design and documentation. The student ran the reported local experiments and browser checks.
- See [REFLECTION.md](REFLECTION.md) for development lessons.
