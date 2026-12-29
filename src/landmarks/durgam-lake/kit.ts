import { LIFTS } from './lifts'
import { BUCKET, PATTERN, type Look, type Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import type { Part } from '..'
/**
 * Durgam Cheruvu is modelled in world metres and world heights: `world()` moves the pen to the origin of its place. Ground and water level are
 * always asked from the live world, never written down. The water itself is drawn by src/water; nothing here draws a second sheet.
 */
export type P = readonly [number, number]
export interface Gr { base(x: number, z: number): number; lakeY?: number }
/** Level of the lake. The accuracy tool has no lake, so it gets the measured one. */
export const level = (g: Gr) => g.lakeY !== undefined && g.lakeY > -1e6 ? g.lakeY : -1.6
export const world = (at: P, f: (m: Mesher, g: Gr, ctx: Ctx) => void): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); f(m, ctx.ground, ctx); m.pop() }
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export const mix = (a: number, b: number, t: number) => { const c = (s: number) => Math.round((a >> s & 255) + ((b >> s & 255) - (a >> s & 255)) * t); return c(16) << 16 | c(8) << 8 | c(0) }
export const clamp = (v: number, a = 0, b = 1) => v < a ? a : v > b ? b : v
export const ease = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
/** Smooth noise in one and two directions, 0..1. */
export const wave = (x: number, s = 0) => { const i = Math.floor(x), f = x - i, t = f * f * (3 - 2 * f); return rnd(i + s * 57.3) * (1 - t) + rnd(i + 1 + s * 57.3) * t }
export const noise = (x: number, y: number, s = 0) => { const i = Math.floor(y), f = y - i, t = f * f * (3 - 2 * f); return wave(x, s + i * 1.37) * (1 - t) + wave(x, s + (i + 1) * 1.37) * t }

/** Points at even distance along a line, with the direction of travel: [x, z, dx, dz, metres from the start]. */
export function walk(path: readonly P[], step: number, closed = false): [number, number, number, number, number][] {
  const p = closed ? [...path, path[0]] : path, s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))
  const L = s[s.length - 1], n = Math.max(1, Math.round(L / step)), at = (d: number): P => { d = clamp(d, 0, L); let i = 1; while (i < p.length - 1 && s[i] < d) i++; const t = (d - s[i - 1]) / ((s[i] - s[i - 1]) || 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t] }
  return Array.from({ length: n + 1 }, (_, k) => { const d = L * k / n, q = at(d), a = at(d - step * 0.6), b = at(d + step * 0.6), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0], q[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l, d] })
}
/** A smooth sheet through rows of points. Its front is where row direction x column direction points: for rows that run away from you, columns go right. */
export function grid(m: Mesher, R: readonly (readonly V3[])[], o: { flip?: boolean; ring?: boolean; look?: (i: number, j: number) => void; uv?: (i: number, j: number) => [number, number]; holes?: (i: number, j: number) => boolean } = {}) {
  const n = R.length, k = R[0].length, id: number[][] = [], s = o.flip ? -1 : 1, us = [0]; for (let j = 1; j < k; j++) us.push(us[j - 1] + Math.hypot(R[0][j][0] - R[0][j - 1][0], R[0][j][1] - R[0][j - 1][1], R[0][j][2] - R[0][j - 1][2]) || 0.01 * j)
  let v = 0; for (let i = 0; i < n; i++) {
    if (i) { const a = R[i][k >> 1], b = R[i - 1][k >> 1]; v += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) } id.push([])
    for (let j = 0; j < k; j++) {
      const a = R[Math.max(0, i - 1)][j], b = R[Math.min(n - 1, i + 1)][j], c = o.ring && j === 0 ? R[i][k - 2] : R[i][Math.max(0, j - 1)], d = o.ring && j === k - 1 ? R[i][1] : R[i][Math.min(k - 1, j + 1)], x = d[0] - c[0], y = d[1] - c[1], z = d[2] - c[2], X = b[0] - a[0], Y = b[1] - a[1], Z = b[2] - a[2]
      o.look?.(i, j); const q = o.uv?.(i, j) ?? [us[j], v]; id[i].push(m.v(R[i][j][0], R[i][j][1], R[i][j][2], (y * Z - z * Y) * s, (z * X - x * Z) * s, (x * Y - y * X) * s, q[0], q[1]))
    }
  }
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < k; j++) { if (o.holes?.(i, j)) continue; const a = id[i][j], b = id[i][j + 1], c = id[i + 1][j + 1], d = id[i + 1][j]; if (o.flip) m.tri(a, c, b).tri(a, d, c); else m.tri(a, b, c).tri(a, c, d) }
}
/**
 * Height of everything that lies flat on the ground and is walked or ridden on: a finger above the height grid, on which shoes and wheels stand. Where the
 * baked picture of the ground lies higher than that grid, the table in lifts.ts adds what is missing. Sheets need a point every 2 m.
 */
