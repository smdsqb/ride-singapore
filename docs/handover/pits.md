# Pit of the building site at the Mindspace flyover (for whoever builds slabs, cranes, walls). Picture: data/raw/apple/35.png. Written 25 December, 12:40
Same numbers in `pipeline/ground_pits.py`. x, z in metres, y = game height of the bare ground. **Not live yet**: until the new ground is published `ctx.ground.base` still gives 25 to 36 here. Build on `min(ground, level below)`, not on fixed values.
Measured in the picture (camera solved against the twelve LTM storeys of 4.17 m, the fence corners and the plot's corner; +-2 m in height, +-8 m in plan): the floor lies 20 m under the corner of LTM's plot and 24 m under the main road. *Guess*: levels in the broken rock +-3 m, the bench under Galaxy.

**Fence line** (outside of the rim; line of `SHEETS` in `src/landmarks/galaxy/site.ts`, unchanged) with the height of the ground there:
(-729,4) 33.5 · (-721,-11) 34.2 · (-701.8,-28.6) 34.9 · (-678,-49) 35.7 · (-656.7,-69) 36.3 · (-645.2,-80) 36.5 · (-632.7,-92.5) 36.7 · (-618,-105) 36.9 · (-600,-126) 36.5 · (-580.2,-118.5) 36.1 · (-561.8,-110.5) 35.9 · (-546,-98.5) 35.6 · (-503.5,-62.2) 34.8 · (-464.1,-28) 34.2 · (-431,9) 33.6 · (-430,17) 33.6 · (-496,100.5) 32.0 · (-530.7,129.7) 30.8 · (-575.8,180) 28.1 · (-600,208) 25.4 (the old end (-611.4,221) lies outside the site). Along Galaxy and LTM no fence but walls: (-637,209) 24.8 · (-719,133) 29.0 · (-662.5,70) 31.7 (LTM's corner) · (-739,3) 33.4.

**Rim = upper edge of the pit in the plan** (2 m inside the fence at the main road and flyover, 5 m at Dallas Centre Road). As baked (12:52) the ground is less sheer than the real wall: it stays level up to 2 to 5 m inside this line (paving must not hang over) and then falls about 5.5 m
on every 4 m of the grid; the 12.5 floor is reached some 20 to 25 m inside the line. So put wall sheets IN FRONT of the slope or leave the slope as broken rock, and keep slabs and frames 25 m from the line where they shall stand free on the floor:
(-727,11) (-719.5,-9.5) (-700.5,-27) (-676.7,-47.5) (-655.4,-67.5) (-643.8,-78.5) (-631.3,-91) (-616.6,-103.5) (-599.5,-123.3) (-581,-116.5) (-562.8,-108.6) (-547.2,-96.8) (-504.8,-60.6) (-465.4,-26.4) (-433.3,9.6) (-432.4,16.4) (-499.3,97.3) (-534.2,126) (-579.6,176.7) (-602,204.5) (-636.5,206) (-717.5,130) (-665.6,70)

| Part | Level y | Where |
|---|---|---|
| Deep floor | 12.5 +-0.4 | everything not named below; slabs, frames, cranes, silos, batching plant and huts stand here |
| Bench under Galaxy's wall | 17, 10 m wide, then a slope to 12.5 over 14 m | along (-717.5,130) to (-636.5,206) |
| Broken rock, not yet dug | top 25 +-2 | ring (-534.2,126) (-549,114) (-558,105) (-572,91) (-583,83) (-589,74) (-574,54) (-561.5,33) (-551,19) (-537,2) (-524,-8) (-514,-24) (-502,-58.3), then the rim at the flyover and Dallas Centre Road |
| its west edge | 25 down to 12.5 over about 10 m; blue net hangs over it from (-558,105) to (-537,2), bare white rock from there to the flyover | |
| Bowl in the rock | 22.5 to 24, puddle near (-505,12) | ring (-526,84) (-509,89) (-491,74) (-487,64) (-482,54) (-471,38) (-461,24) (-466,2) (-482,-20) (-499,-24) (-517,2) (-534,18) (-546,40) (-556,62) (-550,76) |
| Dirt track | 31 (30 at the north-west end), 10 to 15 m wide | inside the fence of Dallas Centre Road |
| Ramp | 31 to 22.8 | (-448,12) (-463,-10) (-480,-26) (-496,-26), about 10 m wide |

Walls in the picture: LTM's plot stands on a smooth grey concrete wall (its corner (-662.5,70), 14 m of concrete, below it 6 m of rock and rubble); main road: hewn pale rock with drill lines straight under the fence; Galaxy: grey concrete wall 9 to 10 m high.
Feet seen in the picture, on y 12.5 to 18 (+-8 m): red deck beside Dallas Centre Road (-604,195) (-639,175) (-592,106) (-564,123); four-storey frame about (-680,38) (-642,-1) (-725,0) (-685,-44); two slabs at the flyover (-578,-10) (-616,-12) (-631,-61) (-593,-63) (-564,-61) (-526,-38) (-544,-6); silos (-637,-83) to (-654,-95); left crane (-636,130) (its foot is known).
