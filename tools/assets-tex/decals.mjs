// Marks laid over a surface. Alpha = how much the decal covers. 512 px each; `size` is metres, width x height.
//   on    road, wall or any       wrap   axis along which the picture repeats (v up the wall or along the road)
// Drawn in code unless `src` names a scan. No lettering anywhere: posters are blank or invented blocks of colour.
import { load, resize, img, blur, clamp, lerp, smooth, hex, rng, noise, cells, norm01, normalOf, grade, even, lum, addNormal, closeTile } from './lib.mjs'
const N = 512, P = (f, c = 1) => { const o = img(N, N, c), t = new Array(c); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = f((x + 0.5) / N, (y + 0.5) / N, y * N + x, t); if (c === 1) o.d[y * N + x] = v; else for (let q = 0; q < c; q++) o.d[(y * N + x) * c + q] = v[q] } return o }
const n = (f, seed, oct = 4, fy = f, g = 0.5) => norm01(noise(N, N, f, seed, oct, g, fy)), flat = () => img(N, N, 2)
const paint = (cols, t) => { const c = cols.map(hex); return P((u, v, i) => { const k = clamp(t.d[i]) * (c.length - 1), a = Math.min(c.length - 2, k | 0); return c[a].map((x, q) => lerp(x, c[a + 1][q], k - a)) }, 3) }
/** Normals of a height plane that is `size` metres wide and high (they may differ). */
const bumps = (h, size) => { const o = normalOf(h, size[0]), k = size[0] / size[1]; for (let i = 1; i < o.d.length; i += 2) o.d[i] = clamp(o.d[i] * k, -0.95, 0.95); return o }
const pack = o => ({ nrm: o.nrm ?? flat(), rough: o.rough ?? img(N, N, 1, 0.9), ao: o.ao ?? img(N, N, 1, 1), h: o.al, ...o })
const edge = (u, v, w = 0.04) => Math.min(smooth(0, w, u), smooth(0, w, 1 - u), smooth(0, w, v), smooth(0, w, 1 - v))
/** Soft-edged blob whose outline is roughened by noise. */
const blob = (seed, r = 0.36, rag = 0.16, soft = 0.03, f = 5) => { const z = n(f, seed, 5); return P((u, v, i) => smooth(r + soft, r - soft, Math.hypot(u - 0.5, v - 0.5) + (z.d[i] - 0.5) * rag * 2) * edge(u, v)) }

