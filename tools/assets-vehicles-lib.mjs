// Geometry kernel for the vehicle bake: load, classify, build, cull, simplify, shade, write.
// A "part" is { pos: Float32Array, nrm: Float32Array, idx: Uint32Array, c: class, w: wheel number (0 = body), name }.
import { NodeIO, Document, Primitive } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions'
import { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'
import sharp from 'sharp'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
await MeshoptSimplifier.ready; await MeshoptEncoder.ready; await MeshoptDecoder.ready
export const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
export const RAW = new URL('../data/raw/vehicles/glb/', import.meta.url).pathname

// ---------------------------------------------------------------- material classes (colours are linear)
export const KIND = { trim: 0, paint: 1, glass: 2, headlight: 3, taillight: 4, indicator: 5, shirt: 8 }
const c = (kind, col, r, m = 0, extra = {}) => ({ kind, col, r, m, ...extra })
export const hex = h => { const n = parseInt(h.replace('#', ''), 16); return [n >> 16, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }) }
export const col = (h, r = .5, m = 0) => c('trim', typeof h === 'string' ? hex(h) : h, r, m)
export const C = {
  paint: c('paint', [1, 1, 1], .3, 0), glass: c('glass', [.02, .026, .028], .06, 0), clear: c('glass', [.05, .06, .06], .06, 0),
  head: c('headlight', [.36, .385, .41], .1, 0), bowl: c('headlight', [.2, .215, .23], .1, 0), bulb: c('headlight', [.5, .53, .56], .08, 0), tail: c('taillight', [.42, .008, .01], .2, 0), ind: c('indicator', [.9, .26, .015], .25, 0),
  window: col([.012, .015, .017], .12), reverse: col([.7, .7, .7], .2), lens: col([.5, .53, .56], .1), reflex: col([.42, .008, .01], .2), chrome: col([.72, .73, .74], .16, 1), alu: col([.52, .53, .54], .38, 1), steel: col([.27, .27, .28], .5, 1), dark: col([.09, .09, .095], .5, 1),
  black: col([.014, .014, .015], .5), gloss: col([.008, .008, .009], .16), matte: col([.022, .022, .023], .82), rubber: col([.016, .016, .017], .93), hole: col([.003, .003, .003], 1),
  seat: col([.03, .03, .032], .72), tan: col([.16, .085, .045], .7), grey: col([.09, .09, .095], .8), beige: col([.3, .25, .19], .85), white: col([.72, .72, .7], .4),
  mirror: col([.55, .58, .6], .05, 1), plateW: col([.78, .78, .76], .5), plateY: col([.8, .47, .02], .5), wood: col([.2, .105, .045], .85), canvas: col([.02, .02, .021], .78),
}
export const tint = (cl, h) => ({ ...cl, col: typeof h === 'string' ? hex(h) : h })

// ---------------------------------------------------------------- vectors and matrices
export const V = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, lerp: (a, b, t) => a.map((v, i) => v + (b[i] - v) * t) }
// 3x4 row matrices
export const M = {
  id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], t: (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z], s: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0],
  rx: a => { const k = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, k, -s, 0, 0, s, k, 0] }, ry: a => { const k = Math.cos(a), s = Math.sin(a); return [k, 0, s, 0, 0, 1, 0, 0, -s, 0, k, 0] },
  rz: a => { const k = Math.cos(a), s = Math.sin(a); return [k, -s, 0, 0, s, k, 0, 0, 0, 0, 1, 0] },
  mul: (...ms) => ms.reduce((a, b) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) o.push(a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0)); return o }),
  ap: (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]],
}
const det3 = m => m[0] * (m[5] * m[10] - m[6] * m[9]) - m[1] * (m[4] * m[10] - m[6] * m[8]) + m[2] * (m[4] * m[9] - m[5] * m[8])
export function xform(p, m) {
  const pos = new Float32Array(p.pos.length), nrm = new Float32Array(p.nrm.length), d = det3(m)
  // cofactor matrix for normals
  const k = [m[5] * m[10] - m[6] * m[9], m[6] * m[8] - m[4] * m[10], m[4] * m[9] - m[5] * m[8], m[2] * m[9] - m[1] * m[10], m[0] * m[10] - m[2] * m[8], m[1] * m[8] - m[0] * m[9], m[1] * m[6] - m[2] * m[5], m[2] * m[4] - m[0] * m[6], m[0] * m[5] - m[1] * m[4]], sg = d < 0 ? -1 : 1
  for (let i = 0; i < pos.length; i += 3) {
    const a = M.ap(m, [p.pos[i], p.pos[i + 1], p.pos[i + 2]]), n = [p.nrm[i], p.nrm[i + 1], p.nrm[i + 2]]
    const q = V.norm([sg * (k[0] * n[0] + k[1] * n[1] + k[2] * n[2]), sg * (k[3] * n[0] + k[4] * n[1] + k[5] * n[2]), sg * (k[6] * n[0] + k[7] * n[1] + k[8] * n[2])])
    pos.set(a, i); nrm.set(q, i)
  }
  let idx = p.idx; if (d < 0) { idx = idx.slice(); for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t } }
  return { ...p, pos, nrm, idx }
}
export const xf = (ps, m) => [].concat(ps).map(p => xform(p, m))
export const mirrorX = ps => xf(ps, M.s(-1, 1, 1))
export const both = ps => [...[].concat(ps), ...mirrorX(ps)]
export function box(ps) { const b = { min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] }
  for (const p of [].concat(ps)) for (const i of p.idx) for (let k = 0; k < 3; k++) { const v = p.pos[i * 3 + k]; if (v < b.min[k]) b.min[k] = v; if (v > b.max[k]) b.max[k] = v }
  b.size = b.max.map((v, i) => v - b.min[i]); b.c = b.max.map((v, i) => (v + b.min[i]) / 2); return b }
export const tris = ps => [].concat(ps).reduce((n, p) => n + p.idx.length / 3, 0)

// ---------------------------------------------------------------- loading sources
export async function load(uid, { textures = false } = {}) {
  const f = existsSync(uid) ? uid : `${RAW}${uid}/model.glb`, doc = await io.read(f), root = doc.getRoot(), out = [], img = new Map()
  const tex = async t => { if (!t) return null; if (img.has(t)) return img.get(t); let r = null
    try { const { data, info } = await sharp(Buffer.from(t.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); r = { data, w: info.width, h: info.height } } catch {} img.set(t, r); return r }
  for (const node of root.listNodes()) {
    const mesh = node.getMesh(); if (!mesh) continue
    const w = node.getWorldMatrix(), m = [w[0], w[4], w[8], w[12], w[1], w[5], w[9], w[13], w[2], w[6], w[10], w[14]]
    for (const pr of mesh.listPrimitives()) {
      if (pr.getMode() !== Primitive.Mode.TRIANGLES) continue
      const P = pr.getAttribute('POSITION'), N = pr.getAttribute('NORMAL'), U = pr.getAttribute('TEXCOORD_0'), I = pr.getIndices(), mt = pr.getMaterial(), n = P.getCount()
      const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), t = []
      for (let i = 0; i < n; i++) { pos.set(P.getElement(i, t), i * 3); if (N) nrm.set(N.getElement(i, t), i * 3) }
      const idx = I ? Uint32Array.from(I.getArray()) : Uint32Array.from({ length: n }, (_, i) => i)
      let p = { pos, nrm, idx, c: C.white, w: 0, name: (node.getName() || mesh.getName()) + '', mat: mt?.getName() || '', rgb: mt ? mt.getBaseColorFactor() : [1, 1, 1, 1], rough: mt?.getRoughnessFactor() ?? 1, metal: mt?.getMetallicFactor() ?? 0 }
      if (!N) p = renormal(p, 40)
      if (textures && U) { p.uv = new Float32Array(n * 2); for (let i = 0; i < n; i++) p.uv.set(U.getElement(i, []), i * 2); p.tex = await tex(mt?.getBaseColorTexture()); p.mr = await tex(mt?.getMetallicRoughnessTexture()) }
      out.push(xform(p, m))
    }
  }
  return out
}
export function sample(img, u, v) { if (!img) return [1, 1, 1, 1]; const x = Math.min(img.w - 1, Math.floor((u - Math.floor(u)) * img.w)), y = Math.min(img.h - 1, Math.floor((v - Math.floor(v)) * img.h)), i = (y * img.w + x) * 4
  return [img.data[i], img.data[i + 1], img.data[i + 2], img.data[i + 3]].map(q => q / 255) }
