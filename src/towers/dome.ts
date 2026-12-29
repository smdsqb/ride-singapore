// A glass dome on an oval plan: iLabs' Oval Office beside the cable bridge. An ellipsoid cut off below its top, storeys of flat panes, white
// zigzag tubes close behind the glass, an open ring of tubes round a flat oval roof, on a paved deck with a parapet, a hedge and a row of tents
// hung from bent masts. What was measured and what is guessed: docs/research/towers-render.md, "The dome".
import type { Mesher, V3 } from '../core/mesh.ts'
import { ROOMS } from '../core/mesh.ts'
import { BASE, clad, CLOSE, FAR, metal, NEAR, solid, type K } from './facade.ts'
import { cap } from './ground.ts'
import { hedge } from './green.ts'
import { clean, ring, type P2, type Run } from './poly.ts'
import { rnd } from './recipe.ts'
import { face, rail } from './wall.ts'
export interface DomeR {
  /** middle (metres east and south), long axis in degrees from east towards south, level of the deck and of the foot of the glass */ at: P2; axis: number; y: number
  /** half axes at the foot, height where the ellipsoid would close, floor lines, zigzags round one storey */ a: number; b: number; close: number; rings: number[]; bays: number
  /** height, half axes: the white rim (the last floor line), the middle ring of the open crown, the flat roof */ mid: [number, number, number]; roof: [number, number, number]
  /** paved deck, its outline */ deck: P2[]
  /** tents: first and last mast, number, how far the mast reaches over, its shoulder, top and the tip of the tent above the deck, half width of a tent */ tents?: { from: P2; to: P2; n: number; reach: number; shoulder: number; top: number; tip: number; half: number }
  /** doors: place round the oval in degrees (0 = the end the axis points to), width */ doors?: [number, number][]
}
const TAU = Math.PI * 2
/** Angles that share out an ellipse in n equal lengths. */
export function shares(a: number, b: number, n: number): number[] {
  const N = 720, s = [0]; for (let i = 0; i < N; i++) { const t = (i + 0.5) / N * TAU; s.push(s[i] + Math.hypot(a * Math.sin(t), b * Math.cos(t))) } const o: number[] = []; let j = 0
  for (let i = 0; i <= n; i++) { const w = s[N] * i / n; while (j < N - 1 && s[j + 1] < w) j++; o.push((j + (w - s[j]) / (s[j + 1] - s[j])) / N * TAU) } return o
}
/** Point of the oval with half axes a, b at angle t and height h over the deck. */
const on = (d: DomeR, a: number, b: number, h: number, t: number): V3 => { const c = Math.cos(d.axis * Math.PI / 180), s = Math.sin(d.axis * Math.PI / 180), u = a * Math.cos(t), w = b * Math.sin(t); return [d.at[0] + u * c - w * s, d.y + h, d.at[1] + u * s + w * c] }
const wide = (d: DomeR, h: number) => Math.sqrt(Math.max(0, 1 - (h / d.close) ** 2))
/** Outline of the glass at its foot, for shadows and collisions. */
export const foot = (d: DomeR, n = 28, grow = 0): P2[] => Array.from({ length: n }, (_, i) => { const q = on(d, d.a + grow, d.b + grow, 0, -i / n * TAU); return [q[0], q[2]] as P2 })
const sub = (p: V3, q: V3): V3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], cross = (p: V3, q: V3): V3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], unit = (p: V3): V3 => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l] }, plus = (p: V3, q: V3, f: number): V3 => [p[0] + q[0] * f, p[1] + q[1] * f, p[2] + q[2] * f]
/** Flat band of width w from p to q that looks along n, lifted by `up`. */
function band(m: Mesher, p: V3, q: V3, n: V3, w: number, up: number) { const s = unit(cross(sub(q, p), n)), a = plus(p, n, up), b = plus(q, n, up); m.quad(plus(a, s, -w / 2), plus(a, s, w / 2), plus(b, s, w / 2), plus(b, s, -w / 2)) }
/** One flat pane: outer normal a hair off true, as real panes are, so that the sky breaks up from one to the next. */
function pane(m: Mesher, a: V3, b: V3, c: V3, e: V3, u: number, v: number, du: number, wob: number, r: number) {
  const n0 = unit(cross(sub(c, a), sub(e, b))), t = unit(cross([0, 1, 0], n0)), n = unit([n0[0] + t[0] * wob * (r - 0.5), n0[1] + wob * (r * 7 % 1 - 0.5), n0[2] + t[2] * wob * (r - 0.5)])
  const A = m.v(a[0], a[1], a[2], n[0], n[1], n[2], u, v), B = m.v(b[0], b[1], b[2], n[0], n[1], n[2], u + du, v), C = m.v(c[0], c[1], c[2], n[0], n[1], n[2], u + du, v + 1), E = m.v(e[0], e[1], e[2], n[0], n[1], n[2], u, v + 1); m.tri(A, B, C).tri(A, C, E)
}
const GLASS = 0x629f97, TUBE = 0xc3dcd6, WHITE = 0xecebe6
export function dome(k: K, d: DomeR) {
  const m = k.m, far = k.lv === FAR, n = far ? 22 : d.bays * 2, T = shares(d.a, d.b, n), H = d.rings, R = H.length, tt = wide(d, H[R - 1]), out = (t: number, h: number): V3 => { const c = Math.cos(d.axis * Math.PI / 180), s = Math.sin(d.axis * Math.PI / 180), w = wide(d, h), u = w * Math.cos(t) / d.a, v = w * Math.sin(t) / d.b; return unit([u * c - v * s, h / d.close / d.close, u * s + v * c]) }
  const P = (h: number, i: number) => on(d, d.a * wide(d, h), d.b * wide(d, h), h, T[(i % n + n) % n] + (i >= n ? TAU : 0)), J = shares(d.a, d.b, d.bays * 2), node = (h: number, j: number) => on(d, d.a * wide(d, h), d.b * wide(d, h), h, J[(j % (d.bays * 2) + d.bays * 2) % (d.bays * 2)]), nn = (h: number, j: number) => out(J[(j % (d.bays * 2) + d.bays * 2) % (d.bays * 2)], h)
  if (far || k.lv === BASE) {
    for (let r = 0; r + 1 < R; r++) {
      m.glass(GLASS, r ? 0.5 : 0.42, k.lit, k.seed + r * 17, { rooms: r ? ROOMS.office : ROOMS.lobby, spandrel: r + 2 < R ? 0.13 : 0.3, joints: far ? 0 : 1 })
      for (let i = 0; i < n; i++) pane(m, P(H[r], i + 1), P(H[r], i), P(H[r + 1], i), P(H[r + 1], i + 1), (n - i - 1) * (far ? 3 : 1), r, far ? 3 : 1, far ? 0 : 0.028, rnd(k.seed, 900 + r, i))
    }
    crownOf(k, d, tt, far)
  }
  if (k.lv === BASE) {
    // The zigzag stands close behind the panes; the glass is drawn as a closed skin, so it lies a finger's width over it, tinted by the glass.
    solid(k, TUBE, 0.35, 0, { age: 0.05 }); const N = d.bays * 2
    for (let r = 0; r + 2 < R; r++) for (let j = r % 2 ? 0 : 1; j < N; j += 2) for (const e of [-1, 1]) band(m, node(H[r], j), node(H[r + 1], j + e), nn((H[r] + H[r + 1]) / 2, j), 0.17, 0.05)
    for (let r = 1; r + 1 < R; r++) for (let j = 0; j < N; j += 2) band(m, node(H[r], j + 2), node(H[r], j), nn(H[r], j + 1), 0.13, 0.055)
    solid(k, 0x25393a, 0.5, 0, { age: 0.2 }); for (let r = 1; r + 1 < R; r++) for (let j = 0; j < N; j += 2) band(m, node(H[r] - 0.3, j + 2), node(H[r] - 0.3, j), nn(H[r], j + 1), 0.34, 0.03)
  }
  if (k.lv === NEAR) {
    // Clamping bars between two rows of panes, a stainless kerb at the foot, drip edge under the rim.
    metal(k, 0x6d8480); for (let r = 0; r + 2 < R; r++) { const h = (H[r] + H[r + 1]) / 2; for (let i = 0; i < n; i++) band(m, P(h, i + 1), P(h, i), out((T[i] + T[i + 1]) / 2, h), 0.045, 0.028) }
    metal(k, 0xb4babb); for (let i = 0; i < n; i++) { const a = P(0, i + 1), b = P(0, i), o = out((T[i] + T[i + 1]) / 2, 0), f = (q: V3, u: number, y: number): V3 => [q[0] + o[0] * u, q[1] + y, q[2] + o[2] * u]; m.quad(f(a, 0.1, 0), f(b, 0.1, 0), f(b, 0.1, 0.24), f(a, 0.1, 0.24)); m.quad(f(a, 0.1, 0.24), f(b, 0.1, 0.24), f(b, -0.02, 0.24), f(a, -0.02, 0.24)) }
  }
  if (k.lv === CLOSE) { // Round plates where the tubes meet, four clamps on every pane joint of the storeys within reach.
    solid(k, TUBE, 0.35, 0, { age: 0.05 }); for (let r = 0; r + 2 < R; r++) for (let j = r % 2 ? 0 : 1; j < d.bays * 2; j += 2) { const c = node(H[r], j), o = nn(H[r], j), s = unit(cross([0, 1, 0], o)), u = cross(o, s), q = (i: number): V3 => plus(plus(plus(c, o, 0.062), s, Math.cos(i * TAU / 10) * 0.2), u, Math.sin(i * TAU / 10) * 0.2), M0 = m.v(...plus(c, o, 0.062), ...o, 0, 0), V = Array.from({ length: 10 }, (_, i) => m.v(...q(i), ...o, 0, 0)); for (let i = 0; i < 10; i++) m.tri(M0, V[i], V[(i + 1) % 10]) }
    metal(k, 0x9aa5a5); for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const h = (H[r] + H[r + 1]) / 2, c = P(h, i), o = out(T[i], h); band(m, plus(c, [0, 1, 0], -0.09), plus(c, [0, 1, 0], 0.09), o, 0.18, 0.04) }
  }
  for (const [deg, w] of d.doors ?? []) door(k, d, deg, w)
  deck(k, d); if (d.tents) tents(k, d, d.tents)
}
/** White rim, two rows of open tubes with panels under them, flat oval roof. */
function crownOf(k: K, d: DomeR, tt: number, far: boolean) {
  const m = k.m, H = d.rings[d.rings.length - 1], n = far ? 22 : d.bays * 2, O: [number, number, number][] = [[H, d.a * tt, d.b * tt], d.mid, d.roof], T = O.map(o => shares(o[1], o[2], n)), at = (r: number, i: number, dy = 0, grow = 0): V3 => on(d, O[r][1] + grow, O[r][2] + grow, O[r][0] + dy, T[r][(i % n + n) % n])
  // Under the tubes: pale panels in the lower row, dark glass in the upper one.
  for (const [r, col] of [[0, far ? 0xc6c5bc : 0xa8a59a], [1, far ? 0x9fa6a1 : 0x67726f]] as const) { solid(k, col, 0.7, 0, { age: 0.5 }); for (let i = 0; i < n; i++) m.quad(at(r, i + 1, -0.18), at(r, i, -0.18), at(r + 1, i, -0.18), at(r + 1, i + 1, -0.18)) }
  solid(k, WHITE, 0.55, 0, { age: 0.35 }); for (let i = 0; i < n; i++) { const a = at(0, i + 1, -0.12, 0.12), b = at(0, i, -0.12, 0.12), c = at(0, i, 0.28, 0.12), e = at(0, i + 1, 0.28, 0.12); m.quad(a, b, c, e); m.quad(e, c, at(0, i, 0.28, -0.35), at(0, i + 1, 0.28, -0.35)) }
  if (!far) {
    const tube = (p: V3, q: V3) => m.bar(p, q, 0.11, 0.11, 5); for (let i = 0; i < n; i += 2) { for (const e of [-1, 1]) { tube(at(0, i + 1, 0.05), at(1, i + 1 + e, 0.05)); tube(at(1, i, 0.05), at(2, i + e, 0.1)) } tube(at(1, i, 0.05), at(1, i + 2, 0.05)) }
    for (let i = 0; i < n; i++) m.quad(at(2, i + 1, -0.15, 0.12), at(2, i, -0.15, 0.12), at(2, i, 0.16, 0.12), at(2, i + 1, 0.16, 0.12))
  }
  solid(k, 0xc9bda6, 0.9, 0, { tex: k.tex.concrete ?? 0, age: 0.6 }); cap(m, Array.from({ length: n }, (_, i) => { const q = at(2, -i, 0, 0.12); return [q[0], q[2]] as P2 }), d.y + d.roof[0] + 0.16)
}
/** Glass doors in a steel frame that stands a little out of the sloping skin. */
function door(k: K, d: DomeR, deg: number, w: number) {
  if (k.lv === FAR) return; const t = deg * Math.PI / 180, p = on(d, d.a, d.b, 0, t), c = Math.cos(d.axis * Math.PI / 180), s = Math.sin(d.axis * Math.PI / 180), u = Math.cos(t) / d.a, v = Math.sin(t) / d.b, nx = u * c - v * s, nz = u * s + v * c, l = Math.hypot(nx, nz), m = k.m, h = 3
  m.push().move(p[0], p[1], p[2]).turn(Math.atan2(nx / l, -nz / l) * 180 / Math.PI + 180) // outwards is now +z
  if (k.lv === BASE) { m.glass(0x33443f, 0.3, 0.9, k.seed, { rooms: ROOMS.lobby, spandrel: 0, joints: 1 }); m.quad([-w / 2, 0, 0.6], [w / 2, 0, 0.6], [w / 2, h, 0.6], [-w / 2, h, 0.6], 0, 0, Math.round(w / 1.1), 1); solid(k, 0xdfe3e1, 0.4, 0, { age: 0.2 }); for (const e of [-1, 1]) m.box(e * (w / 2 + 0.09), 0, 0.05, 0.18, h + 0.2, 1.3); m.box(0, h, 0.25, w + 0.5, 0.2, 1.9, '') }
  if (k.lv === NEAR) { metal(k, 0xa9b1b1); const c1 = Math.round(w / 1.1); for (let i = 1; i < c1; i++) m.box(-w / 2 + i * w / c1, 0, 0.62, 0.06, h, 0.06); m.box(0, 2.3, 0.62, w, 0.07, 0.06, ''); k.m.look({ col: 0xfff0d8, rough: 0.5, glow: 0.8 }); for (const e of [-0.25, 0.25]) m.box(e * w, h - 0.03, 0.85, 0.16, 0.035, 0.16, 't') }
  if (k.lv === CLOSE) { metal(k, 0xcdd2d2); const c1 = Math.round(w / 1.1); for (let i = 0; i < c1; i++) { const x = -w / 2 + (i + (i % 2 ? 0.12 : 0.88)) * w / c1; m.bar([x, 0.75, 0.7], [x, 1.55, 0.7], 0.017, 0.017, 6) } solid(k, 0x4a4744, 0.95); m.box(0, 0.002, 1.5, w * 0.8, 0.014, 1.3) }
  m.pop()
}
/** Paving, retaining wall down to the ground, parapet with coping, hedge behind it, globe lamps. */
function deck(k: K, d: DomeR) {
  const m = k.m, g = ring(clean(d.deck)), low = (R: Run) => { let y = 1e9; for (let s = 0; s <= R.L + 0.1; s += Math.max(1, R.L / 6)) { const q = R.segs.find(v => s <= v.s + v.L + 1e-6) ?? R.segs[R.segs.length - 1], t = Math.min(q.L, s - q.s); y = Math.min(y, k.gy(q.ax + q.dx * t, q.az + q.dz * t)) } return y - 0.6 }, high = 0.85
  if (k.lv === FAR || k.lv === BASE) {
    solid(k, 0xa19d93, 0.85, 0, { tex: k.lv === FAR ? 0 : k.tex.ceramic_tile ?? 0, age: 0.6 }); cap(m, d.deck, d.y)
    for (const R of g.runs) { clad(k, 0xe7e5de, 'plaster', k.lv === FAR ? { tex: 0 } : { age: 0.7 }); face(m, R, 0, R.L, Math.min(d.y - 0.1, low(R)), d.y + high, 0, d.y + high); if (k.lv === BASE) { face(m, R, 0, R.L, d.y, d.y + high, -0.2, 99, 0, 0, 1, 1, true); rail(m, R, 0, R.L, d.y + high, d.y + high + 0.08, -0.25, 0.05); face(m, R, 0, R.L, d.y + high, d.y + high + 0.08, -0.25, 99, 0, 0, 1, 1, true) } }
    if (k.lv === BASE) { const N = 40, p = foot(d, N, 1.35), q = foot(d, N, 0.1), Y = d.y + 0.03; solid(k, 0xdedad0, 0.7, 0, { age: 0.4 }); for (let i = 0; i < N; i++) { const j = (i + 1) % N; m.quad([p[j][0], Y, p[j][1]], [q[j][0], Y, q[j][1]], [q[i][0], Y, q[i][1]], [p[i][0], Y, p[i][1]]) } }
  }
  if (k.lv === NEAR || k.lv === CLOSE) for (const R of g.runs) {
    if (R.L > 3) hedge(k, R, 0.6, R.L - 0.6, d.y, 0.95, -1.35, -0.4, R.id * 3.7 + 1, 0x5d6d33, { step: 1.1, leaves: k.lv === CLOSE }); if (k.lv === CLOSE) continue
    clad(k, 0xc9c5ba, 'concrete', { tex: 0 }); rail(m, R, 0.2, R.L - 0.2, d.y, d.y + 0.16, -1.6, -1.48, true); face(m, R, 0.2, R.L - 0.2, d.y, d.y + 0.16, -1.6, 99, 0, 0, 1, 1, true); const c = Math.floor(R.L / 7)
    for (let i = 0; i < c; i++) { const s = (i + 0.5) * R.L / c, q = R.segs.find(v => s <= v.s + v.L + 1e-6) ?? R.segs[0], t = s - q.s, x = q.ax + q.dx * t - q.nx * 0.1, z = q.az + q.dz * t - q.nz * 0.1, y = d.y + high + 0.08; metal(k, 0x5c6162); m.bar([x, y, z], [x, y + 0.14, z], 0.07, 0.05, 6); m.look({ col: 0xf6f2e6, rough: 0.35, glow: 0.85, age: 0.1 }); m.lathe(x, y + 0.12, z, [[0.04, 0], [0.17, 0.08], [0.21, 0.2], [0.17, 0.33], [0.01, 0.41]], 8) }
  }
}
/** Four membranes in a row, each hung by its tip from a mast that bends over it like a walking stick. */
function tents(k: K, d: DomeR, q: NonNullable<DomeR['tents']>) {
  if (k.lv > NEAR) return; const m = k.m, L = Math.hypot(q.to[0] - q.from[0], q.to[1] - q.from[1]), ex = (q.to[0] - q.from[0]) / L, ez = (q.to[1] - q.from[1]) / L, side = (d.at[0] - q.from[0]) * -ez + (d.at[1] - q.from[1]) * ex > 0 ? 1 : -1, px = -ez * side, pz = ex * side, pitch = L / (q.n - 1), low = q.tip - 1.75
  for (let i = 0; i < q.n; i++) {
    const fx = q.from[0] + ex * pitch * i, fz = q.from[1] + ez * pitch * i, X = (u: number, w: number) => fx + ex * u + px * (q.reach + w), Z = (u: number, w: number) => fz + ez * u + pz * (q.reach + w), hu = pitch / 2, hw = q.half, W = (u: number, y: number, w: number): V3 => [X(u, w), d.y + y, Z(u, w)]
    if (k.lv === NEAR) { // foot plate, collar at the tip, stays and posts at the outer corners
      metal(k, 0xc9cdcc); m.bar([fx, d.y, fz], [fx, d.y + 0.05, fz], 0.26, 0.26, 10, true); m.bar(W(0, q.tip - 0.14, 0), W(0, q.tip + 0.06, 0), 0.17, 0.12, 8, true); for (const u of i === q.n - 1 ? [-hu, hu] : [-hu]) for (const w of [-hw, hw]) { m.bar(W(u * 1.02, 0, w * 1.02), W(u, low + 0.04, w), 0.045, 0.045, 6); m.bar(W(u * 1.02, 0, w * 1.02), W(u * 1.02, 0.03, w * 1.02), 0.12, 0.12, 8, true) } continue
    }
    solid(k, 0xf0efea, 0.4, 0, { age: 0.15 }); const s = k.lv === FAR ? 4 : 7, r = q.reach / 2, c = q.shoulder, up = q.top - c, A = Array.from({ length: s + 1 }, (_, j) => { const t = j / s * Math.PI; return [fx + px * (r - r * Math.cos(t)), d.y + c + up * Math.sin(t) - (j === s ? c - q.tip : 0), fz + pz * (r - r * Math.cos(t))] as V3 }), S = k.lv === FAR ? 3 : 7, rad = k.lv === FAR ? 0.13 : 0.11
    m.bar([fx, d.y, fz], A[0], rad, rad, S); for (let j = 0; j < s; j++) m.bar(A[j], A[j + 1], rad, rad, S); if (k.lv === BASE) m.bar(plus(A[0], [0, 1, 0], -0.1), W(0, c - 0.05, 0), 0.05, 0.05, 5)
    // The skin: steep at the tip, flat at the rim, edges drawn in between the corners.
    const N = k.lv === FAR ? 8 : 16, rows = k.lv === FAR ? [0, 1] : [0, 0.25, 0.6, 1], at = (g: number, j: number): V3 => { const t = j / N * TAU, cx = Math.cos(t), cz = Math.sin(t), f = 1 / Math.max(Math.abs(cx), Math.abs(cz)), e = 1 - Math.min(1, (f - 1) / 0.414), pull = 1 - 0.1 * e * g, y = low + 0.42 * e * g + (q.tip - low) * (1 - g) ** 2.1; return W(cx * f * hu * g * pull, y, cz * f * hw * g * pull) }
    for (const under of [false, true]) { if (under && k.lv === FAR) break; m.look({ col: under ? 0xd9d6cc : 0xe9e5da, rough: 0.75, glow: 0.03, age: 0.3 }); for (let g = 0; g + 1 < rows.length; g++) for (let j = 0; j < N; j++) { const a = at(rows[g + 1], j), b = at(rows[g + 1], j + 1), c1 = at(rows[g], j + 1), e = at(rows[g], j), flip = side > 0 !== under; if (g === 0) { const v = [a, b, c1].map(o => under ? plus(o, [0, 1, 0], -0.02) : o), nrm = unit(cross(sub(v[1], v[0]), sub(v[2], v[0]))), f = flip ? 1 : -1, id = v.map(o => m.v(...o, nrm[0] * f, nrm[1] * f, nrm[2] * f, 0, 0)); if (flip) m.tri(id[0], id[1], id[2]); else m.tri(id[0], id[2], id[1]) } else { const o = (v: V3) => under ? plus(v, [0, 1, 0], -0.02) : v; if (flip) m.quad(o(a), o(b), o(c1), o(e)); else m.quad(o(b), o(a), o(e), o(c1)) } } }
  }
}
/** Closed shape for the sun. */
export function domeHull(m: Mesher, d: DomeR) {
  const n = 16, H = [-0.5, d.rings[2] ?? 6, d.rings[d.rings.length - 1]], P = (r: number, i: number) => on(d, d.a * wide(d, Math.max(0, H[r])) - 0.4, d.b * wide(d, Math.max(0, H[r])) - 0.4, H[r] - 0.2, i / n * TAU), t = on(d, 0, 0, d.roof[0] - 0.2, 0); m.look({ col: 0x808080 })
  for (let i = 0; i < n; i++) { for (let r = 0; r < 2; r++) m.quad(P(r, i + 1), P(r, i), P(r + 1, i), P(r + 1, i + 1)); m.quad(P(2, i + 1), P(2, i), t, t) }
  m.prism(d.deck, d.y - 3, d.y - 0.12); const q = d.tents; if (q) { const L = Math.hypot(q.to[0] - q.from[0], q.to[1] - q.from[1]), ex = (q.to[0] - q.from[0]) / L, ez = (q.to[1] - q.from[1]) / L, side = (d.at[0] - q.from[0]) * -ez + (d.at[1] - q.from[1]) * ex > 0 ? 1 : -1, h = L / (q.n - 1) / 2, c = (u: number, w: number): P2 => [q.from[0] + ex * u - ez * side * w, q.from[1] + ez * u + ex * side * w]; m.prism([c(-h, q.reach - q.half), c(L + h, q.reach - q.half), c(L + h, q.reach + q.half), c(-h, q.reach + q.half)], d.y + q.tip - 1.7, d.y + q.tip - 1.5) }
}
/** Collision: the glass, the parapet round the deck, the masts. Six numbers each, as in kit.ts. */
export function domeWalls(d: DomeR, low: number): number[] {
  const o: number[] = [], loop = (q: readonly P2[], a: number, b: number) => { for (let i = 0; i < q.length; i++) { const s = q[i], e = q[(i + 1) % q.length]; o.push(s[0], s[1], e[0], e[1], a, b) } }; loop(foot(d, 28, 0.1), low, d.y + d.roof[0]); loop(d.deck, low, d.y + 0.95)
  const q = d.tents; if (q) for (let i = 0; i < q.n; i++) { const f = i / (q.n - 1); o.push(q.from[0] + (q.to[0] - q.from[0]) * f, q.from[1] + (q.to[1] - q.from[1]) * f, NaN, 0.14, d.y, d.y + q.shoulder) } return o
}