/** Crack lines: random walks along v that close on themselves, with side branches. */
function crackLong() {
  const r = rng(3), D = img(N, N, 1, 1), wob = (seed, a) => { const R = rng(seed), k = [1, 2, 3, 5, 8, 13, 21].map((f, i) => [f, R() * 6.28, a / (i * 0.75 + 1)]); return v => k.reduce((s, [f, p, A]) => s + A * Math.sin(6.2832 * f * v + p), 0) }
  const put = (x, y, w) => { const R = Math.ceil(w + 3); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const X = Math.round(x) + i, Y = ((Math.round(y) + j) % N + N) % N; if (X < 0 || X >= N) continue; const d = Math.hypot(X - x, (Math.round(y) + j - y) * 4); const k = Y * N + X; D.d[k] = Math.min(D.d[k], clamp((d - w) / 5 + 0.2)) } }
  const main = wob(4, 0.075), wid = wob(9, 0.5); for (let i = 0; i < N * 3; i++) { const v = i / (N * 3); put((0.5 + main(v)) * N, v * N, 1.6 + 1.5 * clamp(0.5 + wid(v))) }
  for (let b = 0; b < 9; b++) { let v = r(), x = (0.5 + main(v)) * N, y = v * N, a = (r() < 0.5 ? -1 : 1) * (0.8 + r() * 0.7), L = 40 + r() * 90; for (let i = 0; i < L; i++) { a += (r() - 0.5) * 0.35; x += Math.sin(a) * 1.4; y += Math.cos(a) * 0.45; put(x, y, 1.3 * (1 - i / L)) } }
  const grit = n(64, 5, 2), al = P((u, v, i) => (1 - smooth(0.1, 0.9, D.d[i])) * edge(u, 0.5) * (0.82 + 0.18 * grit.d[i])), h = P((u, v, i) => -0.006 * (1 - smooth(0, 0.75, D.d[i])))
  return pack({ col: paint(['#1c1a17', '#2b2823', '#4a443a'], P((u, v, i) => D.d[i] * 0.8 + 0.2 * grit.d[i])), al, nrm: bumps(h, [1, 4]), ao: P((u, v, i) => 0.55 + 0.45 * D.d[i]) })
}
function crackWeb() { // alligator cracking: polygons with dust in the joints
  const wx = noise(N, N, 6, 41, 3), wy = noise(N, N, 6, 42, 3), c = cells(N, N, 13, 8), at = (p, x, y) => p.d[(((y | 0) % N + N) % N) * N + (((x | 0) % N + N) % N)], m = blob(44, 0.37, 0.2, 0.09, 4), z = n(9, 45, 3)
  const g = P((u, v, i) => { const x = u * N + (wx.d[i] - 0.5) * 60, y = v * N + (wy.d[i] - 0.5) * 60; return at(c.d2, x, y) - at(c.d1, x, y) }), w = blur(g, 0.7), al = P((u, v, i) => (1 - smooth(0.03, 0.11 + 0.05 * z.d[i], w.d[i])) * m.d[i])
  return pack({ col: paint(['#1f1c18', '#3b352c'], z), al, nrm: bumps(P((u, v, i) => -0.008 * (1 - smooth(0.02, 0.2, w.d[i])) * m.d[i]), [2, 2]), ao: P((u, v, i) => 1 - 0.4 * al.d[i]) })
}
/** Drips: many small spots around a centre (`strip`: along a line, closing in v). */
function oil(seed, count, strip, size) {
  const r = rng(seed), a = img(N, N, 1), gs = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r()), A = size[0] / size[1]
  for (let k = 0; k < count; k++) { const big = k < (strip ? 7 : 4), x = 0.5 + gs() * (big ? 0.05 : strip ? 0.12 : 0.13), y = strip ? r() : 0.5 + gs() * (big ? 0.05 : 0.13), R = (big ? 0.08 + 0.07 * r() : 0.006 + 0.028 * r() ** 2.5) * (strip ? 1.1 : 1), s = 0.35 + 0.5 * r()
    const x0 = Math.floor((x - R * 1.6) * N), x1 = Math.ceil((x + R * 1.6) * N), y0 = Math.floor((y - R * 1.6 * A) * N), y1 = Math.ceil((y + R * 1.6 * A) * N)
    for (let Y = y0; Y <= y1; Y++) for (let X = Math.max(0, x0); X <= Math.min(N - 1, x1); X++) { if (!strip && (Y < 0 || Y >= N)) continue; const d = Math.hypot(X / N - x, (Y / N - y) / A) / R, i = ((Y % N + N) % N) * N + X, v = s * smooth(1.35, 0.35, d); a.d[i] = 1 - (1 - a.d[i]) * (1 - v) } }
  const z = n(12, seed + 1, 5), al = P((u, v, i) => clamp(a.d[i] * (0.62 + 0.5 * z.d[i])) * edge(u, strip ? 0.5 : v) * 0.86)
  return pack({ col: paint(['#14110e', '#221d17'], z), al, rough: P((u, v, i) => 0.62 - 0.22 * a.d[i]) })
}
/** Repair of newer asphalt. shape(u, v, i) = signed distance from the edge in metres, positive inside. */
async function patch(id, tone, size, shape, seal, wrapY = false) {
  const t = 1.6, W = Math.round(N * t / size[0]), H = Math.round(N * t / size[1]), scan = await load(id, 'color', W, H), sn = await load(id, 'normal', W, H), c = grade(even(scan, 0.7), { target: tone }), z = n(20, 71, 4), z2 = n(4, 72, 3), at = (p, x, y, q) => p.d[((y % p.h) * p.w + x % p.w) * p.c + q], s = P((u, v, i) => shape(u, v) + (z.d[i] - 0.5) * 0.05), S0 = hex('#1a1816')
  const inside = P((u, v, i) => smooth(-0.004, 0.012, s.d[i]) * (wrapY ? edge(u, 0.5, 0.01) : edge(u, v, 0.01))), rim = P((u, v, i) => seal * smooth(0.055, 0.02, Math.abs(s.d[i] - 0.02)))
  const col = P((u, v, i) => { const x = i % N, y = (i / N) | 0, k = 0.86 + 0.28 * z2.d[i]; return [0, 1, 2].map(q => lerp(at(c, x, y, q) * k, S0[q], rim.d[i] * 0.75)) }, 3), nr = bumps(P((u, v, i) => 0.008 * smooth(-0.01, 0.05, s.d[i])), size), d = P((u, v, i) => [at(sn, i % N, (i / N) | 0, 0), at(sn, i % N, (i / N) | 0, 1)], 2)
  return pack({ col, al: P((u, v, i) => inside.d[i] * 0.97), nrm: addNormal(d, nr), rough: P((u, v, i) => 0.88 - 0.25 * rim.d[i]) })
}
const box = (w, h, W, H, r = 0.05) => (u, v) => { const x = Math.abs(u - 0.5) * W - w / 2 + r, y = Math.abs(v - 0.5) * H - h / 2 + r; return r - Math.hypot(Math.max(x, 0), Math.max(y, 0)) - Math.min(Math.max(x, y), 0) }
/** Concrete cover in a plain steel ring or frame; the concrete is scanned, the metal is drawn. */
async function cover(square) {
  const c = grade(await load(square ? 'ManholeCover011' : 'ManholeCover003', 'color', N, N, { wrap: false, crop: square ? [0.14, 0.14, 0.7, 0.7] : [0.3, 0.3, 0.4, 0.4] }), { target: '#8f877a', sat: 0.6 }), cn = await load(square ? 'ManholeCover011' : 'ManholeCover003', 'normal', N, N, { wrap: false, crop: square ? [0.14, 0.14, 0.7, 0.7] : [0.3, 0.3, 0.4, 0.4] })
  const D = square ? (u, v) => Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) : (u, v) => Math.hypot(u - 0.5, v - 0.5), z = n(10, 81, 5), rust = n(6, 82, 5), steel = hex('#4a4139'), ru = hex('#6d4227'), dirt = hex('#2a251f'), ring = d => smooth(0.4, 0.405, d) * smooth(0.475, 0.47, d), gap = d => smooth(0.012, 0.004, Math.abs(d - 0.392)) + smooth(0.01, 0.003, Math.abs(d - 0.48))
  const lift = (u, v) => [[0.5, 0.27], [0.5, 0.73]].some(([x, y]) => Math.hypot((u - x) * 0.45, v - y) < 0.022) // two lifting slots
  const h = P((u, v) => { const d = D(u, v); return ring(d) * 0.006 - gap(d) * 0.006 - (lift(u, v) ? 0.012 : 0) }), al = P((u, v, i) => smooth(0.497, 0.486, D(u, v) + (z.d[i] - 0.5) * 0.012))
  const col = P((u, v, i) => { const d = D(u, v), r = ring(d), g = clamp(gap(d) + (lift(u, v) ? 1 : 0)); return [0, 1, 2].map(q => lerp(lerp(c.d[i * 3 + q] * (0.8 + 0.35 * z.d[i]), lerp(steel[q], ru[q], smooth(0.45, 0.75, rust.d[i])), r), dirt[q], g * 0.85)) }, 3)
  const nr = bumps(blur(h, 1), [0.7, 0.7]); for (let i = 0; i < N * N; i++) { const inn = smooth(0.395, 0.385, D((i % N + 0.5) / N, (((i / N) | 0) + 0.5) / N)); nr.d[i * 2] = clamp(nr.d[i * 2] + cn.d[i * 2] * inn * 0.7, -0.95, 0.95); nr.d[i * 2 + 1] = clamp(nr.d[i * 2 + 1] + cn.d[i * 2 + 1] * inn * 0.7, -0.95, 0.95) }
  return pack({ col, al, nrm: nr, rough: P((u, v, i) => lerp(0.86, 0.45 + 0.35 * rust.d[i], ring(D(u, v)))), ao: P((u, v) => 1 - 0.6 * clamp(gap(D(u, v)) + (lift(u, v) ? 1 : 0))) })
}
function grate() { // cast-iron storm drain, bars across the flow
  const z = n(10, 91, 5), fr = (u, v) => Math.max(Math.abs(u - 0.5) / 0.5, Math.abs(v - 0.5) / 0.5), slot = (u, v) => { const w = Math.abs(((u * 11) % 1) - 0.5), inn = smooth(0.86, 0.84, fr(u, v)) * smooth(0.03, 0.045, Math.abs(v - 0.5)); return smooth(0.3, 0.24, w) * inn }, h = P((u, v) => -0.03 * slot(u, v))
  return pack({ col: P((u, v, i) => { const s = slot(u, v), a = hex('#4b443c'), b = hex('#6a4a32'), k = smooth(0.4, 0.8, z.d[i]); return a.map((x, q) => lerp(lerp(x, b[q], k * 0.7), 0.006, s)) }, 3), al: P((u, v) => smooth(1, 0.985, fr(u, v))), nrm: bumps(blur(h, 1.2), [0.6, 0.45]), rough: P((u, v, i) => lerp(0.5 + 0.3 * z.d[i], 1, slot(u, v))), ao: P((u, v) => 1 - 0.85 * slot(u, v)) })
}
function skid() { // two faint ribs, fading in and out along v
  const g = n(110, 101, 2, 14), z = n(3, 102, 3, 6)
  return pack({ col: paint(['#15130f', '#1f1c18'], z), al: P((u, v, i) => { const x = Math.abs(u - 0.5) * 2, rib = 0.6 + 0.4 * smooth(0.12, 0.3, Math.abs(x - 0.32)); return smooth(0.86, 0.66, x) * rib * smooth(0, 0.22, v) * smooth(1, 0.72, v) * (0.35 + 0.65 * g.d[i]) * (0.6 + 0.4 * z.d[i]) * 0.72 }), rough: img(N, N, 1, 0.75) })
}
async function tread() { // mud print of a tyre, from a scan turned to run along v
  const s = norm01(await load('TireTracks001', 'height', N * 4, N, { wrap: true })), z = n(5, 111, 4), h = P((u, v) => { const X = Math.min(N * 4 - 1, Math.floor(v * N * 2)), Y = Math.floor(u * N); return s.d[Y * N * 4 + X] }), c = closeTile({ ...h }, 0.12, 'y'), k = resize(c, N, N)
  return pack({ col: paint(['#7a6248', '#94795a', '#a68b69'], k), al: P((u, v, i) => smooth(0.5, 0.4, Math.abs(u - 0.5)) * (0.25 + 0.6 * smooth(0.3, 0.75, k.d[i])) * smooth(0.12, 0.6, z.d[i] + 0.15)), nrm: bumps(P((u, v, i) => 0.004 * k.d[i]), [0.3, 1.2]), rough: img(N, N, 1, 0.95) })
}
function wet() { const m = blob(121, 0.31, 0.3, 0.05, 3), z = n(7, 122, 4), p = P((u, v, i) => smooth(0.5, 0.95, m.d[i]) * smooth(0.35, 0.6, z.d[i])); return pack({ col: paint(['#1b1814', '#26221c'], z), al: P((u, v, i) => 0.62 * m.d[i] + 0.12 * p.d[i]), rough: P((u, v, i) => lerp(0.42, 0.06, p.d[i])) }) }
function paan() { // betel spit: a splash, runs down, old and faded
  const r = rng(131), a = img(N, N, 1), z = n(16, 132, 4), dot = (x, y, R, s) => { for (let Y = Math.max(0, Math.floor((y - R) * N)); Y <= Math.min(N - 1, Math.ceil((y + R) * N)); Y++) for (let X = Math.max(0, Math.floor((x - R) * N)); X <= Math.min(N - 1, Math.ceil((x + R) * N)); X++) { const d = Math.hypot(X / N - x, Y / N - y) / R, i = Y * N + X; a.d[i] = 1 - (1 - a.d[i]) * (1 - s * smooth(1, 0.55, d)) } }
  for (let k = 0; k < 150; k++) { const t = 6.2832 * r(), q = r() ** 1.7 * 0.34; dot(0.5 + Math.cos(t) * q * 1.2, 0.33 + Math.sin(t) * q * 0.8, 0.004 + 0.032 * r() ** 3 * (1 - q * 1.6), 0.35 + 0.4 * r()) }
  for (let k = 0; k < 11; k++) { let x = 0.5 + (r() - 0.5) * 0.4, y = 0.34 + r() * 0.08, L = 0.12 + 0.38 * r() ** 2; for (let s = 0; s < 1; s += 0.012) { dot(x + Math.sin(s * 9 + k) * 0.002, y + s * L, 0.0075 * (1 - 0.45 * s), 0.32) } }
  return pack({ col: paint(['#4a1c12', '#66291a', '#7a3a24'], z), al: P((u, v, i) => clamp(a.d[i]) * (0.45 + 0.35 * z.d[i]) * 0.72 * edge(u, v)), rough: img(N, N, 1, 0.8) })
}
function dust() { const a = n(3, 141, 6), b = n(24, 142, 3), c = n(5, 143, 4, 2); return pack({ col: paint(['#9a7f60', '#ad9474', '#bba687'], b), al: P((u, v, i) => 0.72 * smooth(0.3, 0.85, 0.6 * a.d[i] + 0.28 * c.d[i] + 0.12 * b.d[i])), rough: img(N, N, 1, 0.98) }) }
/** Leak scans hold alpha; colour is ours. */
async function leak(id, cols, k, wrapX, crop) { const s = norm01(await load(id, 'alpha', N, N, { wrap: wrapX, crop }), 0.001, 0.999), z = n(10, 151, 4), side = wrapX ? 0.5 : null; return pack({ col: paint(cols, z), al: P((u, v, i) => clamp(s.d[i] * k) * smooth(0, 0.02, v) * smooth(1, 0.97, v) * (side === null ? smooth(0, 0.04, u) * smooth(1, 0.96, u) : 1)), rough: img(N, N, 1, 0.92) }) }
/** What is left of a bill: torn paper, paste marks, faded ink. inks = invented blocks, or none. */
function poster(seed, paper, inks) {
  const z = n(5, seed, 5), f = n(60, seed + 1, 3), cr = n(4, seed + 2, 4, 7), r = rng(seed + 3), keep = P((u, v, i) => { const e = edge(u, v, 0.012), hole = z.d[i] * 0.75 + 0.35 * (1 - Math.abs(v - 0.35) * 1.3); return e * smooth(0.4, 0.425, hole) }), paste = P((u, v, i) => edge(u, v, 0.03) * (0.16 + 0.2 * f.d[i])), pc = hex(paper), glue = hex('#8c826f')
  const bands = inks.map((c, k) => [hex(c), 0.06 + 0.88 * (k + r() * 0.25) / inks.length, 0.55 * 0.88 / inks.length * (0.6 + 0.6 * r()), 0.08 + 0.12 * r(), 0.92 - 0.35 * r()])
  const col = P((u, v, i) => { let c = pc.map(x => x * (0.84 + 0.22 * cr.d[i])); for (const [k, y, h, a, b] of bands) if (v > y && v < y + h && u > a && u < b) c = c.map((x, q) => lerp(x, k[q], 0.62 * (0.7 + 0.3 * f.d[i]))); return c.map((x, q) => lerp(glue[q], x, keep.d[i])) }, 3)
  return pack({ col, al: P((u, v, i) => Math.max(paste.d[i], keep.d[i] * 0.97)), nrm: bumps(blur(P((u, v, i) => 0.0016 * keep.d[i] + 0.0022 * cr.d[i] * keep.d[i]), 1), [0.6, 0.9]), rough: img(N, N, 1, 0.82) })
}
/** Broken asphalt from a scan with its own cover mask. */
async function broken(id, crop, size, target, k) { const o = { wrap: false, crop }, c = grade(await load(id, 'color', N, N, o), { target, sat: 0.55, contrast: 1.15 }), a = blur(await load(id, 'alpha', N, N, o), 2, 2, false), h = norm01(await load(id, 'height', N, N, o)), nr = await load(id, 'normal', N, N, o), z = n(30, 161, 3); return pack({ col: c, al: P((u, v, i) => smooth(0.25, 0.75, a.d[i] + (z.d[i] - 0.5) * 0.3) * edge(u, v, 0.03)), nrm: addNormal(nr, flat(), 1, k), rough: img(N, N, 1, 0.95), ao: P((u, v, i) => lerp(1, 0.55 + 0.45 * h.d[i], a.d[i])) }) }

