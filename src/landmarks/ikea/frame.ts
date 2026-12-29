// IKEA Hyderabad: frame, measures and small parts that all files share.
//
// Everything is drawn in the frame of the building: x = s, metres along the front from its south corner (OSM corner v7) towards the
// junction, compass 48; z = n, metres out of the front wall towards the main road; y = metres above 560 m asl.
//
// Where the numbers come from (details in docs/research/landmarks/ikea.md, "Second solve"):
//  - outline: OSM way 122796947. Its corners v5, v6 and v4 are the edge of the entrance canopy, not of the hall: turned into this frame
//    they lie at s 59.6 to 135.6, all 8.4 m out, exactly where three photos put the canopy.
//  - heights, windows and signs of the front: five road photos solved together again, less than 1.5 px of 1600 off.
//  - roofs, tall strip, south-west wall, entrance court, docks: the owner's aerial picture no. 19 (docs/research/apple-views.md), its camera solved on
//    the mapped corners, about 1 m off. Numbers only.
//  - yellow end wall, inner corner, signs to the junction: night photo from the flyover, solved on the deck of the game.
import { BUCKET, PATTERN, type Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { on, rnd, type P } from '../mindspace/kit'
export { on, rnd, type P }
export type Piece = (m: Mesher, ctx: Ctx, y: number) => void
const O = [-806.7, -39.2] as const, A = 48 * Math.PI / 180, UX = Math.sin(A), UZ = -Math.cos(A)
/** Frame of the building to world metres. */
export const W = (s: number, n: number): [number, number] => [O[0] + UX * s - UZ * n, O[1] + UZ * s + UX * n]
export const AT = W(45, -62)
/** Draw f in the frame of the building. */
export const local = (m: Mesher, y: number, f: () => void) => { m.push().move(O[0] - AT[0], -y, O[1] - AT[1]).turn(-42); f(); m.pop() }
export const ground = (ctx: Ctx) => (s: number, n: number) => ctx.ground.base(...W(s, n))
export type G = (s: number, n: number) => number

/** Panes of both floors stand on one grid (1.97 m) that also meets the change from blue to yellow. */
export const PANE = 1.97, G0 = 5.42, pane = (k: number) => G0 + PANE * k
export const S = {
  end: 101.5, /** first-floor glass, 34 panes */ ff0: pane(9), ff1: pane(43), /** blue turns yellow */ turn: pane(20), /** portal */ p0: 57.3, p1: 60.3,
  /** depth of the yellow end wall */ inner: -26, ne: 143.2, back: -121, /** canopy: start, and its edge there */ c0: 59.6, cn: 5.6,
} as const
export const Y = {
  roof: 48.45, tall: 51.55, seam: 44.1, ff0: 40.4, ff1: 44.35, gf0: 35.58, gf1: 39.7, slab: 34.65, strip0: 41, strip1: 42.45, up0: 46.05, up1: 47.45,
  canopy: 39.15, canopyUnder: 38.7, ceil: 34.5, /** foot of the blue sheet over the open car park */ skirt: 34.05,
} as const
/** Rings run left to right seen from outside. Everything under the main roof; the back wing has the same height. */
export const HALL: readonly P[] = [[0, 0], [S.end, 0], [S.end, S.inner], [S.ne, S.inner], [141.8, S.back], [94.4, S.back], [94.1, -137.2], [-9.4, -138], [-9.1, S.back], [-57.7, -120.5], [-56.1, -33.7], [-40.2, -33.9], [-40, -9], [0, -9]]
/** Edge of the canopy: photos 435, 437 and 440 agree on 5.5 to 6.4 m in front of the wall for the solved height of 39.15 (its corner at s 59.5 and its end at 134 to 136 are where the map has them; the map draws the edge itself 2 to 3 m further out). */
export const edgeN = (s: number) => s < 135.6 ? S.cn + (s - S.c0) * 0.0105 : 6.4 - (s - 135.6) * 1.055
/** The canopy is a band 5 to 6 m deep that ends in an arm of 22 m; the court behind it is open to the sky (aerial 19). */
export const CANOPY: readonly P[] = [[S.c0, 0], [S.c0, S.cn], [135.6, 6.4], [149.2, -10.1], [144.9, -13.7], [133.2, 0.65], [S.end, 0.55], [S.end, 0]]
/** The tall part: a strip along the front, 3 m higher than the hall. Five of its corners were read in the aerial, all within 1 m of these. */
export const TALL: readonly P[] = [[-40, -9], [69.7, -9], [69.7, -34], [-40.2, -33.9]]
export const DOCK: readonly P[] = [[92.6, -137.2], [92.7, -146.3], [49.6, -145.8], [49.6, -137.6]]

/** The blue is chosen so that, developed by the film curve of the game (src/sky/tone.ts), it lands on the wall in photo 433; a purer blue loses all its red there. */
/** Paints are solved through the game's light and film, so that walls in sun and in shade come out as in photos 431 to 440 (sun 62/95/165, shade 19/27/62; yellow 252/222/75; garden wall 201/200/187). */
export const C = {
  blue: 0x3f4778, blueCap: 0x2f3458, yellow: 0xf0c400, yellowJoint: 0xc09200, frame: 0xa3aaae, glass: 0x788693, band: 0x85898b, portal: 0x5f5e5b, awning: 0x2c2f35, steel: 0x9a9e9f,
  concrete: 0xc4c1b8, dark: 0x25272a, wall: 0xaeac9f, white: 0xf1f1ec, curtain: 0xc3d8cd, blind: 0xd9d3b2, red: 0x8e131a, bank: 0xbbac8e, mast: 0xb4b8bb,
} as const
/** Painted metal is not metallic to the eye: roughness 0.45 to 0.55. */
export const look = {
  blue: (m: Mesher, near = true, k = 0, glow = 0) => m.look({ tex: near ? TEX.corrugated : 0, col: near ? [0x3f4778, 0x41497b, 0x3e4676, 0x40487a][k & 3] : C.blue, rough: 0.5, metal: 0, age: 0.2, bump: 0.6, glow: Math.min(1, glow * 1.6) }),
  yellow: (m: Mesher, k = 0, glow = 0) => m.look({ col: [0xf0c400, 0xf1c606, 0xeec100, 0xf2c80a][k & 3], rough: 0.46, metal: 0, age: 0.2, glow }),
  frame: (m: Mesher) => m.look({ col: C.frame, rough: 0.45, metal: 0.4, age: 0.15 }),
  steel: (m: Mesher) => m.look({ tex: TEX.galvanised, col: C.steel, rough: 0.5, metal: 0.5, age: 0.3 }),
  /** painted grey steel of the stairs (photo 433) */ grey: (m: Mesher, k = 0) => m.look({ col: [0x797b7a, 0x5a5c5c, 0x9ea1a0][k], rough: 0.6, metal: 0.05, age: 0.35 }),
  concrete: (m: Mesher) => m.look({ tex: TEX.concrete, col: C.concrete, rough: 0.85, age: 0.45 }),
}
/** Upright quad on the wall, x to the right, z out. */
export const face = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z = 0, u0 = 0, v0 = 0, u1 = NaN, v1 = NaN) => { if (x1 - x0 > 0.01 && y1 - y0 > 0.005) m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], u0, v0, u1, v1) }
/** Front, top, bottom and ends of a flat bar on a wall. */
export const rail = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, skip = 'n') => m.box((x0 + x1) / 2, y0, z / 2, x1 - x0, y1 - y0, z, skip)
/** Light of lamps on a wall, 0..1 at each point (x along the wall, y height). */
export type Wash = (x: number, y: number) => number
/** Quad whose glow follows w from corner to corner. */
const washed = (m: Mesher, paint: (glow: number) => void, x0: number, x1: number, y0: number, y1: number, z: number, w: Wash) => { const id = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => { paint(w(x, y)); return m.v(x, y, z, 0, 0, 1, x, y) }); m.tri(id[0], id[1], id[2]).tri(id[0], id[2], id[3]) }
/** Ribbed blue sheet in lengths of about 4 m, each a shade of its own, as rolled sheets never match. */
export function sheet(m: Mesher, near: boolean, x0: number, x1: number, y0: number, y1: number, z = 0, w0?: Wash) {
  if (x1 - x0 < 0.02 || y1 - y0 < 0.02) return; if (!near) { look.blue(m, false); face(m, x0, x1, y0, y1, z); return }
  const w = 3.94, n = Math.max(1, Math.round((x1 - x0) / w)); for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n; const k = Math.floor(rnd(i * 3.7 + y0 + x0) * 4); if (w0) { washed(m, q => look.blue(m, true, k, q), a, b, y0, y1, z, w0); continue } look.blue(m, true, k); face(m, a, b, y0, y1, z, a, y0, b, y1) }
}
/** Flat metal cassettes with open joints. Each one sits a few millimetres out of true, which is what makes real ones shimmer. */
export function cassettes(m: Mesher, x0: number, x1: number, y0: number, y1: number, cols: number, rows: number, o: { z?: number; joint?: number; back?: number; paint?: (k: number) => void; hole?: readonly [number, number, number, number]; bend?: number; wash?: Wash } = {}) {
  const z = o.z ?? 0, j = (o.joint ?? 0.022) / 2, w = (x1 - x0) / cols, h = (y1 - y0) / rows, t = o.bend ?? 0.007; const H = o.hole
  m.look({ col: o.back ?? C.yellowJoint, rough: 0.7, age: 0.2 }); if (!H) face(m, x0, x1, y0, y1, z - 0.02); else { face(m, x0, x1, H[3], y1, z - 0.02); face(m, x0, x1, y0, H[2], z - 0.02); face(m, x0, H[0], H[2], H[3], z - 0.02); face(m, H[1], x1, H[2], H[3], z - 0.02) }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    let a = x0 + c * w, b = a + w, p = y0 + r * h, q = p + h; if (H && b > H[0] + 0.05 && a < H[1] - 0.05 && q > H[2] + 0.05 && p < H[3] - 0.05) { if (a >= H[0] - 0.05 && b <= H[1] + 0.05 && p >= H[2] - 0.05 && q <= H[3] + 0.05) continue; if (p < H[2] && q <= H[3]) q = H[2]; else if (q > H[3] && p >= H[2]) p = H[3]; else if (a < H[0]) b = H[0]; else if (b > H[1]) a = H[1]; else continue }
    const k = r * 31 + c * 7 + x0, e = (i: number) => (rnd(k + i * 5.3) - 0.5) * t, l = e(1), n = e(2); (o.paint ?? (i => look.yellow(m, i, o.wash?.((a + b) / 2, (p + q) / 2) ?? 0)))(Math.floor(rnd(k) * 4)); m.quad([a + j, p + j, z + l], [b - j, p + j, z + n], [b - j, q - j, z - l], [a + j, q - j, z - n])
  }
}
/** Low concrete plinth where a wall meets the ground, in steps of about 4 m along the slope. a is the left end seen from outside; from and to in metres along it. */
export function plinth(m: Mesher, g: G, a: P, b: P, from = 0, to = Infinity, h = 0.32, z = 0.07) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), x0 = from ? from : -z, x1 = to < L ? to : L + z, n = Math.max(1, Math.round((x1 - x0) / 4)), y = (x: number) => g(a[0] + (b[0] - a[0]) * x / L, a[1] + (b[1] - a[1]) * x / L)
  on(m, a, b, () => { m.look({ tex: TEX.concrete, col: 0xa9a69c, rough: 0.9, age: 0.7 }); for (let i = 0; i < n; i++) { const p = x0 + (x1 - x0) * i / n, q = x0 + (x1 - x0) * (i + 1) / n, u = y(p), v = y(q); m.quad([p, u - 0.6, z], [q, v - 0.6, z], [q, v + h, z], [p, u + h, z], p, 0, q, 0.9 + h).quad([p, u + h, z], [q, v + h, z], [q, v + h + 0.03, 0], [p, u + h + 0.03, 0]) } })
}
/** Bars, mesh or slats too fine to model, as an upright sheet from (x0,z0) to (x1,z1); the foot may slope. */
export const lattice = (m: Mesher, a: P, b: P, ya: number, yb: number, h: number) => m.quad([a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], yb + h, b[1]], [a[0], ya + h, a[1]])
export const bars = (m: Mesher, col: number = C.steel, pitch = 0.13, fill = 0.2) => m.look({ tex: PATTERN.bars, pitch, fill, col, rough: 0.5, metal: 0.4 }, BUCKET.CUT)
export const wire = (m: Mesher, col = 0x82868a) => m.look({ tex: PATTERN.chain, pitch: 0.055, fill: 0.1, col, rough: 0.55, metal: 0.5 }, BUCKET.CUT)
/** Lamp on an arm that reaches out from the roof edge and shines back at the wall. */
export function armLamp(m: Mesher, x: number, y: number, out = 2.3, cold = false) {
  m.look({ col: 0x6d7276, rough: 0.5, metal: 0.4 }); m.bar([x, y - 0.1, -0.1], [x, y + 0.42, 0.1], 0.03, 0.03, 4).bar([x, y + 0.42, 0.1], [x, y + 0.32, out], 0.025, 0.025, 4); m.look({ col: 0x3f4347, rough: 0.5 }).box(x, y + 0.13, out + 0.08, 0.34, 0.2, 0.26, 'b'); m.look({ col: cold ? 0xeaf2ff : 0xfff0d2, glow: 1, age: 0 }).box(x, y + 0.03, out + 0.02, 0.3, 0.1, 0.22, 't')
}