const s2l = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
/** median texture colour (linear) and roughness/metalness over a part, by area samples */
export function partColour(p) {
  const S = [], R = [], Q = []; const step = Math.max(1, Math.floor(p.idx.length / 3 / 400))
  for (let t = 0; t < p.idx.length; t += 3 * step) { const [a, b, d] = [p.idx[t], p.idx[t + 1], p.idx[t + 2]]
    const u = (p.uv[a * 2] + p.uv[b * 2] + p.uv[d * 2]) / 3, v = (p.uv[a * 2 + 1] + p.uv[b * 2 + 1] + p.uv[d * 2 + 1]) / 3, s = sample(p.tex, u, v), q = sample(p.mr, u, v)
    S.push([s2l(s[0]) * p.rgb[0], s2l(s[1]) * p.rgb[1], s2l(s[2]) * p.rgb[2]]); R.push(q[1] * p.rough); Q.push(q[2] * p.metal) }
  const med = a => a.sort((x, y) => x - y)[a.length >> 1] ?? 0
  return { col: [0, 1, 2].map(k => med(S.map(s => s[k]))), r: med(R), m: med(Q) }
}
/** split into pieces that share welded positions */
export function pieces(p, eps = 1e-5) {
  const b = box(p), q = 1 / (Math.max(...b.size) * eps + 1e-9), map = new Map(), id = new Int32Array(p.pos.length / 3)
  for (let i = 0; i < id.length; i++) { const k = Math.round(p.pos[i * 3] * q) + ',' + Math.round(p.pos[i * 3 + 1] * q) + ',' + Math.round(p.pos[i * 3 + 2] * q); let v = map.get(k); if (v === undefined) map.set(k, v = map.size); id[i] = v }
  const par = Int32Array.from({ length: map.size }, (_, i) => i), find = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x }
  for (let t = 0; t < p.idx.length; t += 3) { const a = find(id[p.idx[t]]), d = find(id[p.idx[t + 1]]), e = find(id[p.idx[t + 2]]); par[d] = a; par[find(e)] = a }
  const g = new Map(); for (let t = 0; t < p.idx.length; t += 3) { const r = find(id[p.idx[t]]); let l = g.get(r); if (!l) g.set(r, l = []); l.push(p.idx[t], p.idx[t + 1], p.idx[t + 2]) }
  return [...g.values()].map(l => ({ ...p, idx: Uint32Array.from(l) }))
}
/** split triangles with a predicate on (centroid, face normal, triangle uv) -> key; returns map key -> part */
export function split(p, fn) {
  const g = new Map()
  for (let t = 0; t < p.idx.length; t += 3) { const [a, b, d] = [p.idx[t], p.idx[t + 1], p.idx[t + 2]], A = [p.pos[a * 3], p.pos[a * 3 + 1], p.pos[a * 3 + 2]], B = [p.pos[b * 3], p.pos[b * 3 + 1], p.pos[b * 3 + 2]], D = [p.pos[d * 3], p.pos[d * 3 + 1], p.pos[d * 3 + 2]]
    const n = V.norm(V.cross(V.sub(B, A), V.sub(D, A))), k = fn([(A[0] + B[0] + D[0]) / 3, (A[1] + B[1] + D[1]) / 3, (A[2] + B[2] + D[2]) / 3], n, p.uv ? [(p.uv[a * 2] + p.uv[b * 2] + p.uv[d * 2]) / 3, (p.uv[a * 2 + 1] + p.uv[b * 2 + 1] + p.uv[d * 2 + 1]) / 3] : null)
    if (k == null) continue; let l = g.get(k); if (!l) g.set(k, l = []); l.push(a, b, d) }
  return new Map([...g].map(([k, l]) => [k, { ...p, idx: Uint32Array.from(l) }]))
}
/** cut by a plane-free predicate and give each side a class: classify(p, (centroid,n)=>class) */
export const classify = (p, fn) => { const cls = [], m = split(p, (q, n, uv) => { const k = fn(q, n, uv); if (!k) return null; let i = cls.indexOf(k); if (i < 0) i = cls.push(k) - 1; return i }); return [...m].map(([i, q]) => ({ ...q, c: cls[i] })) }
/** exact cut by the plane n·x = d; keeps n·x >= d in [0], rest in [1] */
export function cut(p, n, d) {
  const mk = () => ({ pos: [], nrm: [], idx: [] }), A = mk(), B = mk()
  const put = (o, poly) => { const s = o.pos.length / 3; for (const v of poly) { o.pos.push(...v.p); o.nrm.push(...v.n) } for (let i = 2; i < poly.length; i++) o.idx.push(s, s + i - 1, s + i) }
  for (let t = 0; t < p.idx.length; t += 3) { const vs = [0, 1, 2].map(k => { const i = p.idx[t + k]; const q = [p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]]; return { p: q, n: [p.nrm[i * 3], p.nrm[i * 3 + 1], p.nrm[i * 3 + 2]], h: V.dot(n, q) - d } })
    const a = [], b = []; for (let k = 0; k < 3; k++) { const u = vs[k], w = vs[(k + 1) % 3]; if (u.h >= 0) a.push(u); if (u.h <= 0) b.push(u); if (u.h * w.h < 0) { const s = u.h / (u.h - w.h), m = { p: V.lerp(u.p, w.p, s), n: V.norm(V.lerp(u.n, w.n, s)) }; a.push(m); b.push(m) } }
    if (a.length > 2) put(A, a); if (b.length > 2) put(B, b) }
  return [A, B].map(o => weld({ ...p, uv: null, tex: null, pos: Float32Array.from(o.pos), nrm: Float32Array.from(o.nrm), idx: Uint32Array.from(o.idx) }))
}
/** smooth normals with a crease angle, splitting vertices */
export function renormal(p, deg = 35) {
  const b = box(p), q = 1 / (Math.max(...b.size, 1e-6) * 1e-5), map = new Map(), id = new Int32Array(p.pos.length / 3), P = []
  for (let i = 0; i < id.length; i++) { const k = Math.round(p.pos[i * 3] * q) + ',' + Math.round(p.pos[i * 3 + 1] * q) + ',' + Math.round(p.pos[i * 3 + 2] * q); let v = map.get(k); if (v === undefined) { map.set(k, v = P.length); P.push([p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]]) } id[i] = v }
  const F = [], inc = P.map(() => [])
  for (let t = 0; t < p.idx.length; t += 3) { const a = id[p.idx[t]], d = id[p.idx[t + 1]], e = id[p.idx[t + 2]]; if (a === d || d === e || a === e) continue; const n = V.cross(V.sub(P[d], P[a]), V.sub(P[e], P[a])), l = V.len(n); if (l < 1e-14) continue; const f = { v: [a, d, e], n: V.mul(n, 1 / l), a: l }; inc[a].push(F.length); inc[d].push(F.length); inc[e].push(F.length); F.push(f) }
  const cs = Math.cos(deg * Math.PI / 180), pos = [], nrm = [], idx = [], seen = new Map()
  for (const f of F) for (const v of f.v) { let s = [0, 0, 0]; for (const g of inc[v]) if (V.dot(F[g].n, f.n) >= cs) s = V.add(s, V.mul(F[g].n, F[g].a)); s = V.norm(s)
    const k = v + ',' + s.map(x => Math.round(x * 100)).join(','); let i = seen.get(k); if (i === undefined) { seen.set(k, i = pos.length / 3); pos.push(...P[v]); nrm.push(...s) } idx.push(i) }
  return { ...p, uv: null, pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), idx: Uint32Array.from(idx) }
}
export function weld(p) { const map = new Map(), pos = [], nrm = [], idx = new Uint32Array(p.idx.length)
  for (let i = 0; i < p.idx.length; i++) { const v = p.idx[i], k = [0, 1, 2].map(j => Math.round(p.pos[v * 3 + j] * 2e5)).join(',') + '|' + [0, 1, 2].map(j => Math.round(p.nrm[v * 3 + j] * 40)).join(','); let q = map.get(k); if (q === undefined) { map.set(k, q = pos.length / 3); pos.push(p.pos[v * 3], p.pos[v * 3 + 1], p.pos[v * 3 + 2]); nrm.push(p.nrm[v * 3], p.nrm[v * 3 + 1], p.nrm[v * 3 + 2]) } idx[i] = q }
  return { ...p, uv: null, pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), idx } }

// ---------------------------------------------------------------- builders (all in metres, y up, front = -z)
const part = (pos, idx, cl, deg = 35, w = 0) => ({ ...renormal({ pos: Float32Array.from(pos.flat()), nrm: new Float32Array(pos.length * 3), idx: Uint32Array.from(idx) }, deg), c: cl, w, name: 'made' })
export const mesh = part
/** surface through a grid of points rows[i][j] */
export function sheet(rows, cl, { closeU = false, closeV = false, deg = 50, flip = false, capU = false } = {}) {
  const n = rows.length, m = rows[0].length, pos = rows.flat(), idx = []
  for (let i = 0; i < (closeU ? n : n - 1); i++) for (let j = 0; j < (closeV ? m : m - 1); j++) { const a = i * m + j, b = i * m + (j + 1) % m, d = ((i + 1) % n) * m + j, e = ((i + 1) % n) * m + (j + 1) % m; flip ? idx.push(a, d, b, b, d, e) : idx.push(a, b, d, b, e, d) }
  if (capU) for (const [r, f] of [[0, flip], [n - 1, !flip]]) for (let j = 2; j < m; j++) { const a = r * m, b = r * m + j - 1, d = r * m + j; f ? idx.push(a, b, d) : idx.push(a, d, b) }
  return part(pos, idx, cl, deg)
}
/** revolve [radius, x] profile about the x axis */
export function lathe(prof, seg, cl, { a0 = 0, a1 = Math.PI * 2, deg = 40 } = {}) {
  const full = Math.abs(a1 - a0 - Math.PI * 2) < 1e-6, rows = []; for (let i = 0; i < seg + (full ? 0 : 1); i++) { const a = a0 + (a1 - a0) * i / seg; rows.push(prof.map(([r, x]) => [x, r * Math.cos(a), r * Math.sin(a)])) }
  return sheet(rows, cl, { closeU: full, deg, flip: false }) }
/** tube along a polyline; r number or function(t) or [ry, rx] */
export function tube(path, r, cl, seg = 8, { closed = false, caps = true, deg = 60, up = [0, 1, 0] } = {}) {
  const n = path.length, rows = []; let u = null
  for (let i = 0; i < n; i++) { const a = path[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], t = V.norm(V.sub(b, a))
    if (!u) { u = Math.abs(V.dot(t, up)) > .95 ? [1, 0, 0] : up } u = V.norm(V.sub(u, V.mul(t, V.dot(u, t)))); const s = V.cross(t, u), rr = typeof r === 'function' ? r(i / (n - 1)) : r, [ra, rb] = Array.isArray(rr) ? rr : [rr, rr]
    rows.push(Array.from({ length: seg }, (_, k) => { const g = k / seg * Math.PI * 2; return V.add(path[i], V.add(V.mul(u, Math.cos(g) * ra), V.mul(s, Math.sin(g) * rb))) })) }
  return sheet(rows, cl, { closeV: true, closeU: closed, capU: caps && !closed, deg, flip: false }) }
