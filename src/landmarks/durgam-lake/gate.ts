import { BUCKET, PATTERN, ROOMS, type Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { words } from '../../build/letters'
import { skin, band, boulder, clamp, gardenLamp, type Gr, grid, type P, hedge, mix, on, rnd, walk } from './kit'
import { CHERUVU, DURGAM, FRONT, HI1, HI2, MANA, TE1, TE2, word } from './words'
/**
 * The park gate east of Durgam Cheruvu Road. The map has no point for it (its gate node 13361167062 is a private drive across the road). Place: walls and
 * roof triangulated from the two aerials, about 6 m; direction: sun on the wall and view through the gate in durgam_cheruvu_33962.jpg, about 10 degrees.
 * Sizes from the man beside the ticket wall in rayadurgam_cheruvu_lakefront.jpg. guess: the scaffold of November 2025 is gone and the white roof is back.
 * Local frame: x to the right of somebody who stands before the gate, z towards him, y above the ground at the gate.
 */
export const GATE: P = [611, 214], LOOK = 40
const C = Math.cos(LOOK * Math.PI / 180), S = Math.sin(LOOK * Math.PI / 180)
export const W = (x: number, z: number): P => [GATE[0] + C * x - S * z, GATE[1] + S * x + C * z]
export const ground = (g: Gr) => g.base(...W(0, 1.5))
const at = (m: Mesher, g: Gr, f: () => void) => on(m, GATE[0], ground(g), GATE[1], LOOK, f)
/** Sunlit stone in durgam_cheruvu_77383.jpg is #b5664f; the picture of the game comes out more saturated, hence a little less here. */
const RED = 0xa66753, SAND = TEX.plaster_stained
/** A wall of split sandstone: slabs of many sizes, each a little in or out, with dark joints. Face to +z; `top` may rise along x. */
export function slabs(m: Mesher, x0: number, x1: number, y0: number, top: (x: number) => number, z: number, seed: number, hole?: readonly [number, number, number, number]) {
  m.look({ col: 0x74412f, rough: 0.95 }); if (!hole) m.quad([x0, y0, z - 0.03], [x1, y0, z - 0.03], [x1, top(x1) - 0.02, z - 0.03], [x0, top(x0) - 0.02, z - 0.03]); else for (const [a, b, c, d] of [[x0, hole[0], y0, top(x0)], [hole[1], x1, y0, top(x1)], [hole[0], hole[1], y0, hole[2]], [hole[0], hole[1], hole[3], top(x0)]]) m.quad([a, c, z - 0.03], [b, c, z - 0.03], [b, d, z - 0.03], [a, d, z - 0.03]); const H = Math.max(top(x0), top(x1))
  for (let y = y0, r = 0; y < H - 0.05; r++) {
    let h = 0.55 + 0.5 * rnd(seed + r * 3.7); if (H - y - h < 0.3) h = H - y; const cut = hole ? [hole[2], hole[3]].find(c => y < c - 0.02 && y + h > c - 0.2) : undefined; if (cut !== undefined) h = cut - y
    let x = x0; for (let k = 0; x < x1 - 0.02; k++) {
      let w = 0.8 + 1.3 * rnd(seed + r * 11 + k * 5.3); if (x1 - x - w < 0.35) w = x1 - x; const inRow = hole && y + h / 2 > hole[2] && y + h / 2 < hole[3]; if (inRow) { if (x < hole[0] && x + w > hole[0] - 0.3) w = hole[0] - x; else if (x >= hole[0] - 0.02 && x < hole[1] - 0.02) { x = hole[1]; continue } }
      const a = x + 0.004, b = x + w - 0.004, d = z + 0.035 * (rnd(seed + r * 7 + k) - 0.4), ya = Math.min(y + h - 0.007, top(a)), yb = Math.min(y + h - 0.007, top(b)), q = rnd(seed + r * 17 + k * 3)
      if (ya > y + 0.05 || yb > y + 0.05) { m.look({ tex: SAND, col: mix(RED, q > 0.6 ? 0xb47660 : 0x935947, Math.abs(q - 0.55) * 1.1), rough: 0.93, bump: 1, age: 0.5 }); const t = 0.5 * rnd(seed + r + k * 9); m.quad([a, y, d], [b, y, d], [b, Math.max(y, yb), d], [a, Math.max(y, ya), d], x * 0.55 + t * 9, y * 0.55 + t * 5, b * 0.55 + t * 9, (y + h) * 0.55 + t * 5) } x += w
    } y += h
  }
}
const slabBox = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, seed: number, hole?: readonly [number, number, number, number], faces = 'nesw') => {
  const w = x1 - x0, d = z1 - z0, t = () => y1; if (faces.includes('s')) slabs(m, x0, x1, y0, t, z1, seed, hole); if (faces.includes('n')) { m.push().move(x0 + x1, 0, z0 + 0).turn(180); slabs(m, x0, x1, y0, t, 0, seed + 5); m.pop() }
  if (faces.includes('e')) { m.push().move(x1, 0, z1).turn(-90); slabs(m, 0, d, y0, t, 0, seed + 9); m.pop() } if (faces.includes('w')) { m.push().move(x0, 0, z0).turn(90); slabs(m, 0, d, y0, t, 0, seed + 13); m.pop() }
  m.look({ tex: TEX.granite_clad, col: 0x9c6450, rough: 0.8 }).box((x0 + x1) / 2, y1 - 0.02, (z0 + z1) / 2, w + 0.04, 0.06, d + 0.04, 'b')
}
/** x where the walls stand: low wall, ticket wall, its lower part by the gate, opening, right pylon. */
export const X = { low: -18.4, ticket: -15, hindi: -8.7, open: -4.6, pylon: 4.6, step: 6.15, end: 10.6 }, TOP = { low: 3.1, ticket: 5.3, hindi: 4.4, step: 4.6, pylon: 5.9 }
/** The tall slab is hardly deeper than a wall: rayadurgam_cheruvu_lakefront.jpg shows 24 of 1280 pixels of its end; the lower block by the gate is deep (77383). */
export const THIN = 0.8
export function walls(m: Mesher, g: Gr) { at(m, g, () => {
  slabBox(m, X.low, X.ticket, -0.9, TOP.low, -0.75, -0.3, 3, undefined, 'nsw'); slabBox(m, X.ticket, X.hindi + 0.6, -0.9, TOP.ticket, -4.2, 0, 21, [-13.6, -9.5, 1.15, 2.65], 'nsw')
  m.push().move(X.hindi + 0.6, 0, 0).turn(-90); slabs(m, 0, 4.2, TOP.hindi - 0.3, () => TOP.ticket, 0, 61); m.pop() }) }
