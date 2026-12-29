import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { lerp, type P, type Piece, rnd } from './frame'
/**
 * The blasted granite under the south-west front, along Dallas Centre Road: jointed blocks in cream and rust, rock-fall net, gabion wall with up-lights at its foot.
 * It stands before the bank of the game's ground and is as high as that ground behind it (12 m in the north, 24 m in the south; the real one: 25 to 30 m, estimated).
 * guess: size and place of the single blocks, spacing of the up-lights.
 */
const A: P = [-442.6, 999.5], B: P = [-424.2, 1112], LEN = Math.hypot(B[0] - A[0], B[1] - A[1]), U: P = [(B[0] - A[0]) / LEN, (B[1] - A[1]) / LEN], HILL = 25
const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** u metres along the foot from the north end, w metres into the hill. */
export const rockAt = (u: number, w: number): P => [A[0] + U[0] * u + U[1] * w, A[1] + U[1] * u - U[0] * w]
export const ROCK = { len: LEN }
const g = (ctx: Ctx, u: number, w: number) => { const p = rockAt(u, w); return ctx.ground.base(p[0], p[1]) }
/** Both ends run back into the bank. */
const back = (u: number) => 13 * (1 - ss(0, 9, u)) + 13 * ss(LEN - 9, LEN, u)
const crest = (ctx: Ctx, u: number) => g(ctx, u, HILL - 2) + 0.7 + 1.6 * rnd(Math.floor(u / 5.3) + 3) * ss(0, 14, u) * ss(0, 14, LEN - u)
/** Block (cell of a slanting, uneven grid) at a place on the face: number, distance to the next one, how far its plane stands out. */
function cell(u: number, v: number) {
  const a = (u + v * 0.3) / 5.6, b = v / 3.9, i = Math.floor(a), j = Math.floor(b); let d1 = 9, d2 = 9, id = 0, x = 0, y = 0
  for (let q = i - 1; q <= i + 1; q++) for (let r = j - 1; r <= j + 1; r++) { const h = rnd(q * 7.1 + r * 3.3 + 5), X = q + 0.08 + h * 0.84, Y = r + 0.08 + (h * 977 % 1) * 0.84, ex = Math.abs(a - X), ey = Math.abs(b - Y), d = Math.max(ex, ey * 0.9) + 0.25 * Math.hypot(ex, ey); if (d < d1) { d2 = d1; d1 = d; id = (q + 9) * 64 + r + 9; x = X; y = Y } else if (d < d2) d2 = d }
  return { id, crack: d2 - d1, out: rnd(id * 1.7) - 0.5 + (a - x) * (rnd(id * 2.3) - 0.5) * 1.2 + (b - y) * (rnd(id * 3.1) - 0.6) * 1.2 }
}
interface Net { nu: number; nv: number; near: boolean }
const FAR: Net = { nu: 14, nv: 3, near: false }, NEAR: Net = { nu: 68, nv: 13, near: true }, TOP = 4
/** One column of the net: nv + 1 points up the face, then TOP points over the crest back to the ground. [x, y, z, u, height over the foot]. */
function column(ctx: Ctx, n: Net, i: number) {
  const U0 = LEN * i / n.nu, o: number[][] = [], C = crest(ctx, U0), wb = back(U0), foot = g(ctx, U0, wb) - 1.2, H = Math.max(1.5, C - foot), inner = i > 0 && i < n.nu
  for (let k = 0; k <= n.nv; k++) { const t = k / n.nv, u = U0 + (n.near && inner ? (rnd(i * 3.7 + k * 9.1) - 0.5) * 0.7 : 0), v = H * t, c = cell(u, v), D = (c.out * 2 + (n.near ? (rnd(i * 5.3 + k * 2.9) - 0.5) * 0.45 - 0.45 * Math.max(0, 1 - c.crack / 0.14) : 0)) * ss(0, 0.12, t + 0.03), p = rockAt(u, wb + 3.6 * t ** 1.2 - D); o.push([p[0], foot + v, p[1], u, v]) }
  for (let k = 1; k <= TOP; k++) { const t = k / TOP, w = lerp(wb + 4.4, HILL + 3, t), p = rockAt(U0, w), y = g(ctx, U0, w); o.push([p[0], k === TOP ? y - 0.6 : Math.max(y + 0.15, lerp(C, y, t * t) + (rnd(i * 2.1 + k * 7.7) - 0.4) * 0.9), p[1], U0, -k]) }
  return o
}
const CREAM = [0xb3a493, 0xa39686, 0xc0b2a0, 0x95887a], RUST = [0xa48367, 0xab8c72, 0x997c66, 0xa88e77]
const mix = (a: number, b: number, k: number, l: number) => [16, 8, 0].reduce((o, s) => o | Math.min(255, Math.round(((a >> s & 255) * (1 - k) + (b >> s & 255) * k) * l)) << s, 0)
type T = [number, number, number, number]
/** Draws triangles whose light runs softly over one block and breaks where blocks meet. */
function soft(m: Mesher, Q: readonly number[][], L: readonly T[], paint: (t: T, i: number) => boolean) {
  const S = new Map<number, number[]>(), key = (i: number, b: number) => i * 4096 + b % 4096, N = L.map(([i, j, k, b]) => { const p = Q[i], q = Q[j], r = Q[k], e = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], f = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const v of [i, j, k]) { const s = S.get(key(v, b)); if (s) for (let c = 0; c < 3; c++) s[c] += n[c]; else S.set(key(v, b), [...n]) } return n })
  L.forEach((t, x) => { if (!paint(t, t[0])) return; const n = N[x], l = 0.35 / (Math.hypot(n[0], n[1], n[2]) || 1), V = (i: number) => { paint(t, i); const s = S.get(key(i, t[3]))!, k = 0.65 / (Math.hypot(s[0], s[1], s[2]) || 1), p = Q[i]; return m.v(p[0], p[1], p[2], n[0] * l + s[0] * k, n[1] * l + s[1] * k, n[2] * l + s[2] * k, 0, 0) }; const a = V(t[0]), b = V(t[1]); m.tri(a, b, V(t[2])) })
}
/** Columns i0 to i1 of the net; one more on either side is worked out so that the light runs on over the joint of two pieces. */
function skin(m: Mesher, ctx: Ctx, n: Net, i0: number, i1: number) {
  const a = Math.max(0, i0 - 1), b = Math.min(n.nu, i1 + 1), Q: number[][] = [], L: T[] = []; let w = 0; for (let i = a; i <= b; i++) { const c = column(ctx, n, i); w = c.length; Q.push(...c) }
  const id = (...q: number[]) => { if (q.some(i => Q[i][4] < 0)) return 4000 + Math.floor(rnd(q[0] * 0.7 + a) * 5); const s = [3, 4].map(k => q.reduce((t, i) => t + Q[i][k], 0) / q.length); return cell(s[0], s[1]).id }
  for (let i = 0; i < b - a; i++) for (let k = 0; k + 1 < w; k++) { const o = i * w + k, r = o + w; if ((i + a + k) % 2) L.push([o, r, r + 1, id(o, r, r + 1)], [o, r + 1, o + 1, id(o, r + 1, o + 1)]); else L.push([o, r, o + 1, id(o, r, o + 1)], [r, r + 1, o + 1, id(r, r + 1, o + 1)]) }
  // seen from the road the net runs from left (north) to right, so the order above looks to the road
  soft(m, Q, L, (t, i) => { const c = Math.floor(Math.min(t[0], t[1], t[2]) / w) + a; if (c < i0 || c >= i1) return false; const q = Q[i], h = t[3]; if (h >= 4000) { m.look(h > 4002 ? { tex: TEX.granite_rock, tri: true, col: CREAM[h - 4001] ?? CREAM[1], rough: 0.92 } : { tex: TEX.grass_dry, tri: true, col: h > 4000 ? 0x6f7544 : 0x7f7a4c, rough: 0.95 }); return true }
    const j = n.near ? Math.max(0, 1 - cell(q[3], q[4]).crack / 0.12) : 0, run = rnd(Math.floor(q[3] / 1.6) * 5.1), rust = Math.max(0, Math.min(1, rnd(h * 3.7) * 1.15 - 0.2 + (run - 0.5) * 0.5)); m.look({ tex: TEX.granite_rock, tri: true, col: mix(CREAM[h & 3], RUST[h >> 2 & 3], rust, (0.88 + 0.26 * rnd(h * 1.9)) * (0.88 + 0.2 * run) * (1 - 0.35 * j)), rough: 0.92, age: 0.2 }); return true })
}
const parts = (n: number, k: number, f: (m: Mesher, ctx: Ctx, a: number, b: number) => void): Piece[] => Array.from({ length: k }, (_, i) => (m, ctx, near) => { if (near) f(m, ctx, Math.round(n * i / k), Math.round(n * (i + 1) / k)) })
/** Round granite on top. */
const boulders: Piece = (m, ctx, near) => { if (!near) return; for (const [u, w, r] of [[22, 8, 1.7], [47, 7, 2.2], [52, 10, 1.3], [78, 7.5, 2], [96, 8, 1.6], [70, 14, 2.6]]) {
  const p = rockAt(u, w), y = lerp(crest(ctx, u), g(ctx, u, w), 0.25) - 0.5, Q: number[][] = [], L: T[] = [], K = 9, R = [[-0.2, 0.9], [0.35, 1.08], [0.8, 0.86], [1.02, 0.45]]; R.forEach(([h, f], q) => { for (let i = 0; i < K; i++) { const a = -i / K * Math.PI * 2, s = r * f * (0.72 + 0.5 * rnd(u + i * 3.3) + 0.12 * rnd(u + i * 5.1 + q * 7)); Q.push([p[0] + Math.cos(a) * s, y + r * 1.1 * h, p[1] + Math.sin(a) * s * 0.85]) } }); Q.push([p[0], y + r * 1.25, p[1]])
  for (let i = 0; i < K; i++) { const j = (i + 1) % K, b = Math.floor(i / 3); for (let q = 0; q < 3; q++) L.push([q * K + i, q * K + j, q * K + K + j, b], [q * K + i, q * K + K + j, q * K + K + i, b]); L.push([3 * K + i, 3 * K + j, 4 * K, b]) } soft(m, Q, L, () => { m.look({ tex: TEX.granite_rock, tri: true, col: CREAM[1], rough: 0.92 }); return true }) } }