export const skin = (g: Gr, x: number, z: number) => g.base(x, z) + 0.022 + (LIFTS.get(Math.floor(x) + ',' + Math.floor(z)) ?? 0)
/** Lays a band over the ground: offsets are metres to the right of the way, `lift` is its height over the ground (per offset if it is a list). */
export function band(m: Mesher, g: Gr, path: readonly P[], offs: readonly number[], lift: number | readonly number[], step = 2.5) {
  grid(m, walk(path, step).map(([x, z, dx, dz]) => offs.map((o, j): V3 => { const X = x - dz * o, Z = z + dx * o; return [X, skin(g, X, Z) + (typeof lift === 'number' ? lift : lift[j]), Z] })))
}
/** Goes from (x, z) in direction (dx, dz) until the ground dips under height y; how far that is. */
export function reach(g: Gr, x: number, z: number, dx: number, dz: number, y: number, max = 60) { let a = 0; while (a < max && g.base(x + dx * a, z + dz * a) > y) a += 1; let lo = Math.max(0, a - 1), hi = a; for (let i = 0; i < 5; i++) { const c = (lo + hi) / 2; if (g.base(x + dx * c, z + dz * c) > y) lo = c; else hi = c } return hi }
/** Works in a frame whose origin is (x, y, z), its -z looking to compass heading h. */
export const on = (m: Mesher, x: number, y: number, z: number, h: number, f: () => void) => { m.push().move(x, y, z).turn(h); f(); m.pop() }

const GRANITE: Look = { tex: TEX.granite_rock, tri: true, rough: 0.92 }
/** Weathered boulder: a ball with dents and a flat side, lying partly in the ground. */
export function boulder(m: Mesher, x: number, y: number, z: number, r: readonly [number, number, number], seed: number, col = 0xa49a8a, n = 9, k = 6) {
  m.look({ ...GRANITE, col }); const R: V3[][] = []
  for (let i = 0; i <= k; i++) { const p = -Math.PI / 2 + Math.PI * i / k, c = Math.cos(p), s = Math.sin(p); R.push(Array.from({ length: n + 1 }, (_, j): V3 => { const t = (j % n) / n * 6.2832 + seed, w = i === 0 || i === k ? 1 : 0.8 + 0.36 * noise((j % n) * 0.9 + seed * 3, i * 0.9, seed) - 0.08 * Math.cos(t * 3 + seed); return [x + Math.cos(t) * c * r[0] * w, y + s * r[1] * (0.93 + 0.14 * rnd(seed + i)), z + Math.sin(t) * c * r[2] * w] })) }
  grid(m, R, { ring: true, flip: true, look: (i, j) => m.look({ ...GRANITE, col: mix(mix(col, 0x5d5348, 0.55), col, ease(0.15, 0.6, i / k) * (0.75 + 0.25 * rnd(i * 7 + j % n + seed))) }) })
}
/** One flat triangle with its own normal: broken stone has no soft edges. */
const chip = (m: Mesher, a: V3, b: V3, c: V3) => { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], u = c[0] - a[0], v = c[1] - a[1], w = c[2] - a[2], X = y * w - z * v, Y = z * u - x * w, Z = x * v - y * u; if (X * X + Y * Y + Z * Z < 1e-10) return; m.tri(m.v(a[0], a[1], a[2], X, Y, Z, a[0], a[2]), m.v(b[0], b[1], b[2], X, Y, Z, b[0], b[2]), m.v(c[0], c[1], c[2], X, Y, Z, c[0], c[2])) }
/**
 * Broken stone: a wedge with uneven corners, turned every way, each side in two facets, big ones with a ridge on top. `wet`: height under which it is dark from the
 * water, with a sharp line as on real stones. Ten to twenty triangles.
 */
