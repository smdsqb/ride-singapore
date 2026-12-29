import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { words, wordsWidth } from '../../build/letters'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { ground, rnd, world, type P, type Part } from './site'
/** Blue direction board on the N parapet of the flyover, three small folk plates beside it; dossier section 5 and photo raidurg_metro_station. The parapet itself is drawn by the ground. */
export const board: Part = (m, _c, y) => {
  world(m, y); m.push().move(-597.27, 42.46, -182.09).turn(-157.2); const W = 4.3, H = 1.13
  // pale frame, three sheets, text and arrows as on the enlarged photo hyderabad_motorcycle_traffic: narrow capitals 0.15 m, middles at 0.17, 0.51 and 0.84 of the width
  m.look({ col: 0xb9bfc2, rough: 0.5, metal: 0.2 }).box(0.03, -0.05, -0.06, W + 0.14, H + 0.09, 0.06, 'b'); m.look({ col: 0x0868a2, rough: 0.45, age: 0.35 }).box(0, 0, 0, W, H, 0.05, ''); m.look({ col: 0x07507e, rough: 0.6 }); for (const x of [-0.66, 0.77]) m.quad([x - 0.005, 0, 0.027], [x + 0.005, 0, 0.027], [x + 0.005, H, 0.027], [x - 0.005, H, 0.027])
  m.look({ col: 0xf2f4f2, rough: 0.4 }); const bar = (x: number, a: P, b: P, w = 0.03) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = -(b[1] - a[1]) / l * w, v = (b[0] - a[0]) / l * w; m.quad([x + a[0] - u, a[1] - v, 0.03], [x + b[0] - u, b[1] - v, 0.03], [x + b[0] + u, b[1] + v, 0.03], [x + a[0] + u, a[1] + v, 0.03]) }
  for (const [a, b, x, w, w2] of [['Inorbit Mall', 'Durgam Cheruvu', -1.43, 0.84, 1.2], ['Mehdipatnam', 'Gachhibowli', 0.045, 0.88, 0.8], ['Meenakshi Towers', 'Kothaguda', 1.46, 1.11, 0.67]] as const) for (const [t, y0, k] of [[a, 0.85, w], [b, 0.59, w2]] as const) { const f = k / wordsWidth(t, 0.15, 0.17, 0.1), n = (e: V3): V3 => [x + e[0] * f, e[1], e[2]]; words({ quad: (a: V3, b: V3, c: V3, d: V3) => m.quad(n(a), n(b), n(c), n(d)) } as unknown as Mesher, t, 0, y0, 0.03, 0.15, { mid: true, gap: 0.1 }) }
  const L = -1.43, U = 0.045, R = 1.42, y1 = 0.24; bar(L, [0.15, y1], [-0.12, y1]); bar(L, [-0.14, y1 - 0.01], [-0.02, y1 + 0.13]); bar(L, [-0.02, y1 - 0.13], [-0.14, y1 + 0.01]); bar(U, [0, y1 - 0.14], [0, y1 + 0.1]); bar(U, [-0.13, y1 - 0.01], [0.01, y1 + 0.12]); bar(U, [-0.01, y1 + 0.12], [0.13, y1 - 0.01]); bar(R, [-0.13, y1 - 0.14], [-0.13, y1 + 0.05]); bar(R, [-0.16, y1 + 0.03], [0.13, y1 + 0.03]); bar(R, [0.03, y1 + 0.15], [0.16, y1 + 0.02]); bar(R, [0.16, y1 + 0.04], [0.03, y1 - 0.1])
  // three small folk-art plates on the girder, 14 to 24 m E of the board, where the metro camera's lines of sight meet the parapet
  m.pop(); for (const [px, py, pz, h] of [[-584.4, 43.07, -176, 27.9], [-581.14, 43.18, -174.22, 28.7], [-576, 43.32, -171.38, 29.1]] as const) { m.push().move(px, py - 1.31, pz).turn(h - 180).move(0, 0, 0.05); m.look({ col: 0x7a4a34, rough: 0.7 }).box(0, 0, 0, 0.8, 0.8, 0.05, ''); m.look({ col: 0xcdb292, rough: 0.8 }).box(0, 0.09, 0.01, 0.62, 0.62, 0.05, 'b'); m.look({ col: 0x7a4a34, rough: 0.8 }); for (let k = 0; k < 3; k++) { const x = -0.17 + k * 0.17; m.quad([x - 0.045, 0.18, 0.038], [x + 0.045, 0.18, 0.038], [x + 0.02, 0.45, 0.038], [x - 0.02, 0.45, 0.038]).quad([x - 0.035, 0.48, 0.038], [x + 0.035, 0.48, 0.038], [x + 0.035, 0.57, 0.038], [x - 0.035, 0.57, 0.038]) } m.pop() }
  m.pop()
}
/**
 * W slip road, measured on raidurg_metro_station (camera height from the mural; +-8 m along the road, +-1 m across): leaning fence of light blue corrugated sheets behind the footpath,
 * a tin tea stall with blue drums N of it, then the white lattice screen and the grey gate of the walled plot beside the service road. Put back 1 to 3 m from the measured line where the game's footpath is.
 */
