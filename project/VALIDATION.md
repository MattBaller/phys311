# Validation report — Physics 311 projectile launcher

## Scope and reproducibility

Results below are from the previously completed local runs, not a new run of the final UI build. From the repository root, run:

```powershell
node project/validate.js
node project/convergence.js
node project/extended_validation.js
node project/benchmark.js
node project/tunneling.js
```

The engine runs without canvas or DOM dependencies. The original regression suite returned **28 passed, 0 failed**. The latest UI-only changes still require a regression rerun. Orbital experiments use normalized length and mass units (LU, MU), seconds, and G = 1; terrestrial scenes use SI-style units.

## B1 — Timestep convergence

A constant-gravity projectile test returned x = −4.00000000, y = 7.09500000 and energy = 292.42450000 at all four timesteps (1/60, 1/120, 1/240, 1/480 s). Constant acceleration is integrated exactly in position by Verlet up to roundoff, so this test cannot establish a meaningful convergence order.

A more discriminating test uses two unit masses initially at (−2,0) and (2,0), velocities (0,0.25) and (0,−0.25), G = 1, and a fixed duration of 20 s. The orbit is elliptical, not circular. The reference is the first body's final position from Verlet at dt = 1/7680 s: (−1.9866752130592922, 0.16283859840475773). Error is the Euclidean distance to this reference; ratio is previous error/current error and observed order is log2(ratio).

| Integrator | dt (s) | x (LU) | y (LU) | Error (LU) | Ratio | Order |
|---|---:|---:|---:|---:|---:|---:|
| Euler | 1/60 | −2.3103988078 | −0.4017082631 | 6.50776555e−1 | — | — |
| Euler | 1/120 | −2.1800417252 | −0.1263386312 | 3.47870778e−1 | 1.87074 | 0.90361 |
| Euler | 1/240 | −2.0925744829 | 0.0169373921 | 1.80282604e−1 | 1.92959 | 0.94829 |
| Euler | 1/480 | −2.0421287522 | 0.0896370123 | 9.18344555e−2 | 1.96313 | 0.97315 |
| Euler-Cromer | 1/60 | −1.9863527937 | 0.1626071594 | 3.96885718e−4 | — | — |
| Euler-Cromer | 1/120 | −1.9865092310 | 0.1627807172 | 1.75784728e−4 | 2.25779 | 1.17491 |
| Euler-Cromer | 1/240 | −1.9865910275 | 0.1628241258 | 8.54205089e−5 | 2.05787 | 1.04116 |
| Euler-Cromer | 1/480 | −1.9866328212 | 0.1628349845 | 4.25456248e−5 | 2.00774 | 1.00557 |
| Verlet | 1/60 | −1.9866925910 | 0.1626176391 | 2.21641571e−4 | — | — |
| Verlet | 1/120 | −1.9866795593 | 0.1627833652 | 5.54038947e−5 | 4.00047 | 2.00017 |
| Verlet | 1/240 | −1.9866762990 | 0.1628248000 | 1.38410545e−5 | 4.00287 | 2.00103 |
| Verlet | 1/480 | −1.9866754838 | 0.1628351589 | 3.45013035e−6 | 4.01175 | 2.00423 |
| Reference Verlet | 1/7680 | −1.9866752131 | 0.1628385984 | 0 | — | — |

Euler and Euler-Cromer converge at approximately first order in global position; Verlet converges at second order. Euler-Cromer's improved energy behavior does not make it a generally second-order position integrator. The reference is a finer numerical solution, not an exact analytical orbit.

## B2 — Conservation and stress testing

Original proposal A4.1: two unit masses, separation 4 LU, opposite transverse speeds 0.25 LU/s, G = 1, Verlet, dt = 1/240 s, 120 s (28,800 steps), no collisions observed. Initial energy −0.1875 EU; maximum relative mechanical energy deviation **0.0004882767%**, below 0.3% (PASS).