/** Places of the up-lights on the gabion wall. */
export const UPLIGHTS = Array.from({ length: 10 }, (_, i) => 13 + i * 10)
/** Two metres of gabion baskets at the foot, up-lights on short posts behind them. */
const gabion: Piece = (m, ctx, near) => { const n = 32, d = (LEN - 18) / n; m.push(); m.move(A[0], 0, A[1]).turn(Math.atan2(U[1], U[0]) * 180 / Math.PI); if (!near) { m.look({ col: 0x8f8a80, rough: 0.95 }); for (let i = 0; i < 6; i++) { const u = 9 + i * (LEN - 18) / 6, v = u + (LEN - 18) / 6; m.quad([u, g(ctx, u, -1) - 0.5, 1.3], [v, g(ctx, v, -1) - 0.5, 1.3], [v, g(ctx, v, -1) + 2, 1.3], [u, g(ctx, u, -1) + 2, 1.3]) } m.pop(); return }
  for (let i = 0; i < n; i++) { const u = 9 + i * d, y = Math.min(g(ctx, u, -1.3), g(ctx, u + d, -1.3)), t = Math.max(g(ctx, u, -1.3), g(ctx, u + d, -1.3)) + 2; m.look({ tex: TEX.stone_rubble, col: i % 3 ? 0xa39e94 : 0x938d82, rough: 0.95, age: 0.5 }).box(u + d / 2, y - 0.6, 0.75, d - 0.03, t - y + 0.6, 1.1); m.look({ tex: PATTERN.mesh, pitch: 0.12, fill: 0.08, col: 0x9ba0a2, rough: 0.5, metal: 0.5 }, BUCKET.CUT).quad([u, y, 1.33], [u + d, y, 1.33], [u + d, t, 1.33], [u, t, 1.33]) }
  for (const u of UPLIGHTS) { const y = Math.max(g(ctx, u - 1.5, -1.3), g(ctx, u + 1.5, -1.3)) + 2; m.look({ col: 0x3d4144, rough: 0.5, metal: 0.4 }).bar([u, y - 0.4, 0.9], [u, y + 0.7, 0.9], 0.035, 0.035, 6).box(u, y + 0.66, 0.88, 0.34, 0.22, 0.2, ''); m.look({ col: 0xfff0cf, glow: 0.9 }).quad([u + 0.14, y + 0.7, 0.77], [u - 0.14, y + 0.7, 0.77], [u - 0.14, y + 0.86, 0.77], [u + 0.14, y + 0.86, 0.77]) } m.pop() }
