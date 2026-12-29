// Plan geometry for towers: clean outlines, walls grouped into runs, offsets, corner shapes, triangles. No three.js: safe in a worker.
import earcut from 'earcut'
export type P2 = readonly [number, number]
/** One straight piece of wall. `n` is the outward normal, `ma`/`mb` the way an offset of one metre moves each end (mitred), `na`/`nb` shading normals. */
export interface Seg { ax: number; az: number; bx: number; bz: number; L: number; dx: number; dz: number; nx: number; nz: number; s: number; ma: P2; mb: P2; na: P2; nb: P2 }
/** Walls that read as one facade: a straight wall, or a curve drawn with many corners. `s` runs left to right seen from outside. */
export interface Run { id: number; segs: Seg[]; L: number; /** compass heading it faces */ face: number; nx: number; nz: number; curve: boolean; /** 1 outer corner, -1 inner corner */ endA: number; endB: number; closed: boolean }
export interface Ring { p: P2[]; runs: Run[]; area: number; hole: boolean }
/** Twice the area; negative when the order is the one Mesher wants for walls that face out (counter-clockwise seen from above). */
export const turn2 = (p: readonly P2[]) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return a }
export const areaOf = (p: readonly P2[]) => Math.abs(turn2(p)) / 2
export const centre = (p: readonly P2[]): P2 => { let x = 0, z = 0, a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const c = p[j][0] * p[i][1] - p[i][0] * p[j][1]; a += c; x += (p[j][0] + p[i][0]) * c; z += (p[j][1] + p[i][1]) * c } if (Math.abs(a) < 1e-6) return p[0]; return [x / (3 * a), z / (3 * a)] }
export const inside = (p: readonly P2[], x: number, z: number) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if (a[1] > z !== b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) r = !r } return r }
export const distTo = (p: readonly P2[], x: number, z: number) => { let m = Infinity; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const ax = p[j][0], az = p[j][1], ex = p[i][0] - ax, ez = p[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); m = Math.min(m, Math.hypot(ax + ex * t - x, az + ez * t - z)) } return m }
const ang = (a: P2, b: P2, c: P2) => { const ux = b[0] - a[0], uz = b[1] - a[1], vx = c[0] - b[0], vz = c[1] - b[1]; return Math.atan2(ux * vz - uz * vx, ux * vx + uz * vz) * 180 / Math.PI }
/** Drops doubled points, needles and points on a straight line; gives the wanted direction. */
export function clean(q: readonly P2[], hole = false, tol = 0.12): P2[] {
  let p: P2[] = []; for (const v of q) { const l = p[p.length - 1]; if (!l || Math.hypot(v[0] - l[0], v[1] - l[1]) > 0.35) p.push([v[0], v[1]]) }
  while (p.length > 3 && Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < 0.35) p.pop()
  for (let pass = 0; pass < 6; pass++) {
    const n = p.length; if (n <= 3) break; let last = false
    const keep = p.filter((b, i) => { if (last) { last = false; return true } const a = p[(i + n - 1) % n], c = p[(i + 1) % n], ux = c[0] - a[0], uz = c[1] - a[1], L = Math.hypot(ux, uz), t = Math.abs(ang(a, b, c)), off = L < 0.2 ? 0 : Math.abs((b[0] - a[0]) * uz - (b[1] - a[1]) * ux) / L; last = t > 172 || off < tol && t < 12; return !last })
    if (keep.length === n || keep.length < 3) break; p = keep
  }
  if (turn2(p) > 0 !== hole) p.reverse(); return p
}
const miter = (u: P2, v: P2): P2 => { const x = u[0] + v[0], z = u[1] + v[1], k = x * u[0] + z * u[1]; if (k < 0.35) { const l = Math.hypot(x, z) || 1; return [x / l * 1.7, z / l * 1.7] } return [x / k, z / k] }
const normal = (a: P2, b: P2): P2 => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1; return [-z / l, x / l] }
const crosses = (a: P2, b: P2, c: P2, d: P2) => { const o = (p: P2, q: P2, r: P2) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < -1e-9 && o(c, d, a) * o(c, d, b) < -1e-9 }
export const simple = (p: readonly P2[]) => { const n = p.length; for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1) && crosses(p[i], p[(i + 1) % n], p[j], p[(j + 1) % n])) return false; return true }
/** Moves every wall outwards by d (inwards when negative). Null when the shape does not survive it. */
export function offset(p: readonly P2[], d: number): P2[] | null {
  if (Math.abs(d) < 1e-4) return p.map(q => q); const n = p.length, out: P2[] = []
  for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], m = miter(normal(a, b), normal(b, c)); out.push([b[0] + m[0] * d, b[1] + m[1] * d]) }
  // Every wall must keep its direction, or the outline has turned inside out somewhere.
  const good: P2[] = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n, k = (p[j][0] - p[i][0]) * (out[j][0] - out[i][0]) + (p[j][1] - p[i][1]) * (out[j][1] - out[i][1]); if (k > 0 || Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]) > Math.abs(d) * 3) good.push(out[i]) }
  if (good.length < 3) return null; const r = clean(good, turn2(p) > 0); if (r.length < 3 || turn2(r) * turn2(p) < 0 || !simple(r)) return null
  const was = areaOf(p), is = areaOf(r); if (d < 0 ? is >= was || is < was * 0.12 : is <= was) return null; return r
}
/** Cuts or rounds the outer corners between two walls that are long enough. */
export function cornered(p: readonly P2[], kind: 'chamfer' | 'round', size: number): P2[] {
  const n = p.length, out: P2[] = []
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], t = ang(a, b, c), la = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1])
    const outer = t < 0; if (!outer || Math.abs(t) < 50 || Math.abs(t) > 130) { out.push(b); continue }
    const r = Math.min(size, la * 0.32, lc * 0.32); if (r < 0.8) { out.push(b); continue }
    const u: P2 = [(a[0] - b[0]) / la, (a[1] - b[1]) / la], v: P2 = [(c[0] - b[0]) / lc, (c[1] - b[1]) / lc], s: P2 = [b[0] + u[0] * r, b[1] + u[1] * r], e: P2 = [b[0] + v[0] * r, b[1] + v[1] * r]
    if (kind === 'chamfer') out.push(s, e); else { const k = Math.max(3, Math.round(r / 0.9)); for (let j = 0; j <= k; j++) { const f = j / k, x = (1 - f) * (1 - f), y = 2 * f * (1 - f), z = f * f; out.push([s[0] * x + b[0] * y + e[0] * z, s[1] * x + b[1] * y + e[1] * z]) } }
  } return out
}
/** Splits an outline into runs: corners sharper than about 25 degrees, or bends between two long walls, end a run. */
export function ring(p: readonly P2[], hole = false): Ring {
  const n = p.length, nor = p.map((a, i) => normal(a, p[(i + 1) % n])), len = p.map((a, i) => Math.hypot(p[(i + 1) % n][0] - a[0], p[(i + 1) % n][1] - a[1])), bend = p.map((b, i) => ang(p[(i + n - 1) % n], b, p[(i + 1) % n]))
  const cut = bend.map((t, i) => { const l = Math.min(len[i], len[(i + n - 1) % n]), a = Math.abs(t); return a > 27 || a > 9 && l > 9 || a > 16 && l > 5 })
  const mit = p.map((_, i) => miter(nor[(i + n - 1) % n], nor[i])), smoothN = p.map((_, i): P2 => { const u = nor[(i + n - 1) % n], v = nor[i], x = u[0] + v[0], z = u[1] + v[1], l = Math.hypot(x, z) || 1; return [x / l, z / l] })
  const first = cut.indexOf(true), closed = first < 0, runs: Run[] = []; let cur: Seg[] = [], s = 0, startCut = closed ? 0 : first
  for (let k = 0; k < n; k++) {
    const i = (startCut + k) % n, j = (i + 1) % n, L = len[i], ni = nor[i]
    cur.push({ ax: p[i][0], az: p[i][1], bx: p[j][0], bz: p[j][1], L, dx: (p[j][0] - p[i][0]) / L, dz: (p[j][1] - p[i][1]) / L, nx: ni[0], nz: ni[1], s, ma: mit[i], mb: mit[j], na: cut[i] ? ni : smoothN[i], nb: cut[j] ? ni : smoothN[j] }); s += L
    if (cut[j] || k === n - 1) {
      let x = 0, z = 0; for (const g of cur) { x += g.nx * g.L; z += g.nz * g.L } const l = Math.hypot(x, z) || 1, a = cur[0], b = cur[cur.length - 1], ia = p.findIndex(q => q[0] === a.ax && q[1] === a.az)
      runs.push({ id: runs.length, segs: cur, L: s, nx: x / l, nz: z / l, face: (Math.atan2(x, -z) * 180 / Math.PI + 360) % 360, curve: cur.length > 1, endA: closed ? 0 : bend[ia] < 0 ? 1 : -1, endB: closed ? 0 : bend[j] < 0 ? 1 : -1, closed: closed && k === n - 1 }); void b; cur = []; s = 0
    }
  }
  return { p: p.map(q => q), runs, area: areaOf(p), hole }
}
/** Triangle corners as indices into `pts`. */
export function triangles(p: readonly P2[], holes: readonly (readonly P2[])[] = []) { const pts: P2[] = [...p], at: number[] = []; for (const h of holes) { at.push(pts.length); pts.push(...h) } return { pts, tri: earcut(pts.flatMap(q => [q[0], q[1]]), at.length ? at : undefined, 2) as number[] } }
/** Point on a run: `s` metres along, `d` metres out. At the ends of a wall the offset follows the mitre, so neighbours meet. */
export function at(R: Run, s: number, d: number, out: number[] = [0, 0, 0, 0]): number[] {
  let g = R.segs[0]; if (R.segs.length > 1) for (const q of R.segs) { if (s >= q.s - 1e-6) g = q; else break }
  const t = s - g.s, e = 0.02; if (t <= e) { out[0] = g.ax + g.ma[0] * d; out[1] = g.az + g.ma[1] * d } else if (t >= g.L - e) { out[0] = g.bx + g.mb[0] * d; out[1] = g.bz + g.mb[1] * d } else { out[0] = g.ax + g.dx * t + g.nx * d; out[1] = g.az + g.dz * t + g.nz * d }
  out[2] = g.nx; out[3] = g.nz; return out
}
export const segAt = (R: Run, s: number): Seg => { let g = R.segs[0]; for (const q of R.segs) { if (s >= q.s - 1e-6) g = q; else break } return g }
/** Smallest turned rectangle round a shape: middle, half sizes and the direction of the long side. */
export function boxOf(p: readonly P2[]) {
  let best = { x: 0, z: 0, hw: 1, hd: 1, ux: 1, uz: 0 }, A = Infinity
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.5) continue; const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity; for (const q of p) { const u = q[0] * ux + q[1] * uz, v = -q[0] * uz + q[1] * ux; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v } const s = (u1 - u0) * (v1 - v0); if (s < A - 0.5) { A = s; const mu = (u0 + u1) / 2, mv = (v0 + v1) / 2, wide = u1 - u0 >= v1 - v0; best = { x: mu * ux - mv * uz, z: mu * uz + mv * ux, hw: (wide ? u1 - u0 : v1 - v0) / 2, hd: (wide ? v1 - v0 : u1 - u0) / 2, ux: wide ? ux : -uz, uz: wide ? uz : ux } } }
  return best
}
/** The rectangle inside a shape that is good for roof plant: tries positions on a grid and grows. */
export function spot(p: readonly P2[], hw: number, hd: number, ux: number, uz: number, avoid: readonly { x: number; z: number; r: number }[] = [], margin = 1): P2 | null {
  const b = boxOf(p), fits = (x: number, z: number) => { for (const [a, c] of [[1, 1], [1, -1], [-1, -1], [-1, 1], [0, 1], [1, 0], [0, -1], [-1, 0]]) { const w = (hw + margin) * a, d = (hd + margin) * c; if (!inside(p, x + ux * w - uz * d, z + uz * w + ux * d)) return false } const r = Math.max(hw, hd); return avoid.every(q => Math.hypot(q.x - x, q.z - z) > q.r + r * 0.95) }
  let best: P2 | null = null, bd = Infinity; const N = 9
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const u = ((i + 0.5) / N * 2 - 1) * b.hw, v = ((j + 0.5) / N * 2 - 1) * b.hd, x = b.x + b.ux * u - b.uz * v, z = b.z + b.uz * u + b.ux * v, d = Math.hypot(u / b.hw, v / b.hd); if (d < bd && fits(x, z)) { bd = d; best = [x, z] } } return best
}

/** What is left of an outline when everything beyond `share` of its extent towards a heading is taken away. */
export function clipped(p: readonly P2[], heading: number, share: number): P2[] | null {
  const a = heading * Math.PI / 180, dx = Math.sin(a), dz = -Math.cos(a), v = p.map(q => q[0] * dx + q[1] * dz), hi = Math.max(...v), c = hi - share * (hi - Math.min(...v)), o: P2[] = []
  p.forEach((q, i) => { const j = (i + 1) % p.length, r = p[j]; if (v[i] <= c) o.push(q); if (v[i] <= c !== v[j] <= c) { const t = (c - v[i]) / (v[j] - v[i]); o.push([q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]) } })
  const k = clean(o); return k.length > 2 && areaOf(k) > 40 && simple(k) ? k : null
}
