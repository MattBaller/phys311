# PHYS 311 – Final Project Reflection

## What I Built

For my final project, I developed an Angry Birds-inspired game that demonstrates classical mechanics through an interactive projectile launcher. The game consists of three playable levels and a conservative test mode. The first and third levels incorporate uniform gravitational acceleration, projectile motion, and collisions with movable wooden structures, while the second level introduces Newtonian gravitational attraction in a space environment. The conservative test mode provides an isolated system for evaluating the accuracy of the numerical integrators without external interference.

The final project expanded considerably beyond my original Week 11 proposal. As documented in `DECISIONS.md`, the initial objective was to develop a relatively simple projectile launcher with circular bodies and collision-responsive targets. The final implementation incorporates rectangular rigid bodies, rotational dynamics, static and kinetic friction, rolling resistance, and iterative collision resolution. Although wind was originally proposed, I decided to prioritize structural stability and collision mechanics because they contributed more directly to the gameplay and presented more interesting computational challenges. The final version also includes an aiming marker, actual trajectory trails, a labeled scale bar, and a diagnostic HUD that allows users to observe physical quantities throughout the simulation.

## The Hardest Bug

The most difficult problem I encountered was implementing stable collisions between rectangular rigid bodies. Initially, structures would vibrate, slide, or collapse without being struck by a projectile. This behavior was particularly noticeable when constructing the wooden tower, where multiple bodies were expected to remain stationary under gravity.

I diagnosed the problem by observing individual body movements, adjusting the timestep, modifying restitution, and examining how collision impulses were calculated. I initially thought that reducing the timestep would resolve the instability. Although this improved certain aspects of the simulation, it did not eliminate the underlying problem.

The actual issue was that resolving individual collisions once per timestep was insufficient for maintaining stable contact between multiple stacked bodies. Additionally, the collision model required friction and appropriate rotational impulses to represent the interaction between rectangular objects. I addressed these issues by implementing contact friction, introducing a restitution threshold, increasing the number of collision solver iterations, and simplifying the tower geometry. This experience demonstrated that numerical stability depends on more than the choice of integrator or timestep; it also depends on how physical constraints and interactions are represented computationally.

## Peer Review

The peer reviews provided useful feedback regarding gameplay, visual presentation, and numerical accuracy. Both reviewers found the slingshot mechanism intuitive and enjoyed experimenting with the different levels. The first reviewer particularly enjoyed the space launcher but identified opportunities to improve the visual presentation and accessibility of the README. They also observed an energy deviation of 177% after launching all three projectiles, while the conservative test mode displayed 0% drift after 300 seconds using Velocity Verlet. The second reviewer measured an energy drift of 0.447% after 3.580 seconds using Euler with a timestep of 0.020 seconds. They also identified that the HUD's displayed precision was insufficient to independently reproduce the smaller energy deviations reported in the README. These observations reinforced the importance of distinguishing externally introduced energy from numerical integration error and documenting the conditions under which validation results were obtained. The feedback also encouraged further visual improvements, including the aiming marker, and highlighted the potential for additional levels incorporating different physical phenomena.

## What I Would Do With Another Month

With another month of development, I would focus on improving both the physical model and the gameplay experience. My first priority would be implementing continuous collision detection to prevent high-speed projectiles from passing through objects between timesteps. I would also improve rectangular contact resolution by implementing multiple contact points rather than relying on a single representative contact point.

Additionally, I would improve the energy accounting system by explicitly recording the energy and momentum introduced during projectile launches. This would make it easier to distinguish numerical error from intentional external interactions during gameplay.

I would also expand the number of levels. One particularly interesting suggestion from peer review was introducing charged particles moving through magnetic fields. This would allow the project to demonstrate electromagnetic forces alongside gravitational and rigid-body mechanics. Finally, I would improve the graphical presentation, introduce a scoring system, and develop more challenging structures.

## Week 1 to Now

At the beginning of the semester, numerical physics primarily meant approximating the motion of a falling object and comparing the result against the analytical displacement equation, \(y=\frac{1}{2}gt^2\). At that point, I understood the physical equations but had a limited understanding of the consequences of implementing them numerically.

Throughout the semester, I learned that different numerical integrators can produce significantly different results despite using identical physical equations and initial conditions. I now understand convergence, truncation error, conservation laws, numerical stability, and the importance of selecting an appropriate timestep. In particular, comparing Euler, Euler-Cromer, and Velocity Verlet demonstrated why an apparently reasonable simulation can accumulate substantial energy error over time.

I also learned that conservation laws are valuable diagnostic tools. Rather than relying solely on whether a simulation visually appears correct, I can evaluate its accuracy quantitatively through energy, momentum, angular momentum, and analytical benchmarks.

## Final Thoughts

This project was one of the most rewarding aspects of the course because it allowed me to combine programming, physics, and engineering problem-solving into a functional application. Developing the game required me to move beyond solving predefined textbook problems and instead determine how physical equations should be implemented, tested, and modified when unexpected behavior occurred.

The most valuable outcome was developing a better understanding of how computational models represent physical systems, including their limitations. Although the final simulation is not a perfect representation of reality, I am satisfied with its functionality, numerical validation, and the opportunities it provides for further development.