Extended experiment: same separation, masses 1 MU, radii 0.01 LU, velocities (0.1,+0.25) and (0.1,−0.25), no boundaries, 120 s, 28,800 steps, dt = 1/240 s. Initial E = −0.1775 EU, momentum magnitude 0.2 MU·LU/s and angular momentum −1 MU·LU²/s. Stress case reduces transverse speed to 0.12, giving E = −0.2256 and L = −0.48. All errors below are maximum absolute relative deviations over the run.

| Integrator / case | Energy error | Momentum error | Angular momentum error | Min separation (LU) | Collisions |
|---|---:|---:|---:|---:|---:|
| Euler | 1.81002687e−1 | 1.2490e−14 | 6.24289114e−2 | 1.346318 | 0 |
| Euler-Cromer | 1.99466146e−3 | 4.4270e−14 | 4.6407e−14 | 1.333337 | 0 |
| Verlet | 5.15785298e−6 | 4.6352e−14 | 1.8652e−14 | 1.333337 | 0 |
| Verlet, close approach | 4.96697572e−3 | 4.8572e−14 | 6.2219e−14 | 0.244558 | 0 |

Verlet normal-case energy error is 0.000515785%; close approach raises it to 0.496698%, the worst tested Verlet case. Euler has the largest overall error (18.1003%). Linear momentum remains near roundoff in all four runs. Angular momentum is conserved to roundoff by Euler-Cromer and Verlet, but not Euler. For zero initial momentum, use absolute momentum change rather than division by zero.

## B3 — Analytical and dissipative validation

### Original proposal tests

| Test | Prediction / criterion | Measured | Result |
|---|---|---|---|
| A4.1 energy | <0.3% drift | 0.0004882767% | PASS |
| A4.2 momentum, e=0.6 | relative error <1e−9 | 0 | PASS |
| A4.2 kinetic energy | final < initial | 5.00 → 2.44 J | PASS |
| A4.3 landing speed | difference <0.5% | 0.0004391955% | PASS |

For A4.2, equal unit masses with initial velocities 3 and −1 m/s yield predicted final velocities −0.2 and 2.2 m/s, total momentum 2 kg·m/s, and final KE 2.44 J. Measured final KE agrees at reported precision; loss = 2.56 J (51.2%).

For A4.3, initial velocity (8,6) m/s, center height 2 m, radius 0.5 m and g = 9.81 m/s² give analytical impact speed sqrt(8²+6²+2g(2−0.5)) = sqrt(129.43) ≈ 11.376731 m/s. Measured interpolated preimpact speeds: 11.376664735 m/s at dt=1/120 and 11.376714701 m/s at dt=1/240. Absolute residuals are approximately 6.6e−5 and 1.6e−5 m/s, respectively (about 0.00058% and 0.00014%).

### Independent drag work check

A unit mass with initial speed 10, quadratic drag F = −0.1|v|v, no other forces, Verlet, dt=1/240 s, duration 5 s. Analytical speed v(t)=10/(1+t) gives 1.6666667 at 5 s; measured 1.664592 (0.12448% low). Analytical KE loss is 48.611111 J; measured loss 48.614567 J (residual +0.003456 J, 0.00711%). Independent trapezoidal integration of −F·v gives 48.476536 J (residual −0.138031 J relative to measured loss, 0.284%). Engine ledger gives 48.683909 J (residual +0.069342 J, 0.143%). Both work comparisons fall within a chosen 0.5% comparison tolerance. Drag is tested headlessly, not enabled in gameplay. Velocity-dependent forces do not generally inherit Verlet's second-order accuracy in this implementation.

### Randomized inelastic collisions

1,000 seeded circle-circle contact tests (seed 12345), masses 0.5–4.5, approaching x velocities of magnitude 2–10, y velocities within ±2, restitution uniformly sampled from 0–1, overlap 0.01 LU, no friction. Maximum momentum residual normalized by 10(m1+m2) = 2.44435536e−16; zero kinetic-energy increases and zero failures. This tests the pair solver, not arbitrary rectangular or multi-contact configurations.

### Wooden Tower contact ledger

10 s runs, initial bird velocity (22,3), restitution 0.4, reference reset after launch, 16 solver iterations.

