import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { type Draw, type G, type P, rnd } from './frame'
/**
 * The empty plot where Orion (way/68879527) stood until 2025, on Inorbit Mall Road: sheet fences round red-brown earth, heaps of rubble, a cabin with a blue board on its roof and a small blue booth by the gate.
 * Corners of the fence solved from the picture of the owner taken from the S, within about 1.5 m; the N and E runs were then set 1 to 3 m into the plot, clear of the two lanes as the map has them.
 * guess: fence height 2.6 m, and what lies in the heaps.
 */
export const LANE: readonly P[] = [[198.6, 434.6], [203.3, 426.4], [215.2, 402], [231, 381.6], [243.4, 371.3]]
export const PALE: readonly P[] = [[253.6, 372.4], [271.2, 384.9], [289.4, 398]]
export const GREEN: readonly P[] = [[290.2, 399.8], [272.4, 423.6], [241.8, 470.8]]
export const ROAD: readonly P[] = [[236.4, 479.4], [222.6, 466.8], [208.8, 454.8]]
export const GATE: readonly [P, P] = [[241.8, 470.8], [236.4, 479.4]], CABIN: P = [252, 493.8], BOOTH: P = [248.9, 496.3], H = 2.6
/** Heaps: x, z, radius, height, 0 earth or 1 rubble. */
const HEAPS: readonly (readonly [number, number, number, number, number])[] = [[226, 406, 6.5, 1.7, 0], [237, 398, 5, 1.3, 1], [252, 386, 4.5, 1.2, 1], [262, 394, 3.6, 0.9, 0], [219, 424, 5.4, 1.1, 0], [270, 402, 3.2, 1.1, 1], [246, 446, 3.4, 0.8, 1], [214, 440, 4, 0.9, 0], [257, 432, 2.8, 0.7, 1], [231, 452, 3, 0.6, 0]]
const base = (ctx: Ctx): G => ctx.ground.base.bind(ctx.ground)
function fence(m: Mesher, near: boolean, g: G, path: readonly P[], col: number, post: number) {
  for (let i = 0; i + 1 < path.length; i++) { const A = path[i], B = path[i + 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(L / (near ? 5 : 16))), q = (t: number): P => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]
    for (let k = 0; k < n; k++) { const a = q(k / n), b = q((k + 1) / n), ya = g(...a), yb = g(...b), u = k * L / n, t = H + (rnd(k * 3.7 + i * 9 + A[0]) - 0.5) * 0.14; m.look({ tex: near ? TEX.corrugated : 0, col: rnd(k * 5.1 + i + A[1]) > 0.86 ? 0x9aa3a2 : col, rough: 0.6, age: 0.6 }); m.quad([a[0], ya - 0.3, a[1]], [b[0], yb - 0.3, b[1]], [b[0], yb + t, b[1]], [a[0], ya + t, a[1]], u, 0, u + L / n, t).quad([b[0], yb - 0.3, b[1]], [a[0], ya - 0.3, a[1]], [a[0], ya + t, a[1]], [b[0], yb + t, b[1]], u, 0, u + L / n, t); if (near) { m.look({ col: post, rough: 0.6, metal: 0.3, age: 0.5 }).box(a[0], ya - 0.3, a[1], 0.1, H + 0.55, 0.1) } } }
}
/** Bare earth inside the fences, cut at the 4 m squares of the height grid, 2 cm over the ground (the baked surface there is still the paved compound of the old block). */
export const AREA: readonly P[] = [[199.2, 435], [203.9, 426.7], [215.8, 402.4], [231.5, 382.1], [243.8, 371.8], [253.6, 372.8], [270.9, 385.3], [289, 398.4], [272, 423.4], [241.4, 470.4], [236.2, 478.6], [222.9, 466.4], [209.1, 454.4]]
function clip(q: P[], ax: 0 | 1, v: number, keep: 1 | -1): P[] { const o: P[] = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], da = (a[ax] - v) * keep, db = (b[ax] - v) * keep; if (da >= 0) o.push(a); if (da > 0 !== db > 0 && da !== db) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } } return o }
function earth(m: Mesher, g: G, x0: number, x1: number, z0: number, z1: number, lift: number) {
  for (let z = z0; z < z1; z += 4) for (let x = x0; x < x1; x += 4) { let q: P[] = [...AREA]; q = clip(clip(clip(clip(q, 0, x, 1), 0, x + 4, -1), 1, z, 1), 1, z + 4, -1); if (q.length < 3) continue; const id = q.map(p => m.v(p[0], g(p[0], p[1]) + lift, p[1], 0, 1, 0, p[0], p[1])); let a = 0; for (let i = 0, j = q.length - 1; i < q.length; j = i++) a += q[j][0] * q[i][1] - q[i][0] * q[j][1]; for (let i = 1; i + 1 < id.length; i++) if (a < 0) m.tri(id[0], id[i], id[i + 1]); else m.tri(id[0], id[i + 1], id[i]) }
}
const soil = (m: Mesher, near: boolean) => m.look({ tex: near ? TEX.soil_red : 0, col: 0x9a7560, rough: 1, age: 0.6 })
/** Uneven heap. */
function heap(m: Mesher, g: G, x: number, z: number, r: number, h: number, rubble: number) {
  const n = 11, id: number[][] = [], rows = 4; m.look(rubble ? { tex: TEX.stone_rubble, col: 0x9b8f84, tri: true, rough: 1 } : { tex: TEX.soil_red, col: 0x94674c, tri: true, rough: 1 }); for (let k = 0; k <= rows; k++) { const t = k / rows, line: number[] = []; for (let i = 0; i <= n; i++) { const a = -(i % n) / n * 6.2832, e = (0.8 + 0.4 * rnd(x + (i % n) * 2.3)) * (0.94 + 0.12 * rnd(x + i % n * 1.7 + k * 1.1)), R = r * (1 - t) * e, X = x + Math.cos(a) * R * 1.25, Z = z + Math.sin(a) * R, y = g(X, Z) - 0.08 + h * Math.sin(t * 1.5708) ** 1.3 * (0.8 + 0.3 * rnd(z + i % n + k * 7)) * (k ? 1 : 0); line.push(m.v(X, y, Z, Math.cos(a) * (1 - t) * 0.7, 1, Math.sin(a) * (1 - t) * 0.7, 0, 0)) } id.push(line) }
  for (let k = 0; k < rows; k++) for (let i = 0; i < n; i++) m.tri(id[k][i], id[k][i + 1], id[k + 1][i + 1]).tri(id[k][i], id[k + 1][i + 1], id[k + 1][i])
  if (rubble) for (let i = 0; i < 9; i++) { const a = rnd(x + i * 3) * 6.28, R = r * (0.4 + rnd(z + i * 5) * 0.75), X = x + Math.cos(a) * R, Z = z + Math.sin(a) * R, s = 0.25 + rnd(i * 7 + x) * 0.6; m.look({ tex: TEX.concrete, col: [0xa7a198, 0x8f5a48, 0xb9b2a6][i % 3], rough: 0.95 }); m.push().move(X, g(X, Z) + h * Math.max(0, 1 - R / r) * 0.8 - 0.05, Z).turn(rnd(i) * 180).tilt(rnd(i * 2) * 50 - 25).box(0, 0, 0, s * 1.7, s * 0.5, s, '').pop() }
}
export const plot: readonly (readonly [string, Draw])[] = [
  ['earth W', (m, ctx, near) => { soil(m, near); if (near) earth(m, base(ctx), 196, 244, 368, 480, 0.02) }], ['earth E', (m, ctx, near) => { soil(m, near); if (near) earth(m, base(ctx), 244, 292, 368, 480, 0.02) }],
  ['fences', (m, ctx, near) => { const g = base(ctx); fence(m, near, g, LANE, 0xa9b0b1, 0xd9b233); fence(m, near, g, PALE, 0xd3d9da, 0x8b9194); fence(m, near, g, GREEN, 0x4e7a5b, 0x5d6664); fence(m, near, g, ROAD, 0x4e7a5b, 0x5d6664); if (near) { const [a, b] = GATE; for (const p of [a, b]) m.look({ col: 0xd9b233, rough: 0.6, age: 0.5 }).box(p[0], g(...p) - 0.3, p[1], 0.22, 3.5, 0.22); const c: P = [a[0] - 3.9, a[1] - 3.4]; fence(m, near, g, [a, c], 0x7f8c8b, 0x5d6664) } }],
  ['heaps', (m, ctx, near) => { if (near) for (const [x, z, r, h, q] of HEAPS.slice(0, 5)) heap(m, base(ctx), x, z, r, h, q) }],
  ['more heaps', (m, ctx, near) => {
    if (!near) return; const g = base(ctx); for (const [x, z, r, h, q] of HEAPS.slice(5)) heap(m, g, x, z, r, h, q)
    // Bent bars that stick out of a cut-off column, a stack of blocks, a drum.
    for (const [x, z] of [[238.6, 412], [247, 418.6], [229.4, 395]] as const) { const y = g(x, z); m.look({ tex: TEX.concrete, col: 0x9d978d, rough: 0.95 }).box(x, y - 0.3, z, 0.7, 1.1, 0.7); m.look({ tex: TEX.rust, col: 0x6d432f, rough: 0.8 }); for (let i = 0; i < 6; i++) m.bar([x - 0.25 + (i % 3) * 0.25, y + 0.8, z - 0.2 + Math.floor(i / 3) * 0.4], [x - 0.4 + rnd(i + x) * 0.9, y + 1.5 + rnd(i * 3) * 0.6, z - 0.4 + rnd(i * 5) * 0.8], 0.014, 0.014, 3) }
    m.look({ tex: TEX.concrete, col: 0xaaa49a, rough: 0.95 }); { const y = g(240, 462); for (let i = 0; i < 3; i++) m.box(239 + i * 0.1, y + i * 0.42, 460, 2.6 - i * 0.5, 0.42, 1.2) } m.look({ col: 0x2f62a0, rough: 0.6, age: 0.6 }).lathe(236.2, g(236.2, 463), 463, [[0.3, 0], [0.3, 0.88], [0, 0.88]], 10)
  }],
  ['cabin', (m, ctx, near) => {
    const g = base(ctx), y = g(...CABIN) - 0.05; m.push().move(CABIN[0], y, CABIN[1]).turn(35); m.look({ tex: near ? TEX.corrugated : 0, col: 0xdfe2e1, rough: 0.6, age: 0.5 }).box(0, 0, 0, 5.6, 2.7, 2.6); m.look({ col: 0x2a63a8, rough: 0.55, glow: 0.12, age: 0.4 }).box(0, 2.9, 0.9, 5.2, 1.7, 0.12, ''); if (near) { m.look({ col: 0x6d7478, rough: 0.6 }); for (const x of [-2.2, 0, 2.2]) m.box(x, 2.7, 0.75, 0.07, 1.8, 0.07, 'b'); m.look({ col: 0x59636a, rough: 0.4 }); m.quad([-2.2, 1, 1.32], [-0.9, 1, 1.32], [-0.9, 2, 1.32], [-2.2, 2, 1.32]); m.look({ col: 0x8b9094, rough: 0.6 }).quad([0.8, 0.05, 1.32], [1.7, 0.05, 1.32], [1.7, 2.1, 1.32], [0.8, 2.1, 1.32]); m.look({ col: 0xd8dce0, rough: 0.7, glow: 0.12 }); for (let i = 0; i < 3; i++) m.quad([-2.1, 3.3 + i * 0.4, 0.97], [(i === 1 ? 1.2 : 1.9), 3.3 + i * 0.4, 0.97], [(i === 1 ? 1.2 : 1.9), 3.48 + i * 0.4, 0.97], [-2.1, 3.48 + i * 0.4, 0.97]) } m.pop()
    const q = g(...BOOTH) - 0.05; m.push().move(BOOTH[0], q, BOOTH[1]).turn(35); m.look({ col: 0x2f6fb2, rough: 0.6, age: 0.5 }).box(0, 0, 0, 1.5, 2.3, 1.5); if (near) { m.look({ col: 0x2a3338, rough: 0.4 }).quad([-0.45, 1, 0.76], [0.45, 1, 0.76], [0.45, 1.8, 0.76], [-0.45, 1.8, 0.76]); m.look({ col: 0xe2e5e5, rough: 0.6 }).box(0, 2.3, 0, 1.8, 0.1, 1.8, '') } m.pop()
  }],
]
