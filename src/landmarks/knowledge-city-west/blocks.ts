import type { Mesher, V3 } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { PANE } from '../../core/glass'
import { letters } from '../../build/letters'
import { text, width } from './type'
import { foot, NEW, NOVA, on, ORWELL, TWIN, type P } from './frame'
import { argusRoof, novaSolar, orwellRoof as orwellTop } from './roofs'
import { bars, deck, doors, lobby, panels, type Opening, plant, plinth, rows, sattva, slot, spread, storeys, vent, type Skin } from './glass'

/** All four blocks have the same blue-looking glass; it is dark, and pale only where it mirrors the sky at a low angle. SPAN: the pane before a floor slab, a touch lighter. */
const [PET, MIR] = PANE.petrol, [BAND, BMIR] = PANE.ribbon, SPAN = 0x2b5061
/** One wall, roof or stretch of ground. Pieces depend on nothing drawn before them, so a loader may build them one by one. */
export type Piece = (m: Mesher, ctx: Ctx, near: boolean) => void
const each = (n: number, f: (m: Mesher, ctx: Ctx, near: boolean, i: number) => void): Piece[] => Array.from({ length: n }, (_, i) => (m, ctx, near) => f(m, ctx, near, i))
const low = (ctx: Ctx, A: P, B: P) => Math.min(foot(ctx, A), foot(ctx, B))
const at = (p: readonly P[], i: number): [P, P] => [p[i], p[(i + 1) % p.length]]
/** How wall i turns at its two ends, for the glass foot (see lobby): the next wall counts only if its foot is open as well. */
const turn = (ctx: Ctx, p: readonly P[], i: number, y1: number): [number, number] => { const n = p.length, q = (k: number) => p[(k + 2 * n) % n], area = p.reduce((s, a, k) => s + a[0] * q(k + 1)[1] - q(k + 1)[0] * a[1], 0), end = (k: number, other: number) => { const a = q(k - 1), c = q(k), d = q(k + 1), x = (c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0]); return y1 - low(ctx, q(other), q(other + 1)) < 0.6 ? 0 : x * area > 0 ? 1 : -1 }; return [end(i, i - 1), end(i + 1, i + 1)] }

// ---------------------------------------------------------------- Novartis
const NR = 71.3, NP = 3.97, NF = 26.43, NS = 36.4 // NS: soffit over the open ground floor of the ends on the road
const nEnd: Skin = { vis: 0x2f4250, mir: 0.36, sp: 0x3b4d58, bay: 1.45, seed: 41, line: 0x2a3d5c, lit: 0.6, dim: 0.86, joints: 0 }, nSide: Skin = { vis: 0x10161f, mir: 0.35, sp: 0x232b37, bay: 1.1, seed: 42, lit: 0.8 }
/** Strip-window side: smooth glass at the corners, dark strips with upright blades between, plain top storey. Frames 161, 165, 167. */
function strips(m: Mesher, near: boolean, L: number, y0: number, n: number, c0: number, c1: number, seed: number) {
  storeys(m, near, c0, L - c1, y0, NP, n - 1, 2.35, { ...nSide, seed }, -0.02)
  for (const [a, b] of [[0, c0], [L - c1, L]]) if (b - a > 0.2) storeys(m, near, a, b, y0, NP, n - 1, 2.87, { ...nEnd, vis: 0x1f3046, sp: 0x26394f, seed: seed + 1, line: undefined })
  storeys(m, near, 0, L, y0 + (n - 1) * NP, NP, 1, 2.87, { ...nEnd, vis: 0x1a2736, sp: 0x24384a, seed: seed + 2, line: 0x141d29, joints: 1 })
  rows(m, near, 0, L, [y0 + n * NP, NR], 0x24384a, 0.7, 1.45, seed + 3); if (!near) return
  m.look({ tex: PATTERN.bars, pitch: 1.1, fill: 0.09, col: 0x59646f, rough: 0.5 }, BUCKET.CUT); for (let k = 0; k < n - 1; k++) m.quad([c0, y0 + k * NP - 0.1, 0.16], [L - c1, y0 + k * NP - 0.1, 0.16], [L - c1, y0 + k * NP + 2.4, 0.16], [c0, y0 + k * NP + 2.4, 0.16])
}
function novaSide(m: Mesher, ctx: Ctx, near: boolean, i: number) {
  const [A, B] = at(NOVA, i), g = low(ctx, A, B); on(m, A, B, L => {
    if (i === 1 || i === 5) { // north-east ends: one smooth sheet of blue glass, only the level joints read
      storeys(m, near, 0, L, NF + 3 * NP, NP, 8, 2.87, { ...nEnd, seed: 41 + i }); rows(m, near, 0, L, [70.1, NR], 0x44638f, 0.68, 1.45, 48); rows(m, near, 0, L, [NS, NF + 3 * NP], 0x3c5a86, 0.64, 1.45, 49, 0, 0); hall(m, near, L, g)
      if (i === 1) { m.look({ col: 0x1f3a6b, rough: 0.45, glow: 0.5, age: 0 }); if (near) letters(m, 'NOVARTIS', L / 2, NR + 0.15, -0.5, 2.2, 0.25, 0.2); else m.box(L / 2, NR + 0.5, -0.4, 11.4, 1.4, 0.2, 'n'); if (near) { m.look({ col: 0x8d9296, rough: 0.5, metal: 0.4 }); for (let x = -5.4; x < 5.6; x += 1.35) m.bar([L / 2 + x, NR - 0.6, -0.7], [L / 2 + x, NR + 2, -0.55], 0.03, 0.03, 4) } }
      if (near) { m.look({ col: 0xc9ced1, rough: 0.5 }).box(L / 2, NR - 0.02, -0.1, L + 0.03, 0.115, 0.33, 'b'); if (i === 1) m.look({ col: 0x9da3a6, rough: 0.5, metal: 0.4 }).bar([L * 0.02 + 0.4, NR, -0.3], [0.5, NR + 1.1, 0.1], 0.04, 0.04, 5).bar([0.5, NR + 1.1, 0.1], [1.2, NR + 1.5, 0.9], 0.04, 0.04, 5) }
      return }
    if (i === 7 || i === 11) { storeys(m, near, 0, L, NF, NP, 11, 2.87, { ...nEnd, seed: 60 + i }); rows(m, near, 0, L, [70.1, NR], 0x44638f, 0.68, 1.45, 48); lobby(m, near, L, g, NF, 47 + i); return } // guess: like the ends on the road, not seen
    const end = i === 0 ? [2, 2.7] : i === 6 ? [2.7, 2] : i === 4 ? [1.2, 2.1] : i === 2 ? [2.1, 1.2] : [0.8, 0.8] // guess: sides 6 to 10 repeat sides 0 and 4
    if (i === 0) { m.look({ tex: TEX.acp_panel, col: 0xb7b9b8, rough: 0.55, age: 0.3 }); for (let k = 0; k < 5; k++) m.box(9 + k * 9.2, g - 1, 1.3 - k * 0.22, 3.2, NR - g + 0.6, 2.6 - k * 0.44, 'n') } // blank light piers, each a little further back (street view); number and size: guess
    if (i === 6) { // street view from the flyover: 20 m of glass, then dark bays between beige-grey piers, metres from the north corner; beyond 40 m estimated
      storeys(m, near, 0, 20, NF, NP, 11, 2.87, { ...nEnd, vis: 0x2b4466, sp: 0x34507a, seed: 65 }); rows(m, near, 0, 20, [70.1, NR], 0x34507a, 0.68, 1.45, 66); storeys(m, near, 20, L, NF, NP, 11, 2.87, { ...nSide, vis: 0x142031, sp: 0x1e2a3a, joints: 1, seed: 67 }); rows(m, near, 20, L, [70.1, NR], 0x1e2a3a, 0.6, 1.45, 68)
      m.look({ tex: TEX.concrete, col: 0xb9b0a0, rough: 0.7, age: 0.3 }); for (const [x, w] of [[22.5, 5], [28.5, 1.4], [33, 1.4], [37.5, 1.4], [59, 1.6], [81, 1.6], [90, 1.6], [L - 3, 6]]) m.box(x, g - 1, 0.35, w, NR + 0.3 - g + 1, 0.9, 'n')
      if (near) { m.look({ col: 0x2b2f33, rough: 0.8, age: 0 }); for (let k = 0; k < 11; k++) { m.quad([22, NF + k * NP + 1.2, 0.81], [23, NF + k * NP + 1.2, 0.81], [23, NF + k * NP + 2.2, 0.81], [22, NF + k * NP + 2.2, 0.81]); m.quad([42, NF + k * NP + 1.6, 0.03], [43.1, NF + k * NP + 1.6, 0.03], [43.1, NF + k * NP + 2.3, 0.03], [42, NF + k * NP + 2.3, 0.03]) } } if (g < NF - 1) lobby(m, near, L, g, NF, 86); return }
    strips(m, near, L, NF, 11, end[0], end[1], 70 + i); if (g < NF - 1) lobby(m, near, L, g, NF, 80 + i); else if (near) plinth(m, ctx, A, B)
    if (i === 4) boxWindow(m, near, L)
  })
}
function novaRoof(m: Mesher, ctx: Ctx, near: boolean) {
  deck(m, near, NOVA, NR); novaSolar(m, near, NR - 1.1)
  // Plant room on the north-west wing, light ribbed metal, seen above both slots; the one on the other wing is a guess (nothing shows from the road).
  on(m, NOVA[5], NOVA[6], () => plant(m, near, 15.5, 6.9, 23, 14, NR - 1.1, 6.4, 1, false)); on(m, NOVA[11], NOVA[0], () => plant(m, near, 17.5, 9, 18, 30, NR - 1.1, 3.6, 2)); on(m, NOVA[7], NOVA[8], () => plant(m, near, 17, 9, 16, 26, NR - 1.1, 3.6, 3))
  on(m, NOVA[6], NOVA[7], () => { if (near) sattva(m, true, 6.5, NR + 0.1, -0.4, 1.9, 0x1f3a6b); else m.look({ col: 0x1f3a6b, glow: 0.5 }).box(6.5, NR + 0.5, -0.4, 9, 1.2, 0.2, 'n') }) // SATTVA in blue on the roof corner (street view)
  if (near) slotCourt(m, ctx)
}
export const nova: Piece[] = [...each(12, novaSide), novaRoof]
/** Open double-height ground floor under the ends on the road: clear glass 3 m back, cream curtains behind it, round columns, lit soffit. */
function hall(m: Mesher, near: boolean, L: number, g: number) {
  const d = near ? 3 : 0.6, lo = g + 0.35; m.glass(0x55656c, 0.28, 0.85, 46, { rooms: ROOMS.lobby, spandrel: 0.04, joints: 2 }).quad([0, lo, -d], [L, lo, -d], [L, NS, -d], [0, NS, -d], 0, 0, Math.round(L / 2.9), 1); m.look({ tex: TEX.granite_clad, col: 0x8b8a86, rough: 0.4 }).quad([0, g - 3, -d + 0.05], [L, g - 3, -d + 0.05], [L, lo, -d + 0.05], [0, lo, -d + 0.05]); if (!near) return
  m.look({ tex: TEX.granite_clad, col: 0x9a9892, rough: 0.45 }); for (const x of [0.2, L - 0.2]) m.box(x, g - 2, -d / 2, 0.4, NS - g + 2, d - 0.02, 'tb') // cheeks that close the porch at both ends
  m.look({ col: 0xcfd1cd, rough: 0.6, age: 0.2 }).quad([0, NS, -d], [L, NS, -d], [L, NS, 0], [0, NS, 0]).box(L / 2, NS - 0.05, 0.02, L, 0.22, 0.12, 'n'); m.look({ tex: TEX.granite_clad, col: 0x9d9a93, rough: 0.45 }).quad([0, lo, -d], [0, lo, 0.3], [L, lo, 0.3], [L, lo, -d]).quad([0, g - 2, 0.3], [L, g - 2, 0.3], [L, lo, 0.3], [0, lo, 0.3])
  m.look({ col: 0xe2d8c2, rough: 0.9, age: 0 }); for (let i = 0; i < 9; i++) { const x = 1.4 + i * (L - 2.8) / 8; m.box(x, lo + 0.05, -d + 0.05, 0.8, NS - lo - 0.3, 0.03, 'nb') } // guess: curtains drawn back beside every column
  m.look({ tex: TEX.concrete, col: 0xc4c6c4, rough: 0.6 }); for (let i = 0; i <= 4; i++) { const x = 0.9 + (L - 1.8) * i / 4; m.bar([x, g - 1, -0.9], [x, NS, -0.9], 0.42, 0.42, 10) } m.look({ col: 0xfff0d2, glow: 0.9, rough: 0.5, age: 0 }); for (let x = 2.5; x < L; x += 2.9) m.box(x, NS - 0.03, -1.9, 0.22, 0.04, 0.22, 't')
}
/** White-framed window box one storey high that hangs out of the slot wall under the top storey, its outer end splayed. */
function boxWindow(m: Mesher, near: boolean, L: number) {
  const y0 = 61.9, y1 = 66, d = 1.7, x1 = L - 2, x0 = x1 - 12.4, w = 1.6 // guess: length into the slot
  m.glass(0x56656b, 0.35, 1, 9, { spandrel: 0.1, joints: 0 }).quad([x0, y0 + 0.75, d - 0.1], [x1 - w, y0 + 0.75, d - 0.1], [x1 - w, y1 - 0.75, d - 0.1], [x0, y1 - 0.75, d - 0.1], 0, 0, 6, 1).quad([x1 - w, y0 + 0.75, d - 0.1], [x1 - 0.1, y0 + 0.75, 0], [x1 - 0.1, y1 - 0.75, 0], [x1 - w, y1 - 0.75, d - 0.1], 6, 0, 7, 1)
  m.look({ col: 0xa7aca6, rough: 0.55, age: 0.2 }); const f: P[] = [[x0, 0], [x0, d], [x1 - w, d], [x1, 0]]
  for (const [a, b] of [[y0, y0 + 0.75], [y1 - 0.75, y1]]) { for (let i = 0; i < 3; i++) m.quad([f[i][0], a, f[i][1]], [f[i + 1][0], a, f[i + 1][1]], [f[i + 1][0], b, f[i + 1][1]], [f[i][0], b, f[i][1]]); m.quad([f[0][0], b, 0], [f[1][0], b, d], [f[2][0], b, d], [f[3][0], b, 0]); m.quad([f[3][0], a, 0], [f[2][0], a, d], [f[1][0], a, d], [f[0][0], a, 0]) }
  if (near) { m.look({ col: 0xc4c9c2, rough: 0.5 }); for (const [x, z] of [[x0 + 0.06, d - 0.06], [x1 - w, d - 0.05], [x1 - 0.1, 0.05]]) m.box(x, y0 + 0.7, z, 0.13, y1 - y0 - 1.4, 0.13, 'tb'); m.look({ col: 0xb9beb6, rough: 0.6 }).box((x0 + x1 - w) / 2, y1 - 1.35, d - 0.6, x1 - w - x0 - 0.4, 0.5, 0.04) }
}
/** guess: entrance at the end of the slot on the road side, under a flat white canopy, two steps, planted tubs. Trees hide it on every photo. */
function slotCourt(m: Mesher, ctx: Ctx) {
  const [A, B] = at(NOVA, 3), g = foot(ctx, A); on(m, A, B, L => {
    m.glass(0x5a6b72, 0.3, 1, 12, { rooms: ROOMS.lobby, joints: 2, spandrel: 0.05 }).quad([1, g + 0.2, 0.08], [L - 1, g + 0.2, 0.08], [L - 1, g + 7.2, 0.08], [1, g + 7.2, 0.08], 0, 0, 9, 1); m.look({ col: 0xdedfda, rough: 0.5 }).box(L / 2, g + 3.4, 2.4, L - 2, 0.35, 4.8, ''); m.look({ col: 0xfff0d2, glow: 0.8 }); for (let x = 2.5; x < L - 2; x += 2.6) m.box(x, g + 3.37, 2.6, 0.9, 0.04, 0.14, 't')
    m.look({ col: 0xb9bec1, rough: 0.4, metal: 0.5 }); for (const x of [1.6, L - 1.6]) m.bar([x, g - 1, 4.4], [x, g + 3.4, 4.4], 0.1, 0.1, 8); m.look({ tex: TEX.granite_clad, col: 0x9b9890, rough: 0.5 }).box(L / 2, g - 1.2, 2.5, L - 2, 1.35, 5, 'b').box(L / 2, g - 1.2, 2.8, L - 1.6, 1.2, 5.4, 'b')
  })
}