const A = 'acg:', D = (name, size, on, wrap, src, made, make) => ({ name, size, on, wrap, src, made, make, m: size.join(' x '), part: 'all', wall: on === 'wall' })
export const DECALS = [
  D('crack_long', [1, 4], 'road', 'y', [], 'random walk with branches, lengthwise', crackLong),
  D('crack_web', [2, 2], 'road', null, [], 'alligator cracking from warped cells', crackWeb),
  D('oil_spot', [1.2, 1.2], 'road', null, [], 'drips under a parked vehicle', () => oil(21, 130, false, [1.2, 1.2])),
  D('oil_lane', [0.8, 3.2], 'road', 'y', [], 'drip band along the middle of a lane, or a bus stop', () => oil(23, 260, true, [0.8, 3.2])),
  D('patch_cut', [1.6, 2.4], 'road', null, ['ph:clean_asphalt'], 'square-cut repair with a sealed edge', () => patch('clean_asphalt', '#4a4642', [1.6, 2.4], box(1.36, 2.12, 1.6, 2.4), 1)),
  D('patch_rough', [2, 2], 'road', null, ['ph:asphalt_04'], 'hand-laid repair with a ragged edge', () => { const z = n(3, 173, 3); return patch('asphalt_04', '#595049', [2, 2], (u, v) => 0.78 - Math.hypot(u - 0.5, v - 0.5) * 2 + (z.d[Math.floor(v * N) * N + Math.floor(u * N)] - 0.5) * 0.6, 0) }),
  D('trench', [0.9, 3.6], 'road', 'y', ['ph:asphalt_04'], 'refilled cable or water trench, repeats along the road', () => patch('asphalt_04', '#6a625a', [0.9, 3.6], u => 0.34 - Math.abs(u - 0.5) * 0.9, 0.5, true)),
  D('manhole_round', [0.7, 0.7], 'road', null, [A + 'ManholeCover003'], 'scanned concrete in a drawn steel ring, no lettering', () => cover(false)),
  D('manhole_square', [0.75, 0.75], 'road', null, [A + 'ManholeCover011'], 'scanned concrete in a drawn steel frame, no lettering', () => cover(true)),
  D('drain_grate', [0.6, 0.45], 'road', null, [], 'cast-iron bars', grate),
  D('skid', [0.24, 5], 'road', null, [], 'rubber left by braking', skid),
  D('tyre_print', [0.3, 1.2], 'road', 'y', [A + 'TireTracks001'], 'mud print', tread),
  D('wet_patch', [2, 2], 'road', null, [], 'dark damp with shallow puddles (low roughness)', wet),
  D('pothole', [1.1, 1.1], 'road', null, [A + 'AsphaltDamageSet002'], 'scan', () => broken('AsphaltDamageSet002', [0.05, 0.03, 0.42, 0.42], [1.1, 1.1], '#5b5146', 1)),
  D('edge_break', [2.4, 0.6], 'road', null, [A + 'AsphaltDamageSet001'], 'ravelled strip', () => broken('AsphaltDamageSet001', [0.0, 0.5, 1, 0.24], [2.4, 0.6], '#6b645b', 1)),
  D('dust_film', [3, 3], 'any', 'xy', [], 'thin red-brown dust', dust),
  D('paan', [0.5, 0.5], 'any', null, [], 'faded betel stain, low contrast', paan),
  D('leak_streaks', [3, 1.5], 'wall', 'x', [A + 'Leaking003'], 'rain streaks from a parapet or sill, top edge up', () => leak('Leaking003', ['#2b2a24', '#3b382f', '#4b4539'], 0.72, true)),
  D('leak_pipe', [0.4, 1.6], 'wall', null, [A + 'Leaking006'], 'stain below a leaking pipe joint', () => leak('Leaking006', ['#3a3a2c', '#55503c', '#6d6248'], 0.8, false)),
  D('grime_base', [3, 0.75], 'wall', 'x', [A + 'Leaking007'], 'soil splashed up at the foot of a wall', () => leak('Leaking007', ['#5e4330', '#755540', '#8a694f'], 0.95, true)),
  D('poster_blank', [0.6, 0.9], 'wall', null, [], 'torn bill, washed blank', () => poster(181, '#cfc8b6', [])),
  D('poster_ink', [0.6, 0.9], 'wall', null, [], 'torn bill with invented blocks of colour', () => poster(191, '#d2c9ae', ['#b3382c', '#e0b030', '#2f5f8f', '#2b2b2b'])),
]
void lum
