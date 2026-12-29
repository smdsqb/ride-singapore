// Lemon Tree Premier (way 342043941), the white hotel beside the main road. South and east side after the photo data/raw/photos/towers-hitec/lemon_tree_hotel_in_hitec_city.jpg,
// west side and roof after the aerial picture 19: 13 rows and 11 window columns to the south, 9 columns in six steps to the east. Roof by laser: y 82.2.
import { BUCKET, GLASS, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import { words, wordsWidth } from '../../build/letters'
import { arc, order, punched, sides, slab } from '../mindspace/kit'
import { G, RING, face, foot, mat, niche, on, shed, side, solar, tank, type Draw, type P, type Side } from './site'
const TOP = 82.2, ROWS = 13, FH = 3.35, Y0 = TOP - 1.35 - ROWS * FH, CREAM = 0xe4e2d6
const win = (seed: number) => ({ fh: FH, w: 1.75, h: 1.55, sill: 0.95, deep: 0.2, col: CREAM, tex: TEX.acp_panel, glass: PANE.greyGreen[0], mirror: PANE.greyGreen[1], lit: 0.42, seed, to: TOP, age: 0.75, rough: 0.6, panes: 2 })
/** Corner points: the east side goes back in five steps of half a metre and ends in a round corner. */
const E0 = RING.hotel[2], E1 = RING.hotel[3], STEPS = [13.4, 17.5, 21.3, 25.3, 29.1], BACK = 0.55
const eastPath = (): P[] => {
  const L = Math.hypot(E1[0] - E0[0], E1[1] - E0[1]), u: P = [(E1[0] - E0[0]) / L, (E1[1] - E0[1]) / L], n: P = [-u[1], u[0]], at = (x: number, z: number): P => [E0[0] + u[0] * x + n[0] * z, E0[1] + u[1] * x + n[1] * z], p: P[] = [at(0, 0.6)]; let z = 0.6
  for (const x of STEPS) { p.push(at(x, z)); z -= BACK; p.push(at(x, z)) } p.push(at(L - 5, z)); for (let i = 1; i <= 5; i++) { const a = i / 5 * 80 * Math.PI / 180; p.push(at(L - 5 + 5 * Math.sin(a), z - 5 * (1 - Math.cos(a)))) } return p
}
/** Outline as built: map corners, stepped east side. */
export const HOTEL: P[] = order([RING.hotel[0], RING.hotel[1], ...eastPath()])
const south: Draw = (m, ctx, near) => {
  const s = side(RING.hotel[1], eastPath()[0]), y = foot(s, G(ctx)), at = Array.from({ length: 11 }, (_, i) => 13 + 3.44 * i)
  on(m, s.A, s.B, () => {
    const a = 10.7, cx = at[10], lo = Y0 + (ROWS - 1) * FH + 0.75
    // The top window of the last column is a loggia; the wall is drawn in two parts so that it is a real hole.
    punched(m, near, s, Y0, ROWS, { ...win(3), at: at.slice(0, 10), from: y }, a, cx - 1.8); punched(m, near, s, Y0, ROWS - 1, { ...win(5), at: [cx], from: y, to: lo }, cx - 1.8, s.L); m.look(mat(near, TEX.acp_panel, CREAM, { rough: 0.6, age: 0.75 })); face(m, cx - 1.8, s.L, lo + 2.1, TOP, 0); face(m, cx + 1.8, s.L, lo, lo + 2.1, 0)
    if (near) { niche(m, cx - 1.8, cx + 1.8, lo, lo + 2.1, 2, () => m.look({ col: 0x9a978c, rough: 0.8 })); rail(m, cx - 1.8, cx + 1.8, lo) } else { m.look({ col: 0x8f8c82, rough: 0.8 }); face(m, cx - 1.8, cx + 1.8, lo, lo + 2.1, -0.02) }
    // Grey strip at the west end with the tall pale panel in its red frame.
    m.look(mat(near, TEX.acp_panel, 0x77757c, { rough: 0.5, age: 0.4 })); face(m, 0, a, y, TOP, 0); const p0 = 2.2, p1 = 6.4, q0 = Y0 + 2.2, q1 = TOP - 3; m.look(mat(near, TEX.acp_panel, 0xd2d6de, { rough: 0.5 })); face(m, p0, p1, q0, q1, 0.05); m.look({ col: 0xa3242b, rough: 0.45, age: 0.3 }); if (near) for (const [x, w] of [[p0, 0.36], [p1, 0.36]] as const) m.box(x, q0, 0.12, w, q1 - q0, 0.26, 'nb'); if (near) for (const Y of [q0, q1]) m.box((p0 + p1) / 2, Y - 0.18, 0.12, p1 - p0 + 0.36, 0.36, 0.26, 'n')
    // Long low glass roof along the foot, with the restaurant behind it. guess: doors.
    const h = 40.2; m.glass(...GLASS.grey, 0.85, 9, { rooms: ROOMS.lobby, spandrel: 0.06, joints: 2 }); if (near) { m.quad([12, y, 1.95], [s.L - 2, y, 1.95], [s.L - 2, h - 0.6, 1.95], [12, h - 0.6, 1.95], 0, 0, 18, 1); m.quad([s.L - 2, y, 1.95], [s.L - 2, y, 0], [s.L - 2, h, 0], [s.L - 2, h - 0.6, 1.95], 0, 0, 2, 1).quad([12, y, 0], [12, y, 1.95], [12, h - 0.6, 1.95], [12, h, 0], 0, 0, 2, 1) }
    m.look({ col: 0x565b5d, rough: 0.4, metal: 0.3 }); m.quad([11, h - 0.7, 2.8], [s.L - 1, h - 0.7, 2.8], [s.L - 1, h + 0.2, 0], [11, h + 0.2, 0]); if (near) { m.look({ col: 0xd8d9d4, rough: 0.5 }).box((s.L + 10) / 2, h - 0.95, 2.8, s.L - 12, 0.28, 0.12, ''); for (let x = 12; x < s.L - 1; x += 3.4) m.quad([x - 0.04, h - 0.66, 2.8], [x + 0.04, h - 0.66, 2.8], [x + 0.04, h + 0.24, 0], [x - 0.04, h + 0.24, 0]) }
  })
}
const rail = (m: Mesher, a: number, b: number, y: number) => { m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.18, col: 0xc9cbc8, rough: 0.5 }, BUCKET.CUT); face(m, a, b, y, y + 1, -0.06); m.look({ col: 0xc9cbc8, rough: 0.5 }).box((a + b) / 2, y + 0.98, -0.06, b - a, 0.06, 0.06, '') }
const east: Draw = (m, ctx, near) => {
  const p = eastPath(), g = G(ctx), y = foot({ A: E0, B: E1 }, g), cols = [11.5, 15.4, 19.4, 23.3, 27.2, 31.4, 35.4]; let run = 0, k = 0
  for (let i = 0; i + 1 < p.length; i++) {
    const s: Side = side(p[i], p[i + 1]), step = s.L < 0.6; on(m, s.A, s.B, () => {
      if (step) { m.look(mat(near, TEX.acp_panel, CREAM, { rough: 0.6, age: 0.75 })); face(m, 0, s.L, y, TOP, 0); return }
      if (run === 0) { // the wide loggia at the corner
        const a = 1.4, b = 9.2, lo = Y0 + (ROWS - 1) * FH + 0.4; punched(m, near, s, Y0, ROWS, { ...win(7), at: [cols[0]], from: y }, b, s.L); m.look(mat(near, TEX.acp_panel, CREAM, { rough: 0.6, age: 0.75 })); face(m, 0, b, y, lo, 0); face(m, 0, b, lo + 2.5, TOP, 0); face(m, 0, a, lo, lo + 2.5, 0); if (near) { niche(m, a, b, lo, lo + 2.5, 2.4, () => m.look({ col: 0x9a978c, rough: 0.8 })); rail(m, a, b, lo) } else { m.look({ col: 0x8f8c82, rough: 0.8 }); face(m, a, b, lo, lo + 2.5, -0.02) }
      } else { const at = i < 11 ? cols.filter(c => c > run && c < run + s.L).map(c => c - run) : i === 12 || i === 14 ? [s.L / 2] : []; punched(m, near, s, Y0, ROWS, { ...win(11 + i), at, w: i < 11 ? 1.75 : 1.2, from: y }) } })
    if (!step) run += s.L; k++
  } void k
}
const rest: Draw = (m, ctx, near) => {
  const g = G(ctx), S = sides(RING.hotel); { const s = S[0], y = foot(s, g); on(m, s.A, s.B, () => { punched(m, near, s, Y0, ROWS, { ...win(31), at: Array.from({ length: 9 }, (_, i) => 5 + 4.2 * i), w: 1.5, from: y }); if (near) { m.look({ col: 0xcfcdc2, rough: 0.7 }); for (const r of [4, 8, 12]) m.box(s.L / 2, Y0 + r * FH - 0.1, 0.3, s.L - 4, 0.14, 0.6, 'n') } }) }
  { const e = eastPath(), s = side(e[e.length - 1], RING.hotel[0]), y = foot(s, g); on(m, s.A, s.B, () => punched(m, near, s, Y0, ROWS, { ...win(37), at: Array.from({ length: 11 }, (_, i) => 5 + 4 * i), from: y })) } // guess: north side as the south side
  m.look(mat(near, TEX.concrete, 0x9d9a90, { rough: 0.9, age: 0.7 })).cap(HOTEL, near ? TOP - 1.1 : TOP); if (near) for (const s of sides(HOTEL)) on(m, s.A, s.B, () => { m.look({ col: 0xd6d4c8, rough: 0.6 }); m.quad([0, TOP, 0], [s.L, TOP, 0], [s.L - s.t1 * 0.25, TOP, -0.25], [s.t0 * 0.25, TOP, -0.25]).quad([s.L, TOP - 1.1, -0.25], [0, TOP - 1.1, -0.25], [0, TOP, -0.25], [s.L, TOP, -0.25]) })
}
/** Roof: grey screens, glazed roofs, white cooling units in a row, blue sheds and tanks; the letters stand on the south edge. */
const top: Draw = (m, ctx, near) => {
  const y = TOP - 1; shed(m, near, -690, -560, 12, 15, 17, y, 3.2, 0x6d726e); shed(m, near, -671, -551, 12, 13, 7, y, 2.6, 0xa9b9bf, 0); shed(m, near, -667, -563, 12, 8, 8, y, 4.2, 0xdedcd2, TEX.plaster_stained)
  if (near) { solar(m, true, -690, -560, 12, 14, 16, y + 3.2, 2.6); for (let i = 0; i < 5; i++) { const x = -686 + i * 5.1, z = -576.5 + i * 1.1; m.look({ col: 0xd9dbd8, rough: 0.5, age: 0.5 }).box(x, y, z, 3.4, 2.9, 2.8); m.look({ col: 0x353b40, rough: 0.7 }).lathe(x, y + 2.9, z, [[1.1, 0], [1.1, 0.35], [0.9, 0.35], [0.9, 0.05]], 9) } shed(m, true, -698, -578, 5, 5, 6, y, 2.6, 0x2f8fcb); shed(m, true, -658, -561, 12, 6, 7, y, 2.6, 0x3a97d0); shed(m, true, -655.5, -537, 12, 6.5, 3, y, 2.4, 0x3a97d0); for (let i = 0; i < 5; i++) tank(m, -675 + i * 2.1, -541.5 + i * 0.45, y, 0.85, i % 2 ? 0x1d1f22 : 0xe4e4de)
    // Screen behind the coolers
    m.push().move(-676, 0, -579.3).turn(12); m.look({ tex: PATTERN.mesh, pitch: 0.3, fill: 0.5, col: 0x8a9093, rough: 0.6 }, BUCKET.CUT); face(m, -11, 11, y, y + 4.6, 0); m.look({ col: 0x7b8184, rough: 0.6 }); for (let i = 0; i <= 5; i++) m.box(-11 + i * 4.4, y, 0, 0.14, 4.7, 0.14, 'b'); m.pop()
    const s = side(RING.hotel[1], eastPath()[0]); on(m, s.A, s.B, () => { const H = 1.5, w = wordsWidth('lemon tree', H); m.look({ col: 0x5c6460, rough: 0.6 }); for (const Y of [TOP + 0.5, TOP + 1.9]) m.box(17.6 + w / 2, Y, -0.42, w + 3.2, 0.09, 0.09, ''); for (let i = 0; i < 6; i++) m.box(16.4 + i * (w + 2.6) / 5, TOP - 0.2, -0.42, 0.08, 2.3, 0.08, 'b'); m.look({ col: 0x2c7a4a, rough: 0.45, glow: 0.7 }); words(m, 'lemon tree', 18.6, TOP + 0.45, -0.34, H, { d: 0.12, back: true, w: 0.16 }); m.look({ col: 0x58a13c, rough: 0.45, glow: 0.6 }); m.push().move(16.9, TOP + 1.15, -0.3).tilt(90).lathe(0, 0, 0, [[0.95, 0], [0.95, 0.12], [0, 0.12]], 14).pop() }) }
}
export const hotel: readonly (readonly [string, Draw])[] = [['hotel S', south], ['hotel E', east], ['hotel W and N', rest], ['hotel roof', top]]
void arc; void slab
