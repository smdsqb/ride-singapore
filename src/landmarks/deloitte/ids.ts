/** Buildings of the map that this model replaces. The g-, v- entries are the same towers and the skywalk seen a second time by the height raster. */
export const ids = ['w122795103', 'w416916164', 'w416916428', 'g-1430_-505', 'v6a026b9ecc', 'g-1367_-484', 'v4da95c5a3f', 'vf506874110', 'g-1543_-225', 'g-1543_-225.b', 'vc05cb86152', 'w1496345304', 'w416916489', 'v1a42d275da', 'vbd9bed1c58', 'vceb7bc2244']
/**
 * Of these, the ones that do not exist as buildings: the model leaves their place open, so no share of their plan can be covered. claims.ts does not read this list yet (it keeps them standing); see docs/research/landmarks/deloitte.md.
 * Forecourt and road before both towers: g-1430_-505 (the low curved foot of tower 1, read at 41 m) and g-1367_-484; slivers beside the walls: v6a026b9ecc, g-1543_-225.b, vc05cb86152; the skywalk as a house on the ground: w416916428; tents and an oval canopy in the court as houses: v1a42d275da, vbd9bed1c58, vceb7bc2244.
 */
export const open = ['g-1430_-505', 'g-1367_-484', 'v6a026b9ecc', 'g-1543_-225.b', 'vc05cb86152', 'w416916428', 'v1a42d275da', 'vbd9bed1c58', 'vceb7bc2244']