// ---------------------------------------------------------------- Orwell
const OF = 31.7, OP = 4, OV = 2.9, OG = 85, OD = 83.7, SO = 89.2, OT = 90
const slab = (i: number) => OF + OP * i
const WHITE = 0xc9d3d6, PIER = 0xaab3b8
const oSW: Skin = { vis: BAND, mir: BMIR, sp: WHITE, bay: 1.22, seed: 51, sheet: 0.24, mul: 0xb4c2cc, every: 2.44, mw: 0.06, dim: 0.55 }, oSE: Skin = { vis: BAND, mir: BMIR, sp: WHITE, bay: 0.96, seed: 52, sheet: 0.24, dim: 0.55 }
/** Glass parapet over the last slab with a pale rail. */
const parapet = (m: Mesher, near: boolean, x0: number, x1: number, z = 0) => { rows(m, near, x0, x1, [OD, OG], SPAN, MIR, 1.22, 53, z); if (near) m.look({ col: 0xc4ccd0, rough: 0.5 }).box((x0 + x1) / 2, OG - 0.05, z, x1 - x0, 0.08, 0.1, 'b') }
/** Bays between full-height piers: two double windows between two piers 4.85 m apart (counted on the photo), piers grey with a groove. */
function piers(m: Mesher, near: boolean, L: number, y0: number, n: number, seed: number, first = 0, top: (x: number) => number = () => OG, last = 0) {
  storeys(m, near, 0, L, y0, OP, n, OV, { ...oSE, seed }); parapet(m, near, 0, L)
  const c = Math.max(1, Math.round((L - first - last) / 4.85)), p = (L - first - last) / c
  if (near) { m.look({ col: 0x97a6b1, rough: 0.5 }); for (let i = 0; i < c; i++) m.box(first + (i + 0.5) * p, y0, 0.04, 0.14, n * OP, 0.1, 'tbn'); m.look({ col: 0x24374e, rough: 0.6, age: 0 }); for (let k = 0; k < n; k++) m.quad([0, y0 + k * OP + 1.1, 0.03], [L, y0 + k * OP + 1.1, 0.03], [L, y0 + k * OP + 1.16, 0.03], [0, y0 + k * OP + 1.16, 0.03]) }
  for (let i = 0; i <= c; i++) { const q = first + i * p, x = q < 0.51 ? 0.455 : q > L - 0.51 ? L - 0.455 : q, h = top(x) - y0 + 0.93; m.look({ col: PIER, rough: 0.55, age: 0.35 }).box(x, y0 - 0.9, 0.45, 1, h, 0.9, near ? 'n' : 'bn'); if (near) m.look({ col: 0x4f5a62, rough: 0.7, age: 0 }).box(x, y0 - 0.9, 0.9, 0.1, h, 0.02, 'tbn') }
}
/** End walls of a recess from x0 to x1 that lies `d` (negative) behind the wall; each looks at the other. */
const cheeks = (m: Mesher, x0: number, x1: number, y0: number, y1: number, d: number) => m.quad([x0, y0, 0], [x0, y0, d], [x0, y1, d], [x0, y1, 0]).quad([x1, y0, d], [x1, y0, 0], [x1, y1, 0], [x1, y1, d])
/** Corner bay with two terraces, over storeys 8 and 12, 1.65 m deep; they go round the corner, which lies at x0 (corner 0) or x1 (corner 1). */
function bay(m: Mesher, near: boolean, x0: number, x1: number, seed: number, corner: 0 | 1) {
  const R = -1.65, a = corner ? x0 : x0 - R, b = corner ? x1 + R : x1, c = (x0 + x1) / 2, w = x1 - x0, clear: Skin = { vis: 0x4d5d66, mir: 0.42, sp: 0x9fa9ae, bay: 1.22, seed: seed + 2, joints: 2, dim: 0.5, rooms: ROOMS.lobby }
  storeys(m, near, x0, x1, OF, OP, 8, OV, { ...oSW, seed }); storeys(m, near, x0, x1, slab(10), OP, 2, OV, { ...oSW, seed: seed + 1 }); storeys(m, near, a, b, slab(8), OP, 2, 3.75, clear, R); storeys(m, near, a, b, slab(12), OG - slab(12), 1, 3.9, clear, R)
  m.look({ col: WHITE, rough: 0.5, age: 0.3 }).box(c, slab(10) - 1.1, 0.04, w, 1.1, 0.08, 'n'); m.look({ col: 0x2a2f35, rough: 0.8, age: 0 }).quad([x0, slab(10) - 1.1, R], [x1, slab(10) - 1.1, R], [x1, slab(10) - 1.1, 0], [x0, slab(10) - 1.1, 0])
  for (const y of [slab(8), slab(12)]) { m.look({ tex: TEX.concrete, col: 0xa5a29a, rough: 0.85 }).quad([x0, y + 0.02, 0], [x1, y + 0.02, 0], [x1, y + 0.02, R], [x0, y + 0.02, R]); m.look({ col: WHITE, rough: 0.5, age: 0.3 }).box(c, y, 0.04, w, 1.05, 0.08, near ? 'b' : 'bn') }
  const q = corner ? x0 : x1; m.look({ col: PIER, rough: 0.55, age: 0.35 }); for (const [y, t] of [[slab(8), slab(10) - 1.1], [slab(12), OG]]) corner ? m.quad([q, y, 0], [q, y, R], [q, t, R], [q, t, 0]) : m.quad([q, y, R], [q, y, 0], [q, t, 0], [q, t, R])
}
/** South-west head: big box over a set-back terrace, lower box, dark notch, strip at the outer corner. t runs from the court corner; `f` maps it to x. */
function head(m: Mesher, near: boolean, L: number, wide: boolean, g: number, ends: [number, number]) {
  if (!wide) { // the narrow head (picture 02): five white piers 5 m apart, then a bay of 12 m with two terraces that turn the corner
    piers(m, near, 20.5, OF, 13, 57, 0.5); bay(m, near, 20.5, L, 69, 1); lobby(m, near, L, g, OF, 58, true, ends); return }
  const T1 = wide ? 45 : L, T2 = wide ? 47.4 : L, N1 = wide ? 50 : L, X = (t: number) => L - t, R = -1.65, D = -5.5
  storeys(m, near, X(T1), L, slab(10), OP, 3, OV, { ...oSW, seed: 51 }); parapet(m, near, X(T1), L)
  m.look({ col: WHITE, rough: 0.5, age: 0.3 }).box((X(T1) + L) / 2, slab(10) - 1.1, 0.04, T1, 1.1, 0.08, 'n'); m.look({ col: 0x2a2f35, rough: 0.8, age: 0 }).quad([X(T1), slab(10) - 1.1, R], [L, slab(10) - 1.1, R], [L, slab(10) - 1.1, 0], [X(T1), slab(10) - 1.1, 0])
  storeys(m, near, X(T2), L, slab(4), OP, 4, OV, { ...oSW, seed: 54 })
  storeys(m, near, 0, L, OF, OP, 4, OV, { ...oSW, seed: 55 })
  // terrace, two storeys, clear greyish panes
  const E = wide ? 41.2 : L; storeys(m, near, X(E), L, slab(8), OP, 2, 3.75, { vis: 0x6d7f8c, mir: 0.42, sp: 0x9fa9ae, bay: 1.22, seed: 56, joints: 2, dim: 0.5, rooms: ROOMS.lobby }, R); m.look({ tex: TEX.concrete, col: 0xa5a29a, rough: 0.85 }).quad([X(T2), slab(8) + 0.02, 0], [L, slab(8) + 0.02, 0], [L, slab(8) + 0.02, D], [X(T2), slab(8) + 0.02, D])
  rows(m, near, X(T2), L, [slab(8), slab(8) + 1.05], 0x8fb0c8, 0.55, 1.22, 57, 0.02, 2); if (near) m.look({ col: 0xc4ccd0, rough: 0.5 }).box((X(T2) + L) / 2, slab(8) + 1.05, 0.02, T2, 0.05, 0.08, 'b')
  lobby(m, near, L, g, OF, 58, false, ends)
  // Ground floor towards the road: four wide dark openings in a white frame (owner's picture 26, +-1 m; guess: depth, mullions). The flower bed before it is planted by plants.ts.
  { const e = [7.6, ...BASE.flat(), L], w = { tex: TEX.plaster_clean, col: 0xe3e4e0, rough: 0.7, age: 0.3 }; m.look(w).box((e[0] + L) / 2, 29.9, -0.3, L - e[0], OF - 30.32, near ? 0.6 : 0.62, 'nt'); for (let i = 0; i < e.length; i += 2) m.box((e[i] + e[i + 1]) / 2, g - 2, -0.3, e[i + 1] - e[i], 31.9 - g, 0.6, 'ntb')
    if (near) { m.look({ col: 0x262b2e, rough: 0.5, metal: 0.3 }); for (const [a, b] of BASE) { for (let i = 1; i < 6; i++) m.box(a + (b - a) * i / 6, g, -1.05, 0.09, 29.9 - g, 0.16, 'ntb'); m.box((a + b) / 2, 28.1, -1.05, b - a, 0.12, 0.18, 'nwe') } } }
  const cut = slab(4) - 1.1 // closed below this level
  // Side walls of the notch and of the recess: white slab lines on dark glass.
  const dark: Skin = { vis: PET, mir: MIR, sp: WHITE, bay: 1.22, seed: 59, sheet: 0.08, dim: 0.7 }
  storeys(m, near, X(N1), X(E), slab(4), OP, 9, OV, dark, D); parapet(m, near, X(N1), X(T1), D)
  m.push().move(X(N1), 0, 0).turn(-90); storeys(m, near, 0, -D, slab(4), OP, 9, OV, dark); parapet(m, near, 0, -D); m.pop() // looks at the court
  m.push().move(X(T1), 0, D).turn(90); storeys(m, near, 0, -D, slab(10), OP, 3, OV, dark); parapet(m, near, 0, -D); m.pop()
  m.push().move(X(T2), 0, D).turn(90); storeys(m, near, 0, -D, slab(4), OP, 4, OV, dark); m.pop()
  m.push().move(X(E), 0, D).turn(90); storeys(m, near, 0, R - D, slab(8), OP, 2, OV, dark); m.pop()
  m.look({ tex: TEX.concrete, col: 0xa5a29a, rough: 0.85 }).quad([X(N1), cut, 0], [X(T2), cut, 0], [X(T2), cut, D], [X(N1), cut, D])
  // Strip at the outer corner, full height, and the pier that closes it.
  storeys(m, near, 0, X(N1), slab(4), OP, 9, OV, { ...oSW, seed: 60 }, 0.01); parapet(m, near, 0, X(N1), 0.01); m.look({ col: PIER, rough: 0.55, age: 0.35 }).box(0.35, OF - 1, 0.1, 0.8, SO - OF + 1, 0.9, 't')
  m.look({ col: 0xb4bcc0, rough: 0.55 }).box(X(N1) - 0.42, OD - 2, -1.2, 0.8, SO - OD + 2, 2.4, 'tb')
}
/** Openings of Orwell's ground floor on the road side, metres from the west corner. */
const BASE: readonly (readonly [number, number])[] = [[9.4, 16.6], [19.7, 28.3], [31.5, 40.2], [42.8, 50.4]]
const TAUPE = { tex: TEX.granite_clad, col: 0x84766a, rough: 0.6, age: 0.25 }
/** Light panels of Orwell's long sides: warm grey, far lighter than Argus' (owner's aerial pictures 01 and 02, both sides in the same shade; Argus' also on Knowledge_City_2.jpg). */
const CREAM = [0xcbc6b9, 0xc4bfb3, 0xcfcabe], STEEL_GREY = [0x92979b, 0x8a8f94, 0x999ea1]
/** Orwell's south-east wall, [metres from the canopy's south corner, width, kind], +-0.6 m. */
const ORWELL_SE: readonly Opening[] = [[23, 1, 1], [27.8, 1.1], [31, 1.2, 1], [34.5, 1.2], [36.9, 2.2, 2], [44.2, 4.6, 3], [55.2, 2.2], [59, 1.3], [62.1, 1.3, 1], [65.4, 1.6], [69.2, 1.1, 1]]
/** Argus' south-east wall, metres from its south corner on 82.9 m, +-0.5 m (straightened from pictures 01 and 02; the street survey had the same strips at +-2 m). Glass at both corners. */
const ARGUS_SE: readonly Opening[] = [[9.7, 1, 2], [16, 1, 2], [19.3, 1.7, 2], [23.3, 2.5], [30, 4.2, 2], [38.2, 1.8, 2], [44.2, 4.1, 2], [52.8, 2.7], [58.3, 1, 2], [64.8, 1, 2]], ARGUS_L = 82.9, ARGUS_G = [2.6, 73.8]
/** Taupe stone tower, 24.9 to 34.1 m from the canopy's corner, flush with the canopy, with the tenants' boards (street view, April 2026). Plain lettering. */
function tower(m: Mesher, near: boolean, a: number, b: number, g: number) {
  const w = b - a, c = (a + b) / 2, z = 1.8; m.look(TAUPE).box(c, g - 2, z / 2, w, SO - g + 2, z, 'n'); if (!near) { m.look({ col: 0xe4e4e0, rough: 0.5, glow: 0.5 }).box(c, 60, z + 0.05, w - 1, 17, 0.05, 'n'); return }
  m.look({ col: 0xf3f3f0, rough: 0.5, glow: 0.7, age: 0.1 }).box(c, 78.4, z + 0.08, 5.4, 5.4, 0.16, 'n'); TENANTS.forEach(([, bg], i) => m.look({ col: bg, rough: 0.5, glow: 0.7, age: 0.25 }).box(c, 74.6 - i * 2.5, z + 0.06, 7, 1.7, 0.05, 'n'))
}
const TENANTS: readonly [string, number, number][] = [['EPAM', 0xf3f3f0, 0x2f6f9f], ['SYNCHRONY', 0xf3f3f0, 0x3a3d42], ['STATE STREET', 0x1d3f7a, 0xf6f6f4], ['SCHRODINGER', 0xf3f3f0, 0x2a2d33], ['ZOETIS', 0xf3f3f0, 0xd2691e], ['KPMG', 0x1c3f94, 0xf6f6f4]]
/** Close by: the names on the tower's boards and the joints of its stone. */
export const boards: Piece[] = [(m, ctx) => on(m, ORWELL[4], ORWELL[5], () => {
  const a = 24.6, b = 33.8, w = b - a, c = (a + b) / 2, z = 1.8, g = low(ctx, ORWELL[4], ORWELL[5]); m.look({ col: 0x5b5048, rough: 0.8, age: 0 }); for (let y = Math.ceil(g) + 2; y < SO - 1; y += OP / 2) m.quad([a, y, z + 0.01], [b, y, z + 0.01], [b, y + 0.03, z + 0.01], [a, y + 0.03, z + 0.01]); for (const x of [a + w / 3, a + w * 2 / 3]) m.quad([x - 0.015, g, z + 0.01], [x + 0.015, g, z + 0.01], [x + 0.015, SO, z + 0.01], [x - 0.015, SO, z + 0.01])
  sattva(m, true, c, 79.6, z + 0.17, 1, 0x23262b); TENANTS.forEach(([s, , col], i) => { const h = Math.min(0.95, 6.2 / width(s, 1)); m.look({ col, rough: 0.5, glow: 0.8, age: 0 }); text(m, s, c, 74.6 - i * 2.5 + (1.7 - h) / 2, z + 0.085, h, 0.015) })
})]
function orwellSide(m: Mesher, ctx: Ctx, near: boolean, i: number) {
  const [A, B] = at(ORWELL, i), g = low(ctx, A, B), ends = turn(ctx, ORWELL, i, OF); on(m, A, B, L => {
    if (i === 3) return head(m, near, L, true, g, ends); if (i === 9) return head(m, near, L, false, g, ends)
    if (i === 4) { // measured: corner bay of 7 m, then piers up to the canopy; the terrace storeys wrap round the corner bay
      const y = slab(8); piers(m, near, L, OF, 8, 61, 7.4, () => y, 1); storeys(m, near, 6.9, L, y, OP, 5, OV, { ...oSE, seed: 62 }); storeys(m, near, 0, 6.9, slab(10), OP, 3, OV, { ...oSE, seed: 63 })
      storeys(m, near, 0.6, 6.9, y, OP, 2, 3.75, { vis: 0x6d7f8c, mir: 0.42, sp: 0x9fa9ae, bay: 1.22, seed: 64, joints: 2, rooms: ROOMS.lobby }, -1.2); m.look({ col: WHITE, rough: 0.5 }).box(3.45, slab(10) - 1.1, 0.04, 6.9, 1.1, 0.08, 'n'); m.look({ col: 0x2a2f35, rough: 0.8 }).quad([0, slab(10) - 1.1, -1.3], [6.9, slab(10) - 1.1, -1.3], [6.9, slab(10) - 1.1, 0], [0, slab(10) - 1.1, 0]); rows(m, near, 0, 6.9, [y, y + 1.05], 0x8fb0c8, 0.55, 1.22, 65, 0.02, 2)
      m.look({ tex: TEX.concrete, col: 0xa5a29a, rough: 0.85 }).quad([0, y + 0.02, 0], [6.9, y + 0.02, 0], [6.9, y + 0.02, -2], [0, y + 0.02, -2]); if (near) m.look({ col: PIER, rough: 0.55, age: 0.35 }).quad([6.9, y, -1.2], [6.9, y, 0], [6.9, slab(10) - 1.1, 0], [6.9, slab(10) - 1.1, -1.2])
      for (let x = 7.4; x < 24; x += 4.85) { m.look({ col: PIER, rough: 0.55, age: 0.35 }).box(x, y, 0.45, x < 8 ? 1.06 : 1, SO - y, 0.9, 'tbn'); if (near) { m.look({ col: 0x4f5a62, rough: 0.7, age: 0 }).box(x, y, 0.9, 0.1, SO - y, 0.02, 'tbn'); m.look({ col: 0x97a6b1, rough: 0.5 }).box(x + 2.43, y, 0.04, 0.14, OD - y, 0.1, 'tbn') } }
      lobby(m, near, L, g, OF, 66, true, ends); tower(m, near, 24.6, 33.8, g); return }
    const band = (a: number, b: number) => { storeys(m, near, a, b, OF, OP, 13, OV, { ...oSW, seed: 71 + i, thin: true }); parapet(m, near, a, b) }, hole = (a: number, b: number) => slot(m, near, a, b, OF, OD, 1.6)
    if (i === 0) { // measured from two street views: glass bay, dark slot, cream wall flush with the canopy, glass bay (d: metres from the canopy's corner)
      const x = (d: number) => d - 2.8, end = Math.min(L, x(89)); bay(m, near, 0, x(17.5), 68, 0); hole(x(17.5), x(19.5)); panels(m, near, x(19.5), x(74.6), OF, OP, 13, OG, ORWELL_SE.map(([d, w, k]): Opening => [x(d), w, k]), 74, CREAM, 1.6); hole(x(74.6), x(77)); band(x(77), end)
      // underside: the wall hangs 1.6 m in front of the ground floor
      m.look({ col: 0xbdbab0, rough: 0.7, age: 0.35 }).quad([x(19.5), OF - 0.01, -1.6], [x(74.6), OF - 0.01, -1.6], [x(74.6), OF - 0.01, 1.87], [x(19.5), OF - 0.01, 1.87]); if (near) { m.look({ col: 0xfff0d2, glow: 0.9, rough: 0.5, age: 0 }); for (let d = 21; d < 74; d += 5.2) m.box(x(d), OF - 0.04, 0.95, 0.2, 0.04, 0.2, 't') }
      if (near) { m.look({ col: 0xc9cfd1, rough: 0.5 }); for (const d of [36.5, 58]) m.box(x(d), OF, 2.3, 0.14, OG - OF, 1.2, 'n') } }
    else if (i === 2) { panels(m, near, 0, 38.5, OF, OP, 13, OG, [[0.6, 3], [10.6, 1], [15.4, 2.6, 2], [27.4, 2.6, 2], [33, 1]], 75, CREAM); band(38.5, 71.4); panels(m, near, 71.4, L - 2.6, OF, OP, 13, OG, [[73.2, 2.2], [79.6, 1], [85, 1.1], [90.6, 1], [96, 1.2], [L - 6.6, 3.4, 2]], 79, CREAM); m.look(TAUPE).box(L - 1.3, OF - 1, 0.3, 2.8, SO - OF + 1, 1, 'n') } // measured in the owner's picture 26 (+-1 m); in reality the banded part stands back a little
    else if (i === 1) { // rear, metres from the east corner (picture 16): bands, two groups of grey piers with window columns, bands
      const k = L / 116; band(0, 39.5 * k); band(53 * k, 68 * k); band(78 * k, L); panels(m, near, 39.5 * k, 53 * k, OF, OP, 13, OG, [[41.6 * k, 1], [44.4 * k, 1], [49.6 * k, 1.5, 2]], 77, CREAM); panels(m, near, 68 * k, 78 * k, OF, OP, 13, OG, [[75.8 * k, 1.1]], 78, CREAM) }
    else { band(0, L) // court: white bands from end to end, no piers (pictures 01, 02). guess: side 8, seen by nobody
      if (i === 7) { m.look({ tex: TEX.acp_panel, col: 0xb9bbbc, rough: 0.6, age: 0.3 }); const a = L * 0.44, b = L * 0.55; m.quad([a, OF, 0.06], [b, OF, 0.06], [b, OG, 0.06], [a, OG, 0.06]).box(L * 0.63, OF, 0.1, 0.45, OG - OF, 0.2, 'nb') } }
    lobby(m, near, L, g, OF, 80 + i, i !== 2, ends); if (near) { if (g > OF - 0.6) plinth(m, ctx, A, B); else plinth(m, ctx, A, B, 0.45, 12, 1.15, ends); if (i === 7) doors(m, ctx, A, B, L / 2 + 4.3) }
    if (i === 2 && near) { const y = 27.3; m.look({ col: 0xd6d6d0, rough: 0.55, age: 0.35 }).box(L / 2, y, -0.4, L, 0.4, 1.3, 'n') } // the ground falls to 19 here, so the foot is two storeys high
  })
}
const orwellRoof: Piece[] = [ // deck behind the glass parapet; open canopy ring on concrete columns over the heads
  (m, _, near) => { deck(m, near, ORWELL, OG, OG - OD); orwellTop(m, near, OD) },
  (m, _, near) => on(m, ORWELL[3], ORWELL[4], L => canopy(m, near, L, 35, -0.6, L + 1.9)), (m, _, near) => on(m, ORWELL[3], ORWELL[4], L => sign(m, near, L)),
  (m, _, near) => on(m, ORWELL[9], ORWELL[0], L => canopy(m, near, L, 91 - 17, -1.4, L + 1.9, 2.8)) ] // it runs along the whole south-east wall: corners triangulated
