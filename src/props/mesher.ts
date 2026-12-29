// The same drawing calls as core/mesh.ts, kept apart because props pull their vertices from a texture and carry a "slot" per vertex.
// One vertex is 8 words: position xyz, uv, normal + slot, colour + glow, look (texture, rough, metal, extra).
export type V3 = readonly [number, number, number]
export interface Look { tex?: number; col?: number; /** 0..1 */ rough?: number; metal?: number; /** light given off at night, 0..1 */ glow?: number; /** 0..1, bump strength */ bump?: number }
export const BUCKET = { SOLID: 0, GLASS: 1, CUT: 2 } as const
const srgb = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
/** 32 bytes a vertex: position f32x3, uv f32x2, normal i8x4, colour u8x4 (linear, sqrt-coded; a = glow), params u8x4 (tex, rough, metal, extra). */
export class Bucket {
  f = new Float32Array(8 * 1024); b = new Uint8Array(this.f.buffer); s = new Int8Array(this.f.buffer); idx = new Uint32Array(4096); nv = 0; ni = 0
  vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, c: number, p: number) {
    if ((this.nv + 1) * 8 > this.f.length) { const f = new Float32Array(this.f.length * 2); f.set(this.f); this.f = f; this.b = new Uint8Array(f.buffer); this.s = new Int8Array(f.buffer) }
    const o = this.nv * 8, f = this.f; f[o] = x; f[o + 1] = y; f[o + 2] = z; f[o + 3] = u; f[o + 4] = v; const q = o * 4 + 20, s = this.s
    s[q] = nx * 127; s[q + 1] = ny * 127; s[q + 2] = nz * 127; s[q + 3] = 0
    const b = this.b; b[q + 4] = c & 255; b[q + 5] = c >>> 8 & 255; b[q + 6] = c >>> 16 & 255; b[q + 7] = c >>> 24; b[q + 8] = p & 255; b[q + 9] = p >>> 8 & 255; b[q + 10] = p >>> 16 & 255; b[q + 11] = p >>> 24
    return this.nv++
  }
  tri(a: number, b: number, c: number) { if (this.ni + 3 > this.idx.length) { const i = new Uint32Array(this.idx.length * 2); i.set(this.idx); this.idx = i } this.idx[this.ni++] = a; this.idx[this.ni++] = b; this.idx[this.ni++] = c }
  /** Trimmed copies, ready to transfer. */
  out() { return { verts: this.f.slice(0, this.nv * 8), index: this.nv < 65536 ? new Uint16Array(this.idx.subarray(0, this.ni)) : this.idx.slice(0, this.ni), nv: this.nv, ni: this.ni } }
}
export type Built = ReturnType<Bucket['out']>
export class Mesher {
  readonly b = [new Bucket(), new Bucket(), new Bucket()]
  protected m = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; private stack: number[][] = []; private ink = 0xffffffff | 0; private p = 0; protected k = 0
  /** Current look; stays until changed. */
  look(l: Look, bucket = 0) {
    const h = l.col ?? 0xffffff, q = (v: number) => Math.round(Math.sqrt(srgb(v)) * 255)
    this.ink = q(h >> 16 & 255) | q(h >> 8 & 255) << 8 | q(h & 255) << 16 | Math.round((l.glow ?? 0) * 255) << 24
    this.p = (l.tex ?? 0) | Math.round((l.rough ?? 0.85) * 255) << 8 | Math.round((l.metal ?? 0) * 255) << 16 | Math.round((l.bump ?? 1) * 255) << 24; this.k = bucket; return this
  }
  /** Curtain-wall glass. uv are bays and floors. tint: glass colour; seed varies rooms; lit: share of rooms lit at night; mirror 0..1. */
  glass(tint: number, mirror = 0.6, lit = 0.45, seed = 0) { this.look({ col: tint }, BUCKET.GLASS); this.p = Math.round(mirror * 255) | Math.round(lit * 255) << 8 | (seed & 255) << 16; return this }
  push() { this.stack.push(this.m.slice()); return this } pop() { this.m = this.stack.pop()!; return this }
  move(x: number, y: number, z: number) { const m = this.m; m[9] += m[0] * x + m[3] * y + m[6] * z; m[10] += m[1] * x + m[4] * y + m[7] * z; m[11] += m[2] * x + m[5] * y + m[8] * z; return this }
  /** Turn about the upright axis; positive heading turns clockwise seen from above, as compass headings do. */
  turn(deg: number) { const a = -deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), m = this.m; for (let i = 0; i < 3; i++) { const x = m[i], z = m[6 + i]; m[i] = x * c - z * s; m[6 + i] = x * s + z * c } return this }
  tilt(degX: number) { const a = degX * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), m = this.m; for (let i = 0; i < 3; i++) { const y = m[3 + i], z = m[6 + i]; m[3 + i] = y * c + z * s; m[6 + i] = -y * s + z * c } return this }
  roll(degZ: number) { const a = degZ * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), m = this.m; for (let i = 0; i < 3; i++) { const x = m[i], y = m[3 + i]; m[i] = x * c + y * s; m[3 + i] = -x * s + y * c } return this }
  /** Adds one vertex in the current frame. */
  v(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number) {
    const m = this.m; let X = m[0] * nx + m[3] * ny + m[6] * nz, Y = m[1] * nx + m[4] * ny + m[7] * nz, Z = m[2] * nx + m[5] * ny + m[8] * nz; const l = 1 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1)
    return this.b[this.k].vert(m[0] * x + m[3] * y + m[6] * z + m[9], m[1] * x + m[4] * y + m[7] * z + m[10], m[2] * x + m[5] * y + m[8] * z + m[11], X * l, Y * l, Z * l, u, v, this.ink, this.p)
  }
  tri(a: number, b: number, c: number) { this.b[this.k].tri(a, b, c); return this }
  /** Quad a b c d, counter-clockwise from the front. uv run from (u0,v0) at a to (u1,v1) at c. Default uv are metres. */
  quad(a: V3, b: V3, c: V3, d: V3, u0 = 0, v0 = 0, u1 = NaN, v1 = NaN) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]
    if (u1 !== u1) u1 = u0 + Math.hypot(e[0], e[1], e[2]); if (v1 !== v1) v1 = v0 + Math.hypot(f[0], f[1], f[2])
    const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = 1 / (Math.hypot(n[0], n[1], n[2]) || 1); n[0] *= l; n[1] *= l; n[2] *= l
    const A = this.v(a[0], a[1], a[2], n[0], n[1], n[2], u0, v0), B = this.v(b[0], b[1], b[2], n[0], n[1], n[2], u1, v0), C = this.v(c[0], c[1], c[2], n[0], n[1], n[2], u1, v1), D = this.v(d[0], d[1], d[2], n[0], n[1], n[2], u0, v1)
    return this.tri(A, B, C).tri(A, C, D)
  }
  /** Box by its middle (x, z) and bottom y. `skip` letters leave faces out: n s e w (facing -z +z +x -x), t b. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, skip = 'b') {
    const a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2, t = y + h
    if (!skip.includes('s')) this.quad([a, y, e], [b, y, e], [b, t, e], [a, t, e]); if (!skip.includes('n')) this.quad([b, y, c], [a, y, c], [a, t, c], [b, t, c])
    if (!skip.includes('e')) this.quad([b, y, e], [b, y, c], [b, t, c], [b, t, e]); if (!skip.includes('w')) this.quad([a, y, c], [a, y, e], [a, t, e], [a, t, c])
    if (!skip.includes('t')) this.quad([a, t, e], [b, t, e], [b, t, c], [a, t, c]); if (!skip.includes('b')) this.quad([a, y, c], [b, y, c], [b, y, e], [a, y, e]); return this
  }
  /** A wall ribbon along a ground path (x,z points), from y0 to y1; front is to the right of travel when `right`. */
  wall(path: readonly (readonly [number, number])[], y0: number, y1: number, closed = false, uScale = 1, vScale = 1) {
    let u = 0; const n = path.length, m = closed ? n : n - 1
    for (let i = 0; i < m; i++) { const p = path[i], q = path[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 1e-4) continue; this.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], u * uScale, 0, (u + L) * uScale, (y1 - y0) * vScale); u += L } return this
  }
  /** Flat polygon at height y, facing up (or down). Simple polygons only; ear clipping. */
  cap(poly: readonly (readonly [number, number])[], y: number, up = true) {
    let a = 0; const n = poly.length; for (let i = 0, j = n - 1; i < n; j = i++) a += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1]
    const p = a < 0 ? poly : [...poly].reverse(), ids = p.map(q => this.v(q[0], y, q[1], 0, up ? 1 : -1, 0, q[0], q[1])), l = p.map((_, i) => i); let guard = n * n
    const cr = (o: number, s: number, t: number) => (p[s][0] - p[o][0]) * (p[t][1] - p[o][1]) - (p[s][1] - p[o][1]) * (p[t][0] - p[o][0])
    while (l.length > 2 && guard-- > 0) for (let i = 0; i < l.length; i++) {
      const A = l[(i + l.length - 1) % l.length], B = l[i], C = l[(i + 1) % l.length]; if (l.length > 3 && cr(A, B, C) >= 0) continue
      let ok = true; if (l.length > 3) for (const k of l) if (k !== A && k !== B && k !== C && cr(A, B, k) <= 0 && cr(B, C, k) <= 0 && cr(C, A, k) <= 0) { ok = false; break }
      if (ok) { if (up) this.tri(ids[A], ids[B], ids[C]); else this.tri(ids[C], ids[B], ids[A]); l.splice(i, 1); break }
    } return this
  }
  /** Upright prism: walls and roof. The polygon may run either way. */
  prism(poly: readonly (readonly [number, number])[], y0: number, y1: number, roof = true) { let a = 0; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1]; this.wall(a < 0 ? poly : [...poly].reverse(), y0, y1, true); if (roof) this.cap(poly, y1); return this }
  /** Round or many-sided bar between two points, radii r0 and r1. */
  bar(a: V3, b: V3, r0: number, r1 = r0, sides = 8, caps = false) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1; d[0] /= L; d[1] /= L; d[2] /= L
    const h = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; let e = [d[1] * h[2] - d[2] * h[1], d[2] * h[0] - d[0] * h[2], d[0] * h[1] - d[1] * h[0]]; const el = Math.hypot(e[0], e[1], e[2]); e = e.map(v => v / el); const f = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]]
    let pa = 0, pb = 0; for (let i = 0; i <= sides; i++) { const t = i / sides * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), x = e[0] * c + f[0] * s, y = e[1] * c + f[1] * s, z = e[2] * c + f[2] * s, u = i / sides * 2 * Math.PI * r0, A = this.v(a[0] + x * r0, a[1] + y * r0, a[2] + z * r0, x, y, z, u, 0), B = this.v(b[0] + x * r1, b[1] + y * r1, b[2] + z * r1, x, y, z, u, L); if (i) this.tri(pa, A, B).tri(pa, B, pb); pa = A; pb = B }
    if (caps) for (const [q, r, s] of [[a, r0, -1], [b, r1, 1]] as const) { const c = this.v(q[0], q[1], q[2], d[0] * s, d[1] * s, d[2] * s, 0, 0); let pr = 0; for (let i = 0; i <= sides; i++) { const t = i / sides * Math.PI * 2, C = Math.cos(t) * r, S = Math.sin(t) * r, w = this.v(q[0] + e[0] * C + f[0] * S, q[1] + e[1] * C + f[1] * S, q[2] + e[2] * C + f[2] * S, d[0] * s, d[1] * s, d[2] * s, C, S); if (i) s > 0 ? this.tri(c, pr, w) : this.tri(c, w, pr); pr = w } } return this
  }
  /** Turned shape: profile of [radius, height] pairs about the upright axis at (x, z). */
  lathe(x: number, y: number, z: number, prof: readonly (readonly [number, number])[], sides = 16) {
    for (let k = 0; k + 1 < prof.length; k++) { const [r0, h0] = prof[k], [r1, h1] = prof[k + 1], sl = Math.hypot(h1 - h0, r0 - r1) || 1, ny = (r0 - r1) / sl, nr = (h1 - h0) / sl; let pa = 0, pb = 0; for (let i = 0; i <= sides; i++) { const t = -i / sides * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), A = this.v(x + c * r0, y + h0, z + s * r0, c * nr, ny, s * nr, i / sides * 6.283 * Math.max(r0, r1), h0), B = this.v(x + c * r1, y + h1, z + s * r1, c * nr, ny, s * nr, i / sides * 6.283 * Math.max(r0, r1), h1); if (i) this.tri(pa, A, B).tri(pa, B, pb); pa = A; pb = B } } return this
  }
  /** Sweeps a cross-section (right, up) along a 3D path, staying upright. */
  sweep(path: readonly V3[], prof: readonly (readonly [number, number])[], closedProf = true) {
    const n = path.length, P = prof.length, rows: V3[][] = []
    for (let i = 0; i < n; i++) { const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dz = b[2] - a[2]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; rows.push(prof.map(q => [path[i][0] - dz * q[0], path[i][1] + q[1], path[i][2] + dx * q[0]] as const)) }
    let s = 0; for (let i = 0; i + 1 < n; i++) { const L = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1], path[i + 1][2] - path[i][2]); let w = 0; for (let k = 0; k < (closedProf ? P : P - 1); k++) { const q = (k + 1) % P, W = Math.hypot(prof[q][0] - prof[k][0], prof[q][1] - prof[k][1]); this.quad(rows[i][k], rows[i][q], rows[i + 1][q], rows[i + 1][k], w, s, w + W, s + L); w += W } s += L } return this
  }
  get tris() { return this.b.reduce((n, k) => n + k.ni / 3, 0) }
  out(): Built[] { return this.b.map(k => k.out()) }
}
