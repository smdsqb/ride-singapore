// Clips the asset pack does not have yet, made from what it has: a jog from the run (smaller steps), and a handful of one-shots (stumble,
// fall, get up, scold, selfie, sweep, help) posed by hand on top of the pack's own way of standing. A clip that the pack brings always wins.
// Pure: node can test it.
import type { ClipInfo, PackData, SkelInfo } from './pack.ts'
import { CL, ax, half, mul, rot, type Q, type V } from './standin.ts'
const H = (v: number) => { const s = v & 0x8000 ? -1 : 1, e = v >> 10 & 31, m = v & 1023; return s * (e ? 2 ** (e - 15) * (1 + m / 1024) : m * 2 ** -24) }, conj = (q: Q): Q => [-q[0], -q[1], -q[2], q[3]], unit = (q: Q): Q => { const l = Math.hypot(...q) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l] }
const lerp = (a: Q, b: Q, t: number): Q => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1; return unit([0, 1, 2, 3].map(k => a[k] * (1 - t) + b[k] * t * s) as Q) }
export const PARENTS = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 7, 9, 9, 11, 3, 13, 14, 14, 16, 16, 18, 0, 20, 21, 22, 0, 24, 25, 26, 0, 0, 0, 0]
interface Frame { local: Q[]; hip: V }
const joint = (s: SkelInfo, b: number): V => [s.rest[b * 3], s.rest[b * 3 + 1], s.rest[b * 3 + 2]]
/** One row of the animation texture as local rotations and the place of the hips. */
export function unpack(p: PackData, s: SkelInfo, row: number): Frame {
  const o = (s.row0 + row) * 256, g: Q[] = [], local: Q[] = [], up = s.parents ?? PARENTS; for (let b = 0; b < 32; b++) { g[b] = unit([0, 1, 2, 3].map(k => H(p.anim[o + b * 8 + k])) as Q); local[b] = b ? unit(mul(conj(g[up[b]]), g[b])) : g[0] }
  const d = [0, 1, 2, 3].map(k => H(p.anim[o + 4 + k])) as Q, t = mul(d, conj(g[0])), j = rot(g[0], joint(s, 0)); return { local, hip: [2 * t[0] + j[0], 2 * t[1] + j[1], 2 * t[2] + j[2]] }
}
/** Places of all joints and their world rotations. */
export function pose(s: SkelInfo, f: Frame) { const g: Q[] = [], at: V[] = []; for (let b = 0; b < 32; b++) { const a = (s.parents ?? PARENTS)[b]; if (a < 0) { g[b] = f.local[b]; at[b] = f.hip; continue } const J = joint(s, b), K = joint(s, a), r = rot(g[a], [J[0] - K[0], J[1] - K[1], J[2] - K[2]]); at[b] = [at[a][0] + r[0], at[a][1] + r[1], at[a][2] + r[2]]; g[b] = unit(mul(g[a], f.local[b])) } return { g, at } }
function pack(s: SkelInfo, frames: Frame[]) { const out = new Uint16Array(frames.length * 256), last: Q[] = []; frames.forEach((f, k) => { const { g, at } = pose(s, f); for (let b = 0; b < 32; b++) { let q = g[b]; const l = last[b]; if (l && l[0] * q[0] + l[1] * q[1] + l[2] * q[2] + l[3] * q[3] < 0) q = [-q[0], -q[1], -q[2], -q[3]]; last[b] = q; const j = rot(q, joint(s, b)), d = mul([(at[b][0] - j[0]) / 2, (at[b][1] - j[1]) / 2, (at[b][2] - j[2]) / 2, 0], q); for (let c = 0; c < 4; c++) { out[k * 256 + b * 8 + c] = half(q[c]); out[k * 256 + b * 8 + 4 + c] = half(d[c]) } } }); return out }
const clip = (s: SkelInfo, n: string) => s.clips.find(c => c.name === n)
/** How far the soles are above the ground: the lower of ankle and toe joint against their height at rest. */
const sole = (s: SkelInfo, at: V[], side: 0 | 1) => Math.min(at[22 + side * 4][1] - s.rest[(22 + side * 4) * 3 + 1], at[23 + side * 4][1] - s.rest[(23 + side * 4) * 3 + 1])
function jog(p: PackData, s: SkelInfo): { frames: Frame[]; info: Omit<ClipInfo, 'row0'> } | null {
  const c = clip(s, 'run'); if (!c) return null; const F: Frame[] = []; for (let k = 0; k <= c.n; k++) F.push(unpack(p, s, c.row0 + k)); const mean: Q[] = [], hip = F.slice(0, c.n).reduce((a, f) => a + f.hip[1], 0) / c.n
  for (let b = 0; b < 32; b++) { let m = F[0].local[b]; for (let k = 1; k < c.n; k++) m = lerp(m, F[k].local[b], 1 / (k + 1)); mean[b] = m }
  const out = F.map((f): Frame => ({ local: f.local.map((q, b) => lerp(mean[b], q, b === 20 || b === 24 ? 0.55 : b === 21 || b === 25 ? 0.72 : b < 20 ? 0.7 : 0.75)), hip: [f.hip[0], hip + (f.hip[1] - hip) * 0.7, f.hip[2]] })), P = out.map(f => pose(s, f).at); let low = 1e9; for (const at of P) low = Math.min(low, sole(s, at, 0), sole(s, at, 1)); for (const f of out) f.hip[1] -= low
  // the feet must not slide: ground speed is how fast the planted foot goes back
  let v = 0, w = 0; for (let k = 0; k < c.n; k++) for (const q of [0, 1] as const) { const h = sole(s, P[k], q) - low; if (h < 0.03) { v += (P[k + 1][23 + q * 4][2] - P[k][23 + q * 4][2]) * c.n / c.dur; w++ } } return { frames: out, info: { name: 'jog', n: c.n, speed: w ? v / w : 2.5, loop: true, dur: c.dur } }
}
/** Puts a new clip behind the others of one skeleton; the rows of the skeletons after it move up. */
function insert(p: PackData, i: number, frames: Frame[], info: Omit<ClipInfo, 'row0'>): PackData {
  const s = p.skels[i], at = Math.max(...s.clips.map(q => q.row0 + q.n + (q.loop ? 1 : 0))), rows = pack(s, frames), cut = (s.row0 + at) * 256, anim = new Uint16Array(p.anim.length + rows.length); anim.set(p.anim.subarray(0, cut)); anim.set(rows, cut); anim.set(p.anim.subarray(cut), cut + rows.length)
  return { ...p, anim, rows: p.rows + frames.length, skels: p.skels.map((q, k) => k === i ? { ...q, clips: [...q.clips, { ...info, row0: at }] } : q.row0 > s.row0 ? { ...q, row0: q.row0 + frames.length } : q) }
}
/** Adds `wake` to an animal that sleeps on its side: the body stays down, neck and head come up and level, as when a dog looks who is there. */
export function wake(p: PackData, id: string): PackData {
  const i = p.skels.findIndex(s => s.name === id), s = p.skels[i], c = s && clip(s, 'sleep'); if (!c || clip(s, 'wake')) return p; const aim: Record<number, Q> = { 3: ax(0, 30), 4: ax(0, 25), 5: ax(0, 4) }, par = s.parents ?? PARENTS
  return insert(p, i, Array.from({ length: c.n + 1 }, (_, k) => { const f = unpack(p, s, c.row0 + k), g = pose(s, f).g, local = f.local.slice(); for (const b of [3, 4, 5]) g[b] = lerp(g[b], aim[b], 0.92); for (const b of [3, 4, 5]) local[b] = unit(mul(conj(g[par[b]]), g[b])); return { local, hip: f.hip } }), { name: 'wake', n: c.n, speed: 0, loop: true, dur: c.dur })
}
/** Where the neck of an animal is in a clip, seen from above: the point its head turns about. */
export function neckAt(p: PackData, s: SkelInfo, c: ClipInfo): [number, number] { if (!s.parents) return [s.rest[12], s.rest[14]]; const a = pose(s, unpack(p, s, c.row0)).at[4]; return [a[0], a[2]] }
/** Adds a `run` to an animal that can only trot: the same gait with longer steps. `toes` are its four foot bones. */
export function lope(p: PackData, id: string, toes: number[], reach = 1.55, quick = 0.86): PackData {
  const i = p.skels.findIndex(s => s.name === id), s = p.skels[i], c = s && clip(s, 'trot'); if (!c || clip(s, 'run')) return p; const F: Frame[] = [], mean: Q[] = []; for (let k = 0; k <= c.n; k++) F.push(unpack(p, s, c.row0 + k))
  for (let b = 0; b < 32; b++) { let m = F[0].local[b]; for (let k = 1; k < c.n; k++) m = lerp(m, F[k].local[b], 1 / (k + 1)); mean[b] = m }
  const out = F.map((f): Frame => ({ local: f.local.map((q, b) => lerp(mean[b], q, b < 3 ? 1.2 : b < 13 ? 1.1 : reach)), hip: [f.hip[0], f.hip[1], f.hip[2]] })), P = out.map(f => pose(s, f).at), rest = (b: number) => s.rest[b * 3 + 1]
  let low = 1e9; for (const at of P) for (const t of toes) low = Math.min(low, at[t][1] - rest(t)); for (const f of out) f.hip[1] -= low
  let v = 0, w = 0; for (let k = 0; k < c.n; k++) for (const t of toes) if (P[k][t][1] - rest(t) - low < 0.03) { v += (P[k + 1][t][2] - P[k][t][2]) * c.n / (c.dur * quick); w++ }
  return insert(p, i, out, { name: 'run', n: c.n, speed: w ? v / w : c.speed * reach, loop: true, dur: c.dur * quick })
}
/** The hand-made poses count from arms that hang straight; the pack's rest pose has them a little forward and out. */
function byHand(p: PackData, s: SkelInfo, name: string): { frames: Frame[]; info: Omit<ClipInfo, 'row0'> } | null {
  const src = CL.find(c => c[0] === name), idle = clip(s, 'idle'); if (!src || !idle) return null; const base = unpack(p, s, idle.row0), n = src[1], loop = !!src[3], out: Frame[] = [], flat = name === 'fall' || name === 'down' || name === 'getup'
  const bend = (u: number) => { const a = joint(s, u + 2), b = joint(s, u + 4); return Math.atan2(a[2] - b[2], a[1] - b[1]) * 180 / Math.PI }, up = (u: number) => { const a = joint(s, u), b = joint(s, u + 2); return Math.atan2(b[0] - a[0], a[1] - b[1]) * 180 / Math.PI }
  for (let k = 0; k <= n; k++) {
    const q = src[4](loop ? (k % n) / n : Math.min(k, n - 1) / (n - 1)), local = base.local.map((l, b) => { const m = q.r[b]; if (!m) return l; if (b === 9 || b === 16) return unit(mul(m, ax(0, -bend(b - 2)))); if (b === 7 || b === 14) return unit(mul(m, ax(2, -up(b) * 0.55))); return b >= 20 && b < 28 || b === 0 ? unit(mul(m, l)) : unit(mul(l, m)) })
    const L = local[20], R = local[24]; for (let b = 28; b < 32; b++) local[b] = lerp([0, 0, 0, 1], lerp(L, R, b === 30 ? 0.15 : b === 31 ? 0.85 : 0.5), 0.75)
    const drop = flat ? (q.y ?? 0) / 0.82 * (base.hip[1] - 0.13) : (q.y ?? 0); out.push({ local, hip: [base.hip[0], base.hip[1] + drop, base.hip[2]] })
  }
  if (!flat) for (const f of out) { const at = pose(s, f).at, low = Math.min(sole(s, at, 0), sole(s, at, 1)); f.hip[1] -= low } return { frames: out, info: { name, n, speed: 0, loop, dur: loop ? n / 30 : (n - 1) / 30 } }
}
// ---- work with the hands: both wrists are told where to be, the arms follow
/** Rotation that carries two directions at right angles at rest into two others. */
const turnTo = (a: V, b: V, a2: V, b2: V): Q => {
  const X = (p: V, q: V): V => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], c = X(a, b), c2 = X(a2, b2), m = [0, 1, 2].map(i => [0, 1, 2].map(j => a2[i] * a[j] + b2[i] * b[j] + c2[i] * c[j])), t = m[0][0] + m[1][1] + m[2][2]
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; return unit([(m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s, s / 4]) } const i = m[0][0] > m[1][1] && m[0][0] > m[2][2] ? 0 : m[1][1] > m[2][2] ? 1 : 2, j = (i + 1) % 3, k = (i + 2) % 3, s = Math.sqrt(1 + m[i][i] - m[j][j] - m[k][k]) * 2, q: Q = [0, 0, 0, (m[k][j] - m[j][k]) / s]; q[i] = s / 4; q[j] = (m[j][i] + m[i][j]) / s; q[k] = (m[k][i] + m[i][k]) / s; return unit(q)
}
const N3 = (v: V): V => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l] }, D3 = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], off = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], square = (v: V, n: V): V => { const d = D3(v, n); return N3([v[0] - n[0] * d, v[1] - n[1] * d, v[2] - n[2] * d]) }
/** Puts a wrist at a point: the elbow hangs down and a little out. `u` is the upper arm bone, 7 left or 14 right. */
function reach(s: SkelInfo, f: Frame, u: 7 | 14, to: V) {
  const P = pose(s, f), up = u - 1, A = P.at[u], a = joint(s, u), e = joint(s, u + 2), w = joint(s, u + 4), r1 = N3(off(e, a)), r2 = N3(off(w, e)), l1 = Math.hypot(...off(e, a)), l2 = Math.hypot(...off(w, e)), d0 = off(to, A), L = Math.min(l1 + l2 - 0.012, Math.max(0.12, Math.hypot(...d0))), d = N3(d0), out = u === 7 ? -1 : 1
  const h = (l1 * l1 + L * L - l2 * l2) / (2 * L), r = Math.sqrt(Math.max(0, l1 * l1 - h * h)), pole = square([out * 0.45, -1, 0.3], d), E: V = [A[0] + d[0] * h + pole[0] * r, A[1] + d[1] * h + pole[1] * r, A[2] + d[2] * h + pole[2] * r], W: V = [A[0] + d[0] * L, A[1] + d[1] * L, A[2] + d[2] * L]
  const d1 = N3(off(E, A)), d2 = N3(off(W, E)), hinge = N3([d1[1] * d2[2] - d1[2] * d2[1], d1[2] * d2[0] - d1[0] * d2[2], d1[0] * d2[1] - d1[1] * d2[0]]), k: V = hinge[0] < 0 ? [-hinge[0], -hinge[1], -hinge[2]] : hinge // the elbow's own axis lies across the body at rest
  const g1 = turnTo(r1, square([1, 0, 0], r1), d1, square(k, d1)), g2 = turnTo(r2, square([1, 0, 0], r2), d2, square(k, d2)), one: Q = [0, 0, 0, 1]
  f.local[u] = unit(mul(conj(P.g[up]), g1)); f.local[u + 1] = one; f.local[u + 2] = unit(mul(conj(g1), g2)); f.local[u + 3] = one; f.local[u + 4] = one; f.local[u + 5] = ax(0, 48)
}
const ease = (a: number, b: number, t: number) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t) }, mix3 = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
/** Heights for somebody 1.7 m tall behind a counter of 0.9 m. Left wrist, right wrist, how far the back and the head bend. */
export const WORK: Record<string, { n: number; dur: number; loop: boolean; /** the clip underneath, idle if none */ from?: string; f: (t: number) => { L?: V; R: V; back: number; head: number } }> = {
  /** listening with the glass held in front of the belly */
  hold: { n: 60, dur: 8, loop: true, from: 'listen', f: t => ({ R: [0.13, 1.1 + 0.012 * Math.sin(Math.PI * 2 * t), -0.27], back: 0, head: 0 }) },
  /** the kettle goes up while the tea runs down into the glass, then the glass is put down and the next one taken */
  pour: { n: 60, dur: 5.6, loop: true, f: t => { const u = ease(0.1, 0.3, t) - ease(0.62, 0.76, t), g = ease(0.72, 0.84, t) - ease(0.88, 1, t); return { R: mix3([0.1, 1.2, -0.37], [0.17, 1.5, -0.4], u), L: mix3([-0.05, 1.05, -0.4], [-0.27, 1.01, -0.5], g), back: 3 + 4 * g, head: 16 - 8 * u } } },
  /** something is put on the counter in front of the customer */
  give: { n: 22, dur: 1.9, loop: false, f: t => { const u = ease(0.05, 0.4, t) - ease(0.6, 1, t); return { R: mix3([0.1, 1.14, -0.36], [0.05, 1.12, -0.62], u), L: [-0.2, 1.0, -0.36], back: 3 + 9 * u, head: 9 - 4 * u } } },
  /** a parcel is filled, folded and tied */
  pack: { n: 60, dur: 5.2, loop: true, f: t => { const a = Math.PI * 2 * t, fill = 1 - ease(0.42, 0.52, t) + ease(0.94, 1, t), s = Math.sin(a * 3); return { R: [0.12 + 0.15 * fill * Math.max(0, s), 1.06 + 0.07 * Math.abs(Math.sin(a * 3)) * fill + 0.02 * s * (1 - fill), -0.42 - 0.05 * fill * Math.max(0, s)], L: [-0.11 + 0.02 * Math.sin(a * 2), 1.05 + 0.015 * (1 - fill) * Math.sin(a * 6), -0.41], back: 5, head: 20 } } },
}
function work(p: PackData, s: SkelInfo, name: string): ReturnType<typeof jog> {
  const W = WORK[name], idle = W && (clip(s, W.from ?? 'idle') ?? clip(s, 'idle')); if (!idle || !W) return null; const k = s.height / 1.7, frames: Frame[] = []
  for (let i = 0; i <= W.n; i++) { const t = W.loop ? (i % W.n) / W.n : Math.min(1, i / (W.n - 1)), q = W.f(t), f = unpack(p, s, idle.row0 + Math.round(t * idle.n) % idle.n); f.local[1] = unit(mul(f.local[1], ax(0, -q.back))); f.local[5] = unit(mul(f.local[5], ax(0, -q.head))); for (const [u, to] of [[7, q.L], [14, q.R]] as const) if (to) reach(s, f, u, [to[0] * k, to[1] * k, to[2] * k]); frames.push(f) }
  return { frames, info: { name, n: W.n, speed: 0, loop: W.loop, dur: W.dur } }
}
/** A clip of the pack with the right arm held still in another place: for umbrellas. */
function armed(p: PackData, s: SkelInfo, name: string, from: string): ReturnType<typeof jog> {
  const c = clip(s, from) ?? clip(s, 'walk'), idle = clip(s, 'idle'); if (!c || !idle) return null; const out: Frame[] = [], el = joint(s, 16), wr = joint(s, 18), fwd = Math.atan2(el[2] - wr[2], el[1] - wr[1]) * 180 / Math.PI, base = unpack(p, s, idle.row0)
  for (let k = 0; k <= c.n; k++) { const f = unpack(p, s, c.row0 + k), sway = 2 * Math.sin(Math.PI * 4 * k / c.n); f.local[13] = base.local[13]; f.local[14] = unit(mul(ax(2, -8), ax(0, 16 + sway))); f.local[15] = [0, 0, 0, 1]; f.local[16] = unit(mul(ax(2, -10), ax(0, 104 - fwd))); f.local[17] = [0, 0, 0, 1]; f.local[18] = ax(0, -14); f.local[19] = ax(0, 55); out.push(f) }
  return { frames: out, info: { name, n: c.n, speed: c.speed, loop: true, dur: c.dur } }
}
/** One-shots that travel (a trip, a fall) are played on the spot; where the hips went is kept as `path` and the simulation moves the person along
 * it, so that walls, kerbs and other people count and the clip that follows starts in the right place. */
