import type { Kit, Shape } from '../kit'
import { meta } from '../meta'
import { COL, G } from './parts'
type P3 = [number, number, number]
// What stands along the inner road of Mindspace, from docs/research/landmarks/mindspace.md, section 6. Sizes without a grade there are estimates.
const BRONZE = 0x5d4a38, BEIGE = 0xcdbfa3, BROWN = 0x4d3524, WIRES = [0.2, 0.4, 0.6, 0.8]
const bronze = (k: Kit) => { k.c(BRONZE, 0.45, 0.65); for (const x of [-0.07, 0.07]) k.box(x, -0.1, 0, 0.012, 1.05, 0.07); for (const y of [0.3, 0.78]) k.box(0, y, 0, 0.14, 0.05, 0.02, ''); k.c(BRONZE, 0.5, 0.5).box(0, 0, 0, 0.24, 0.012, 0.16, '') }
/** Lorry chassis and cab, 7.4 m long, front towards +z; `body` builds what it carries. guess: general shape of an Indian 16-tonne lorry, no maker's badge. */
const lorry = (k: Kit, lv: number, cab: number, body: () => void) => {
  k.c(0x2b2d2f, 0.8, 0.2).box(0, 0.72, -0.2, 0.85, 0.24, 7, ''); const n = lv ? 7 : 16
  for (const [z, dual] of [[2.35, 0], [-1.35, 1], [-2.6, 1]] as [number, number][]) for (const s of [-1, 1]) { k.c(0x17181a, 0.95).disc(s * (dual ? 0.93 : 1.02), 0.5, z, 0.5, dual ? 0.52 : 0.28, 'x', n); if (!lv) k.c(0xb9b4a6, 0.6, 0.3).disc(s * 1.17, 0.5, z, 0.25, 0.05, 'x', 10) }
  k.c(cab, 0.45, 0.1).box(0, 0.62, 2.72, 2.35, 1.05, 1.75).box(0, 1.67, 2.62, 2.25, 1.05, 1.5); k.c(0x15191c, 0.12, 0.2); k.box(0, 1.78, 3.375, 1.98, 0.68, 0.02, ''); for (const s of [-1, 1]) k.box(s * 1.13, 1.78, 2.78, 0.02, 0.62, 0.85, '')
  k.c(0x26282a, 0.7).box(0, 0.42, 3.62, 2.4, 0.34, 0.16).box(0, 0.95, 3.6, 1.5, 0.42, 0.03, ''); k.c(0xf3efe2, 0.2, 0.2); for (const s of [-1, 1]) k.box(s * 0.95, 0.92, 3.6, 0.3, 0.2, 0.04, ''); k.c(COL.yellow, 0.6).box(0, 2.62, 3.2, 2.2, 0.1, 0.35)
  if (!lv) { k.c(0x202224, 0.6); for (const s of [-1, 1]) k.bar([s * 1.14, 2.35, 3.3], [s * 1.38, 2.2, 3.5], 0.015, 0.015, 4).box(s * 1.4, 1.72, 3.5, 0.18, 0.46, 0.05); k.c(COL.red, 0.4); for (const s of [-1, 1]) k.box(s * 0.85, 0.72, -3.72, 0.28, 0.14, 0.03); k.c(0x26282a, 0.8).box(0, 0.48, -3.66, 2.2, 0.12, 0.1) }
  body()
}
const mixer = (lv: number) => (k: Kit) => lorry(k, lv, 0xe9e6da, () => { const n = lv ? 9 : 20, a: [number, number, number] = [0, 1.75, 1.45], b: [number, number, number] = [0, 2.75, -3.1], at = (t: number): [number, number, number] => [0, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
  // Drum: egg shape on a slope, white with red and green bands. guess: colours.
  const R = [0.55, 1.0, 1.16, 1.16, 0.95, 0.52]; for (let i = 0; i < 5; i++) { k.c(i === 1 ? 0xb4342a : i === 3 ? 0x2c6e49 : 0xe6e3d8, 0.7, 0.1, { tex: G.plaster }); k.bar(at(i / 5), at((i + 1) / 5), R[i], R[i + 1], n, i === 0 || i === 4) }
  k.c(0x6f7375, 0.6, 0.5); for (const s of [-1, 1]) k.bar([s * 0.8, 0.9, -2.9], [s * 0.45, 2.4, -2.95], 0.05, 0.05, 5).bar([s * 0.5, 0.95, 1.5], [s * 0.2, 1.75, 1.45], 0.06, 0.06, 5); k.box(0, 2.9, -3.45, 0.9, 0.5, 0.35); k.quad([-0.25, 1.35, -4.05], [0.25, 1.35, -4.05], [0.3, 2.35, -3.3], [-0.3, 2.35, -3.3]).quad([0.25, 1.35, -4.05], [-0.25, 1.35, -4.05], [-0.3, 2.35, -3.3], [0.3, 2.35, -3.3]) })
const tanker = (lv: number) => (k: Kit) => lorry(k, lv, 0x2f6fb0, () => { const n = lv ? 10 : 22, z0 = 1.6, z1 = -3.55; k.c(0x3b78b8, 0.55, 0.15, { tex: G.plaster }).bar([0, 1.98, z0], [0, 1.98, z1], 1.06, 1.06, n, true); k.c(0xe9e8e2, 0.6); for (const z of [1.2, -0.9, -3.1]) k.bar([0, 1.98, z + 0.04], [0, 1.98, z - 0.04], 1.075, 1.075, n)
  k.c(0x2b2d2f, 0.7).box(0, 0.94, -1, 1.5, 0.14, 5.1, ''); k.c(0x2f6fb0, 0.6).bar([0, 3.0, -0.9], [0, 3.16, -0.9], 0.28, 0.28, n >> 1, true); if (lv) return
  for (const s of [90, -90]) { k.push().turn(s); k.sign('tanker', s > 0 ? -1 : 1, 1.72, 1.082, 3.4, 0.53, { rough: 0.6 }); k.pop() } k.c(COL.steel, 0.5, 0.7).bar([0.35, 0.6, -3.6], [0.35, 1.2, -3.62], 0.05, 0.05, 7).bar([-0.6, 0.8, -3.63], [-0.6, 3.0, -3.63], 0.02, 0.02, 4).bar([-0.95, 0.8, -3.63], [-0.95, 2.8, -3.63], 0.02, 0.02, 4); for (let i = 0; i < 7; i++) k.bar([-0.95, 0.95 + i * 0.29, -3.63], [-0.6, 0.95 + i * 0.29, -3.63], 0.014, 0.014, 4) })
/** Low clipped shrub (duranta, ixora) as leaves round a dark middle: pointed leaves that stand off in all directions, each seen from both sides. */
const shrub = (k: Kit, x: number, y: number, z: number, r: number, h: number, cols: readonly number[], seed: number) => {
  k.c(0x2f4a24, 1).ball(x, y + h * 0.3, z, r * 0.42, h * 0.4, r * 0.42, 5, 2)
  for (let i = 0; i < 26; i++) { const u = (i + 0.5) / 26, a = i * 2.39996 + seed * 1.7, up = 0.02 + u * 0.98, c = Math.sqrt(1 - up * up), ca = Math.cos(a), sa = Math.sin(a), at = (f: number, w: number, d: number): P3 => [x + ca * c * r * f - sa * w, y + h * (0.1 + up * 0.9 * f) - d, z + sa * c * r * f + ca * w], w = 0.03 + 0.014 * ((i * 5 + seed) % 4) / 3
    const A = at(0.35, 0, 0), B = at(0.72, w, 0), C = at(1.02 + 0.09 * ((i * 3 + seed) % 3), 0, 0.02 + 0.03 * c), D = at(0.72, -w, 0); k.c(cols[(i + seed) % cols.length], 0.62).quad(A, B, C, D).quad(D, C, B, A) }
}
export const campus: Record<string, Shape> = {
  // Two upright steel flats with two cross bars, 0.95 m.
  bollard_bronze: { near: bronze, mid: k => { k.c(BRONZE, 0.5, 0.5).box(0, 0, 0, 0.15, 0.95, 0.05) } },
  // The same with four wires running 1.5 m to the next one (towards +x).
  bollard_wires: { near: k => { bronze(k); k.c(0x9b9d9e, 0.35, 0.85); for (const y of WIRES) k.bar([0.07, y, 0], [1.43, y, 0], 0.006, 0.006, 4) }, mid: k => { k.c(BRONZE, 0.5, 0.5).box(0, 0, 0, 0.15, 0.95, 0.05); k.c(0x9b9d9e, 0.5, 0.6); for (const y of WIRES) k.box(0.75, y, 0, 1.36, 0.014, 0.014, '') } },
  // Short steel post with red reflecting bands, at the circles.
  post_red: { near: k => { k.c(COL.steel, 0.35, 0.8).bar([0, -0.1, 0], [0, 0.78, 0], 0.045, 0.045, 12).lathe(0, 0.78, 0, [[0.045, 0], [0.03, 0.025], [0, 0.035]], 12); for (const y of [0.42, 0.62]) k.c(0xd0261e, 0.25).bar([0, y, 0], [0, y + 0.09, 0], 0.0475, 0.0475, 12) }, mid: k => { k.c(COL.steel, 0.4, 0.7).bar([0, 0, 0], [0, 0.8, 0], 0.046, 0.046, 5); k.c(0xd0261e, 0.3).bar([0, 0.42, 0], [0, 0.71, 0], 0.05, 0.05, 5) } },
  bin_brown: { near: k => { for (const x of [-0.29, 0.29]) { k.c(BROWN, 0.7, 0, { tex: G.wood }).box(x, 0.08, 0, 0.5, 0.78, 0.42); k.c(0x2e2119, 0.6).box(x, 0.86, 0, 0.54, 0.07, 0.46).box(x, 0.62, 0.212, 0.34, 0.14, 0.01, ''); k.c(0x232323, 0.8).box(x, 0, 0, 0.42, 0.08, 0.34) } }, mid: k => { k.c(BROWN, 0.75).box(0, 0, 0, 1.08, 0.92, 0.43) } },
  // Beige concrete box with a seat edge, 0.45 m high, planted. guess: 2.4 x 0.9 m.
  planter_bench: { near: k => { k.c(BEIGE, 0.9, 0, { tex: G.concrete }); k.box(0, -0.1, 0.33, 2.4, 0.55, 0.24).box(0, -0.1, -0.33, 2.4, 0.55, 0.24); for (const s of [-1, 1]) k.box(s * 1.08, -0.1, 0, 0.24, 0.55, 0.42); k.c(COL.soil, 1).box(0, 0.3, 0, 1.92, 0.06, 0.42, ''); for (let i = 0; i < 9; i++) shrub(k, -0.84 + i * 0.21, 0.37, (i % 2) * 0.12 - 0.06, 0.18, 0.25 + (i % 3) * 0.05, i % 3 ? [0x4a7833, 0x5f8d42, 0x3d6830] : [0x97a03f, 0xb0b252, 0x7a8b3a], i) }, mid: k => { k.c(BEIGE, 0.9).box(0, 0, 0, 2.4, 0.45, 0.9); k.c(0x3a5a2b, 0.95).box(0, 0.4, 0, 1.86, 0.1, 0.36).c(0x567a36, 0.95); for (let i = 0; i < 6; i++) k.ball(-0.8 + i * 0.32, 0.48, (i % 2) * 0.08 - 0.04, 0.19, 0.1 + (i % 3) * 0.03, 0.17, 5, 2) } },
  // Low granite wall with black pickets on it, a 2.4 m piece. guess: wall 0.45 m, pickets to 1.25 m.
  rail_picket: { near: k => { k.c(COL.granite, 0.75, 0, { tex: G.granite, bump: 0.35 }).box(0, -0.2, 0, 2.4, 0.6, 0.3); k.c(0x9d9994, 0.6, 0, { tex: G.granite }).box(0, 0.4, 0, 2.4, 0.06, 0.36); k.c(COL.black, 0.55, 0.3); for (const y of [0.58, 1.12]) k.box(0, y, 0, 2.4, 0.035, 0.025, 'ew'); for (let i = 0; i < 16; i++) k.box(-1.125 + i * 0.15, 0.46, 0, 0.018, 0.79, 0.018, '') }, mid: k => { k.c(COL.granite, 0.8).box(0, -0.2, 0, 2.4, 0.66, 0.32); k.c(COL.black, 0.6); for (const y of [0.58, 1.12]) k.box(0, y, 0, 2.4, 0.04, 0.02, ''); for (let i = 0; i < 6; i++) k.box(-1 + i * 0.4, 0.46, 0, 0.03, 0.79, 0.02, '') } },
  site_mixer: { near: mixer(0), mid: mixer(1) }, site_tanker: { near: tanker(0), mid: tanker(1) },
}
const LORRY = [[-1.2, -3.7, 1.2, -3.7, 2.6], [1.2, -3.7, 1.2, 3.65, 2.6], [1.2, 3.65, -1.2, 3.65, 2.6], [-1.2, 3.65, -1.2, -3.7, 2.6]] as const
meta({
  bollard_bronze: { solid: [[0, 0, 0.09, 0.95]], range: [24, 120, 121] }, bollard_wires: { solid: [[0, 0, 1.5, 0, 0.9]], range: [24, 120, 121] }, post_red: { solid: [[0, 0, 0.05, 0.8]], range: [22, 110, 111] }, bin_brown: { solid: [[-0.5, 0, 0.5, 0, 0.92]], range: [22, 120, 121] },
  planter_bench: { solid: [[-1.2, 0.4, 1.2, 0.4, 0.45], [-1.2, -0.4, 1.2, -0.4, 0.45]], range: [26, 160, 161] }, rail_picket: { solid: [[-1.2, 0, 1.2, 0, 1.25]], range: [26, 170, 171] }, site_mixer: { solid: LORRY, range: [45, 320, 321] }, site_tanker: { solid: LORRY, range: [45, 320, 321] },
})
