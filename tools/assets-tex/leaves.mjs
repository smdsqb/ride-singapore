// Leaf and branch cut-outs. No CC0 scan of these Indian species was found, so each card is assembled in code: real leaf
// scans of a similar shape (ambientCG) are cut out, reshaped, and set on twigs in the arrangement of the species.
// v = 0 is the twig end (bottom), except where `hang` says the spray hangs from the top edge.
//   size  metres covered by the card, width x height
import { load, resize, img, blur, clamp, lerp, smooth, hex, rng, noise, luma } from './lib.mjs'
const S = 2048, OUT = 1024
/** Splits a leaf atlas into sprites, turned so that the stem is at the bottom. */
const cache = new Map()
async function sprites(id, turn = 0) {
  if (cache.has(id)) return cache.get(id)
  const p = (async () => {
    const al0 = await load(id, 'alpha', 0, 0, { wrap: false }), W = al0.w, H = al0.h, al = al0, col = await load(id, 'color', W, H, { wrap: false }), nr = await load(id, 'normal', W, H, { wrap: false }), ro = await load(id, 'rough', W, H, { wrap: false })
    const lab = new Int32Array(W * H).fill(-1), st = new Int32Array(W * H), out = []
    for (let i0 = 0; i0 < W * H; i0++) { if (al.d[i0] < 0.4 || lab[i0] >= 0) continue; let n = 0, q = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; st[q++] = i0; lab[i0] = out.length; while (q) { const i = st[--q], x = i % W, y = (i / W) | 0; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (al.d[j] >= 0.4 && lab[j] < 0) { lab[j] = out.length; st[q++] = j } } } out.push({ n, x0, x1, y0, y1, id: out.length }) }
    return out.filter(b => b.n > W * H * 0.0012).sort((a, b) => Math.round((a.y0 - b.y0) / (H * 0.15)) || a.x0 - b.x0).map(b => {
      const pad = 3, X0 = Math.max(0, b.x0 - pad), Y0 = Math.max(0, b.y0 - pad), w = Math.min(W, b.x1 + pad) - X0, h = Math.min(H, b.y1 + pad) - Y0, T = turn % 2 ? [h, w] : [w, h], s = { w: T[0], h: T[1], c: img(T[0], T[1], 3), a: img(T[0], T[1], 1), n: img(T[0], T[1], 2), r: img(T[0], T[1], 1) }
      for (let y = 0; y < T[1]; y++) for (let x = 0; x < T[0]; x++) { const [sx, sy] = turn === 0 ? [x, y] : turn === 1 ? [w - 1 - y, x] : turn === 2 ? [w - 1 - x, h - 1 - y] : [y, h - 1 - x], j = (Y0 + sy) * W + X0 + sx, k = y * T[0] + x, own = lab[j] === b.id || (al.d[j] < 0.4); for (let q = 0; q < 3; q++) s.c.d[k * 3 + q] = col.d[j * 3 + q]; s.a.d[k] = own ? al.d[j] : 0; const nx = nr.d[j * 2], ny = nr.d[j * 2 + 1], R = [[nx, ny], [ny, -nx], [-nx, -ny], [-ny, nx]][turn]; s.n.d[k * 2] = R[0]; s.n.d[k * 2 + 1] = R[1]; s.r.d[k] = ro ? ro.d[j] : 0.5 }
      let sx = 0, sn = 0; for (let y = T[1] - 1 - Math.floor(T[1] * 0.03) - pad; y < T[1]; y++) for (let x = 0; x < T[0]; x++) { const a = s.a.d[y * T[0] + x]; sx += a * x; sn += a } s.ax = sn > 0 ? sx / sn : T[0] / 2
      let mc = [0, 0, 0], mn = 0; for (let k = 0; k < T[0] * T[1]; k++) if (s.a.d[k] > 0.9) { mn++; for (let q = 0; q < 3; q++) mc[q] += s.c.d[k * 3 + q] } s.mean = mc.map(v => v / mn); s.lod = [s]; return s
    })
  })(); cache.set(id, p); return p
}
const lod = (s, len) => { let k = 0, h = s.h; while (h > len * 2 && k < 6) { h >>= 1; k++ } while (s.lod.length <= k) { const p = s.lod[s.lod.length - 1], w = Math.max(2, p.w >> 1), H = Math.max(2, p.h >> 1), pm = img(p.w, p.h, 3); for (let i = 0; i < p.w * p.h; i++) for (let q = 0; q < 3; q++) pm.d[i * 3 + q] = p.c.d[i * 3 + q] * (p.a.d[i] + 0.002); const c = resize(pm, w, H, false), a = resize(p.a, w, H, false); for (let i = 0; i < w * H; i++) for (let q = 0; q < 3; q++) c.d[i * 3 + q] = Math.max(0, c.d[i * 3 + q] / Math.max(0.002, a.d[i] + 0.002)); s.lod.push({ w, h: H, c, a, n: resize(p.n, w, H, false), r: resize(p.r, w, H, false), ax: p.ax * w / p.w }) } return s.lod[k] }
/** First pass measures the spray, second pass draws it scaled about the twig base so that nothing is cut by the card edge. */
let FIT = { f: 1, dry: false, x: 0, y: 0 }
async function fitted(fn) { FIT = { f: 1, dry: true, x: 0, y: 0 }; await fn(); const f = Math.min(1, (S / 2 - 20) / FIT.x, (S - 20) / FIT.y); FIT = { f, dry: false, x: 0, y: 0 }; const o = await fn(); o.info = { fit: +f.toFixed(3) }; return o }
const reach = (x, y) => { FIT.x = Math.max(FIT.x, Math.abs(x - S / 2)); FIT.y = Math.max(FIT.y, S - y) }
class Card {
  constructor(seed) { this.c = img(S, S, 3); this.a = img(S, S, 1); this.n = img(S, S, 2); this.r = img(S, S, 1, 0.6); this.o = img(S, S, 1, 1); this.rnd = rng(seed) }
  /** One leaf. x, y = stem in px; ang = direction from straight up, clockwise, radians; len = px. */
  leaf(s0, x, y, ang, len, { wid = 1, bend = 0, flip = false, tail = 0, wave = 0, col = null, sat = 1, shade = 1, tilt = 0.25, drop = 0.03 } = {}) {
    if (FIT.dry) { this.rnd(); this.rnd(); this.rnd(); const T = len * (1 + tail), ex = x + Math.sin(ang) * T - Math.cos(ang) * bend * T * 0.0, ey = y - Math.cos(ang) * T, bx = Math.cos(ang) * bend * len * 0.5, by = Math.sin(ang) * bend * len * 0.5; reach(ex + bx, ey + by); reach(x, y); return }
    x = S / 2 + (x - S / 2) * FIT.f; y = S - (S - y) * FIT.f; len *= FIT.f
    const s = lod(s0, len), dx = Math.sin(ang), dy = -Math.cos(ang), asp = s.w / s.h * wid, L = len * (1 + tail), R = Math.hypot(L, len * asp) * (1 + Math.abs(bend) * 0.6) + 8, x0 = Math.max(0, Math.floor(x - R)), x1 = Math.min(S - 1, Math.ceil(x + R)), y0 = Math.max(0, Math.floor(y - R)), y1 = Math.min(S - 1, Math.ceil(y + R)), ax = s.ax / s.w, off = len * drop, r = this.rnd, tx = (r() - 0.5) * 2 * tilt, ty = (r() - 0.5) * 2 * tilt, ca = Math.cos(ang), sa = Math.sin(ang), g = shade * (0.88 + 0.24 * r()), mL = luma(...s0.mean), k = col ? col.map((v, q) => v / Math.max(0.01, mL + (s0.mean[q] - mL) * sat)) : [1, 1, 1]
    const src = (px, py) => { const ex = px - x, ey = py - y, t = (ex * dx + ey * dy) / len; if (t < -0.02 || t > 1.02 + tail) return -1; const v0 = 0.72, v = tail && t > v0 ? v0 + (t - v0) * (1 - v0) / (1 + tail - v0) : t; let u = (ex * -dy + ey * dx) / len - bend * t * t * 0.5 - (wave ? Math.sin(t * 9) * wave : 0); if (tail && t > v0) u *= 1 + 0.9 * smooth(v0, 1 + tail, t); u = (flip ? -u : u) / asp + ax; if (u < 0 || u > 1 || v < 0 || v > 1) return -1; this.u = u * s.w - 0.5; this.v = (1 - v) * s.h - 0.5; return 1 }
    const bil = (p, c, q) => { const X = clamp(this.u, 0, s.w - 1.001), Y = clamp(this.v, 0, s.h - 1.001), a = X | 0, b = Y | 0, fx = X - a, fy = Y - b, i = b * s.w + a, d = p.d; return lerp(lerp(d[i * c + q], d[Math.min(i + 1, s.w * s.h - 1) * c + q], fx), lerp(d[Math.min(i + s.w, s.w * s.h - 1) * c + q], d[Math.min(i + s.w + 1, s.w * s.h - 1) * c + q], fx), fy) }
    for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
      const i = py * S + px
      if (this.a.d[i] > 0 && src(px - off * 0.5, py - off) > 0) { const sh = bil(s.a, 1, 0); this.o.d[i] *= 1 - 0.34 * sh }
      if (src(px, py) < 0) continue
      const a = clamp(bil(s.a, 1, 0)); if (a < 0.004) continue
      const cr = bil(s.c, 3, 0), cg = bil(s.c, 3, 1), cb = bil(s.c, 3, 2), l = luma(cr, cg, cb), v = 0.9 + 0.2 * (1 - this.v / s.h), nx = bil(s.n, 2, 0) * (flip ? -1 : 1), ny = bil(s.n, 2, 1)
      for (const [q, cc] of [[0, cr], [1, cg], [2, cb]]) this.c.d[i * 3 + q] = lerp(this.c.d[i * 3 + q], clamp((l + (cc - l) * sat) * k[q] * g * v), a)
      this.n.d[i * 2] = lerp(this.n.d[i * 2], nx * ca + ny * sa + tx, a); this.n.d[i * 2 + 1] = lerp(this.n.d[i * 2 + 1], -nx * sa + ny * ca + ty, a); this.r.d[i] = lerp(this.r.d[i], bil(s.r, 1, 0), a); this.o.d[i] = lerp(this.o.d[i], 1, a); this.a.d[i] = a + this.a.d[i] * (1 - a)
    }
  }
  /** A twig along points [[x, y, radius]...]. */
  stem(pts, col = '#6b5a45') {
    if (FIT.dry) return; pts = pts.map(([x, y, r]) => [S / 2 + (x - S / 2) * FIT.f, S - (S - y) * FIT.f, Math.max(1, r * FIT.f)])
    const c = hex(col); for (let k = 0; k + 1 < pts.length; k++) { const [ax, ay, ar] = pts[k], [bx, by, br] = pts[k + 1], R = Math.max(ar, br) + 2, lx = bx - ax, ly = by - ay, L2 = lx * lx + ly * ly || 1; for (let y = Math.max(0, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(ay, by) + R)); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(ax, bx) + R)); x++) { const t = clamp(((x - ax) * lx + (y - ay) * ly) / L2), ex = x - ax - lx * t, ey = y - ay - ly * t, r = lerp(ar, br, t), d = Math.hypot(ex, ey), a = smooth(r + 0.8, r - 0.8, d); if (a <= 0) continue; const i = y * S + x, sh = 0.75 + 0.4 * (1 - d / r) + ((x * 7 + y * 13) % 5) * 0.02; for (let q = 0; q < 3; q++) this.c.d[i * 3 + q] = lerp(this.c.d[i * 3 + q], c[q] * sh, a); this.n.d[i * 2] = lerp(this.n.d[i * 2], clamp(ex / r, -1, 1) * 0.8, a); this.n.d[i * 2 + 1] = lerp(this.n.d[i * 2 + 1], -clamp(ey / r, -1, 1) * 0.8, a); this.r.d[i] = lerp(this.r.d[i], 0.85, a); this.a.d[i] = a + this.a.d[i] * (1 - a) } }
  }
  done() { if (FIT.dry) return {}
    // shrink, then spread leaf colour under the clear parts so that mips and block edges stay green
    const pm = img(S, S, 3); for (let i = 0; i < S * S; i++) { const a = this.a.d[i], ao = 0.45 + 0.55 * this.o.d[i]; for (let q = 0; q < 3; q++) pm.d[i * 3 + q] = this.c.d[i * 3 + q] * a * ao }
    const a = resize(this.a, OUT, OUT, false), p = resize(pm, OUT, OUT, false), n = resize(this.n, OUT, OUT, false), r = resize(this.r, OUT, OUT, false), o = resize(this.o, OUT, OUT, false), col = img(OUT, OUT, 3), P = [], A = []; for (let i = 0; i < a.d.length; i++) a.d[i] = clamp(a.d[i])
    for (const s of [2, 8, 40, 300]) { P.push(blur(p, s, s, false)); A.push(blur(a, s, s, false)) }
    for (let i = 0; i < OUT * OUT; i++) { const w = a.d[i]; for (let q = 0; q < 3; q++) { let v = 0, t = 1; if (w > 0.02) { const k = smooth(0.02, 0.5, w); v = p.d[i * 3 + q] / w * k; t = 1 - k } for (let j = 0; j < 4 && t > 1e-3; j++) { const k = j === 3 ? 1 : smooth(0.0, 0.1, A[j].d[i]); v += t * k * P[j].d[i * 3 + q] / Math.max(1e-5, A[j].d[i]); t *= 1 - k } col.d[i * 3 + q] = clamp(v) } if (w < 0.01) { n.d[i * 2] = n.d[i * 2 + 1] = 0; o.d[i] = 1 } n.d[i * 2] = clamp(n.d[i * 2], -0.9, 0.9); n.d[i * 2 + 1] = clamp(n.d[i * 2 + 1], -0.9, 0.9) }
    return { col, al: a, h: a, nrm: n, rough: r, ao: o }
  }
}
/** Points along a curve that starts at x, y with heading `ang` and turns by `turn` radians over its length. */
const curve = (x, y, ang, len, turn, n = 24) => { const o = [[x, y, ang]]; for (let i = 0; i < n; i++) { const a = ang + turn * (i + 0.5) / n; x += Math.sin(a) * len / n; y -= Math.cos(a) * len / n; o.push([x, y, ang + turn * (i + 1) / n]) } return o }
const at = (c, t) => { const f = clamp(t) * (c.length - 1), i = Math.min(c.length - 2, f | 0), k = f - i; return [lerp(c[i][0], c[i + 1][0], k), lerp(c[i][1], c[i + 1][1], k), lerp(c[i][2], c[i + 1][2], k)] }
const twig = (K, c, r0, r1, col) => K.stem(c.map((p, i) => [p[0], p[1], lerp(r0, r1, i / (c.length - 1))]), col)
const PX = m => S / m // pixels per metre for a card m metres wide
const jit = (r, a) => (r() - 0.5) * 2 * a
const pickG = (r, list) => { const a = hex(list[Math.floor(r() * list.length)]), b = hex(list[Math.floor(r() * list.length)]), t = r(); return a.map((v, i) => lerp(v, b[i], t)) }