/** Catmull-Rom through points */
export function curve(pts, per = 6, closed = false) { const o = [], n = pts.length, g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < per; k++) { const t = k / per, [a, b, d, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; o.push(b.map((_, j) => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t))) }
  if (!closed) o.push(pts[n - 1]); return o }
export const seg = (a, b, r, cl, s = 8) => tube([a, b], r, cl, s)
/** box with chamfered edges; centre, size */
export function rbox([x, y, z], [w, h, d], cl, b = .01) {
  b = Math.min(b, w / 2.01, h / 2.01, d / 2.01); const X = w / 2, Y = h / 2, Z = d / 2, pos = [], idx = []
  if (b <= 0) { for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) pos.push([x + sx * X, y + sy * Y, z + sz * Z]); idx.push(0, 1, 3, 0, 3, 2, 4, 6, 7, 4, 7, 5, 0, 4, 5, 0, 5, 1, 2, 3, 7, 2, 7, 6, 0, 2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3); return part(pos, idx, cl, 20) }
  const id = {}; for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) for (const a of [0, 1, 2]) { id[[sx, sy, sz, a]] = pos.length; pos.push([x + sx * (a === 0 ? X : X - b), y + sy * (a === 1 ? Y : Y - b), z + sz * (a === 2 ? Z : Z - b)]) }
  const quad = (p, q, r, s, n) => { const [A, B, D] = [pos[p], pos[q], pos[r]]; V.dot(V.cross(V.sub(B, A), V.sub(D, A)), n) > 0 ? idx.push(p, q, r, p, r, s) : idx.push(p, r, q, p, s, r) }
  for (const a of [0, 1, 2]) { const [u, v] = [(a + 1) % 3, (a + 2) % 3]
    for (const s of [-1, 1]) { const g = (i, j) => { const k = [0, 0, 0]; k[a] = s; k[u] = i; k[v] = j; return id[[...k, a]] }, n = [0, 0, 0]; n[a] = s; quad(g(-1, -1), g(1, -1), g(1, 1), g(-1, 1), n) }
    for (const s of [-1, 1]) for (const t of [-1, 1]) { const g = (i, q) => { const k = [0, 0, 0]; k[a] = i; k[u] = s; k[v] = t; return id[[...k, q]] }, n = [0, 0, 0]; n[u] = s; n[v] = t; quad(g(-1, u), g(1, u), g(1, v), g(-1, v), n) } }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const [p, q, r] = [0, 1, 2].map(a => id[[sx, sy, sz, a]]); sx * sy * sz > 0 ? idx.push(p, q, r) : idx.push(p, r, q) }
  return part(pos, idx, cl, 50) }
/** plain block between two corners; tp = [half-width factor, dz front, dz back] applied at the top for tapered shapes */
export function block([x0, y0, z0], [x1, y1, z1], cl, tp) { const p = rbox([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], cl, 0); if (!tp) return p; const zc = (z0 + z1) / 2; return warp(p, ([x, y, z]) => y > (y0 + y1) / 2 ? [x * tp[0], y, z + (z < zc ? tp[1] : tp[2]) ] : [x, y, z], 20) }
export function warp(p, fn, deg = 35) { const pos = p.pos.slice(); for (let i = 0; i < pos.length; i += 3) pos.set(fn([pos[i], pos[i + 1], pos[i + 2]]), i); return renormal({ ...p, pos }, deg) }
export const flipped = p => ({ ...p, idx: Uint32Array.from(p.idx).reverse(), nrm: p.nrm.map(v => -v) })
/** flat polygon (convex or not, via fan from centroid) */
export function poly(pts, cl, flip = false) { const m = pts.reduce((a, p) => V.add(a, V.mul(p, 1 / pts.length)), [0, 0, 0]), n = pts.length, idx = []; for (let i = 0; i < n; i++) flip ? idx.push(n, (i + 1) % n, i) : idx.push(n, i, (i + 1) % n); return part([...pts, m], idx, cl, 30) }
export const quad = (a, b, d, e, cl) => part([a, b, d, e], [0, 1, 2, 0, 2, 3], cl, 30)

/** two-wheeler wheel, both sides finished. style: wire | cast | steel; drum: hub radius */
export function bikeWheel({ r, w, rim = r * .8, style = 'cast', lod = 0, n = 5, rimC = C.alu, tyreC = C.rubber, drum = r * .2, hubW = w * .8, disc = 0, discR = .52, hi = false }) {
  const h = w / 2, o = [], S = hi ? 48 : lod < 0 ? 36 : [r > .28 ? 28 : 22, 12, 8][lod]
  if (lod === 2) { o.push(lathe([[rim, h * .8], [r, 0], [rim, -h * .8], [rim, h * .8]], S, tyreC, { deg: 50 })); for (const s of [1, -1]) o.push(fan(style === 'wire' ? rim * .3 : rim * .55, s * h * .7, 5, tint(rimC, rimC.col.map(v => v * .7)), s < 0)); return o }
  if (lod === 1) { o.push(lathe([[rim, h * .8], [r - h * .5, h], [r, 0], [r - h * .5, -h], [rim, -h * .8]], S, tyreC, { deg: 60 }), lathe([[rim, -h * .75], [rim * .9, 0], [rim, h * .75]], S, rimC, { deg: 60 }), lathe([[0, -hubW / 2], [drum, -hubW / 2], [drum, hubW / 2], [0, hubW / 2]].reverse(), 8, C.dark)); const k = style === 'wire' ? 8 : n, t = style === 'wire' ? r * .012 : r * .055
    if (style === 'steel') { for (const s of [1, -1]) o.push(fan(rim * .92, s * h * .4, 10, rimC, s < 0)); return o }
    for (let i = 0; i < k; i++) o.push(xform(rbox([0, (rim * .92 + drum) / 2, 0], [style === 'wire' ? .003 : w * .3, rim * .92 - drum, t * 2], rimC, 0), M.rx(i / k * Math.PI * 2))); return o }
  o.push(lathe([[rim * .985, h * .62], [rim * 1.03, h * .8], [r - h * .8, h], [r - h * .28, h * .74], [r, h * .22], [r, -h * .22], [r - h * .28, -h * .74], [r - h * .8, -h], [rim * 1.03, -h * .8], [rim * .985, -h * .62]], S, tyreC, { deg: 42 }))
  o.push(lathe([[rim * .985, -h * .62], [rim * 1.02, -h * .74], [rim * .96, -h * .74], [rim * .93, -h * .4], [rim * .885, 0], [rim * .93, h * .4], [rim * .96, h * .74], [rim * 1.02, h * .74], [rim * .985, h * .62]], S, rimC, { deg: 40 }))
  const H = hubW / 2, hub = [[0, -H * 1.25], [r * .035, -H * 1.25], [r * .04, -H], [drum * .85, -H], [drum, -H * .8], [drum, -H * .45], [drum * .72, -H * .3], [drum * .72, H * .3], [drum, H * .45], [drum, H * .8], [drum * .85, H], [r * .04, H], [r * .035, H * 1.25], [0, H * 1.25]]; o.push(lathe(hub.reverse(), 14, style === 'wire' ? C.alu : rimC, { deg: 35 }))
  if (disc) o.push(lathe([[drum * 1.05, disc + .002], [r * discR, disc + .002], [r * discR, disc - .002], [drum * 1.05, disc - .002], [drum * 1.05, disc + .002]].reverse(), 20, C.steel, { deg: 30 }))
  if (style === 'wire') { const k = hi ? 36 : 32; for (let i = 0; i < k; i++) { const a = i / k * Math.PI * 2, s = i & 1 ? 1 : -1, off = (i & 2 ? 1 : -1) * .95, p = [s * H * .62, Math.cos(a + off * .9) * drum * .93, Math.sin(a + off * .9) * drum * .93], q = [s * h * .12, Math.cos(a) * rim * .91, Math.sin(a) * rim * .91]; o.push(tube([p, q], r * (hi ? .004 : .0052), C.chrome, hi ? 4 : 3, { caps: false })) } }
  else if (style === 'steel') { for (const s of [1, -1]) { const d = lathe([[drum * .9, h * .3], [rim * .55, h * .42], [rim * .7, h * .2], [rim * .93, h * .3]], S, rimC, { deg: 30 }); o.push(...(s > 0 ? [d] : mirrorX(d))); for (let i = 0; i < 6; i++) o.push(xform(rbox([s * h * .32, rim * .73, 0], [h * .08, rim * .13, rim * .2], C.hole, 0), M.rx(i / 6 * Math.PI * 2))) } }
  else for (let i = 0; i < n; i++) o.push(xform(sheet([[drum * .8, .1, .62], [rim * .45, .062, .42], [rim * .82, .055, .46], [rim * .935, .1, .6]].map(([y, z, x]) => { const Z = z * r, X = x * h; return [[-X, y, -Z * .55], [-X * .5, y, -Z], [X * .5, y, -Z], [X, y, -Z * .55], [X, y, Z * .55], [X * .5, y, Z], [-X * .5, y, Z], [-X, y, Z * .55]] }), rimC, { closeV: true, deg: 40, flip: true }), M.rx(i / n * Math.PI * 2)))
  return o }