export const orwell: Piece[] = [...each(10, orwellSide), ...orwellRoof]
/** Ring canopy: slab 0.8 m thick along the south-west and south-east edges, beams to an inner beam, square columns, sky between. d deep. */
function canopy(m: Mesher, near: boolean, L: number, d: number, x0: number, x1: number, z0 = 0.4) {
  const W = x1 - x0, cx = (x0 + x1) / 2, h = OT - SO, s = 3.4, edge = { col: 0xc8cccb, rough: 0.6, age: 0.35 }; const slabBox = (x: number, z: number, w: number, dd: number, skip = '') => { m.look(edge).box(x, SO, z, w, h, dd, skip + 'b'); m.look({ col: 0x8b8d8d, rough: 0.8, age: 0.2 }).quad([x - w / 2, SO, z - dd / 2], [x + w / 2, SO, z - dd / 2], [x + w / 2, SO, z + dd / 2], [x - w / 2, SO, z + dd / 2]) }
  slabBox(cx, z0 - s / 2, W, s); slabBox(x1 - s / 2, z0 - s - (d - s) / 2, s, d - s, 's'); slabBox(cx - s / 2, z0 - 8.4, W - s, 0.9, 'e'); slabBox(x1 - 8, z0 - 8.4 - (d - 8.4) / 2, 0.9, d - 8.8)
  if (near) for (let x = x0 + 3; x < x1 - 8; x += 5.1) slabBox(x, z0 - s - 2.3, 0.7, 4.7, 'ns')
  m.look({ tex: TEX.concrete, col: 0xb1aea6, rough: 0.8 }); for (let t = 0.8; t < L; t += near ? 10.2 : 20.4) { m.box(L - t, OD, -1.4, 1, SO - OD, 1, 'tb'); if (near) m.box(L - t, OD, -8, 0.8, SO - OD, 0.8, 'tb') } for (let z = 9.5; z < d; z += 8.1) m.box(L - 1.2, OD, -z, 1, SO - OD, 1, 'tb')
  if (near) { m.look({ tex: TEX.concrete, col: 0xb1aea6, rough: 0.8 }).box(L / 2, OD + 2.1, -1.4, L - 1, 0.45, 0.4).box(L - 1.2, OD + 2.1, -d / 2, 0.4, 0.45, d - 3); m.look({ col: 0xffffff, glow: 0.7 }); for (let t = 3; t < L; t += 5.1) m.box(L - t, SO - 0.03, -0.9, 0.3, 0.05, 0.3, 't') }
}
/** SATTVA in silver-grey letters hanging under the canopy's edge (owner's picture 26: edge above, letters below it, 2.2 m high), about 28 to 38 m from the south corner, four bars left of it (street view, April 2026). The lattice with KNOWLEDGE CITY of 2020 is gone. */
function sign(m: Mesher, near: boolean, L: number) {
  const X = (d: number) => L + 1.9 - d, y = SO - 2.7, z = 0.12; m.look({ col: 0xb9bec2, rough: 0.35, metal: 0.4, glow: 0.8, age: 0 }); if (near) letters(m, 'SATTVA', X(32.7), y, z, 2.2, 0.25, 0.17, 0.1); else m.box(X(32.7), y + 0.3, z, 9.6, 1.6, 0.2, 'n'); bars(m, X(39.6), y, z, 0.42, 2.2)
  if (near) { m.look({ col: 0x9da3a6, rough: 0.5, metal: 0.4 }); for (let d = 28; d < 40; d += 1.6) m.bar([X(d), y + 0.1, z - 0.1], [X(d), SO, z - 0.1], 0.04, 0.04, 4); for (const e of [0.35, 1.85]) m.bar([X(39.6), y + e, z - 0.12], [X(27.8), y + e, z - 0.12], 0.04, 0.04, 4) }
}

