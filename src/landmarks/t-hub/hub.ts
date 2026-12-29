import { BUCKET, type Mesher, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { words } from '../../build/letters'
import { deck, foot, holed, HUB, type P, pane, type Piece, rnd, turned, wall, within } from './frame'
/**
 * T-Hub 2.0: two boxes in a skin of expanded aluminium sheet, one over the other with a dark open floor between, standing far out over a small glass base.
 * Frame `hub`: x to the north-east (-50 to 47), z to the south-east (-26 to 24): 97 x 50 m by two solved aerial cameras (pictures 25 and 26, corners within 0.4 m of each other) and the raster of 2023. Side 0 = SE wall, 1 = NE, 2 = NW, 3 = SW (towards Knowledge City Road). Heights measured, dossier section 2.
 */
export interface Box { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number; rows: number; floors: number }
export const UP: Box = { x0: -50, x1: 47, z0: -26, z1: 24, y0: 47, y1: 64.5, rows: 9, floors: 4 }, LOW: Box = { x0: -48.5, x1: 45.4, z0: -25.7, z1: 24, y0: 33, y1: 42.5, rows: 5, floors: 2 }
/** Foot of the glass base; its walls lean out by LEAN to the soffit. SW and NE faces from photos, the other two are a guess. */
export const BASE = { x0: -29, x1: 25, z0: -12, z1: 20 }, LEAN = 2.6
/** Open court from the roof through both boxes and the soffit (aerials 01, 25, 26, +-2 m). */
export const COURT = [26, 37.5, -10.5, 6] as const
/** Upright mesh screen round the roof plant, 8 m high (aerials 25 and 26, +-1 m). */
export const TOP = { x0: -42, x1: 41, z0: -21.7, z1: 19.4, y0: 64.6, y1: 72.7 }
/** The last 4 m at the W corner carry the skin only: sky shows through. */
const OPEN = 4, PW = 1.43
const PANEL = { tex: TEX.acp_panel, col: 0xa6a5a0, rough: 0.55, metal: 0.55, bump: 0.35, age: 0.25 }, MESH = { tex: PATTERN.chain, col: 0x8f8d88, pitch: 0.11, fill: 0.56, rough: 0.5, metal: 0.6 }, STEEL = { col: 0x55585c, rough: 0.55, metal: 0.6, age: 0.3 }, RAIL = { col: 0xb9b6ae, rough: 0.45, metal: 0.7, age: 0.2 }, SOFFIT = { tex: TEX.acp_panel, col: 0xd9d8d4, rough: 0.6, bump: 0.3, age: 0.15, glow: 0.1 }
/** Coloured lines at the joints of the panel rows, seen lit in night pictures of the lighting firm (dossier 9). Pale by day. [from, to, row from the bottom, colour] along the wall, by side; the groups are read off, single lengths are a guess. */
const C = 0x9fdce6, B = 0x9db6f2, V = 0xd6a6ea
type Line = readonly [number, number, number, number]
const slant = (x: number, w: number, r0: number, r1: number, step: number, c: number, cut = 0): Line[] => Array.from({ length: Math.abs(r1 - r0) + 1 }, (_, i): Line => { const r = r0 + Math.sign(r1 - r0) * i, a = x + step * i; return [a, a + w * (1 - cut * rnd(x + i * 3.7)), r, c] })
const LEDS_UP: readonly (readonly Line[])[] = [
  [...slant(4, 7, 8, 3, 1.4, V), ...slant(72, 9, 8, 2, 1.4, C)],
  [...slant(37, 11, 8, 3, -1.4, B, 0.3), ...slant(3, 5, 7, 1, 0.9, V)],
  [...slant(0.4, 5.5, 8, 7, 0, B), ...slant(6.5, 25, 8, 6, 1.4, V, 0.3), ...slant(27, 10, 5, 1, 2.3, V), ...slant(9, 10, 4, 1, 1.6, B), ...slant(52, 17, 8, 6, -2.2, B, 0.3), ...slant(46, 7, 5, 1, -1.5, B), ...slant(76, 19, 8, 6, -2, V, 0.4), ...slant(70, 10, 5, 2, -1, V, 0.5)],
  [...slant(1, 4, 8, 1, 0.15, V, 0.5), ...slant(8, 12, 6, 5, 0, C), ...slant(20, 7, 6, 5, 0, V), ...slant(1.5, 14, 4, 3, 0.4, C), ...slant(31, 5, 8, 1, -0.7, B)],
]
const LEDS_LOW: readonly (readonly Line[])[] = [
  [...slant(10, 8, 4, 1, 1.4, B), ...slant(60, 7, 4, 1, -1.4, C)],
  [...slant(4, 8, 4, 1, -1, B), ...slant(20, 8, 4, 2, 2, V), ...slant(34, 8, 4, 1, 1.6, V)],
  [...slant(12, 7, 4, 1, 1.4, B), ...slant(33, 13, 4, 1, 0.8, B, 0.4), ...slant(62, 8, 4, 1, -1.6, V), ...slant(80, 6, 4, 1, 1.5, B)],
  [...slant(1, 3, 4, 1, 0, V), ...slant(8, 6, 4, 2, 0.4, B), ...slant(21, 2.2, 4, 3, 0, B), [7, 13, 0, V], [13, 45, 0, C], [30, 34.5, 1, B], [41, 45, 1, B]],
]
/** One wall of skin in the wall's own frame. Every third panel is open mesh; one row down the pattern moves one panel to the right (counted, dossier 3). */
function skin(m: Mesher, near: boolean, L: number, b: Box, left: number, right: number, leds: readonly Line[]) {
  const n = Math.round(L / PW), w = L / n, H = (b.y1 - b.y0) / b.rows, ol = Math.round(left / w), or = n - Math.round(right / w)
  if (!near) { // far: one sheet and the diagonals as slanted strips
    m.look(PANEL); pane(m, left, L - right, b.y0, b.y1); m.look({ ...PANEL, col: 0x5f5e5c, metal: 0.4 })
    for (let k = -Math.floor(b.rows / 3); k * 3 < n; k++) { const r0 = Math.max(0, ol - k * 3), r1 = Math.min(b.rows, or - k * 3); if (r1 <= r0) continue; const a = (k * 3 + r0) * w, c = (k * 3 + r1) * w, y1 = b.y1 - r0 * H, y0 = b.y1 - r1 * H; m.quad([c - w, y0, 0.05], [c, y0, 0.05], [a + w, y1, 0.05], [a, y1, 0.05]) }
    if (left || right) { m.look({ ...MESH, pitch: 0.4 }, BUCKET.CUT); if (left) pane(m, 0, left, b.y0, b.y1); if (right) pane(m, L - right, L, b.y0, b.y1) }
    return
  }
  const J = 0.03, dark = (i: number, r: number) => ((i - r) % 3 + 3) % 3 === 0
  m.look(PANEL); for (let r = 0; r < b.rows; r++) { const y1 = b.y1 - r * H - J, y0 = b.y1 - (r + 1) * H + J; for (let i = ol; i < or; i++) { if (dark(i, r)) continue; const j = i + 1 < or && !dark(i + 1, r) ? i + 2 : i + 1; pane(m, i * w + J, j * w - J, y0, y1, 0, i * w, y0, j * w, y1); i = j - 1 } }
  m.look(MESH, BUCKET.CUT); for (let r = 0; r < b.rows; r++) { const y1 = b.y1 - r * H - J, y0 = b.y1 - (r + 1) * H + J; for (let i = ol; i < or; i++) if (dark(i, r)) pane(m, i * w + J, (i + 1) * w - J, y0, y1, -0.02) }
  if (left) pane(m, 0, ol * w, b.y0, b.y1, -0.02); if (right) pane(m, or * w, L, b.y0, b.y1, -0.02)
  m.look(RAIL); for (let r = 0; r <= b.rows; r++) m.box(L / 2, b.y0 + r * H - 0.035, 0, L, 0.07, 0.07, r ? 'nbew' : 'new')
  // steel frame behind the open corner
  m.look(STEEL); for (const [a, c] of [[0, left], [L - right, L]]) if (c > a) { for (const x of [a + 0.15, (a + c) / 2, c - 0.15]) m.box(x, b.y0, -0.35, 0.16, b.y1 - b.y0, 0.16, 'tb'); for (let r = 0; r <= b.rows; r += 1.5) m.box((a + c) / 2, b.y0 + r * H - 0.08, -0.35, c - a, 0.14, 0.12, 'ew') }
  for (const [i, [a, c, r, col]] of leds.entries()) { m.look({ col, glow: 1, rough: 0.4, age: 0 }); const y = b.y0 + (r || 0.12) * H; pane(m, Math.max(0, a), Math.min(L, c), y - 0.055, y + 0.055, 0.06 + (i % 7) * 0.002) }
}
/** Outline of the rooms behind the skin: 0.9 m back, without the open corner at W. */
const rooms = (b: Box, d = 0.9): P[] => [[b.x0 + OPEN, b.z0 + d], [b.x1 - d, b.z0 + d], [b.x1 - d, b.z1 - d], [b.x0 + d, b.z1 - d], [b.x0 + d, b.z0 + OPEN], [b.x0 + OPEN, b.z0 + OPEN]]
const box = (b: Box, leds: readonly (readonly Line[])[], part?: number): Piece => (m, _c, near) => within(m, HUB, () => {
  for (let s = 0; s < 4; s++) if (part === undefined || part === s) wall(m, b.x0, b.x1, b.z0, b.z1, s, L => skin(m, near, L, b, s === 3 ? OPEN : 0, s === 2 ? OPEN : 0, leds[s]))
  if (near && part !== undefined && part !== 0) return
  if (near) { m.glass(0x2c3a40, 0.35, 0.55, b.rows, { rooms: ROOMS.office, spandrel: 0.22, joints: 2 }); m.wall(turned(rooms(b)), b.y0, b.y1, true, 1 / 1.43, b.floors / (b.y1 - b.y0)) }
})
/** Undersides, terrace in the gap, court, roof terrace. */
const levels: Piece = (m, _c, near) => within(m, HUB, () => {
  const [a, c, d, e] = COURT
  // soffit of the lower box, from the base outwards; in it the court
  m.look(SOFFIT); holed(m, LOW.x0, LOW.x1, LOW.z0, LOW.z1, COURT, LOW.y0, false)
  // terrace on the lower box: pale floor; the inner glass far back
  m.look({ tex: TEX.footpath_tile, col: 0xb7b3ab, rough: 0.8, age: 0.2 }); deck(m, LOW.x0, LOW.x1, LOW.z0, LOW.z1, LOW.y1)
  m.glass(0x1d2a2c, 0.5, 0.6, 7, { rooms: ROOMS.lobby, spandrel: 0.05, joints: 2 }); m.wall(turned([[-41, -14], [39, -14], [39, 15.5], [-41, 15.5]]), LOW.y1, UP.y0, true, 1 / 1.6, 1 / 4.5)
  // underside of the upper box
  m.look({ col: 0x6f7072, rough: 0.7, metal: 0.2, age: 0.3 })
  if (!near) deck(m, UP.x0, UP.x1, UP.z0, UP.z1, UP.y0, false)
  else { // folded triangles, 3 m cells, as deep as one sees from the street
    const nx = 32, nz = 16, X = (i: number) => UP.x0 + (UP.x1 - UP.x0) * i / nx, Z = (j: number) => UP.z0 + (UP.z1 - UP.z0) * j / nz, Y = (i: number, j: number) => UP.y0 + (i % nx && j % nz ? 0.1 + 0.55 * ((i + 2 * j) % 3) / 2 : 0)
    deck(m, UP.x0 + 9.3, UP.x1 - 9.3, UP.z0 + 9.7, UP.z1 - 9.7, UP.y0 + 0.4, false)
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (i > 2 && i < nx - 3 && j > 2 && j < nz - 3) continue; const p = [[X(i), Y(i, j), Z(j)], [X(i + 1), Y(i + 1, j), Z(j)], [X(i + 1), Y(i + 1, j + 1), Z(j + 1)], [X(i), Y(i, j + 1), Z(j + 1)]] as const, f = (q: readonly (readonly [number, number, number])[]) => { const [u, v, w] = q, n = [(v[1] - u[1]) * (w[2] - u[2]) - (v[2] - u[2]) * (w[1] - u[1]), (v[2] - u[2]) * (w[0] - u[0]) - (v[0] - u[0]) * (w[2] - u[2]), (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0])]; m.tri(m.v(...u, n[0], n[1], n[2], u[0], u[2]), m.v(...v, n[0], n[1], n[2], v[0], v[2]), m.v(...w, n[0], n[1], n[2], w[0], w[2])) }; if ((i + j) % 2) { f([p[0], p[1], p[2]]); f([p[0], p[2], p[3]]) } else { f([p[0], p[1], p[3]]); f([p[1], p[2], p[3]]) } }
  }
  // court: dark green glass all the way down
  m.glass(0x1d3a36, 0.6, 0.5, 11, { rooms: ROOMS.office, spandrel: 0.15, joints: 2 })
  for (const [y0, y1, f] of [[LOW.y0, LOW.y1, 2], [UP.y0, 66, 4]]) m.wall(turned([[a, d], [c, d], [c, e], [a, e]]).reverse(), y0, y1, true, 1 / 1.5, f / (y1 - y0))
  // roof terrace behind the crown, plant deck between the screens
  m.look({ tex: TEX.footpath_tile, col: 0xe9e8e4, rough: 0.8, age: 0.15 }); holed(m, UP.x0, UP.x1, UP.z0, UP.z1, [TOP.x0, TOP.x1, TOP.z0, TOP.z1], 64.2)
})
/** The glass base: walls leaning out, dark green, reflecting. */
const base: Piece = (m, ctx, near) => within(m, HUB, () => {
  const g = Math.min(...[[BASE.x0, BASE.z0], [BASE.x1, BASE.z0], [BASE.x1, BASE.z1], [BASE.x0, BASE.z1]].map(q => foot(ctx, HUB, q[0], q[1]))) - 0.3, h = LOW.y0 - g, o = (v: number, s: number, k: number) => v + s * LEAN * k
  const P = (x: number, z: number, k: number) => [o(x ? BASE.x1 : BASE.x0, x ? (0.9 / LEAN) : -1, k), g + h * k, o(z ? BASE.z1 : BASE.z0, z ? 1 : -1, k)] as const
  const W = [[P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1), 54], [P(1, 1, 0), P(1, 0, 0), P(1, 0, 1), P(1, 1, 1), 32], [P(1, 0, 0), P(0, 0, 0), P(0, 0, 1), P(1, 0, 1), 54], [P(0, 0, 0), P(0, 1, 0), P(0, 1, 1), P(0, 0, 1), 32]] as const
  m.glass(0x16302f, 0.78, 0.5, 3, { rooms: ROOMS.lobby, spandrel: 0.12, joints: 1 }); for (const [a, b, c, d, L] of W) { const n = Math.round(L / 1.8), ln = Math.hypot(b[0] - a[0], b[2] - a[2]), u = (p: readonly number[]) => ((p[0] - a[0]) * (b[0] - a[0]) + (p[2] - a[2]) * (b[2] - a[2])) / ln * n / L + 1, e1 = [b[0] - a[0], 0, b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], N = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], q = [[a, 0], [b, 0], [c, 3], [d, 3]].map(([p, v]) => { const r = p as readonly number[]; return m.v(r[0], r[1], r[2], N[0], N[1], N[2], u(r), v as number) }); m.tri(q[0], q[1], q[2]).tri(q[0], q[2], q[3]) } // u in panes of 1.8 m, so that the uprights stay straight on the leaning wall
  if (!near) return
  m.look({ col: 0x24292b, rough: 0.4, metal: 0.6, age: 0.1 }) // upright caps every fourth pane, corner posts, a dark band at the foot
  for (const [a, b, c, d, L] of W) { const n = Math.round(L / 7.2), at = (t: number, p: readonly number[], q: readonly number[]) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t] as [number, number, number]; for (let i = 0; i < n; i++) m.bar(at(i / n, a, b), at(i / n, d, c), i ? 0.05 : 0.12, i ? 0.05 : 0.12, 4) }
})
/** White-grey open steel edge above the skin (dossier 3); on the SW wall it starts 13 m from the W corner. */
const crown: Piece = (m, _c, near) => within(m, HUB, () => { for (let s = 0; s < 4; s++) wall(m, UP.x0, UP.x1, UP.z0, UP.z1, s, L => {
  const a = s === 3 ? 13 : 0, col = 0xc9ccce; m.look({ tex: PATTERN.mesh, col, pitch: 1.43, fill: 0.09, metal: 0.5, rough: 0.5 }, BUCKET.CUT); pane(m, a, L, UP.y1 + 0.06, 66.2, -0.04)
  if (near) { pane(m, a, L, UP.y1, 66.2, -1.1, 0.5); m.look({ col, metal: 0.5, rough: 0.5, age: 0.2 }); for (const z of [-0.04, -1.1]) m.box((a + L) / 2, 66.12, z, L - a, 0.1, 0.1, 'ew'); for (let i = 0; i <= (L - a) / 5.7; i++) m.box(a + i * 5.7, 66.13, -0.57, 0.07, 0.07, 1.1, 'nsb') }
  m.look({ col: 0xd2d0ca, rough: 0.7, age: 0.2 }); m.box(L / 2, UP.y1 - 0.25, -0.54, L, 0.3, 1, 'ewb')
}) })
/**
 * Roof plant inside the upright mesh screen (aerials 25 and 26): solar panels on frames along its top, 16 on the NW side and 4 at the E end of the SE side (counted); two pale green chillers on a frame, tops at y 75;
 * grey housings, flat grey roofs, white cabin; steel cages before the court and at the SW end, there a sunk slot with struts. guess: sizes of the small parts, +-1 m, and the ducts.
 */
