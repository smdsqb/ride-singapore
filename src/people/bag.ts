// What lies on the cloth and has to follow it: the office backpack with its straps, and the lanyard with the card. Points are cast onto the finest mesh
// of the body and take the bone weights of the cloth they touch, so nothing stands off the chest or sinks into it when the shoulders move. Pure.
import type { MeshInfo, PackData } from './pack.ts'
import type { V } from './standin.ts'
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a: V) => Math.hypot(...a), norm = (a: V): V => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
/** Four bones and their weights, packed as in the vertices of the pack. */
export type Skin = [number, number]
export interface Touch { p: V; n: V; skin: Skin }
/** The part of the workbench of gear.ts that is needed here. */
export interface Sewing { skin: Skin | null; put(p: V, n: V, zone: number, col: number): number; index: number[]; quad(a: V, b: V, c: V, d: V, zone: number, col: number): void }
/** Shirt, collar and neck of one body in the rest pose, to be touched by rays. Hair, head, lower arms and hands are left out. */
export class Cloth {
  /** a woman's body: narrower straps */ slim: boolean
  private P = new Float64Array(0); private S: Skin[] = []; private T: number[] = []
  constructor(p: PackData, m: MeshInfo, y0: number, y1: number) {
    this.slim = m.tags.includes('f'); const l = m.lods[0], at: V[] = [], bad = new Set([5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19]), no: boolean[] = []
    for (let v = l.v0; v < l.v0 + l.nv; v++) { const o = v * 6, a = p.verts[o], b = p.verts[o + 1], j = p.verts[o + 4], w = p.verts[o + 5], y = (a >>> 16) / 65535 * m.bsize[1] + m.bmin[1]; let best = 0; for (let q = 1; q < 4; q++) if ((w >>> q * 8 & 255) > (w >>> best * 8 & 255)) best = q; at.push([(a & 65535) / 65535 * m.bsize[0] + m.bmin[0], y, (b & 65535) / 65535 * m.bsize[2] + m.bmin[2]]); this.S.push([j, w]); no.push(y < y0 || y > y1 || (b >>> 16 & 15) === 4 || bad.has(j >>> best * 8 & 255)) }
    this.P = Float64Array.from(at.flat()); for (let t = 0; t < l.ni; t += 3) { const a = p.index[l.i0 + t], b = p.index[l.i0 + t + 1], c = p.index[l.i0 + t + 2]; if (!no[a] && !no[b] && !no[c]) this.T.push(a, b, c) }
  }
  /** First cloth met from o along d (unit). Runs over every triangle some 20,000 times at the start, so it makes nothing on the way: with small arrays it left 400 MB of rubbish. */
  cast(o: V, d: V): Touch | null {
    const P = this.P, T = this.T, [ox, oy, oz] = o, [dx, dy, dz] = d; let best = 1e9, at = -1, bu = 0, bv = 0
    for (let t = 0; t < T.length; t += 3) {
      const i = T[t] * 3, j = T[t + 1] * 3, k3 = T[t + 2] * 3, ax = P[i], ay = P[i + 1], az = P[i + 2], ex = P[j] - ax, ey = P[j + 1] - ay, ez = P[j + 2] - az, fx = P[k3] - ax, fy = P[k3 + 1] - ay, fz = P[k3 + 2] - az
      const hx = dy * fz - dz * fy, hy = dz * fx - dx * fz, hz = dx * fy - dy * fx, k = ex * hx + ey * hy + ez * hz; if (Math.abs(k) < 1e-12) continue
      const sx = ox - ax, sy = oy - ay, sz = oz - az, u = (sx * hx + sy * hy + sz * hz) / k; if (u < 0 || u > 1) continue
      const qx = sy * ez - sz * ey, qy = sz * ex - sx * ez, qz = sx * ey - sy * ex, v = (dx * qx + dy * qy + dz * qz) / k; if (v < 0 || u + v > 1) continue
      const r = (fx * qx + fy * qy + fz * qz) / k; if (r < 0 || r >= best) continue; best = r; at = t; bu = u; bv = v
    }
    if (at < 0) return null; const p = (n: number): V => [P[n * 3], P[n * 3 + 1], P[n * 3 + 2]], a = p(T[at]); let n = norm(cross(sub(p(T[at + 1]), a), sub(p(T[at + 2]), a))); if (n[0] * d[0] + n[1] * d[1] + n[2] * d[2] > 0) n = [-n[0], -n[1], -n[2]]
    return { p: add(o, d, best), n, skin: this.S[bu > 0.5 ? T[at + 1] : bv > 0.5 ? T[at + 2] : T[at]] }
  }
  front(x: number, y: number) { return this.cast([x, y, -0.8], [0, 0, 1]) }
  back(x: number, y: number) { return this.cast([x, y, 0.8], [0, 0, -1]) }
  top(x: number, z: number) { return this.cast([x, 2.2, z], [0, -1, 0]) }
  /** Round the trunk: a = 0 in front, 90 degrees at the side of sign q. */
  round(q: number, a: number, y: number, z = 0) { const d: V = [Math.sin(a) * q, 0, -Math.cos(a)]; return this.cast([d[0] * 0.8, y, z + d[2] * 0.8], [-d[0], 0, -d[2]]) }
}
/** Pulls a band tight: it spans hollows in a straight line instead of dipping into them, and its ends stay where they are. */
export function taut(l: Touch[], n = 6) { for (let k = 0; k < n; k++) for (let i = 1; i + 1 < l.length; i++) { const q = l[i], a = l[i - 1].p, c = l[i + 1].p, u = len(sub(q.p, a)), v = len(sub(c, q.p)), m = add(a, sub(c, a), u / (u + v)), d = sub(m, q.p), out = d[0] * q.n[0] + d[1] * q.n[1] + d[2] * q.n[2]; if (out > 0) q.p = add(q.p, q.n, out); q.n = norm(add(add(q.n, l[i - 1].n, 0.25), l[i + 1].n, 0.25)) } }
/** A band laid along the points: half width w each, `thick` for padded ones (bevelled edges). */
export function ribbon(b: Sewing, l: (Touch & { w: number })[], zone: number, col: number, thick = 0) {
  let last: number[] = []; const was = b.skin
  l.forEach((q, i) => { const t = norm(sub(l[Math.min(l.length - 1, i + 1)].p, l[Math.max(0, i - 1)].p)), s = norm(cross(t, q.n)), cur: number[] = []; b.skin = q.skin
    for (const [k, h] of thick ? [[-1, 0], [-0.72, thick], [0.72, thick], [1, 0]] : [[-1, 0], [1, 0]]) cur.push(b.put(add(add(q.p, s, k * q.w), q.n, h), thick ? norm(add(q.n, s, k * (h ? 0.35 : 1.6))) : q.n, zone, col))
    if (i) for (let k = 0; k + 1 < cur.length; k++) b.index.push(last[k], cur[k], cur[k + 1], last[k], cur[k + 1], last[k + 1]); last = cur })
  b.skin = was
}
/**
 * A soft office backpack, 45 x 30 x 14 cm: fuller below, a fold where the content ends, front pocket, zips, bottle in the side net, grab loop, padded
 * straps over the shoulders that thin out to webbing and run back under the arms. guess: shape after the usual ones, no maker's model.
 */