// ---------------------------------------------------------------- Argus, the twin block (Microsoft, ServiceNow)
const TR = 98.6, TP = 4.07, TS = 95.6, TN = 18, TF = TS - TN * TP
const tEnd: Skin = { vis: BAND, mir: BMIR + 0.06, sp: 0x3a666c, bay: 1.5, seed: 81, lit: 0.6, dim: 0.65, rib: 0xa9babd, mul: 0x86a0a5, every: 3, mw: 0.05 }, tDark: Skin = { vis: PET, mir: MIR, sp: SPAN, bay: 1.05, seed: 82, dim: 0.55, line: 0x35505d }
/** One smooth end: pale blue glass, a pale grey strip s0..s1 two panes wide and 1 m back over the whole height, dark open gap [from, to] below the roof on one side of it. */
function twinEnd(m: Mesher, near: boolean, L: number, s0: number, s1: number, gap: [number, number, boolean], vents: [number, number][], seed: number, g: number, ends: [number, number]) {
  const [d0, d1, left] = gap, yb = TR - d1, yt = TR - d0
  for (const [a, b, open] of [[0, s0, left], [s1, L, !left]] as const) {
    if (!open || !near) { storeys(m, near, a, b, TF, TP, TN, 2.95, { ...tEnd, seed }); rows(m, near, a, b, [TS, TR - 1.25, TR], SPAN, MIR, 1.5, seed + 2) }
    else { // the gap takes the place of one storey: glass is drawn up to it and from it
      const k = Math.floor((yb - TF) / TP); storeys(m, near, a, b, TF, TP, k, 2.95, { ...tEnd, seed }); rows(m, near, a, b, [TF + k * TP, yb], SPAN, MIR, 1.5, seed + 3); const k2 = Math.ceil((yt - TF) / TP); if (TF + k2 * TP - yt > 0.05) rows(m, near, a, b, [yt, TF + k2 * TP], SPAN, MIR, 1.5, seed + 3); storeys(m, near, a, b, TF + k2 * TP, TP, TN - k2, 2.95, { ...tEnd, seed }, 0, k2); rows(m, near, a, b, [TS, TR - 1.25, TR], SPAN, MIR, 1.5, seed + 2) }
    if (open) { const c = (a + b) / 2, w = b - a; m.look({ col: 0x0b0d10, rough: 0.9, age: 0 }).quad([a, yb, near ? -2.4 : 0.03], [b, yb, near ? -2.4 : 0.03], [b, yt, near ? -2.4 : 0.03], [a, yt, near ? -2.4 : 0.03]); if (near) { m.look({ col: 0x2a2f35, rough: 0.9 }).quad([a, yt, -2.4], [b, yt, -2.4], [b, yt, 0], [a, yt, 0]).quad([a, yb, 0], [b, yb, 0], [b, yb, -2.4], [a, yb, -2.4]); cheeks(m, a, b, yb, yt, -2.4); m.look({ col: 0x8d9296, rough: 0.6, metal: 0.3 }); for (let x = a + 1.5; x < b; x += 3) m.box(x, yb, -0.8, 0.12, yt - yb, 0.12, 'tb'); m.box(c, yb + 1, -0.3, w, 0.05, 0.05) } m.look({ col: 0xe3e6e4, rough: 0.5, age: 0.3 }).box(c, yb - 0.32, 0.02, w, 0.34, 0.3, 'n').box(c, yt - 0.02, 0.02, w, 0.34, 0.3, 'n') }
  }
  if (near) { slot(m, near, s0, s1, TF, TR, 1.02, 0x1b222b, 0x161c25); storeys(m, near, s0, s1, TF, TP, TN, 2.95, { vis: 0x8794a0, mir: 0.45, sp: 0x9ca6ad, bay: 1.6, seed: seed + 6, dim: 0.8 }, -1); rows(m, near, s0, s1, [TS, TR], 0x9ca6ad, 0.5, 1.6, seed + 6, -1) } else slot(m, near, s0, s1, TF, TR, 1, 0x6d7780) // dark on the photo of 2020 (its side wall is in shadow), pale from in front in 2026
  if (near) { m.look({ col: 0xc9d6e2, rough: 0.4, age: 0.1 }); for (const x of [s0 - 0.12, s1 + 0.12, 0.1, L - 0.1]) m.quad([x - 0.12, TF, 0.04], [x + 0.12, TF, 0.04], [x + 0.12, TR, 0.04], [x - 0.12, TR, 0.04]); for (const [x, y] of vents) vent(m, x - 0.75, TR - y - 1.1, 1.5, 2, 0, 0x9ab3cc) }
  lobby(m, near, L, g, TF, seed + 5, false, ends)
}
/** Dark side: glass, with a strip of light grey panels from x0 to x1 (whole height). */
function twinSide(m: Mesher, ctx: Ctx, near: boolean, A: P, B: P, L: number, seed: number, panels: [number, number][], ends: [number, number], gap?: [number, number, number, number]) {
  let x = 0; for (const [a, b] of [...panels, [L, L]] as [number, number][]) { if (a > x + 0.2) { storeys(m, near, x, a, TF, TP, TN, 2.95, { ...tDark, seed }); rows(m, near, x, a, [TS, TR - 1.25, TR], SPAN, MIR, 1.05, seed + 1) }
    if (b > a) { m.look({ tex: TEX.acp_panel, col: 0x9a9c9b, rough: 0.5, age: 0.35 }).quad([a, TF - 3, 0.1], [b, TF - 3, 0.1], [b, TR, 0.1], [a, TR, 0.1]); if (near) { m.look({ col: 0x7d8080, rough: 0.7, age: 0 }); for (let y = TF; y < TR; y += TP / 4) m.quad([a, y, 0.115], [b, y, 0.115], [b, y + 0.04, 0.115], [a, y + 0.04, 0.115]); m.look({ col: 0x9a9c9b, rough: 0.5 }); for (const q of [a, b]) m.box(q, TF, 0.05, 0.12, TR - TF, 0.14, 'tbn') } } x = b }
  if (gap && near) { const [a, b, d0, d1] = gap, yb = TR - d1, yt = TR - d0; m.look({ col: 0x07090c, rough: 0.9, age: 0 }).quad([a, yb, 0.05], [b, yb, 0.05], [b, yt, 0.05], [a, yt, 0.05]); m.look({ col: 0xd9dcda, rough: 0.5, age: 0.3 }).box((a + b) / 2, yb - 0.3, 0.05, b - a, 0.32, 0.3, 'n').box((a + b) / 2, yt, 0.05, b - a, 0.32, 0.3, 'n') }
  lobby(m, near, L, low(ctx, A, B), TF, seed + 7, false, ends); if (near) plinth(m, ctx, A, B, 0.6, 7, 1.15, ends)
}
/** Rear wall of Argus, metres from the east corner on 105 m (picture 16): dark glass, a grey pair of fins, glass with open terraces two bays wide and one and a half storeys high, 23 m of grey panels in the middle; the same mirrored. */
function rear(m: Mesher, ctx: Ctx, near: boolean, A: P, B: P, L: number, g: number, ends: [number, number]) {
  const k = L / 105, glass = (a: number, b: number) => { storeys(m, near, a, b, TF, TP, TN, 2.95, { ...tDark, seed: 97 + Math.round(a) }); rows(m, near, a, b, [TS, TR - 1.25, TR], SPAN, MIR, 1.05, 98) }
  glass(0, 15.5 * k); glass(20.5 * k, 41.5 * k); glass(65 * k, 85 * k); glass(90 * k, L); panels(m, near, 15.5 * k, 20.5 * k, TF, TP, TN, TR, [[17 * k, 1.5, 2]], 99, STEEL_GREY); panels(m, near, 85 * k, 90 * k, TF, TP, TN, TR, [[86.5 * k, 1.5, 2]], 100, STEEL_GREY); panels(m, near, 41.5 * k, 65 * k, TF, TP, TN, TR, [[49.7 * k, 1.1, 2], [56.3 * k, 1.1, 2]], 101, STEEL_GREY)
  for (const [a, b] of [[20.5 * k, 41.5 * k], [65 * k, 85 * k]]) for (const [y0, y1] of [[53, 58.6], [64, 69.8], [80.6, 86.6]]) { const c = (a + b) / 2, w = b - a; m.look({ col: 0x0d1014, rough: 0.9, age: 0 }).quad([a, y0, 0.05], [b, y0, 0.05], [b, y1, 0.05], [a, y1, 0.05]); if (!near) continue; m.look({ col: 0x5d5552, rough: 0.9, age: 0 }).quad([a, y0 + 3.6, 0.06], [b, y0 + 3.6, 0.06], [b, y1, 0.06], [a, y1, 0.06])
    m.look({ col: 0xb9bcbb, rough: 0.55, age: 0.3 }).box(c, y0 - 0.45, 0.35, w, 0.5, 0.7, 'n').box(c, y0, 0.2, 1, y1 - y0, 0.3, 'nbt').box(c, y1, 0.15, w, 0.25, 0.3, 'n'); m.look({ col: 0x8d9296, rough: 0.5, metal: 0.4 }).box(c, y0 + 1.05, 0.62, w, 0.06, 0.06) }
  lobby(m, near, L, g, TF, 104, false, ends); if (near) plinth(m, ctx, A, B, 0.6, 7, 1.15, ends)
}
/** Boards at the road end of Argus' north-west wall, metres from the north corner (picture 26, +-0.5 m). Two of the five could not be read: plain plates. */
function tenants(m: Mesher) {
  for (const [y, h, bg, t, fg, s] of [[92.4, 5.2, 0x4a4b4a, 'SATTVA', 0xe8e8e4, 1.25], [88.9, 3, 0x141617, 'servicenow', 0xf2f2ee, 0.95], [86, 2.7, 0xdfe1e0, 'AT&T', 0x20262c, 1.3], [83, 2.6, 0x232627, '', 0, 0], [80, 2.7, 0xdfe1e0, '', 0, 0]] as const) {
    m.look({ col: bg, rough: 0.55, glow: 0.15, age: 0.15 }).box(70.7, y, 0.42, 6.6, h, 0.2, 'n'); if (t) { m.look({ col: fg, rough: 0.5, glow: 0.7, age: 0 }); t.includes('&') ? letters(m, t, 70.7, y + 0.8, 0.54, s, 0.05, 0.17) : text(m, t.toUpperCase(), 70.7, y + 0.8, 0.54, Math.min(s, 5.9 / width(t.toUpperCase(), 1)), 0) } }
  bars(m, 69.8, 95, 0.55, 0.32, 1.9)
}
function twinWall(m: Mesher, ctx: Ctx, near: boolean, i: number) {
  const [A, B] = at(TWIN, i), g = low(ctx, A, B), ends = turn(ctx, TWIN, i, TF); on(m, A, B, L => {
    if (i === 1) return twinEnd(m, near, L, 10.8, 14, [23.8, 26, false], [[4.8, 23.6]], 81, g, ends); if (i === 5) return twinEnd(m, near, L, 19.8, 23, [43.6, 45.8, true], [[1, 32.6], [17.2, 32.6], [28, 32.6]], 86, g, ends)
    // Sides 0 and 6: dark panes at the road corner, grey panels with ten window strips, dark glass at the far corner. guess: side 0 mirrors side 6.
    if (i === 0 || i === 6) { const k = L / ARGUS_L, [c0, c1] = ARGUS_G.map(q => q * k), glassy = (a: number, b: number) => { const [c, d] = i ? [a, b] : [L - b, L - a]; storeys(m, near, c, d, TF, TP, TN, 2.95, { ...tDark, seed: 90 + i }); rows(m, near, c, d, [TS, TR - 1.25, TR], SPAN, MIR, 1.05, 91 + i) }; glassy(0, c0); glassy(c1, L)
      const o = ARGUS_SE.map(([d, w, q]): Opening => [i ? d * k : L - (d + w) * k, w * k, q]); if (!i) o.reverse(); panels(m, near, i ? c0 : L - c1, i ? c1 : L - c0, TF, TP, TN, TR, o, 92 + i, STEEL_GREY); if (near) { m.look({ col: 0xa9adb0, rough: 0.55 }); for (const d of [5.5, 13, 27.5, 36.2, 50.5, 62, 69.5, 72]) m.box(i ? d * k : L - d * k, TF, 0.27, 0.22, TR - TF, 0.1, 'nbt') }
      if (near && !i) tenants(m)
      lobby(m, near, L, g, TF, 97 + i, false, ends); if (near) plinth(m, ctx, A, B, 0.6, 7, 1.15, ends); return }
    if (i === 7) return rear(m, ctx, near, A, B, L, g, ends)
    twinSide(m, ctx, near, A, B, L, 90 + i, [], ends, i === 2 ? [0, L, 23.8, 26] : i === 4 ? [L - 6, L, 43.6, 45.8] : i === 3 ? [0, L, 23.8, 26] : undefined) // the ledge of the west wing runs on along the rear of the court (picture 01)
    if (i === 2) slot(m, near, 8.3, 10.2, TR - 23.8, TR, 0.9, 0x10151b, 0x20262d) // upright groove over the ledge
    if (i === 3 && near) { const y = g; doors(m, ctx, A, B, L / 2); m.look({ col: 0xdedfda, rough: 0.5 }).box(L / 2, y + 4.4, 1.6, 22, 0.4, 3.4, '') }
  })
}
const twinRoof: Piece = (m, _, near) => { deck(m, near, TWIN, TR)
  if (near) on(m, TWIN[5], TWIN[6], L => { m.look({ col: 0xc3c7c9, rough: 0.5, metal: 0.4 }).box(L * 0.6, TR - 1.1, -5, 2.2, 2.4, 2.2); m.bar([L * 0.6, TR + 1.3, -5], [L * 0.6 + 5.5, TR + 2.6, 0.9], 0.14, 0.1, 6).bar([L * 0.6 + 5.5, TR + 2.6, 0.9], [L * 0.6 + 5.5, TR + 1.6, 0.9], 0.05, 0.05, 4) }) // window-cleaning arm
  argusRoof(m, near, TR - 1.1)
}
export const twin: Piece[] = [...each(8, twinWall), twinRoof]

