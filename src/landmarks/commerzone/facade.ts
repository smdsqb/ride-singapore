import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import { jali } from './podium'
import { along, BASE, block, CORN, CORNICE, DARK, E, face, FH, FIN, FL, HW, I, JALI, N, on, type P, PALE, PAR, type Piece, Q, R0, row, ROWS, S, SOFFIT, TER, TOP, W, WHITE, WTOP } from './frame'
/**
 * The walls. Pale parts: full-height dark fins, blank perforated panels, bays with one window to a column and storey behind 0.35 m deep pilasters, a band of blue-white
 * glass and a dark cornice on top. Court and lake side: smooth dark glass with terraces two storeys high cut out of its corners and stacks of balconies.
 * Counted: window columns, rows, terraces, balconies as in docs/research/landmarks/commerzone.json.
 */
const paint = (m: Mesher, col = PALE, age = 0.35) => m.look({ tex: TEX.plaster_clean, col, rough: 0.8, age, bump: 0.5 })
const dark = (m: Mesher, col = DARK) => m.look({ tex: TEX.acp_panel, col, rough: 0.5, age: 0.2 })
/** Stretches of a height range that are left when the terrace openings are taken out. */
const runs = (y0: number, y1: number): [number, number][] => { const o: [number, number][] = []; let a = y0; for (let k = TER.length - 1; k >= 0; k--) { const c = row(TER[k]); if (c - HW > a) o.push([a, c - HW]); a = Math.max(a, c + HW) } if (y1 > a) o.push([a, y1]); return o }
interface Bay { x0: number; /** window columns */ n: number; /** metres from column to column */ p: number; /** groups of columns with terraces, first and last */ t?: readonly (readonly [number, number])[]; seed: number; y0?: number; /** half a pilaster */ hw?: number }
/** A window bay between two fins. */
export function bay(m: Mesher, near: boolean, b: Bay) {
  const { x0, n, p, seed } = b, y0 = b.y0 ?? BASE, x1 = x0 + n * p, T = b.t ?? [], hw = b.hw ?? 0.8, v = (y: number) => (y - R0 - 2.1) / FH + 40, inT = (c: number) => T.some(g => c >= g[0] && c <= g[1]), cut = (k: number) => T.some(g => k > g[0] && k <= g[1])
  if (!near) {
    m.glass(...PANE.nearBlack, 0.3, seed, { spandrel: 0, joints: 1 }); face(m, x0, x1, y0, WTOP, 0, 0, v(y0), n * 2, v(WTOP))
    paint(m); for (let i = 0; i <= ROWS; i++) face(m, x0, x1, i === ROWS ? y0 : row(i) + HW, i ? row(i - 1) - HW : WTOP, 0.06); for (let k = 0; k <= n; k++) face(m, x0 + k * p - (k ? hw : 0), x0 + k * p + (k < n ? hw : 0), y0, WTOP, 0.3)
    m.look({ col: SOFFIT, rough: 0.9 }); for (const g of T) for (const i of TER) face(m, x0 + g[0] * p + hw, x0 + (g[1] + 1) * p - hw, row(i) - HW, row(i) + HW, 0.34); return
  }
  for (let c = 0; c < n; c++) for (const [a, e] of inT(c) ? runs(y0, WTOP) : [[y0, WTOP]]) {
    const l = x0 + c * p + hw, r = l + p - 2 * hw; m.glass(...PANE.nearBlack, 0.34, seed + c * 7, { spandrel: 0, joints: 0 }); face(m, l, r, a, e, -0.3, c * 2, v(a), c * 2 + 2, v(e)); m.look({ col: 0x24272b, rough: 0.5, age: 0.1 }); face(m, (l + r) / 2 - 0.045, (l + r) / 2 + 0.045, a, e, -0.26)
  }
  paint(m); for (let k = 0; k <= n; k++) for (const [a, e] of cut(k) ? runs(y0, WTOP) : [[y0, WTOP]]) block(m, x0 + k * p - (k ? hw : 0), x0 + k * p + (k < n ? hw : 0), a, e, -0.3, 0.34, a > y0 ? 'nt' : 'nbt')
  for (let i = 0; i <= ROWS; i++) block(m, x0 + hw, x1 - hw, i === ROWS ? y0 : row(i) + HW, i ? row(i - 1) - HW : WTOP, -0.3, 0, i === ROWS ? 'nbew' : 'new')
  for (const g of T) for (const i of TER) nook(m, x0 + g[0] * p + hw, x0 + (g[1] + 1) * p - hw, row(i) - HW, row(i) + HW, seed + i)
}
/** Recessed terrace: dark boarded ceiling, pale ends, glass doors behind. */
function nook(m: Mesher, a: number, b: number, y0: number, y1: number, seed: number) {
  const z = -0.3, d = -2.9; m.glass(...PANE.nearBlack, 0.4, seed, { spandrel: 0.08, joints: 2 }); face(m, a, b, y0 - 0.7, y1, d, 0, 0, Math.round((b - a) / 1.2), 1)
  m.look({ tex: TEX.corrugated, col: SOFFIT, rough: 0.9, age: 0.2 }).quad([a, y1, d], [b, y1, d], [b, y1, z], [a, y1, z]); paint(m); m.quad([a, y0, z], [a, y0, d], [a, y1, d], [a, y1, z]).quad([b, y0, d], [b, y0, z], [b, y1, z], [b, y1, d])
}
/** Blue-white band of glass under the roof and the dark cornice over it. */
export function crown(m: Mesher, near: boolean, x0: number, x1: number, seed: number) {
  m.glass(0x5f86b4, 0.9, 0.3, seed, { spandrel: 0.12, joints: 2 }); face(m, x0, x1, WTOP, CORN, 0.05, 0, 0, Math.round((x1 - x0) / 1.45), 1); dark(m, CORNICE)
  if (!near) { face(m, x0, x1, CORN, PAR, 0.75); m.quad([x0, CORN, 0], [x1, CORN, 0], [x1, CORN, 0.75], [x0, CORN, 0.75]); return }
  block(m, x0, x1, CORN, PAR, -0.4, 0.75, 'ew'); block(m, x0, x1, WTOP - 0.16, WTOP + 0.06, 0, 0.42, 'new')
}
/** Dark fin from the ledge to over the roof. */
export const fin = (m: Mesher, x0: number, x1: number, z = 1.35, y0 = BASE - 1, y1 = FIN) => { dark(m); block(m, x0, x1, y0, y1, -0.6, z, 'b') }
/** Blank panel between two fins: perforated pale sheet in upright strips with white edges, flush with the fins. */
export function panel(m: Mesher, near: boolean, x0: number, x1: number, y0 = BASE - 0.6, y1 = PAR + 0.6, z = 1.2) {
  if (!near) { m.look({ tex: TEX.plaster_clean, col: JALI, rough: 0.7, age: 0.3 }); face(m, x0, x1, y0, y1, z); m.quad([x0, y1, z], [x1, y1, z], [x1, y1, -0.5], [x0, y1, -0.5]); return }
  paint(m); m.quad([x1, TOP, -0.5], [x0, TOP, -0.5], [x0, y1, -0.5], [x1, y1, -0.5])
  m.look({ col: 0x9aa0a2, rough: 0.8, age: 0.3 }); face(m, x0, x1, y0, y1, z - 0.12); m.look({ tex: PATTERN.holes, pitch: 0.42, fill: 0.62, col: JALI, rough: 0.6 }, BUCKET.CUT); face(m, x0, x1, y0, y1, z)
  m.look({ col: 0xb3b7b7, rough: 0.6, age: 0.2 }); const n = 6; for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n; face(m, x - 0.05, x + 0.05, y0, y1, z + 0.02) }
  m.look({ col: WHITE, rough: 0.6, age: 0.25 }); for (const [a, b] of [[x0, x0 + 0.22], [x1 - 0.22, x1]]) face(m, a, b, y0, y1, z + 0.03); block(m, x0, x1, y1, y1 + 0.18, -0.5, z + 0.03)
}
/** Pale wall without windows, with shallow upright flutes. */
export function blank(m: Mesher, near: boolean, x0: number, x1: number, y0 = BASE, step = 1.6) {
  paint(m); face(m, x0, x1, y0, WTOP, 0.06); if (!near) return; const n = Math.max(1, Math.round((x1 - x0) / step)); for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n; block(m, x - 0.16, x + 0.16, y0, WTOP, 0.06, 0.3, 'nbt') }
}
/** One column of windows in a blank wall. */
const lone = (m: Mesher, near: boolean, x0: number, x1: number, seed: number) => { const p = 3.8; blank(m, near, x0, (x0 + x1 - p) / 2, BASE, 3); bay(m, near, { x0: (x0 + x1 - p) / 2, n: 1, p, seed }); blank(m, near, (x0 + x1 + p) / 2, x1, BASE, 3) }

