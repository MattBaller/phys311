# Final Reflection — PHYS 311

## 1. What I built

My Week 11 proposal was to develop an interactive projectile launcher that demonstrated gravity, collisions, and numerical integration. The final project became an Angry Birds-style game with three playable levels and a separate conservative test mode. The Small Structure and Large Structure levels use uniform gravity and movable structures, while the Space Launcher uses Newtonian gravitational attraction. The conservative test mode provides a controlled environment for studying orbital motion and conservation laws without gameplay interactions.

As documented in [DECISIONS.md](DECISIONS.md), the most significant expansion beyond my proposal was the introduction of rotating rectangular rigid bodies. Instead of limiting collisions to circular particles, I incorporated angular velocity, moment of inertia, rotational kinetic energy, and contact impulses that can produce rotation. I also added contact friction and iterative collision resolution. Wind and relative airflow were deferred because stabilizing the structures and validating the numerical methods became higher priorities. The final project therefore emphasizes computational mechanics rather than additional gameplay features such as scoring or mid-flight actions.

## 2. The hardest bug of the semester

The hardest bug I encountered was the instability of stacked rectangular bodies. Structures that were supposed to remain stationary would gradually shift, jitter, or collapse before a projectile was launched. This was particularly problematic because the game depended on structures responding to projectile impacts rather than collapsing spontaneously.

I initially investigated friction and restitution because the visible symptoms resembled excessive sliding and bouncing. Increasing friction alone did not solve the problem. The underlying issue was that a single collision-resolution pass was insufficient for several bodies in sustained contact. Resolving one overlap or collision could modify the conditions at another contact, leaving the structure in an inconsistent state at the end of the timestep.

I addressed this by separating numerical integration from iterative contact resolution. The engine advances motion once per timestep and then performs repeated collision-solving passes. Restitution is applied during the first pass, and subsequent passes resolve remaining contacts without repeatedly introducing rebound impulses. A low-speed restitution threshold and simpler tower geometry also helped reduce instability. The Small Structure ultimately used six solver iterations, while Large Structure used sixteen. The non-space level structures displayed approximately zero kinetic energy after sixty simulated seconds without a launch.

This experience taught me that a correct equation for an isolated collision does not necessarily produce a stable simulation of multiple interacting bodies. The numerical treatment of simultaneous contacts is itself an important part of the physical model.

## 3. What I would do with another month

My first priority would be implementing continuous collision detection. The current engine checks for overlaps at discrete timesteps, so sufficiently fast projectiles can pass through targets. I would begin with swept circle-circle collision detection, calculate the time of impact within a timestep, and then extend the approach to rectangular bodies. I would repeat the existing tunneling experiments to quantify the improvement.

Next, I would replace the single representative contact point used for rectangular collisions with a multi-point contact manifold. I would compare resting-stack displacement, angular velocity, and computational cost across different solver iteration counts. This could improve stability without relying as heavily on additional solver passes.

Finally, I would implement wind and relative airflow, improve the integration of velocity-dependent forces, and explicitly account for external work supplied by the launcher. I would validate the drag implementation against an analytical solution and compare the measured energy change with independently calculated work. These improvements would make the HUD more informative and extend the range of physical experiments available to users.

## 4. Week 1 to now

At the beginning of the semester, I compared a falling ball against the analytical displacement equation $y=\frac{1}{2}gt^2$, taking downward displacement as positive and assuming release from rest. At that point, my main concern was whether the numerical trajectory matched the analytical solution. I now understand that agreement in one simple experiment does not establish the reliability of a numerical method across different physical systems.

The orbital convergence experiments demonstrated this distinction. Euler and Euler-Cromer exhibited approximately first-order position convergence, while Velocity Verlet exhibited second-order convergence. Halving the timestep approximately halved the position error for the first-order methods and reduced it by a factor of four for Verlet. I also learned that improved long-term energy behavior does not necessarily imply higher-order position accuracy. In a close-approach orbital experiment, Verlet's maximum relative energy error increased from approximately 0.000516% to 0.497%, despite using the same timestep.

I also understand why conservation must be evaluated under appropriate conditions. A projectile launch introduces external energy and momentum, while walls and fixed gravitational sources can exchange momentum with the simulated bodies. A red HUD indicator therefore does not automatically identify a numerical error. Controlled experiments, independent analytical comparisons, and timestep convergence provide stronger evidence of accuracy. The fixed-timestep accumulator further taught me why physics calculations must remain independent of rendering frequency.

The most important change in my understanding is that numerical physics involves more than translating equations into code. It requires choosing suitable algorithms, testing their assumptions, quantifying errors, and recognizing when the model is no longer reliable. The 28 passing regression assertions demonstrate the behavior of the tested cases, not universal correctness. I now approach a simulation as a numerical experiment whose results must be justified rather than accepted simply because its animation looks realistic.