export function walls2(m: Mesher, g: Gr) { at(m, g, () => {
  slabBox(m, X.hindi, X.open, -0.9, TOP.hindi, -4, 0.35, 41, undefined, 'nse'); slabBox(m, X.pylon, X.step, -0.9, TOP.step, -3.4, 0.2, 77, undefined, 'nsw'); slabBox(m, X.step, X.end, -0.9, TOP.pylon, 0.2 - THIN, 0.2, 93)
  // two walls with rising tops between the pylon and the great boulder, the first dark with moss
  for (const [x0, z0, x1, z1, h0, h1, tex, col] of [[9.4, -2.9, 13.4, -4.9, 4, 5.1, TEX.granite_clad, 0x545b55], [13.4, -4.9, 16, -6.1, 5.2, 5.7, TEX.plaster_stained, 0xa3a49e]] as const) { const l = Math.hypot(x1 - x0, z1 - z0), a = -(z1 - z0) / l * 0.12, b = (x1 - x0) / l * 0.12, v = (e: number, y: number, s: number): V3 => [(e ? x1 : x0) + a * s, y, (e ? z1 : z0) + b * s]; m.look({ tex, col, rough: 0.8, age: 0.9 }).quad(v(0, -0.9, 1), v(1, -0.9, 1), v(1, h1, 1), v(0, h0, 1)).quad(v(1, -0.9, -1), v(0, -0.9, -1), v(0, h0, -1), v(1, h1, -1)).quad(v(0, h0, 1), v(1, h1, 1), v(1, h1, -1), v(0, h0, -1)).quad(v(1, -0.9, 1), v(1, -0.9, -1), v(1, h1, -1), v(1, h1, 1)) } }) }