/** similarity in the y-z plane that puts the wheel centres [y, z] onto the wanted wheelbase and tyre radii, centred on the ground */
export function fitWheels(wf, wr, { L: B, Rf, Rr }) { const ax = wr[1] - wf[1], ay = wr[0] - wf[0], bx = B, by = Rr - Rf, s = Math.hypot(bx, by) / Math.hypot(ax, ay), a = Math.atan2(ay, ax) - Math.atan2(by, bx); const m = M.mul(M.rx(a), M.s(s, s, s)), q = M.ap(m, [0, wf[0], wf[1]]); return M.mul(M.t(0, Rf - q[1], -B / 2 - q[2]), m) }
/** centre and thinnest direction of a flat round piece */
export function flatAxis(p, toward = [0, 0, 1]) { const ids = [...new Set(p.idx)], P = ids.map(i => [p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]]), c = P.reduce((a, q) => V.add(a, V.mul(q, 1 / P.length)), [0, 0, 0]), m = new Float64Array(9)
  for (const q of P) { const d = V.sub(q, c); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[i * 3 + j] += d[i] * d[j] } const tr = m[0] + m[4] + m[8]; let v = [.3, .5, .8]; for (let k = 0; k < 300; k++) v = V.norm([0, 1, 2].map(i => tr * v[i] - (m[i * 3] * v[0] + m[i * 3 + 1] * v[1] + m[i * 3 + 2] * v[2]))); return { c, n: V.dot(v, toward) < 0 ? V.mul(v, -1) : v } }
/** rotation taking +x onto the unit vector n (for lathes and fans) */
export function xTo(n) { const [x, y, z] = n, up = Math.abs(y) > .95 ? [0, 0, 1] : [0, 1, 0], s = V.norm(V.cross(n, up)), u = V.cross(s, n); return [x, u[0], s[0], 0, y, u[1], s[1], 0, z, u[2], s[2], 0] }
/** road wheel in the plane x = 0, outside facing +x. style: alloy | cover | steel | truck | moto5 | spoke */
export function wheel({ r, w, rim = r * .64, style = 'alloy', lod = 0, n = 5, rimC = C.alu, dish = .25, disc = true }) {
  const near = lod < 0, S = near ? 28 : [26, 12, 7][lod], h = w / 2, o = []
  if (lod === 2) { o.push(lathe([[rim, h * .9], [r, h * .8], [r, -h * .8]], S, C.rubber, { deg: 30 })); o.push({ ...fan(rim, h * .75, S, tint(rimC, rimC.col.map(v => v * .8))) }); return o }
  if (lod === 1) { o.push(lathe([[rim, h * .86], [r - w * .1, h], [r, h * .72], [r, -h * .72], [rim, -h * .9]], S, C.rubber)); const d = lathe([[r * .12, h * .5], [rim * .86, h * .55], [rim, h * .86]], S, rimC); o.push(d, fan(r * .12, h * .55, 6, C.dark)); if (disc && style !== 'spoke') o.push(fan(rim * .98, -h * .6, S, C.hole, true)); return o }
  const tread = near ? [[r - .002, h * .48], [r - .009, h * .46], [r - .009, h * .4], [r, h * .38], [r, -h * .1], [r - .009, -h * .12], [r - .009, -h * .18], [r, -h * .2]] : [[r, 0]] // near: two grooves
  o.push(lathe([[rim, h * .8], [rim + (r - rim) * .12, h * .93], [rim + (r - rim) * .55, h], ...(near ? [[rim + (r - rim) * .8, h * .97]] : []), [r - w * .06, h * .9], [r, h * .7], ...tread, [r, -h * .7], [r - w * .06, -h * .92], [rim, -h * .85]], S, C.rubber, { deg: 38 }))
  const lip = rim * .93
  if (style === 'cover' || style === 'steel') { const pr = style === 'cover' ? [[0, h * .72], [rim * .2, h * .74], [rim * .26, h * .6], [rim * .7, h * .66], [lip, h * .84], [rim, h * .8]] : [[0, h * .62], [rim * .2, h * .6], [rim * .3, h * .3], [rim * .55, h * .42], [rim * .78, h * .2], [lip, h * .3], [lip, h * .8], [rim, h * .84]]
    o.push(lathe(pr, S, rimC)); for (let i = 0; i < (style === 'cover' ? 8 : 10); i++) { const a = i / (style === 'cover' ? 8 : 10) * Math.PI * 2; o.push(xform(rbox([h * (style === 'cover' ? .655 : .34), rim * .72, 0], [h * .06, rim * .16, rim * .13], C.hole, 0), M.rx(a))) } return o }
  if (style === 'field') { o.length = 0; const n = 18; o.push(lathe([[rim, h * .8], [rim * 1.08, h * .95], [r * .93, h], [r * .95, h * .5], [r * .95, -h * .5], [r * .93, -h], [rim * 1.08, -h * .95], [rim, -h * .8]], S, C.rubber, { deg: 38 }), lathe([[0, h * .15], [rim * .3, h * .15], [rim * .36, -h * .05], [rim * .75, h * .1], [rim * .85, h * .45], [rim, h * .8]], S, rimC, { deg: 35 }), fan(rim * .95, -h * .5, S, C.hole, true))
    for (let i = 0; i < n * 2; i++) { const sd = i & 1 ? 1 : -1, a = i / (n * 2) * Math.PI * 2; o.push(xform(rbox([0, 0, 0], [h * 1.08, r * .075, r * .06], C.rubber, 0), M.mul(M.rx(a), M.t(sd * h * .48, r * .965, 0), M.ry(sd * .62)))) } return o }
  if (style === 'truck') { o.push(lathe([[0, h * .1], [r * .15, h * .12], [r * .17, -h * .1], [rim * .62, -h * .15], [rim * .8, h * .3], [lip, h * .35], [lip, h * .8], [rim, h * .84]], S, rimC)); for (let i = 0; i < 8; i++) o.push(xform(rbox([-h * .02, rim * .5, 0], [h * .12, r * .04, r * .04], C.dark, 0), M.rx(i / 8 * Math.PI * 2))); return o }
  o.push(lathe([[lip, -h * .5], [lip, h * .62], [rim * .97, h * .82], [rim, h * .8]], S, rimC), fan(lip, -h * .35, S, C.hole)); if (disc) o.push(lathe([[r * .1, h * .05], [rim * .66, h * .05]], 16, C.steel))
  const hub = h * (.62 - dish), k = n
  if (near) { for (let i = 0; i < 5; i++) { const a = (i + .5) / 5 * Math.PI * 2; o.push(xform(lathe([[r * .022, 0], [r * .022, h * .12], [0, h * .13]], 5, C.steel), M.mul(M.t(hub - h * .02, r * .105 * Math.cos(a), r * .105 * Math.sin(a))))) } o.push(rbox([h * .02, rim * .3, rim * .62], [h * .3, rim * .5, rim * .22], C.dark, .008)) } // wheel nuts, brake caliper
  for (let i = 0; i < k; i++) { const a = i / k * Math.PI * 2, sp = [], W = style === 'moto5' ? .1 : .17; for (const [q, x, ww] of [[.12, hub, .2], [.5, hub + h * .1, W * .8], [.94, h * .66, W]]) { const y = q * rim, z = ww * rim; sp.push([[x - h * .22, y, -z * 1.05], [x, y, -z * .8], [x, y, z * .8], [x - h * .22, y, z * 1.05]]) } o.push(xform(sheet(sp, rimC, { deg: 40, flip: true }), M.rx(a))) }
  o.push(lathe([[0, hub + h * .1], [r * .09, hub + h * .1], [r * .14, hub - h * .1], [r * .14, hub - h * .4]], 12, rimC)); return o }
/** simple cabin: seats, dash, wheel, door cards and roof lining. b = { x half width inside, y0 floor, belt, roof, zd dash, zb back } */
export function cabin(b, { rows = 2, sw = true, cl = C.seat, side = 1, liner = true } = {}) {
  const o = [], x = b.x, H = b.belt - b.y0, m = C.matte, sy = b.y0 + H * .42, pitch = (b.zb - b.zd - .55) / rows
  o.push(rbox([0, b.y0, (b.zd + b.zb) / 2], [x * 2, .03, b.zb - b.zd], C.hole, 0), ...[-1, 1].map(s => rbox([s * x, (b.y0 + b.belt) / 2, (b.zd + b.zb) / 2], [.02, H, b.zb - b.zd], m, 0)))
  if (liner) o.push(sheet([[-x * .82, b.roof - .06], [-x * .6, b.roof], [x * .6, b.roof], [x * .82, b.roof - .06]].map(([X, Y]) => [[X, Y, b.zr0 ?? b.zd + .5], [X, Y, b.zr1 ?? b.zb]]), C.grey))
  o.push(sheet([[-x, 0], [-x, 1], [x, 1], [x, 0]].map(([X, t]) => [[X, b.belt - .02 - t * .0, b.zd + .32], [X, b.belt + .02, b.zd]]).slice(0, 2).concat([[[x, b.belt - .02, b.zd + .32], [x, b.belt + .02, b.zd]]]), m), rbox([0, b.belt - H * .3, b.zd + .2], [x * 2, H * .55, .3], m, .04))
  const seat = (X, z, w) => [rbox([X, sy, z], [w, .13, .48], cl, .04), xform(rbox([0, .3, 0], [w * .94, .6, .11], cl, .045), M.mul(M.t(X, sy + .02, z + .24), M.rx(.24))), xform(rbox([0, .69, .0], [Math.min(.26, w * .5), .15, .09], cl, .03), M.mul(M.t(X, sy + .02, z + .24), M.rx(.2)))]
  for (let r = 0; r < rows; r++) { const z = b.zd + .82 + r * pitch; if (r === 0) o.push(...seat(-x * .5, z, x * .78), ...seat(x * .5, z, x * .78)); else o.push(...seat(0, z, x * 1.85)) }
  if (b.shelf) o.push(rbox([0, b.belt - .02, b.shelf], [x * 1.9, .03, .7], m, 0))
  if (sw) { const c = [], R = .185; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; c.push([Math.cos(a) * R, Math.sin(a) * R, 0]) } const mm = M.mul(M.t(side * x * .5, b.belt + .02, b.zd + .4), M.rx(-.42)); o.push(xform(tube(c, .015, C.black, 5, { closed: true }), mm), xform(rbox([0, -.01, -.02], [.3, .05, .03], C.black, .01), mm)) }
  return o }
