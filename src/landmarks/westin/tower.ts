// The tower: 58 x 42 m, 15 rows of guest rooms sunk into a plain frame, two ladders of loggias on each long side, blank strips between them.
// Counts and metres along the S wall: dossier, section 2 (street panoramas and KartaView). guess: the N wall mirrors the S wall, only its E loggias have been seen.
import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { cheek, COL, DECK, face, FH, gso, type Hole, hotel, on, type P, ROWS, sheet, shelf, TD, TOP, TW, Y0 } from './frame'
type Field = readonly [x0: number, x1: number, kind: 'win' | 'log', n: number]
interface Side { A: P; B: P; fields: readonly Field[]; /** strips that stand higher than the parapet */ high: readonly P[]; seed: number }
const RT = Y0 + ROWS * FH
export const S: Side = { A: [0, 0], B: [TW, 0], fields: [[3, 8.5, 'log', 1], [14.5, 42.5, 'win', 8], [49.5, 55, 'log', 1]], high: [[8.5, 14.5], [42.5, 49.5]], seed: 11 }
export const N: Side = { A: [TW, -TD], B: [0, -TD], fields: [[3, 8.5, 'log', 1], [15.5, 43.5, 'win', 8], [49.5, 55, 'log', 1]], high: [[8.5, 15.5], [43.5, 49.5]], seed: 47 }
const ends: readonly Field[] = [[3.6, 10, 'win', 2], [11, 31, 'win', 6], [32, 38.4, 'win', 2]]
export const W: Side = { A: [0, -TD], B: [0, 0], fields: ends, high: [], seed: 83 }
export const E: Side = { A: [TW, 0], B: [TW, -TD], fields: ends, high: [], seed: 131 }
const render = (m: Mesher, col: number = COL.render) => m.look({ tex: TEX.plaster_clean, col, rough: 0.9, age: 0.35 })
const HIGH = 0.65, WD = 0.6, LD = 1.7, LEDGE = 0.85, HEAD = 2.65
/** The plain frame of one side with its foot: openings of the foot come from podium.ts. */
export function frame(m: Mesher, ctx: Ctx, w: Side, foot: readonly Hole[] = [], bottom?: number) {
  const L = Math.hypot(w.B[0] - w.A[0], w.B[1] - w.A[1]), at = (x: number): P => [w.A[0] + (w.B[0] - w.A[0]) * x / L, w.A[1] + (w.B[1] - w.A[1]) * x / L], g = bottom ?? Math.min(gso(ctx, ...at(0)), gso(ctx, ...at(L))) - 0.4
  render(m); sheet(m, 0, L, g, Y0, foot)
  let x = 0; for (const f of [...w.fields, [L, L] as const]) { // blank strips between the fields
    for (const h of w.high) if (h[0] >= x - 0.01 && h[1] <= f[0] + 0.01 && f[0] - h[1] < 0.1) { face(m, h[0], h[1], RT, TOP + HIGH, 0, h[0], 0) }
    face(m, x, f[0], Y0, w.high.some(h => Math.abs(h[0] - x) < 0.01) ? RT : TOP, 0, x, 0); x = f[1]
  }
  for (const f of w.fields) { face(m, f[0], f[1], RT, TOP, 0, f[0], RT - Y0); const d = f[2] === 'win' ? WD : LD; cheek(m, f[0], Y0, RT, -d, 0, true); cheek(m, f[1], Y0, RT, -d, 0, false); shelf(m, f[0], f[1], RT, -d, 0, false) }
}
/** Windows of one field, rows r0 up to r1. Three panes, narrow, wide, narrow, behind a ledge that runs through the whole field. */
function windows(m: Mesher, f: Field, seed: number, r0: number, r1: number, near: boolean) {
  const [x0, x1, , n] = f, w = (x1 - x0) / n, e = 0.45
  for (let r = r0; r < r1; r++) {
    const y = Y0 + r * FH, a = y + LEDGE, b = y + HEAD, zf = -0.42
    render(m, COL.ledge); if (!near) { face(m, x0, x1, r ? y - FH + HEAD : y, a, -0.04, x0, 0); if (r === ROWS - 1) face(m, x0, x1, b, RT, -0.04, x0, 0); m.glass(0x7d9cb2, 0.55, 0.36, seed + r * 7, { rooms: ROOMS.flat, spandrel: 0, joints: 1 }); face(m, x0, x1, a, b, -0.3, 0, r + 0.02, n, r + 0.98); continue }
    face(m, x0, x1, y, a, -0.04, x0, 0)
    shelf(m, x0, x1, a, -WD, -0.04, true); render(m, COL.recess); shelf(m, x0, x1, y, -WD, -0.04, false); render(m); face(m, x0, x1, b, y + FH, zf, x0, 0)
    for (let i = 0; i <= n; i++) { const p = Math.max(x0, x0 + i * w - e), q = Math.min(x1, x0 + i * w + e); face(m, p, q, a, b, zf, p, 0); if (i) cheek(m, p, a, b, -WD, zf, false); if (i < n) cheek(m, q, a, b, -WD, zf, true) }
    m.glass(0x7d9cb2, 0.55, 0.36, seed + r * 7, { rooms: ROOMS.flat, spandrel: 0, joints: 0 }); for (let i = 0; i < n; i++) face(m, x0 + i * w + e, x0 + (i + 1) * w - e, a, b, -WD, i + 0.02, r + 0.02, i + 0.98, r + 0.98)
    m.look({ col: COL.frame, rough: 0.5, metal: 0.3, age: 0.2 }); for (let i = 0; i < n; i++) { const p = x0 + i * w + e, q = x0 + (i + 1) * w - e, k = (q - p) * 0.24; for (const c of [p + k, q - k]) face(m, c - 0.035, c + 0.035, a, b, -WD + 0.04); face(m, p, q, a, a + 0.07, -WD + 0.03); face(m, p, q, b - 0.07, b, -WD + 0.03) }
  }
}
/** Loggias: pale ceiling, glazed door between two pieces of wall, glass rail of six panes on steel posts. `lou` closes the lowest one with dark louvres (E column of the S wall). */
function loggias(m: Mesher, f: Field, seed: number, r0: number, r1: number, near: boolean, lou = false) {
  const [x0, x1] = f, a0 = x0 + 0.9, a1 = x1 - 0.9
  for (let r = r0; r < r1; r++) {
    const y = Y0 + r * FH, a = y + LEDGE, t = y + FH; render(m, COL.ledge); face(m, x0, x1, y, a, -0.03, x0, 0)
    if (lou && r === 0) { m.look({ col: 0x4a4844, rough: 0.7, age: 0.4 }); if (!near) { face(m, x0, x1, a, t, -0.3); continue } for (let k = 0; k < 8; k++) m.quad([x0, a + k * 0.275, -0.28], [x1, a + k * 0.275, -0.28], [x1, a + k * 0.275 + 0.3, -0.5], [x0, a + k * 0.275 + 0.3, -0.5]); continue }
    if (!near) { m.look({ col: 0x6d6353, rough: 0.9 }); face(m, x0, x1, a, t, -LD); m.look({ col: 0xa9b7b9, rough: 0.3 }); face(m, x0, x1, a, a + 0.9, -0.1); continue }
    shelf(m, x0, x1, a, -LD, -0.03, true); render(m, COL.ceiling); shelf(m, x0, x1, y, -LD, -0.03, false)
    render(m); face(m, x0, a0, a, t, -LD, 0, 0); face(m, a1, x1, a, t, -LD, 0, 0)
    m.glass(0x6f8794, 0.45, 0.3, seed + r * 5, { rooms: ROOMS.flat, spandrel: 0, joints: 0 }); face(m, a0, a1, a, t - 0.12, -LD, 0.02, r + 0.02, 0.98, r + 0.98)
    m.look({ col: COL.frame, rough: 0.5, metal: 0.3, age: 0.2 }); face(m, a0, a1, t - 0.12, t, -LD); for (const c of [a0 + 0.04, (a0 + a1) / 2, a1 - 0.04]) face(m, c - 0.05, c + 0.05, a, t - 0.12, -LD + 0.04)
    m.look({ col: COL.steel, rough: 0.35, metal: 0.8, age: 0.2 }); for (let k = 0; k <= 6; k++) { const c = x0 + 0.06 + (x1 - x0 - 0.12) * k / 6; face(m, c - 0.03, c + 0.03, a, a + 0.96, -0.08) } face(m, x0, x1, a + 0.94, a + 1, -0.06); shelf(m, x0, x1, a + 1, -0.12, -0.06, true)
    m.look({ tex: PATTERN.holes, col: 0xb7ccd2, pitch: 0.03, fill: 0.45, rough: 0.2 }, BUCKET.CUT); face(m, x0, x1, a + 0.06, a + 0.94, -0.1)
  }
}
const side = (m: Mesher, w: Side, f: () => void) => hotel(m, () => on(m, w.A, w.B, f))
/** One field of one side, `rows` apart, so that no loading piece takes long. */
const fieldOf = (w: Side, k: number, r0 = 0, r1 = ROWS) => (m: Mesher, _c: Ctx, near = true) => side(m, w, () => { const f = w.fields[k]; if (f[2] === 'win') windows(m, f, w.seed + k * 20, r0, r1, near); else loggias(m, f, w.seed + k * 20, r0, r1, near, w === S && k === 2) })
export const FIELDS = [S, N, W, E].flatMap(w => w.fields.flatMap((f, k) => f[2] === 'win' && f[3] > 5 ? [fieldOf(w, k, 0, 8), fieldOf(w, k, 8, ROWS)] : [fieldOf(w, k)]))
export const FIELDS_FAR = [S, N, W, E].flatMap(w => w.fields.map((_, k) => fieldOf(w, k)))
export const onSide = side
/** Roof deck, inside and top of the parapet, and the backs of the four high strips, which run down to the deck in a curve. */
export function crown(m: Mesher, _c: Ctx, near = true) {
  hotel(m, () => {
    const t = 0.35, x1 = TW - t, z1 = -TD + t; m.look({ tex: TEX.concrete, col: COL.deck, rough: 0.95, age: 0.6 }); m.quad([t, DECK, -t], [x1, DECK, -t], [x1, DECK, z1], [t, DECK, z1])
    render(m); const top = (a: P, b: P, c: P, d: P) => m.quad([a[0], TOP, a[1]], [b[0], TOP, b[1]], [c[0], TOP, c[1]], [d[0], TOP, d[1]])
    top([0, 0], [TW, 0], [x1, -t], [t, -t]); top([TW, 0], [TW, -TD], [x1, z1], [x1, -t]); top([TW, -TD], [0, -TD], [t, z1], [x1, z1]); top([0, -TD], [0, 0], [t, -t], [t, z1])
    m.quad([x1, DECK, -t], [t, DECK, -t], [t, TOP, -t], [x1, TOP, -t]).quad([x1, DECK, z1], [x1, DECK, -t], [x1, TOP, -t], [x1, TOP, z1]).quad([t, DECK, z1], [x1, DECK, z1], [x1, TOP, z1], [t, TOP, z1]).quad([t, DECK, -t], [t, DECK, z1], [t, TOP, z1], [t, TOP, -t])
    // guess: length and curve of the backs of the strips, by eye from picture 17
    const n = near ? 5 : 2, H = TOP + HIGH - DECK
    for (const w of [S, N]) on(m, w.A, w.B, () => { for (const [a, b] of w.high) { const q = (i: number): readonly [number, number] => { const u = i / n; return [-0.5 - 5.5 * u, DECK + H * Math.sqrt(Math.max(0, 1 - u * u))] }; let p: readonly [number, number] = [0, TOP + HIGH]
      const pts = [p, ...Array.from({ length: n + 1 }, (_, i) => q(i))]; for (let i = 0; i + 1 < pts.length; i++) { const c = pts[i], d = pts[i + 1]; m.quad([a, c[1], c[0]], [b, c[1], c[0]], [b, d[1], d[0]], [a, d[1], d[0]]); for (const [x, r] of [[a, false], [b, true]] as const) if (r) m.quad([x, DECK, c[0]], [x, DECK, d[0]], [x, d[1], d[0]], [x, c[1], c[0]]); else m.quad([x, DECK, d[0]], [x, DECK, c[0]], [x, c[1], c[0]], [x, d[1], d[0]]) } } })
  })
}