/** Rock-fall net of steel wire a hand's breadth before the face. */
const net = parts(NEAR.nu / 2, 2, (m, ctx, a, b) => { const pt = (i: number) => column(ctx, NEAR, i * 2).slice(0, NEAR.nv + 1).map(q => [q[0] - U[1] * 0.32, q[1], q[2] + U[0] * 0.32] as const); let l = pt(a); m.look({ tex: PATTERN.mesh, pitch: 0.3, fill: 0.04, col: 0x5a554d, rough: 0.8 }, BUCKET.CUT); for (let i = a; i < b; i++) { const r = pt(i + 1), u = i * 3.4; for (let k = 1; k < NEAR.nv; k++) m.quad(l[k], r[k], r[k + 1], l[k + 1], u, k * 1.5, u + 3.4, k * 1.5 + 1.5); l = r } })
/** Bushes on ledges and on the crest, as real plants: [x, z, height over the ground there, size]. guess: how many and where. */
export const scrub = (ctx: Ctx) => Array.from({ length: 30 }, (_, i) => { const u = 10 + (LEN - 20) * rnd(i * 1.7 + 2), up = i < 18, c = column(ctx, NEAR, Math.round(u / LEN * NEAR.nu)), q = c[up ? NEAR.nv + 1 : Math.round(NEAR.nv * (0.3 + 0.6 * rnd(i * 5.9)))]; return [q[0], q[2], q[1] - ctx.ground.base(q[0], q[2]), (up ? 1.1 : 0.6) + 0.9 * rnd(i * 4.1)] as const })
export const cliff: readonly Piece[] = [(m, ctx, near) => { if (!near) skin(m, ctx, FAR, 0, FAR.nu) }, ...parts(NEAR.nu, 6, (m, ctx, a, b) => skin(m, ctx, NEAR, a, b)), gabion, boulders, ...net]