export function fan(r, x, S, cl, back = false) { const pos = [[x, 0, 0]], idx = []; for (let i = 0; i < S; i++) { const a = i / S * Math.PI * 2; pos.push([x, r * Math.cos(a), r * Math.sin(a)]) } for (let i = 0; i < S; i++) back ? idx.push(0, 1 + (i + 1) % S, 1 + i) : idx.push(0, 1 + i, 1 + (i + 1) % S); return part(pos, idx, cl) }
/** four (or more) wheels from the manifest list; left side is mirrored so that the face looks outwards */
export function wheels(list, opt, lod) { return list.flatMap((q, i) => { const o = { ...opt, ...q.opt, r: q.r, lod }; let ps = o.bike ? bikeWheel(o) : wheel(o); if (!o.bike && Math.abs(q.x) < .01) ps = [...ps, ...mirrorX(ps.filter((p, k) => k))]; if (q.dual && lod < 2) ps = [...ps, ...xf(wheel({ ...o, lod: 1 }).filter(p => p.c === C.rubber), M.t(-o.w * 1.08, 0, 0))]; if (q.x < 0) ps = mirrorX(ps); return xf(ps, M.t(q.x, q.y, q.z)).map(p => ({ ...p, w: i + 1 })) }) }

// ---------------------------------------------------------------- merge, visibility, simplification, shading
const palR = r => Math.max(0, Math.min(15, Math.round(r * 15))), palM = m => Math.max(0, Math.min(3, Math.round(m * 3)))
/** one indexed mesh; every vertex carries its class */
export function merge(ps) {
  const pos = [], nrm = [], cls = [], cid = [], wh = [], idx = [], ci = new Map(), map = new Map()
  for (const p of ps) { const k = [p.c.kind, ...p.c.col.map(v => Math.round(v * 500)), palR(p.c.r), palM(p.c.m), p.c.keep ? 1 : 0, p.c.in ? 1 : 0, p.c.soft ? 1 : 0, p.c.fold ? 1 : 0].join(); let id = ci.get(k); if (id === undefined) { ci.set(k, id = cls.length); cls.push(p.c) }
    for (const v of p.idx) { const x = p.pos[v * 3], y = p.pos[v * 3 + 1], z = p.pos[v * 3 + 2], a = p.nrm[v * 3], b = p.nrm[v * 3 + 1], d = p.nrm[v * 3 + 2]
      const q = `${Math.round(x * 5e3)},${Math.round(y * 5e3)},${Math.round(z * 5e3)},${Math.round(a * 16)},${Math.round(b * 16)},${Math.round(d * 16)},${id},${p.w}`; let i = map.get(q); if (i === undefined) { map.set(q, i = cid.length); pos.push(x, y, z); nrm.push(a, b, d); cid.push(id); wh.push(p.w) } idx.push(i) } }
  const out = []; for (let t = 0; t < idx.length; t += 3) if (idx[t] !== idx[t + 1] && idx[t + 1] !== idx[t + 2] && idx[t] !== idx[t + 2]) out.push(idx[t], idx[t + 1], idx[t + 2])
  return { pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), cid: Uint16Array.from(cid), wh: Uint8Array.from(wh), cls, idx: Uint32Array.from(out) }
}
/** one normal for all faces that meet at a point over edges bent less than `deg`: rounds the shading, keeps gaps, sills and lamp edges sharp */
export function smooth(m, { deg = 40, wheels = false } = {}) {
  const Q = 4000, nt = m.idx.length / 3, id = new Int32Array(m.pos.length / 3), map = new Map(); for (let i = 0; i < id.length; i++) { const k = Math.round(m.pos[i * 3] * Q) + ',' + Math.round(m.pos[i * 3 + 1] * Q) + ',' + Math.round(m.pos[i * 3 + 2] * Q); let v = map.get(k); if (v === undefined) map.set(k, v = map.size); id[i] = v }
  const P = i => [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]], N = i => [m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]], F = new Array(nt), A = new Float64Array(nt), par = Int32Array.from({ length: nt * 3 }, (_, i) => i), find = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x }, join = (a, b) => { par[find(b)] = find(a) }, E = new Map(), cs = Math.cos(deg * Math.PI / 180)
  for (let t = 0; t < nt; t++) { const n = V.cross(V.sub(P(m.idx[t * 3 + 1]), P(m.idx[t * 3])), V.sub(P(m.idx[t * 3 + 2]), P(m.idx[t * 3]))), l = V.len(n); F[t] = l > 1e-12 ? V.mul(n, 1 / l) : null; A[t] = l }
  for (let t = 0; t < nt; t++) { if (!F[t]) continue; const v0 = m.idx[t * 3]; if (m.wh[v0] && !wheels) continue; for (let k = 0; k < 3; k++) { const a = t * 3 + k, b = t * 3 + (k + 1) % 3, i = id[m.idx[a]], j = id[m.idx[b]]; if (i === j) continue; const key = (i < j ? i + ',' + j : j + ',' + i) + ',' + m.cid[v0]; let l = E.get(key); if (!l) E.set(key, l = []); for (const [u, c, d, p] of l) if (V.dot(F[u], F[t]) >= cs) { if (p === i) { join(c, a); join(d, b) } else { join(c, b); join(d, a) } } l.push([t, a, b, i]) } }
  const sum = new Map(); for (let c = 0; c < nt * 3; c++) { const t = c / 3 | 0, v = m.idx[c]; if (!F[t] || m.wh[v] && !wheels) continue; const n = N(v), r = find(c), w = A[t]; let s = sum.get(r); if (!s) sum.set(r, s = [0, 0, 0]); const q = V.dot(n, F[t]) > .6 ? n : F[t]; s[0] += q[0] * w; s[1] += q[1] * w; s[2] += q[2] * w }
  const pos = [], nrm = [], cid = [], wh = [], idx = [], seen = new Map(); for (let c = 0; c < nt * 3; c++) { const t = c / 3 | 0, v = m.idx[c]; if (!F[t]) continue; const s = m.wh[v] && !wheels ? N(v) : V.norm(sum.get(find(c))), k = id[v] + ',' + m.cid[v] + ',' + m.wh[v] + ',' + Math.round(s[0] * 50) + ',' + Math.round(s[1] * 50) + ',' + Math.round(s[2] * 50); let i = seen.get(k); if (i === undefined) { seen.set(k, i = cid.length); pos.push(...P(v)); nrm.push(...s); cid.push(m.cid[v]); wh.push(m.wh[v]) } idx.push(i) }
  return { ...m, pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), cid: Uint16Array.from(cid), wh: Uint8Array.from(wh), idx: Uint32Array.from(idx) } }