// Plain heavy capitals for the building's name: straight strokes, own drawing, no copy of the brand's letterforms.
const HEAVY: Record<string, { w: number; q: readonly (readonly number[])[] }> = { // convex pieces, x,y pairs counter-clockwise in a cell w wide and 1 high
  I: { w: 0.42, q: [[0, 0, 0.42, 0, 0.42, 1, 0, 1]] },
  K: { w: 1.12, q: [[0, 0, 0.38, 0, 0.38, 1, 0, 1], [0.38, 0.34, 1.07, 1, 0.62, 1, 0.38, 0.72], [0.38, 0.66, 0.38, 0.4, 0.68, 0, 1.12, 0, 0.64, 0.62]] },
  E: { w: 0.94, q: [[0, 0, 0.38, 0, 0.38, 1, 0, 1], [0.38, 0, 0.94, 0, 0.94, 0.25, 0.38, 0.25], [0.38, 0.385, 0.86, 0.385, 0.86, 0.615, 0.38, 0.615], [0.38, 0.75, 0.94, 0.75, 0.94, 1, 0.38, 1]] },
  A: { w: 1.2, q: [[0, 0, 0.38, 0, 0.72, 1, 0.38, 1], [0.82, 0, 1.2, 0, 0.82, 1, 0.48, 1], [0.32, 0.17, 0.88, 0.17, 0.8, 0.38, 0.4, 0.38]] },
}
/** "IKEA" filling the field x0..x1, y0..y1 on the wall, d thick. */
export function name(m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, d: number, sideways = true, gap = 0.2) {
  const T = 'IKEA', tot = [...T].reduce((s, c) => s + HEAVY[c].w, 0) + gap * 3, k = (x1 - x0) / tot, h = y1 - y0; let x = x0
  for (const c of T) { for (const q of HEAVY[c].q) { const n = q.length / 2, P = Array.from({ length: n }, (_, i) => [x + q[i * 2] * k, y0 + q[i * 2 + 1] * h] as const)
    for (let i = 1; i + 2 < n + (n & 1); i += 2) { const a = P[0], b = P[i], e = P[i + 1], f = P[Math.min(n - 1, i + 2)]; m.quad([a[0], a[1], z + d], [b[0], b[1], z + d], [e[0], e[1], z + d], [f[0], f[1], z + d]) }
    if (sideways) for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; m.quad([a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], z + d], [a[0], a[1], z + d]) } } x += (HEAVY[c].w + gap) * k }
}
