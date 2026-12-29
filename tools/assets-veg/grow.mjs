// Grows plants into the parts list of src/veg/expand.ts. Trees use space colonisation: branches race towards light points
// inside the species' crown shape, radii follow the pipe model, leaf cards go on the thin wood.
import { Rng, clamp, mix, smooth, V } from './lib.mjs'
import { LAYER, BARK0 } from './sheets.mjs'
import { perp, spin, tubeQuads, unfold, BARKED } from '../../src/veg/expand.ts'
BARKED.from = BARK0
const { add, sub, mul, mad, dot, cross, norm, rot, len } = V, UP = [0, 1, 0]
const blank = (name, H, q, wood, seg = 2) => ({ name, H, q, wood, seg, centres: [], tubes: [], cards: [], clumps: [], fronds: [] })
export const mkTube = (P, R, layer, sides, o = {}) => { const g = new Float32Array(P.length * 6); P.forEach((p, i) => g.set([p[0], p[1], p[2], R[i], o.bw ? o.bw(i / (P.length - 1)) : 0, 1], i * 6)); return { layer, sides, ph: o.ph ?? 0, um: o.um ?? 1, vm: o.vm ?? 1, lobe: o.lobe ?? 0, seed: o.seed ?? 0, g } }
/** Card record from a direction and the side it should face. */
export const mkCard = (p, d, want, layer, k, g, o = {}) => { d = norm(d); let s = cross(d, want); s = len(s) < 0.05 ? perp(d) : norm(s); if (o.roll) s = rot(s, d, g.n() * o.roll); const b = perp(d), a = Math.atan2(dot(cross(b, s), d), dot(b, s)); return { p, d, a, layer, k, bend: o.bend ?? 0, fall: o.fall ?? 0, flip: o.flip ?? g.chance(0.5), ph: o.ph ?? g.next(), bw: o.bw ?? 0.5, tn: clamp(o.tn ?? 0.5 + g.n() * 0.32), c: o.c ?? 0, round: o.round ?? 0.7, ao: [1, 1, 1] } }
/** Records floats of level 0 and which part each vertex came from, so baked light can be handed back to the parts. */
class Trace { constructor() { this.v = []; this.who = []; this.n = 0 } tag(op, slot) { this.op = op; this.slot = slot } vert(...a) { this.v.push(...a); this.who.push(this.op, this.slot); this.n++ } }
/** Sky light through the leaves, from a voxel grid of leaf area. Writes `ao` of all parts. */
export function occlude(p, fits, cover, floor = 0.14, gain = 1) {
  const T = new Trace(); unfold(T, p, 0, fits); const v = T.v, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < v.length; i += 14) for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], v[i + k]); b[k + 3] = Math.max(b[k + 3], v[i + k]) }
  const C = Math.max(0.09, (b[4] - b[1]) / 26), nx = Math.ceil((b[3] - b[0]) / C) + 1, ny = Math.ceil((b[4] - b[1]) / C) + 1, nz = Math.ceil((b[5] - b[2]) / C) + 1, D = new Float32Array(nx * ny * nz)
  for (let q = 0; q < v.length; q += 56) { const L = v[q + 8], P = k => [v[q + k * 14], v[q + k * 14 + 1], v[q + k * 14 + 2]], a = P(0), e = sub(P(1), a), f = sub(P(3), a), A = len(cross(e, f)) * (L >= BARK0 ? 0.5 : cover[L]), g = 3; for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) { const w = add(a, add(mul(e, (i + 0.5) / g), mul(f, (j + 0.5) / g))); D[(((w[1] - b[1]) / C) | 0) * nx * nz + (((w[2] - b[2]) / C) | 0) * nx + (((w[0] - b[0]) / C) | 0)] += A / (g * g) / (C * C * C) } }
  const dirs = []; for (let i = 0; i < 22; i++) { const y = 1 - (i + 0.5) / 22 * 1.35, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y)); dirs.push([Math.cos(a) * r, y, Math.sin(a) * r, y > 0 ? 0.55 + 0.45 * y : 0.18]) }
  const light = (x0, y0, z0, n0, n1, n2, leaf) => { let s = 0, w = 0; for (const d of dirs) { const W = d[3] * (0.35 + 0.65 * clamp((n0 * d[0] + n1 * d[1] + n2 * d[2]) * 0.6 + 0.4)); w += W; let t = 0; for (let k = 1.2; k < 30; k++) { const x = ((x0 + d[0] * C * k - b[0]) / C) | 0, y = ((y0 + d[1] * C * k - b[1]) / C) | 0, z = ((z0 + d[2] * C * k - b[2]) / C) | 0; if (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz) break; t += D[y * nx * nz + z * nx + x] * C; if (t > 6) break } s += W * Math.exp(-t * 0.5 * gain) } return clamp(floor + (1 - floor) * (s / w) * (leaf ? 1.22 : 1.1)) }
  const acc = new Map(); for (let i = 0; i < T.n; i++) { const o = i * 14, op = T.who[i * 2], sl = T.who[i * 2 + 1]; let m = acc.get(op); if (!m) acc.set(op, m = {}); const q = m[sl] ??= [0, 0]; q[0] += light(v[o], v[o + 1], v[o + 2], v[o + 3], v[o + 4], v[o + 5], v[o + 8] < BARK0); q[1]++ }
  for (const [op, m] of acc) { if (op.g) { for (const s in m) op.g[s * 6 + 5] = m[s][0] / m[s][1] } else { const at = s => m[s] ? m[s][0] / m[s][1] : null, a = at(0) ?? 0.7, c = at(2) ?? a; op.ao = [a, at(1) ?? (a + c) / 2, c] } }
  for (const c of p.clumps) { const z = norm(sub(c.p, p.centres[c.c])); for (let k = 0; k < 3; k++) { const q = mad(c.p, c.d, c.k * k); c.ao[k] = light(q[0], q[1], q[2], z[0], z[1], z[2], true) } } let last = 0.7; for (const c of p.cards) if (!acc.has(c)) c.ao = [last, last, last]; else last = c.ao[1]
}
function skeleton(sp, g) {
  const N = [], put = (p, par) => { N.push({ p, par, kids: 0, r: 0 }); if (par >= 0) N[par].kids++; return N.length - 1 }, st = sp.step ?? 0.3, ti = sp.tilt ?? 0, blobs = sp.blobs(g).map(b => [b[0] + ti * b[1] * 0.75, ...b.slice(1)]), stems = sp.stems ?? 1
  for (let s = 0; s < stems; s++) { const a = g.r(0, 6.283), sp0 = stems > 1 ? sp.spread ?? 0.5 : 0; let k = put([Math.cos(a) * sp0 * 0.25, -0.2, Math.sin(a) * sp0 * 0.25], -1), d = norm([ti + g.n() * sp.lean + Math.cos(a) * sp0, 1, g.n() * sp.lean + Math.sin(a) * sp0]); const h = sp.fork * g.r(0.88, 1.12); for (let y = -0.2; y < h; y += st) { d = norm([d[0] + g.n() * sp.crook, d[1] + 0.05, d[2] + g.n() * sp.crook]); k = put(mad(N[k].p, d, st), k) }
    // the fork: a few main limbs leave the trunk at an angle and then curve up
    const nl = sp.limbs ?? 0, b0 = g.r(0, 6.283); for (let q = 0; q < nl; q++) { const b = b0 + q * 2.39996 + g.n() * 0.3, z = (sp.splay ?? 0.8) * g.r(0.75, 1.25); let i = Math.max(1, k - (q === 0 ? 0 : g.int(Math.min(4, sp.fork / st * 0.4 | 0) + 1))), v = norm([Math.cos(b) * z, 1, Math.sin(b) * z]); for (let m = 0; m < (sp.limbLen ?? 1.6) / st; m++) { i = put(mad(N[i].p, v, st), i); v = norm([v[0] + g.n() * 0.14, v[1] + 0.05, v[2] + g.n() * 0.14]) } } }
  const A = [], vol = blobs.map(b => b[3] * b[4] * b[5]), tv = vol.reduce((a, b) => a + b); blobs.forEach((b, i) => { const n = Math.round(sp.points * vol[i] / tv); for (let q = 0; q < n; q++) { let x, y, z, r; do { x = g.r(-1, 1); y = g.r(-1, 1); z = g.r(-1, 1); r = x * x + y * y + z * z } while (r > 1 || r < (sp.hollow ?? 0.1) * g.next()); const p = [b[0] + x * b[3], b[1] + y * b[4], b[2] + z * b[5]]; if (p[1] > (sp.floor ?? 1.8)) A.push({ p, near: -1, d: 1e9 }) } })
  const di = sp.reach ?? 3.2, dk = sp.kill ?? 0.55, look = (a, from) => { for (let i = from; i < N.length; i++) { const q = N[i].p, d = Math.hypot(a.p[0] - q[0], a.p[1] - q[1], a.p[2] - q[2]); if (d < a.d) { a.d = d; a.near = i } } }; for (const a of A) look(a, 0)
  for (let it = 0; it < 130 && A.length; it++) {
    const pull = new Map(); for (const a of A) { if (a.d > di * (it < 12 ? 4 : 1)) continue; let q = pull.get(a.near); if (!q) pull.set(a.near, q = [0, 0, 0, 0]); const d = norm(sub(a.p, N[a.near].p)); q[0] += d[0]; q[1] += d[1]; q[2] += d[2]; q[3]++ }
    if (!pull.size) break; const from = N.length, sf = sp.stiff ?? 0.45
    for (const [i, q] of pull) { const n = N[i]; if (n.kids > 3) continue; const back = n.par >= 0 ? norm(sub(n.p, N[n.par].p)) : UP; put(mad(n.p, norm([q[0] / q[3] + back[0] * sf + g.n() * 0.12, q[1] / q[3] + back[1] * sf + (sp.tropism ?? 0.06) + g.n() * 0.1, q[2] / q[3] + back[2] * sf + g.n() * 0.12]), st), i) }
    if (N.length === from) break; for (let i = A.length - 1; i >= 0; i--) { look(A[i], from); if (A[i].d < dk) { A[i] = A.at(-1); A.pop() } } if (N.length > 7000) break
  }
  const K = N.map(() => []); N.forEach((n, i) => n.par >= 0 && K[n.par].push(i))
  for (let q = 0; q < 3; q++) for (let i = N.length - 1; i > 0; i--) { const n = N[i]; if (n.par < 0 || N[n.par].par < 0 || !K[i].length) continue; let s = [0, 0, 0]; for (const k of K[i]) s = add(s, N[k].p); n.p = V.mix(n.p, mul(add(mul(s, 1 / K[i].length), N[n.par].p), 0.5), 0.45) }
  let tips = 0; for (const n of N) if (!n.kids) tips++; const r0 = sp.twig ?? 0.009, e = Math.log(Math.max(2, tips / stems)) / Math.log(sp.trunk / r0); for (const n of N) { n.a = n.kids ? 0 : r0 ** e; n.up = 0 }
  for (let i = N.length - 1; i >= 0; i--) { const n = N[i]; n.r = n.a ** (1 / e); if (n.par >= 0) { N[n.par].a += n.a; N[n.par].up = Math.max(N[n.par].up, n.up + st) } }
  return { N, K, blobs }
}
function chains(N, K) {
  const out = [], start = []; N.forEach((n, i) => n.par < 0 && start.push([i, -1])); let limb = 0
  while (start.length) { const [s, par] = start.pop(), c = par >= 0 ? [par, s] : [s]; let i = s; N[s].limb ??= par >= 0 ? N[par].limb : ++limb; while (K[i].length) { const k = K[i].sort((a, b) => N[b].r - N[a].r); for (let q = 1; q < k.length; q++) { N[k[q]].limb = N[k[q]].r > 0.02 ? ++limb : N[i].limb; start.push([k[q], i]) } N[k[0]].limb = N[i].limb; i = k[0]; c.push(i) } out.push(c) }
  return out
}
function thin(P, tol) { const keep = new Uint8Array(P.length); keep[0] = keep[P.length - 1] = 1; const f = (a, b) => { let m = 0, k = -1; const d = norm(sub(P[b], P[a])); for (let i = a + 1; i < b; i++) { const q = sub(P[i], P[a]), e = len(sub(q, mul(d, dot(q, d)))); if (e > m) { m = e; k = i } } if (m > tol) { keep[k] = 1; f(a, k); f(k, b) } }; f(0, P.length - 1); return [...keep].flatMap((k, i) => k ? [i] : []) }
/** clumpR(half-width of the far foliage picture in metres) is set later by the baker. */
export function tree(name, sp, seed) {
  const g = new Rng(seed), { N, K, blobs } = skeleton(sp, g), ch = chains(N, K), H = Math.max(...N.map(n => n.p[1])), low = Math.min(...blobs.map(b => b[1] - b[4])), mid = [0, 0, 0]; blobs.forEach(b => { for (let k = 0; k < 3; k++) mid[k] += b[k] / blobs.length }); mid[1] = mix(low, mid[1], 0.45)
  const Q = sp.q ?? [4096, 768, 128], p = blank(name, H, Q, [sp.woodMin ?? 0.012, sp.wood1 ?? 0.034, sp.wood2 ?? sp.trunk * 0.42]), phase = {}, tone = {}, layer = LAYER[sp.bark], PH = i => phase[N[i].limb] ??= g.next(), bw = i => clamp(Math.hypot(N[i].p[0], (N[i].p[1] - sp.fork) * 0.7, N[i].p[2]) / (sp.wide / 2)) * smooth(0.12, 0.01, N[i].r)
  p.centres = blobs.map(b => V.mix(mid, [b[0], b[1] - b[4] * 0.35, b[2]], 0.55))
  const list = ch.map(c => ({ c, r: N[c[1] ?? c[0]].r })).filter(q => q.r >= p.wood[0] && q.c.length > 1).sort((a, b) => b.r - a.r); let used = 0; const lim = Q[0] * (sp.woodShare ?? 0.36)
  for (const { c, r } of list) {
    let e = c.length; while (e > 2 && N[c[e - 1]].r < p.wood[0] * 0.7) e--; const cc = c.slice(0, e), P = cc.map(i => N[i].p), trunk = N[c[0]].par < 0, R = cc.map((i, k) => k || trunk ? N[i].r : Math.min(N[i].r, N[cc[1]].r * 1.15)), id = thin(P, 0.02 * Math.max(0.4, r / 0.05)); let p2 = id.map(i => P[i]), r2 = id.map(i => R[i]), at = id.map(i => i / (cc.length - 1))
    if (trunk && r > 0.05) { const st = sp.step ?? 0.3, ins = [0.02, 0.1, 0.24, 0.5].filter(y => y < sp.fork * 0.7), on = y => { const f = (y + 0.2) / st, i = Math.min(P.length - 2, f | 0); return V.mix(P[i], P[i + 1], clamp(f - i)) }, rest = p2.map((q, i) => i).filter(i => i && p2[i][1] > 0.95); p2 = [p2[0], ...ins.map(on), ...rest.map(i => p2[i])]; r2 = [r2[0], ...ins.map(() => r2[0]), ...rest.map(i => r2[i])]; at = [0, ...ins.map(() => 0), ...rest.map(i => at[i])]; r2 = r2.map((q, i) => { const y = Math.max(0, p2[i][1]), f = sp.flare ?? 0.45; return q * (1 + f * 0.95 * Math.exp(-y / 0.11) + f * 0.5 * Math.exp(-y / 0.45)) })
      // earth heaped round the foot, as in every tree pit of the city: the trunk grows out of something
      const b = on(0), R = r2[1] * 1.12 + 0.1; /* small: trees stand 0.4 m from kerbs, and a wide ring came out of the wall of the median */ p.tubes.push(mkTube([[b[0], -0.09, b[2]], [b[0], 0.01, b[2]], [b[0], 0.034, b[2]], [b[0], 0.042, b[2]]], [R * 1.12, R * 0.86, r2[1] * 1.12, r2[1] * 0.7], LAYER.b_soil, 11, { um: 2, vm: 0.4, lobe: 1, seed: seed % 200 })); used += 33 }
    const t = mkTube(p2, r2, layer, trunk && r > 0.06 ? (r > 0.14 ? 15 : 11) : r > 0.14 ? 12 : r > 0.07 ? 8 : r > 0.03 ? 5 : 3, { ph: PH(c[1] ?? c[0]), um: r > 0.1 ? 2 : 1, vm: 1.1, lobe: trunk && r > 0.09 ? 1 : 0, seed: seed % 200 }); for (let i = 0; i < p2.length; i++) t.g[i * 6 + 4] = bw(cc[Math.round(at[i] * (cc.length - 1))]); const q = tubeQuads(t, 0); if (used + q > lim) continue; used += q; p.tubes.push(t)
  }
  if (sp.extra) sp.extra(p, N, g, layer)
  const spots = [], LF = sp.leafy ?? 1.1; N.forEach((n, i) => { if (n.par >= 0 && n.up < LF && n.p[1] > (sp.floor ?? 1.8) * 0.8) spots.push({ i, w: n.kids ? g.next() * (1.3 - n.up / LF) : 2 + g.next() }) }); spots.sort((a, b) => b.w - a.w)
  const n0 = Math.min(Math.floor((Q[0] - p.tubes.reduce((s, t) => s + tubeQuads(t, 0), 0)) / 2), sp.cards ?? 1e9), L0 = []; while (L0.length < n0) L0.push(...spots.slice(0, n0 - L0.length))
  for (const { i } of L0) {
    const n = N[i], back = norm(sub(n.p, N[n.par].p)); let bi = 0, bd = 1e9; blobs.forEach((b, k) => { const d = Math.hypot((n.p[0] - b[0]) / b[3], (n.p[1] - b[1]) / b[4], (n.p[2] - b[2]) / b[5]); if (d < bd) { bd = d; bi = k } }); const out = norm(sub(n.p, p.centres[bi])), j = sp.wild ?? 0.5
    let d = [back[0] * 0.7 + out[0] * 0.55 + g.n() * j, back[1] * 0.7 + out[1] * 0.45 + g.n() * j * 0.8 + (sp.lift ?? 0) - (sp.droop ?? 0), back[2] * 0.7 + out[2] * 0.55 + g.n() * j]; const f = sp.flower && n.p[1] > sp.flower[1] * H && out[1] > 0.1 && g.chance(sp.flower[2]); if (f) d = add(mul(norm(d), 0.4), UP)
    let want = [out[0] + g.n() * 0.75, out[1] + 0.35 + g.n() * 0.6, out[2] + g.n() * 0.75]; if (sp.level) { d = [d[0], d[1] * (1 - sp.level) + g.n() * 0.06, d[2]]; want = [g.n() * 0.35, 1, g.n() * 0.35] } // flat tiers: sprays lie level
    const L = f ? LAYER[sp.flower[0]] : LAYER[g.next() < (sp.mix ?? 0.5) ? sp.leaf[0] : sp.leaf[g.int(sp.leaf.length)]], t = tone[n.limb] ??= g.n() * 0.12
    p.cards.push(mkCard(mad(n.p, back, -0.04), d, want, L, (sp.size ?? 1) * g.r(0.8, 1.22), g, { roll: sp.roll ?? 0.9, bend: g.r(0.1, 0.7), fall: (sp.hang ?? 0.3) * g.r(0.4, 1.4), ph: PH(i), bw: 0.35 + bw(i) * 0.65, tn: 0.5 + t + g.n() * 0.27, c: bi, round: sp.round ?? 0.72 }))
  }
  p.spots = L0.map(s => N[s.i].p); p.mid = mid; return p
}
/** Far foliage: k-means over the leafy places, one picture of crown on each. R: half-width of the picture's real size. */
export function clumps(p, seed, layer, R, o = {}) {
  const g = new Rng(seed), S = p.spots, wood = p.tubes.filter(t => t.g[3] >= p.wood[2]).reduce((s, t) => s + tubeQuads(t, 2), 0), n = p.q[2] - Math.min(wood, p.q[2] * 0.3), C = []; for (let i = 0; i < n; i++) { let b = S[0], bd = -1; for (let q = 0; q < 14; q++) { const s = S[g.int(S.length)]; let d = 1e9; for (const c of C) d = Math.min(d, len(sub(s, c))); if (d > bd) { bd = d; b = s } } C.push([...b]) }
  for (let it = 0; it < 6; it++) { const s = C.map(() => [0, 0, 0, 0, 0]); for (const q of S) { let b = 0, bd = 1e9; C.forEach((c, i) => { const d = (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 + (q[2] - c[2]) ** 2; if (d < bd) { bd = d; b = i } }); const a = s[b]; a[0] += q[0]; a[1] += q[1]; a[2] += q[2]; a[3]++; a[4] = Math.max(a[4], bd) } s.forEach((q, i) => { if (q[3]) C[i] = [q[0] / q[3], q[1] / q[3], q[2] / q[3], Math.sqrt(q[4])] }) }
  p.centres.push(p.mid); const c0 = p.centres.length - 1
  for (const c of C) { const out = norm(sub(c, p.mid)), r = clamp((c[3] || 1) * (o.grow ?? 0.85) + 0.25, R * 0.35, R * 1.2), z = g.chance(o.level ?? 0) ? norm([g.n() * 0.25, 1, g.n() * 0.25]) : norm([out[0] * 0.7 + g.n() * 0.8, out[1] * 0.4 + g.n() * 0.45, out[2] * 0.7 + g.n() * 0.8]), d = rot(norm(cross(z, perp(z))), z, g.n() * 3); p.clumps.push(mkCard(mad(c, d, -r), d, z, layer, r, g, { ph: g.next(), bw: 0.8, tn: 0.5 + g.n() * 0.22, c: c0, round: 0.8 })) }
  delete p.spots; delete p.mid
}
// ---- palms ----
export function palm(name, sp, seed) {
  const g = new Rng(seed), H = sp.h * g.r(0.95, 1.05), pts = [], rad = [], n = 12, la = g.r(0, 6.283), lean = sp.lean * g.r(0.5, 1.3), p = blank(name, H + sp.l * 0.6, sp.q ?? [768, 288, 64], [0, 0, 0]); for (let i = 0; i <= n; i++) { const t = i / n; pts.push([Math.cos(la) * lean * H * t ** 1.6, t * H - (i ? 0 : 0.2), Math.sin(la) * lean * H * t ** 1.6]); rad.push(sp.r(t, g)) }
  const top = pts[n], ax = norm(sub(pts[n], pts[n - 1])); p.tubes.push(mkTube(pts, rad, LAYER[sp.bark], 12, { vm: sp.vm ?? 1.2 })); if (sp.shaft) p.tubes.push(mkTube([0, 0.12, 0.5, 1].map(t => mad(top, ax, sp.shaft * t)), [1.12, 1.18, 0.86, 0.5].map(k => rad[n] * k), LAYER.b_shaft, 10, { vm: 2 }))
  const head = add(top, mul(ax, sp.shaft ?? 0)); p.centres = [mad(head, ax, -0.2 * sp.l)]
  for (let i = 0; i < sp.fronds; i++) { const t = i / sp.fronds, a = i * 2.39996 + g.n() * 0.25, e = mix(sp.el[0], sp.el[1], t ** (sp.pw ?? 0.9)) + g.n() * 0.09, d = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)]; p.fronds.push({ p: mad(head, d, 0.03), d, tw: g.n() * 0.3, l: sp.l * g.r(0.88, 1.08) * (t < 0.12 ? 0.75 : 1), w: sp.w, sag: sp.sag * g.r(0.8, 1.2), vee: sp.vee, layer: LAYER[sp.leaf], ph: g.next(), tn: clamp(0.62 - t * 0.26 + g.n() * 0.16), plume: !!sp.plume, ao: [1, 1, 1] }) }
  if (sp.nuts) for (let i = 0; i < 5; i++) { const a = i * 1.35 + 0.4, d = [Math.cos(a), 0.1, Math.sin(a)]; p.cards.push(mkCard(mad(head, d, 0.16), [d[0] * 0.4, 0.9, d[2] * 0.4], d, LAYER.nuts, 1, g, { ph: 0.1, bw: 0.05 })); p.cards.at(-1).p[1] -= 0.62 }
  return p
}
/** Many stems from one root (areca); `pot` puts it in a pot of that height. */
export function cluster(name, sp, seed) {
  const g = new Rng(seed), p = blank(name, sp.h + 1, sp.q, [0, 0, 0.1]), y = sp.pot ? sp.pot * 0.8 : 0; if (sp.pot) p.tubes.push(pot(sp.pot))
  for (let i = 0; i < sp.n; i++) { const a = i * 2.4 + g.n() * 0.5, r = (0.1 + 0.32 * Math.sqrt(i / sp.n)) * (sp.pot ? 0.3 : 1), k = g.r(0.55, 1), q = palm(name, { ...sp, h: sp.h * k, lean: 0.12 + r * 0.45, l: sp.l * (0.7 + 0.4 * k) }, seed * 31 + i), o = [Math.cos(a) * r, y, Math.sin(a) * r]; p.centres.push(add(q.centres[0], o)); q.tubes.forEach(t => { for (let m = 0; m < t.g.length; m += 6) { t.g[m] += o[0]; t.g[m + 1] += o[1]; t.g[m + 2] += o[2] } t.sides = 5; t.g = t.g.filter((_, m) => (m / 6 | 0) % 3 === 0); p.tubes.push(t) }); q.fronds.forEach(f => { f.p = add(f.p, o); p.fronds.push(f) }) }
  p.fronds.sort(() => g.next() - 0.5); return p
}
const pot = h => mkTube([[0, 0, 0], [0, h * 0.86, 0], [0, h * 0.87, 0], [0, h, 0], [0, h * 0.88, 0]], [0.32, 0.47, 0.54, 0.54, 0.02].map(r => r * h), LAYER.b_pot, 12, { um: 2, vm: 0.6 })
/** Shrubs, hedges, tufts, mats: cards on a shape. `where(g, i, n)` gives foot o, direction d, outward n. */
export function shrub(name, sp, seed) {
  const g = new Rng(seed), p = blank(name, sp.h, sp.q, [0, 0.02, 1], sp.seg ?? 2); p.centres = [sp.c ?? [0, sp.h * 0.25, 0]]; if (sp.pot) { p.tubes.push(pot(sp.pot)); p.wood[2] = 0 } if (sp.wood) sp.wood(p, g)
  const n = Math.floor((sp.q[0] - p.tubes.reduce((s, t) => s + tubeQuads(t, 0), 0)) / p.seg); for (let i = 0; i < n; i++) { const w = sp.where(g, i, n), L = LAYER[g.next() < (sp.mix ?? 0.5) ? sp.leaf[0] : sp.leaf[g.int(sp.leaf.length)]]; p.cards.push(mkCard(w.o, w.d, w.n, L, (sp.size ?? 1) * (w.s ?? 1) * g.r(0.82, 1.2), g, { roll: sp.roll ?? 0.5, bend: g.r(0, sp.bend ?? 0.5), fall: sp.hang ?? 0, bw: sp.bw ?? 0.5, round: sp.round ?? 0.7, c: 0 })) }
  return p
}
