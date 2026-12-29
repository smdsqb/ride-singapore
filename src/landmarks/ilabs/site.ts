import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { words } from '../../build/letters'
import { along, dist, face, ground, mix, normal, on, type P, shift } from './frame'
import { isNear, plain } from './ribbon'
/** Walls, gates, cabins. Seen on KartaView frames of 2020 (docs/research/corridor-bridge.md, stations 180 to 420) and in the aerials of 2026; places are read off the map and the third camera, about 2 m. */
/** Centre line of Inorbit Mall Road past the place, and the wall behind its footpath. */
const ROAD: readonly P[] = [[408, 540.4], [423, 545.2], [430.6, 547.8], [447.6, 555.2], [459.5, 561.5], [471, 568], [484, 575.8], [494.5, 582.4]]
export const MALL: readonly P[] = [[395.2, 546.4], ...shift(ROAD, 8.6)]
/** Between the drive of iLabs and the slope below the bridge approach. First stretch cream and blank, then rubble stone with piers and a netted railing. */
export const SLOPE_A: readonly P[] = [[385, 603.6], [395, 612], [410, 626]], SLOPE_B: readonly P[] = [[410, 626], [431, 640.5], [445, 652], [456, 661], [469, 669], [480, 677], [487, 681], [500, 686], [515, 690]]
export const PIERS_N: readonly P[] = [[385.6, 546.4], [394, 547.6]], PIERS_S: readonly P[] = [[502.7, 595.6], [508.3, 599.5]]
export const CABINS: readonly { p: P; turn: number; w: number; d: number }[] = [{ p: [398.4, 551], turn: 22, w: 2.6, d: 2.1 }, { p: [508.6, 604.6], turn: 35, w: 2.4, d: 2 }]
/** White wall along the drive that falls from the dome to the parking storeys of the low white building; top level at each point (aerial A and view 30: 14 at the building). It stands 0.6 m outside the mapped drive. */
export const RAMP: readonly { p: P; y: number }[] = [{ p: [533.7, 589.2], y: 14 }, { p: [533.9, 594.5], y: 13.9 }, { p: [535.7, 599.7], y: 13.6 }, { p: [542.9, 612.7], y: 13 }, { p: [550.4, 625.7], y: 12.6 }, { p: [552.3, 630.8], y: 12.5 }]
/** Piers of the slope wall: pairs every 7 m, a white globe on each. */
export const GLOBES = along(SLOPE_B, 7, 3.5)
/** Wall that follows the ground in short lengths; f draws one length: x along it, y from the ground at its left end. */
function stretch(m: Mesher, c: Ctx, path: readonly P[], step: number, f: (a: P, b: P, ya: number, yb: number) => void) { for (let i = 0; i + 1 < path.length; i++) { const n = Math.max(1, Math.round(dist(path[i], path[i + 1]) / step)); for (let k = 0; k < n; k++) { const a = mix(path[i], path[i + 1], k / n), b = mix(path[i], path[i + 1], (k + 1) / n); f(a, b, ground(c, a), ground(c, b)) } } }
/** Two faces and a coping between a and b, heights over the ground at each end. */
function slabWall(m: Mesher, a: P, b: P, ya: number, yb: number, lo: number, hi: number, t: number, cap: (() => void) | null) {
  const n = normal(a, b), h = t / 2, o = (p: P, s: number): P => [p[0] + n[0] * s, p[1] + n[1] * s], A = o(a, h), B = o(b, h), C = o(b, -h), D = o(a, -h); m.quad([A[0], ya + lo, A[1]], [B[0], yb + lo, B[1]], [B[0], yb + hi, B[1]], [A[0], ya + hi, A[1]]); m.quad([C[0], yb + lo, C[1]], [D[0], ya + lo, D[1]], [D[0], ya + hi, D[1]], [C[0], yb + hi, C[1]]); cap?.(); m.quad([A[0], ya + hi, A[1]], [B[0], yb + hi, B[1]], [C[0], yb + hi, C[1]], [D[0], ya + hi, D[1]])
}
export function slope(m: Mesher, c: Ctx) {
  m.look({ col: 0xd9cfb6, tex: TEX.plaster_stained, rough: 0.9, age: 0.75 }); stretch(m, c, SLOPE_A, isNear() ? 6 : 30, (a, b, ya, yb) => slabWall(m, a, b, ya, yb, -0.6, 2.1, 0.23, null))
  m.look({ tex: TEX.stone_rubble, rough: 0.92, age: 0.6 }); stretch(m, c, SLOPE_B, isNear() ? 7 : 40, (a, b, ya, yb) => slabWall(m, a, b, ya, yb, -1.6, 0.75, 0.42, null)); if (!isNear()) return
  stretch(m, c, SLOPE_B, 7, (a, b, ya, yb) => { const n = normal(a, b), q = (y0: number, y1: number, o = 0) => m.quad([a[0] + n[0] * o, ya + y0, a[1] + n[1] * o], [b[0] + n[0] * o, yb + y0, b[1] + n[1] * o], [b[0] + n[0] * o, yb + y1, b[1] + n[1] * o], [a[0] + n[0] * o, ya + y1, a[1] + n[1] * o], 0, 0, dist(a, b), y1 - y0); m.look({ tex: PATTERN.bars, pitch: 0.14, fill: 0.14, col: 0x1e2122 }, BUCKET.CUT); q(0.8, 1.85); m.look({ tex: PATTERN.net, pitch: 0.03, fill: 0.55, col: 0x2f6b45 }, BUCKET.CUT); q(0.85, 1.7, 0.05); m.look({ col: 0x1e2122, rough: 0.5, metal: 0.3 }); for (const h of [0.85, 1.85]) m.bar([a[0], ya + h, a[1]], [b[0], yb + h, b[1]], 0.02, 0.02, 4) })
}
export function ramp(m: Mesher, c: Ctx) {
  const W = isNear() ? RAMP : RAMP.filter((_, i) => i !== 1 && i !== 4); for (let i = 0; i + 1 < W.length; i++) { const a = W[i], b = W[i + 1], n = normal(a.p, b.p), h = 0.14, o = (p: P, s: number): P => [p[0] + n[0] * s, p[1] + n[1] * s], A = o(a.p, h), B = o(b.p, h), C = o(b.p, -h), D = o(a.p, -h), ga = ground(c, a.p) - 0.6, gb = ground(c, b.p) - 0.6; m.look({ col: 0xe9e9e5, tex: isNear() ? TEX.plaster_stained : 0, rough: 0.85, age: 0.55 }); m.quad([A[0], ga, A[1]], [B[0], gb, B[1]], [B[0], b.y, B[1]], [A[0], a.y, A[1]]); m.quad([C[0], gb, C[1]], [D[0], ga, D[1]], [D[0], a.y, D[1]], [C[0], b.y, C[1]]); m.quad([A[0], a.y, A[1]], [B[0], b.y, B[1]], [C[0], b.y, C[1]], [D[0], a.y, D[1]]) }
}
export function globes(m: Mesher, c: Ctx) { for (const { p, n } of GLOBES) { const g = ground(c, p); face(m, p, n, () => { for (const x of [-0.45, 0.45]) { m.look({ col: 0xd8ceb4, tex: TEX.plaster_stained, rough: 0.9, age: 0.7 }).box(x, g - 0.8, 0, 0.45, 2.75, 0.5); m.look({ col: 0xe3dcc8, rough: 0.85, age: 0.6 }).box(x, g + 1.95, 0, 0.56, 0.1, 0.6, ''); m.look({ col: 0x2c3032, rough: 0.5 }).bar([x, g + 2.05, 0], [x, g + 2.2, 0], 0.06, 0.05, 6); m.look({ col: 0xf6f3ea, rough: 0.35, glow: 0.9, age: 0.1 }).lathe(x, g + 2.16, 0, [[0.05, 0], [0.16, 0.07], [0.2, 0.19], [0.16, 0.31], [0.01, 0.39]], 8) } }) } }
/** Towards Inorbit Mall Road: blue and white plastered wall with a black grille at the north, rough stone with plaster piers further down. */
export function mall(m: Mesher, c: Ctx) {
  const n = 4; stretch(m, c, MALL.slice(0, n), 5, (a, b, ya, yb) => { m.look({ col: 0xe6e8e6, tex: TEX.plaster_stained, rough: 0.9, age: 0.65 }); slabWall(m, a, b, ya, yb, -0.6, 1.5, 0.23, null); const o = normal(b, a); m.look({ col: 0x2f62a0, rough: 0.85, age: 0.6 }); const f = (p: P): P => [p[0] + o[0] * 0.13, p[1] + o[1] * 0.13], A = f(b), B = f(a); m.quad([A[0], yb - 0.1, A[1]], [B[0], ya - 0.1, B[1]], [B[0], ya + 0.55, B[1]], [A[0], yb + 0.55, A[1]]); if (isNear()) { m.look({ tex: PATTERN.bars, pitch: 0.14, fill: 0.16, col: 0x1b1d1f }, BUCKET.CUT).quad([a[0], ya + 1.5, a[1]], [b[0], yb + 1.5, b[1]], [b[0], yb + 2.4, b[1]], [a[0], ya + 2.4, a[1]]); m.look({ col: 0x1b1d1f, rough: 0.5 }).bar([a[0], ya + 2.4, a[1]], [b[0], yb + 2.4, b[1]], 0.025, 0.025, 4) } })
  m.look({ tex: TEX.stone_rubble, rough: 0.92, age: 0.65 }); stretch(m, c, MALL.slice(n - 1), 5, (a, b, ya, yb) => slabWall(m, a, b, ya, yb, -0.6, 1.8, 0.35, null)); if (!isNear()) return
  for (const { p, n: o } of along(MALL.slice(n - 1), 5, 0)) { const g = ground(c, p); face(m, p, o, () => { m.look({ col: 0xcfc5ae, tex: TEX.plaster_stained, rough: 0.9, age: 0.75 }).box(0, g - 0.6, 0, 0.5, 2.75, 0.55); m.box(0, g + 2.15, 0, 0.62, 0.1, 0.66, '') }) }
}
function cabin(m: Mesher, c: Ctx, q: typeof CABINS[number]) {
  const g = Math.max(ground(c, q.p), ground(c, [q.p[0] + 1, q.p[1] + 1])), { w, d } = q; m.push().move(q.p[0], 0, q.p[1]).turn(q.turn); m.look({ col: 0xb5b0a4, rough: 0.9, age: 0.6 }).box(0, g - 0.6, 0, w + 0.3, 0.72, d + 0.3); m.look({ col: 0xe9e7de, tex: TEX.plaster_clean, rough: 0.85, age: 0.5 }).box(0, g + 0.12, 0, w, 2.45, d); m.look({ col: 0xc9c6bb, rough: 0.9, age: 0.7 }).box(0, g + 2.57, 0, w + 0.7, 0.14, d + 0.7, '')
  if (isNear()) { m.glass(0x5b7a80, 0.3, 0.95, 5, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }); m.quad([-w * 0.36, g + 1.05, d / 2 + 0.02], [w * 0.36, g + 1.05, d / 2 + 0.02], [w * 0.36, g + 2, d / 2 + 0.02], [-w * 0.36, g + 2, d / 2 + 0.02], 0, 0, 2, 1); m.quad([w * 0.36, g + 1.05, -d / 2 - 0.02], [-w * 0.36, g + 1.05, -d / 2 - 0.02], [-w * 0.36, g + 2, -d / 2 - 0.02], [w * 0.36, g + 2, -d / 2 - 0.02], 0, 0, 2, 1); m.look({ col: 0x5a4636, rough: 0.7 }).quad([w / 2 + 0.02, g + 0.12, 0.4], [w / 2 + 0.02, g + 0.12, -0.4], [w / 2 + 0.02, g + 2.1, -0.4], [w / 2 + 0.02, g + 2.1, 0.4]); m.look({ col: 0xfff1da, rough: 0.5, glow: 0.9 }).box(0, g + 2.5, d / 2 + 0.2, 0.9, 0.05, 0.12, '') } m.pop()
}
/** Two gates: piers, leaves swung open into the yard, a boom, a cabin each. */
export function gates(m: Mesher, c: Ctx) {
  for (const [q, name, into] of [[PIERS_N, 'iLabs Centre', [0.13, 0.99]], [PIERS_S, 'iLabs', [-0.57, 0.82]]] as const) {
    for (const p of q) { const g = ground(c, p); m.look({ col: 0xc9cac6, tex: isNear() ? TEX.granite_clad : 0, rough: 0.5, age: 0.6 }).box(p[0], g - 0.6, p[1], 0.7, 3.3, 0.7); m.look({ col: 0xb3b4b0, rough: 0.7 }).box(p[0], g + 2.7, p[1], 0.85, 0.12, 0.85, '') } if (!isNear()) continue
    q.forEach((p, i) => { const g = ground(c, p), e: P = [p[0] + into[0] * 3.4 + (i ? 0.25 : -0.25), p[1] + into[1] * 3.4], h = ground(c, e); m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.2, col: 0x1b1d1f }, BUCKET.CUT).quad([p[0], g + 0.12, p[1]], [e[0], h + 0.12, e[1]], [e[0], h + 2, e[1]], [p[0], g + 2, p[1]]); m.look({ col: 0x1b1d1f, rough: 0.5, metal: 0.3 }); for (const y of [0.12, 1.1, 2]) m.bar([p[0], g + y, p[1]], [e[0], h + y, e[1]], 0.03, 0.03, 4); m.bar([e[0], h, e[1]], [e[0], h + 2, e[1]], 0.035, 0.035, 4) })
    const p = q[1], g = ground(c, p) + 1.55, n = normal(q[1], q[0]); face(m, p, n, () => { m.look({ col: 0x20303a, rough: 0.4 }).box(0, g, 0.38, 0.66, 0.5, 0.06, 'n'); m.look({ col: 0xf2f2ee, rough: 0.5, glow: 0.6 }); words(m, name, 0, g + 0.2, 0.42, name.length > 6 ? 0.075 : 0.14, { mid: true }) })
    // boom, up: it stands beside the drive
    const s = mix(q[0], q[1], 0.08), b: P = [s[0] + into[0] * 5, s[1] + into[1] * 5], y = ground(c, b); m.look({ col: 0xe0a21c, rough: 0.5, age: 0.5 }).box(b[0], y - 0.05, b[1], 0.35, 1.05, 0.35); for (let i = 0; i < 6; i++) { m.look({ col: i % 2 ? 0xf0efea : 0xc22a26, rough: 0.5 }); m.bar([b[0], y + 1 + i * 0.6, b[1]], [b[0] + 0.05, y + 1.6 + i * 0.6, b[1]], 0.045, 0.045, 5) }
  }
  for (const q of CABINS) cabin(m, c, q)
}
/** Small things: parking posts, bins, a guard's chair, notice boards at the gate. */
export function things(m: Mesher, c: Ctx) {
  const put = (x: number, z: number, turn: number, f: (g: number) => void) => { m.push().move(x, c.ground.base(x, z), z).turn(turn); f(0); m.pop() }
  for (const [x, z] of [[400.9, 551.6], [506.4, 606.6]] as const) put(x, z, 200, () => { m.look({ col: 0x7a2430, rough: 0.5 }).box(0, 0.42, 0, 0.44, 0.04, 0.42, ''); m.box(0, 0.46, -0.2, 0.44, 0.42, 0.04, ''); for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]] as const) m.bar([a, 0, b], [a, 0.42, b], 0.018, 0.018, 5) })
  for (const [x, z, col] of [[401.6, 549.6, 0x2c6e3f], [402.3, 549.9, 0x2a5fa8], [453.2, 597.6, 0x3a3f41]] as const) put(x, z, 25, () => { m.look({ col, rough: 0.5, age: 0.5 }).box(0, 0.08, 0, 0.5, 0.85, 0.52); m.box(0, 0.93, 0.02, 0.56, 0.08, 0.6, ''); m.look({ col: 0x1a1c1d, rough: 0.7 }); for (const s of [-0.2, 0.2]) m.bar([s - 0.04, 0.09, -0.24], [s + 0.04, 0.09, -0.24], 0.09, 0.09, 8, true) })
  for (const { p, n } of along(shift(SLOPE_B.slice(1, 5), -1), 3.2, 2)) { const g = ground(c, p); m.look({ col: 0xd8b32a, rough: 0.6, age: 0.6 }).bar([p[0], g, p[1]], [p[0], g + 0.75, p[1]], 0.045, 0.045, 6, true); void n }
  on(m, MALL[1], MALL[2], w => { const g = ground(c, MALL[1]); m.look({ col: 0x20303a, rough: 0.5, age: 0.3 }).box(w * 0.4, g + 0.55, -0.2, 2.6, 0.7, 0.06, 's'); m.push().move(w * 0.4, 0, -0.24).turn(180); m.look({ col: 0xf2f2ee, rough: 0.5, glow: 0.5 }); words(m, 'iLabs Centre', 0, g + 0.78, 0, 0.26, { mid: true }); m.pop() })
}