// ---------------------------------------------------------------- new block: north-east side from the flyover in April 2026, the other two and the roof from the owner's aerial pictures 01, 02 and 16 (looked at for facts only, +-0.7 m)
const WR = 91, WP = 4.35, WS = 89.4, WN = 15, WF = WS - WN * WP, WPIER = { tex: TEX.acp_panel, col: 0x8f9497, rough: 0.55, age: 0.25 }, STONE = { tex: TEX.plaster_clean, col: 0xddd7c9, rough: 0.75, age: 0.35 }, LEDGE = { tex: TEX.plaster_clean, col: 0xe9e6dd, rough: 0.65, age: 0.3 }
const wSkin: Skin = { vis: PET, mir: MIR, sp: SPAN, bay: 1.35, seed: 95 }, wDark: Skin = { vis: 0x18303f, mir: MIR, sp: 0x1e3a49, bay: 1.35, seed: 97 }
/** Stone front towards Argus, metres from the west corner on 81 m: two cream blocks of tiers three storeys high behind thick white ledges, a dark glass slot between them, bays of open terraces at both ends, a grey pier and a glass corner. */
const TIER = 3 * WP, LEDGES = [WS - 4.8, WS - 4.8 - TIER, WS - 4.8 - 2 * TIER], HIGH = WR + 4, BACK = -1.2
interface Stone { a: number; b: number; /** solid part, flush with the ledges */ solid: [number, number]; /** upright slots: from, to, metres they begin above the ledge, height in the top tier */ slots: [number, number, number, number][]; /** where the parapet steps up by 4 m */ up: [number, number] }
const STONES: Stone[] = [
  { a: 7.5, b: 37.7, solid: [33.6, 37.7], slots: [[16, 17.5, 0.3, 3.4], [22.6, 24, 0.3, 3.4], [26, 28.3, 0.3, 4.6], [30, 32, 2.9, 7.6]], up: [17, 37.7] },
  { a: 41.4, b: 67.5, solid: [66, 67.5], slots: [[48.3, 50.6, 2.9, 7.6], [52.3, 54.8, 0.3, 4.4], [56.6, 57.8, 0.3, 3.6], [62.8, 64, 0.3, 3.4]], up: [41.4, 60] },
]
function stone(m: Mesher, near: boolean, q: Stone, k: number, g: number) {
  const X = (d: number) => d * k, Q = (a: number, b: number, y0: number, y1: number, z: number) => { if (b - a > 0.02 && y1 - y0 > 0.02) m.quad([X(a), y0, z], [X(b), y0, z], [X(b), y1, z], [X(a), y1, z]) }
  const tiers: [number, number, number][] = [[LEDGES[0], WR, 0], ...LEDGES.map((y, i): [number, number, number] => [i < 2 ? LEDGES[i + 1] : g - 0.3, y - 2.7, i + 1])], cut = BACK - 0.45
  if (!near) { m.look(STONE); Q(q.a, q.b, g - 0.3, WR, 0); Q(q.up[0], q.up[1], WR, HIGH, 0); m.look({ col: 0x14191f, rough: 0.6, age: 0 }); for (const [a, b] of q.slots) Q(a, b, g + 5, WR - 3, 0.05); return }
  for (const [y0, y1, t] of tiers) { let x = q.a; const top = t ? y1 : WR
    for (const [a, b, up, h] of q.slots) { const lo = t === 3 ? g + 4.6 : y0 + up, hi = t ? y1 : Math.min(y0 + 0.4 + h, WR - 0.3); m.look(STONE); Q(x, a, y0, top, BACK); Q(a, b, y0, lo, BACK); if (!t) Q(a, b, hi, top, BACK); x = b
      m.look({ col: 0xb9b3a6, rough: 0.8, age: 0.2 }).quad([X(a), lo, BACK], [X(a), lo, cut], [X(a), hi, cut], [X(a), hi, BACK]).quad([X(b), lo, cut], [X(b), lo, BACK], [X(b), hi, BACK], [X(b), hi, cut]).quad([X(a), lo, BACK], [X(b), lo, BACK], [X(b), lo, cut], [X(a), lo, cut]); if (!t) m.quad([X(b), hi, BACK], [X(a), hi, BACK], [X(a), hi, cut], [X(b), hi, cut])
      m.glass(PANE.nearBlack[0], PANE.nearBlack[1], 0.25, 96 + Math.round(a), { spandrel: 0.24, joints: 1, rooms: ROOMS.office }).quad([X(a), lo, cut], [X(b), lo, cut], [X(b), hi, cut], [X(a), hi, cut], 0, 0, Math.max(1, Math.round((b - a) / 1.15)), (hi - lo) / WP) }
    m.look(STONE); Q(x, q.b, y0, top, BACK) }
  // parapet that steps up over the middle, with its back and its ends
  m.look(STONE); Q(q.up[0], q.up[1], WR, HIGH, BACK); m.quad([X(q.up[1]), WR - 2, BACK - 0.4], [X(q.up[0]), WR - 2, BACK - 0.4], [X(q.up[0]), HIGH, BACK - 0.4], [X(q.up[1]), HIGH, BACK - 0.4]); m.look(LEDGE).box(X((q.up[0] + q.up[1]) / 2), HIGH, BACK - 0.2, X(q.up[1] - q.up[0]), 0.12, 0.5, '').box(X((q.a + q.b) / 2), WR, BACK - 0.2, X(q.b - q.a), 0.12, 0.5, ''); for (const d of q.up) m.box(X(d), WR, BACK - 0.2, 0.3, HIGH - WR, 0.4, 'b')
  for (const y of LEDGES) m.look(LEDGE).box(X((q.a + q.b) / 2) - 0.02, y - 2.7, (BACK + 0.45) / 2, X(q.b - q.a) - 0.04, 2.7, 0.45 - BACK, 'n').quad([X(q.a), y - 2.7, BACK], [X(q.b), y - 2.7, BACK], [X(q.b), y - 2.7, 0.45], [X(q.a), y - 2.7, 0.45])
  const [a, b] = q.solid; m.look(STONE).box(X((a + b) / 2), g - 0.3, (BACK + 0.4) / 2, X(b - a), LEDGES[0] - g + 0.28, 0.4 - BACK, 'nb'); if (q.a < 10) m.look(LEDGE).box(X(q.a + 0.6), LEDGES[2] - 2.7, (BACK + 0.42) / 2, 1.2 * k, TIER * 2 + 2.7, 0.42 - BACK, 'n')
}
/** Bay of open terraces: a white parapet at every floor, the wall 2.2 m behind in brown. */
function airy(m: Mesher, near: boolean, a: number, b: number, g: number) {
  const c = (a + b) / 2, w = b - a, D = near ? -2.2 : 0; m.look({ tex: TEX.plaster_clean, col: 0xa28c7b, rough: 0.8, age: 0.2 }).quad([a, g - 0.3, D], [b, g - 0.3, D], [b, LEDGES[0], D], [a, LEDGES[0], D]); if (near) cheeks(m, a + 0.02, b - 0.02, g - 0.3, LEDGES[0], D)
  for (let y = LEDGES[0] - WP; y > g + 3; y -= near ? WP : 2 * WP) { if (!near) { m.look(LEDGE).quad([a, y - 0.3, 0.03], [b, y - 0.3, 0.03], [b, y + 1.6, 0.03], [a, y + 1.6, 0.03]); continue }
    m.look(LEDGE).box(c, y - 0.3, 0.02, w, 1.25, 0.2, ''); m.look({ tex: TEX.concrete, col: 0xc9c4b8, rough: 0.85 }).quad([a, y, -0.08], [b, y, -0.08], [b, y, D], [a, y, D]).quad([a, y - 0.3, D], [b, y - 0.3, D], [b, y - 0.3, -0.08], [a, y - 0.3, -0.08]); m.look({ col: 0x1b2127, rough: 0.4, age: 0 }).quad([a + w * 0.2, y, D + 0.04], [a + w * 0.72, y, D + 0.04], [a + w * 0.72, y + 2.5, D + 0.04], [a + w * 0.2, y + 2.5, D + 0.04]) }
  m.look(WPIER).box(c, LEDGES[0], -1, w, WR + 0.6 - LEDGES[0], 2.2, near ? '' : 'nb')
}
function stoneFront(m: Mesher, near: boolean, L: number, g: number) {
  const k = L / 81; airy(m, near, 0, 6.5 * k, g); airy(m, near, 67.5 * k, 75.5 * k, g); for (const q of STONES) stone(m, near, q, k, g)
  m.look(WPIER).box(7 * k, g - 0.3, -0.5, k, WR + 0.6 - g + 0.3, 1.4, 'b').box(77 * k, g - 0.3, -0.4, 3 * k, WR + 0.6 - g + 0.3, 1.5, 'b')
  storeys(m, near, 78.5 * k, L, WF, WP, WN, 3.2, { ...wDark, seed: 96 }); rows(m, near, 78.5 * k, L, [WS, WR], wDark.sp, MIR, 1.35, 99); if (WF > g) rows(m, near, 78.5 * k, L, [g, WF], wDark.sp, MIR, 1.35, 98)
  const a = 37.7 * k, b = 41.4 * k, D = near ? -1.6 : 0; if (near) cheeks(m, a + 0.02, b - 0.02, g - 0.3, 90.6, D); storeys(m, near, a, b, WF, WP, WN, 3.4, { ...wDark, vis: PANE.nearBlack[0], seed: 101 }, D); rows(m, near, a, b, [WS, 90.6], wDark.sp, MIR, 1.2, 99, D); if (WF > g) rows(m, near, a, b, [g, WF], wDark.sp, MIR, 1.2, 98, D)
  m.look(STONE).box((a + b) / 2, 90.6, -0.8, b - a, HIGH - 90.6, 1.6, '')
}
function freshWall(m: Mesher, ctx: Ctx, near: boolean, i: number) {
  const [A, B] = at(NEW, i), g = low(ctx, A, B), ends = turn(ctx, NEW, i, WF); on(m, A, B, L => {
    if (i === 1) return stoneFront(m, near, L, g)
    const s = { ...(i ? wDark : wSkin), seed: 95 + i }, wall = (a: number, b: number, z = 0) => { storeys(m, near, a, b, WF, WP, WN, 3.2, s, z); rows(m, near, a, b, [WS, WR], s.sp, MIR, 1.35, 99, z) }
    if (i === 0) { wall(0, L); if (near) { sattva(m, true, L * 0.68, 84.6, 0.05, 1.7); m.look({ col: 0xf0f0ec, rough: 0.5, glow: 0.8, age: 0 }); text(m, 'CITCO', L * 0.26, 85.2, 0.08, 1.6, 0) } lobby(m, near, L, g, WF, 100, true, ends); return } // the tenant's name as in the dossier (owner's picture 26: a word at the north end, left of SATTVA). guess: its size and exact place
    if (i === 2) { // smooth dark glass with one square window three storeys high in a white frame, metres from the south corner
      const a = 12 * L / 37, b = 25 * L / 37, y0 = WF + 10 * WP, y1 = WF + 13 * WP, D = -2.8; storeys(m, near, 0, L, WF, WP, 10, 3.2, s); storeys(m, near, 0, a, y0, WP, 3, 3.2, { ...s, seed: 104 }, 0, 10); storeys(m, near, b, L, y0, WP, 3, 3.2, { ...s, seed: 105 }, 0, 10); storeys(m, near, 0, L, y1, WP, 2, 3.2, { ...s, seed: 106 }, 0, 13); rows(m, near, 0, L, [WS, WR], s.sp, MIR, 1.35, 99)
      storeys(m, near, a, b, y0, WP, 3, 3.4, { ...wDark, vis: PANE.nearBlack[0], sp: 0x20262c, seed: 107 }, near ? D : 0); m.look(LEDGE); if (near) { m.quad([a, y0, 0], [a, y0, D], [a, y1, D], [a, y1, 0]).quad([b, y0, D], [b, y0, 0], [b, y1, 0], [b, y1, D]).quad([a, y0, 0], [b, y0, 0], [b, y0, D], [a, y0, D]).quad([a, y1, D], [b, y1, D], [b, y1, 0], [a, y1, 0]) }
      const c = (a + b) / 2, w = b - a; m.box(c, y0 - 0.9, 0.15, w + 1.8, 0.9, 0.5, 'n').box(c, y1, 0.15, w + 1.8, 0.9, 0.5, 'n').box(a - 0.45, y0, 0.15, 0.9, y1 - y0, 0.5, 'nbt').box(b + 0.45, y0, 0.15, 0.9, y1 - y0, 0.5, 'nbt'); lobby(m, near, L, g, WF, 102, true, ends); return }
    const X = (d: number) => L - d; wall(X(47.2), X(0)); wall(0, X(47.2), -1.2) // metres from the north corner
    m.look(WPIER).box(X(3.4), WF - 1, 0.4, 6.8, WR + 1.4 - WF, 1.2, near ? '' : 'nb').box(X(75.8), WF - 1, -0.1, 6.5, WR + 1.4 - WF, 2.2, near ? '' : 'nb'); for (const d of [12, 23, 34.5, 46.5, 56, 67]) m.box(X(d), WF - 1, d > 47 ? -0.1 : 0.4, 1.3, WR + 0.4 - WF, d > 47 ? 2.2 : 1.2, near ? '' : 'nb')
    // the part from 47.2 m on lies 1.2 m back under the crown: its two cheeks and the soffit
    if (near) { const b = X(47.2); cheeks(m, 0, b, WF - 0.4, WS, -1.2).quad([0, WS, -1.2], [b, WS, -1.2], [b, WS, 0], [0, WS, 0]) }
    for (const [y0, y1] of [[59.5, 62.5], [72, 75]]) { const a = X(45.7), b = a + 10.4; m.look({ col: 0x11161d, rough: 0.8, age: 0 }).quad([a, y0, 0.06], [b, y0, 0.06], [b, y1, 0.06], [a, y1, 0.06]); if (near) { m.look({ col: 0xd4d6d3, rough: 0.6 }).box((a + b) / 2, y0 - 0.35, 0.3, 10.4, 0.35, 0.8, 'n').box((a + b) / 2, y1, 0.3, 10.4, 0.25, 0.8, 'n'); m.look({ col: 0x9da3a6, rough: 0.5, metal: 0.4 }).box((a + b) / 2, y0 + 1.05, 0.6, 10.4, 0.06, 0.06); m.look({ tex: TEX.lawn, tri: true, col: 0x4c6636 }).box((a + b) / 2, y0, 0.35, 9.6, 0.7, 0.4, 'b') } }
    lobby(m, near, L, g, WF, 100 + i, true, ends)
  })
}
/** Roof, metres from the west corner along the stone front and in from it: a lawn between three slatted boxes of glass and steel, two white sails, white plant behind the parapet, a dark screen at the north-west end. */
const freshRoof: Piece = (m, _, near) => { const y = WR - 1.1; deck(m, near, NEW, WR); on(m, NEW[1], NEW[2], () => {
  for (const [x0, x1, d0, d1, h] of [[9.5, 25.5, 13, 35, 5], [56, 66, 14, 34, 5.2], [70, 81, 14, 34, 5.2]]) { const x = (x0 + x1) / 2, z = -(d0 + d1) / 2, w = x1 - x0, d = d1 - d0; m.look({ col: 0x6d7c74, rough: 0.35, metal: 0.25, age: 0.2 }).box(x, y, z, w, h, d); if (!near) continue; m.look({ col: 0xa8b0aa, rough: 0.5, metal: 0.3 }); for (let q = x0 + 0.05; q <= x1 + 0.1; q += (w - 0.1) / Math.round(w / 2.6)) m.box(q, y + h, z, 0.16, 0.14, d, 'b').box(q, y, z, 0.16, h, d + 0.16, 'tb'); for (let q = d0; q <= d1 + 0.1; q += d / 8) m.box(x, y + h, -q, w, 0.1, 0.12, 'bew') }
  if (near) { m.look({ tex: TEX.lawn, tri: true, col: 0x6f7a45, rough: 0.95 }).quad([30, y + 0.12, -18], [52, y + 0.12, -18], [52, y + 0.12, -32], [30, y + 0.12, -32]); m.look({ col: 0xc8c5bc, rough: 0.7 }).box(29.2, y, -21.5, 2.6, 2.3, 6, 'b').box(52.8, y, -21.5, 2.6, 2.3, 6, 'b').box(41, y, -32.6, 7, 0.7, 1.6, 'b'); m.look({ col: 0x9db8a8, rough: 0.5 }).box(34, y, -32, 3.6, 2.4, 3, 'b').box(49, y, -32, 3.6, 2.4, 3, 'b')
    m.look({ col: 0xeceeec, rough: 0.5 }); for (const x of [34.6, 44]) { const p: V3[] = [[x - 4.3, y + 3.6, -5], [x + 4.3, y + 3.6, -5], [x + 4.3, y + 5.1, -16], [x - 4.3, y + 5.1, -16]]; m.quad(p[0], p[1], p[2], p[3]).quad(p[3], p[2], p[1], p[0]); for (const [a, h, c] of p) m.bar([a * 0.96 + x * 0.04, y, c], [a * 0.96 + x * 0.04, h, c], 0.1, 0.1, 4) }
    m.look({ tex: TEX.corrugated, col: 0xd9dad6, rough: 0.6, age: 0.35 }); for (const [x, d, w, l, h] of [[13, 5.5, 6, 5, 2.6], [20.5, 7, 6, 6, 3.2], [27, 5.5, 4, 5, 2.2], [53, 6, 5, 6, 2.6], [60.5, 5, 7, 4.5, 2.2], [70, 6, 5, 5, 2.4]]) m.box(x, y, -d, w, h, l, 'b'); m.look({ col: 0x8fa79c, rough: 0.5 }); for (const x of [62, 66, 75, 79]) m.box(x, y, -10.4, 2.6, 2, 2.6, 'b')
    m.look({ col: 0x565c60, rough: 0.6, metal: 0.2 }).box(4.2, y, -18, 7.6, 2.2, 29, 'b'); m.look({ col: 0x878d90, rough: 0.6 }); for (let d = 5; d < 32; d += 3) m.box(4.2, y + 2.2, -d, 7.6, 0.1, 0.3, 'b') } }) }
export const fresh: Piece[] = [...each(4, freshWall), freshRoof]
export const TOPS = { nova: NR, orwell: OG, twin: TR, fresh: WR, canopy: OT }