/** North-west face, metres from the north corner. */
export const northWest: Piece[] = [
  (m, _c, near) => on(m, N, W, () => {
    fin(m, 0, 2.2, 0.8, 33, PAR); lone(m, near, 2.2, 9, 3); blank(m, near, 9, 12.4); bay(m, near, { x0: 12.4, n: 6, p: 3.8, seed: 5 }); crown(m, near, 2.2, 35.2, 11)
    for (const x of [35.2, 70.3, 105.4, 140.4]) fin(m, x, x + 1.8); for (const x of [46.8, 81.9, 116.9, 151.9]) fin(m, x, x + 1.6)
    panel(m, near, 37, 46.8); panel(m, near, 72.1, 81.9)
  }),
  (m, _c, near) => on(m, N, W, () => { bay(m, near, { x0: 48.4, n: 6, p: 3.65, t: [[0, 1], [3, 4]], seed: 21 }); crown(m, near, 48.4, 70.3, 12) }),
  (m, _c, near) => on(m, N, W, () => { bay(m, near, { x0: 83.5, n: 6, p: 3.65, t: [[0, 2]], seed: 33 }); crown(m, near, 83.5, 105.4, 13); panel(m, near, 107.2, 116.9) }),
  (m, _c, near) => on(m, N, W, L => {
    bay(m, near, { x0: 118.5, n: 6, p: 3.65, seed: 45 }); crown(m, near, 118.5, 140.4, 14); panel(m, near, 142.2, 151.9)
    bay(m, near, { x0: 153.5, n: 2, p: 3.7, seed: 57 }); blank(m, near, 160.9, 163.9); bay(m, near, { x0: 163.9, n: 1, p: 3.7, seed: 61 }); blank(m, near, 167.6, L, BASE, 1.4); crown(m, near, 153.5, L + 0.7, 15)
  }),
]
/** South-west face, metres from the west corner. The outer bay is seen at a flat angle only: 11 columns, +-1. */
export const southWest: Piece[] = [
  (m, _c, near) => on(m, W, S, () => {
    blank(m, near, 0, 9.4, BASE, 3.1); bay(m, near, { x0: 9.4, n: 1, p: 3.6, seed: 63 }); blank(m, near, 13, 16.3); bay(m, near, { x0: 16.3, n: 7, p: 3.63, t: [[0, 0], [2, 3], [5, 6]], seed: 71 }); crown(m, near, -0.7, 41.7, 16)
    fin(m, 41.7, 43.7, 1.5); panel(m, near, 43.7, 54.5, BASE - 0.6, PAR + 0.6, 1.35); fin(m, 54.5, 56.3, 1.5)
  }),
  (m, _c, near) => on(m, W, S, L => { bay(m, near, { x0: 56.3, n: 11, p: 3.69, seed: 83 }); crown(m, near, 56.3, L - 2, 17); fin(m, L - 2, L, 1.5, 40); }),
]