export function stone(m: Mesher, x: number, y: number, z: number, r: number, seed: number, col: number, wet = -99) {
  const tone = mix(col, rnd(seed) > 0.5 ? 0xd9d2c2 : 0x6d665b, rnd(seed + 1) * 0.45), a = rnd(seed + 2) * 6.28, t = 0.75 * (rnd(seed + 6) - 0.5), u = 0.75 * (rnd(seed + 7) - 0.5), ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(t), st = Math.sin(t), cu = Math.cos(u), su = Math.sin(u), flat = 0.4 + 0.35 * rnd(seed + 5), slim = 0.6 + 0.35 * rnd(seed + 8)
  const turn = (X: number, Y: number, Z: number): V3 => { [X, Y] = [X * ct - Y * st, X * st + Y * ct]; [Z, Y] = [Z * cu - Y * su, Z * su + Y * cu]; return [x + ca * X - sa * Z, y + Y, z + sa * X + ca * Z] }
  const q = (i: number, sx: number, sy: number, sz: number): V3 => { const e = r * (0.66 + 0.5 * rnd(seed * 3 + i)), k = sy > 0 ? 0.5 + 0.45 * rnd(seed + i + 9) : 1; return turn(sx * e * k, sy * r * flat * (0.6 + 0.8 * rnd(seed + i + 4)), sz * e * k * slim) }
  const n = r < 0.3 ? 4 : 6, ring = (o: number, sy: number) => Array.from({ length: n }, (_, i) => { const w = -(i + 0.5 + 0.5 * (rnd(seed + i * 3 + 40) - 0.5)) / n * 6.283; return q(o + i, 1.3 * Math.cos(w), sy, 1.3 * Math.sin(w)) }), L = ring(0, -1), T = ring(10, 1), dry: Look = { ...GRANITE, col: tone }, dark: Look = { ...GRANITE, col: mix(tone, 0x2f2c22, 0.68), rough: 0.55 }
  const cut = (p: V3, w: V3): V3 => { const f = clamp((wet - p[1]) / (w[1] - p[1] || 1e-6)); return [p[0] + (w[0] - p[0]) * f, p[1] + (w[1] - p[1]) * f, p[2] + (w[2] - p[2]) * f] }, face = (A: V3, B: V3, C: V3, D: V3, i: number) => { if (rnd(seed + i * 5) > 0.5) { chip(m, A, B, C); chip(m, A, C, D) } else { chip(m, A, B, D); chip(m, B, C, D) } }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, lo = Math.min(L[i][1], L[j][1]), hi = Math.max(T[i][1], T[j][1]); if (lo >= wet) { m.look(dry); face(L[i], L[j], T[j], T[i], i) } else if (hi <= wet) { m.look(dark); face(L[i], L[j], T[j], T[i], i) } else { const P = cut(L[i], T[i]), Q = cut(L[j], T[j]); m.look(dark); face(L[i], L[j], Q, P, i); m.look(dry); face(P, Q, T[j], T[i], i) } }
  m.look(T.every(p => p[1] < wet) ? dark : dry); if (n === 4) { face(T[0], T[1], T[2], T[3], 9); return } const top = turn(r * 0.5 * (rnd(seed + 21) - 0.5), r * flat * (1.05 + 0.35 * rnd(seed + 22)), r * 0.5 * (rnd(seed + 23) - 0.5)); for (let i = 0; i < n; i++) chip(m, T[i], T[(i + 1) % n], top)
}
/** Lays a coarse grid of places over the ground with cells of about `size` metres, so close that no hump of the ground comes through. */
export function lay(m: Mesher, g: Gr, P: readonly (readonly P[])[], look: Look, lift = 0, size = 2, k = 1) {
  const n = P.length - 1, w = P[0].length - 1, len = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]), nv = Math.max(1, Math.ceil(Math.max(...P[0].map((_, j) => P.reduce((s, r, i) => i ? s + len(r[j], P[i - 1][j]) : 0, 0))) / size)), nu = Math.max(1, Math.ceil(Math.max(...P.map(r => r.reduce((s, q, j) => j ? s + len(q, r[j - 1]) : 0, 0))) / size))
  const at = (v: number, u: number): P => { const a = Math.min(n - 1, Math.floor(v * n)), b = Math.min(w - 1, Math.floor(u * w)), s = v * n - a, t = u * w - b, c = (q: 0 | 1) => (P[a][b][q] * (1 - t) + P[a][b + 1][q] * t) * (1 - s) + (P[a + 1][b][q] * (1 - t) + P[a + 1][b + 1][q] * t) * s; return [c(0), c(1)] }
  m.look(look); const R = Array.from({ length: nv + 1 }, (_, i) => Array.from({ length: nu + 1 }, (_, j): V3 => { const q = at(i / nv, j / nu); return [q[0], skin(g, ...q) + lift, q[1]] })); grid(m, R, { uv: (i, j) => [R[i][j][0] * k, R[i][j][2] * k] })
}
/** A point of the live water line: x, z, the direction to the land (nx, nz) and the metres along it. */
export interface Edge { x: number; z: number; nx: number; nz: number; d: number }
/** The water line as the game has it, found from the ground near a rough line that has the lake on its right hand. Smoothed over a few metres. */
export function coast(g: Gr, rough: readonly P[], step = 1.3, inland = 14): Edge[] {
  const y = level(g), W = walk(rough, step), smooth = (v: number[], n: number) => { for (let k = 0; k < n; k++) v = v.map((q, i) => (v[Math.max(0, i - 1)] + 2 * q + v[Math.min(v.length - 1, i + 1)]) / 4); return v }
  const nx = smooth(W.map(w => w[3]), 6), nz = smooth(W.map(w => -w[2]), 6), hit = W.map(([x, z], i) => { const l = Math.hypot(nx[i], nz[i]), a = nx[i] / l, b = nz[i] / l, t = inland - reach(g, x + a * inland, z + b * inland, -a, -b, y, inland + 16); return [x + a * t, z + b * t] })
  const X = smooth(hit.map(h => h[0]), 5), Z = smooth(hit.map(h => h[1]), 5); return X.map((x, i) => { const l = Math.hypot(nx[i], nz[i]); return { x, z: Z[i], nx: nx[i] / l, nz: nz[i] / l, d: W[i][4] } })
}
/** The point `o` metres inland of the water line. */
export const off = (e: Edge, o: number): P => [e.x + e.nx * o, e.z + e.nz * o]
/** A sheet that follows the coast; offsets are metres inland, listed from the land to the lake. */
export function shoreBand(m: Mesher, g: Gr, C: readonly Edge[], inland: readonly number[], lift: number | readonly number[], uv = 1) { grid(m, C.map(e => inland.map((o, j): V3 => { const p = off(e, o); return [p[0], skin(g, ...p) + (typeof lift === 'number' ? lift : lift[j]), p[1]] })), { uv: (i, j) => [(inland[0] - inland[j]) * uv, C[i].d * uv] }) }
/**
 * Hand-laid stone pitching from `wide` metres inland down to a little under the water, with ribs. It hugs the ground, a hand proud, so that wheels and
 * the water line stay where the ground has them.
 */