export function dirs(n) { const o = []; for (let i = 0; i < n; i++) { const y = 1 - (i + .5) * 2 / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; o.push([r * Math.cos(a), y, r * Math.sin(a)]) } return o }
/** orthographic depth/id buffers from many directions */
export function views(m, { n = 96, res = 640, minY = -.35, opaque = false } = {}) {
  const b = box([m]), R = V.len(b.size) / 2 * 1.02, D = dirs(n).filter(d => d[1] > minY), out = [], nv = m.pos.length / 3, sx = new Float32Array(nv), sy = new Float32Array(nv), sz = new Float32Array(nv), S = res / (2 * R)
  const glassTri = t => !opaque && m.cls[m.cid[m.idx[t]]].kind === 'glass'
  for (const d of D) {
    const u = V.norm(V.cross(Math.abs(d[1]) > .98 ? [1, 0, 0] : [0, 1, 0], d)), v = V.cross(d, u)
    for (let i = 0; i < nv; i++) { const x = m.pos[i * 3] - b.c[0], y = m.pos[i * 3 + 1] - b.c[1], z = m.pos[i * 3 + 2] - b.c[2]; sx[i] = (x * u[0] + y * u[1] + z * u[2] + R) * S; sy[i] = (x * v[0] + y * v[1] + z * v[2] + R) * S; sz[i] = x * d[0] + y * d[1] + z * d[2] }
    const dep = new Float32Array(res * res).fill(-1e9), id = new Int32Array(res * res).fill(-1), gd = new Float32Array(res * res).fill(-1e9), gi = new Int32Array(res * res).fill(-1)
    for (const pass of [0, 1]) for (let t = 0; t < m.idx.length; t += 3) { if (glassTri(t) !== !!pass) continue
      const a = m.idx[t], e = m.idx[t + 1], f = m.idx[t + 2], x0 = sx[a], y0 = sy[a], x1 = sx[e], y1 = sy[e], x2 = sx[f], y2 = sy[f], ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(ar) < 1e-9) continue
      const X0 = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - .5)), X1 = Math.min(res - 1, Math.floor(Math.max(x0, x1, x2) - .5)), Y0 = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - .5)), Y1 = Math.min(res - 1, Math.floor(Math.max(y0, y1, y2) - .5)), ia = 1 / ar
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const px = x + .5, py = y + .5, w1 = ((px - x0) * (y2 - y0) - (x2 - x0) * (py - y0)) * ia, w2 = ((x1 - x0) * (py - y0) - (px - x0) * (y1 - y0)) * ia; if (w1 < 0 || w2 < 0 || w1 + w2 > 1) continue
        const z = sz[a] + (sz[e] - sz[a]) * w1 + (sz[f] - sz[a]) * w2, i = y * res + x; if (pass === 0) { if (z > dep[i]) { dep[i] = z; id[i] = ar > 0 ? t : -t - 2 } } else if (z > dep[i] && z > gd[i]) { gd[i] = z; gi[i] = ar > 0 ? t : -t - 2 } } }
    out.push({ d, u, v, dep, id, gi, c: b.c, R, S, res })
  }
  return out
}
/** drop triangles nobody can see, turn inside-out ones around */
export function cull(m, vs, { min = 1, orient = null, hold = false } = {}) { // hold: classes marked `keep` stay whole
  const n = m.idx.length / 3, F = new Uint32Array(n), B = new Uint32Array(n)
  for (const v of vs) for (const buf of [v.id, v.gi]) for (const i of buf) { if (i === -1) continue; if (i >= 0) F[i / 3]++; else B[(-i - 2) / 3]++ }
  const G = F.slice(), H = B.slice(); if (orient) { const a = new Uint32Array(n), b = new Uint32Array(n); for (const v of orient) for (const i of v.id) { if (i === -1) continue; if (i >= 0) a[i / 3]++; else b[(-i - 2) / 3]++ } for (let t = 0; t < n; t++) if (a[t] + b[t] > 1) { G[t] = a[t]; H[t] = b[t] } }
  const idx = []; let flipped = 0, gone = 0; const flipV = new Map(), pos = [...m.pos], nrm = [...m.nrm], cid = [...m.cid], wh = [...m.wh]
  for (let t = 0; t < n; t++) { if (F[t] + B[t] < min && !(hold && m.cls[m.cid[m.idx[t * 3]]].keep)) { gone++; continue } let a = m.idx[t * 3], e = m.idx[t * 3 + 1], d = m.idx[t * 3 + 2]
    const P = i => [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]], fn = V.cross(V.sub(P(e), P(a)), V.sub(P(d), P(a)))
    if (H[t] > G[t] * 1.5 && !(hold && m.cls[m.cid[m.idx[t * 3]]].keep)) { [e, d] = [d, e]; fn[0] *= -1; fn[1] *= -1; fn[2] *= -1; flipped++ }
    const fix = i => { const nn = [m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]]; if (V.dot(nn, fn) >= 0) return i; let q = flipV.get(i); if (q === undefined) { flipV.set(i, q = cid.length); pos.push(...P(i)); nrm.push(-nn[0], -nn[1], -nn[2]); cid.push(m.cid[i]); wh.push(m.wh[i]) } return q }
    idx.push(fix(a), fix(e), fix(d)) }
  return { ...m, pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), cid: Uint16Array.from(cid), wh: Uint8Array.from(wh), idx: Uint32Array.from(idx), gone, flipped }
}
/** ambient occlusion per vertex from the same buffers */
export function occlusion(m, vs, { floor = .3, eps = .012 } = {}) {
  const n = m.pos.length / 3, ao = new Float32Array(n)
  for (let i = 0; i < n; i++) { const N = [m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]], p = [m.pos[i * 3] + N[0] * eps, m.pos[i * 3 + 1] + N[1] * eps, m.pos[i * 3 + 2] + N[2] * eps]; let s = 0, t = 0
    for (const v of vs) { const k = V.dot(N, v.d); if (k < .08) continue; const w = k * (v.d[1] > 0 ? 1 : .45); t += w; const q = V.sub(p, v.c), x = Math.floor((V.dot(q, v.u) + v.R) * v.S), y = Math.floor((V.dot(q, v.v) + v.R) * v.S); if (x < 0 || y < 0 || x >= v.res || y >= v.res || v.dep[y * v.res + x] <= V.dot(q, v.d) + eps * .8) s += w * (v.d[1] > 0 ? 1 : .6) }
    ao[i] = N[1] < -.5 && t < .3 ? .35 : floor + (1 - floor) * Math.min(1, (t ? s / t : .4) * 1.12) }
  return ao
}
const compact = m => { const map = new Int32Array(m.pos.length / 3).fill(-1), pos = [], nrm = [], cid = [], wh = [], idx = new Uint32Array(m.idx.length); m.idx.forEach((v, i) => { if (map[v] < 0) { map[v] = cid.length; pos.push(m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]); nrm.push(m.nrm[v * 3], m.nrm[v * 3 + 1], m.nrm[v * 3 + 2]); cid.push(m.cid[v]); wh.push(m.wh[v]) } idx[i] = map[v] }); return { ...m, pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), cid: Uint16Array.from(cid), wh: Uint8Array.from(wh), idx } }
/** keep: triangles of these predicate classes are simplified separately with more care */
export function simplify(m, target, { err = .05, nw = .35, cw = .6, prune = true, permissive = false, flags = [] } = {}) {
  m = compact(m); target = Math.floor(target); if (m.idx.length / 3 <= target) return m
  const n = m.pos.length / 3, at = new Float32Array(n * 6); for (let i = 0; i < n; i++) { at.set([m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]], i * 6); const k = m.cls[m.cid[i]].col; at.set([Math.sqrt(k[0]), Math.sqrt(k[1]), Math.sqrt(k[2])], i * 6 + 3) }
  const fl = [...(prune ? ['Prune'] : []), ...(permissive ? ['Permissive'] : []), ...flags]
  const [idx, e] = MeshoptSimplifier.simplifyWithAttributes(m.idx, m.pos, 3, at, 6, [nw, nw, nw, cw, cw, cw], null, target * 3, err, fl)
  const r = compact({ ...m, idx }); r.err = e; return r
}
/** pull vertices of separate shells that nearly touch onto one point, so that simplification cannot open cracks */
export function snap(m, tol) {
  const g = new Map(), pos = m.pos.slice(), key = (a, b, c) => a + ',' + b + ',' + c, n = pos.length / 3
  for (let i = 0; i < n; i++) { const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], q = p.map(v => Math.floor(v / tol)); let best = null, bd = tol * tol
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const e of g.get(key(q[0] + a, q[1] + b, q[2] + c)) || []) { const d = (e[0] - p[0]) ** 2 + (e[1] - p[1]) ** 2 + (e[2] - p[2]) ** 2; if (d < bd) { bd = d; best = e } }
    if (best) pos.set(best, i * 3); else { const k = key(...q); let l = g.get(k); if (!l) g.set(k, l = []); l.push(p) } }
  const idx = [], same = (a, b) => pos[a * 3] === pos[b * 3] && pos[a * 3 + 1] === pos[b * 3 + 1] && pos[a * 3 + 2] === pos[b * 3 + 2]
  for (let t = 0; t < m.idx.length; t += 3) { const [a, b, c] = [m.idx[t], m.idx[t + 1], m.idx[t + 2]]; if (!same(a, b) && !same(b, c) && !same(a, c)) idx.push(a, b, c) }
  return { ...m, pos, idx: Uint32Array.from(idx) } }
/** far level for closed cars: a lofted shell measured from the skin: top line, belt line, half widths */
export function carShell(m, lamp, { stations = 9, sill = .28 } = {}) {
  const N = 72, b = box([m]), z0 = b.min[2], dz = b.size[2] / N, top = Array.from({ length: N }, () => []), wLo = top.map(() => []), wHi = top.map(() => []), belt = top.map(() => []), winTop = top.map(() => 0)
  for (let t = 0; t < m.idx.length; t += 3) { const P = [0, 1, 2].map(k => { const i = m.idx[t + k]; return [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]] }), n = V.cross(V.sub(P[1], P[0]), V.sub(P[2], P[0])), A = V.len(n), k = Math.min(60, Math.ceil(A * 1500)), win = m.cls[m.cid[m.idx[t]]] === C.window, side = Math.abs(n[0]) / (A || 1) > .55
    for (let i = 0; i < k; i++) { let u = (i * .754877) % 1, v = (i * .569840) % 1; if (u + v > 1) { u = 1 - u; v = 1 - v } const p = V.add(P[0], V.add(V.mul(V.sub(P[1], P[0]), u), V.mul(V.sub(P[2], P[0]), v))), j = Math.min(N - 1, Math.max(0, Math.floor((p[2] - z0) / dz))), ax = Math.abs(p[0] - b.c[0])
      if (ax < b.size[0] * .2) top[j].push(p[1]); if (p[1] > sill && p[1] < b.size[1] * .52) wLo[j].push(ax); if (win && side) belt[j].push(p[1]); if (p[1] > b.size[1] * .8) wHi[j].push(ax) } }
  const pc = (a, q) => a.length ? a.sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * q))] : null, fill = a => a.map((v, i) => v ?? a.slice(i).find(x => x != null) ?? a.slice(0, i).reverse().find(x => x != null) ?? 0)
  const T = fill(top.map(a => pc(a, .97))), W0 = fill(wLo.map(a => pc(a, .93))), W = W0.map((v, i) => i < 3 || i > N - 4 ? v : Math.max(...W0.slice(Math.max(3, i - 9), Math.min(N - 3, i + 10)))), beltY = pc(belt.slice(N * .3 | 0, N * .7 | 0).flat().filter(y => y > b.size[1] * .42), .05) ?? b.size[1] * .6, roofW = (pc(wHi.flat(), .9) ?? b.size[0] * .35)
  // stations: Douglas-Peucker on the top line
  let pick = [0, N - 1]; while (pick.length < stations) { let best = 0, bi = -1; for (let q = 1; q < pick.length; q++) { const [i, j] = [pick[q - 1], pick[q]]; for (let k = i + 1; k < j; k++) { const e = Math.abs(T[k] - (T[i] + (T[j] - T[i]) * (k - i) / (j - i))) + Math.abs(W[k] - (W[i] + (W[j] - W[i]) * (k - i) / (j - i))) * .7; if (e > best) { best = e; bi = k } } } if (bi < 0) break; pick.push(bi); pick.sort((a, c) => a - c) }
  const zs = pick.map(i => z0 + (i + .5) * dz); zs[0] = b.min[2]; zs[zs.length - 1] = b.max[2]
  const rings = pick.map((i, k) => { const cab = T[i] > beltY + .12, y1 = cab ? beltY : Math.max(sill + .1, T[i] - .06), xt = cab ? W[i] + (roofW - W[i]) * Math.min(1, (T[i] - beltY) / (b.size[1] - beltY)) : W[i] * .9; return { z: zs[k], w: W[i], y1, t: T[i], xt, cab } })
  { const h = Math.max(...rings.map(g => g.w)); for (const g of [rings[0], rings.at(-1)]) { g.w = Math.max(g.w, h * .84); if (!g.cab) g.xt = g.w * .9 } }
  const o = [], add = (P, cl) => o.push(part(P, [0, 1, 2, 0, 2, 3], cl, 20)), paint = C.paint, win = C.window
  for (let k = 1; k < rings.length; k++) { const a = rings[k - 1], d = rings[k]
    for (const s of [-1, 1]) { const q = (r, x, y) => [s * x, y, r.z], F = (P, cl) => add(s > 0 ? P : P.reverse(), cl); F([q(a, a.w * .97, sill), q(a, a.w, a.y1), q(d, d.w, d.y1), q(d, d.w * .97, sill)], paint); if (a.cab || d.cab) F([q(a, a.w, a.y1), q(a, a.xt, a.t - .03), q(d, d.xt, d.t - .03), q(d, d.w, d.y1)], win); else F([q(a, a.w, a.y1), q(a, a.xt, a.t), q(d, d.xt, d.t), q(d, d.w, d.y1)], paint) }
    const slope = Math.abs(d.t - a.t) / (d.z - a.z), cl = (a.cab || d.cab) && slope > .28 ? win : paint; add([[-a.xt, a.t, a.z], [-d.xt, d.t, d.z], [d.xt, d.t, d.z], [a.xt, a.t, a.z]], cl) }
  const f = rings[0], r = rings.at(-1), cap = (g, s) => { const P = [[-g.w * .97, sill, g.z], [-g.w, g.y1, g.z], [-g.xt, g.t, g.z], [g.xt, g.t, g.z], [g.w, g.y1, g.z], [g.w * .97, sill, g.z]]; o.push(part(P, s < 0 ? [0, 1, 4, 0, 4, 5, 1, 2, 3, 1, 3, 4] : [0, 4, 1, 0, 5, 4, 1, 3, 2, 1, 4, 3], paint, 20)) }; cap(f, -1); cap(r, 1); o.fw = f.w * .97; o.rw = r.w * .97; o.hw = Math.max(...rings.map(g => g.w))
  add([[-f.w * .7, sill + .04, f.z - .012], [-f.w * .7, sill + .2, f.z - .012], [f.w * .7, sill + .2, f.z - .012], [f.w * .7, sill + .04, f.z - .012]], C.black)
  return o }
