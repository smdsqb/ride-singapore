# Building site at the Mindspace flyover (pit-site)
Model: `src/landmarks/pit-site/`, all outlines and heights in `levels.ts`. After the owner's pictures 35 and 08, looked at for facts only. Numbers with evidence: `pit-site.json`; the cut in the ground: `docs/handover/pits.md`.
- Switch: `BAKED_PIT` in `levels.ts`, now `false` (flat ground, no pit walls, a floor of trodden earth is drawn). Set it to `true` in the same commit that publishes the cut ground. `?pit=cut` and `?pit=flat` try the other one.
- While the ground is flat everything stands about 21 m higher than in the picture: the tall frame ends near y 55 instead of 32.
- guess: storey heights, the fifth crane, all jibs, single stacks and footings, hours of the people. Older street survey counts seven to eight storeys over the hoarding; picture 35 shows four to five, which is built.
- `src/landmarks/galaxy/` still draws its own older frames, cranes, sheets, deck and silos on the same plot. They have to go, otherwise both stand in each other.