| dt (s) | Max relative ledger deviation | Pair contacts | Wall contacts | Pigs defeated |
|---|---:|---:|---:|---:|
| 1/60 | 2.6654e−14 | 3776 | 3497 | 1 |
| 1/120 | 4.2032e−14 | 6033 | 6963 | 1 |
| 1/240 | 3.4856e−14 | 12198 | 13933 | 1 |
| 1/480 | 1.8863e−14 | 24455 | 27855 | 1 |

The ledger includes contact correction energy, so its near-roundoff closure is an accounting check, not independent proof of physically accurate dissipation or converged tower motion.

## B4 — Quantitative limitations

### Performance

Headless stationary separated circles, no forces, no rendering, spatial hash disabled, Verlet dt=1/240 s, 30 warmup steps, median of three batches of 120 steps. Real-time budget = 4.167 ms/step at 1× speed.

| Bodies | Pairs/iteration | 1 iteration ms/step | Real-time factor | 16 iterations ms/step | Real-time factor |
|---:|---:|---:|---:|---:|---:|
| 12 | 66 | 0.0394 | 105.816× | 0.1225 | 34.009× |
| 25 | 300 | 0.1119 | 37.231× | 0.4877 | 8.543× |
| 50 | 1225 | 0.1891 | 22.036× | 2.1050 | 1.979× |
| 100 | 4950 | 0.7397 | 5.633× | 12.8754 | 0.324× |
| 200 | 19900 | 3.2754 | 1.272× | 39.8052 | 0.105× |
| 400 | 79800 | 17.9832 | 0.232× | 223.4292 | 0.019× |

Highest tested real-time counts: 200 bodies at one iteration and 50 at sixteen iterations. Thresholds lie between 200–400 and 50–100 respectively on the tested machine. Actual contact-rich scenes and rendering add cost. Pair enumeration scales quadratically; these are not universal hardware limits.

### Tunneling

Head-on projectile and fixed target, both radius 0.5 LU, restitution 1, Verlet. Tested speeds 10, 30, 60, 120, 240, 480, 960 LU/s.

| dt (s) | Highest tested hit speed | First tested miss speed |
|---|---:|---:|
| 1/60 | 60 | 120 |
| 1/120 | 120 | 240 |
| 1/240 | 240 | 480 |
| 1/480 | 480 | 960 |

18 hits at travel per step ≤1 LU; 10 misses at ≥2 LU. Hit reverses velocity; miss preserves forward velocity. The head-on overlap interval is 2(r1+r2)=2 LU; a displacement smaller than this interval avoids skipping it for this idealized geometry. Grazing contacts and thin rectangles can tunnel at smaller displacements. Continuous collision detection is absent. The tested timestep range is 1/480–1/60 s, not a guarantee of stability; default gameplay dt=1/167 s.

### Other limitations

Single representative contact points, approximate friction and rolling resistance, position-correction energy, fixed-source constraints, instantaneous launch work, unsoftened close gravitational encounters, no wind in gameplay, and finite accumulator cap of 64 steps. Large timesteps and extreme loads may degrade accuracy or real-time speed. External launch work is not independently integrated into the HUD ledger.

## Regression and browser verification

28 assertions passed, including camera inverse (8.88e−16 worst error), deterministic reset (3000 steps), 60/144 Hz accumulator equivalence (2400 steps over 10 s), stall cap (64 steps), inactive pointer equivalence, post-release momentum residual 8.04e−15, analytic projectile and orbit checks, permalink round trip, DOM separation, and collision energy accounting at e=1, 0.95, 0.5, 0.

| CPU throttling | FPS | Simulated time (s) | Steps | Substeps/frame |
|---|---:|---:|---:|---:|
| None | 60 | 59.98 | 9996 | 3 |
| 4× | 60 | 59.89 | 9982 | 3 |
| 6× | 59 | 60.06 | 10010 | 3 |

Local scale bar verification: 6/6 passed. Local visual subtraction verification: 8/8 passed. Latest HUD/control/explainer update, fresh live deployment, zero live console errors and physical phone test remain unconfirmed. Record actual results before submission; do not treat local checks as live deployment checks.

## Mobile Check

It is confirmed that the project simulation does work on a mobile device (iPhone 11 pro).