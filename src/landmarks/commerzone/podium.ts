import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { decks, louvres } from '../mindspace/kit'
import { along, block, DECK, E, face, I, N as tN, on, type P, type Piece, Q, rnd, S, WHITE } from './frame'
/**
 * Podium in the court: garden deck at y 53 with perforated screens to the north-east, the glazed lift, the wall of the lane with open parking behind it, the lane's portal,
 * the outer wall and the barrel canopy over the ramp. Corners and heights from solves of the owner's aerial pictures, +-1.5 m; walls go down to the game's ground.
 * guess: the parking decks behind the dark openings, what stands in the portal, the pattern's exact spacing.
 */
export const D2: P = [-193.4, 930], P3: P = [-214.3, 953.3], P4: P = [-219.6, 953.1], P5: P = [-226.2, 947.9], P6: P = [-255.4, 982.6], P7: P = [-262, 990.5], P8: P = [-267.3, 998], P9: P = [-276, 1010.6]
/** Edge of the deck, clockwise seen from above. */
export const DECKRING: readonly P[] = [E, D2, P3, P4, P5, P6, P7, P8, P9, I]
export const low = (ctx: Ctx, A: P, B: P, z = 0.5) => Math.min(...[0, 0.25, 0.5, 0.75, 1].map(t => { const q = along(A, B, Math.hypot(B[0] - A[0], B[1] - A[1]) * t, z); return ctx.ground.base(q[0], q[1]) })) - 0.6
const stone = (m: Mesher, near: boolean) => m.look({ tex: near ? TEX.granite_clad : 0, col: 0x4a4d50, rough: 0.5, age: 0.45 }), white = (m: Mesher) => m.look({ col: WHITE, rough: 0.6, age: 0.45 })
/** White lattice of three families of straight strips (triangles and hexagons) before a dim, faintly lit space. */
export function jali(m: Mesher, near: boolean, x0: number, x1: number, y0: number, y1: number, z: number, step = 1.15) {
  if (!near) { m.look({ col: 0x9da09d, rough: 0.7 }); face(m, x0, x1, y0, y1, z); return }
  m.look({ col: 0x34383a, rough: 0.9, glow: 0.1, age: 0.2 }); face(m, x0, x1, y0, y1, z - 0.3); m.look({ col: 0xdfe0dc, rough: 0.6, age: 0.35 }); const w = 0.085, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, X = (x1 - x0) / 2, Y = (y1 - y0) / 2
  for (const deg of [0, 60, 120]) { const a = deg * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), n = Math.ceil((X * Math.abs(uy) + Y * Math.abs(ux)) / step); for (let i = -n; i <= n; i++) {
    const o = (i + 0.5) * step, px = -uy * o, py = ux * o; let t0 = -99, t1 = 99; for (const [p, u, H] of [[px, ux, X], [py, uy, Y]] as const) { if (Math.abs(u) < 1e-6) { if (Math.abs(p) > H) t1 = -99; continue } const a0 = (-H - p) / u, a1 = (H - p) / u; t0 = Math.max(t0, Math.min(a0, a1)); t1 = Math.min(t1, Math.max(a0, a1)) } if (t1 - t0 < 0.3) continue
    const A = [cx + px + ux * t0, cy + py + uy * t0], B = [cx + px + ux * t1, cy + py + uy * t1], nx = -uy * w, ny = ux * w, f = z + deg * 0.0003, b = z - 0.14; m.quad([A[0] - nx, A[1] - ny, f], [B[0] - nx, B[1] - ny, f], [B[0] + nx, B[1] + ny, f], [A[0] + nx, A[1] + ny, f]); m.quad([A[0] + nx, A[1] + ny, f], [B[0] + nx, B[1] + ny, f], [B[0] + nx, B[1] + ny, b], [A[0] + nx, A[1] + ny, b]).quad([A[0] - nx, A[1] - ny, b], [B[0] - nx, B[1] - ny, b], [B[0] - nx, B[1] - ny, f], [A[0] - nx, A[1] - ny, f]) } }
  m.look({ col: 0xd2d4d1, rough: 0.6, age: 0.35 }); block(m, x0, x1, y0 - 0.1, y0 + 0.14, z - 0.3, z + 0.05, 'new'); block(m, x0, x1, y1 - 0.14, y1 + 0.1, z - 0.3, z + 0.05, 'new')
}
/** A screen wall: stone foot, white ledge, panels between dark posts, dark fascia, white coping. x0..x1 carries the panels. */
function screen(m: Mesher, near: boolean, L: number, g: number, x0: number, x1: number, n: number, x9 = L) {
  stone(m, near); face(m, 0, x9, g, 40.3, 0); if (x0 > 0) face(m, 0, x0, 40.3, 51, 0); if (x1 < x9) face(m, x1, x9, 40.3, 51, 0); const p = (x1 - x0) / n; for (let i = 0; i < n; i++) jali(m, near, x0 + i * p + 0.3, x0 + (i + 1) * p - 0.3, 40.6, 50.9, -0.05)
  m.look({ col: 0x2d3033, rough: 0.6 }); for (let i = 0; i <= n; i++) block(m, Math.max(0, x0 + i * p - 0.3), Math.min(x9, x0 + i * p + 0.3), 40.3, 51, -0.4, 0.04, 'nbt'); m.look({ tex: near ? TEX.acp_panel : 0, col: 0x3c4146, rough: 0.55, age: 0.35 }); face(m, 0, x9, 51, 53.6, 0.02); white(m); block(m, 0, x9, 40.25, 40.5, 0, near ? 0.35 : 0.3, 'nb'); block(m, 0, x9, 53.6, 53.8, -0.3, 0.12, 'b')
}
const screens: Piece = (m, ctx, near) => { on(m, D2, E, L => { screen(m, near, L, low(ctx, D2, E), L - 46, L - 12, 3, L - 10) }); on(m, P3, D2, L => screen(m, near, L, low(ctx, P3, D2), L - 28.5, L - 0.5, 3)) }
/** Teal glass lift with a white grid, three bays by seven, green roof. */
const lift: Piece = (m, ctx, near) => on(m, D2, E, L => {
  const a = L - 10, g = low(ctx, D2, E, 2), t = 55, b = L - 0.05; m.glass(0x2f7f80, 0.5, 0.6, 151, { spandrel: 0, joints: near ? 0 : 2 }); face(m, a, b, g, t, 2, 0, 0, 3, 7); m.quad([a, g, -2], [a, g, 2], [a, t, 2], [a, t, -2], 0, 0, 1, 7).quad([b, g, 2], [b, g, 0], [b, t, 0], [b, t, 2], 0, 0, 1, 7); m.quad([b, DECK, -2], [a, DECK, -2], [a, t, -2], [b, t, -2], 0, 0, 3, 1)
  white(m); if (near) { for (let i = 0; i <= 3; i++) { const x = a + (b - a) * i / 3; m.box(Math.min(b - 0.09, Math.max(a + 0.09, x)), g, 2, 0.18, t - g, 0.16, 'b') } for (let k = 1; k < 7; k++) { const y = g + (t - g) * k / 7; block(m, a, b, y - 0.08, y + 0.08, 1.95, 2.07, 'new'); m.quad([a - 0.05, y - 0.08, -2], [a - 0.05, y - 0.08, 2.06], [a - 0.05, y + 0.08, 2.06], [a - 0.05, y + 0.08, -2]) } }
  block(m, a - 0.25, b, t, t + 0.35, -2.2, 2.25, ''); m.look({ tex: near ? TEX.lawn : 0, col: near ? undefined : 0x4d6a2c, rough: 0.95 }); m.quad([a - 0.1, t + 0.37, 2.1], [b - 0.1, t + 0.37, 2.1], [b - 0.1, t + 0.37, -2.05], [a - 0.1, t + 0.37, -2.05])
})
const same = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01, LANE: readonly (readonly [P, P])[] = [[P6, P5], [P7, P6], [P8, P7], [P9, P8]]
/** Wall beside the lane: stone foot, three open parking floors behind grey columns, planted edge on top. */
const lane: Piece = (m, ctx, near) => {
  for (const [A, B] of LANE) on(m, A, B, L => { const g = low(ctx, A, B); stone(m, near); face(m, 0, L, g, 41.3, 0.02); m.look({ tex: near ? TEX.plaster_clean : 0, col: 0xb9bab6, rough: 0.8, age: 0.55 }); block(m, 0, L, 52.2, 53.9, -0.3, 0.1, 'nb') })
  decks(m, near, DECKRING.slice().reverse(), 41.4, 3, { fh: 3.65, beam: 1, every: 5, deep: 5, column: 0.75, col: 0xa9aba9, seed: 7, tex: TEX.plaster_clean, cars: true }, s => LANE.some(l => same(s.A, l[0]) && same(s.B, l[1])))
}
/** Where the mapped lane runs in under the deck: a dark mouth, 7 m deep, with lamps in its ceiling. */
export const MOUTH = { deep: 7, y: 43.2 }
const portal: Piece = (m, ctx, near) => {
  on(m, P5, P4, L => { const g = low(ctx, P5, P4), y = MOUTH.y, d = near ? MOUTH.deep : 0.05; m.look({ tex: near ? TEX.acp_panel : 0, col: 0x3c4146, rough: 0.55, age: 0.35 }); face(m, 0, L, y, 53.8, 0); white(m); block(m, 0, L, y, y + 0.9, 0, 0.5, 'n'); block(m, 0, 0.5, g, y, 0, 0.5, 'nb'); block(m, L - 0.5, L, g, y, 0, 0.5, 'nb')
    m.look({ col: 0x1c1e20, rough: 0.9 }); face(m, 0.5, L - 0.5, g, y, -d); if (!near) return; m.look({ tex: TEX.concrete, col: 0x6b6d6c, rough: 0.9, age: 0.6 }); m.quad([0.5, g, 0], [0.5, g, -d], [0.5, y, -d], [0.5, y, 0]).quad([L - 0.5, g, -d], [L - 0.5, g, 0], [L - 0.5, y, 0], [L - 0.5, y, -d]).quad([0.5, y, -d], [L - 0.5, y, -d], [L - 0.5, y, 0], [0.5, y, 0])
    m.look({ col: 0xf6f3e6, glow: 1 }); for (const z of [-1.6, -4.4]) m.box(L / 2, y - 0.08, z, 2.4, 0.06, 0.12, 't'); m.look({ tex: TEX.shutter, col: 0x6d7478, rough: 0.5, metal: 0.4, age: 0.5 }); face(m, 1.2, L - 1.2, g, y - 0.6, -d + 0.06); m.look({ col: 0xd8b21c, rough: 0.6 }).box(L / 2, y - 0.55, 0.52, 3.2, 0.24, 0.05, 'n') })
  on(m, P4, P3, L => { const g = low(ctx, P4, P3); stone(m, near); face(m, 0, L, g, 53.6, 0); white(m); block(m, 0, L, 53.6, 53.8, -0.3, 0.12, 'b') })
}
/** Free wall on the other side of the lane, 14 m high at the terrace, 5 m at the far end. */
export const OUT: readonly [P, P] = [[-216, 953], [-256, 1000]]
const outer: Piece = (m, ctx, near) => on(m, OUT[1], OUT[0], L => {
  const n = near ? 12 : 1, y = (x: number) => 46 + 8 * x / L, g = low(ctx, OUT[1], OUT[0], 0); for (let i = 0; i < n; i++) { const a = L * i / n, b = L * (i + 1) / n, l = near ? 0.03 : 0, ya = y((a + b) / 2), yb = near ? ya : 0, A = near ? ya : y(a), B = yb || y(b); m.look({ tex: near ? TEX.plaster_stained : 0, col: 0xaeb0ad, rough: 0.85, age: 0.65 }); m.quad([a + l, g, 0], [b - l, g, 0], [b - l, B, 0], [a + l, A, 0]).quad([b - l, g, -0.45], [a + l, g, -0.45], [a + l, A, -0.45], [b - l, B, -0.45])
    white(m); if (near) { block(m, a, b, ya, ya + 0.16, -0.55, 0.1, ''); m.look({ col: 0x7b7e7d, rough: 0.8 }); block(m, a - 0.03, a + 0.03, g, ya, -0.44, -0.01, '') } else m.quad([a, A, 0], [b, B, 0], [b, B, -0.45], [a, A, -0.45]) }
  m.look({ tex: near ? TEX.plaster_stained : 0, col: 0xaeb0ad, rough: 0.85, age: 0.65 }); m.quad([L, g, 0], [L, g, -0.45], [L, y(L), -0.45], [L, y(L), 0]).quad([0, g, -0.45], [0, g, 0], [0, 46, 0], [0, 46, -0.45])
})
/** White barrel roof over the ramp beside the outer wall, on dark red-brown walls. */
export const BARREL = { x: -234, z: 985, h: -49.6, w: 18, d: 10 }
const barrel: Piece = (m, ctx, near) => {
  const g = Math.min(...[[-5, -4], [5, -4], [-5, 4], [5, 4]].map(d => ctx.ground.base(BARREL.x + d[0], BARREL.z + d[1]))), y = g + 3.6, X = BARREL.w / 2, Z = BARREL.d / 2, n = near ? 12 : 3, r = (i: number): [number, number] => { const a = Math.PI * i / n; return [Math.cos(a) * Z, Math.sin(a) * 2.6] }; m.push().move(BARREL.x, 0, BARREL.z).turn(BARREL.h)
  for (let i = 0; i < n; i++) { const [z0, h0] = r(i), [z1, h1] = r(i + 1); m.look({ tex: near ? TEX.tarpaulin : 0, col: 0xf0f2f2, rough: 0.55, age: 0.35 }).quad([-X, y + h0, z0], [X, y + h0, z0], [X, y + h1, z1], [-X, y + h1, z1]); m.look({ col: 0xc9cccb, rough: 0.7, glow: 0.06 }).quad([-X, y + h1 - 0.03, z1], [X, y + h1 - 0.03, z1], [X, y + h0 - 0.03, z0], [-X, y + h0 - 0.03, z0]) }
  m.look({ tex: near ? TEX.brick : 0, col: 0x5a2f2a, rough: 0.85, age: 0.5 }); for (const e of [-1, 1]) m.box(0, g - 0.8, e * (Z - 0.2), 2 * X, 2.1, 0.3, 'b'); m.box(X - 0.2, g - 0.8, 0, 0.3, 4.6, 2 * Z - 0.7, 'b')
  if (near) { m.look({ col: 0xe4e7e7, rough: 0.5, metal: 0.3, age: 0.3 }); for (let k = 0; k <= 4; k++) { const x = -X + 0.1 + k * (2 * X - 0.2) / 4; for (const e of [-1, 1]) m.box(x, g + 1.2, e * (Z - 0.2), 0.14, y - g - 1.1, 0.14, 'tb'); for (let i = 0; i < n; i++) { const [z0, h0] = r(i), [z1, h1] = r(i + 1); m.bar([x, y + h0 - 0.1, z0 * 0.985], [x, y + h1 - 0.1, z1 * 0.985], 0.06, 0.06, 4) } } } m.pop()
}
/** Garden: x from I to E along the tower, z towards the lane; lawns in slanting strips with raised white edges, pale paths, two white pergolas. */
export const LAWNS: readonly (readonly P[])[] = [[2, 5, 11, 5, 17, 31, 8, 31], [14, 5, 23, 5, 29, 31, 20, 31], [26, 5, 34, 5, 37, 18, 40, 31, 32, 31], [55, 5, 62, 5, 68, 31, 43, 31, 41, 17, 53, 17], [65, 5, 74, 5, 77, 17, 70, 20], [81, 5, 110, 5, 110, 22, 84, 22], [84, 25, 110, 25, 110, 45, 88, 45]].map(l => Array.from({ length: l.length / 2 }, (_, i): P => [l[i * 2], l[i * 2 + 1]]))
const garden: Piece = (m, _c, near) => {
  m.look({ tex: near ? TEX.footpath_tile : 0, col: 0xbdb9ad, rough: 0.85, age: 0.5 }).cap(DECKRING, DECK); on(m, I, E, () => {
    for (const l of LAWNS) { if (near) { m.look({ col: 0xdcdcd6, rough: 0.7, age: 0.5 }); m.prism(l, DECK, DECK + 0.35, false) } m.look({ tex: near ? TEX.lawn : 0, col: near ? undefined : 0x4f6a2f, rough: 0.95 }).cap(l, DECK + (near ? 0.33 : 0.05)) }
    white(m); for (const [x, z, w, d] of [[46, 9.5, 13.5, 8.6], [76.5, 25, 8, 6]]) { if (!near) { m.box(x, 56, z, w, 0.2, d, ''); continue } for (const a of [-1, 1]) for (const b of [-1, 0, 1]) m.box(x + b * (w / 2 - 0.3), DECK, z + a * (d / 2 - 0.3), 0.22, 3, 0.22, 'b'); const n = Math.round(w / 0.75), k = Math.round(d / 0.75); for (let i = 0; i <= n; i++) m.box(x - w / 2 + w * i / n, 56.16, z, 0.07, 0.16, d, 'b'); for (let i = 0; i <= k; i++) m.box(x, 56, z - d / 2 + d * i / k, w, 0.16, 0.07, 'b') }
    if (near) { m.look({ tex: TEX.plywood, col: 0x8a6446, rough: 0.7, age: 0.4 }); for (let i = 0; i < 6; i++) { const x = 12 + i * 12 + (i > 3 ? 6 : 0); m.box(x, DECK + 0.38, 3.2, 1.8, 0.07, 0.5, ''); for (const e of [-0.7, 0.7]) m.box(x + e, DECK, 3.2, 0.1, 0.38, 0.45, 'bt') } m.look({ col: 0x3c4043, rough: 0.5 }); for (let i = 0; i < 8; i++) { const x = 6 + i * 13.5; m.box(x, DECK, 33 - (x > 79 ? -10 : 0), 0.12, 0.9, 0.12, 'b') } } })
  if (near) for (const [A, B] of [...LANE, [P4, P3]] as const) on(m, A, B, L => { m.look({ tex: PATTERN.bars, pitch: 0.14, fill: 0.16, col: 0x9aa0a3, rough: 0.5, metal: 0.5 }, BUCKET.CUT); face(m, 0, L, 53.8, 54.7, -0.1) })
}
/** Canopies at the two ends of the tower: suspension rods and lamps at the north-east entrance, grey roof over the south-east drop-off. */
export const CANOPY: readonly (readonly [number, number])[] = [[25, 3], [31, 3], [37, 3], [43, 3], [49, 3], [28, 6.6], [34, 6.6], [40, 6.6], [46, 6.6]], DROP: readonly (readonly [number, number])[] = [[11, 3], [17, 3], [23, 3], [29, 3], [11, 7.5], [17, 7.5], [23, 7.5], [29, 7.5]]
const lamp = (m: Mesher, x: number, y: number, z: number, r = 0.16) => { m.look({ col: 0xfff4dc, glow: 1 }); const q = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [x + Math.cos(i * Math.PI / 4) * r, y, z + Math.sin(i * Math.PI / 4) * r] as const); m.quad(q[0], q[1], q[2], q[3]).quad(q[0], q[3], q[4], q[7]).quad(q[4], q[5], q[6], q[7]) }
const canopies: Piece = (m, ctx, near) => {
  if (near) on(m, E, tN, () => { m.look({ col: 0xeceeee, rough: 0.4, metal: 0.4 }); for (let i = 0; i < 5; i++) { const x = 23.5 + i * 3.4; m.bar([x, 41.9, 8.2], [x, 48.6, 0.1], 0.06, 0.06, 6); m.box(x, 41.88, 8.2, 0.3, 0.12, 0.3, 'b') } for (const [x, z] of CANOPY) lamp(m, x, 41.18, z) })
  on(m, S, Q, () => { m.look({ tex: near ? TEX.acp_panel : 0, col: 0x8a9094, rough: 0.45, metal: 0.4, age: 0.35 }); block(m, 8, 32, 48.9, 49.5, 0, 10, 'n'); m.look({ col: 0xc4c8ca, rough: 0.5, metal: 0.3 }); for (const x of [10, 18, 24, 30]) { const p = along(S, Q, x, 9.2), g = ctx.ground.base(p[0], p[1]) - 0.4; if (near) m.bar([x, g, 9.2], [x, 48.95, 9.2], 0.22, 0.22, 12); } if (near) { for (const [x, z] of DROP) lamp(m, x, 48.88, z); m.look({ col: 0x5f6568, rough: 0.5 }); block(m, 7.9, 32.1, 49.5, 49.62, -0.05, 10.1, 'nb') } })
}
/** Doors, louvres and pipes on the plain north-west wall beside the lane; its ground climbs from y 31.5 to 37. guess: all of it, no picture shows this wall below the ledge. */
const service: Piece = (m, ctx, near) => { if (!near) return; on(m, tN, [-382.8, 994.5], L => {
  const g = (x: number) => { const p = along(tN, [-382.8, 994.5], x, 1.6); return ctx.ground.base(p[0], p[1]) }, z = 0.9; for (let i = 0; i < 13; i++) { const x = 8 + i * 12.6, y = g(x); if (x > L - 6) break; const k = i % 4
    if (k === 0) { m.look({ tex: TEX.shutter, col: 0x8d9498, rough: 0.5, metal: 0.4, age: 0.5 }); face(m, x - 2, x + 2, y - 0.3, y + 3.6, z + 0.03); m.look({ col: 0x5f666a, rough: 0.6 }); block(m, x - 2.2, x + 2.2, y + 3.6, y + 4, z, z + 0.4, 'n'); for (const e of [-2.1, 2.1]) block(m, x + e - 0.1, x + e + 0.1, y - 0.3, y + 3.6, z, z + 0.12, 'nbt') }
    else if (k === 2) { m.look({ col: 0x6f777b, rough: 0.5, metal: 0.3, age: 0.4 }); for (const e of [-0.62, 0.62]) block(m, x + e - 0.6, x + e + 0.6, y - 0.2, y + 2.2, z, z + 0.05, 'nb'); m.look({ col: 0x2c3033, rough: 0.6 }); for (const e of [-0.12, 0.12]) m.box(x + e, y + 1, z + 0.09, 0.03, 0.22, 0.05, ''); m.look({ col: 0xc6c9c8, rough: 0.6 }); block(m, x - 1.5, x + 1.5, y + 2.4, y + 2.5, z, z + 1, 'n'); m.look({ col: 0xfff1d2, glow: 0.9 }); m.box(x, y + 2.3, z + 0.12, 0.5, 0.08, 0.1, '') }
    else louvres(m, true, x - 2.6, x + 2.6, y + 2.3, Math.min(41.8, y + 4.6), { z, col: 0x9ba1a4, dark: 0x2e3337, pitch: 0.16 })
    m.look({ col: 0xa4a9a8, rough: 0.6, age: 0.5 }); const px = x + 4.6 + rnd(i) * 1.2; m.bar([px, y - 0.3, z + 0.1], [px, 42.55, z + 0.1], 0.08, 0.08, 6) } }) }
export const podium: readonly Piece[] = [screens, lift, lane, portal, outer, barrel, garden, canopies, service]