/** Sprays of once-pinnate leaves (neem, ashoka uses its own). */
async function neem() {
  const K = new Card(11), r = K.rnd, L = (await sprites('LeafSet005')).filter(s => s.h / s.w > 1.4 && s.h / s.w < 3), k = PX(0.7), G = ['#4f6b2a', '#5d7a31', '#6c8a3a', '#44602a'], tw = curve(S / 2, S + 10, 0, 0.32 * k, 0.12)
  const leaves = [[0.15, -1.15], [0.3, 1.1], [0.5, -0.85], [0.62, 0.8], [0.8, -0.45], [0.9, 0.42], [1, 0.02], [0.45, 1.6], [0.35, -1.65], [0.7, 1.25], [0.75, -1.2]]
  twig(K, tw, 9, 5)
  for (const [t, a0] of leaves) { const [x, y, h] = at(tw, t), len = (0.31 + r() * 0.07) * k, c = curve(x, y, h + a0 + jit(r, 0.1), len, a0 * 0.35 + jit(r, 0.12)), n = 11 + Math.floor(r() * 3), base = pickG(r, G); twig(K, c, 3.2, 1.4, '#7d8a48')
    for (let i = 0; i <= n; i++) for (const s of i === n ? [0] : [-1, 1]) { const u = 0.16 + 0.84 * i / n, p = at(c, u), l = (0.066 - 0.02 * Math.abs(u - 0.5) * 1.4) * k * (0.9 + 0.2 * r()); K.leaf(L[Math.floor(r() * L.length)], p[0], p[1], p[2] + s * (0.98 - 0.35 * u) + jit(r, 0.09), l, { wid: 0.52, bend: -s * 0.6, flip: s > 0, col: base.map(v => v * (0.85 + 0.3 * r())), sat: 0.9, tilt: 0.22 }) } }
  return K.done()
}
/** Twice-pinnate leaves: pinnae on a rachis, small leaflets on each pinna. */
async function bipinnate(seed, id, m, o) {
  const K = new Card(seed), r = K.rnd, L = (await sprites(id)).filter(o.pick ?? (() => true)), k = PX(m), tw = curve(S / 2, S + 10, 0, o.twig * k, 0.1); twig(K, tw, 11, 6)
  for (const [t, a0, f] of o.leaves) { const [x, y, h] = at(tw, t), len = o.len * f * k * (0.92 + 0.16 * r()), c = curve(x, y, h + a0, len, a0 * o.arch + jit(r, 0.1)), base = pickG(r, o.G); twig(K, c, 4, 1.6, o.rachis)
    for (let i = 0; i < o.pinnae; i++) for (const s of [-1, 1]) { const u = o.start + (1 - o.start) * (i + 0.5 + s * 0.06) / o.pinnae, p = at(c, u), pl = o.pl * k * o.env(u) * (0.92 + 0.16 * r()), pc = curve(p[0], p[1], p[2] + s * (o.pang - 0.35 * u) + jit(r, 0.05), pl, -s * o.pcurve + jit(r, 0.06), 14); twig(K, pc, 1.6, 0.8, o.rachis)
      const n = Math.max(3, Math.round(o.leaflets * (pl / (o.pl * k)))); for (let j = 0; j < n; j++) for (const q of [-1, 1]) { const v = 0.06 + 0.94 * (j + 0.5) / n, z = at(pc, v), l = o.ll * k * (o.grow ? 0.62 + 0.5 * v : 1 - 0.35 * Math.abs(v - 0.45)) * (0.92 + 0.16 * r()); K.leaf(L[Math.floor(r() * L.length)], z[0], z[1], z[2] + q * (1.12 - 0.25 * v) + jit(r, 0.08), l, { wid: o.wid, flip: q > 0, col: base.map(g => g * (0.82 + 0.36 * r())), sat: 0.85, tilt: 0.18, drop: 0.06 }) } } }
  return K.done()
}
const gulmohar = () => bipinnate(21, 'LeafSet022', 0.62, { twig: 0.1, len: 0.5, arch: 0.55, start: 0.1, pinnae: 15, pl: 0.125, env: u => 0.5 + 0.85 * Math.sin(Math.PI * clamp(u * 0.86 + 0.1)) - 0.25 * u, pang: 1.2, pcurve: 0.25, leaflets: 22, ll: 0.0132, wid: 0.95, G: ['#5d8034', '#6d9240', '#527530', '#7a9c4a'], rachis: '#8b9a55', pick: s => s.mean[1] > s.mean[0] * 1.25, leaves: [[0.2, -1.25, 0.8], [0.35, 1.2, 0.82], [0.6, -0.68, 0.98], [0.8, 0.6, 1], [1, -0.05, 1]] })
const raintree = () => bipinnate(31, 'LeafSet022', 0.55, { twig: 0.16, len: 0.27, arch: 0.35, start: 0.2, pinnae: 5, pl: 0.115, env: u => 0.62 + 0.5 * u, pang: 1.05, pcurve: 0.3, leaflets: 6, ll: 0.034, grow: true, wid: 1.12, G: ['#476328', '#54722d', '#3c5624', '#5f7d36'], rachis: '#6f7440', pick: s => s.mean[1] > s.mean[0] * 1.25, leaves: [[0.1, -1.35, 1], [0.25, 1.3, 1], [0.45, -0.95, 1.05], [0.6, 0.9, 1.05], [0.8, -0.45, 1.05], [0.95, 0.42, 1.05], [1, -0.02, 1]] })
async function peepal() {
  const K = new Card(41), r = K.rnd, L = await sprites('LeafSet004'), k = PX(0.6), G = ['#4c6e2f', '#5b8038', '#6d9345', '#7fa052'], tw = curve(S / 2, S + 10, 0, 0.42 * k, 0.2), T2 = curve(...at(tw, 0.35), 0.24 * k, 0.4), T3 = curve(...at(tw, 0.2), 0.22 * k, -0.3)
  T2.forEach(p => { p[2] += 0 }); const rot = (c, a) => { const [x0, y0] = c[0], ca = Math.cos(a), sa = Math.sin(a); return c.map(([x, y, h]) => [x0 + (x - x0) * ca - (y - y0) * sa, y0 + (x - x0) * sa + (y - y0) * ca, h + a]) }, B = [[tw, 11], [rot(T2, 0.85), 6], [rot(T3, -0.95), 6]]
  for (const [c] of B) twig(K, c, 9, 4, '#8a7f6c')
  for (const [c, n] of B) for (let i = 0; i < n; i++) { const u = 0.14 + 0.86 * i / (n - 1), s = i % 2 ? 1 : -1, p = at(c, u), a = p[2] + (i === n - 1 ? 0 : s * (1.05 - 0.3 * u)) + jit(r, 0.18), pet = curve(p[0], p[1], a, 0.045 * k * (0.8 + 0.4 * r()), jit(r, 0.3), 8), e = pet[pet.length - 1], l = (0.125 + 0.035 * r()) * k * (0.85 + 0.2 * Math.sin(u * 3)); twig(K, pet, 2.6, 2.2, '#a9b070'); K.leaf(L[Math.floor(r() * L.length)], e[0], e[1], e[2] + jit(r, 0.25), l, { wid: 1.0, tail: 0.3, bend: jit(r, 0.25), flip: r() < 0.5, col: pickG(r, G), sat: 0.9, tilt: 0.3, drop: 0.05 }) }
  return K.done()
}
/** Share of a sprite that is burnt or eaten: much darker than its mean. */
const dark = s => { let n = 0, d = 0; const m = luma(...s.mean); for (let i = 0; i < s.w * s.h; i++) if (s.a.d[i] > 0.9) { n++; if (luma(s.c.d[i * 3], s.c.d[i * 3 + 1], s.c.d[i * 3 + 2]) < m * 0.22) d++ } return d / n }
async function ashoka() { // false ashoka (Monoon longifolium): long drooping leaves with wavy edges, off a hanging twig
  const K = new Card(51), r = K.rnd, L = (await sprites('LeafSet022')).filter(s => s.mean[1] > s.mean[0] * 1.25 && dark(s) < 0.004), k = PX(0.6), G = ['#3f5d25', '#4b6d2b', '#5a7d33', '#36521f'], tw = curve(S / 2, S + 10, 0, 0.44 * k, 0.1); twig(K, tw, 9, 4, '#6f6a50')
  for (let i = 0; i < 21; i++) { const u = 0.04 + 0.96 * i / 20, s = i % 2 ? 1 : -1, p = at(tw, u), a = p[2] + (i > 18 ? s * 0.25 : s * (0.8 - 0.25 * u)) + jit(r, 0.15); K.leaf(L[Math.floor(r() * L.length)], p[0], p[1], a, (0.17 + 0.05 * r()) * k, { wid: 0.44, bend: s * 0.35 + jit(r, 0.2), wave: 0.007 * (r() < 0.5 ? 1 : -1), flip: r() < 0.5, col: pickG(r, G), sat: 0.9, tilt: 0.3, drop: 0.04 }) }
  return K.done()
}
async function palm() { // one royal-palm frond, base at the bottom
  const K = new Card(61), r = K.rnd, L = (await sprites('Foliage001')).filter(s => s.h / s.w > 6), F = L.length ? L : await sprites('Foliage001'), G = ['#46632c', '#547335', '#64843f', '#3d5827'], c = curve(S / 2, S + 5, -0.02, S * 0.93, 0.05, 40), n = 62
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const u = 0.1 + 0.9 * (i + 0.5) / n, p = at(c, u), l = S * 0.4 * (0.35 + 0.75 * Math.sin(Math.PI * clamp(0.16 + u * 0.8))) * (0.9 + 0.2 * r()); K.leaf(F[Math.floor(r() * F.length)], p[0], p[1], p[2] + s * (1.25 - 0.85 * u) + jit(r, 0.12), l, { wid: 0.85 * 380 / Math.max(200, l), bend: s * (0.25 + 0.4 * r()), flip: r() < 0.5, col: pickG(r, G), sat: 0.85, tilt: 0.3, drop: 0.012 }) }
  twig(K, c, 15, 3, '#7f8a4c'); return K.done()
}
async function bougain(seed, cols, sat) {
  const K = new Card(seed), r = K.rnd, B = (await sprites('LeafSet015')).slice(0, 3), L = await sprites('LeafSet024'), k = PX(0.5), G = ['#4d6d2c', '#5b7c34', '#6b8c40'], tw = curve(S / 2, S + 10, 0, 0.36 * k, 0.25); twig(K, tw, 7, 3, '#6f5a42');
  const side = []; for (let i = 0; i < 9; i++) { const u = 0.12 + 0.88 * i / 8, s = i % 2 ? 1 : -1, p = at(tw, u), c = curve(p[0], p[1], p[2] + s * (1.15 - 0.55 * u), (0.17 - 0.07 * u) * k, jit(r, 0.6)); side.push(c); twig(K, c, 4, 2, '#7a6a48') } side.push(tw)
  for (const c of side) for (let i = 0; i < 6; i++) { const p = at(c, 0.15 + 0.8 * r()); K.leaf(L[Math.floor(r() * L.length)], p[0], p[1], p[2] + jit(r, 1.6), (0.042 + 0.016 * r()) * k, { wid: 0.8, bend: jit(r, 0.4), col: pickG(r, G), sat: 0.85, tilt: 0.35 }) }
  for (const c of side) for (let i = 0; i < 9; i++) { const p = at(c, 0.25 + 0.78 * r()), x = p[0] + jit(r, 0.035 * k), y = p[1] + jit(r, 0.035 * k), a = r() * 6.28, base = pickG(r, cols); for (let q = 0; q < 3; q++) K.leaf(B[Math.floor(r() * B.length)], x, y, a + q * 2.09 + jit(r, 0.3), (0.03 + 0.009 * r()) * k, { wid: 1.05, bend: jit(r, 0.3), flip: r() < 0.5, col: base, shade: 0.88 + 0.24 * r(), sat, tilt: 0.45, drop: 0.09 }); if (r() < 0.6) K.stem([[x, y, 5], [x + jit(r, 6), y + jit(r, 6), 4]], '#e8dfb8') }
  return K.done()
}
async function shrub() {
  const K = new Card(81), r = K.rnd, L = await sprites('LeafSet002'), k = PX(0.45), G = ['#55752e', '#658a36', '#7a9a42', '#48662a'], root = [S / 2, S + 10]
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.2, c = curve(root[0] + (i - 4) * 14, root[1], a, (0.4 - Math.abs(i - 4) * 0.028) * k, a * 0.4 + jit(r, 0.2)); twig(K, c, 5, 2, '#6d5d42'); for (let j = 0; j < 11; j++) { const u = 0.12 + 0.88 * j / 10, p = at(c, u), s = j % 2 ? 1 : -1; K.leaf(L[Math.floor(r() * L.length)], p[0], p[1], p[2] + (j === 10 ? 0 : s * (0.75 + 0.3 * r())), (0.075 + 0.035 * r()) * k, { col: pickG(r, G), sat: 0.85, bend: jit(r, 0.4), tilt: 0.25, drop: 0.05, flip: r() < 0.5 }) } }
  return K.done()
}
async function grass(seed, G, dry) {
  const K = new Card(seed), r = K.rnd, A = (await sprites('Foliage001')).filter(s => s.h / s.w > 6), B = await sprites('Foliage006'), H = dry ? await sprites('Foliage004') : [], F = [...A, ...B.filter(s => s.h / s.w > 5)]
  for (let i = 0; i < 95; i++) { const x = S / 2 + jit(r, 1) * S * 0.2 * Math.sqrt(r()), a = (x - S / 2) / (S * 0.2) * 0.6 + jit(r, 0.35), l = S * (0.35 + 0.55 * r()) * (1 - 0.35 * Math.abs(a)); const head = H.length && r() < 0.16; K.leaf(head ? H[Math.floor(r() * H.length)] : F[Math.floor(r() * F.length)], x, S - 4 + r() * 8, a, l, { wid: head ? 1 : 0.55 + 0.35 * r(), bend: a * 0.9 + jit(r, 0.7), flip: r() < 0.5, col: pickG(r, G), sat: dry ? 0.12 : 0.6, shade: 0.8 + 0.3 * r(), tilt: 0.3, drop: 0.008 }) }
  return K.done()
}
void noise
const SRC = (...a) => a.map(v => 'acg:' + v)
export const LEAVES = [
  { name: 'neem', part: 'trees', size: [0.7, 0.7], src: SRC('LeafSet005'), made: 'compound leaves of serrated leaflets set in pairs, 12 to 14 a side', make: neem },
  { name: 'gulmohar', part: 'trees', size: [0.62, 0.62], src: SRC('LeafSet022'), made: 'twice-pinnate feathers, 15 pairs of pinnae with about 22 pairs of 1 cm leaflets', make: gulmohar },
  { name: 'raintree', part: 'trees', size: [0.55, 0.55], src: SRC('LeafSet022'), made: 'twice-pinnate, 5 pairs of pinnae, leaflets growing towards the tip', make: raintree },
  { name: 'peepal', part: 'trees', size: [0.6, 0.6], src: SRC('LeafSet004'), made: 'heart leaves with the tip drawn out into a drip tail, on long stalks', make: peepal },
  { name: 'ashoka', part: 'trees', size: [0.6, 0.6], src: SRC('LeafSet022'), made: 'leaves narrowed to lances with wavy edges; hang the card downwards', make: ashoka },
  { name: 'palm', part: 'trees', size: [1.5, 3.2], src: SRC('Foliage001'), made: 'one royal palm frond from grass blades on a midrib', make: palm },
  { name: 'bougain_pink', part: 'plants', size: [0.5, 0.5], src: SRC('LeafSet015', 'LeafSet024'), made: 'bracts in threes, recoloured magenta from red leaves', make: () => bougain(71, ['#c2246e', '#d8327f', '#a81c62', '#e0559a'], 0.3) },
  { name: 'bougain_white', part: 'plants', size: [0.5, 0.5], src: SRC('LeafSet015', 'LeafSet024'), made: 'bracts in threes, recoloured white', make: () => bougain(72, ['#d9d6c8', '#e2dfd2', '#cfcdba', '#dcd6cc'], 0.05) },
  { name: 'shrub', part: 'plants', size: [0.45, 0.45], src: SRC('LeafSet002'), made: 'hedge sprigs fanned from one root', make: shrub },
  { name: 'grass_green', part: 'plants', size: [0.4, 0.4], src: SRC('Foliage001', 'Foliage006'), made: 'blades fanned from one tuft', make: () => grass(91, ['#5a7a2e', '#6c8c38', '#7d9a48', '#4d6b28'], false) },
  { name: 'grass_straw', part: 'plants', size: [0.5, 0.5], src: SRC('Foliage001', 'Foliage004', 'Foliage006'), made: 'blades recoloured dry, with seed heads', make: () => grass(92, ['#a8935a', '#b8a56c', '#8f8248', '#7f8646'], true) },
].map(l => ({ ...l, m: l.size[0], make: () => fitted(l.make) }))