export function backpack(b: Sewing, c: Cloth, J: (b: number) => V, coarse: boolean, k: number) {
  const zs = J(7)[2], sh = c.top(0.09, zs)?.p[1] ?? J(7)[1] + 0.06, y1 = sh - 0.035, H = 0.45, y0 = y1 - H, zAt = (y: number) => Math.max(...[-0.09, -0.045, 0, 0.045, 0.09].map(x => c.back(x, y)?.p[2] ?? -1))
  // the back panel is a plane that touches the upper and the lower back
  const S = [0.08, 0.2, 0.32, 0.45, 0.6, 0.75, 0.88].map(v => [v, zAt(y0 + v * H)]).filter(q => q[1] > -0.5), hi = Math.max(...S.filter(q => q[0] > 0.55).map(q => q[1])), lo = Math.max(...S.filter(q => q[0] < 0.4).map(q => q[1])), rise = Math.max(-0.1, Math.min(0.12, (hi - lo) / 0.55)), off = Math.max(...S.map(q => q[1] - rise * q[0])) + 0.002
  const U = norm([0, H, rise]), N: V = [0, -U[2], U[1]], O: V = [0, y0, off], P = (x: number, v: number, d: number): V => add(add([x, O[1], O[2]], U, v * H), N, d)
  // height, half width, depth, shade
  const R: [number, number, number, number][] = coarse ? [[0, 0.115, 0.07, 0xc4c4c4], [0.09, 0.149, 0.135, 0xffffff], [0.36, 0.15, 0.142, 0xffffff], [0.52, 0.146, 0.112, 0xd0d0d0], [0.8, 0.142, 0.088, 0xffffff], [1, 0.09, 0.03, 0xe6e6e6]]
    : [[0, 0.105, 0.055, 0xb0b0b0], [0.025, 0.138, 0.1, 0xd8d8d8], [0.09, 0.149, 0.134, 0xffffff], [0.22, 0.152, 0.146, 0xffffff], [0.37, 0.15, 0.14, 0xf6f6f6], [0.47, 0.147, 0.12, 0xdadada], [0.51, 0.145, 0.111, 0xb4b4b4], [0.56, 0.147, 0.114, 0xf0f0f0], [0.7, 0.146, 0.102, 0xffffff], [0.84, 0.139, 0.08, 0xffffff], [0.93, 0.122, 0.058, 0xf4f4f4], [0.98, 0.092, 0.036, 0xe2e2e2], [1, 0.055, 0.018, 0xd0d0d0]]
  const K = coarse ? 8 : 16, pw = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e, soft = (x: number, v: number) => coarse ? 0 : 0.0035 * Math.sin(v * 17 + x * 21 + k) + 0.002 * Math.sin(v * 31 - x * 40), T = (j: number) => Math.PI * 2 * j / K
  const at = (r: number, j: number): Touch => { const [v, w, d] = R[r], cs = Math.cos(T(j)), sn = Math.sin(T(j)), x = w * pw(cs, 0.5), a = R[Math.max(0, r - 1)], e = R[Math.min(R.length - 1, r + 1)], h = (e[0] - a[0]) * H, nx = pw(cs, 1.5) / w, nd = pw(sn, 1.5) / (d / 2), l = Math.hypot(nx, nd), up = ((a[1] - e[1]) * Math.abs(nx) / l + (a[2] - e[2]) * Math.max(0, nd) / l) / h; return { p: P(x, v, d / 2 * (1 + pw(sn, 0.5)) + (sn > 0.3 ? soft(x, v) : 0)), n: norm(add(add([nx / l, 0, 0], N, nd / l), U, up)), skin: [3, 255] } }
  let last: number[] = []; R.forEach((q, r) => { const cur: number[] = []; for (let j = 0; j < K; j++) { const t = at(r, j); cur.push(b.put(t.p, t.n, 6, q[3])) } if (r) for (let j = 0; j < K; j++) { const e = (j + 1) % K; b.index.push(last[j], cur[j], cur[e], last[j], cur[e], last[e]) } last = cur; if (r === 0 || r === R.length - 1) for (let j = 1; j + 1 < K; j++) b.index.push(cur[0], cur[j], cur[j + 1]) })
  // front pocket: a flat cushion over the lower half
  const deep = (v: number) => { let r = 1; while (r < R.length - 1 && R[r][0] < v) r++; const a = R[r - 1], e = R[r], t = (v - a[0]) / (e[0] - a[0]); return [a[1] + (e[1] - a[1]) * t, a[2] + (e[2] - a[2]) * t] }, face = (x: number, v: number) => { const [w, d] = deep(v); return d / 2 * (1 + Math.max(0, 1 - Math.abs(x / w) ** 4) ** 0.25) }
  const pv = 0.255, ph = 0.175, bulge = (u: number, q: number, lift = 0) => { const x = u * 0.116, v = pv + q * ph, h = (1 - Math.abs(u) ** 6) * (1 - Math.abs(q) ** 6); return P(x, v, face(x, v) - 0.004 + 0.03 * h * (1 - 0.25 * q) + lift) }
  const nu = coarse ? 2 : 8, nq = coarse ? 2 : 6, ease = (i: number, n: number) => { const t = i / n * 2 - 1; return Math.sign(t) * Math.abs(t) ** (coarse ? 1 : 0.62) }, ids: number[][] = []
  for (let i = 0; i <= nq; i++) { ids.push([]); for (let j = 0; j <= nu; j++) { const u = ease(j, nu), q = ease(i, nq), e = 0.04, n = norm(cross(sub(bulge(Math.min(1, u + e), q), bulge(Math.max(-1, u - e), q)), sub(bulge(u, Math.min(1, q + e)), bulge(u, Math.max(-1, q - e))))); ids[i].push(b.put(bulge(u, q), n[2] < 0 ? [-n[0], -n[1], -n[2]] : n, 6, i === 0 || i === nq || j === 0 || j === nu ? 0x9c9c9c : 0xf2f2f2)) } }
  for (let i = 0; i < nq; i++) for (let j = 0; j < nu; j++) b.index.push(ids[i][j], ids[i][j + 1], ids[i + 1][j + 1], ids[i][j], ids[i + 1][j + 1], ids[i + 1][j])
  const zip = 0x4d5055, own: Skin = [3, 255]
  if (!coarse) {
    ribbon(b, [-0.86, -0.6, -0.3, 0, 0.3, 0.6, 0.86].map(u => ({ p: bulge(u, 0.66, 0.0035), n: norm(add(N, U, 0.5)), skin: own, w: 0.003 })), 7, zip); { const p = bulge(0.8, 0.62, 0.006); b.quad(add(p, [-0.004, -0.03, 0]), add(p, [0.004, -0.03, 0]), add(p, [0.004, 0, 0]), add(p, [-0.004, 0, 0]), 7, 0x9da1a6) }
    // main zip: up one edge, over the top, down the other
    const edge = (r: number, j: number) => { const t = at(r, j); return { p: add(t.p, t.n, 0.003), n: t.n, skin: own, w: 0.003 } }, run = [4, 5, 6, 7, 8, 9].map(r => edge(r, 2)); for (const j of [2, 3, 4, 5, 6]) run.push(edge(10, j)); for (const r of [9, 8, 7, 6, 5, 4]) run.push(edge(r, 6)); ribbon(b, run, 7, zip); { const p = run[2].p; b.quad(add(p, [-0.004, -0.032, 0.002]), add(p, [0.004, -0.032, 0.002]), add(p, [0.004, 0, 0.002]), add(p, [-0.004, 0, 0.002]), 7, 0x9da1a6) }
    // grab loop
    ribbon(b, [-1, -0.8, -0.3, 0.3, 0.8, 1].map((u, i) => ({ p: P(u * 0.034, 0.985 + [0, 0.05, 0.085, 0.085, 0.05, 0][i], 0.014), n: N, skin: own, w: 0.009 })), 6, 0xcccccc, 0.003)
  }
  { // bottle in the net at the wearer's right
    const n = coarse ? 5 : 9, x = deep(0.2)[0] + 0.022, d = 0.07, W = [0x9cc0d4, 0xb9bdc0, 0x2f62a8, 0x35784c, 0x23252a][k % 5], rings: [number, number, number, number][] = [[0.05, 0.022, 6, 0x9a9a9a], [0.065, 0.036, 6, 0xa8a8a8], [0.31, 0.037, 6, 0xb4b4b4], [0.312, 0.032, 7, W], [0.46, 0.032, 7, W], [0.485, 0.019, 7, W], [0.488, 0.02, 7, k & 1 ? 0x26282b : 0xe8e8e4], [0.525, 0.019, 7, k & 1 ? 0x26282b : 0xe8e8e4], [0.527, 0.001, 7, k & 1 ? 0x26282b : 0xe8e8e4]]; let prev: number[] = []
    rings.filter((_r, i) => !coarse || i % 2 === 0 || i === 3).forEach(([v, r, zone, col], i) => { const cur: number[] = []; for (let j = 0; j < n; j++) { const t = Math.PI * 2 * j / n, e = add([Math.cos(t), 0, 0], N, Math.sin(t)) as V; cur.push(b.put(add(P(x, v, d), e, r), e, zone, col)) } if (i) for (let j = 0; j < n; j++) { const e = (j + 1) % n; b.index.push(prev[j], cur[j], cur[e], prev[j], cur[e], prev[e]) } prev = cur })
  }
  // straps
  for (const q of [-1, 1]) {
    const l: (Touch & { w: number })[] = [], lay = (t: Touch | null, w: number, lift = 0.006) => { if (t) l.push({ p: add(t.p, t.n, lift), n: t.n, skin: t.skin, w }) }, wide = c.slim ? 0.023 : 0.027, thin = 0.012, H0 = P(q * 0.06, 0.93, 0.004)
    l.push({ p: H0, n: norm([0, 0.3, 1]), skin: own, w: wide }); lay(c.top(q * 0.082, zs + 0.045), wide); lay(c.top(q * 0.09, zs + 0.01), wide); lay(c.top(q * 0.096, zs - 0.03), wide); for (const [dy, x] of [[0.055, 0.1], [0.1, 0.103], [0.15, 0.106], [0.2, 0.11]]) lay(c.front(q * x, sh - dy), wide)
    lay(c.front(q * 0.116, sh - 0.235), wide * 0.8); const pad = l.length; lay(c.front(q * 0.119, sh - 0.25), thin); lay(c.round(q, 0.95, sh - 0.3, zs), thin); lay(c.round(q, 1.3, sh - 0.335, zs), thin); lay(c.round(q, 1.65, sh - 0.365, zs), thin); l.push({ p: P(q * 0.135, 0.1, 0.02), n: [q, 0, 0], skin: own, w: thin })
    taut(l); if (coarse) { ribbon(b, l.filter((_t, i) => i % 2 === 0 || i === l.length - 1), 6, 0xd4d4d4) } else { ribbon(b, l.slice(0, pad), 6, 0xdedede, 0.008); ribbon(b, l.slice(pad - 1).map((t, i) => i ? t : { ...t, w: thin, p: add(t.p, t.n, 0.002) }), 6, 0xa8a8a8) }
  }
}
/** Company ribbon round the neck, lying on the shirt, and the card in its holder. guess: colours of ribbon and band. */
export function lanyard(b: Sewing, c: Cloth, J: (b: number) => V, k: number) {
  const col = [0x2f4f8f, 0x1b1d22, 0x9b2330, 0x2c7a6b, 0xd0762a, 0x4a4f57][k % 6], neck = J(4)[1], card = J(3)[1] - 0.115, top = card + 0.075
  for (const q of [-1, 1]) { const l: (Touch & { w: number })[] = [], lay = (t: Touch | null, w = 0.0075) => { if (t) l.push({ p: add(t.p, t.n, 0.004), n: t.n, skin: t.skin, w }) }
    lay(c.top(q * 0.066, J(7)[2] + 0.02)); lay(c.top(q * 0.07, J(7)[2] - 0.015)); for (const t of [0.05, 0.2, 0.4, 0.6, 0.8, 1]) lay(c.front(q * (0.066 - 0.06 * t), neck - 0.075 + (top - neck + 0.075) * t)); ribbon(b, l, 7, col) }
  const a = c.front(0, card + 0.043), e = c.front(0, card - 0.043), m = c.front(0, card); if (!a || !e || !m) return; const z = Math.min(a.p[2], m.p[2], e.p[2]) - 0.006, was = b.skin; b.skin = m.skin
  const box = (x: number, y: number, w: number, h: number, d: number, tint: number) => b.quad([x + w, y - h, z - d], [x - w, y - h, z - d], [x - w, y + h, z - d], [x + w, y + h, z - d], 7, tint)
  box(0, card + 0.058, 0.006, 0.016, 0.0005, 0x9a9da1); box(0, card, 0.03, 0.047, 0, 0xc9cdd0); box(0, card, 0.027, 0.043, 0.001, 0xf4f4f0); box(0, card + 0.034, 0.027, 0.009, 0.0016, col); box(0, card + 0.004, 0.0125, 0.0165, 0.0016, 0xb9c6d2); box(0, card - 0.004, 0.009, 0.0075, 0.0021, 0x3a4660); box(0, card + 0.009, 0.0055, 0.007, 0.0026, 0x8a6448); box(0, card - 0.022, 0.019, 0.002, 0.0016, 0x44484e); box(0, card - 0.03, 0.014, 0.0015, 0.0016, 0x8b9096); b.skin = was
}