/** small quads for the lamps at the far level */
export const lampQuads = (l, zf, zb, wf = .7, wr = .7) => [...l.head.slice(0, 2).map(e => [e, C.head, -1, zf, wf]), ...l.tail.filter(e => Math.abs(e.x) > .12).slice(0, 2).map(e => [e, C.tail, 1, zb, wr])].map(([e, cl, s, z, wx]) => { const w = Math.min(e.w, .36) / 2, sx = Math.sign(e.x); e = { ...e, x: sx * Math.min(Math.abs(e.x), wx - w) }; const h = Math.max(.05, Math.min(e.h, .3) / 2), P = [[e.x - w, e.y - h, z + s * .015], [e.x - w, e.y + h, z + s * .015], [e.x + w, e.y + h, z + s * .015], [e.x + w, e.y - h, z + s * .015]]; return part(P, s < 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2], cl, 20) })
/** z of the outermost surface at (x, y), looking along z; s = -1 front, 1 rear */
export function hitZ(ps, x, y, s) { let best = null; for (const p of [].concat(ps)) for (let t = 0; t < p.idx.length; t += 3) { const [A, B, D] = [0, 1, 2].map(k => { const i = p.idx[t + k]; return [p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]] }), ar = (B[0] - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (B[1] - A[1]); if (Math.abs(ar) < 1e-10) continue
    const u = ((x - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (y - A[1])) / ar, v = ((B[0] - A[0]) * (y - A[1]) - (x - A[0]) * (B[1] - A[1])) / ar; if (u < 0 || v < 0 || u + v > 1) continue; const z = A[2] + (B[2] - A[2]) * u + (D[2] - A[2]) * v; if (best === null || z * s > best * s) best = z } return best }
/** lens or panel that follows the bodywork: an ellipse (or rounded box, n > 2) pressed on from the front (s = -1) or the rear (s = 1) */
export function patch(ps, x, y, rx, ry, cl, s, { n = 2, seg: S = 18, lift = .004, rows = 3, ref = [x, y], flat = false } = {}) { const z0 = hitZ(ps, ...ref, s), R = Array.from({ length: S }, (_, i) => { const a = -s * i / S * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), k = 1 / Math.pow(Math.abs(c) ** n + Math.abs(d) ** n, 1 / n); return Array.from({ length: rows + 1 }, (_, j) => { const f = 1 - j / rows, X = x + c * k * rx * f, Y = y + d * k * ry * f, z = hitZ(ps, X, Y, s); return [X, Y, (flat || z === null || Math.abs(z - z0) > .12 ? z0 : z) + s * lift] }) }); return sheet(R, cl, { closeU: true, deg: 60 }) }
/** the same on the side of the body (s = -1 left, 1 right): y and z are the centre, rz and ry the half sizes */
export const sidePatch = (ps, y, z, rz, ry, cl, s, { ref, ...o } = {}) => { const near = ps.map(p => cut(p, [s, 0, 0], .3)[0]).filter(p => p.idx.length), m = M.ry(-Math.PI / 2); return xform(patch(xf(near, m), -z, y, rz, ry, cl, s, { ...o, ...(ref ? { ref: [-ref[1], ref[0]] } : {}) }), M.ry(Math.PI / 2)) }
/** clear parts at the back are reversing lamps, red parts at the front are reflectors of the flashers: neither may glow as a main lamp */
export const fixLamps = ps => ps.flatMap(p => p.c === C.head ? classify(p, q => q[2] > .1 ? C.reverse : C.head) : p.c === C.tail ? classify(p, q => q[2] < -.3 ? C.ind : C.tail) : [p])
/** number plates laid on the bodywork: yf, yr heights; returns { parts, plate } */
export function platesOn(ps, yf, yr, { cl = C.plateW, w = .46, h = .105, wr = w, hr = h, xr = 0 } = {}) { const at = (x0, y, W, H, s) => { let z = null; for (const dx of [-.4, 0, .4]) for (const dy of [-.45, 0, .45]) { const q = hitZ(ps, x0 + dx * W, y + dy * H, s); if (q !== null && (z === null || q * s > z * s)) z = q } return { x: x0, y, z: +((z ?? 0) + s * .008).toFixed(3), w: W, h: H } }
  const front = at(0, yf, w, h, -1), rear = at(xr, yr, wr, hr, 1); return { plate: { front, rear, colour: cl === C.plateY ? 'yellow' : 'white' }, parts: [front, rear].flatMap(e => [rbox([e.x, e.y, e.z], [e.w, e.h, .014], cl, 0), ...(cl === C.plateY ? [rbox([e.x, e.y, e.z - Math.sign(e.z) * .003], [e.w + .022, e.h + .022, .014], C.black, 0)] : [])]) } }
/** lamp positions from the lamp geometry: one per side, on the lens: centre of the face that looks out, z where the lens is at that point */
export function lamps(m) {
  const o = { head: [], tail: [], ind: [] }, G = {}, mid = new Set(), pct = (l, f) => { l.sort((a, b) => a[0] - b[0]); let s = 0; const T = l.reduce((a, e) => a + e[1], 0) * f; for (const e of l) if ((s += e[1]) >= T) return e[0]; return l.at(-1)[0] }
  // one lamp in the middle only if its surface really crosses the middle; two lamps close together stay a pair
  for (let t = 0; t < m.idx.length; t++) { const v = m.idx[t]; if (Math.abs(m.pos[v * 3]) < .02) mid.add(m.cls[m.cid[v]].kind) }
  for (let t = 0; t < m.idx.length; t += 3) { const k = m.cls[m.cid[m.idx[t]]].kind; if (!/light|indicator/.test(k)) continue; const P = [0, 1, 2].map(j => { const v = m.idx[t + j] * 3; return [m.pos[v], m.pos[v + 1], m.pos[v + 2]] }), n = V.cross(V.sub(P[1], P[0]), V.sub(P[2], P[0])), c = V.mul(V.add(P[0], V.add(P[1], P[2])), 1 / 3); if (k === 'headlight' && c[2] > 0 || k === 'taillight' && c[2] < 0) continue
    const f = c[2] < 0, A = Math.abs(n[2]) + V.len(n) * .05; (G[k + (k !== 'indicator' && mid.has(k) && Math.abs(c[0]) < .12 ? 'm' : c[0] < 0 ? 'l' : 'r') + (f ? 'f' : 'b')] ||= []).push([c, A, P]) }
  for (const [k, l] of Object.entries(G)) { if (l.reduce((a, q) => a + q[1], 0) < .0012) continue; const T = l.reduce((a, q) => a + q[1], 0), s = k.endsWith('f') ? -1 : 1, ax = q => l.map(([c, A]) => [c[q], A]), lo = [pct(ax(0), .05), pct(ax(1), .05)], hi = [pct(ax(0), .95), pct(ax(1), .95)], x = l.reduce((a, q) => a + q[0][0] * q[1], 0) / T, y = l.reduce((a, q) => a + q[0][1] * q[1], 0) / T
    const near = l.reduce((a, q) => (q[0][0] - x) ** 2 + (q[0][1] - y) ** 2 < (a[0][0] - x) ** 2 + (a[0][1] - y) ** 2 ? q : a)[0], z = hitZ({ pos: Float32Array.from(l.flatMap(q => q[2].flat())), idx: Uint32Array.from({ length: l.length * 3 }, (_, i) => i) }, x, y, s), e = z === null ? { x: near[0], y: near[1], z: near[2] } : { x, y, z }; e.w = Math.max(.03, hi[0] - lo[0]); e.h = Math.max(.03, hi[1] - lo[1]); for (const q in e) e[q] = +e[q].toFixed(3); (k.startsWith('head') ? o.head : k.startsWith('tail') ? o.tail : o.ind).push(e) }
  return o }
