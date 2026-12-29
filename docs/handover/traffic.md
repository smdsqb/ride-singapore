# Traffic: handover (25 December)
## State
Everything is committed; types clean under src/traffic, all traffic tests pass (`node --test tests/traffic-<name>.test.ts`, one at a time). Not seen in the game: everything since 24 December 22:30.
- `src/traffic/sim.ts` pure simulation; `net.ts` roads; `signals.ts` lights; `mark.ts`, `stands.ts` gates, stops, stands; `api.ts` what others may ask.
- `fresh.ts` is this vehicle new, its number in ctx.movers; `index.ts` places, dresses, people, sounds; `draw.ts` buffers and the one material; `looks.ts` colours.
- `library.ts`, `glb.ts` load models; `thin.ts` + `thin.json` cheaper levels (`?thin=1`, off); `parked.ts` rows beside the road; `metro.ts` trains and their sound; `riders.ts` simple people.
- Soaks, 10 simulated minutes, after the lane rule: Mindspace and Cyber Towers 0 overlaps, longest stand 38.6 and 24.1 s, off the road 1.36 m at most.
- GPU: 0.71 ms for all traffic, budget 0.6, measured with a fault that is fixed now: measure again.
## Numbers
- Box: `public/assets/vehicles/parts/delivery_box.glb`, nodes lod0..2, 1404/42/12 triangles, 0.448 x 0.442 x 0.438 m, paints #d4232f, #f2701d (vehicles.json, key `parts`). Middle of its bottom on the vehicle, x y z in metres (z back): scooter 0, 0.769, 0.585; bike_commuter 0, 0.854, 0.63; bike_classic 0, 0.9, 0.63.
- Share of delivery riders: docs/research/street has none for the traffic; `foodShare` in looks.ts is a guess after people.md.
## To do
1. **First look on mains** (`docs/handover/traffic.views.json`): food riders with box in traffic and in the `delivery` rows (21 h has most), paint by day, bus windows and car panes at 20 h, windscreen of the rickshaw at 3 m from the front; then bus door opening at a stop, brake lights, rolling and steering wheels, cars diving, a fall at 40 km/h (nobody may drive over the rider), then `&thin=1` against without at 10 and 50 m. If nothing pops: make thin the default (index.ts, `ctx.params.get('thin')`), and measure before and after.
2. **Measure the GPU again**: 0.71 ms against a budget of 0.6 was taken with a fault. Each food rider adds one row and 1 packet (11 within some 8 m) and never has a pillion; the shaders read as many texels as before (`node tests/traffic-wgsl.mjs`).
3. Straight lanes at Cyber Towers have no stop line (docs/research/traffic-sim.md, "Signal posts"): giving them one changes the flow, so run both soaks.
4. **ALIVE lines at 5 to 30 m**, none started: people waiting to cross, buses pulling out. Each with a test that fails before.
5. docs/research/traffic-sim.md lacks: lane rule, wedge rule, gates found by place, lying rider, thin levels, today's soaks.
6. The crowd's delivery man (src/people) could have a red shirt besides the orange-red one; `foodSeed` (looks.ts) then has to pick by box.
## Traps
- After any change of a vehicle file: `node tests/traffic-thin-bake.ts` (5 to 10 s), or that model falls back to the old levels and traffic-thin.test.ts fails.
- Edge numbers change with every bake of the roads: never store them; `mark.ts` finds gates and stops by place.
- Only `fresh.ask()` decides whether a vehicle is new. Do not compare `born` or `fare` elsewhere: that made every car new in every frame.
- In draw.ts assign varyings outside `If`, or vehicles turn black. All levels share one material: anything added there costs for every vehicle. No allocation per frame.
- The user's next copy needs b1231e07 (page could hang) and 77ae41c6 (wheels, brake lights, bus door).
- `ctx.mats.houses` (reflections of houses) exists behind `?glass=map`; not used by traffic. Only for the panes of the nearest cars, if at all.