export function ticket(m: Mesher, g: Gr) { at(m, g, () => {
  const a = -13.6, b = -9.5, y0 = 1.15, y1 = 2.65 // window, hood, sill of polished red granite
  m.look({ col: 0x8c4c3b, rough: 0.9 }).quad([a, y0, 0.03], [a, y0, -0.4], [a, y1, -0.4], [a, y1, 0.03]).quad([b, y0, -0.4], [b, y0, 0.03], [b, y1, 0.03], [b, y1, -0.4]).quad([a, y1, 0.03], [b, y1, 0.03], [b, y1, -0.4], [a, y1, -0.4]); m.glass(0x2f3a3c, 0.55, 0.9, 7, { rooms: ROOMS.shop, spandrel: 0, joints: 1 }).quad([a, y0, -0.36], [b, y0, -0.36], [b, y1, -0.36], [a, y1, -0.36], 0, 0, 3, 1)
  m.look({ col: 0x4a4f50, rough: 0.4, metal: 0.5 }); for (const x of [a + 0.03, a + 1.37, a + 2.73, b - 0.03]) m.box(x, y0, -0.34, 0.05, y1 - y0, 0.05, 'b')
  m.look({ tex: SAND, col: 0xb06a53 }).box(-11.75, y1, 0.26, 4.7, 0.24, 0.62, ''); m.look({ tex: TEX.granite_clad, col: 0x6b4a41, rough: 0.2, bump: 0.2 }).box(-11.55, y0 - 0.24, 0.2, 4.9, 0.24, 0.5, '')
  m.look({ col: 0xf1efe6, rough: 0.8 }).quad([-10.25, 1.75, -0.33], [-9.75, 1.75, -0.33], [-9.75, 2.1, -0.33], [-10.25, 2.1, -0.33]).quad([-12, 1.24, -0.33], [-11.3, 1.24, -0.33], [-11.3, 1.66, -0.33], [-12, 1.66, -0.33]); m.look({ col: 0x7fb2cf }).quad([-10.3, 1.24, -0.32], [-9.7, 1.24, -0.32], [-9.7, 1.68, -0.32], [-10.3, 1.68, -0.32]).quad([-13.4, 1.3, -0.33], [-12.55, 1.3, -0.33], [-12.55, 1.95, -0.33], [-13.4, 1.95, -0.33])
  // letters of dark metal, 5 cm off the stone
  m.look({ col: 0xe6e2d8, rough: 0.5 }); words(m, 'A CSR INITIATIVE BY', 8.35, 3.75, 0.26, 0.12, { mid: true }); m.look({ col: 0x26283a, rough: 0.4, metal: 0.3 }); words(m, 'K RAHEJA CORP', 8.35, 3.35, 0.26, 0.26, { mid: true }); m.look({ col: 0x4d4a46, rough: 0.4, metal: 0.6 }); word(m, TE1, -12.5, 4.05, 0.05, 0.6, 0.05); word(m, TE2, -11.7, 3.45, 0.05, 0.4, 0.05); word(m, HI1, -8.05, 3.55, 0.4, 0.62, 0.05); word(m, HI2, -7.35, 3.02, 0.4, 0.42, 0.05); word(m, DURGAM, -14.7, 4.32, 0.05, 0.4, 0.05); word(m, CHERUVU, -14.7, 3.95, 0.05, 0.4, 0.05); word(m, FRONT, -14.6, 3.5, 0.05, 0.42, 0.05)
  for (const [x, y, z] of [[-17.6, 2.2, -0.3], [-16.2, 2.2, -0.3], [-14.4, 2.93, 0], [-12.6, 2.93, 0], [-10, 2.93, 0], [-6.6, 2.7, 0.35], [6.9, 2.55, 0.2], [9.8, 2.55, 0.2]]) lamp(m, x, y, z) }) }