export const FENCE = { x0: -646.7, z0: -270, x1: -645.9, z1: -235, h: 3 } as const, STALL = { x: -645.3, z: -311 } as const, SCREEN = { x0: -646.9, x1: -644.7, z0: -319, z1: -315, h: 4.15 } as const, GATE = -651.6
const SHEETS = 38
/** One sheet of the fence, 0.92 m wide, each leaning and cut a little differently. */
const sheet = (g: (x: number, z: number) => number, i: number) => { const t0 = i / SHEETS - 0.001, t1 = (i + 1) / SHEETS + 0.001, X = (t: number) => FENCE.x0 + (FENCE.x1 - FENCE.x0) * t, Z = (t: number) => FENCE.z0 + (FENCE.z1 - FENCE.z0) * t, w = (k: number) => 0.16 + 0.14 * Math.sin(k * 0.55) + 0.05 * rnd(k), d = 0.03 * (i % 2), xa = X(t0) + d, xb = X(t1) + d, za = Z(t0), zb = Z(t1), h = FENCE.h - 0.12 - 0.22 * rnd(i + 40); return { xa, xb, za, zb, a: g(xa, za) - 0.05, b: g(xb, zb) - 0.05, h, h2: h - 0.05 + 0.1 * rnd(i + 3), lean: w(i), lean2: w(i) + 0.03 } }
/** Close up: white scuffs where the paint is gone, screws in rows, rust at the foot (photo raidurg_metro_station). */
export const scuffs: Part = (m, ctx, y) => {
  world(m, y); const g = ground(ctx); for (let i = 0; i < SHEETS; i++) { const q = sheet(g, i), at = (t: number, u: number): V3 => [q.xa + (q.xb - q.xa) * t + q.lean * u / q.h + 0.006, q.a + u, q.za + (q.zb - q.za) * t], p = (t: number, u: number, w: number, h: number) => m.quad(at(t + w, u), at(t, u), at(t + w * 0.1, u + h), at(t + w * 0.85, u + h * 0.94))
    for (let k = 0; k < 7; k++) { const r = (c: number) => rnd(i * 17 + k * 5 + c); m.look({ col: k % 3 ? 0xdfe6e8 : 0xcfd9dd, rough: 0.9, age: 0.5 }); p(0.05 + 0.85 * r(1), 0.35 + 1.9 * r(2) ** 1.4, 0.015 + 0.05 * r(3), 0.05 + 0.3 * r(4) ** 2) } m.look({ tex: TEX.rust, col: 0x8a6a50, rough: 0.9 }); p(0.02, 0.03, 0.95, 0.05 + 0.09 * rnd(i + 70)); m.look({ col: 0x59636a, rough: 0.5, metal: 0.4 }); for (const u of [0.6, 1.5, 2.4]) for (const t of [0.12, 0.5, 0.88]) p(t, u, 0.02, 0.018) } m.pop()
}
/** Tin tea stall: blue sheets, black posts out of plumb, a sagging blue awning, a roof loaded with firewood and rags, drums, gas cylinder, grey troughs with plants. What stands on the counter is a guess. */
const stall = (m: Mesher, g: (x: number, z: number) => number, small: boolean) => {
  const { x, z } = STALL, h = g(x, z), rust = { tex: TEX.rust, col: 0x2f2a27, rough: 0.8 }; m.push().move(x, h, z).turn(90)
  if (!small) {
    m.look({ tex: TEX.corrugated, col: 0x86b4cf, rough: 0.6, metal: 0.05, age: 0.8 }).box(0, 0, 1.1, 2.8, 2.05, 0.04, 'b').box(-1.4, 0, 0.35, 0.04, 2.05, 1.5, 'b').box(1.4, 0, 0.35, 0.04, 2.05, 1.5, 'b'); m.look(rust); for (const [a, b, e] of [[-1.42, -0.45, 0.06], [1.42, -0.45, -0.05], [-1.5, -1.5, 0.12], [1.5, -1.5, 0.03]]) m.bar([a, 0, b], [a + e, 2.12, b + 0.05], 0.028, 0.028, 5)
    m.look({ tex: TEX.corrugated, col: 0x8d8f8e, rough: 0.6, metal: 0.3, age: 0.9 }).push().move(0, 2.1, 0.3).tilt(-5).box(0, 0, 0, 3.1, 0.03, 1.9, '').pop()
    m.look({ tex: TEX.tarpaulin, col: 0x6ea6cc, rough: 0.8, age: 0.6 }); const A = (i: number, j: number): V3 => [-1.55 + i * 0.775, 2.1 - j * 0.17 - 0.07 * (1 - ((i - 2) / 2) ** 2) * j, -0.6 - j * 0.48]; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) m.quad(A(i + 1, j), A(i, j), A(i, j + 1), A(i + 1, j + 1)).quad(A(i, j), A(i + 1, j), A(i + 1, j + 1), A(i, j + 1))
    m.look({ tex: TEX.plywood, col: 0x6b5038, rough: 0.8, age: 0.8 }).box(0, 0, -0.55, 2.3, 0.82, 0.55, 'b'); m.look({ col: 0xa9adac, rough: 0.35, metal: 0.6 }).box(0, 0.82, -0.57, 2.4, 0.04, 0.66, '')
    for (const [a, b, c] of [[1.8, -0.75, 0x1f5da8], [1.95, -0.05, 0x3b6ea6], [-1.85, -0.5, 0x1f5da8]]) { m.look({ col: c, rough: 0.5, age: 0.6 }).lathe(a, 0, b, [[0.28, 0], [0.285, 0.28], [0.3, 0.3], [0.285, 0.58], [0.3, 0.6], [0.285, 0.88], [0.24, 0.88], [0, 0.85]], 9) }
    m.look({ glow: 0.9, col: 0xfff1d0, rough: 0.5 }).bar([-0.5, 1.92, -0.3], [0.5, 1.92, -0.3], 0.018, 0.018, 6)
  } else {
    // firewood, sacks and a tyre on the roof
    for (let i = 0; i < 16; i++) { const r = (k: number) => rnd(i * 7 + k), a = -1.2 + 2.4 * r(1), b = -0.35 + 1.1 * r(2), t = r(3) * 1.2 - 0.6, l = 0.35 + 0.35 * r(4); m.look({ tex: TEX.bark_neem, col: [0x7a6650, 0x5d4b3b, 0x8d7a63][i % 3], rough: 0.9 }).bar([a - l * Math.cos(t), 2.17 + 0.09 * r(5), b - l * Math.sin(t)], [a + l * Math.cos(t), 2.2 + 0.12 * r(6), b + l * Math.sin(t)], 0.03, 0.022, 5, true) }
    for (const [a, b, c, s] of [[-0.7, 0.1, 0xa39a86, 0.3], [0.5, 0.3, 0x6b6f58, 0.26], [1, -0.1, 0x8b3b34, 0.18]]) m.look({ tex: TEX.fabric, col: c, rough: 0.95 }).lathe(a, 2.14, b, [[s, 0], [s * 1.1, s * 0.3], [s * 0.7, s * 0.62], [0, s * 0.7]], 9)
    // counter: burner, milk pan, kettle, glass jars with biscuits, steel tumblers, strings of sachets under the roof
    m.look({ col: 0x2a2a2a, rough: 0.5, metal: 0.4 }).box(-0.65, 0.86, -0.5, 0.62, 0.1, 0.36, 'b'); m.look({ col: 0xb9bdbd, rough: 0.3, metal: 0.7 }).lathe(-0.8, 0.98, -0.5, [[0.12, 0], [0.15, 0.03], [0.16, 0.16], [0.17, 0.165], [0.15, 0.14], [0, 0.13]], 14).lathe(-0.48, 0.98, -0.5, [[0.09, 0], [0.11, 0.05], [0.1, 0.13], [0.05, 0.17], [0.045, 0.19], [0, 0.2]], 12).bar([-0.39, 1.06, -0.52], [-0.3, 1.13, -0.56], 0.016, 0.01, 6)
    m.look({ col: 0x5c8fd0, glow: 0.5, rough: 0.5 }).lathe(-0.8, 0.96, -0.5, [[0.07, 0], [0.05, 0.02]], 8); for (let i = 0; i < 6; i++) { const a = 0.02 + i * 0.155, c = [0xc99a55, 0xb5703a, 0xd8b777, 0x9a5a30, 0xc98b4a, 0xe0c48a][i]; m.look({ col: c, rough: 0.6 }).lathe(a, 0.86, -0.42, [[0.06, 0], [0.062, 0.15], [0.05, 0.17]], 10); m.look({ col: i % 2 ? 0xb5322c : 0xd9a62b, rough: 0.5 }).lathe(a, 1.03, -0.42, [[0.052, 0], [0.052, 0.035], [0, 0.035]], 10) }
    m.look({ col: 0xc6cac9, rough: 0.25, metal: 0.8 }); for (let i = 0; i < 7; i++) m.lathe(0.05 + (i % 4) * 0.085, 0.86, -0.72 - (i > 3 ? 0.08 : 0), [[0.026, 0], [0.034, 0.085], [0.03, 0.085], [0.024, 0.01], [0, 0.01]], 8)
    for (let k = 0; k < 9; k++) for (let j = 0; j < 6; j++) { m.look({ col: [0xc0392b, 0x2e7d4f, 0xd9a62b, 0x2f5fa3, 0xb55a9a, 0xd9d4c8][(k * 5 + (j >> 1)) % 6], rough: 0.4, age: 0.1 }); const a = -1 + k * 0.25, u = 1.86 - j * 0.11, b = -0.5 - 0.012 * Math.sin(j + k); m.quad([a + 0.045, u - 0.1, b], [a - 0.045, u - 0.1, b], [a - 0.045, u, b], [a + 0.045, u, b]).quad([a - 0.045, u - 0.1, b], [a + 0.045, u - 0.1, b], [a + 0.045, u, b], [a - 0.045, u, b]) }
    // red gas cylinder, bench, grey troughs with herbs at the kerb side
    m.look({ col: 0x9c2f27, rough: 0.5, age: 0.6 }).lathe(-1.75, 0, 0.35, [[0.14, 0], [0.16, 0.05], [0.16, 0.46], [0.1, 0.56], [0.05, 0.58], [0.05, 0.64], [0, 0.64]], 14); m.look({ tex: TEX.plywood, col: 0x84694b, rough: 0.8 }).box(0.1, 0.4, -1.75, 1.3, 0.04, 0.26, ''); m.look(rust); for (const a of [-0.45, 0.65]) m.box(a, 0, -1.75, 0.04, 0.4, 0.22, 'b')
    m.look({ col: 0x7d8488, rough: 0.8, age: 0.5 }); for (let i = 0; i < 3; i++) m.box(2.5 + i * 0.5, 0, -0.6, 0.44, 0.3, 0.34, 'b')
  } m.pop()
}
export const stallKit: Part = (m, ctx, y) => { world(m, y); stall(m, ground(ctx), true); m.pop() }
export const fence: Part = (m, ctx, y) => {
  world(m, y); const g = ground(ctx), n = SHEETS
  for (let i = 0; i < n; i++) { const { xa, xb, za, zb, a, b, h, h2, lean, lean2 } = sheet(g, i), L = zb - za
    m.look({ tex: TEX.corrugated, col: i % 11 === 4 ? 0x7fb0d2 : i % 7 === 2 ? 0x9cc3da : i % 13 === 9 ? 0xb9cbd3 : 0x93bcd6, rough: 0.6, metal: 0.05, age: 0.55 }); m.quad([xb, b, zb], [xa, a, za], [xa + lean, a + h, za], [xb + lean2, b + h2, zb], 0, 0, L, h); m.quad([xa - 0.02, a, za], [xb - 0.02, b, zb], [xb + lean2 - 0.02, b + h2, zb], [xa + lean - 0.02, a + h, za], 0, 0, L, h)
    if (i % 3 === 0) m.look({ tex: TEX.rust, col: 0x4a3f38, rough: 0.8 }).bar([xa - 0.1, a, za], [xa + lean - 0.1, a + h + 0.15 + 0.7 * rnd(i + 8), za], 0.03, 0.03, 4) }
  stall(m, g, false)
  { const { x0, x1, z0, z1, h } = SCREEN, y0 = g(x1, z0), W = x1 - x0, D = z1 - z0; m.look({ col: 0xc9cdcf, rough: 0.6, age: 0.4 }).box((x0 + x1) / 2, y0 - 0.2, z0, W, 1.4, 0.12, 'b').box(x1, y0 - 0.2, (z0 + z1) / 2, 0.12, 1.4, D, 'b')
    m.look({ col: 0xb9bec0, rough: 0.45, metal: 0.3 }); for (const [x, z] of [[x0, z0], [(x0 + x1) / 2, z0], [x1, z0], [x1, z1]]) m.box(x, y0 + 1.2, z, 0.09, h - 1.2, 0.09, 'b'); m.box((x0 + x1) / 2, y0 + h, z0, W + 0.1, 0.09, 0.09, '').box(x1, y0 + h, (z0 + z1) / 2, 0.09, 0.09, D, '')
    m.look({ tex: PATTERN.mesh, pitch: 0.2, fill: 0.42, col: 0xcdd2d4, rough: 0.5, metal: 0.2 }, BUCKET.CUT); const r = Math.SQRT1_2, uv = (a: number, b: number) => [(a + b) * r, (b - a) * r] as const, face = (p: V3, q: V3, w: number) => { const v: readonly (readonly [number, number])[] = [[0, 1.2], [w, 1.2], [w, h], [0, h]], P = [[p[0], y0 + 1.2, p[2]], [q[0], y0 + 1.2, q[2]], [q[0], y0 + h, q[2]], [p[0], y0 + h, p[2]]], nx = (q[2] - p[2]) / w, nz = -(q[0] - p[0]) / w, id = P.map((c, i) => { const [a, b] = uv(v[i][0], v[i][1]); return m.v(c[0], c[1], c[2], -nx, 0, -nz, a, b) }); m.tri(id[0], id[1], id[2]).tri(id[0], id[2], id[3]) }; face([x1, 0, z0], [x0, 0, z0], W); face([x1, 0, z1], [x1, 0, z0], D)
    // grey double gate with two rails above it
    const G = x0 - GATE, X = (x0 + GATE) / 2; m.look({ tex: TEX.corrugated, col: 0x9c9a9b, rough: 0.55, metal: 0.3, age: 0.4 }).box(X - G / 4 - 0.02, y0 + 0.1, z0, G / 2 - 0.12, 2.5, 0.06, '').box(X + G / 4 + 0.02, y0 + 0.1, z0, G / 2 - 0.12, 2.5, 0.06, ''); m.look({ col: 0x87898a, rough: 0.5, metal: 0.4 }); for (const x of [GATE, X, x0 - 0.04]) m.box(x, y0, z0 + 0.02, 0.09, 2.8, 0.09, 'b'); for (const t of [2.68, 2.95, 3.2]) m.box(X, y0 + t, z0 + 0.02, G, 0.07, 0.07, '')
    // slatted brown cabinet in front of the screen, crates with plants
    m.look({ tex: TEX.rust, col: 0x3b241d, rough: 0.7 }); for (let i = 0; i < 9; i++) m.box(x1 - 1.3 + i * 0.14, y0, z0 - 0.75, 0.07, 1.15, 0.07, 'b'); m.box(x1 - 0.74, y0 + 0.02, z0 - 0.5, 1.2, 1.08, 0.42, 'b'); m.look({ col: 0x7d8488, rough: 0.7, age: 0.4 }); for (let i = 0; i < 3; i++) m.box(x1 + 0.45, y0, z0 + 0.4 + i * 0.6, 0.45, 0.34, 0.52, 'b') }
  m.pop()
}
export const signSolids = (s: Solids, ctx: Ctx) => { const g = ground(ctx), F = FENCE; s.addWall(F.x0 + 0.15, F.z0, F.x1 + 0.15, F.z1, 34, 39); const { x, z } = STALL, h = g(x, z), box = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number) => { s.addWall(x0, z0, x1, z0, y0, y1); s.addWall(x1, z0, x1, z1, y0, y1); s.addWall(x1, z1, x0, z1, y0, y1); s.addWall(x0, z1, x0, z0, y0, y1) }; box(x - 1.15, z - 1.4, x + 0.85, z + 1.4, h - 1, h + 2.1); const y0 = g(SCREEN.x1, SCREEN.z0); box(SCREEN.x0, SCREEN.z0 - 0.7, SCREEN.x1, SCREEN.z1, y0 - 1, y0 + 4); s.addWall(GATE, SCREEN.z0, SCREEN.x0, SCREEN.z0, y0 - 1, y0 + 2.8) }