/** flat list back to parts for further edits */
export const unmerge = m => m.cls.flatMap((cl, id) => { const by = new Map(); for (let t = 0; t < m.idx.length; t += 3) if (m.cid[m.idx[t]] === id) { const w = m.wh[m.idx[t]]; let l = by.get(w); if (!l) by.set(w, l = []); l.push(m.idx[t], m.idx[t + 1], m.idx[t + 2]) } return [...by].map(([w, l]) => ({ pos: m.pos, nrm: m.nrm, idx: Uint32Array.from(l), c: cl, w, name: 'm' })) })

// ---------------------------------------------------------------- writing
let PAL; async function palette() { if (PAL) return PAL; const d = Buffer.alloc(16 * 4 * 3); for (let y = 0; y < 4; y++) for (let x = 0; x < 16; x++) { d[(y * 16 + x) * 3] = 255; d[(y * 16 + x) * 3 + 1] = Math.round(x / 15 * 255); d[(y * 16 + x) * 3 + 2] = Math.round(y / 3 * 255) } return PAL = await sharp(d, { raw: { width: 16, height: 4, channels: 3 } }).png({ compressionLevel: 9 }).toBuffer() }
/** nodes: [{ name, mesh: merged mesh with ao, t?: [x,y,z], children? }] */
/** Soft shadows beside shut lines and in handle recesses: a factor on the colour of single points of a `soft` class, kept by position. */
const SHADE = new Map(), spot = (a, i) => a[i] + ',' + a[i + 1] + ',' + a[i + 2]
export const shade = (p, f) => { for (let i = 0; i < p.pos.length / 3; i++) SHADE.set(spot(p.pos, i * 3), f(i)); return p }
export const shades = m => { m.sh = Float32Array.from({ length: m.pos.length / 3 }, (_, i) => m.cls[m.cid[i]].soft ? SHADE.get(spot(m.pos, i * 3)) ?? 1 : 1); return m }
export async function write(file, nodes, { paint = '#ffffff', meta = {} } = {}) {
  const fine = /\/near\//.test(file), norms = [] // finest level: normals in 12 bits, otherwise a calm bonnet shows ripples
  const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene('vehicle'); doc.createExtension(KHRMeshQuantization).setRequired(true); doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER })
  const pal = doc.createTexture('pbr').setImage(await palette()).setMimeType('image/png'), mats = {}
  const mat = k => mats[k] ||= (() => { const m = doc.createMaterial(k).setDoubleSided(true); if (k === 'glass') return m.setAlphaMode('BLEND').setBaseColorFactor([1, 1, 1, .62]).setRoughnessFactor(.05).setMetallicFactor(0)
    if (k === 'headlight') return m.setRoughnessFactor(.12).setMetallicFactor(0); if (k === 'taillight' || k === 'indicator') return m.setRoughnessFactor(.22).setMetallicFactor(0)
    if (k === 'paint') return m.setBaseColorFactor([...hex(paint), 1]).setRoughnessFactor(.3).setMetallicFactor(0)
    m.setRoughnessFactor(1).setMetallicFactor(1).setMetallicRoughnessTexture(pal); m.getMetallicRoughnessTextureInfo().setMagFilter(9728).setMinFilter(9728).setWrapS(33071).setWrapT(33071); return m })()
  const acc = (type, arr, norm = false) => doc.createAccessor().setType(type).setArray(arr).setNormalized(norm).setBuffer(buf)
  const build = (n, parent) => { const node = doc.createNode(n.name); parent.addChild(node); if (n.t) node.setTranslation(n.t); if (n.r) node.setRotation(n.r); if (n.extras) node.setExtras(n.extras)
    const m = n.mesh; if (m) { const b = box([m]), sc = Math.max(...b.size) / 2 * 1.0001, me = doc.createMesh(n.name), q = n.mesh.ao
      const holder = doc.createNode(n.name + '_mesh').setMesh(me).setTranslation(b.c).setScale([sc, sc, sc]); node.addChild(holder)
      for (const [kind, kid] of Object.entries(KIND)) { const map = new Map(), idx = []; for (let t = 0; t < m.idx.length; t += 3) if (m.cls[m.cid[m.idx[t]]].kind === kind) for (let k = 0; k < 3; k++) { const v = m.idx[t + k]; let i = map.get(v); if (i === undefined) map.set(v, i = map.size); idx.push(i) }
        if (!idx.length) continue; const N = map.size; let I = Uint32Array.from(idx); const [remap, uniq] = MeshoptEncoder.reorderMesh(I, true, true)
        const P = new Int16Array(N * 4), NN = new Int8Array(N * 4), FN = fine ? new Float32Array(N * 4) : null, CC = new Uint8Array(N * 4), UV = new Uint8Array(N * 4), PT = new Uint8Array(N * 4)
        for (const [v, i0] of map) { const i = remap[i0], cl = m.cls[m.cid[v]], a = q ? q[v] : 1; for (let k = 0; k < 3; k++) { P[i * 4 + k] = Math.round((m.pos[v * 3 + k] - b.c[k]) / sc * 32767); NN[i * 4 + k] = Math.round(m.nrm[v * 3 + k] * 127); if (FN) FN[i * 4 + k] = m.nrm[v * 3 + k]; CC[i * 4 + k] = Math.round(Math.min(1, cl.col[k] * a * (m.sh ? m.sh[v] : 1)) * 255) } CC[i * 4 + 3] = 255
          UV[i * 4] = Math.round((palR(cl.r) + .5) / 16 * 255); UV[i * 4 + 1] = Math.round((palM(cl.m) + .5) / 4 * 255); PT[i * 4] = m.wh[v]; PT[i * 4 + 1] = kid; PT[i * 4 + 2] = UV[i * 4]; PT[i * 4 + 3] = Math.round(a * 255) }
        const tight = (A, k) => { const o = new A.constructor(N * k); for (let i = 0; i < N; i++) for (let j = 0; j < k; j++) o[i * k + j] = A[i * 4 + j]; return o }
        const pr = doc.createPrimitive().setMaterial(mat(kind)).setIndices(acc('SCALAR', N < 65536 ? Uint16Array.from(I) : I)).setAttribute('POSITION', acc('VEC3', tight(P, 3), true)).setAttribute('NORMAL', acc('VEC3', tight(NN, 3), true)).setAttribute('COLOR_0', acc('VEC4', CC, true)).setAttribute('_PART', acc('VEC4', PT, true))
        if (kind === 'trim') pr.setAttribute('TEXCOORD_0', acc('VEC2', tight(UV, 2), true)); else pr.setAttribute('TEXCOORD_0', acc('VEC2', tight(UV, 2), true))
        me.addPrimitive(pr); if (FN) norms.push(FN) } }
    for (const ch of n.children || []) build(ch, node) }
  for (const n of nodes) build(n, { addChild: x => scene.addChild(x) })
  doc.getRoot().getAsset().generator = 'hyd-3d tools/assets-vehicles'; doc.getRoot().setExtras(meta); await io.write(file, doc); if (fine) fineNormals(file, norms); return readFileSync(file).length
}

/** The library packs normals into 8 bits whatever they were. This packs them again, into 12: `norms` = xyz0 of each primitive, in the order of the file. */
function fineNormals(file, norms, bits = 12) {
  const f = readFileSync(file), jl = f.readUInt32LE(12), g = JSON.parse(f.subarray(20, 20 + jl)), bin = f.subarray(28 + jl), X = 'EXT_meshopt_compression'
  const acc = g.meshes.flatMap(m => m.primitives.map(p => p.attributes.NORMAL)); if (acc.length !== norms.length || new Set(acc).size !== acc.length) throw new Error('fineNormals: primitives do not match')
  const fresh = new Map(); for (const [k, i] of acc.entries()) { const a = g.accessors[i], v = g.bufferViews[a.bufferView], e = v.extensions[X]; if (e.filter !== 'OCTAHEDRAL' || e.byteStride !== 4 || a.count * 4 !== norms[k].length) throw new Error('fineNormals: unexpected layout')
    if (!fresh.has(a.bufferView)) fresh.set(a.bufferView, new Float32Array(e.count * 4)); fresh.get(a.bufferView).set(norms[k], a.byteOffset ?? 0); a.byteOffset = (a.byteOffset ?? 0) * 2; a.componentType = 5122; delete a.min; delete a.max }
  const out = []; let at = 0, plain = 0; const pad = n => Math.ceil(n / 4) * 4
  for (const [i, v] of g.bufferViews.entries()) { const e = v.extensions?.[X], src = e ?? v; let b = bin.subarray(src.byteOffset ?? 0, (src.byteOffset ?? 0) + src.byteLength)
    if (fresh.has(i)) { b = Buffer.from(MeshoptEncoder.encodeGltfBuffer(MeshoptEncoder.encodeFilterOct(fresh.get(i), e.count, 8, bits), e.count, 8, 'ATTRIBUTES')); e.byteStride = v.byteStride = 8; v.byteLength = e.count * 8 }
    src.byteOffset = at; src.byteLength = b.length; out.push(b, Buffer.alloc(pad(b.length) - b.length)); at += pad(b.length); if (e) { v.byteOffset = plain; plain += pad(v.byteLength) } }
  for (const b of g.buffers) b.byteLength = b.extensions?.[X]?.fallback ? plain : at
  let js = Buffer.from(JSON.stringify(g)); js = Buffer.concat([js, Buffer.alloc(pad(js.length) - js.length, 32)]); const h = Buffer.alloc(20), h2 = Buffer.alloc(8); h.writeUInt32LE(0x46546c67, 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + js.length + at, 8); h.writeUInt32LE(js.length, 12); h.writeUInt32LE(0x4e4f534a, 16); h2.writeUInt32LE(at, 0); h2.writeUInt32LE(0x004e4942, 4)
  writeFileSync(file, Buffer.concat([h, js, h2, ...out]))
}