const lamp = (m: Mesher, x: number, y: number, z: number) => { m.look({ col: 0x9aa0a2, rough: 0.4, metal: 0.5 }).box(x, y, z + 0.09, 0.12, 0.2, 0.16, 'tb'); m.look({ col: 0xffe9c4, glow: 1, rough: 0.3 }).quad([x - 0.05, y + 0.2, z + 0.16], [x + 0.05, y + 0.2, z + 0.16], [x + 0.05, y + 0.2, z + 0.03], [x - 0.05, y + 0.2, z + 0.03]).quad([x - 0.05, y, z + 0.03], [x + 0.05, y, z + 0.03], [x + 0.05, y, z + 0.16], [x - 0.05, y, z + 0.16]) }
/** The white arched truss roof over the opening. */
export function roof(m: Mesher, g: Gr) { at(m, g, () => {
  const a = -6.2, b = 6.35, L = b - a, n = 13, up = 7.15, low = (x: number) => { const t = (x - a) / L; return 5.35 + 1.25 * (1 - (2 * t - 1) ** 2) }, wh = { col: 0xc9c9c2, rough: 0.55, metal: 0.25, age: 0.6 }; m.look(wh)
  for (const z of [0, -2.6]) { m.box((a + b) / 2, up - 0.09, z, L, 0.18, 0.12, ''); for (let i = 0; i < n; i++) { const x = a + L * i / n, X = a + L * (i + 1) / n; m.bar([x, low(x), z], [X, low(X), z], 0.085, 0.085, 5); m.bar([x, low(x), z], [x, up, z], 0.045, 0.045, 4); m.bar(i % 2 ? [x, up, z] : [x, low(x), z], i % 2 ? [X, low(X), z] : [X, up, z], 0.038, 0.038, 4) } m.bar([b, low(b), z], [b, up, z], 0.06, 0.06, 4) }
  for (let i = 0; i <= n; i += 2) { const x = a + L * i / n; m.box(x, up + 0.06, -1.3, 0.08, 0.12, 3.5, '').bar([x, low(x), 0], [x, low(x), -2.6], 0.035, 0.035, 4) }
  for (const x of [a + 0.15, b - 0.45]) for (const z of [0, -2.6]) m.bar([x, x < 0 ? TOP.hindi : TOP.step, z], [x, low(x) + 0.05, z], 0.1, 0.1, 8); for (const x of [-3.9, 3.9]) m.bar([x, -0.2, -2.6], [x, low(x), -2.6], 0.11, 0.11, 8)
  m.look({ tex: TEX.corrugated, col: 0xe3e4de, rough: 0.5, age: 0.7 }).box((a + b) / 2, up + 0.18, -1.3, L + 1.2, 0.09, 3.9, ''); m.look({ col: 0xdcdcd5, rough: 0.5 }).box((a + b) / 2, up + 0.02, 0.66, L + 1.24, 0.34, 0.06, '').box((a + b) / 2, up + 0.02, -3.26, L + 1.24, 0.34, 0.06, '').box(a - 0.6, up + 0.02, -1.3, 0.06, 0.34, 3.9, '').box(b + 0.6, up + 0.02, -1.3, 0.06, 0.34, 3.9, '')
  for (const x of [-2.6, 2.6]) { m.look({ col: 0x2d2f30, rough: 0.5 }).lathe(x, low(x) - 0.42, -1.3, [[0.3, 0], [0.26, 0.1], [0.05, 0.3]], 10); m.look({ col: 0xfff1d8, glow: 1 }).lathe(x, low(x) - 0.42, -1.3, [[0.01, 0.02], [0.28, 0.02]], 10) } }) }
/** Leaves of the gate with crossing lancet arches; the small one stands open. */
export function leaves(m: Mesher, g: Gr) { at(m, g, () => {
  const col = 0x8d4937, w = 2.15, H = 1.92, steel = { col, rough: 0.55, metal: 0.25, age: 0.5 }
  const leaf = () => { m.look(steel).box(0.05, 0.12, 0, 0.09, H, 0.07).box(w - 0.05, 0.12, 0, 0.09, H, 0.07).box(w / 2, 0.12, 0, w, 0.09, 0.07, '').box(w / 2, H + 0.02, 0, w, 0.1, 0.08, ''); const y0 = 0.2, h = H - 0.2
    for (let i = -2; i < 9; i++) for (const s of [1, -1]) { let p: V3 | null = null; for (let k = 0; k <= 6; k++) { const t = k / 6, x = 0.12 + i * 0.32 + s * 0.8 * (1 - Math.cos(t * 1.45)), q: V3 = [x, y0 + h * t, 0]; if (p) { let A: V3 = p, B: V3 = q; const lo = 0.09, hi = w - 0.09; if (!(A[0] < lo && B[0] < lo) && !(A[0] > hi && B[0] > hi)) { const c = (P: V3, Q: V3): V3 => { if (P[0] >= lo && P[0] <= hi) return P; const e = P[0] < lo ? lo : hi, f = (e - P[0]) / (Q[0] - P[0]); return [e, P[1] + (Q[1] - P[1]) * f, 0] }; const a = c(A, B), b = c(B, A); m.bar(a, b, 0.021, 0.021, 4) } } p = q } } }
  for (let i = 0; i < 4; i++) { m.push().move(X.open + 0.15 + i * (w + 0.12), 0, -0.6); leaf(); m.look(steel).box(-0.06, -0.2, 0, 0.12, H + 0.45, 0.12); m.pop() } m.look(steel).box(X.pylon - 0.1, -0.2, -0.6, 0.12, H + 0.45, 0.12)
  const plate = (x: number, y: number, h: number, c: number) => { m.look({ col: 0xeff0ec, rough: 0.6 }).box(x, y, -0.52, 0.44, h, 0.02, ''); m.look({ col: c }).quad([x - 0.15, y + 0.1, -0.505], [x + 0.15, y + 0.1, -0.505], [x + 0.15, y + h * 0.62, -0.505], [x - 0.15, y + h * 0.62, -0.505]) }; plate(-3.4, 1.02, 0.6, 0xe2e4e0); plate(-1, 1.25, 0.4, 0x4fa0bd); plate(1.2, 1.25, 0.4, 0x4fa0bd); plate(3.4, 1.1, 0.55, 0xe2e4e0) }) }