// ---- glass wings
const court = (m: Mesher, near: boolean, x0: number, x1: number, y0: number, y1: number, z: number, seed: number) => {
  m.glass(...PANE.nearBlack, 0.42, seed, { spandrel: 0.45, joints: 1 }); face(m, x0, x1, y0, y1, z, x0 / 1.45 + 50, (y0 - FL(0)) / FH + 4, x1 / 1.45 + 50, (y1 - FL(0)) / FH + 4); if (!near) return
  m.look({ col: 0x59646b, rough: 0.4, metal: 0.4, age: 0.15 }); for (let j = Math.ceil((y0 - FL(0)) / FH + 0.02); FL(j) < y1 - 0.1; j++) face(m, x0, x1, FL(j) - 0.06, FL(j) + 0.06, z + 0.03)
}
/** Terraces two storeys high round the glass corners, [floor, ceiling]. */
export const HIGH: readonly (readonly [number, number])[] = [3, 7, 11, 15].map(j => [FL(j), FL(j + 2)] as const)
const CUT = 11, DEEP = 4.2
/** Glass from the corner outwards with the openings left free: `x0` to `x1` beside the corner, y from y0. */
function beside(m: Mesher, near: boolean, x0: number, x1: number, y0: number, seed: number) { let y = y0; for (const [a, b] of HIGH) { court(m, near, x0, x1, y, a, 0, seed); y = b } court(m, near, x0, x1, y, TOP, 0, seed) }
/** The terraces themselves. `a`: along the left wall away from the corner C, `b`: along the right one, as unit steps in world metres. */
function corner(m: Mesher, near: boolean, C: P, a: P, b: P, seed: number) {
  const p = (s: number, t: number): P => [C[0] + a[0] * s + b[0] * t, C[1] + a[1] * s + b[1] * t], D = DEEP, X = CUT, L = [p(0, 0), p(X, 0), p(X, D), p(D, D), p(D, X), p(0, X)]
  HIGH.forEach(([y0, y1], k) => {
    if (!near) { m.look({ col: 0x1d2125, rough: 0.8, age: 0 }); m.wall([p(X, 0), p(0, 0), p(0, X)], y0, y1); m.look({ col: WHITE, rough: 0.6 }); m.wall([p(X, -0.1), p(-0.1, -0.1), p(-0.1, X)], y0 - 0.4, y0 + 0.25); return }
    m.glass(...PANE.nearBlack, 0.5, seed + k, { spandrel: 0.06, joints: 2 }); const q = [p(X, D), p(D, D), p(D, X)]; for (let i = 0; i < 2; i++) m.quad([q[i][0], y0, q[i][1]], [q[i + 1][0], y0, q[i + 1][1]], [q[i + 1][0], y1, q[i + 1][1]], [q[i][0], y1, q[i][1]], 0, 0, 5, 2)
    m.look({ col: 0x54595d, rough: 0.7, age: 0.3 }); m.wall([p(X, 0), p(X, D)], y0, y1); m.wall([p(D, X), p(0, X)], y0, y1); m.look({ col: SOFFIT, rough: 0.8, age: 0.1 }).cap(L, y1, false); m.look({ tex: TEX.footpath_tile, col: 0x8b867d, rough: 0.8 }).cap(L, y0 + 0.02)
    // white edges round the outside: parapet below, fascia above
    m.look({ col: WHITE, rough: 0.6, age: 0.3 }); const o = 0.28, r = [p(X, -o), p(-o, -o), p(-o, X)], n = [p(0.12, X), p(0.12, 0.12), p(X, 0.12)]
    for (const [u, v, inside] of [[y0 - 0.42, y0 + 0.25, true], [y1 - 0.3, y1 + 0.05, false]] as const) { m.wall(r, u, v); if (inside) m.wall(n, y0, v); const c = [r[0], r[1], r[2], n[0], n[1], n[2]]; m.cap(c, v); m.cap(c, u, false) }
    m.look({ col: WHITE, rough: 0.5, age: 0.2 }); const c = p(0.75, 0.75); m.bar([c[0], y0, c[1]], [c[0], y1, c[1]], 0.42, 0.42, 10); for (const [u, v] of [[y0, y0 + 0.9], [y1 - 1.1, y1]]) m.box(c[0], u, c[1], 1.3, v - u, 1.3, 'bt')
    m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.14, col: 0xc8ccce, rough: 0.4, metal: 0.6 }, BUCKET.CUT); m.wall([p(X, 0), p(0, 0), p(0, X)], y0 + 0.25, y0 + 1.3)
  })
}
/** A slot with a balcony on every storey: 19 of them, a slightly bowed grey front each. */
export function stack(m: Mesher, near: boolean, x0: number, x1: number, y0: number, d: number, seed: number, col = 0x6e6d6a, ac = false) {
  const y = (i: number) => row(i) - 2.05; m.glass(...PANE.nearBlack, 0.4, seed, { spandrel: 0.3, joints: 2 }); face(m, x0, x1, y0, CORN, near ? -d : 0, 0, (y0 - y(ROWS - 1)) / FH + 4, Math.round((x1 - x0) / 1.5), (CORN - y(ROWS - 1)) / FH + 4)
  if (near) { m.look({ col: 0x565d64, rough: 0.7 }).quad([x0 + 0.015, y0, 0], [x0 + 0.015, y0, -d], [x0 + 0.015, CORN, -d], [x0 + 0.015, CORN, 0]).quad([x1 - 0.015, y0, -d], [x1 - 0.015, y0, 0], [x1 - 0.015, CORN, 0], [x1 - 0.015, CORN, -d]); block(m, x0, x1, CORN - 0.3, CORN + 0.1, -d, 0.1, 'new') }
  for (let i = 0; i < ROWS; i++) {
    const a = y(i) - 0.32, b = y(i) + 1.05; if (a < y0) continue; m.look({ col, rough: 0.65, age: 0.4 }); if (!near) { face(m, x0, x1, a, b, 0.12); continue }
    const w = x1 - x0, Z = [0.02, 0.34, 0.45, 0.34, 0.02], X = [0, 0.18, 0.5, 0.82, 1].map(t => x0 + w * t); for (let k = 0; k < 4; k++) { m.quad([X[k], a, Z[k]], [X[k + 1], a, Z[k + 1]], [X[k + 1], b, Z[k + 1]], [X[k], b, Z[k]]); m.quad([X[k], b, Z[k]], [X[k + 1], b, Z[k + 1]], [X[k + 1], b, Z[k + 1] - 0.14], [X[k], b, Z[k] - 0.14]); m.quad([X[k], a, Z[k] - 0.4], [X[k + 1], a, Z[k + 1] - 0.4], [X[k + 1], a, Z[k + 1]], [X[k], a, Z[k]]) }
    m.look({ col: 0x6f7578, rough: 0.8 }).quad([x0, a, -d], [x1, a, -d], [x1, a, -0.38], [x0, a, -0.38]); m.look({ col: 0x9a9890, rough: 0.8 }).quad([x0, y(i), 0], [x1, y(i), 0], [x1, y(i), -d], [x0, y(i), -d])
    if (ac && i > 3 && i < 7) { m.look({ col: 0xe4e6e3, rough: 0.5 }); for (let k = 0; k < 3; k++) if ((i + k) % 3) block(m, x0 + 1.2 + k * 3, x0 + 2.2 + k * 3, b - 0.2, b + 0.75, -0.5, -0.1, 'nb') }
  }
}
/** Pale end bays with white full-height ribs. */
const ribs = (m: Mesher, xs: readonly number[], y0: number) => { m.look({ col: WHITE, rough: 0.6, age: 0.3 }); for (const x of xs) block(m, x - 0.17, x + 0.17, y0, CORN, 0.3, 0.75, 'nb') }
const un = (a: P, b: P): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
/** North-east end, metres from the east corner. */
export const northEast: Piece[] = [
  (m, _c, near) => { on(m, E, N, L => {
    beside(m, near, 0, CUT, 51, 91); court(m, near, CUT, 21, 51, TOP, 0, 92); fin(m, 21, 24.5, 1.1, 42); stack(m, near, 24.5, 35, 51, 2.1, 95, 0x6e6d6a, true); fin(m, 35, 37.5, 1.1, 42)
    bay(m, near, { x0: 37.5, n: 5, p: 3.1, seed: 97, y0: 42, hw: 0.5 }); ribs(m, near ? [1, 2, 3, 4].map(k => 37.5 + k * 3.1) : [], 42); crown(m, near, 24.5, 53, 18); fin(m, 53, L, 0.8, 33, PAR)
  }); corner(m, near, E, un(E, I), un(E, N), 101) },
]
/** South-east end, metres from the east side of the wing: the same set, mirrored. */
export const southEast: Piece[] = [
  (m, _c, near) => { on(m, S, Q, L => {
    fin(m, 0, 4, 0.8, 40, PAR); bay(m, near, { x0: 4, n: 4, p: 3.35, seed: 107, y0: 46, hw: 0.55 }); ribs(m, near ? [1, 2, 3].map(k => 4 + k * 3.35) : [], 46); fin(m, 17.4, 19.9, 1.1, 42); stack(m, near, 19.9, 30, 50.6, 2.1, 109); fin(m, 30, 33, 1.1, 42); crown(m, near, 4, 30, 19)
    court(m, near, 33, L - CUT, 46, TOP, 0, 111); beside(m, near, L - CUT, L, 46, 112)
  }); corner(m, near, Q, un(Q, S), un(Q, I), 113) },
]
/** The three court walls. */
export const courts: Piece[] = [
  (m, _c, near) => { on(m, Q, I, L => { beside(m, near, 0, CUT, 41, 121); court(m, near, CUT, L, 41, TOP, 0, 122) }) },
  (m, _c, near) => { on(m, I, E, L => {
    court(m, near, 0, 31, 50, TOP, 0, 125); court(m, near, 41.5, L - CUT, 50, TOP, 0, 126); beside(m, near, L - CUT, L, 50, 127)
    // the notch: glass at the left, a stack of white curved balconies at the right
    if (near) { court(m, near, 31, 36, 50, TOP, -2.5, 128); m.look({ col: 0x4b5157, rough: 0.7 }).quad([31, 50, 0], [31, 50, -2.5], [31, TOP, -2.5], [31, TOP, 0]) } stack(m, near, near ? 36 : 31, 41.5, 50, 2.5, 129, 0xdfe2df)
    if (near) { m.glass(...PANE.nearBlack, 0.2, 131, { spandrel: 0, joints: 1 }); for (const [x, j] of [[9, 4], [22, 9], [27, 13], [48, 6], [57, 11], [66, 3], [71, 15], [80, 8], [88, 12], [96, 5]]) m.quad([x, FL(j) + 0.5, 0.42], [x + 1.45, FL(j) + 0.5, 0.42], [x + 1.45, FL(j) + 1.7, 0.03], [x, FL(j) + 1.7, 0.03], 0, 0.2, 1, 0.6) }
  }) },
]
/** What lies under the ledge on the two outer sides: sloping ledge, pale wall, a dark slot, pale wall to the ground. Metres from N or W. */
export const foot: Piece[] = [
  (m, ctx, near) => { for (const [A, B] of [[N, W], [W, S]] as const) on(m, A, B, L => {
    const g = Math.min(...[0, 0.25, 0.5, 0.75, 1].map(t => { const q = along(A, B, L * t, 1.2); return ctx.ground.base(q[0], q[1]) })) - 0.6, e = near ? 0.9 : 0.9, x0 = A === N ? 2.2 : -0.9, x1 = A === N ? L + 0.9 : L
    paint(m, 0xb9bab6); m.quad([x0, 49.8, e], [x1, 49.8, e], [x1, 50.7, 0.3], [x0, 50.7, 0.3]); face(m, x0, x1, A === N ? 43.2 : 46.6, 49.8, e); m.look({ col: 0x2a2d31, rough: 0.9 }); face(m, x0, x1, A === N ? 42.6 : 46, A === N ? 43.2 : 46.6, e - 0.25)
    if (near) { paint(m, 0xb9bab6); m.quad([x0, A === N ? 43.2 : 46.6, e - 0.25], [x1, A === N ? 43.2 : 46.6, e - 0.25], [x1, A === N ? 43.2 : 46.6, e], [x0, A === N ? 43.2 : 46.6, e]) } m.look({ tex: TEX.plaster_clean, col: 0xb1b4b3, rough: 0.85, age: 0.55 }); face(m, x0, x1, g, A === N ? 42.6 : 46, e)
  }) },
]
/** What stands under the ends and the court behind the podium: perforated screens and a glazed entrance hall at the north-east, hall and dark wall at the south-east, plain dark wall in the court. guess: the hall's glass and what is behind the podium. */
export const under: Piece[] = [
  (m, ctx, near) => { for (const [A, B, y1, halls] of [[E, N, 51, [[21, 53]]], [S, Q, 50.6, [[4, 33]]], [Q, I, 41, []], [I, E, 50, []]] as const) on(m, A, B, L => {
    const g = Math.min(...[0, 0.25, 0.5, 0.75, 1].map(t => { const q = along(A, B, L * t, 1); return ctx.ground.base(q[0], q[1]) })) - 0.6; m.look({ tex: TEX.granite_clad, col: 0x3c4046, rough: 0.6, age: 0.3 }); face(m, 0, L, g, y1, -0.08)
    for (const [a, b] of halls) { m.glass(...PANE.nearBlack, 0.8, 141, { spandrel: 0.05, joints: 2 }); face(m, a, b, g, A === E ? 42 : 46, 0, 0, 0, Math.round((b - a) / 2.2), 2) }
    if (A === E) { for (const [a, b] of [[0.6, 10.3], [10.9, 20.6]] as const) jali(m, near, a, b, 41, 50.9, 0.12)
      m.look({ tex: TEX.acp_panel, col: 0x7d8387, rough: 0.45, metal: 0.4, age: 0.3 }); block(m, 22, L - 2, 41.2, 41.9, 0, 9, near ? 'n' : 'n') }
  }) },
]
