## Peer Review 1

Love the game. It is a bit lacking in the looks department but other than that your game is delightful. I personally really liked the space launcher level. When I opened it I immediately knew what it was and what I needed to do for the game. It was very intuitive so I didn't get stuck at all. the worst energy drift I got with a maxed out DT of 0.020 s was 177% after I shot all three "birds" towards the "pigs". If I didn't do anything at all the drift remains at 0%. I wasn't able to find a README link on your cite. Its not like I don't think you did it I just can't find it. So, I made up a valiation to check: Your conservative test world the energy drift should be less than 1% after 300 seconds of simulation time with no outside intervention. When I tested this I used a DT of 0.020 s and the velocity verlet integrator and the drift was 0%. 

## Peer Review 2

Fifteen-second test. It was pretty clear that this was a slingshot game and how it worked. I took a moment to get oriented and played with a few sliders, then tried clicking and pulling back on the red balls to launch them.
 

Stress-test the physics. In my testing I used Conservative Test Mode ("Space Sanity" Check), selected Euler, and raised the timestep to its maximum of 0.020 s. At 3.580 s of simulated time, the energy had drifted by 0.447%, while the absolute momentum deviation still displayed as zero. That was the largest deviation recorded in the short run. The two-body system is isolated, so the energy drift reflects the numerical integration.
 

Check a validation claim. Your README reports 0.0004882767% energy drift for Velocity Verlet after 120 s at a timestep of 1/240 s. The stress test used Euler and a larger timestep, so it didn’t reproduce that result. The browser display rounds to 0.001 percentage points, so checking the reported number directly would require the headless test output.