export function board(m: Mesher, g: Gr) { at(m, g, () => { // ticket times, beside the gate
  const x = -6.65, y = 0.98, z = 0.42; m.look({ col: 0xb9bfc2, rough: 0.35, metal: 0.6 }).box(x, y, z - 0.02, 1.86, 1.1, 0.04, ''); const f = z + 0.004; m.look({ col: 0xc7332a, rough: 0.5 }).quad([x - 0.92, y + 0.01, f], [x + 0.92, y + 0.01, f], [x + 0.92, y + 0.27, f], [x - 0.92, y + 0.27, f])
  for (const [s, dy, h, c] of [['TICKET ISSUE TIMING :', 0.94, 0.095, 0x2a4fa0], ['MORNING', 0.77, 0.13, 0xc7332a], ['5:00 AM TO 9:00 AM', 0.645, 0.085, 0x2f8c4a], ['EVENING', 0.47, 0.13, 0xc7332a], ['4:00 PM TO 8:00 PM', 0.34, 0.085, 0x2f8c4a], ['PARK ENTRY FEES', 0.17, 0.062, 0xf5f3ec], ['Adult : Rs.10/- - Child : Rs.5/-', 0.06, 0.066, 0xf5f3ec]] as const) { m.look({ col: c, rough: 0.6 }); words(m, s, x, y + dy, f + 0.006, h, { mid: true, w: 0.2 }) } }) }
/**
 * The letter sign stands on a bow: its line in the frame of the gate, from the red letters beside the pylon to the last bar. From rayadurgam_cheruvu_lakefront.jpg, camera
 * solved on the walls, letters taken as 1 m high (size and place follow from that, about 10 %).
 */
export const BOW: P[] = [[10.6, 1.15], [12.5, 2.5], [14.4, 3.3], [16.4, 3.9], [17.7, 4.05], [18.7, 3.5], [19.4, 2.4], [19.9, 1.1], [20.4, -0.5]]
const LINE = (() => { const F: P[] = []; for (let i = 0; i + 1 < BOW.length; i++) for (let k = 0; k < 8; k++) { const [a, b, c, d] = [BOW[Math.max(0, i - 1)], BOW[i], BOW[i + 1], BOW[Math.min(BOW.length - 1, i + 2)]], f = k / 8, h = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3); F.push([h(0), h(1)]) } F.push(BOW[BOW.length - 1]); return walk(F, 0.1) })(), LONG = LINE[LINE.length - 1][4]
/** x, z and direction u metres along the bow. */
const bow = (u: number): readonly [number, number, number, number] => { const t = Math.max(0, Math.min(LINE.length - 1.001, u / LONG * (LINE.length - 1))), i = Math.floor(t), f = t - i, a = LINE[i], b = LINE[i + 1], l = Math.hypot(a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, (a[2] + (b[2] - a[2]) * f) / l, (a[3] + (b[3] - a[3]) * f) / l] }
/** Top of the wall under the letters: 0.3 m over the lawn. */
const foot = (g: Gr) => Math.max(...[[12.5, 2.5], [16.4, 3.9], [19.9, 1.1]].map(p => g.base(...W(p[0], p[1])))) - ground(g) + 0.74
/** Letters before their fence of red-brown bars on a low wall of red stone. */
export function sign(m: Mesher, g: Gr) { at(m, g, () => { const Y = foot(g) // top of the low wall
  m.look({ col: 0x57302a, rough: 0.6, metal: 0.2 }); for (let u = 0.1, i = 0; u < LONG - 0.05; i++) { const [x, z, a, b] = bow(u), h = u < 8 ? 1.3 : 1.45 + 0.4 * (u - 8) / (LONG - 8) + 0.12 * rnd(i * 3); m.push().move(x, 0, z).turn(Math.atan2(b, a) * 180 / Math.PI); m.box(0, Y - 0.1, -0.12 - 0.09 * (i % 2), 0.075, h, 0.09, 'b'); m.pop(); u += i % 5 === 4 ? 0.25 + 0.08 * rnd(i) : 0.145 }
  for (const y of [Y + 0.2, Y + 1.15]) for (let u = 0; u + 0.8 <= LONG; u += 0.8) { const p = bow(u), q = bow(u + 0.8), o = 0.25; m.bar([p[0] + p[3] * o, y, p[1] - p[2] * o], [q[0] + q[3] * o, y, q[1] - q[2] * o], 0.03, 0.03, 4) }
  const big = (w: typeof DURGAM, u: number, y: number, em: number, col: number, d: number) => { m.look({ col, rough: 0.45, age: 0.5 }); word(m, w, u, Y + y, 0, em, d, bow) }
  big(MANA, 0.15, 1.5, 0.97, 0xb5263f, 0.22); big(DURGAM, 2.3, 1.5, 1.4, 0xe9e8e2, 0.34); big(CHERUVU, 2.05, 0.25, 1.36, 0xe9e8e2, 0.34); big(FRONT, 7.55, 0.42, 1.17, 0x2a78b2, 0.16) }) }
