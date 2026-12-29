// Plants travel as a short list of parts (tubes, leaf cards, palm fronds) and are unfolded into quads here. The offline baker
// and the game use this same file, so impostors and shadows match the real models. Pure data: safe in a worker and in node.
export type V3 = [number, number, number]
export interface Fit { x0: number; x1: number; y0: number; y1: number }
export interface Tube { layer: number; sides: number; ph: number; um: number; vm: number; /** 0 round, 1 ribbed trunk */ lobe: number; seed: number; /** per ring: x y z radius sway light */ g: Float32Array }
export interface Card { p: V3; d: V3; /** turn of the card about its direction */ a: number; layer: number; k: number; bend: number; fall: number; flip: boolean; ph: number; bw: number; tn: number; c: number; round: number; ao: V3 }
export interface Frond { p: V3; d: V3; tw: number; l: number; w: number; sag: number; vee: number; layer: number; ph: number; tn: number; plume: boolean; ao: V3 }
export interface Plant { name: string; H: number; /** quads per level; cards fill what the wood leaves */ q: V3; /** least radius drawn per level */ wood: V3; seg: number; centres: V3[]; tubes: Tube[]; cards: Card[]; clumps: Card[]; fronds: Frond[] }
export interface Sink { /** p n uv layer ao phase flutter sway tint; all 0..1 except p, uv, layer */ vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, layer: number, ao: number, ph: number, fl: number, bw: number, tn: number): void; tag?(op: object, slot: number): void; n: number }
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k], mad = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
const clamp = (v: number) => v < 0 ? 0 : v > 1 ? 1 : v, clamp2 = (v: number) => v < -3 ? -3 : v > 3 ? 3 : v
export const perp = (a: V3): V3 => norm(cross(a, Math.abs(a[1]) > 0.9 * Math.hypot(a[0], a[1], a[2]) ? [1, 0, 0] : [0, 1, 0]))
export const spin = (v: V3, k: V3, a: number): V3 => { const c = Math.cos(a), s = Math.sin(a), d = dot(k, v) * (1 - c), x = cross(k, v); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d] }
const keepRing = (i: number, n: number, lod: number) => lod === 0 || i === 0 || i === n - 1 || (lod === 1 ? i % 2 === 0 || n < 5 : i % Math.ceil((n - 1) / 4) === 0)
const sidesAt = (s: number, lod: number) => lod === 0 ? s : lod === 1 ? Math.min(s, Math.max(3, Math.ceil(s * 0.55))) : s > 8 ? 4 : 3
export function tube(o: Sink, t: Tube, lod: number) {
  const N = t.g.length / 6, idx: number[] = []; for (let i = 0; i < N; i++) if (keepRing(i, N, lod)) idx.push(i)
  const sides = sidesAt(t.sides, lod), um = Math.min(t.um, sides), P = idx.map(i => [t.g[i * 6], t.g[i * 6 + 1], t.g[i * 6 + 2]] as V3); let e = perp(sub(P[1], P[0])), s = 0; const rows: [V3, V3, number, number][][] = []
  for (let i = 0; i < P.length; i++) {
    const d = norm(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])); e = norm(sub(e, mul(d, dot(e, d)))); const f = cross(d, e), row: [V3, V3, number, number][] = [], up = Math.min(P.length - 1, i + 1), dn = Math.max(0, i - 1), lean = clamp2((t.g[idx[dn] * 6 + 3] - t.g[idx[up] * 6 + 3]) / Math.max(0.01, Math.hypot(...sub(P[up], P[dn])))); if (i) s += Math.hypot(...sub(P[i], P[i - 1]))
    for (let k = 0; k <= sides; k++) { const a = k / sides * Math.PI * 2, R = t.g[idx[i] * 6 + 3], r = R * (t.lobe && lod < 2 ? 1 + 0.07 * Math.sin(a * 5 + t.seed) * (0.5 + 1.6 * Math.exp(-Math.max(0, P[i][1]) / 0.5)) + 0.04 * Math.sin(a * 3 + P[i][1] * 2) : 1), q = add(mul(e, Math.cos(a)), mul(f, Math.sin(a))); row.push([mad(P[i], q, r), lean ? norm(mad(q, d, lean)) : q, k / sides * um, s / t.vm]) } rows.push(row)
  }
  for (let i = 0; i + 1 < rows.length; i++) { const vb = Math.floor(rows[i][0][3]); for (let k = 0; k < sides; k++) { const ub = Math.floor(k / sides * um + 1e-6), c = [rows[i][k], rows[i][k + 1], rows[i + 1][k + 1], rows[i + 1][k]]; for (let j = 0; j < 4; j++) { const r = idx[i + (j > 1 ? 1 : 0)], v = c[j]; o.tag?.(t, r); o.vert(v[0][0], v[0][1], v[0][2], v[1][0], v[1][1], v[1][2], v[2] - ub, v[3] - vb, t.layer, t.g[r * 6 + 5], t.ph, 0, t.g[r * 6 + 4], 0.5) } } }
}
export const tubeQuads = (t: Tube, lod: number) => { const N = t.g.length / 6; let n = 0; for (let i = 0; i < N; i++) if (keepRing(i, N, lod)) n++; return (n - 1) * sidesAt(t.sides, lod) }
export function card(o: Sink, c: Card, f: Fit, centres: V3[], seg: number, grow: number) {
  const k = c.k * grow, H = f.y1 - f.y0, C = centres[c.c], foot = clamp(-f.y0 / H), sg = c.flip ? -1 : 1; let d = c.d, s = spin(perp(d), d, c.a), p = mad(c.p, d, f.y0 * k); const rows: [V3, V3, V3, number][] = []
  for (let i = 0; i <= seg; i++) { rows.push([mad(p, s, f.x0 * k * sg), mad(p, s, f.x1 * k * sg), norm(cross(s, d)), i / seg]); p = mad(p, d, H * k / seg); d = norm(spin(d, s, -c.bend / seg)); if (c.fall) { d = norm(add(d, [0, -c.fall / seg, 0])); s = norm(sub(s, mul(d, dot(s, d)))) } }
  const put = (x: V3, n: V3, u: number, t: number) => { const out = norm(sub(x, C)), m = dot(n, out) < 0 ? mul(n, -1) : n, r = c.round, N = norm(add(mul(out, r), mul(m, 1 - r))), q = t * 2, a = q < 1 ? c.ao[0] + (c.ao[1] - c.ao[0]) * q : c.ao[1] + (c.ao[2] - c.ao[1]) * (q - 1); o.tag?.(c, Math.round(q)); o.vert(x[0], x[1], x[2], N[0], N[1], N[2], u, t, c.layer, a, c.ph, clamp(Math.abs(t - foot) / (1 - foot * 0.5)), c.bw, c.tn) }
  for (let i = 0; i < seg; i++) { const a = rows[i], b = rows[i + 1]; put(a[0], a[2], 0, a[3]); put(a[1], a[2], 1, a[3]); put(b[1], b[2], 1, b[3]); put(b[0], b[2], 0, b[3]) }
}
const SEG = [9, 5, 2]
export const frondQuads = (f: Frond, lod: number) => SEG[lod] * (lod === 2 ? 1 : lod === 0 && f.plume ? 4 : 2)
export function frond(o: Sink, f: Frond, lod: number) {
  const seg = SEG[lod]; let d = f.d, s = spin(norm(cross(d, [0, 1, 0])), d, f.tw), p = f.p; const rows: [V3, V3, V3][] = [], W = f.w / 2, c = mad(f.p, [0, 1, 0], -0.25 * f.l)
  for (let i = 0; i <= seg; i++) { rows.push([p, d, s]); p = mad(p, d, f.l / seg); d = norm(add(d, [0, -(f.sag * (0.35 + 1.5 * i / seg)) / seg, 0])); s = norm(sub(s, mul(d, dot(s, d)))) }
  const planes = lod === 2 ? [[0, 0]] : lod === 0 && f.plume ? [[1, f.vee], [-1, f.vee], [1, -f.vee * 1.2], [-1, -f.vee * 1.2]] : [[1, f.vee], [-1, f.vee]]
  const put = (x: V3, n: V3, u: number, t: number, fl: number) => { const q = t * 2, a = q < 1 ? f.ao[0] + (f.ao[1] - f.ao[0]) * q : f.ao[1] + (f.ao[2] - f.ao[1]) * (q - 1); o.tag?.(f, Math.round(q)); o.vert(x[0], x[1], x[2], n[0], n[1], n[2], u, t, f.layer, a, f.ph, fl * (0.3 + 0.7 * t), 0.25 + 0.75 * t, f.tn) }
  for (const [e, vee] of planes) for (let i = 0; i < seg; i++) {
    const e4: [V3, V3, V3, number][] = [i, i + 1].map(j => { const [P, D, S] = rows[j], up = norm(cross(S, D)), wd = e ? norm(add(mul(S, e * Math.cos(vee)), mul(up, Math.sin(vee)))) : S; let n = e ? norm(cross(mul(wd, e), D)) : up; if (n[1] < -0.2) n = mul(n, -1); n = norm(add(mul(n, 0.6), mul(norm(sub(P, c)), 0.5))); return e ? [P, mad(P, wd, W), n, j / seg] : [mad(P, S, -W), mad(P, S, W), n, j / seg] })
    const u0 = e ? 0.5 : 0, u1 = e ? (e > 0 ? 1 : 0) : 1, [a, b] = e4, m = e ? 0 : 1; put(a[0], a[2], u0, a[3], m); put(a[1], a[2], u1, a[3], 1); put(b[1], b[2], u1, b[3], 1); put(b[0], b[2], u0, b[3], m)
  }
}
/** Unfolds one level of detail. Level 1 keeps the most important cards of level 0 and makes them larger; level 2 uses clumps. */
export function unfold(o: Sink, p: Plant, lod: 0 | 1 | 2, fits: Fit[]) {
  let n = 0; const Q = p.q[lod]
  for (const t of p.tubes) { if (t.g[3] < p.wood[lod]) continue; const q = tubeQuads(t, lod); if (n + q > Q) continue; tube(o, t, lod); n += q }
  for (const f of p.fronds) { const q = frondQuads(f, lod); if (n + q > Q) break; frond(o, f, lod); n += q }
  const L = lod === 2 && p.clumps.length ? p.clumps : p.cards, seg = lod === 0 ? p.seg : 1, m = Math.min(L.length, Math.floor((Q - n) / seg)), full = p.cards.length, grow = L === p.clumps || p.fronds.length ? 1 : Math.min(lod === 2 ? 3.4 : 2.6, Math.sqrt(full / Math.max(1, m)) * (m < full ? 0.86 : 1))
  for (let i = 0; i < m; i++) { const c = L[i], f = fits[c.layer], sink = Math.max(0, -c.d[1]) * f.y1 * c.k + (c.bend + c.fall) * 0.3 * c.k; /* hanging leaves may not grow into the ground */ card(o, c, f, p.centres, seg, Math.max(1, Math.min(grow, (c.p[1] + 0.15) / Math.max(1e-3, sink)))); n += seg }
  return n
}
// ---- packed vertices: 4 x u32 = one RGBA32UI texel ----
export const BOX = 24, LIFT = 1, CHUNK = 32
const oct = (x: number, y: number, z: number) => { const l = 1 / (Math.abs(x) + Math.abs(y) + Math.abs(z) || 1); let a = x * l, b = z * l; if (y < 0) { const q = (1 - Math.abs(b)) * (a >= 0 ? 1 : -1); b = (1 - Math.abs(a)) * (b >= 0 ? 1 : -1); a = q } return [Math.round((a * 0.5 + 0.5) * 255), Math.round((b * 0.5 + 0.5) * 255)] }
export class Packer implements Sink {
  a: Uint32Array; n: number; constructor(a: Uint32Array, start = 0) { this.a = a; this.n = start }
  /** u and v run 0..1; bark may run to 4 (v) and 4 (u) in steps of 1/64. */
  vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, layer: number, ao: number, ph: number, fl: number, bw: number, tn: number) {
    const q = (w: number) => Math.max(0, Math.min(65535, Math.round(w * 65535 / BOX))), b = (w: number) => Math.round(clamp(w) * 255), [ox, oy] = oct(nx, ny, nz), o = this.n++ * 4, A = this.a, k = BARKED.from <= layer ? 63.75 : 255
    A[o] = (q(x + BOX / 2) | q(y + LIFT) << 16) >>> 0; A[o + 1] = (q(z + BOX / 2) | layer << 16 | b(ao) << 24) >>> 0
    A[o + 2] = (Math.min(255, Math.round(u * k)) | Math.min(255, Math.round(v * k)) << 8 | ox << 16 | oy << 24) >>> 0; A[o + 3] = (b(ph) | b(fl) << 8 | b(bw) << 16 | b(tn) << 24) >>> 0
  }
}
/** First bark layer: from there on uv may repeat and there is no cut-out. */
export const BARKED = { from: 999 }
export function unpack(A: Uint32Array, i: number, out: Float64Array) {
  const o = i * 4, a = A[o], b = A[o + 1], c = A[o + 2], d = A[o + 3], L = b >>> 16 & 255, k = L >= BARKED.from ? 63.75 : 255; out[0] = (a & 65535) * BOX / 65535 - BOX / 2; out[1] = (a >>> 16) * BOX / 65535 - LIFT; out[2] = (b & 65535) * BOX / 65535 - BOX / 2
  let x = (c >>> 16 & 255) / 127.5 - 1, z = (c >>> 24) / 127.5 - 1; const y = 1 - Math.abs(x) - Math.abs(z); if (y < 0) { const q = (1 - Math.abs(z)) * (x >= 0 ? 1 : -1); z = (1 - Math.abs(x)) * (z >= 0 ? 1 : -1); x = q } const l = 1 / Math.hypot(x, y, z); out[3] = x * l; out[4] = y * l; out[5] = z * l
  out[6] = (c & 255) / k; out[7] = (c >>> 8 & 255) / k; out[8] = L; out[9] = (b >>> 24) / 255; out[10] = (d & 255) / 255; out[11] = (d >>> 8 & 255) / 255; out[12] = (d >>> 16 & 255) / 255; out[13] = (d >>> 24) / 255
}
// ---- file format ----
class Bytes {
  b: Uint8Array; v: DataView; o = 0; constructor(n: number | ArrayBuffer) { this.b = typeof n === 'number' ? new Uint8Array(n) : new Uint8Array(n); this.v = new DataView(this.b.buffer) }
  w8(x: number) { this.b[this.o++] = Math.max(0, Math.min(255, Math.round(x))) } w16(x: number) { this.v.setUint16(this.o, Math.max(0, Math.min(65535, Math.round(x))), true); this.o += 2 }
  r8() { return this.b[this.o++] } r16() { const x = this.v.getUint16(this.o, true); this.o += 2; return x }
  wp(p: V3) { this.w16((p[0] + BOX / 2) * 2700); this.w16((p[1] + LIFT) * 2700); this.w16((p[2] + BOX / 2) * 2700) } rp(): V3 { return [this.r16() / 2700 - BOX / 2, this.r16() / 2700 - LIFT, this.r16() / 2700 - BOX / 2] }
  wd(d: V3) { const [a, b] = oct(d[0], d[1], d[2]); this.w8(a); this.w8(b) } rd(): V3 { let x = this.r8() / 127.5 - 1, z = this.r8() / 127.5 - 1; const y = 1 - Math.abs(x) - Math.abs(z); if (y < 0) { const q = (1 - Math.abs(z)) * (x >= 0 ? 1 : -1); z = (1 - Math.abs(x)) * (z >= 0 ? 1 : -1); x = q } return norm([x, y, z]) }
  wa(a: number) { this.w8(((a / (2 * Math.PI)) % 1 + 1) % 1 * 256 % 256) } ra() { return this.r8() / 256 * 2 * Math.PI }
}
const wCard = (b: Bytes, c: Card) => { b.wp(c.p); b.wd(c.d); b.wa(c.a); b.w8(c.layer); b.w8(Math.log2(c.k) * 32 + 128); b.w8(c.bend * 80 + 60); b.w8(c.fall * 80); b.w8((c.flip ? 128 : 0) + Math.round(c.round * 100)); b.w8(c.ph * 255); b.w8(c.bw * 255); b.w8(c.tn * 255); b.w8(c.c); c.ao.forEach(a => b.w8(a * 255)) }
const rCard = (b: Bytes): Card => { const p = b.rp(), d = b.rd(), a = b.ra(), layer = b.r8(), k = 2 ** ((b.r8() - 128) / 32), bend = (b.r8() - 60) / 80, fall = b.r8() / 80, f = b.r8(); return { p, d, a, layer, k, bend, fall, flip: f > 127, round: (f & 127) / 100, ph: b.r8() / 255, bw: b.r8() / 255, tn: b.r8() / 255, c: b.r8(), ao: [b.r8() / 255, b.r8() / 255, b.r8() / 255] } }
export function encode(list: Plant[]): Uint8Array {
  const b = new Bytes(8e6); b.w16(list.length)
  for (const p of list) {
    b.w8(p.name.length); for (const c of p.name) b.w8(c.charCodeAt(0)); b.w16(p.H * 1000); p.q.forEach(q => b.w16(q)); p.wood.forEach(q => b.w16(q * 20000)); b.w8(p.seg); b.w8(p.centres.length); p.centres.forEach(c => b.wp(c)); b.w16(p.tubes.length); b.w16(p.cards.length); b.w16(p.clumps.length); b.w16(p.fronds.length)
    for (const t of p.tubes) { const n = t.g.length / 6; b.w8(n); b.w8(t.sides); b.w8(t.layer); b.w8(t.ph * 255); b.w8(t.um); b.w8(t.vm * 50); b.w8(t.lobe); b.w8(t.seed); for (let i = 0; i < n; i++) { b.wp([t.g[i * 6], t.g[i * 6 + 1], t.g[i * 6 + 2]]); b.w16(t.g[i * 6 + 3] * 20000); b.w8(t.g[i * 6 + 4] * 255); b.w8(t.g[i * 6 + 5] * 255) } }
    p.cards.forEach(c => wCard(b, c)); p.clumps.forEach(c => wCard(b, c))
    for (const f of p.fronds) { b.wp(f.p); b.wd(f.d); b.wa(f.tw); b.w8(f.l * 40); b.w8(f.w * 80); b.w8(f.sag * 80); b.w8(f.vee * 100); b.w8(f.layer); b.w8(f.ph * 255); b.w8(f.tn * 255); b.w8(f.plume ? 1 : 0); f.ao.forEach(a => b.w8(a * 255)) }
  }
  return b.b.slice(0, b.o)
}
export function decode(buf: ArrayBuffer): Plant[] {
  const b = new Bytes(buf), N = b.r16(), out: Plant[] = []
  for (let i = 0; i < N; i++) {
    const L = b.r8(); let name = ''; for (let k = 0; k < L; k++) name += String.fromCharCode(b.r8()); const H = b.r16() / 1000, q: V3 = [b.r16(), b.r16(), b.r16()], wood: V3 = [b.r16() / 20000, b.r16() / 20000, b.r16() / 20000], seg = b.r8(), nc = b.r8(), centres = Array.from({ length: nc }, () => b.rp()), nt = b.r16(), nk = b.r16(), nm = b.r16(), nf = b.r16(), tubes: Tube[] = []
    for (let k = 0; k < nt; k++) { const n = b.r8(), t: Tube = { sides: b.r8(), layer: b.r8(), ph: b.r8() / 255, um: b.r8(), vm: b.r8() / 50, lobe: b.r8(), seed: b.r8(), g: new Float32Array(n * 6) }; for (let m = 0; m < n; m++) { const v = b.rp(); t.g.set([v[0], v[1], v[2], b.r16() / 20000, b.r8() / 255, b.r8() / 255], m * 6) } tubes.push(t) }
    const cards = Array.from({ length: nk }, () => rCard(b)), clumps = Array.from({ length: nm }, () => rCard(b)), fronds = Array.from({ length: nf }, (): Frond => ({ p: b.rp(), d: b.rd(), tw: b.ra(), l: b.r8() / 40, w: b.r8() / 80, sag: b.r8() / 80, vee: b.r8() / 100, layer: b.r8(), ph: b.r8() / 255, tn: b.r8() / 255, plume: b.r8() === 1, ao: [b.r8() / 255, b.r8() / 255, b.r8() / 255] }))
    out.push({ name, H, q, wood, seg, centres, tubes, cards, clumps, fronds })
  }
  return out
}
