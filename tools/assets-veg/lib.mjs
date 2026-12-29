// Small offline toolkit: seeded random, noise, vectors and a software rasteriser with a G-buffer. No GPU, so bakes never
// queue for the graphics lock.
import sharp from 'sharp'
export class Rng {
  constructor(s) { this.s = (s >>> 0) || 1 }
  next() { let t = this.s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 }
  r(a, b) { return a + (b - a) * this.next() }
  /** bell-shaped, about -1..1 */ n() { return (this.next() + this.next() + this.next()) * 2 / 3 - 1 }
  chance(p) { return this.next() < p }
  int(n) { return Math.floor(this.next() * n) }
}
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v
export const mix = (a, b, t) => a + (b - a) * t
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const hs = (x, y, s) => { let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(s | 0, 0x9e3779b1); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ h >>> 16) >>> 0) / 4294967296 }
export const hash = hs
/** Value noise 0..1; px, py > 0 make it repeat. */
export function noise(x, y, s = 0, px = 0, py = 0) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
  const wx = k => px ? ((k % px) + px) % px : k, wy = k => py ? ((k % py) + py) % py : k
  return mix(mix(hs(wx(i), wy(j), s), hs(wx(i + 1), wy(j), s), u), mix(hs(wx(i), wy(j + 1), s), hs(wx(i + 1), wy(j + 1), s), u), v)
}
export function fbm(x, y, s = 0, oct = 4, px = 0, py = 0) { let a = 0.5, v = 0, n = 0; for (let k = 0; k < oct; k++) { v += a * noise(x, y, s + k * 17, px, py); n += a; a *= 0.5; x *= 2; y *= 2; px *= 2; py *= 2 } return v / n }
export const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
export const enc = v => { v = clamp(v); return Math.round((v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255) }
export const hex = h => [lin(h >> 16 & 255), lin(h >> 8 & 255), lin(h & 255)]
export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  mad: (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, mix: (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)],
  /** turn v about unit axis k */ rot: (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), d = V.dot(k, v) * (1 - c), x = V.cross(k, v); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d] },
  /** some unit vector at right angles */ perp: a => V.norm(V.cross(a, Math.abs(a[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
}
/** Orthographic picture with depth. Larger z is nearer. Vertices are flat arrays: x y z nx ny nz s t (pixels for x, y; y down). */
export class Raster {
  constructor(w, h) { this.w = w; this.h = h; const n = w * h; this.z = new Float32Array(n).fill(-1e9); this.c = new Float32Array(n * 3); this.n = new Float32Array(n * 3); this.a = new Uint8Array(n); this.hits = new Uint8Array(n); this.x = new Float32Array(n * 2) }
  /** shade(s, t, out, nx, ny, nz) fills out = [r g b nx ny nz extra0 extra1] and returns false to cut the pixel. */
  tri(A, B, C, shade) {
    const { w, h, z: Z } = this, ar = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (Math.abs(ar) < 1e-9) return; const inv = 1 / ar
    const x0 = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(A[0], B[0], C[0]) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]) - 0.5)), y1 = Math.min(h - 1, Math.floor(Math.max(A[1], B[1], C[1]) - 0.5))
    const o = OUT
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5, w1 = ((px - A[0]) * (C[1] - A[1]) - (py - A[1]) * (C[0] - A[0])) * inv, w2 = ((B[0] - A[0]) * (py - A[1]) - (B[1] - A[1]) * (px - A[0])) * inv, w0 = 1 - w1 - w2
      if (w0 < 0 || w1 < 0 || w2 < 0) continue
      const k = y * w + x, z = A[2] * w0 + B[2] * w1 + C[2] * w2, front = z > Z[k]; if (!front && !this.count) continue
      const nx = A[3] * w0 + B[3] * w1 + C[3] * w2, ny = A[4] * w0 + B[4] * w1 + C[4] * w2, nz = A[5] * w0 + B[5] * w1 + C[5] * w2
      if (shade(A[6] * w0 + B[6] * w1 + C[6] * w2, A[7] * w0 + B[7] * w1 + C[7] * w2, o, nx, ny, nz) === false) continue
      if (this.hits[k] < 250) this.hits[k]++
      if (!front) continue
      Z[k] = z; this.a[k] = 1; const q = k * 3; this.c[q] = o[0]; this.c[q + 1] = o[1]; this.c[q + 2] = o[2]; this.n[q] = o[3]; this.n[q + 1] = o[4]; this.n[q + 2] = o[5]; this.x[k * 2] = o[6]; this.x[k * 2 + 1] = o[7]
    }
  }
}
const OUT = new Float64Array(8)
/** Box-filters a Raster down by f. Returns linear colour (alpha-weighted), alpha, mean normal, mean depth and hits. */
export function resolve(R, f) {
  const w = R.w / f | 0, h = R.h / f | 0, n = w * h, c = new Float32Array(n * 3), a = new Float32Array(n), nm = new Float32Array(n * 3), z = new Float32Array(n), t = new Float32Array(n), x = new Float32Array(n * 2)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let k = 0, r = 0, g = 0, b = 0, X = 0, Y = 0, Zz = 0, d = 0, hh = 0, e = 0, e2 = 0
    for (let q = 0; q < f; q++) for (let p = 0; p < f; p++) { const s = (j * f + q) * R.w + i * f + p; if (!R.a[s]) continue; k++; r += R.c[s * 3]; g += R.c[s * 3 + 1]; b += R.c[s * 3 + 2]; X += R.n[s * 3]; Y += R.n[s * 3 + 1]; Zz += R.n[s * 3 + 2]; d += R.z[s]; hh += R.hits[s]; e += R.x[s * 2]; e2 += R.x[s * 2 + 1] }
    const o = j * w + i; a[o] = k / (f * f); if (k) { c[o * 3] = r / k; c[o * 3 + 1] = g / k; c[o * 3 + 2] = b / k; const l = Math.hypot(X, Y, Zz) || 1; nm[o * 3] = X / l; nm[o * 3 + 1] = Y / l; nm[o * 3 + 2] = Zz / l; z[o] = d / k; t[o] = hh / k; x[o * 2] = e / k; x[o * 2 + 1] = e2 / k }
  }
  return { w, h, c, a, n: nm, z, t, x }
}
/** Push-pull: fills empty texels of `chans` interleaved values from their neighbours, so filtering never pulls in black. */
export function bleed(v, ch, a, w, h) {
  const L = [{ v, a: Float32Array.from(a, q => q > 0.02 ? 1 : 0), w, h }]
  while (L.at(-1).w > 1 || L.at(-1).h > 1) {
    const p = L.at(-1), W = Math.max(1, p.w >> 1), H = Math.max(1, p.h >> 1), nv = new Float32Array(W * H * ch), na = new Float32Array(W * H)
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let s = 0; for (let q = 0; q < 2; q++) for (let r = 0; r < 2; r++) { const k = Math.min(p.h - 1, j * 2 + q) * p.w + Math.min(p.w - 1, i * 2 + r), A = p.a[k]; s += A; for (let c = 0; c < ch; c++) nv[(j * W + i) * ch + c] += p.v[k * ch + c] * A } if (s) for (let c = 0; c < ch; c++) nv[(j * W + i) * ch + c] /= s; na[j * W + i] = s ? 1 : 0 }
    L.push({ v: nv, a: na, w: W, h: H })
  }
  for (let l = L.length - 2; l >= 0; l--) { const p = L[l], q = L[l + 1]; for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const k = j * p.w + i; if (p.a[k]) continue; const m = Math.min(q.h - 1, j >> 1) * q.w + Math.min(q.w - 1, i >> 1); for (let c = 0; c < ch; c++) p.v[k * ch + c] = q.v[m * ch + c] } }
  return v
}
export const half = (v, ch, w, h) => { const W = w >> 1, H = h >> 1, o = new Float32Array(W * H * ch); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) for (let c = 0; c < ch; c++) o[(j * W + i) * ch + c] = (v[(j * 2 * w + i * 2) * ch + c] + v[(j * 2 * w + i * 2 + 1) * ch + c] + v[((j * 2 + 1) * w + i * 2) * ch + c] + v[((j * 2 + 1) * w + i * 2 + 1) * ch + c]) / 4; return o }
export const png = (buf, w, h, ch, file) => sharp(Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength), { raw: { width: w, height: h, channels: ch } }).png({ compressionLevel: 6 }).toFile(file)