/** The low wall under the letters, part of near(). */
export function plinth(m: Mesher, g: Gr) { at(m, g, () => { const Y = foot(g); m.look({ tex: SAND, col: 0x9c5947, rough: 0.9 }); m.sweep(Array.from({ length: 23 }, (_, i): V3 => { const [x, z, a, b] = bow(LONG * i / 22); return [x - b * 0.12, 0, z + a * 0.12] }), [[-0.5, Y - 1], [-0.5, Y], [0.42, Y], [0.42, Y - 1]], false) }) }
/** Lawn with the sign: outline in the frame of the gate, from the same solve. */
const RING: P[] = [[11.6, 0.5], [10.9, 2.6], [11.4, 5.2], [13.2, 7.5], [16.2, 9], [19.6, 9.3], [22.8, 8.4], [25, 6.2], [25.8, 3.2], [25.4, 0.2], [23.8, -1.8]];
export const BED: P[] = RING.flatMap((b, i) => { const n = RING.length, a = RING[(i - 1 + n) % n], c = RING[(i + 1) % n], d = RING[(i + 2) % n]; return [0, 1 / 3, 2 / 3].map((f): P => { const h = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3); return [h(0), h(1)] }) })
const SPOTS: P[] = [[13.6, 5.2], [15.6, 6.2], [18, 6.6], [20.4, 6], [22, 4]]
/** Curved kerb of red stone round the lawn with the letters. */
export function bed(m: Mesher, g: Gr) {
  const y = (p: P) => g.base(...W(...p)); const w = BED.map(p => W(...p)), cx = w.reduce((s, p) => s + p[0] / w.length, 0), cz = w.reduce((s, p) => s + p[1] / w.length, 0), R: V3[][] = [0.96, 0.8, 0.6, 0.4, 0.2, 0.04].map(k => [...w, w[0]].map((p): V3 => { const a = cx + (p[0] - cx) * k, b = cz + (p[1] - cz) * k; let y = g.base(a, b); for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) y = Math.max(y, g.base(a + p, b + q) - 0.05); return [a, y + 0.34 + 0.16 * (1 - k), b] })); m.look({ tex: TEX.lawn, col: 0x4f6b2e, rough: 0.95 }); grid(m, R, { uv: (i, j) => [R[i][j][0], R[i][j][2]] })
  const top: V3[] = [...w, w[0]].map((p, i) => [p[0], y(BED[i % BED.length]) + 0.42, p[1]]); m.look({ tex: SAND, col: 0x9c5947, rough: 0.9 }); m.sweep(top, [[-0.16, -0.75], [-0.16, 0.06], [0.16, 0.06], [0.16, -0.75]], false)
  at(m, g, () => { m.look({ col: 0x5b5f61, rough: 0.6 }); for (const [x, z] of SPOTS) { const h = y([x, z]) - ground(g) + 0.4; m.bar([x, h, z], [x, h + 0.22, z - 0.02], 0.05, 0.05, 6); m.bar([x, h + 0.2, z + 0.08], [x, h + 0.34, z - 0.18], 0.085, 0.085, 8, true) } m.look({ col: 0xfff0d2, glow: 1 }); for (const [x, z] of SPOTS) { const h = y([x, z]) - ground(g) + 0.4; m.quad([x + 0.06, h + 0.3, z - 0.186], [x - 0.06, h + 0.3, z - 0.186], [x - 0.06, h + 0.4, z - 0.186], [x + 0.06, h + 0.4, z - 0.186]) } })
}
/** Round bollards of concrete: from the kerb of the lawn out towards the road, fitted to the seven in rayadurgam_cheruvu_lakefront.jpg within 5 pixels of 1280 (camera solved on the walls); the last two are the same line carried on. Then three by the walls. */
export const BOLLARDS: P[] = [[10.73, 6.04], [10.74, 7.29], [10.91, 8.49], [11.23, 9.64], [11.7, 10.73], [12.32, 11.78], [13.09, 12.77], [13.92, 13.66], [14.8, 14.5], [4.3, 1], [-12.6, 1.3], [-11, 1.3]]
/** Low clipped hedge just inside the kerb on the side of the gate (durgam_cheruvu_77383.jpg). */
export function trim(m: Mesher, g: Gr) { const q = BED.filter(p => p[0] < 13.6 && p[1] > 1.4 && p[1] < 8), y = (p: P) => g.base(...W(...p)); m.look({ tex: TEX.lawn, tri: true, col: 0x5b7a30, rough: 0.95 }); m.sweep(q.map((p, i): V3 => { const w = W(p[0] + 0.42, p[1] - 0.1 * (i > q.length / 2 ? 1 : 0)); return [w[0], y(p) + 0.42, w[1]] }), [[-0.2, -0.1], [-0.21, 0.24], [-0.12, 0.31], [0.12, 0.31], [0.21, 0.24], [0.2, -0.1]], false) }
/** Block paving of the forecourt and behind the gate, laid over the ground; a kerb line, round concrete bollards. */
export function paving(m: Mesher, g: Gr) {
  const lay = (x0: number, x1: number, z0: number, z1: number, tex: number, col: number, lift: number, k = 0.5) => { const nx = Math.ceil((x1 - x0) / 2.1), nz = Math.ceil((z1 - z0) / 2.1); m.look({ tex, col, rough: 0.9, age: 0.6 }); grid(m, Array.from({ length: nz + 1 }, (_, i) => Array.from({ length: nx + 1 }, (_, j): V3 => { const q = W(x0 + (x1 - x0) * j / nx, z1 + (z0 - z1) * i / nz); return [q[0], skin(g, ...q) + lift, q[1]] })), { uv: (i, j) => [(x1 - x0) * j / nx * k, (z1 - z0) * i / nz * k] }) }
  // Before the gate, from durgam_cheruvu_77383.jpg: bands along the wall, two rows of granite slabs (0.6 x 0.45 m) by turns with a band of small setts. Beyond them blocks laid zigzag (2018).
  lay(-17, 10.6, 0.2, 5.6, TEX.footpath_tile, 0xa8957f, 0, 1); lay(-17, 27, 5.6, 14.5, TEX.footpath_tile, 0xa1988a, 0, 0.8); lay(10.6, 27, -0.5, 5.6, TEX.footpath_tile, 0xa1988a, 0, 0.8); lay(-4.6, 6.2, -20, 0.2, TEX.footpath_tile, 0xa8957f, 0, 1)
  for (const [z0, x0, x1] of [[-0.55, -4.5, 4.5], [1.15, -15, 10.5], [3.45, -15, 10.5]] as const) for (let r = 0; r < 2; r++) for (let x = x0 + (r ? 0.3 : 0), i = 0; x + 0.59 <= x1; x += 0.6, i++) { const z = z0 + r * 0.46, q = (a: number, b: number): V3 => { const p = W(a, b); return [p[0], skin(g, ...p) + 0.012, p[1]] }; m.look({ tex: TEX.kerb_granite, col: mix(0xb9a38e, 0xa3968a, rnd(i * 7 + r * 3 + z0)), rough: 0.85, age: 0.3 }); m.quad(q(x, z + 0.45), q(x + 0.588, z + 0.45), q(x + 0.588, z), q(x, z)) }
  for (let i = 0; i < BOLLARDS.length; i++) { const p = W(...BOLLARDS[i]), y = g.base(...p); m.look({ tex: TEX.concrete, col: 0xa9aaa6, rough: 0.8 }).lathe(p[0], y - 0.05, p[1], [[0.17, 0], [0.17, 0.5], [0.155, 0.55]], 12); m.look({ tex: TEX.concrete, col: 0xc6c5bf }).lathe(p[0], y - 0.05, p[1], [[0.155, 0.55], [0.08, 0.58], [0.01, 0.58]], 12) }
  const edge = BOLLARDS.slice(0, 9); m.look({ tex: TEX.kerb_granite, col: 0xb9b6ab, rough: 0.85 }); grid(m, [0.16, -0.16].map(o => edge.map((b, i): V3 => { const a = edge[Math.max(0, i - 1)], c = edge[Math.min(edge.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]), p = W(b[0] - (c[1] - a[1]) / l * o, b[1] + (c[0] - a[0]) / l * o); return [p[0], skin(g, ...p) + 0.012, p[1]] })))
}
export function around(m: Mesher, g: Gr) {
  const b1 = W(21, -7.5), b2 = W(13.5, -6.2), b3 = W(28.5, -5.5); boulder(m, b1[0], g.base(...b1) + 1.2, b1[1], [8.6, 7.2, 6.4], 4.2, 0x6d665d, 16, 10); boulder(m, b2[0], g.base(...b2) + 0.5, b2[1], [3.4, 2.6, 3], 7.7, 0x77706a, 11, 7); boulder(m, b3[0], g.base(...b3) + 0.4, b3[1], [3.8, 3.2, 3.6], 2.1, 0x726a5f, 11, 7)
  at(m, g, () => { // green bin on the kerb of the lawn, white service house behind the gate
    // left out: a dark notice board on two legs just inside the kerb, seen in November 2025 (durgam_cheruvu_77383.jpg). Its place cannot be fixed from one picture and it would hide the red letters.
    m.look({ col: 0x2f6b3c, rough: 0.5 }).lathe(11.62, 0.4, 0.72, [[0.2, 0], [0.26, 0.7], [0.28, 0.75]], 12); m.look({ col: 0x24552f, rough: 0.5 }).lathe(11.62, 1.15, 0.72, [[0.28, 0], [0.22, 0.16], [0.02, 0.22]], 12)
    const hx = 3.5, hz = -21; m.look({ tex: TEX.plaster_clean, col: 0xe2e1da, age: 0.6 }).box(hx, -0.8, hz, 14, 4.1, 5, 'tb'); m.look({ tex: TEX.concrete, col: 0xd6d5ce }).box(hx, 3.3, hz, 15, 0.22, 6, ''); m.look({ col: 0x5f9c98, rough: 0.6 }).quad([hx - 7, 2.6, hz + 2.51], [hx + 7, 2.6, hz + 2.51], [hx + 7, 3.1, hz + 2.51], [hx - 7, 3.1, hz + 2.51])
    for (const x of [-5, -2.2, 3.4]) { m.look({ col: 0x4d4437, rough: 0.7 }).box(hx + x, -0.1, hz + 2.5, 1, 2.2, 0.06) } m.glass(0x55636a, 0.4, 0.5, 11, { rooms: ROOMS.office }); m.quad([hx - 0.8, 1, hz + 2.52], [hx + 1.6, 1, hz + 2.52], [hx + 1.6, 2.2, hz + 2.52], [hx - 0.8, 2.2, hz + 2.52], 0, 0, 2, 1) })
  // tall white mast of the forecourt, seen in both aerials
  const p: P = [628, 233], y = g.base(...p); m.look({ col: 0xe4e4de, rough: 0.5 }).bar([p[0], y, p[1]], [p[0], y + 9, p[1]], 0.13, 0.09, 8, true); for (const q of [W(-8, -8), W(8, -10), W(2, -15)]) gardenLamp(m, q[0], g.base(...q), q[1])
}
export function far(m: Mesher, g: Gr) { at(m, g, () => { m.look({ tex: SAND, col: RED }).box((X.ticket + X.hindi) / 2, -0.9, -2.1, 6.3, TOP.ticket + 0.9, 4.2).box((X.hindi + X.open) / 2, -0.9, -1.8, 4.1, TOP.hindi + 0.9, 4.3).box((X.step + X.end) / 2, -0.9, 0.2 - THIN / 2, 4.45, TOP.pylon + 0.9, THIN).box((X.pylon + X.step) / 2, -0.9, -1.6, 1.55, TOP.step + 0.9, 3.6).box(-16.7, -0.9, -0.5, 3.4, 4, 0.45); m.look({ col: 0xdededa }).box(0.1, 6.5, -1.3, 13.8, 0.8, 3.9, ''); m.look({ col: 0xe9e8e2 }); for (let u = 2.2; u < 8; u += 1.95) { const [x, z, a, b] = bow(u + 0.97); m.push().move(x, 0, z).turn(Math.atan2(b, a) * 180 / Math.PI); m.box(0, 0.9, 0.1, 1.95, 2.2, 0.2, 'b'); m.pop() } }) }
export { BUCKET, PATTERN, band, clamp, hedge }
