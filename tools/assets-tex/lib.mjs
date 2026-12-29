// Image maths for the texture build. All images are Float32 planes interleaved by channel, periodic at the edges unless said.
// Rows run top to bottom while working; `pack` flips them so that v = 0 is the bottom edge in the shipped files.
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
const sharp = createRequire(import.meta.url)('sharp')
sharp.concurrency(2)
export { sharp }
export const ROOT = path.resolve(import.meta.dirname, '../..'), RAW = path.join(ROOT, 'data/raw/tex'), WORK = path.join(RAW, '_work')
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const toLin = c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
export const toSrgb = c => c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055
export const hex = h => [1, 3, 5].map(i => toLin(parseInt(h.slice(i, i + 2), 16) / 255))
export const img = (w, h, c, fill = 0) => ({ w, h, c, d: new Float32Array(w * h * c).fill(fill) })
export const clone = a => ({ ...a, d: a.d.slice() })
export const rng = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

/** Separable resample with a Lanczos-2 kernel, wrapping (or clamping) at the edges, so scaling never breaks a tile. */
export function resize(a, W, H = W, wrap = true) {
  if (a.w === W && a.h === H) return a
  const pass = (src, w, h, c, W2) => { // along x
    const s = w / W2, sup = Math.max(1, s) * 2, out = new Float32Array(W2 * h * c)
    for (let x = 0; x < W2; x++) {
      const cx = (x + 0.5) * s - 0.5, lo = Math.ceil(cx - sup), hi = Math.floor(cx + sup), idx = [], wt = []; let sum = 0
      for (let i = lo; i <= hi; i++) { const t = (i - cx) / Math.max(1, s), p = Math.PI * t, v = Math.abs(t) < 1e-6 ? 1 : Math.abs(t) >= 2 ? 0 : 2 * Math.sin(p) * Math.sin(p / 2) / (p * p); if (!v) continue; idx.push(wrap ? ((i % w) + w) % w : clamp(i, 0, w - 1)); wt.push(v); sum += v }
      for (let k = 0; k < wt.length; k++) wt[k] /= sum
      for (let y = 0; y < h; y++) for (let q = 0; q < c; q++) { let v = 0; const r = y * w; for (let k = 0; k < wt.length; k++) v += src[(r + idx[k]) * c + q] * wt[k]; out[(y * W2 + x) * c + q] = v }
    }
    return out
  }
  const flip = (src, w, h, c) => { const o = new Float32Array(src.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let q = 0; q < c; q++) o[(x * h + y) * c + q] = src[(y * w + x) * c + q]; return o }
  let d = pass(a.d, a.w, a.h, a.c, W); d = flip(d, W, a.h, a.c); d = pass(d, a.h, W, a.c, H); d = flip(d, H, W, a.c)
  return { w: W, h: H, c: a.c, d }
}
const find = (id, map) => { const dir = path.join(RAW, id), f = fs.existsSync(dir) && fs.readdirSync(dir).find(f => f.startsWith(map + '.')); return f ? path.join(dir, f) : null }
/** Reads one map of a scan. kind: 'color' gives linear rgb, 'normal' gives xy in -1..1, others one plane in 0..1. */
export async function load(id, map, W, H = W, opt = {}) {
  const f = find(id, map); if (!f) return null
  const c = map === 'color' || map === 'normal' ? 3 : 1, meta = await sharp(f).metadata(), deep = meta.depth === 'ushort'
  let s = sharp(f).removeAlpha(); if (opt.crop) { const [x, y, w, h] = opt.crop; s = s.extract({ left: Math.round(x * meta.width), top: Math.round(y * meta.height), width: Math.round(w * meta.width), height: Math.round(h * meta.height) }) }
  s = c === 1 ? s.toColourspace(deep ? 'grey16' : 'b-w') : s.toColourspace('srgb')
  const { data, info } = await s.raw({ depth: deep && c === 1 ? 'ushort' : 'uchar' }).toBuffer({ resolveWithObject: true })
  const buf = deep && c === 1 ? new Uint16Array(data.buffer, data.byteOffset, data.length / 2) : data, max = deep && c === 1 ? 65535 : 255, n = info.width * info.height, ch = info.channels, o = img(info.width, info.height, c)
  if (map === 'color') { const lut = Float32Array.from({ length: 256 }, (_, i) => toLin(i / 255)); for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) o.d[i * 3 + q] = lut[buf[i * ch + Math.min(q, ch - 1)]] } else if (c === 3) for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) o.d[i * 3 + q] = buf[i * ch + q] / 127.5 - 1
  else for (let i = 0; i < n; i++) o.d[i] = buf[i * ch] / max
  let r = W ? resize(o, W, H, opt.wrap ?? true) : o
  if (map === 'color' || c === 1) for (let i = 0; i < r.d.length; i++) r.d[i] = clamp(r.d[i])
  if (map === 'normal') { const q = img(r.w, r.h, 2); for (let i = 0; i < r.w * r.h; i++) { q.d[i * 2] = r.d[i * 3]; q.d[i * 2 + 1] = r.d[i * 3 + 1] } r = q }
  return r
}
/** Periodic blur, close to a Gaussian (three box passes). sigma in pixels; sy for a different vertical sigma. */
export function blur(a, sigma, sy = sigma, wrap = true) {
  const box = (src, w, h, c, r) => { const out = new Float32Array(src.length), n = 2 * r + 1; for (let y = 0; y < h; y++) for (let q = 0; q < c; q++) { const at = x => src[(y * w + (wrap ? ((x % w) + w) % w : clamp(x, 0, w - 1))) * c + q]; let s = 0; for (let x = -r; x <= r; x++) s += at(x); for (let x = 0; x < w; x++) { out[(y * w + x) * c + q] = s / n; s += at(x + r + 1) - at(x - r) } } return out }
  const flip = (src, w, h, c) => { const o = new Float32Array(src.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let q = 0; q < c; q++) o[(x * h + y) * c + q] = src[(y * w + x) * c + q]; return o }
  const rad = s => Math.round((Math.sqrt(4 * s * s + 1) - 1) / 2); let d = a.d; const rx = rad(sigma), ry = rad(sy)
  if (rx > 0) for (let i = 0; i < 3; i++) d = box(d, a.w, a.h, a.c, rx)
  if (ry > 0) { d = flip(d, a.w, a.h, a.c); for (let i = 0; i < 3; i++) d = box(d, a.h, a.w, a.c, ry); d = flip(d, a.h, a.w, a.c) }
  return { ...a, d: d === a.d ? d.slice() : d }
}
export const mean = a => { const m = new Array(a.c).fill(0), n = a.w * a.h; for (let i = 0; i < n; i++) for (let q = 0; q < a.c; q++) m[q] += a.d[i * a.c + q]; return m.map(v => v / n) }
export const luma = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b
export const map1 = (a, f) => { const o = img(a.w, a.h, 1); for (let i = 0; i < a.w * a.h; i++) o.d[i] = f(i); return o }
export const lum = a => map1(a, i => luma(a.d[i * 3], a.d[i * 3 + 1], a.d[i * 3 + 2]))
/** Takes out slow brightness and colour drift so that a tile does not show as a chequerboard from afar. */
export function even(col, k = 0.8, sigma = 0.12) {
  if (!k) return col
  const lo = blur(col, col.w * sigma, col.h * sigma), m = mean(col), o = clone(col), n = col.w * col.h
  for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) o.d[i * 3 + q] = col.d[i * 3 + q] * (m[q] / Math.max(1e-4, lo.d[i * 3 + q])) ** k
  return o
}
/** Colour grading in linear light: saturation, contrast about the mean, then a move of the mean to `target` (hex sRGB). */
export function grade(col, { target, sat = 1, contrast = 1, hue = 1 } = {}) {
  const o = clone(col), n = col.w * col.h; let m = mean(o)
  for (let i = 0; i < n; i++) { const k = i * 3, L = luma(o.d[k], o.d[k + 1], o.d[k + 2]); for (let q = 0; q < 3; q++) o.d[k + q] = Math.max(0, L + (o.d[k + q] - L) * sat) }
  if (contrast !== 1) { m = mean(o); const L0 = luma(...m); for (let i = 0; i < n; i++) { const k = i * 3, L = Math.max(1e-4, luma(o.d[k], o.d[k + 1], o.d[k + 2])), g = (L / L0) ** (contrast - 1); for (let q = 0; q < 3; q++) o.d[k + q] *= g } }
  if (target) { const t = typeof target === 'string' ? hex(target) : target; for (let pass = 0; pass < 3; pass++) { m = mean(o); const L0 = luma(...m), Lt = luma(...t); for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) o.d[i * 3 + q] = clamp(o.d[i * 3 + q] * lerp(Lt / L0, t[q] / Math.max(1e-4, m[q]), hue)) } }
  return o
}
/** Percentile range of a plane. */
export function range(a, lo = 0.01, hi = 0.99) { const s = Float32Array.from({ length: Math.min(a.d.length, 65536) }, (_, i, st = Math.max(1, Math.floor(a.d.length / 65536))) => a.d[i * st]).sort(); return [s[Math.floor(lo * (s.length - 1))], s[Math.floor(hi * (s.length - 1))]] }
export const norm01 = (a, lo = 0.005, hi = 0.995) => { const [x, y] = range(a, lo, hi), o = clone(a); for (let i = 0; i < o.d.length; i++) o.d[i] = clamp((o.d[i] - x) / Math.max(1e-5, y - x)); return o }
/** Tangent normal (x right, y up) from a height plane in metres spread over `metres`. */
export function normalOf(h, metres) {
  const o = img(h.w, h.h, 2), px = metres / h.w, W = h.w, H = h.h
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = (h.d[y * W + (x + 1) % W] - h.d[y * W + (x + W - 1) % W]) / (2 * px), dy = (h.d[((y + 1) % H) * W + x] - h.d[((y + H - 1) % H) * W + x]) / (2 * px), l = 1 / Math.hypot(dx, dy, 1), i = (y * W + x) * 2; o.d[i] = -dx * l; o.d[i + 1] = dy * l }
  return o
}
export function addNormal(a, b, k = 1, ka = 1) { const o = clone(a); for (let i = 0; i < o.d.length; i += 2) { let x = a.d[i] * ka + b.d[i] * k, y = a.d[i + 1] * ka + b.d[i + 1] * k; const l = Math.hypot(x, y); if (l > 0.97) { x *= 0.97 / l; y *= 0.97 / l } o.d[i] = x; o.d[i + 1] = y } return o }
/** Periodic value noise, fbm. f = cells across the tile. */
export function noise(W, H, f, seed = 1, oct = 4, gain = 0.5, fy = f) {
  const o = img(W, H, 1); let amp = 1, tot = 0
  for (let q = 0; q < oct; q++, amp *= gain, f *= 2, fy *= 2) { const r = rng(seed * 977 + q), g = Float32Array.from({ length: f * fy }, () => r()); tot += amp
    for (let y = 0; y < H; y++) { const v = (y + 0.5) / H * fy - 0.5, y0 = Math.floor(v), ty = v - y0, sy = ty * ty * (3 - 2 * ty), a = ((y0 % fy) + fy) % fy, b = (a + 1) % fy; for (let x = 0; x < W; x++) { const u = (x + 0.5) / W * f - 0.5, x0 = Math.floor(u), tx = u - x0, sx = tx * tx * (3 - 2 * tx), c = ((x0 % f) + f) % f, d = (c + 1) % f; o.d[y * W + x] += amp * lerp(lerp(g[a * f + c], g[a * f + d], sx), lerp(g[b * f + c], g[b * f + d], sx), sy) } } }
  for (let i = 0; i < o.d.length; i++) o.d[i] /= tot
  return o
}
/** Worley cells: distance to the nearest and second point, and a random id, periodic. */
export function cells(W, H, f, seed = 1, fy = f) {
  const r = rng(seed), pts = Array.from({ length: f * fy }, () => [r(), r(), r()]), d1 = img(W, H, 1), d2 = img(W, H, 1), id = img(W, H, 1)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + 0.5) / W * f, v = (y + 0.5) / H * fy, cx = Math.floor(u), cy = Math.floor(v); let a = 9, b = 9, k = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = pts[(((cy + j) % fy + fy) % fy) * f + ((cx + i) % f + f) % f], D = Math.hypot(cx + i + p[0] - u, cy + j + p[1] - v); if (D < a) { b = a; a = D; k = p[2] } else if (D < b) b = D } const i = y * W + x; d1.d[i] = a; d2.d[i] = b; id.d[i] = k }
  return { d1, d2, id }
}
/** Closes a cropped image into a tile along x and/or y: the last `f` share is faded over the start along a noisy line. */
export function closeTile(a, f = 0.18, axes = 'xy') {
  let o = a
  for (const ax of axes) { const W = o.w, H = o.h, c = o.c, n = Math.round((ax === 'x' ? W : H) * f), W2 = ax === 'x' ? W - n : W, H2 = ax === 'y' ? H - n : H, r = img(W2, H2, c), nz = noise(W2, H2, 12, 5, 3)
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const p = ax === 'x' ? x : y, t = p < n ? smooth(0.25, 0.75, clamp(p / n + (nz.d[y * W2 + x] - 0.5) * 0.5 * Math.sin(Math.PI * p / n))) : 1, i = y * W + x, j = ax === 'x' ? i + W2 : i + H2 * W; for (let q = 0; q < c; q++) r.d[(y * W2 + x) * c + q] = t >= 1 ? o.d[i * c + q] : lerp(o.d[j * c + q], o.d[i * c + q], t) }
    o = r }
  return o
}
/** How visible the tile edge is: step across the edge divided by the usual step between neighbours. 1 = invisible. */
export function seam(a) {
  const { w, h, c, d } = a, L = (x, y) => { let s = 0; for (let q = 0; q < c; q++) s += d[(y * w + x) * c + q]; return s }; let ex = 0, ix = 0, ey = 0, iy = 0
  for (let y = 0; y < h; y++) { ex += Math.abs(L(0, y) - L(w - 1, y)); for (let k = 0; k < 8; k++) { const x = 1 + Math.floor((k + 0.5) / 8 * (w - 2)); ix += Math.abs(L(x, y) - L(x - 1, y)) / 8 } }
  for (let x = 0; x < w; x++) { ey += Math.abs(L(x, 0) - L(x, h - 1)); for (let k = 0; k < 8; k++) { const y = 1 + Math.floor((k + 0.5) / 8 * (h - 2)); iy += Math.abs(L(x, y) - L(x, y - 1)) / 8 } }
  return [ex / Math.max(1e-6, ix), ey / Math.max(1e-6, iy)]
}
const half = (a, c) => { const w = Math.max(1, a.w >> 1), h = Math.max(1, a.h >> 1), o = img(w, h, c), sx = a.w > 1 ? 1 : 0, sy = a.h > 1 ? 1 : 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let q = 0; q < c; q++) o.d[(y * w + x) * c + q] = (a.d[(2 * y * a.w + 2 * x) * c + q] + a.d[(2 * y * a.w + 2 * x + sx) * c + q] + a.d[((2 * y + sy) * a.w + 2 * x) * c + q] + a.d[((2 * y + sy) * a.w + 2 * x + sx) * c + q]) / 4; return o }
/** Mip chains. A: linear colour + a plane. cover: keep the share of texels above 0.5 alpha (leaves). Returns Uint8 RGBA, flipped so v goes up. */
export function mipsA(col, al, { cover = false, bleed = false } = {}) {
  const out = []; let c = col, a = al; const share = p => { let n = 0; for (const v of p.d) if (v >= 0.5) n++; return n / p.d.length }, want = cover ? share(al) : 0
  for (;;) {
    let k = 1; if (cover && c !== col) { let lo = 0.25, hi = 6; for (let i = 0; i < 16; i++) { k = (lo + hi) / 2; let n = 0; for (const v of a.d) if (v * k >= 0.5) n++; if (n / a.d.length < want) lo = k; else hi = k } }
    const b = Buffer.allocUnsafe(c.w * c.h * 4)
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const s = (c.h - 1 - y) * c.w + x, t = (y * c.w + x) * 4; for (let q = 0; q < 3; q++) b[t + q] = Math.round(toSrgb(clamp(c.d[s * 3 + q])) * 255); b[t + 3] = Math.round(clamp(a.d[s] * k) * 255) }
    out.push({ w: c.w, h: c.h, b }); if (c.w === 1 && c.h === 1) return out
    if (bleed) { // weight colour by coverage so that hidden texels never darken the edge
      const p = img(c.w, c.h, 3), q2 = img(c.w, c.h, 1); for (let i = 0; i < c.w * c.h; i++) { const w = a.d[i] + 0.004; q2.d[i] = w; for (let q = 0; q < 3; q++) p.d[i * 3 + q] = c.d[i * 3 + q] * w }
      const P = half(p, 3), Q = half(q2, 1); for (let i = 0; i < Q.d.length; i++) for (let q = 0; q < 3; q++) P.d[i * 3 + q] /= Q.d[i]; c = P
    } else c = half(c, 3)
    a = half(a, 1)
  }
}
/** B: normal xy, roughness, AO. Roughness grows down the chain by the spread of the normals (Toksvig), so far surfaces do not glitter. */
export function mipsB(nrm, rough, ao) {
  const W = nrm.w, H = nrm.h, v = img(W, H, 3), p = img(W, H, 2), out = []
  for (let i = 0; i < W * H; i++) { const x = nrm.d[i * 2], y = nrm.d[i * 2 + 1]; v.d[i * 3] = x; v.d[i * 3 + 1] = y; v.d[i * 3 + 2] = Math.sqrt(Math.max(0.05, 1 - x * x - y * y)); p.d[i * 2] = clamp(rough.d[i], 0.03, 1); p.d[i * 2 + 1] = clamp(ao.d[i]) }
  let a = v, b = p
  for (;;) {
    const o = Buffer.allocUnsafe(a.w * a.h * 4)
    for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { const s = (a.h - 1 - y) * a.w + x, t = (y * a.w + x) * 4, nx = a.d[s * 3], ny = a.d[s * 3 + 1], nz = a.d[s * 3 + 2], l = Math.min(1, Math.hypot(nx, ny, nz)), r = b.d[s * 2], vr = Math.min(0.35, (1 - l) / Math.max(l, 0.2)); o[t] = Math.round(clamp(nx / l * 0.5 + 0.5) * 255); o[t + 1] = Math.round(clamp(ny / l * 0.5 + 0.5) * 255); o[t + 2] = Math.round(clamp((r ** 4 + vr) ** 0.25) * 255); o[t + 3] = Math.round(clamp(b.d[s * 2 + 1]) * 255) }
    out.push({ w: a.w, h: a.h, b: o }); if (a.w === 1 && a.h === 1) return out
    a = half(a, 3); b = half(b, 2)
  }
}
/** Plain picture of a lit layer (daylight from the upper left, sky fill), for contact sheets. tint and gain as a shader would use them. */
export function lit(As, Bs, { tile = 1, out = 512, gain = 1, tint = [1, 1, 1], alphaOver = null, sun = [-0.45, 0.55, 0.7] } = {}) {
  const pick = c => c[Math.min(c.length - 1, Math.max(0, Math.floor(Math.log2(c[0].w * tile / out) + 0.3)))], A = pick(As), B = pick(Bs), o = Buffer.alloc(out * out * 3), l = Math.hypot(...sun), L = sun.map(v => v / l), H = [L[0], L[1], L[2] + 1], hl = Math.hypot(...H), Hh = H.map(v => v / hl)
  const at = (t, u, v, q) => { const X = u * t.w - 0.5, Y = v * t.h - 0.5, x0 = Math.floor(X), y0 = Math.floor(Y), fx = X - x0, fy = Y - y0, x = ((x0 % t.w) + t.w) % t.w, y = ((y0 % t.h) + t.h) % t.h, x1 = (x + 1) % t.w, y1 = (y + 1) % t.h, g = (a, b) => t.b[(b * t.w + a) * 4 + q]; return lerp(lerp(g(x, y), g(x1, y), fx), lerp(g(x, y1), g(x1, y1), fx), fy) / 255 }
  for (let y = 0; y < out; y++) for (let x = 0; x < out; x++) { const u = ((x + 0.5) / out * tile) % 1, v = ((out - y - 0.5) / out * tile) % 1, nx = at(B, u, v, 0) * 2 - 1, ny = at(B, u, v, 1) * 2 - 1, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), r = at(B, u, v, 2), ao = at(B, u, v, 3), nl = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), nh = Math.max(0, nx * Hh[0] + ny * Hh[1] + nz * Hh[2]), a2 = Math.max(0.002, r ** 4), D = a2 / (Math.PI * (nh * nh * (a2 - 1) + 1) ** 2), a = at(A, u, v, 3)
    for (let q = 0; q < 3; q++) { let c = toLin(at(A, u, v, q)) * gain * tint[q]; let e = c * (nl * 1.05 * [1, 0.95, 0.86][q] + ao * 0.42 * [0.85, 0.95, 1.12][q]) + 0.04 * D * nl * 0.8 * 0.25; if (alphaOver) e = lerp(alphaOver[q], e, a); o[(y * out + x) * 3 + q] = Math.round(toSrgb(clamp(e)) * 255) } }
  return o
}