const TRAVEL = ['stumble', 'fall', 'down', 'getup', 'jump_back']
function settle(p: PackData, s: SkelInfo, c: ClipInfo, rows: Uint16Array) {
  const n = c.n, P = new Float32Array(n * 2), last = c.loop ? n + 1 : n; for (let k = 0; k < last; k++) {
    const h = unpack(p, s, c.row0 + k).hip, o = (c.row0 + k) * 256; if (k < n) { P[k * 2] = h[0]; P[k * 2 + 1] = h[2] }
    for (let b = 0; b < 32; b++) { const q = o + b * 8, g = [0, 1, 2, 3].map(e => H(rows[q + e])) as Q, d = mul([-h[0] / 2, 0, -h[2] / 2, 0], g); for (let e = 0; e < 4; e++) rows[q + 4 + e] = half(H(rows[q + 4 + e]) + d[e]) }
  }
  if (c.name === 'down') return c; return { ...c, path: P }
}
/**
 * The recorded jog, made fit for a crowd. One arm goes up past the shoulder, which everybody would do in the same way, so the arms swing less. The standing foot
 * hangs up to 6 cm over the ground (women), so the hips come down until it touches; in the air between two steps the drop runs from one step to the next. Returns
 * the ground speed of the planted foot.
 */
function calm(p: PackData, s: SkelInfo, c: ClipInfo, rows: Uint16Array, keep = 0.55): ClipInfo {
  const n = c.n, F: Frame[] = [], mean: Q[] = [], drop = new Float32Array(n).fill(NaN), v: number[] = []; for (let k = 0; k <= n; k++) F.push(unpack(p, s, c.row0 + k)); const P = F.map(f => pose(s, f).at)
  for (let b = 6; b < 20; b++) { let m = F[0].local[b]; for (let k = 1; k < n; k++) m = lerp(m, F[k].local[b], 1 / (k + 1)); mean[b] = m }
  for (let k = 0; k < n; k++) for (const q of [0, 1] as const) { const h = sole(s, P[k], q), u = (P[k + 1][23 + q * 4][2] - P[k][23 + q * 4][2]) * n / c.dur; if (h < 0.075 && u > c.speed * 0.65) { v.push(u); drop[k] = Number.isNaN(drop[k]) ? h : Math.min(drop[k], h) } }
  if (!v.length) return c; const get = (k: number, d: number) => { let m = 1; while (Number.isNaN(drop[(k + d * m + n * m) % n])) m++; return [drop[(k + d * m + n * m) % n], m] }, full = drop.map((q, k) => { if (!Number.isNaN(q)) return q; const [a, i] = get(k, -1), [b, j] = get(k, 1); return (a * j + b * i) / (i + j) })
  rows.set(pack(s, F.map((f, k): Frame => ({ hip: [f.hip[0], f.hip[1] - full[k % n], f.hip[2]], local: f.local.map((q, b) => mean[b] ? lerp(mean[b], q, keep) : q) }))), c.row0 * 256)
  v.sort((a, b) => a - b); return { ...c, speed: v[v.length >> 1] }
}
export const WANTED = ['stumble', 'fall', 'down', 'getup', 'angry', 'selfie', 'sweep', 'help']
export function extra(p: PackData): PackData {
  const parts: Uint16Array[] = [], skels: SkelInfo[] = []; let rows = 0
  for (const s of p.skels) { // a skeleton's rows must stay together, so each is copied with its new clips behind it
    const end = Math.max(...s.clips.map(c => c.row0 + c.n + (c.loop ? 1 : 0))), old = p.anim.slice(s.row0 * 256, (s.row0 + end) * 256), clips = s.clips.map(c => TRAVEL.includes(c.name) ? settle(p, s, c, old) : c.name === 'jog' ? calm(p, s, c, old) : c), t: SkelInfo = { ...s, row0: rows, clips }; parts.push(old); let at = end
    const add = (r: ReturnType<typeof jog>) => { if (!r) return; parts.push(pack(s, r.frames)); clips.push({ ...r.info, row0: at }); at += r.frames.length }
    if (!clip(s, 'jog')) add(jog(p, s)); for (const n of WANTED) if (!clip(s, n)) add(byHand(p, s, n)); for (const n of Object.keys(WORK)) if (!clip(s, n)) add(work(p, s, n)); if (!clip(s, 'umbrella')) add(armed(p, s, 'umbrella', 'idle')); if (!clip(s, 'umbrella_walk')) add(armed(p, s, 'umbrella_walk', s.name === 'f' ? 'walk_f' : 'walk')); rows += at; skels.push(t)
  }
  const anim = new Uint16Array(rows * 256); let o = 0; for (const a of parts) { anim.set(a, o); o += a.length } return { ...p, anim, rows, skels }
}
