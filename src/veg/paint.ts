// Corrections of single leaf layers against photos (25 December), on top of the baked sheets. Trial: `?veg=paint`, off by default until seen in the game.
/** c: factor on the albedo; inside: factor where a leaf sits deep in the plant (openness 0.35 and less), full light from 0.95 on; fold: contrast within the leaf, folds and gaps (0 none, 1 squared); thru: share of the sun that still shines through. */
export interface Paint { c: [number, number, number]; inside?: [number, number, number]; fold?: number; thru?: number }
/** Mean light of the two layers that use `fold` (bisfrond 0.217, duranta 0.216): there the contrast turns. */
export const PIVOT = 0.217
/** Brightest pixels count as no more than this times the pivot, or stalks and tips would glow. */
export const CAP = 1.12
// "of the wall": brightness against the white cladding of building 12A, which stands in photo Mindspace_Madhapur_road_26900 and in our picture from the same place, colour of the light taken out.
export const PAINT: Record<string, Paint> = {
  // Lit blades 0.57 of the wall in the photo, 0.59 ours: near white is right. Wrong was the glow against the sun (start, 10 h: 1.65 of the road, photos kv_2556495001 and kv_2556496409 1.13 to 1.67): the blades are thick and waxed.
  // Albedo 0.197 0.228 0.170 -> 0.175 0.190 0.148, and between the folds 0.125 to 0.246 (10th and 90th hundredth) in place of 0.190 to 0.238. guess: thru
  bisfrond: { c: [0.9, 0.85, 0.89], fold: 1, thru: 0.35 },
  // As bright as in the photo (lit 0.35 and 0.36 of the wall), but too brown: green/red 0.86 against 0.99, blue/red 0.41 against 0.65. The light shining through is yellow and makes part of that, so only half the step is taken in the colour.
  // Albedo 0.123 0.134 0.074 -> 0.117 0.138 0.088. guess: thru, and the split
  datefrond: { c: [0.95, 1.03, 1.2], thru: 0.6 },
  // Lit 0.68 of the wall, photo 0.27, green/red 0.85 against 1.00. Half by the albedo, half by the light shining through. Albedo 0.149 0.177 0.057 -> 0.092 0.130 0.045
  arecafrond: { c: [0.62, 0.73, 0.8], thru: 0.5 },
  // 0.56 of the wall; canes are not to be seen in the photo. Albedo 0.419 0.397 0.086 -> 0.176 0.199 0.069. guess
  b_cane: { c: [0.42, 0.5, 0.8] },
  // Mean against the road beside it fits frame 156 of the video (0.94 0.92 0.37, ours 0.94 0.94 0.36), but the frame has yellow tips over dark gaps. Albedo 0.213 0.231 0.075 -> 0.240 0.248 0.069 at the tips and 0.096 0.129 0.041 deep inside
  duranta: { c: [1.1, 1.06, 0.9], inside: [0.4, 0.52, 0.6], fold: 0.8, thru: 0.8 },
  // Low tufts in shade: green/red 1.65 to 1.95, the ground beside them 0.91 to 1.23, grass strip of photo 98175 1.15 (blue/red 0.70). The normal of the tufts points higher too (material.ts). Albedo of lawn 0.093 0.134 0.048 -> 0.107 0.130 0.053, weeds 0.119 0.141 0.069 -> 0.131 0.136 0.062, grass 0.136 0.154 0.065 -> 0.140 0.151 0.071; a first try with green/red 0.98 looked like mauve straw
  lawn: { c: [1.15, 0.97, 1.1] }, weeds: { c: [1.1, 0.97, 0.9] }, grass: { c: [1.03, 0.98, 1.1] },
  // A fifth brighter than the bare soil beside it, and read as a clay plate. Albedo 0.242 0.145 0.079 -> 0.201 0.120 0.067
  b_soil: { c: [0.83, 0.83, 0.85] },
}