const roof: Piece = (m, _c, near) => within(m, HUB, () => {
  const T = TOP, [a, c, d, e] = COURT, y = 65.4
  if (near) { m.look({ tex: PATTERN.chain, col: 0xa9abab, pitch: 0.17, fill: 0.74, rough: 0.5, metal: 0.5 }, BUCKET.CUT); for (let s = 0; s < 4; s++) wall(m, T.x0, T.x1, T.z0, T.z1, s, L => pane(m, 0, L, T.y0, T.y1)) }
  else { m.look({ tex: TEX.corrugated, col: 0x8f9192, rough: 0.6, metal: 0.4, age: 0.2 }); for (let s = 0; s < 4; s++) wall(m, T.x0, T.x1, T.z0, T.z1, s, L => { pane(m, 0, L, T.y0, T.y1); m.quad([L, T.y0, -0.05], [0, T.y0, -0.05], [0, T.y1, -0.05], [L, T.y1, -0.05]) }) }
  m.look({ tex: TEX.concrete, col: 0xa9a7a1, age: 0.6 }); holed(m, T.x0, T.x1, T.z0, T.z1, COURT, y)
  m.look({ tex: TEX.plaster_clean, col: 0xe2e0da, age: 0.35 }) // white walk round the court, broad on its SW side
  for (const [x, z, w, q] of [[(a + c) / 2, d - 0.6, c - a + 2.4, 1.2], [(a + c) / 2, e + 0.6, c - a + 2.4, 1.2], [a - 1.6, (d + e) / 2, 3.2, e - d + 4], [c + 0.6, (d + e) / 2, 1.2, e - d]]) m.box(x, y, z, w, 1.1, q, 'b')
  m.look({ col: 0x9db0a2, rough: 0.55, metal: 0.3, age: 0.35 }); for (const x of [-0.5, -7.6]) m.box(x, 70.6, 8.3, 6, 4.4, 5.8)
  m.look({ tex: TEX.concrete, col: 0x9a9993, rough: 0.8, age: 0.5 }); for (const [x, z, w, q, h] of [[16, 14.5, 6.4, 6, 5], [-13, 16.4, 11.5, 4, 4.2], [14, -4, 7, 5, 2.6], [-15, -8, 14, 3, 2.8]]) m.box(x, y, z, w, h, q, 'b')
  const solar = (x: number, w: number, z: number, s: number) => { const p = (i: number, k: number, h: number) => [x + i * w / 2, h, z + s * k] as [number, number, number], A = p(-s, 0, 72.8), B = p(s, 0, 72.8), C = p(s, 3.4, 73.5), D = p(-s, 3.4, 73.5); m.quad(B, A, D, C); if (near) m.quad(A, B, C, D) }
  m.look({ col: 0x2a313b, rough: 0.25, metal: 0.4, age: 0.3 }); if (near) { for (let i = 0; i < 16; i++) solar(T.x0 + 2.8 + i * 5.16, 4.1, T.z0 + 0.3, 1); for (let i = 0; i < 4; i++) solar(T.x1 - 2.8 - i * 5.16, 4.1, T.z1 - 0.3, -1) } else { solar(-0.5, 80, T.z0 + 0.3, 1); solar(31, 19, T.z1 - 0.3, -1) }
})
/** Small parts of the roof plant, seen from inside the circle only: joints of the panels, fans, posts and cages, slot, flat roofs, ducts. */
const plant: Piece = m => within(m, HUB, () => {
  const T = TOP, [a, , d, e] = COURT, y = 65.4
  m.look({ col: 0xc9cdd0, rough: 0.5, metal: 0.4 }); for (let i = 0; i < 20; i++) { const n = i < 16, x = n ? T.x0 + 2.8 + i * 5.16 : T.x1 - 2.8 - (i - 16) * 5.16, z = n ? T.z0 + 0.3 : T.z1 - 0.3, s = n ? 1 : -1; for (const k of [-0.68, 0.68]) m.bar([x + k, 72.84, z], [x + k, 73.54, z + s * 3.4], 0.03, 0.03, 3); m.bar([x - 2, 73.2, z + s * 1.7], [x + 2, 73.2, z + s * 1.7], 0.03, 0.03, 3) } // light joints of the panels
  m.look({ col: 0x2d3032, rough: 0.7 }); for (const x of [-0.5, -7.6]) for (const u of [-1.9, 0, 1.9]) for (const v of [-1.3, 1.3]) m.lathe(x + u, 75, 8.3 + v, [[0.85, 0], [0.85, 0.3], [0.68, 0.32], [0, 0.12]], 8)
  m.look(STEEL); for (const x of [-10.4, -4.7, -3.4, 2.3]) for (const z of [5.7, 10.9]) m.box(x, y, z, 0.2, 5.2, 0.2, 'tb')
  // posts of the screen with struts to the inside, cages of steel at both ends
  for (let i = 0; i <= 18; i++) { const x = T.x0 + 0.3 + i * (T.x1 - T.x0 - 0.6) / 18; for (const s of [-1, 1]) { const z = s < 0 ? T.z0 + 0.2 : T.z1 - 0.2; m.bar([x, y, z], [x, T.y1, z], 0.07, 0.07, 4); m.bar([x, 70.8, z], [x, 70.8, z - s * 2.4], 0.05, 0.05, 3); m.bar([x, y, z - s * 2.4], [x, 72.4, z - s * 2.4], 0.05, 0.05, 3) } }
  for (let i = 1; i < 8; i++) { const z = T.z0 + i * (T.z1 - T.z0) / 8; for (const x of [T.x0 + 0.2, T.x1 - 0.2]) m.bar([x, y, z], [x, T.y1, z], 0.07, 0.07, 4) }
  for (const x of [21.6, 24.6, -23.5, -26.5]) { for (const h of [70.2, 72.2]) m.bar([x, h, T.z0], [x, h, T.z1], 0.09, 0.09, 4); for (let i = 1; i < 8; i++) { const z = T.z0 + i * (T.z1 - T.z0) / 8; if (x > 0 && z > d && z < e && x > a) continue; m.bar([x, y, z], [x, 72.2, z], 0.06, 0.06, 4) } }
  for (let i = 1; i < 8; i++) { const z = T.z0 + i * (T.z1 - T.z0) / 8; for (const x of [21.6, -26.5]) m.bar([x, 72.2, z], [x + 3, 72.2, z], 0.06, 0.06, 4) }
  // the slot at the SW end: dark floor, pale edges, three struts
  m.look({ col: 0x1e2123, rough: 0.9 }); deck(m, -37, -29, -1, 15, y + 0.02); m.look({ tex: TEX.plaster_clean, col: 0xd9d7d1, age: 0.4 }); for (const [x, z, w, q] of [[-37.3, 7, 0.6, 17], [-28.7, 7, 0.6, 17], [-33, -1.3, 8, 0.6], [-33, 15.3, 8, 0.6]]) m.box(x, y, z, w, 1.3, q, 'b'); for (const z of [3, 7, 11]) m.box(-33, y + 0.9, z, 8, 0.35, 0.5, 'ew')
  m.look({ tex: TEX.galvanised, col: 0x9ea2a3, rough: 0.6, metal: 0.4, age: 0.4 }); for (const x of [-12.5, -18.4]) { m.box(x, 68.9, 5.2, 5.3, 0.18, 4.6); for (const u of [-2.4, 2.4]) for (const v of [-2, 2]) m.box(x + u, y, 5.2 + v, 0.12, 3.5, 0.12, 'tb') }
  m.look({ col: 0xe9e8e3, rough: 0.6, age: 0.3 }); m.box(-12.6, y, 11, 2.8, 3, 2.6, 'b'); m.box(-17.2, y, 11.6, 1.6, 2, 1.6, 'b')
  m.look({ tex: TEX.galvanised, col: 0xb9bab6, rough: 0.6, metal: 0.4, age: 0.5 }); for (const [x, z, w, h, q] of [[-6, -13.6, 30, 1.2, 1.4], [8, -9, 1.4, 1.2, 9], [-14, 1.2, 14, 0.9, 1], [4, 0.6, 9, 1.6, 3], [-3, -9, 5, 2.2, 3.4], [16, 7, 4, 2, 3]]) m.box(x, y + 0.5, z, w, h, q)
  m.look({ col: 0x3f86b0, rough: 0.5, age: 0.4 }); for (const z of [4.6, 5.2]) m.bar([-10, y + 1.2, z], [10, y + 1.2, z], 0.16, 0.16, 6)
})
const RED = 0xd23a2c, disc = (m: Mesher, x: number, y: number, z: number, r: number, n: number) => { const c = m.v(x, y, z, 0, 0, 1, 0, 0); let p = 0; for (let i = 0; i <= n; i++) { const t = i / n * 2 * Math.PI, q = m.v(x + Math.cos(t) * r, y + Math.sin(t) * r, z, 0, 0, 1, Math.cos(t) * r, Math.sin(t) * r); if (i) m.tri(c, p, q); p = q } }
const ring = (m: Mesher, x: number, y: number, z: number, r0: number, r1: number, n: number, from = 0, to = 1) => { let p = 0, q = 0; for (let i = 0; i <= n; i++) { const t = (from + (to - from) * i / n) * 2 * Math.PI, C = Math.cos(t), S = Math.sin(t), a = m.v(x + C * r0, y + S * r0, z, 0, 0, 1, 0, 0), b = m.v(x + C * r1, y + S * r1, z, 0, 0, 1, 0, 0); if (i) m.tri(p, q, b).tri(p, b, a); p = a; q = b } }
/** Drum of a sign, 0.35 m deep. */
const drum = (m: Mesher, x: number, y: number, r: number, n: number) => m.push().move(x, y, 0.05).tilt(90).lathe(0, 0, 0, [[r, 0], [r, 0.35]], n).pop()
/** The name in plain letters in a red ring, "t-" standing out of it on the left; and the plain cream disc that stands for the state emblem. */
const signs: Piece = (m, _c, near) => within(m, HUB, () => {
  const n = near ? 36 : 12, name = (x: number, y: number) => {
    m.look({ col: 0xefeeea, rough: 0.5, glow: near ? 0.35 : 0.5, age: 0.1 }); disc(m, x, y, 0.4, 2.5, n); if (near) drum(m, x, y, 2.62, n)
    m.look({ col: RED, rough: 0.4, glow: 1, age: 0 }); ring(m, x, y, 0.43, 2.3, 2.7, n)
    if (near) { words(m, 'hub', x + 0.05, y - 0.85, 0.42, 1.75, { w: 0.2, d: 0.08, mid: true }); m.look({ col: 0xf4f2ee, glow: 1, rough: 0.4, age: 0 }); words(m, 't-', x - 4.1, y - 0.85, 0.3, 1.75, { w: 0.2, d: 0.1 }) }
  }, emblem = (x: number, y: number) => { m.look({ col: 0xf1ecdc, rough: 0.5, glow: 0.95, age: 0.1 }); disc(m, x, y, 0.4, 2.6, n); if (near) drum(m, x, y, 2.75, n); m.look({ col: 0x2f7a4d, rough: 0.5, glow: 0.5, age: 0.1 }); ring(m, x, y, 0.42, 2.45, 2.75, n); if (near) ring(m, x, y, 0.42, 1.55, 1.62, n) }
  wall(m, UP.x0, UP.x1, UP.z0, UP.z1, 2, L => { name(L - 3.6, 58); emblem(3.6, 58) }); wall(m, UP.x0, UP.x1, UP.z0, UP.z1, 1, L => name(L - 3.6, 58.3)); wall(m, UP.x0, UP.x1, UP.z0, UP.z1, 3, () => emblem(3.7, 58.6)) // centres 3.4 to 3.7 m from the corners in aerials 25 and 26
})
/** Edge of the terrace: broad pale cap, rail with mesh, slim columns set back (three counted on the NE side, the rest is a guess). */
const terrace: Piece = m => within(m, HUB, () => {
  for (let s = 0; s < 4; s++) wall(m, LOW.x0, LOW.x1, LOW.z0, LOW.z1, s, L => {
    m.look({ tex: TEX.concrete, col: 0xcfc9bd, rough: 0.75, age: 0.3, glow: 0.06 }); m.box(L / 2, LOW.y1 - 0.02, -0.62, L, 0.42, 1.25, 'ewb')
    m.look({ tex: PATTERN.chain, col: 0xa79a86, pitch: 0.09, fill: 0.3, metal: 0.6, rough: 0.5 }, BUCKET.CUT); pane(m, 1.6, L - 1.6, 42.9, 43.85, -1.6)
    m.look({ col: 0xb3a48c, metal: 0.7, rough: 0.4, age: 0.15 }); m.box(L / 2, 43.85, -1.6, L - 3.2, 0.06, 0.09, 'ewb')
  })
  m.look({ tex: TEX.concrete, col: 0x8b8a86, age: 0.3 })
  for (const [x, z] of [[43.4, 11.5], [43.4, 9.3], [43.4, -15.2], [-45, -8], [-45, 12], ...[-38, -19, 19, 36].flatMap(x => [[x, -19], [x, 20.5]])]) m.lathe(x, LOW.y1, z, [[0.34, 0], [0.34, 4.9]], 10)
  // tables: a long row at the NE, small ones with parasols and lamps along the NW (night pictures)
  m.look({ tex: TEX.plywood, col: 0xb98f5e, rough: 0.6 }); for (let i = 0; i < 11; i++) { m.box(41.6, 43.2, -17 + i * 3.4, 1, 0.07, 2.6); m.box(41.6, 42.5, -17 + i * 3.4, 0.1, 0.72, 1.6, 'tb') }
  for (let i = 0; i < 13; i++) { const x = -33 + i * 5.2, z = -18.4 - (i % 3) * 0.6; m.look({ col: 0x6d6a64, rough: 0.6 }); m.lathe(x, 42.5, z, [[0.05, 0], [0.05, 0.72], [0.42, 0.74], [0, 0.76]], 8); if (i % 4 === 1) { m.look({ tex: TEX.fabric, col: 0xc9c2b2, rough: 0.9 }); m.bar([x, 42.5, z], [x, 44.9, z], 0.03, 0.03, 4); m.lathe(x, 44.4, z, [[1.25, 0], [0.05, 0.5]], 8) } m.look({ col: 0xfff0d2, glow: 1, rough: 0.5, age: 0 }); m.lathe(x + 1.5, 42.5, -20.7, [[0.07, 0], [0.12, 0.35], [0, 0.45]], 6) }
})
/** Soffit seen from below at close range: joints 1.5 m apart, a small dark downlight at every second one. */
const soffit: Piece = m => within(m, HUB, () => {
  const y = LOW.y0 - 0.012, X0 = LOW.x0, X1 = LOW.x1, inCourt = (x: number, z: number, d = 0) => x > COURT[0] - d && x < COURT[1] + d && z > COURT[2] - d && z < COURT[3] + d, inBase = (x: number, z: number) => x > BASE.x0 - LEAN && x < BASE.x1 + 0.9 && z > BASE.z0 - LEAN && z < BASE.z1 + LEAN
  m.look({ col: 0x8c8c89, rough: 0.8, age: 0.2 }); const strip = (x0: number, x1: number, z0: number, z1: number) => deck(m, x0, x1, z0, z1, y, false)
  for (let i = 1; i < 66; i++) { const x = X0 + i * 1.515; if (x > COURT[0] && x < COURT[1]) { strip(x - 0.012, x + 0.012, LOW.z0, COURT[2]); strip(x - 0.012, x + 0.012, COURT[3], LOW.z1) } else strip(x - 0.012, x + 0.012, LOW.z0, LOW.z1) }
  for (let j = 1; j < 32; j++) { const z = LOW.z0 + j * 1.531; if (z > COURT[2] && z < COURT[3]) { strip(X0, COURT[0], z - 0.012, z + 0.012); strip(COURT[1], X1, z - 0.012, z + 0.012) } else strip(X0, X1, z - 0.012, z + 0.012) }
  m.look({ col: 0x3b3a38, rough: 0.4, glow: 0.9, age: 0 }); for (let i = 1; i < 33; i++) for (let j = 1; j < 16; j++) { const x = X0 + i * 3.03, z = LOW.z0 + j * 3.062; if (inCourt(x, z, 0.3) || inBase(x, z)) continue; strip(x - 0.11, x + 0.11, z - 0.11, z + 0.11) }
  // stainless edge round the court
  m.look({ col: 0x9a9b99, metal: 0.6, rough: 0.4 }); const [a, c, d, e] = COURT; for (const [x, z, w, dd] of [[(a + c) / 2, d, c - a, 0.12], [(a + c) / 2, e, c - a, 0.12], [a, (d + e) / 2, 0.12, e - d], [c, (d + e) / 2, 0.12, e - d]]) m.box(x, LOW.y0 - 0.12, z, w, 0.3, dd, 't')
})
export const HUB_MASS: readonly Piece[] = [box(UP, LEDS_UP), box(LOW, LEDS_LOW), levels, base, crown, roof, signs]
export const HUB_NEAR: readonly Piece[] = [...[0, 1, 2, 3].map(s => box(UP, LEDS_UP, s)), ...[0, 1, 2, 3].map(s => box(LOW, LEDS_LOW, s)), levels, base, crown, roof, signs]
export const HUB_CLOSE: readonly Piece[] = [soffit, terrace, plant]
export type { Ctx }
