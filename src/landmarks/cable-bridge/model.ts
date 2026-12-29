import type { Mesher, V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { letters } from '../../build/letters'
import { CODE, LEAF, LENS, PY, RIB, S0, S1, T, axes, code, foot, type Frame, leaf, outer, soffit, stays } from './frame'
// Everything solid: pylons, piers, box girder with its ribs, kerbs, guard rails, cable feet, signs, pots. x = s, z = t, y = height above the landmark's zero.
const PAINT = { tex: TEX.plaster_clean, col: 0x7b7769, rough: 0.7, age: 0.4, bump: 0.5 }, GIRDER = { tex: TEX.plaster_clean, col: 0x8c8d86, rough: 0.75, age: 0.35, bump: 0.5 }
const STEEL = { col: 0x464745, rough: 0.45, metal: 0.3, age: 0.5, glow: code(CODE.guard) }, DARK = { col: 0x3a3f45, rough: 0.6, metal: 0.3, age: 0.4 }
type P2 = readonly [number, number]
/** Joins rows of points by quads with smooth normals along both ways where `soft`, else flat ones. `fix`: one normal for all. Rows run so that the front is to the left of (row direction x next row). */
function skin(m: Mesher, rows: V3[][], flip = false, fix?: V3) {
  const n = rows.length, w = rows[0].length, k = flip ? -1 : 1; let v = 0, first = 0
  for (let i = 0; i < n; i++) { const R = rows[i], U = rows[i ? i - 1 : 0], D = rows[i < n - 1 ? i + 1 : i], o = R[0]; if (i) { const q = U[0]; v += Math.sqrt((o[0] - q[0]) ** 2 + (o[1] - q[1]) ** 2 + (o[2] - q[2]) ** 2) } let u = 0
    for (let j = 0; j < w; j++) { const p = R[j], l = R[j ? j - 1 : 0], r = R[j < w - 1 ? j + 1 : j], x = U[j], y = D[j], ex = r[0] - l[0], ey = r[1] - l[1], ez = r[2] - l[2], fx = y[0] - x[0], fy = y[1] - x[1], fz = y[2] - x[2]; if (j) u += Math.sqrt((p[0] - l[0]) ** 2 + (p[1] - l[1]) ** 2 + (p[2] - l[2]) ** 2)
      const id = fix ? m.v(p[0], p[1], p[2], fix[0], fix[1], fix[2], u, v) : m.v(p[0], p[1], p[2], (ey * fz - ez * fy) * k, (ez * fx - ex * fz) * k, (ex * fy - ey * fx) * k, u, v); if (!i && !j) first = id } }
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < w; j++) { const a = first + i * w + j, b = a + 1, e = a + w, c = e + 1; if (flip) m.tri(a, c, b).tri(a, e, c); else m.tri(a, b, c).tri(a, c, e) }
}
/** A tube of changing section: closed outlines (counter-clockwise seen from above) at rising heights. Sharp edges, smooth upwards. */
function loft(m: Mesher, rows: { y: number; p: P2[] }[]) { const n = rows[0].p.length; for (let k = 0; k < n; k++) skin(m, rows.map(r => { const a = r.p[k], b = r.p[(k + 1) % n]; return [[a[0], r.y, a[1]], [b[0], r.y, b[1]]] as V3[] })) }
const HALF = 1.3, FL = 0.9, REC = 0.28, GR = 0.2
/** Half width of the shallow groove in the middle of the pylon's front: 1.2 m wide under the point of the leaf, 0.4 m from u 13 down (durgam_cheruvu_97127.jpg at full size). */
const groove = (u: number) => u > 17.5 ? 0.5 + (Math.min(u, 19.3) - 17.5) * 0.06 : u > 13 ? GR + (u - 13) * 0.0667 : GR
/** Section of the column, x0 inner limit of an arm or null for the whole column. z runs south, so the outline is given clockwise in x,z to be counter-clockwise from above. */
const columnAt = (f: number, w = HALF, k = 1, gr = GR): P2[] => { const r = REC * k, g = gr * k, d = 0.03 * k, q = FL * w / HALF; return [[f, w], [f, q], [f - r, q], [f - r, -q], [f, -q], [f, -w], [g, -w], [g, -w + d], [-g, -w + d], [-g, -w], [-f, -w], [-f, -q], [-f + r, -q], [-f + r, q], [-f, q], [-f, w], [-g, w], [-g, w - d], [g, w - d], [g, w]] }
const armAt = (f: number, g: number, way: number, w = HALF): P2[] => { const l: P2[] = [[f, w], [f, FL], [f - REC, FL], [f - REC, -FL], [f, -FL], [f, -w], [g, -w], [g, w]]; return way > 0 ? l : l.map(([x, z]): P2 => [-x, z]).reverse() }
type Base = (x: number, z: number) => number
function shaft(m: Mesher, f: Frame, base: Base, k: 0 | 1, y0: number, far: boolean) {
  const s = PY[k], r = f.road(s) - y0, Y = (u: number) => r + u; m.push().move(s, 0, 0)
  // pier: 1.3 times the column, wider towards the ground
  const gx = f.x + f.dx * s, gz = f.z + f.dz * s, g = Math.min(base(gx, gz), base(gx + 3, gz), base(gx - 3, gz), base(gx, gz + 3), base(gx, gz - 3)) - y0 - 1, top = Y(soffit(s) + 0.5)
  m.look({ ...PAINT, age: 0.4 }); loft(m, [0, 1].map(q => ({ y: g + (top - g) * q, p: columnAt(2.9 - 0.6 * q, 1.95 - 0.25 * q) })))
  if (!far) { m.look({ tex: TEX.concrete, age: 0.6 }); m.box(0, g - 0.6, 0, 7.4, 1.5, 5.4) }
  m.look(PAINT); const cu = far ? [-0.3, 14, 17, 19.3] : [-0.3, 13, 15, 16, 17, 18, 19.3]; loft(m, cu.map(u => ({ y: Y(u), p: columnAt(outer(u), HALF, 1, groove(u)) })))
  // two arms and the V between them
  const au = far ? [19.3, 22, 25, 26.8, 28] : [19.3, 20, 21, 22, 23, 24, 25, 26, 26.8, 27.4, 27.8, 28], slit = (u: number) => 0.1 + Math.max(0, Math.min(1, (u - 21.5) / 5)) * 0.3, gap = (u: number) => u < 27 ? leaf(u) + slit(u) : Math.min(outer(u) - 0.5, leaf(27) + slit(27) + (u - 27) * 0.45) // the open joint between leaf and arm: 0.1 m at the point, 0.4 m near the top
  for (const w of [1, -1]) { loft(m, au.map(u => ({ y: Y(u), p: armAt(outer(u), gap(u), w) }))); const e = armAt(outer(28), gap(28), w); m.cap(e, Y(28)) }
  if (!far) m.box(0, Y(19.2), 0, 0.5, 0.12, 2.6)
  m.pop()
}
/** The leaf between the arms with its rod, pipes and lamps. */
function crown(m: Mesher, f: Frame, k: 0 | 1, y0: number, far: boolean) {
  const s = PY[k], r = f.road(s) - y0, Y = (u: number) => r + u; m.push().move(s, 0, 0)
  // the leaf: two flat screens, pale sheets on the narrow sides, a level ridge on top
  const Z = 1.55, L = far ? LEAF.filter((_, i) => i % 2 === 0 || i === 7 || i === 15) : LEAF
  m.look({ tex: TEX.plaster_stained, col: 0xb9bcbd, rough: 0.5, bump: 0.2, age: 0.6, glow: code(CODE.leaf) })
  for (let i = 0; i + 1 < L.length; i++) { const [u0, a] = L[i], [u1, b] = L[i + 1]; m.quad([-a, Y(u0), Z], [a, Y(u0), Z], [b, Y(u1), Z], [-b, Y(u1), Z]); m.quad([a, Y(u0), -Z], [-a, Y(u0), -Z], [-b, Y(u1), -Z], [b, Y(u1), -Z]) }
  m.look({ col: 0xe2e4e4, rough: 0.3, age: 0.1, glow: code(CODE.sheet) })
  for (let i = 0; i + 1 < L.length; i++) { const [u0, a] = L[i], [u1, b] = L[i + 1]; if (u1 < 25.5 && !far) { m.quad([a, Y(u0), Z], [a, Y(u0), -Z], [b, Y(u1), -Z], [b, Y(u1), Z]); m.quad([-a, Y(u0), -Z], [-a, Y(u0), Z], [-b, Y(u1), Z], [-b, Y(u1), -Z]); continue } if (u1 < 25.5) continue
    m.quad([a, Y(u0), Z], [a, Y(u0), -Z], [b, Y(u1), -Z], [b, Y(u1), Z]); m.quad([-a, Y(u0), -Z], [-a, Y(u0), Z], [-b, Y(u1), Z], [-b, Y(u1), -Z]) }
  const h = L[L.length - 1]; m.look({ ...PAINT, col: 0xb9bdc0 }); m.quad([-h[1], Y(h[0]), Z], [h[1], Y(h[0]), Z], [h[1], Y(h[0]), -Z], [-h[1], Y(h[0]), -Z])
  if (!far) {
    m.look({ col: 0x9aa0a5, rough: 0.5, metal: 0.4 }); for (const z of [Z, -Z]) for (let i = 0; i + 1 < L.length; i++) for (const w of [1, -1]) if (L[i][0] >= 26) m.bar([w * L[i][1], Y(L[i][0]), z], [w * L[i + 1][1], Y(L[i + 1][0]), z], 0.05, 0.05, 4)
    m.look(DARK); m.bar([0, Y(37.9), 0], [0, Y(41.4), 0], 0.035, 0.02, 5); m.lathe(0, Y(40.7), 0, [[0, 0], [0.2, 0.03], [0.2, 0.07], [0, 0.1]], 8)
    m.look({ col: 0xd02418, rough: 0.4, glow: code(CODE.red) }); m.lathe(0, Y(41.4), 0, [[0.09, 0], [0.09, 0.16], [0, 0.2]], 6) // guess: a small red warning lamp on the rod; no photo is sharp enough to show or rule it out
    m.look({ col: 0x6e7378, rough: 0.6, metal: 0.4 }) // pipes and light boxes along the V
    for (const z of [Z + 0.08, -Z - 0.08]) for (const w of [1, -1]) { m.bar([w * 0.06, Y(19.1), z], [w * (leaf(26.2) + 0.14), Y(26.2), z], 0.07, 0.07, 5); for (const u of [21.4, 24.6]) m.box(w * (leaf(u) + 0.2), Y(u), z, 0.24, 0.34, 0.2, '') }
  } else { m.look(DARK); m.bar([0, Y(37.9), 0], [0, Y(41.4), 0], 0.06, 0.05, 3) }
  m.pop()
}
/** What is screwed to the narrow faces: cable blocks, lamps, conduits, cabinets; and the camera post beside them. */
function services(m: Mesher, f: Frame, k: 0 | 1, y0: number) {
  const r = f.road(PY[k]) - y0, Y = (u: number) => r + u; m.push().move(PY[k], 0, 0)
  for (const c of stays()) { if (c.pylon !== k) continue; const x = c.a[0] - PY[k], a = Math.atan2(c.du, c.ds * c.way) * 180 / Math.PI, w = c.way // the block follows the stay
    m.push().move(x - w * 0.15, Y(c.a[1]), 0); if (w < 0) m.turn(180); m.roll(a)
    m.look({ col: 0x857f72, rough: 0.7, tex: TEX.concrete, age: 0.5 }); m.box(0.4, -0.33, 0, 1.0, 0.66, 0.74, 'w'); m.look({ col: 0x757063, rough: 0.6, age: 0.4 }); m.box(0.92, -0.37, 0, 0.09, 0.74, 0.82, ''); m.bar([0.95, 0, 0], [1.3, 0, 0], 0.2, 0.18, 8, true); m.pop()
    if (c.i > 4) { m.look({ col: 0xcfd3d4, rough: 0.5, glow: code(CODE.lamp) }); m.box(w * (outer(c.a[1] + 0.35) + 0.12), Y(c.a[1] + 0.3), 1.1, 0.3, 0.16, 0.34, '') } // lamp boxes on the south flange beside the upper stays
  }
  // kv_3277305_100 and _116: on the east faces one thin line of conduit from the road to the top stay, 0.7 m south of the middle, and nothing else
  for (const w of [1, -1]) for (const z of k === 1 && w === 1 ? [0.72, 0.6] : [0.72]) { m.look({ col: 0x55574f, rough: 0.7 }); m.bar([w * (2.2 - REC + 0.03), Y(0.3), z], [w * (outer(10) - REC + 0.04), Y(10), z], 0.028, 0.028, 4) // guess: the west face of the west pylon, no photo shows it
    for (let i = 0; i < 12; i++) { const u = 10 + i * 1.18, v = Math.min(24, u + 1.18); if (u < 24) m.bar([w * (outer(u) - REC + 0.04), Y(u), z], [w * (outer(v) - REC + 0.04), Y(v), z], 0.028, 0.028, 4) } }
  if (k === 1) { const x = -(2.2 - REC + 0.03) // west face of the east pylon, kv_3322917_164: a white box under the lowest stay, a cable down from it, a cabinet above the rail
    m.look({ col: 0x6d6a5e, rough: 0.7 }); m.bar([x, Y(1.85), 0], [x, Y(8.9), 0], 0.025, 0.025, 4); for (const z of [-0.3, -0.1, 0.2, 0.35]) m.bar([-2.13, Y(8.72), z], [-2.13, Y(8.95), z], 0.03, 0.03, 4)
    m.look({ col: 0x83847a, rough: 0.45, age: 0.4 }); m.box(-2.13, Y(8.9), 0, 0.42, 1.0, 0.95, ''); m.look({ col: 0x5d5a52, rough: 0.7 }); m.box(-2.13, Y(9.9), 0, 0.46, 0.03, 0.99, ''); m.bar([-2.2, Y(10.3), -0.53], [-2.2, Y(8.78), -0.53], 0.05, 0.05, 7); m.bar([-2.2, Y(8.78), -0.56], [-2.2, Y(8.78), 0.1], 0.05, 0.05, 7) // a thick pipe down its north side and under it
    m.look({ ...PAINT, col: 0x88826f }); m.box(-2.2, Y(0.45), 0.02, 0.4, 1.4, 1.05, ''); m.look({ col: 0x3b3831, rough: 0.8 }); m.quad([-2.404, Y(0.5), 0.016], [-2.404, Y(0.5), 0.028], [-2.404, Y(1.8), 0.028], [-2.404, Y(1.8), 0.016]); for (const u of [1.35, 1.65]) m.box(-2.41, Y(u), 0.07, 0.02, 0.05, 0.05, 'e'); for (const z of [-0.36, 0.4]) for (let i = 0; i < 4; i++) m.quad([-2.404, Y(0.7 + i * 0.05), z - 0.09], [-2.404, Y(0.7 + i * 0.05), z + 0.09], [-2.404, Y(0.72 + i * 0.05), z + 0.09], [-2.404, Y(0.72 + i * 0.05), z - 0.09]) } // guess: the louvres; doors and locks are in the photo
  // camera post: one white post on the median in front of the face the traffic arrives at, one double arm over that carriageway only.
  // East pylon: east side, over the westbound lanes (kv_3277305_100, kv_3322917_164). West pylon: west side, over the eastbound lanes (kv_3277305_116).
  const w = k === 1 ? 1 : -1, g = w * 3.1, z0 = w * 0.1, tip = w * 5.7
  m.look({ col: 0xdfe1dd, rough: 0.5 }); m.bar([g, Y(0.2), z0], [g, Y(5.72), z0], 0.06, 0.05, 7); m.bar([g, Y(5.68), z0], [g, Y(5.22), tip], 0.03, 0.022, 5); m.bar([g, Y(5.24), z0], [g, Y(5.2), tip], 0.03, 0.022, 5)
  // a dome, a long camera in its housing, a dome; each on a short stalk
  for (const [z, long] of [[5.5, 0], [4.85, 1], [3.75, 0]]) { m.look({ col: 0x202326, rough: 0.35 }); m.bar([g, Y(5.24), w * z], [g, Y(5.12), w * z], 0.018, 0.018, 4); if (long) { m.push().move(g, Y(4.98), w * z).tilt(0).roll(w * 9); m.look({ col: 0x2a2d30, rough: 0.4 }); m.box(0, 0, 0, 0.42, 0.13, 0.13, ''); m.box(w * 0.05, 0.13, 0, 0.48, 0.02, 0.17, ''); m.look({ col: 0x0a0c10, rough: 0.12 }); m.bar([w * 0.2, 0.065, 0], [w * 0.225, 0.065, 0], 0.05, 0.045, 10, true); m.pop() } else { m.look({ col: 0x2a2d30, rough: 0.4 }); m.lathe(g, Y(4.98), w * z, [[0.095, 0], [0.095, 0.1], [0.05, 0.15], [0, 0.15]], 10); m.look({ col: 0x0a0c10, rough: 0.12 }); m.lathe(g, Y(4.9), w * z, [[0, 0], [0.055, 0.02], [0.08, 0.08]], 10) } }
  m.pop()
}
const EDGE: P2[] = [[12.72, 0], [12.86, -0.07], [12.9, -0.22], [12.9, -0.42], [12.82, -0.6], [12.66, -0.72], [12.4, -0.76]]
/** Box girder with cantilever slab, bull-nosed edge, curved soffit and ribs under both edges. */
function girder(m: Mesher, f: Frame, y0: number, far: boolean, sides: readonly number[] = [1, -1]) {
  const xs: number[] = []; if (far) { for (let s = S0; s < S1 - 1; s += 21.3) xs.push(s); for (const p of PY) for (const d of [-12, -6, -2, 2, 6, 12]) xs.push(p + d); xs.push(S1); xs.sort((a, b) => a - b) } else for (let i = 0; i <= 125; i++) xs.push(S0 + i * RIB)
  const R = (s: number) => f.road(s) - y0
  for (const w of sides) {
    const row = (l: (s: number) => P2[]) => xs.map(s => { const y = R(s); return l(s).map(([t, u]) => [s, y + u, w * t] as V3) }), fl = w > 0
    m.look({ ...GIRDER, col: 0x9fa3a4, age: 0.35 }); skin(m, row(() => far ? [EDGE[0], EDGE[2], EDGE[4], EDGE[6]] : EDGE), !fl)
    m.look(GIRDER); skin(m, row(() => [[12.4, -0.76], [5.6, -0.95]]), !fl); skin(m, row(s => [[5.6, -0.95], [5, foot(s)]]), !fl)
    skin(m, row(s => (far ? [5, 0] : [5, 3.6, 2.2, 0.9, 0]).map((t): P2 => [t, soffit(s) + (foot(s) - soffit(s)) * (t / 5) ** 2])), !fl)
    if (far) m.look({ col: 0x4a4a48, rough: 0.9 }), skin(m, row(() => [[0, -0.05], [12.72, -0.05]]), !fl)
  }
  if (sides[0] > 0) for (const [s, w] of [[S0, -1], [S1, 1]] as const) { // both end faces: the slab, the shallow cantilever and the box, each convex
    const y = R(s), face = (l: P2[]) => { const id = l.map(([t, u]) => m.v(s, y + u, t, w, 0, 0, t, u)); for (let i = 1; i + 1 < id.length; i++) if (w > 0) m.tri(id[0], id[i], id[i + 1]); else m.tri(id[0], id[i + 1], id[i]) }, low = [3.6, 2.2, 0.9, 0, -0.9, -2.2, -3.6].map((t): P2 => [t, soffit(s) + (foot(s) - soffit(s)) * (t / 5) ** 2])
    m.look({ ...GIRDER, col: 0x7f8384 }); face([[12.72, -0.06], [12.9, -0.3], [12.4, -0.76], [-12.4, -0.76], [-12.9, -0.3], [-12.72, -0.06]]); face([[12.4, -0.76], [5.6, -0.95], [-5.6, -0.95], [-12.4, -0.76]]); face([[5.6, -0.95], [5, foot(s)], ...low, [-5, foot(s)], [-5.6, -0.95]]) }
  if (far) return
  // the slab closes the deck from above, a hand below the road that the ground draws
  m.look({ tex: TEX.concrete, age: 0.5 }); for (const w of sides) skin(m, xs.map(s => [[s, R(s) - 0.07, w * 12.72], [s, R(s) - 0.07, 0]] as V3[]), w > 0)
}
function ribs(m: Mesher, f: Frame, y0: number, from: number, to: number) {
  const R = (s: number) => f.road(s) - y0
  for (let i = from; i < to; i++) for (const w of [1, -1]) { // ribs: thin fins, lower edge an arch that leaves the deck edge level and ends steep at the foot of the web
    const s = S0 + (i + 0.5) * RIB, y = R(s), uf = foot(s) + 0.03, N = 6, C: P2[] = [], A: P2[] = []; for (let j = 0; j <= N; j++) { const q = j / N, a = q * Math.PI / 2, tx = 12.4 - 7.4 * (0.72 * Math.sin(a) + 0.28 * q), ux = -0.78 + (uf + 0.78) * (0.72 * (1 - Math.cos(a)) + 0.28 * q); C.push([tx, ux]); A.push([Math.max(tx, 5.05), -0.76 - 0.19 * (12.4 - tx) / 6.8]) }
    m.look(GIRDER); for (const e of [-0.11, 0.11]) skin(m, [C.map(([t, u]) => [s + e, y + u, w * t] as V3), A.map(([t, u]) => [s + e, y + u, w * t] as V3)], (e > 0) !== (w > 0), [Math.sign(e) * 0.5, -0.78, w * 0.38]) // normals bent down: the slab above keeps the sun off, also where the shadow map is coarse
    m.look({ ...GIRDER, col: 0xa3a7a8 }); skin(m, [C.map(([t, u]) => [s - 0.11, y + u, w * t] as V3), C.map(([t, u]) => [s + 0.11, y + u, w * t] as V3)], w < 0)
    m.look({ col: 0x8d9296, rough: 0.5, glow: code(CODE.under) }); m.box(s + RIB / 2, y - 1.06, w * 12.3, 0.26, 0.28, 0.26, 't')
  }
}
/** Kerbs, median, guard rails, conduits. */
function deck(m: Mesher, f: Frame, y0: number, sides: readonly number[], /** 0 the rail at the median, 1 at the footpath */ row: 0 | 1) {
  const N = 36, R = (s: number) => f.road(s) - y0, xs = Array.from({ length: N + 1 }, (_, i) => S0 + (S1 - S0) * i / N)
  const strip = (a: P2, b: P2) => skin(m, xs.map(s => [[s, R(s) + a[1], a[0]], [s, R(s) + b[1], b[0]]] as V3[]), true) // give the points counter-clockwise seen from the west, looking east: front outside
  const beam = (t: number, u: number, w: number, h: number) => { const a = t - w / 2, b = t + w / 2; strip([b, u], [b, u + h]); strip([b, u + h], [a, u + h]); strip([a, u + h], [a, u]); strip([a, u], [b, u]) }
  if (sides[0] > 0 && !row) { m.look({ tex: TEX.concrete, age: 0.8 }); strip([1.02, 0.1], [-1.02, 0.1]) } // dusty median floor
  for (const w of sides) for (const [a, b, g] of [row ? [10.75, 11.1, T.guard[1]] : [1, 1.35, T.guard[0]]]) {
    m.look({ tex: TEX.kerb_paint, col: 0xd59b30, rough: 0.8, age: 0.5, glow: code(CODE.kerb) }); const lo = Math.min(w * a, w * b), hi = Math.max(w * a, w * b); strip([hi, -0.05], [hi, 0.33]); strip([hi, 0.33], [lo, 0.33]); strip([lo, 0.33], [lo, -0.05])
    m.look(STEEL); beam(w * g, 0.66, 0.1, 0.155); beam(w * g, 0.865, 0.1, 0.155)
    m.look({ col: 0x62665f, rough: 0.5, metal: 0.3, glow: code(CODE.slit) }); strip([w * g + 0.03, 0.815], [w * g + 0.03, 0.865]); strip([w * g - 0.03, 0.865], [w * g - 0.03, 0.815])
    m.look(STEEL); for (let s = S0 + 1; s < S1; s += 2) { const y = R(s); if (PY.some(p => Math.abs(s - p) < 2.5) && a < 2) continue; m.box(s, y + 0.33, w * g, 0.19, 0.34, 0.09, 'tb'); m.quad([s - 0.15, y + 0.338, w * g + 0.12], [s + 0.15, y + 0.338, w * g + 0.12], [s + 0.15, y + 0.338, w * g - 0.12], [s - 0.15, y + 0.338, w * g - 0.12]) }
    // black pipes along the back of the kerb, tied to every post and sagging between: kv_3322917_164, kv_3277305_100. Ribbons that face the road, with the normals of a round pipe.
    const way = a < 2 ? w : -w, z0 = w * g - way * 0.11; for (const [r, hang, slack, dark, ds, back] of [[0.034, 0.415, 0.05, 0x151617, [0, 1], 0.035], [0.022, 0.53, 0.17, 0x1a1b1c, [0, 0.7, 1.3], 0]] as const) { m.look({ col: dark, rough: 0.85 }); const z = z0 - way * back; let p = -1, q = -1; for (let s = S0 + 1; s < S1; s += 2) for (const d of ds) { if (s + d > S1) break
      const y = R(s + d) + hang - (d ? slack * (0.8 + 0.4 * Math.sin(s * 5.1 + w)) : 0), lo = m.v(s + d, y - r, z, 0, -0.75, way * 0.66, s, 0), hi = m.v(s + d, y + r, z, 0, 0.9, way * 0.44, s, 0.1); if (p >= 0) { if (way > 0) m.tri(p, lo, hi).tri(p, hi, q); else m.tri(p, hi, lo).tri(p, q, hi) } p = lo; q = hi } }
  }
}
/** Raised white bars across a carriageway, six to a set, and two rows of red studs in front of the sets on the back spans. First bar of each set, from the aerials and kv_3277305_116, _120, kv_3322917_164, _168. */
function bars(m: Mesher, f: Frame, y0: number) {
  const flat = (s: number, t0: number, t1: number, w: number, h: number) => { const a = f.road(s) - y0, b = f.road(s + w) - y0; m.quad([s, a + h, t1], [s + w, b + h, t1], [s + w, b + h, t0], [s, a + h, t0]) }
  for (const [side, l] of [[1, [-88.1, -73.1, -58.4, -7.9, 26, 65.7]], [-1, [-90.7, -75.4, 160, 200.8, 230.2, 286.9, 301.3, 315.9]]] as const) for (const s of l) { // all read in the two drone photographs of August 2026 at full size, to about 0.3 m
    m.look({ col: 0xf2f1ea, rough: 0.8, age: 0.15 }); for (let i = 0; i < 6; i++) flat(s + i * 0.93, side > 0 ? 1.62 : -10.48, side > 0 ? 10.48 : -1.62, 0.2, 0.02)
    if (s === -58.4 || s === 286.9) { m.look({ col: 0xc02418, rough: 0.3 }); const at = side > 0 ? s + 5.75 : s - 0.9; for (let r = 0; r < 2; r++) for (let i = 0; i < 18; i++) m.box(at + r * 0.55 * side, f.road(at) - y0 - 0.01, side * (1.9 + (i + r / 2) * 0.48), 0.1, 0.035, 0.12, 'b') } }
}
/** Steel guide tubes that carry the stays through the median. */
function feet(m: Mesher, f: Frame, y0: number, k: 0 | 1) {
  for (const c of stays()) if (c.pylon === k) { // on the same straight line as the stay itself (ribbons() in live.ts); the tube ends at the same height for every stay
    const ay = f.road(PY[c.pylon]) - y0 + c.a[1], by = f.road(c.b[0]) - y0 + c.b[1], l = Math.hypot(c.b[0] - c.a[0], by - ay), ex = (c.b[0] - c.a[0]) / l, ey = (by - ay) / l, at = (d: number): V3 => [c.b[0] - ex * d, by - ey * d, 0], up = 2.0 / -ey
    // Grey-green steel sleeve, 0.31 m across, with a rolled lip; on the longer stays of the eastern back span a pale clamp in two halves sits on top (kv_3322917_168), elsewhere a dark one (kv_3277305_104).
    const pale = c.pylon === 1 && c.way === 1 && c.i > 3, clamp = !(c.pylon === 1 && c.way === 1) || pale; m.look({ tex: TEX.plaster_clean, col: 0x50514c, rough: 0.6, age: 0.5 }); m.bar(at(-0.6), at(up), 0.155, 0.155, 14, true); m.look({ col: 0x4d4f4a, rough: 0.5 }); m.bar(at(up - 0.03), at(up + 0.015), 0.162, 0.162, 14, true)
    if (clamp) { m.look({ col: pale ? 0xc4bda9 : 0x4a4b48, rough: 0.55, age: 0.5 }); m.bar(at(up + 0.02), at(up + 0.15), 0.168, 0.168, 12, true); const q = at(up + 0.085); m.box(q[0], q[1] - 0.05, 0, 0.09, 0.1, 0.44, '') }; m.look({ tex: TEX.concrete, age: 0.7 }); m.box(c.b[0], f.road(c.b[0]) - y0 + 0.05, 0, 1.15, 0.24, 0.62) }
}
const board = (m: Mesher, w: number, h: number, d = 0.03) => { m.quad([-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, h, d / 2], [-w / 2, h, d / 2]); m.quad([w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], [-w / 2, h, -d / 2], [w / 2, h, -d / 2]) }
const disc = (m: Mesher, r: number, z: number, n = 16) => { const c = m.v(0, 0, z, 0, 0, 1, 0, 0), id = Array.from({ length: n }, (_, i) => m.v(Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r, z, 0, 0, 1, 0, 0)); for (let i = 0; i < n; i++) m.tri(c, id[i], id[(i + 1) % n]) }
/** Signs seen in the photos of 2020 and 2026. side +1: westbound carriageway (south), -1 eastbound. Faces the traffic that comes along that side. */
function signs(m: Mesher, f: Frame, y0: number, /** 1 and -1: the no-parking boards of that side, 0: all others */ part: 1 | 0 | -1) {
  const put = (s: number, side: number, t: number, draw: () => void) => { m.push().move(s, f.road(s) - y0, side * t).turn(side > 0 ? -90 : 90); draw(); m.pop() }
  const post = (h: number, a: number, b: number) => { for (let u = 0, i = 0; u < h; u += 0.3, i++) { m.look({ col: i % 2 ? a : b, rough: 0.6 }); m.bar([0, u, 0], [0, Math.min(h, u + 0.3), 0], 0.035, 0.035, 6) } }
  // White no-parking boards on orange and white posts. South: one every 19.9 m, all counted in the two aerials of August 2026. North: read there and in durgam_cheruvu_97127.jpg from s 104 on.
  const south = Array.from({ length: 21 }, (_, i) => 5.2 + 19.9 * (i - 5)).filter(s => s > S0 + 2 && s < S1 - 2), north = [104, 133.5, 148.5, 166, 186, 207, 223, 239, 267, 288, ...[84, 64, 44, 24, 4, -16, -36, -56, -76]] // guess: the second list, hidden behind the stays in every photo
  for (const [side, l] of [[1, south], [-1, north]] as const) if (side === part) for (const s of l) put(s + Math.sin(s * 3.7) * 0.25, side, 11.02, () => {
    m.turn(Math.sin(s * 5.3) * 6).tilt(Math.sin(s * 9.1) * 1.3).roll(Math.sin(s * 7.7) * 1.6) // guess: none stands quite straight
    post(1.72, 0xe0661f, 0xe9e9e6); m.look({ col: 0xf0efec, rough: 0.5 }); m.push().move(0, 1.72, 0.045); m.quad([-0.3, 0, 0.015], [0.3, 0, 0.015], [0.3, 0.93, 0.015], [-0.3, 0.93, 0.015]); m.look({ col: 0x565b5e, rough: 0.6 }); m.quad([0.3, 0, -0.015], [-0.3, 0, -0.015], [-0.3, 0.93, -0.015], [0.3, 0.93, -0.015]); // the backs are dark in both aerials
    m.look({ col: 0x24508c, rough: 0.5 }); m.quad([-0.3, 0, 0.02], [0.3, 0, 0.02], [0.3, 0.22, 0.02], [-0.3, 0.22, 0.02])
    m.push().move(0, 0.58, 0.001); m.look({ col: 0xc4242c, rough: 0.4 }); disc(m, 0.23, 0.02); m.look({ col: 0xf4f4f2, rough: 0.4 }); disc(m, 0.18, 0.023); m.look({ col: 0x17181a, rough: 0.4 }); letters(m, 'P', 0, -0.1, 0.02, 0.2, 0.006, 0.24); m.look({ col: 0xc4242c, rough: 0.4 }); m.quad([-0.15, 0.115, 0.029], [0.115, -0.15, 0.029], [0.15, -0.115, 0.029], [-0.115, 0.15, 0.029]); m.pop()
    m.look({ col: 0xf4f4f2, rough: 0.4 }); m.quad([-0.2, 0.08, 0.023], [0.2, 0.08, 0.023], [0.2, 0.12, 0.023], [-0.2, 0.12, 0.023]); m.pop() })
  if (part) return
  const RED = 0xc4242c, WHITE = 0xf4f4f2, INK = 0x17181a, line = (l: P2[], w: number, z = 0.012) => { for (let i = 0; i + 1 < l.length; i++) { const [a, b] = l[i], [c, d] = l[i + 1], k = w / 2 / Math.hypot(c - a, d - b), x = (d - b) * k, y = (c - a) * k; m.quad([a + x, b - y, z], [c + x, d - y, z], [c - x, d + y, z], [a - x, b + y, z]) } }
  const tip = (x: number, y: number, dx: number, dy: number, r: number, z = 0.012) => { const id = [[x + dx * r, y + dy * r], [x - dy * r * 0.8, y + dx * r * 0.8], [x + dy * r * 0.8, y - dx * r * 0.8]].map(p => m.v(p[0], p[1], z, 0, 0, 1, 0, 0)); m.tri(id[0], id[1], id[2]) }
  /** A sign on a black and white post: what hangs there is drawn with its middle at 0,0. */
  const sign = (s: number, side: number, t: number, h: number, draw: () => void) => put(s, side, t, () => { post(h - 0.2, 0x1d1f21, 0xe9e9e6); m.push().move(0, h, 0.045); draw(); m.pop() })
  const round = (inner: number) => { m.look({ col: RED, rough: 0.4 }); disc(m, 0.3, 0, 20); m.look({ col: inner, rough: 0.4 }); disc(m, 0.235, 0.005, 20); m.look({ col: 0x8d9092, rough: 0.6 }); m.push().turn(180); disc(m, 0.3, 0.01, 20); m.pop() }
  const limit = () => { round(WHITE); m.look({ col: INK, rough: 0.4 }); letters(m, '35', 0, -0.12, 0.006, 0.24, 0.006, 0.22) }
  const pass = () => { round(WHITE); m.look({ col: INK, rough: 0.4 }); line([[-0.09, -0.12], [-0.09, 0.05]], 0.045); tip(-0.09, 0.05, 0, 1, 0.075); line([[0.05, -0.13], [0.11, -0.05], [0.11, 0.02], [0.05, 0.09]], 0.045); tip(0.05, 0.09, -0.65, 0.76, 0.075); m.look({ col: RED, rough: 0.4 }); line([[-0.17, 0.17], [0.17, -0.17]], 0.045, 0.018) }
  const halt = () => { round(0x24489c); m.look({ col: RED, rough: 0.4 }); line([[-0.17, 0.17], [0.17, -0.17]], 0.05); line([[-0.17, -0.17], [0.17, 0.17]], 0.05, 0.013) }
  const curve = (w: number) => { const tri = (r: number, z: number, back = false) => { const id = [[0, r * 1.1], [-r, -r * 0.65], [r, -r * 0.65]].map(p => m.v(p[0], p[1], z, 0, 0, back ? -1 : 1, 0, 0)); if (back) m.tri(id[0], id[2], id[1]); else m.tri(id[0], id[1], id[2]) }; m.look({ col: RED, rough: 0.4 }); tri(0.38, 0); m.look({ col: WHITE, rough: 0.4 }); tri(0.27, 0.005); m.look({ col: 0x8d9092, rough: 0.6 }); tri(0.38, -0.01, true); m.look({ col: INK, rough: 0.4 }); line([[-0.07 * w, -0.13], [-0.07 * w, -0.03], [-0.03 * w, 0.03], [0.05 * w, 0.05]], 0.04); tip(0.05 * w, 0.05, w, 0, 0.065) }
  const bend = (w: number) => { m.push().move(0, -0.3, 0); m.look({ col: 0x4a4e50, rough: 0.6 }); board(m, 0.6, 0.6, 0.05); m.look({ col: 0x9da1a2, rough: 0.6 }); m.quad([0.25, 0.05, -0.028], [-0.25, 0.05, -0.028], [-0.25, 0.55, -0.028], [0.25, 0.55, -0.028]); m.pop(); m.look({ col: 0xf0a81c, rough: 0.45 }); m.quad([-0.285, -0.285, 0.028], [0.285, -0.285, 0.028], [0.285, 0.285, 0.028], [-0.285, 0.285, 0.028]); m.look({ col: INK, rough: 0.4 }); for (const q of [1, -1]) { const l: V3[] = [[-0.17 * w, 0.2 * q, 0.032], [0.02 * w, 0.2 * q, 0.032], [0.17 * w, 0, 0.032], [-0.02 * w, 0, 0.032]]; if (q * w > 0) l.reverse(); m.quad(l[0], l[1], l[2], l[3]) } }
  // Westbound, on the south footpath, read from kv_3277305_96, _116 and _120: the bend to the right behind the W end is announced six times.
  sign(7, 1, 11.02, 2.2, pass); sign(-21, 1, 11.02, 2.15, () => curve(1)); sign(-60, 1, 11.02, 2.3, limit); for (const s of [289, -39, -70, -87]) sign(s, 1, 11.02, 2.15, () => bend(1))
  // Eastbound, on the north footpath, from kv_3322917_164 and _168: a bend to the left.
  sign(245, -1, 11.02, 2.15, () => curve(-1)); sign(264.5, -1, 11.02, 2.2, halt); sign(281, -1, 11.02, 2.2, pass); sign(302, -1, 11.02, 2.3, limit)
  for (const s of [-88, -66, 256, 293, 327]) sign(s, -1, 0.98, 2.2, () => bend(-1)) // on the median, facing west: long_exposure_of_cable_bridge_on_durgam_cheruvu.jpg, kv_3277305_96, _100
}
/** A small thuja: an uneven body and over it upright sprays that stand off, so that its edge is ragged and its tip is not a needle. */
function conifer(m: Mesher, x: number, y: number, h: number, seed: number) {
  const rnd = (i: number) => { const q = Math.sin(i * 12.9898 + seed * 7.77) * 43758.5453; return q - Math.floor(q) }, fat = (v: number) => 0.31 * Math.min(1, v * 7 + 0.25) * (1 - v * v * 0.92), N = 8, M = 6; let prev: number[] = []
  m.look({ tex: TEX.leaf_litter, tri: true, col: 0x24341f, rough: 0.9, age: 0 }); for (let j = 0; j <= M; j++) { const v = j / M, id: number[] = []; for (let i = 0; i <= N; i++) { const a = i / N * 6.2832, r = fat(v) * (0.72 + 0.3 * rnd(j * 9 + i % N)); id.push(m.v(x + Math.cos(a) * r, y + v * h * 0.95, Math.sin(a) * r, Math.cos(a), 0.35, Math.sin(a), i, j)) } if (j) for (let i = 0; i < N; i++) m.tri(prev[i], id[i], id[i + 1]).tri(prev[i], id[i + 1], prev[i + 1]); prev = id }
  for (let i = 0; i < 120; i++) { m.look({ col: [0x26381f, 0x33482a, 0x1f2f1a, 0x3a4d2c][i % 4], rough: 0.85, age: 0 }); const v = Math.min(0.97, (i + rnd(i)) / 119), a = i * 2.39996, r = fat(v) * 0.86 + 0.01, c = Math.cos(a), q = Math.sin(a), w = 0.02 + 0.014 * rnd(i + 50), l = 0.12 + 0.1 * rnd(i + 90), o = 0.03 + 0.06 * rnd(i + 130), p = (d: number, u: number, t: number): number => m.v(x + c * d - q * t, y + v * h * 0.95 + u, q * d + c * t, c, 0.5, q, t, u), A = p(r - 0.02, -0.05, 0), C = p(r + o * 0.8, l * 0.5, w), D = p(r + o, l, 0), E = p(r + o * 0.8, l * 0.5, -w); m.tri(A, E, C).tri(E, D, C) }
}
/** A clipped ball of leaves: uneven, eight-sided, on a thin stem that belongs to the caller. */
function ball(m: Mesher, x: number, y: number, z: number, r: number, col: number, seed: number) {
  m.look({ tex: TEX.lawn, tri: true, col, rough: 0.95, age: 0 }); const k = (i: number) => r * (0.94 + 0.1 * Math.sin(seed * 5.3 + i * 2.1)); m.lathe(x, y - r, z, [[r * 0.25, 0], [k(1) * 0.74, r * 0.32], [k(2), r * 0.85], [k(3) * 0.92, r * 1.38], [k(4) * 0.55, r * 1.84], [0, r * 2]], 9)
}
/** Plants on the median, all placed from the two drone photographs of August 2026 at full size: cypresses at the W pylon, clipped trees and dry saplings at the E pylon, eleven clipped balls at mid-span. */
function median(m: Mesher, f: Frame, y0: number) {
  const Y = (s: number) => f.road(s) - y0 + 0.1, bark = () => m.look({ tex: TEX.bark_neem, rough: 0.9 }), pot = (s: number) => { m.look({ col: 0x8d5a42, rough: 0.9 }); m.lathe(s, Y(s), 0, [[0.18, 0], [0.24, 0.3], [0.27, 0.31], [0.27, 0.36], [0.22, 0.36], [0, 0.33]], 9) } // guess: the pots
  for (const [s, h] of [[-10.6, 1.85], [-8.6, 2.2], [-6.1, 2.3], [4.2, 2.35], [6.8, 2.2], [10.2, 2.1]]) { pot(s); bark(); m.bar([s, Y(s) + 0.3, 0], [s, Y(s) + 0.6, 0], 0.03, 0.025, 5); conifer(m, s, Y(s) + 0.38, h, s * 3.7) }
  const e = PY[1], GREEN = 0x3c4d26, OLIVE = 0x6b6d33, RED = 0x7c3f30
  for (const [d, l] of [[-10.3, [[2.4, 0.35]]], [-7.5, [[2.4, 0.32], [1.65, 0.22]]], [-4.7, [[2.45, 0.32], [1.7, 0.22]]], [10.75, [[2.25, 0.26], [1.1, 0.24]]]] as const) { const s = e + d; pot(s); bark(); m.bar([s, Y(s) + 0.3, 0], [s, Y(s) + l[0][0], 0], 0.028, 0.02, 5); for (const [u, r] of l) ball(m, s, Y(s) + u - 0.1, 0, r, GREEN, s) }
  for (const d of [5.9, 7.95]) { const s = e + d, y = Y(s); pot(s); m.look({ col: 0x5d5446, rough: 0.9 }); m.bar([s, y + 0.3, 0], [s + 0.05, y + 1.9, 0.03], 0.022, 0.012, 4); for (let i = 0; i < 6; i++) { const a = i * 2.4 + d, u = 0.95 + i * 0.15; m.bar([s, y + u, 0], [s + Math.cos(a) * 0.28, y + u + 0.32, Math.sin(a) * 0.28], 0.01, 0.005, 3) } }
  m.look({ col: 0xd9dad6, rough: 0.5, age: 0.3 }); m.box(e + 3.6, Y(e + 3.6), 0, 0.48, 0.85, 0.4, '') // white cabinet behind the E pylon
  for (const [i, s] of [105, 108.2, 110.1, 111.6, 113.4, 115.4, 119, 120.8, 123, 124.7, 128].entries()) { pot(s); bark(); m.bar([s, Y(s) + 0.3, 0], [s, Y(s) + 1.1, 0], 0.03, 0.025, 5); ball(m, s, Y(s) + 1.35, 0, 0.4, i === 0 || i === 10 ? RED : i % 3 ? OLIVE : GREEN, s) }
  m.look({ col: 0xb9bcba, rough: 0.5 }); m.bar([118, Y(118), 0], [118, Y(118) + 2.4, 0], 0.03, 0.025, 6); m.look({ col: 0xe6e7e4, rough: 0.5 }); m.lathe(118, Y(118) + 2.38, 0, [[0.04, 0], [0.11, 0.06], [0.11, 0.18], [0, 0.23]], 8) // guess: what the white head is
  // White round things, 0.42 m across, on the road side of the southern footpath rail at every second crossing: counted from s -28 to 260 in both photographs. guess: that they are plain domes, that they sit on the crossing post just clear of the guard rail (top at 1.02), and that the row runs to both ends
  m.look({ col: 0xdcdcd6, rough: 0.55, age: 0.3 }); for (let s = S0 + 2 * LENS; s < S1 - 3; s += 2 * LENS) m.lathe(s, f.road(s) - y0 + 1.03, 11.02, [[0.05, 0], [0.17, 0.05], [0.21, 0.19], [0.16, 0.33], [0, 0.4]], 8)
}
/** The massing for afar. */
export function build(m: Mesher, f: Frame, base: Base, y0: number) {
  axes(m, f); girder(m, f, y0, true); for (const k of [0, 1] as const) { shaft(m, f, base, k, y0, true); crown(m, f, k, y0, true) }
  // rails as two dark bands
  m.look({ col: 0x77736b, rough: 0.7 }); const R = (s: number) => f.road(s) - y0, xs = [S0, -30, 60, 150, 240, S1]; for (const t of [T.guard[1], -T.guard[1], T.guard[0], -T.guard[0]]) { skin(m, xs.map(s => [[s, R(s) + 0.2, t], [s, R(s) + 1.05, t]] as V3[])); skin(m, xs.map(s => [[s, R(s) + 0.2, t], [s, R(s) + 1.05, t]] as V3[]), true) }
  m.pop()
}
/** The near model piece by piece, so that no frame has to wait for all of it. Each piece sets and restores its own frame. */
type Piece = (m: Mesher, f: Frame, base: Base, y0: number) => void
const LIST: Piece[] = [
  (m, f, _, y) => girder(m, f, y, false, [1]), (m, f, _, y) => girder(m, f, y, false, [-1]), ...Array.from({ length: 10 }, (_, i): Piece => (m, f, _b, y) => ribs(m, f, y, Math.round(i * 12.5), Math.round((i + 1) * 12.5))),
  ...([0, 1] as const).flatMap((k): Piece[] => [(m, f, b, y) => shaft(m, f, b, k, y, false), (m, f, _, y) => { crown(m, f, k, y, false); services(m, f, k, y) }]),
  ...([[1, 0], [-1, 0], [1, 1], [-1, 1]] as const).map(([w, row]): Piece => (m, f, _, y) => deck(m, f, y, [w], row)), (m, f, _, y) => bars(m, f, y), (m, f, _, y) => feet(m, f, y, 0), (m, f, _, y) => feet(m, f, y, 1),
  ...([1, -1, 0] as const).map((p): Piece => (m, f, _, y) => signs(m, f, y, p)), (m, f, _, y) => median(m, f, y),
]
export const PIECES = LIST.map((p): Piece => (m, f, b, y) => { axes(m, f); p(m, f, b, y); m.pop() })
