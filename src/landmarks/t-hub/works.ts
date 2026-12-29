import { BUCKET, type Mesher, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { words, wordsWidth } from '../../build/letters'
import { deck, floor, foot, pane, type Piece, wall, within, WORKS } from './frame'
/**
 * T-Works: flat white roof with the name painted 10 m high, grey channel glass, black portal at the south corner. Frame `works`: x along the front from the W corner, z towards the garden (the front is z = 0).
 * Roof at y 33.8: corners in aerials 01 and 25 meet within 0.4 m (the photo of the front gives 32 +-1.5, the raster of 2023 36.6; see the dossier). Roof, letters and the walls to the NW and NE from aerial 25.
 * Front from the S corner westwards, from the photo: portal 8.7 m, channel glass to 32.9, black window recess to 45.5, channel glass to the W corner (+-1.5 m).
 */
export const WK = { x0: 1, x1: 74.4, z0: -38.4, z1: 0, top: 33.8, portal: 65.7, depth: 7, win: [28.4, 41] as const, band: 22.5 }
const BLACK = { tex: TEX.acp_panel, col: 0x23252a, rough: 0.45, metal: 0.5, bump: 0.3, age: 0.15 }, CHANNEL = { col: 0xa3adb0, rough: 0.42, metal: 0.15, age: 0.35, bump: 0.4 }, RED = { col: 0xc3303a, rough: 0.45, age: 0.15, glow: 0.7 }, CONC = { tex: TEX.concrete, col: 0xa3a19b, rough: 0.9, age: 0.5 }
const low = 16.5
const body: Piece = (m, ctx, near) => within(m, WORKS, () => {
  const { x0, x1, z0, z1, top, portal: p, depth: d, win: [a, b], band } = WK, f = (x: number) => foot(ctx, WORKS, x, 0.3)
  // front: channel glass, recess, band of clear glass on a concrete plinth
  m.look(CHANNEL); for (const [u, v] of [[x0, a], [b, p]]) pane(m, u, v, band, top, 0); pane(m, a, b, band, 24.4, 0)
  m.look(BLACK); pane(m, a, b, 30, top, 0.02)
  m.glass(0x1c2328, 0.35, 0.7, 9, { rooms: ROOMS.shop, spandrel: 0, joints: 2 }); pane(m, a, b, 24.4, 30, near ? -1.4 : -0.02, 0, 0, 3, 2)
  m.look(CONC); pane(m, x0, p, low, 20.4, 0); m.glass(0x5f8796, 0.5, 0.75, 4, { rooms: ROOMS.shop, spandrel: 0, joints: 1 }); pane(m, x0 + 39, p, 20.4, band, -0.05, 0, 0, 13, 1); m.look(CONC); pane(m, x0, x0 + 39, 20.4, band, 0)
  // portal at the corner: black frame, black side wall and ceiling, glass back wall
  m.look(BLACK); pane(m, p, x1, top - 1.2, top, 0); pane(m, x1 - 0.9, x1, low, top, 0); m.quad([p, low, 0], [p, low, -d], [p, top - 1.2, -d], [p, top - 1.2, 0]); m.quad([x1 - 0.9, low, -d], [x1 - 0.9, low, 0], [x1 - 0.9, top - 1.2, 0], [x1 - 0.9, top - 1.2, -d]); deck(m, p, x1 - 0.9, -d, 0, top - 1.2, false)
  pane(m, p, p + 3, low, top - 1.2, -d); m.glass(0x33607c, 0.7, 0.8, 2, { rooms: ROOMS.lobby, spandrel: 0.1, joints: 2 }); pane(m, p + 3, x1 - 0.9, f(70) - 0.05, top - 1.2, -d, 0, 0, 3, 5)
  // the other three sides: SE black panels for 14 m, then dark glass; NE and NW grey panels
  wall(m, x0, x1, z0, z1, 1, L => { m.look(BLACK); pane(m, 0, 13, low, top); pane(m, 13, L, low, 20.2); pane(m, 13, L, top - 1, top); pane(m, L - 5, L, 20.2, top - 1); m.glass(0x222c36, 0.75, 0.5, 6, { rooms: ROOMS.office, spandrel: 0.12, joints: 1 }); pane(m, 13, L - 5, 20.2, top - 1, 0, 0, 0, 14, 3) })
  // NE wall: bays of black panel and pale channel glass; NW wall: charcoal with MAKE in black letters 7 m high (their feet stand just over the slope), one pale and one brown strip between the two halves
  const NW = { tex: TEX.acp_panel, col: 0x4b5056, rough: 0.5, metal: 0.4, bump: 0.3, age: 0.3 }, bays = (s: number, y: number, q: readonly (readonly [number, number, Parameters<Mesher['look']>[0]])[]) => wall(m, x0, x1, z0, z1, s, L => { for (const [u, v, k] of q) { m.look(k); pane(m, u, Math.min(L, v), y, top) } m.look(CONC); pane(m, 0, L, low, y) })
  bays(2, 22.6, [[0, 9.8, NW], [9.8, 13, CHANNEL], [13, 45, BLACK], [45, 54, CHANNEL], [54, 60.4, BLACK], [60.4, 64.4, CHANNEL], [64.4, 99, NW]]); bays(3, 23.4, [[0, 12.9, NW], [12.9, 16, CHANNEL], [16, 19.4, { tex: TEX.acp_panel, col: 0x6a625a, rough: 0.6, metal: 0.3, age: 0.5 }], [19.4, 99, NW]])
  wall(m, x0, x1, z0, z1, 3, () => { m.look({ col: 0x101214, rough: 0.35, metal: 0.3, age: 0.1 }); words(m, 'MA', 0.4, 26.2, 0.03, 6.9, { w: 0.2, gap: 0.1 }); words(m, 'KE', 20.8, 26.2, 0.03, 6.9, { w: 0.2, gap: 0.3 }) })
  // roof: white ribbed sheet deep inside a dark coping, the name, raised roof of the portal
  const ry = top - 0.9; m.look({ tex: TEX.corrugated, col: 0xf1f0ec, rough: 0.6, age: 0.2, bump: 0.6 }); deck(m, x0, x1, z0, z1, ry); m.look({ tex: TEX.concrete, col: 0x63666a, rough: 0.8 }); for (const [x, z, w, e] of [[(x0 + x1) / 2, z1 - 0.36, x1 - x0 + 0.08, 0.8], [(x0 + x1) / 2, z0 + 0.36, x1 - x0 + 0.08, 0.8], [x0 + 0.36, (z0 + z1) / 2, 0.8, z1 - z0 - 1.52], [x1 - 0.36, (z0 + z1) / 2, 0.8, z1 - z0 - 1.52]]) m.box(x, ry - 0.05, z, w, 1, e, 'b')
  m.look({ tex: TEX.corrugated, col: 0xefeeea, rough: 0.6, age: 0.2 }); m.box(68.9, ry, -4, 9.4, 1.5, 6.4, 'b')
  // painted name, 68 m long, letters 11.5 m high, feet towards the garden, 1.3 m from the edge at the back (aerial 25, +-1 m); red-brown
  m.look({ col: 0xa85a50, rough: 0.8, age: 0.3 }); m.push().move(2.9, ry + 0.04, -25.4).tilt(-90); words(m, 'T-WORKS', 0, 0, 0, 11.4, { w: 0.17, gap: (68 / 11.4 - (wordsWidth('T-WORKS', 1, 0.17, 0))) / 6 }); m.pop()
  if (!near) { m.look({ col: 0x8d9093, rough: 0.8 }); for (let i = 0; i < 14; i++) deck(m, 9 + i * 4.17 - 0.45, 9 + i * 4.17 + 0.45, -24.1, -14.6, ry + 0.04) }
})
/** Joints of the channel glass, mullions, slots in the roof, door box, letters on the wall, coping. */
const facade: Piece = (m, ctx) => within(m, WORKS, () => {
  const { x0, x1, z0, z1, top, portal: p, win: [a, b], band, depth: d } = WK
  m.look({ col: 0x7c8689, rough: 0.5, metal: 0.4, age: 0.3 }); for (let x = x0 + 1; x < p; x += 1) if (x < a || x > b) pane(m, x - 0.02, x + 0.02, band, top - 0.1, 0.015); else pane(m, x - 0.02, x + 0.02, band, 24.4, 0.015)
  m.look({ col: 0x8b9598, rough: 0.5 }); for (const y of [25.8, 29.1]) for (const [u, v] of [[x0, a], [b, p]]) pane(m, u, v, y - 0.03, y + 0.03, 0.012) // faint level joints of the glass lengths
  m.look(BLACK); m.box((x0 + p) / 2, top - 0.14, 0.09, p - x0, 0.2, 0.2, 'nb'); m.box((x0 + p) / 2, band - 0.1, 0.05, p - x0, 0.12, 0.12, 'n')
  for (const x of [a + 0.08, b - 0.08]) m.box(x, 24.4, -0.7, 0.16, 5.6, 1.4, 'tb'); m.box((a + b) / 2, 24.3, -0.7, b - a, 0.14, 1.5); m.box((a + b) / 2, 27.1, -1.3, b - a, 0.35, 0.2); for (const t of [0.17, 0.62, 0.85]) m.box(a + (b - a) * t, 24.4, -1.25, 0.18, 5.6, 0.25, 'tb'); deck(m, a, b, -1.4, 0, 30, false)
  m.look({ col: 0x2b3034, rough: 0.4, metal: 0.6 }); for (let x = x0 + 39; x < p; x += 1.95) m.box(x, 20.4, 0.02, 0.05, band - 20.4, 0.1, 'tbn'); m.box((x0 + 39 + p) / 2, 20.36, 0.04, p - x0 - 16, 0.08, 0.16, 'n')
  m.look({ tex: TEX.concrete, col: 0xb2b0a9, rough: 0.9, age: 0.6 }); m.box((x0 + p) / 2, 20.28, 0.1, p - x0, 0.1, 0.24, 'n')
  // portal: door box 3 m high, transoms on the back wall, hanging lamps
  const g = foot(ctx, WORKS, 70, -4); m.look(BLACK); const dx = 69.6; for (const o of [-1.9, 1.9]) m.box(dx + o, g, -d + 1.3, 0.22, 3.1, 2.6, 'b'); m.box(dx, g + 2.9, -d + 1.3, 4.02, 0.26, 2.6); m.glass(0xbfd6d8, 0.25, 1, 3, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }); pane(m, dx - 1.8, dx + 1.8, g + 0.02, g + 2.9, -d + 1.1, 0, 0, 3, 1)
  m.look({ col: 0x9fc0cc, rough: 0.3, metal: 0.3, glow: 0.3 }); for (let k = 1; k < 5; k++) m.box((p + x1 - 0.9) / 2, g + 0.2 + k * 2.35, -d + 0.06, x1 - p - 1, 0.26, 0.05, 'nb')
  m.look({ col: 0xfff1d8, glow: 1, rough: 0.5, age: 0 }); for (const x of [67.4, 69.6, 71.8]) { m.lathe(x, 27.4, -3.4, [[0.05, 0.3], [0.16, 0]], 8); m.look({ col: 0x222222 }); m.bar([x, 27.7, -3.4], [x, 30.8, -3.4], 0.012, 0.012, 3); m.look({ col: 0xfff1d8, glow: 1, rough: 0.5, age: 0 }) }
  // the name, reading upwards, on the SE wall 1 m from the corner; 6.4 m long, foot 5.4 m above the ground
  wall(m, x0, x1, z0, z1, 1, () => { m.push().move(2.3, 24, 0.06).roll(90); m.look(RED); const L = wordsWidth('T-WORKS', 1.15, 0.24); words(m, 'T-WORKS', (6.4 - L) / 2, 0, 0.08, 1.15, { w: 0.24, d: 0.16 }); m.pop(); m.look({ col: 0x34373c, rough: 0.5, metal: 0.4 }); for (let x = 1.3; x < 13; x += 1.3) pane(m, x - 0.012, x + 0.012, 18, top - 0.1, 0.01) })
  // roof: 14 grey bars across the ridge, 9.5 m long and 4.2 m apart, small round vents in pairs between some, thin joints along the sheet (aerial 25; which gaps hold vents is a guess)
  const ry = top - 0.9; m.look({ col: 0x85888b, rough: 0.8, age: 0.3 }); for (let i = 0; i < 14; i++) for (const [u, v] of [[-24.1, -19.7], [-19.1, -14.6]]) m.box(9 + i * 4.17, ry, (u + v) / 2, 0.9, 0.12, v - u, 'b')
  m.look({ col: 0x5b5e61, rough: 0.6, metal: 0.4 }); for (const i of [0, 1, 3, 4, 6, 10, 11, 12]) for (const z of [-21.2, -17.6]) m.lathe(11.1 + i * 4.17, ry, z, [[0.32, 0], [0.32, 0.4], [0.45, 0.45], [0.3, 0.75], [0, 0.85]], 8)
  m.look({ col: 0xb7b8b6, rough: 0.7, age: 0.4 }); for (const z of [-28.6, -19.4, -11.2]) deck(m, x0 + 0.8, x1 - 0.8, z - 0.07, z + 0.07, ry + 0.045)
})
/** The black slab with red letters at the corner of the drive: 18 m high by the solved camera (+-2 m); its foot at (-509, 406.3). In 2025 it was still a bare lattice. */
export const PYLON = { x: -509, z: 406.3, w: 2.6, d: 0.9, h: 18, t: -48 }, MAST = { x: -523.5, z: 255.9, h: 19 }
const pylon: Piece = (m, ctx, near) => {
  const y = ctx.ground.base(PYLON.x, PYLON.z); m.push().move(PYLON.x, y, PYLON.z).turn(PYLON.t); m.look(BLACK); m.box(0, -0.4, 0, PYLON.w, PYLON.h + 0.4, PYLON.d)
  if (near) { m.look(CONC); m.box(0, -0.4, 0, PYLON.w + 0.8, 0.75, PYLON.d + 0.8); for (const s of [0, 180]) { m.push().turn(s).move(0.55, 5.2, PYLON.d / 2).roll(90); m.look({ ...RED, glow: 1 }); words(m, 'T-WORKS', 0, -0.2, 0.05, 1.45, { w: 0.22, d: 0.05 }); m.pop() } m.look({ col: 0x3d4046, metal: 0.5, rough: 0.5 }); for (let k = 1; k < 9; k++) m.box(0, k * 2, 0, PYLON.w + 0.02, 0.03, PYLON.d + 0.02, 'tb') } else { m.look(RED); pane(m, -0.5, 0.5, 5.2, 14.5, PYLON.d / 2 + 0.02) }
  m.pop()
  // red-brown lattice mast in the plant yard
  const g = ctx.ground.base(MAST.x, MAST.z); m.push().move(MAST.x, g, MAST.z).turn(12); m.look({ col: 0x7d3a30, rough: 0.7, metal: 0.3, age: 0.6 }); const r = near ? 0.06 : 0.12
  for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]]) m.bar([x, 0, z], [x, MAST.h, z], r, r, near ? 4 : 3)
  if (near) for (let k = 0; k < 14; k++) for (let s = 0; s < 4; s++) { m.push().turn(s * 90); const a = k * 1.36, o = k % 2 ? 0.6 : -0.6; m.bar([o, a, 0.6], [-o, a + 1.36, 0.6], 0.03, 0.03, 3); m.pop() }
  m.look(CONC); m.box(0, -0.3, 0, 2, 0.9, 2); m.pop()
}
/** Garden before the front: terrace with steps, dark lined stone with water, pale path, island (its trees are real plants, data/dossier/clear/t-hub.json). Corners from aerial 01, +-3 m. */
export const GARDEN = { x0: 18, x1: 74, z0: 12, z1: 64 }
const inside = (x: number, z: number) => z < 12 + (x - 18) * 0.93 && x < 74.6 && z > 11.5, island = (x: number, z: number) => z > 24 && x > 33 && x < 56.5 && z < 40, path = (x: number, z: number) => x > 63.6 && x < 67.6 && z > 26, lawn = (_x: number, z: number) => z > 50
const garden: Piece = (m, ctx) => within(m, WORKS, () => {
  const each = (yes: (x: number, z: number) => boolean) => floor(m, ctx, WORKS, 18, 74, 12, 64, 2, 0.02, (x, z) => !inside(x, z) || !yes(x, z))
  m.look({ tex: TEX.granite_clad, col: 0x34383c, rough: 0.35, age: 0.25 }); each((x, z) => !island(x, z) && !path(x, z) && !lawn(x, z)); m.look({ tex: TEX.paver_zigzag, col: 0xb3aca0, rough: 0.85 }); each(path); m.look({ tex: TEX.lawn }); each((x, z) => lawn(x, z) && !path(x, z)); m.look({ tex: TEX.grass_dry }); each((x, z) => island(x, z) && !path(x, z))
  // level steps: thin lighter noses along x, as the lines in the picture run
  m.look({ col: 0x565b60, rough: 0.5, age: 0.2 }); for (let z = 14; z < 50; z += 2) { const a = Math.max(18, 18 + (z - 12) / 0.93 + 1.5); for (let x = a; x < 73; x += 4) { const e = Math.min(73, x + 4); if (island((x + e) / 2, z) || path((x + e) / 2, z)) continue; const y0 = foot(ctx, WORKS, x, z) + 0.05, y1 = foot(ctx, WORKS, e, z) + 0.05; m.quad([x, y0, z + 0.05], [e, y1, z + 0.05], [e, y1 + 0.05, z + 0.05], [x, y0 + 0.05, z + 0.05]); m.quad([x, y0 + 0.05, z + 0.05], [e, y1 + 0.05, z + 0.05], [e, y1 + 0.05, z - 0.25], [x, y0 + 0.05, z - 0.25]) } }
  // terrace edge of black granite before the building, small red name and the red figure
  m.look({ tex: TEX.granite_clad, col: 0x2c3034, rough: 0.35, age: 0.2 }); for (let x = 30; x < 66; x += 4) { const y = Math.min(foot(ctx, WORKS, x, 11), foot(ctx, WORKS, x + 4, 11)); m.box(x + 2, y - 0.3, 11.2, 4, 0.85, 0.3) }
  const g = foot(ctx, WORKS, 41, 9.8); m.push().move(38.2, g + 0.05, 9.8); m.look(RED); words(m, 'T-WORKS', 0, 0.08, 0, 0.95, { w: 0.26, d: 0.3 }); m.bar([6.4, 0, 0], [6.4, 2, 0], 0.12, 0.12, 8); m.bar([6.4, 2, 0], [6.9, 2.35, 0.1], 0.12, 0.16, 8, true); m.pop()
})
/** Grey cobbles round the building, plant yard at the NW end. */
export const YARD = { x0: -21, x1: -3, z0: -44, z1: -8 }
const yard: Piece = (m, ctx) => within(m, WORKS, () => {
  const at = (x: number, z: number) => foot(ctx, WORKS, x, z), Y = YARD
  m.look({ tex: TEX.paver_zigzag, col: 0x8d8c88, rough: 0.85 }); floor(m, ctx, WORKS, 9, 74, 0.2, 11, 4)
  m.look({ tex: TEX.dust_gravel, col: 0x9a948a }); floor(m, ctx, WORKS, Y.x0, Y.x1, Y.z0, Y.z1, 4, 0.02)
  const unit = (x: number, z: number, w: number, h: number, d: number, col: number, t = 0) => { m.push().move(x, at(x, z), z).turn(t); m.look(CONC); m.box(0, -0.4, 0, w + 0.4, 0.6, d + 0.4); m.look({ tex: TEX.corrugated, col, rough: 0.6, metal: 0.2, age: 0.5, bump: 0.5 }); m.box(0, 0.2, 0, w, h, d); m.look({ col: 0x2a2c2e, rough: 0.8 }); pane(m, -w * 0.4, w * 0.4, 0.6, h * 0.8, d / 2 + 0.02); m.pop() }
  unit(-12, -32.7, 5, 2.6, 2.4, 0x7fa287, 20); unit(-10.7, -37.7, 5, 2.6, 2.4, 0x7fa287, 20); unit(-19, -34, 2.4, 2.6, 6, 0xc9c6be); unit(-18.6, -39.5, 2.4, 2.4, 6, 0xb5b8ba); unit(-14.5, -19, 3.4, 2.7, 2.6, 0xc4c7c6); unit(-9.5, -17.7, 3, 2.2, 2.4, 0xb9b0a0); unit(-9, -25, 2.8, 2, 2, 0x8f9698)
  m.look({ col: 0x3c7fae, rough: 0.6, age: 0.5 }); m.bar([-20, at(-20, -28) + 0.4, -28], [-12, at(-12, -24) + 0.4, -24], 0.12, 0.12, 6); m.look({ tex: TEX.galvanised }); for (const [x, z] of [[-12, -32.7], [-10.7, -37.7]]) m.bar([x + 1.6, at(x, z) + 2.6, z], [x + 1.6, at(x, z) + 5.2, z], 0.13, 0.13, 8)
  // bar fence round the yard, open towards the lane
  m.look({ tex: PATTERN.bars, col: 0x23262a, pitch: 0.13, fill: 0.16, rough: 0.6 }, BUCKET.CUT); for (const [a, b] of [[[Y.x0, Y.z1], [Y.x0, Y.z0]], [[Y.x0, Y.z0], [Y.x1, Y.z0]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 4); for (let i = 0; i < n; i++) { const p = (t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], q = p(i / n), r = p((i + 1) / n), y0 = at(q[0], q[1]), y1 = at(r[0], r[1]); m.quad([q[0], y0, q[1]], [r[0], y1, r[1]], [r[0], y1 + 2, r[1]], [q[0], y0 + 2, q[1]], L * i / n, 0, L * (i + 1) / n, 2) } }
})
export const WORKS_MASS: readonly Piece[] = [body, pylon]
export const WORKS_NEAR: readonly Piece[] = [body, facade, pylon]
export const WORKS_CLOSE: readonly Piece[] = [garden, yard]