export function pitching(m: Mesher, g: Gr, C: readonly Edge[], o: { wide: number | ((e: Edge) => number); /** metres inland of the water line above which bare earth shows instead of stone */ earth?: (e: Edge) => number; /** metres inland of each row, from the crest down */ rows?: (w: number) => number[]; rib: number; ribCol: number; col?: number; ribW?: number; cells?: number; under?: number }) {
  const wide = typeof o.wide === 'number' ? () => o.wide as number : o.wide, at = (e: Edge, j: number) => { const w = wide(e); if (o.rows) return o.rows(w)[j]; return w - (w + (o.under ?? 1.7)) * j / n }
  const n = o.cells ?? 9, col = o.col ?? 0xb9b5a8, k0 = Math.round(C[0].d * 10), R = C.map((e, i) => Array.from({ length: n + 1 }, (_, j): V3 => { const t = at(e, j), p = off(e, t), q = i * 31 + j * 7 + k0; const x = p[0] + 0.12 * (rnd(q + 3) - 0.5), z = p[1] + 0.12 * (rnd(q + 5) - 0.5); return [x, skin(g, x, z) + (j === 0 ? -0.06 : 0.012 * rnd(q)), z] }))
  grid(m, R, { look: (i, j) => { const t = at(C[i], j), wet = 1 - ease(0.2, 1.7, t), q = rnd(i * 13 + j * 3 + k0); if (o.earth && t > o.earth(C[i]) + 0.8 * (q - 0.5)) { m.look({ tex: TEX.soil_red, tri: true, col: mix(0xa07a55, 0x7d6a45, q), rough: 0.98 }); return } m.look({ tex: TEX.stone_rubble, col: mix(mix(col, q > 0.5 ? 0xcdc7b6 : 0x928c7f, Math.abs(q - 0.5) * 0.9), 0x55533f, wet * 0.8), rough: 0.95, bump: 1, age: 0.6 }) }, uv: (i, j) => [(wide(C[i]) + 1.7) * j / n * 0.8, C[i].d * 0.8] })
  const w = (o.ribW ?? 0.3) / 2, u = 0.13; for (let i = 0; i + 1 < C.length; i++) { if (Math.floor(C[i].d / o.rib) === Math.floor(C[i + 1].d / o.rib)) continue; const e = C[i], dx = -e.nz * w, dz = e.nx * w, S: Look = { tex: TEX.plaster_stained, col: o.ribCol, rough: 0.9, age: 0.8 }
    const row = R[i].map((_, j): V3 => { const p = off(e, at(e, j)); return [p[0], g.base(...p) + (j ? 0.03 : -0.2), p[1]] }); for (let j = 0; j < n; j++) { const p = row[j], q = row[j + 1], c = (v: V3, s: number, h: number): V3 => [v[0] + dx * s, v[1] + h, v[2] + dz * s]; m.look(S).quad(c(p, 1, u), c(p, 0.28, u), c(q, 0.28, u), c(q, 1, u)).quad(c(p, -0.28, u), c(p, -1, u), c(q, -1, u), c(q, -0.28, u)); m.look({ col: 0x37342d, rough: 1 }).quad(c(p, 0.28, u - 0.05), c(p, -0.28, u - 0.05), c(q, -0.28, u - 0.05), c(q, 0.28, u - 0.05)); m.look(S).quad(c(p, 1, -0.1), c(p, 1, u), c(q, 1, u), c(q, 1, -0.1)).quad(c(p, -1, u), c(p, -1, -0.1), c(q, -1, -0.1), c(q, -1, u)) } }
}
/** Loose stones along a line, at the height of the ground, in four sizes: many small, few big. `under` sinks them; what the lake wets is dark. */
export function rubble(m: Mesher, g: Gr, path: readonly P[], o: { every: number; wide: number; r: number; seed: number; col?: number; under?: number }) {
  const wet = level(g) + 0.13; for (const [x, z, dx, dz, d] of walk(path, o.every)) { const k = d * 7.31 + o.seed, w = (rnd(k) - 0.5) * o.wide, X = x - dz * w + (rnd(k + 1) - 0.5) * o.every, Z = z + dx * w + (rnd(k + 2) - 0.5) * o.every, c = rnd(k + 3), r = o.r * (c < 0.36 ? 0.42 : c < 0.7 ? 0.72 : c < 0.91 ? 1.1 : 1.65) * (0.88 + 0.24 * rnd(k + 4)); stone(m, X, g.base(X, Z) + r * 0.12 - (o.under ?? 0), Z, r, k, o.col ?? 0xa9a294, wet) }
}
/** Fence of thin bars between posts: the bars are a cut pattern, posts and rails are solid. */
export function rail(m: Mesher, g: Gr, path: readonly P[], o: { h: number; gap: number; col: number; pitch?: number; fill?: number; mesh?: boolean; foot?: number; post?: number }) {
  const W = walk(path, o.gap), y = W.map(w => g.base(w[0], w[1]) + (o.foot ?? 0.02)), p = (o.post ?? 0.05) / 2, bars: Look = { tex: o.mesh ? PATTERN.mesh : PATTERN.bars, pitch: o.pitch ?? 0.11, fill: o.fill ?? 0.16, col: o.col, rough: 0.6, metal: 0.4 }
  for (let i = 0; i < W.length; i++) { const [x, z] = W[i]; m.look({ col: o.col, rough: 0.55, metal: 0.4 }).box(x, y[i] - 0.15, z, p * 2, o.h + 0.2, p * 2, 'b'); if (!i) continue
    const [a, b] = W[i - 1], q = y[i - 1]; for (const h of [0.14, o.h - 0.03]) m.bar([a, q + h, b], [x, y[i] + h, z], 0.022, 0.022, 3)
    m.look(bars, BUCKET.CUT).quad([a, q + 0.14, b], [x, y[i] + 0.14, z], [x, y[i] + o.h - 0.03, z], [a, q + o.h - 0.03, b]) }
}
/** Clipped hedge: a rounded loaf with a ragged skin of leaves; blocks with gaps as a list of [from, to] along the way. */
export function hedge(m: Mesher, g: Gr, path: readonly P[], o: { h: number; w: number; col: number; blocks?: readonly P[]; seed?: number; step?: number; lean?: boolean }) {
  // `lean`: only the dark heart of the hedge, the planted hedge of data/dossier/clear/durgam-lake.json has the leaves round it
  const all = walk(path, o.step ?? 0.8), L = all[all.length - 1][4], S = o.seed ?? 1, kw = o.lean ? 0.66 : 1, kh = o.lean ? 0.8 : 1, col = o.lean ? mix(o.col, 0x3f4a20, 0.45) : o.col
  for (const [a, b] of o.blocks ?? [[0, L]]) {
    const W = all.filter(w => w[4] >= a - 0.01 && w[4] <= b + 0.01); if (W.length < 2) continue
    const prof: P[] = o.lean ? [[-0.52, -0.1], [-0.55, 0.78], [-0.34, 1], [0.34, 1], [0.55, 0.78], [0.52, -0.1]] : [[-0.5, -0.1], [-0.56, 0.35], [-0.5, 0.82], [-0.34, 1], [0.34, 1], [0.5, 0.82], [0.56, 0.35], [0.5, -0.1]], n = prof.length, leaf = (i: number, j: number) => { const q = rnd(i * 17 + j * 5 + S); m.look({ tex: TEX.lawn, tri: true, col: mix(col, q > 0.55 ? 0xa8a43c : 0x3c5223, Math.abs(q - 0.5) * (j > 1 && j < n - 2 ? 0.7 : 1.1)), rough: 0.95, bump: 1 }) }
    const R = W.map(([x, z, dx, dz], i) => prof.map(([p, q], j): V3 => { const e = i === 0 || i === W.length - 1 ? 0.7 : 1, s = p * o.w * kw * e * (0.9 + 0.22 * rnd(i * 5 + j * 11 + S)), X = x - dz * s, Z = z + dx * s; return [X, g.base(x, z) + q * o.h * kh * (0.93 + 0.14 * rnd(i * 3 + j + S)) * e, Z] })); grid(m, R, { look: leaf })
    for (const [r, f] of [[R[0], false], [R[R.length - 1], true]] as const) { leaf(1, 0); const c = r.reduce((s, q) => [s[0] + q[0] / n, s[1] + q[1] / n, s[2] + q[2] / n], [0, 0, 0]) as unknown as V3; for (let j = 0; j < n; j++) { const q = r[(j + 1) % n]; f ? m.quad(c, r[j], q, q) : m.quad(c, q, r[j], r[j]) } }
  }
}
/** Street lamp of the lake walks: a grey post, a long high arm and a short low one on the other side, flat LED heads. h = heading of the long arm. */
export function lampPost(m: Mesher, x: number, y: number, z: number, h: number, H = 6.5, col = 0x8d9296, glow = 0.9) {
  on(m, x, y, z, h, () => { m.look({ tex: TEX.galvanised, col, rough: 0.5, metal: 0.5 }).box(0, -0.1, 0, 0.32, 0.22, 0.32).bar([0, 0, 0], [0, H, 0], 0.075, 0.05, 6); m.bar([0, H - 0.05, 0], [0, H + 0.28, -1.5], 0.03, 0.03, 5).bar([0, H - 1.5, 0], [0, H - 1.32, 0.8], 0.026, 0.026, 5)
    for (const [Y, Z, L] of [[H + 0.27, -1.72, 0.55], [H - 1.33, 1, 0.42]]) { m.look({ col: 0x5b6064, rough: 0.5, metal: 0.4 }).box(0, Y, Z, 0.2, 0.07, L); m.look({ col: 0xf4f2ea, rough: 0.3, glow }).quad([-0.08, Y - 0.004, Z - L * 0.42], [0.08, Y - 0.004, Z - L * 0.42], [0.08, Y - 0.004, Z + L * 0.42], [-0.08, Y - 0.004, Z + L * 0.42]) } })
}
/** Thin white garden lamp with a flat round head. */
export function gardenLamp(m: Mesher, x: number, y: number, z: number, H = 4.2, glow = 1) {
  m.look({ col: 0xdedfd9, rough: 0.5, metal: 0.2 }).bar([x, y - 0.1, z], [x, y + H, z], 0.05, 0.035, 5); m.look({ col: 0xb9bcb8, rough: 0.5 }).lathe(x, y + H + 0.02, z, [[0.24, 0.05], [0.2, 0.11], [0.02, 0.14]], 8); m.look({ col: 0xfff8e8, rough: 0.3, glow }).lathe(x, y + H - 0.1, z, [[0.02, 0], [0.2, 0.04], [0.22, 0.15]], 8)
}
/** Tall mast with a ring or a row of floodlights. */
export function mast(m: Mesher, x: number, y: number, z: number, H: number, heads: number, h: number) {
  m.look({ tex: TEX.concrete, col: 0xa9a69c }).box(x, y - 0.4, z, 0.9, 0.65, 0.9); m.look({ tex: TEX.galvanised, col: 0xb4b8ba, rough: 0.45, metal: 0.6 }).bar([x, y, z], [x, y + H, z], 0.17, 0.08, 8, true)
  on(m, x, y + H, z, h, () => { m.look({ tex: TEX.galvanised, col: 0x8f9496, metal: 0.5, rough: 0.5 }).box(0, -0.35, 0, heads * 0.55, 0.1, 0.1).box(0, -0.95, 0, heads * 0.45, 0.08, 0.08); for (let i = 0; i < heads; i++) { const X = (i - (heads - 1) / 2) * 0.55, Y = i % 2 ? -1 : -0.38; m.push().move(X, Y, -0.16).tilt(-28); m.look({ col: 0x4c5054, rough: 0.5, metal: 0.4 }).box(0, 0, 0, 0.4, 0.34, 0.16); m.look({ col: 0xfff6e2, rough: 0.2, glow: 1 }).quad([0.17, 0.03, -0.085], [-0.17, 0.03, -0.085], [-0.17, 0.31, -0.085], [0.17, 0.31, -0.085]); m.pop() } })
}
/** Granite or concrete bench with a back. */
export function bench(m: Mesher, x: number, y: number, z: number, h: number, w = 1.7, col = 0x9b948a) { on(m, x, y, z, h, () => { m.look({ tex: TEX.granite_clad, col, rough: 0.7 }).box(0, 0.4, 0, w, 0.08, 0.45).box(0, 0.52, 0.24, w, 0.42, 0.07); m.box(-w * 0.36, -0.1, 0.02, 0.12, 0.5, 0.38, 'bt').box(w * 0.36, -0.1, 0.02, 0.12, 0.5, 0.38, 'bt') }) }
