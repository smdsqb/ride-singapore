// Shapes for the machine and the stand-in rider: one growing buffer, one vertex layout, so everything ends up in one draw.
// Vertex: position f32x3, normal i8x4, tint (square root of linear colour, a = open sky share), look (roughness, metal, kind, looseness
// of cloth), four bone numbers, four weights, uv into the small picture atlas (dial, number plate, white).
import { BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three/webgpu'
export type P3 = readonly [number, number, number]
/** What a vertex belongs to, for the shader. */
export const KIND = { plain: 0, head: 1, tail: 2, left: 3, right: 4, dial: 5, mirror: 6, chain: 7, spoke: 8, blur: 9, plate: 10, paint: 11 } as const
/** Places in the 256 x 128 picture (x, y, w, h in texels); the rest is white. */
export const ART = { w: 256, h: 128, dial: [0, 0, 128, 128], plate: [130, 2, 124, 62], white: [200, 100, 8, 8] } as const
const srgb = (v: number) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }
export const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a: P3, b: P3, k = 1): P3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a: P3): P3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
/** One cross-section of a loft: centre, two half axes, squareness (2 = ellipse, 4 = rounded box), weights. */
export interface Ring { c: P3; u: P3; v: P3; e?: number; b0: number; b1?: number; w1?: number; loose?: number; /** colour from here on */ col?: number; ao?: number; rough?: number }
export class Kit {
  pos: number[] = []; nrm: number[] = []; tint: number[] = []; look: number[] = []; bone: number[] = []; wgt: number[] = []; uv: number[] = []; idx: number[] = []
  /** triangles from this index on are left out in the view from the saddle */ cut = 0; /** current part or bone */ part = 0; private c = [1, 1, 1]; private r = .5; private m = 0; private k = 0; ao = 1; loose = 0; private b1 = 0; private w1 = 0
  get n() { return this.pos.length / 3 } get tris() { return this.idx.length / 3 }
  /** Colour (sRGB hex), roughness, metal, kind. */
  mat(hex: number, rough = .5, metal = 0, kind = 0) { this.c = [srgb(hex >> 16 & 255), srgb(hex >> 8 & 255), srgb(hex & 255)]; this.r = rough; this.m = metal; this.k = kind; return this }
  linear(r: number, g: number, b: number, rough: number, metal: number, kind: number) { this.c = [r, g, b]; this.r = rough; this.m = metal; this.k = kind; return this }
  on(part: number, b1 = 0, w1 = 0) { this.part = part; this.b1 = b1; this.w1 = w1; return this }
  v(x: number, y: number, z: number, nx: number, ny: number, nz: number, u = -1, v = -1) {
    const s = (q: number) => Math.round(Math.sqrt(Math.min(1, Math.max(0, q))) * 255), W = ART.white; if (u < 0) { u = (W[0] + 4) / ART.w; v = (W[1] + 4) / ART.h }
    this.pos.push(x, y, z); this.nrm.push(Math.round(nx * 127), Math.round(ny * 127), Math.round(nz * 127), 0); this.tint.push(s(this.c[0]), s(this.c[1]), s(this.c[2]), Math.round(this.ao * 255)); this.look.push(Math.round(this.r * 255), Math.round(this.m * 255), this.k, Math.round(this.loose * 255))
    const w = Math.round(this.w1 * 255); this.bone.push(this.part, this.b1, 0, 0); this.wgt.push(255 - w, w, 0, 0); this.uv.push(u, v); return this.n - 1
  }
  tri(a: number, b: number, c: number) { this.idx.push(a, b, c); return this }
  /** Flat face, corners counter-clockwise from the front; `art` lays a picture on it (first corner bottom left). */
  face(ps: readonly P3[], art?: readonly number[]) {
    const n = unit(cross(sub(ps[1], ps[0]), sub(ps[2], ps[0]))), i0 = this.n, U = [0, 1, 1, 0], V = [1, 1, 0, 0]; ps.forEach((p, i) => this.v(p[0], p[1], p[2], n[0], n[1], n[2], art ? (art[0] + art[2] * U[i]) / ART.w : -1, art ? (art[1] + art[3] * V[i]) / ART.h : -1)); for (let i = 2; i < ps.length; i++) this.tri(i0, i0 + i - 1, i0 + i); return this
  }
  /** Skin over a grid of points rows[i][j], normals from the neighbours. */
  grid(rows: P3[][], closeV: boolean, closeU = false, flip = false, each?: (i: number, j: number) => void) {
    const n = rows.length, m = rows[0].length, i0 = this.n, w = closeV ? m + 1 : m
    for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) {
      const q = j % m, a = rows[closeU ? (i + n - 1) % n : Math.max(0, i - 1)][q], b = rows[closeU ? (i + 1) % n : Math.min(n - 1, i + 1)][q], c = rows[i][closeV ? (q + m - 1) % m : Math.max(0, q - 1)], d = rows[i][closeV ? (q + 1) % m : Math.min(m - 1, q + 1)], p = rows[i][q]; let k = unit(cross(sub(d, c), sub(b, a))); if (flip) k = [-k[0], -k[1], -k[2]]
      each?.(i, j); this.v(p[0], p[1], p[2], k[0], k[1], k[2])
    }
    for (let i = 0; i < (closeU ? n : n - 1); i++) for (let j = 0; j + 1 < w; j++) { const a = i0 + i * w + j, b = a + 1, c = i0 + ((i + 1) % n) * w + j, d = c + 1; if (flip) this.tri(a, c, b).tri(b, c, d); else this.tri(a, b, c).tri(b, d, c) }
    return this
  }
  /** Round bar along a path; r is a radius, one a point, or [rx, ry]. */
  tube(path: readonly P3[], r: number | readonly number[], sides = 8, caps = false, close = false) {
    const n = path.length, rows: P3[][] = []; let e: P3 | null = null; const at = (i: number) => path[close ? (i + n) % n : Math.min(n - 1, Math.max(0, i))]
    for (let i = 0; i < n; i++) {
      const d = unit(sub(at(i + 1), at(i - 1))); if (!e) e = unit(cross(Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], d)); else e = unit(sub(e, [d[0] * dot(e, d), d[1] * dot(e, d), d[2] * dot(e, d)])); const f = cross(d, e), R = typeof r === 'number' ? r : r[i]
      rows.push(Array.from({ length: sides }, (_, k) => { const a = k / sides * Math.PI * 2, c = Math.cos(a) * R, s = Math.sin(a) * R; return [path[i][0] + e![0] * c + f[0] * s, path[i][1] + e![1] * c + f[1] * s, path[i][2] + e![2] * c + f[2] * s] as P3 }))
    }
    this.grid(rows, true, close); if (caps) { this.fan(rows[0], unit(sub(path[0], path[1]))); this.fan([...rows[n - 1]].reverse(), unit(sub(path[n - 1], path[n - 2]))) } return this
  }
  bar(a: P3, b: P3, r: number, r1 = r, sides = 8, caps = false) { return this.tube([a, b], [r, r1], sides, caps) }
  /** Flat lid over a ring of points, wound clockwise seen from its front (as `tube` gives its first ring). */
  fan(ps: readonly P3[], n: P3) { let c: P3 = [0, 0, 0]; for (const p of ps) c = add(c, p, 1 / ps.length); const o = this.v(c[0], c[1], c[2], n[0], n[1], n[2]), i0 = this.n; for (const p of ps) this.v(p[0], p[1], p[2], n[0], n[1], n[2]); for (let i = 0; i < ps.length; i++) this.tri(o, i0 + (i + 1) % ps.length, i0 + i); return this }
  /** Turned shape: [radius, along] pairs about an axis through c. */
  lathe(c: P3, axis: P3, prof: readonly (readonly [number, number])[], sides = 16) {
    const d = unit(axis), e = unit(cross(Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], d)), f = cross(d, e)
    for (let i = 0; i + 1 < prof.length; i++) { // every band has its own normals: edges stay crisp
      const [r0, h0] = prof[i], [r1, h1] = prof[i + 1], sl = Math.hypot(h1 - h0, r0 - r1) || 1, na = (r0 - r1) / sl, nr = (h1 - h0) / sl; let pa = 0, pb = 0
      for (let j = 0; j <= sides; j++) { const a = j / sides * Math.PI * 2, C = Math.cos(a), S = Math.sin(a), x: P3 = [e[0] * C + f[0] * S, e[1] * C + f[1] * S, e[2] * C + f[2] * S], q = (r: number, h: number) => this.v(c[0] + x[0] * r + d[0] * h, c[1] + x[1] * r + d[1] * h, c[2] + x[2] * r + d[2] * h, x[0] * nr + d[0] * na, x[1] * nr + d[1] * na, x[2] * nr + d[2] * na), A = q(r0, h0), Z = q(r1, h1); if (j) this.tri(pa, A, pb).tri(A, Z, pb); pa = A; pb = Z }
    } return this
  }
  /** Ring lying round an axis: tyre, rim, guard (a0..a1 radians from the top, towards the back). */
  ring(c: P3, R: number, prof: readonly (readonly [number, number])[], seg: number, a0 = 0, a1 = Math.PI * 2, closedProf = true) {
    const full = Math.abs(a1 - a0 - Math.PI * 2) < 1e-6, n = full ? seg : seg + 1, rows: P3[][] = []
    for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / seg, C = Math.cos(a), S = Math.sin(a); rows.push(prof.map(([x, r]) => [c[0] + x, c[1] + C * (R + r), c[2] + S * (R + r)] as P3)) } return this.grid(rows, closedProf, full, true)
  }
  /** Box by middle and size, edges cut by `bev`, turned about x by `rx`. */
  box(c: P3, s: P3, bev = 0, rx = 0) {
    const C = Math.cos(rx), S = Math.sin(rx), h = [s[0] / 2, s[1] / 2, s[2] / 2], T = (x: number, y: number, z: number): P3 => [c[0] + x, c[1] + y * C - z * S, c[2] + y * S + z * C]
    if (bev <= 0) { const q = (a: P3, b: P3, d: P3, e: P3) => this.face([T(...a), T(...b), T(...d), T(...e)]), [x, y, z] = h; q([-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]); q([x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]); q([x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]); q([-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]); q([-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]); return q([-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]) }
    return this.blob(c, [h[0], h[1], h[2]], 8, 16, 7, rx)
  }
  /** Ellipsoid, or with e > 2 a pebble that tends to a box. */
  blob(c: P3, r: P3, rings = 8, seg = 12, e = 2, rx = 0) {
    const C = Math.cos(rx), S = Math.sin(rx), p = (v: number) => Math.sign(v) * Math.abs(v) ** (2 / e), rows: P3[][] = []
    for (let i = 0; i <= rings; i++) { const a = -Math.PI / 2 + Math.PI * Math.min(.9999, Math.max(.0001, i / rings)), cr = p(Math.cos(a)), sr = p(Math.sin(a)); rows.push(Array.from({ length: seg }, (_, j) => { const b = j / seg * Math.PI * 2, x = r[0] * cr * p(Math.cos(b)), y = r[1] * sr, z = r[2] * cr * p(Math.sin(b)); return [c[0] + x, c[1] + y * C - z * S, c[2] + y * S + z * C] as P3 })) } return this.grid(rows, true, false, true)
  }
  /** Skin through cross-sections, with bone weights per ring. The first and last ring may be closed with a dome of height d. */
  loft(rs: readonly Ring[], seg = 12, d0 = 0, d1 = 0) {
    const pts = (r: Ring, k = 1, lift: P3 = [0, 0, 0]): P3[] => Array.from({ length: seg }, (_, j) => { const a = j / seg * Math.PI * 2, e = 2 / (r.e ?? 2), C = Math.cos(a), S = Math.sin(a), x = Math.sign(C) * Math.abs(C) ** e * k, y = Math.sign(S) * Math.abs(S) ** e * k; return [r.c[0] + r.u[0] * x + r.v[0] * y + lift[0], r.c[1] + r.u[1] * x + r.v[1] * y + lift[1], r.c[2] + r.u[2] * x + r.v[2] * y + lift[2]] as P3 })
    const all: { p: P3[]; r: Ring }[] = [], dir = (a: Ring, b: Ring) => unit(sub(b.c, a.c)); const first = rs[0], last = rs[rs.length - 1]
    if (d0 > 0) { const n = dir(rs[1], first); for (const [k, q] of [[.02, 1], [.55, .83], [.86, .5]] as const) all.push({ p: pts(first, k, [n[0] * d0 * q, n[1] * d0 * q, n[2] * d0 * q]), r: first }) }
    for (const r of rs) all.push({ p: pts(r), r })
    if (d1 > 0) { const n = dir(rs[rs.length - 2], last); for (const [k, q] of [[.86, .5], [.55, .83], [.02, 1]] as const) all.push({ p: pts(last, k, [n[0] * d1 * q, n[1] * d1 * q, n[2] * d1 * q]), r: last }) }
    // the winding follows the axes: outward when u x v runs against the direction of the rings
    const flip = dot(cross(first.u, first.v), dir(first, rs[1])) > 0; const keep = { r: this.r, l: this.loose, a: this.ao }
    this.grid(all.map(a => a.p), true, false, !flip ? true : false, i => { const r = all[i].r; this.part = r.b0; this.b1 = r.b1 ?? 0; this.w1 = r.w1 ?? 0; this.loose = r.loose ?? keep.l; this.ao = r.ao ?? keep.a; this.r = r.rough ?? keep.r; if (r.col !== undefined) this.c = [srgb(r.col >> 16 & 255), srgb(r.col >> 8 & 255), srgb(r.col & 255)] })
    this.r = keep.r; this.loose = keep.l; this.ao = keep.a; return this
  }
  /** Mirrors everything added since vertex i0 / index t0 to the other side; `swap` gives the bone or part on that side. */
  mirror(i0: number, t0: number, swap: (b: number) => number = b => b, kinds: (k: number) => number = k => k) {
    const n = this.n, o = n - i0
    for (let i = i0; i < n; i++) { this.pos.push(-this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]); this.nrm.push(-this.nrm[i * 4], this.nrm[i * 4 + 1], this.nrm[i * 4 + 2], 0); for (let k = 0; k < 4; k++) { this.tint.push(this.tint[i * 4 + k]); this.look.push(k === 2 ? kinds(this.look[i * 4 + 2]) : this.look[i * 4 + k]); this.bone.push(k < 2 ? swap(this.bone[i * 4 + k]) : 0); this.wgt.push(this.wgt[i * 4 + k]) } this.uv.push(this.uv[i * 2], this.uv[i * 2 + 1]) }
    const t = this.idx.length; for (let i = t0; i < t; i += 3) this.idx.push(this.idx[i] + o, this.idx[i + 2] + o, this.idx[i + 1] + o); return this
  }
  mark(): [number, number] { return [this.n, this.idx.length] }
  geometry() {
    const g = new BufferGeometry(), n = this.n; g.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3)); g.setAttribute('normal', new BufferAttribute(new Int8Array(this.nrm), 4, true)); g.setAttribute('tint', new BufferAttribute(new Uint8Array(this.tint), 4, true)); g.setAttribute('look', new BufferAttribute(new Uint8Array(this.look), 4, true))
    g.setAttribute('bone', new BufferAttribute(new Uint8Array(this.bone), 4, true)); g.setAttribute('wgt', new BufferAttribute(new Uint8Array(this.wgt), 4, true)); const uv = new Uint16Array(n * 2); for (let i = 0; i < n * 2; i++) uv[i] = Math.round(this.uv[i] * 65535); g.setAttribute('uv', new BufferAttribute(uv, 2, true))
    g.setIndex(new BufferAttribute(n < 65536 ? new Uint16Array(this.idx) : new Uint32Array(this.idx), 1)); g.boundingSphere = new Sphere(new Vector3(0, .8, 0), 2.2); return g
  }
}
