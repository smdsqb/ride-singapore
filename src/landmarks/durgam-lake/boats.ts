import { BUCKET, PATTERN, ROOMS, type Look, type Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { words } from '../../build/letters'
import { grid, mix, rnd } from './kit'
/** Boats of the lake. Every one lies in its own frame: bow to -z, water line at y = 0, middle at the origin. */
const GRP = (col: number, more: Look = {}): Look => ({ tex: TEX.plaster_clean, col, rough: 0.35, bump: 0.15, age: 0.5, ...more })
/** Open shell of a boat: skin, inside and rim. `full` 0 sharp .. 1 blunt bow, `rise` how much the bow climbs, `band` colours the lower part. */
export function hull(m: Mesher, L: number, B: number, H: number, D: number, o: { out: number; low?: number; inn?: number; rise?: number; full?: number; stern?: number; floor?: number; n?: number; bandY?: number }) {
  const n = o.n ?? 9, half = (t: number) => B / 2 * Math.min(1, (o.stern ?? 0.82) + t * 0.9) * (1 - Math.max(0, (t - 0.5) / 0.5) ** (1.6 + 2.4 * (o.full ?? 0.3))), up = (t: number) => H + (o.rise ?? 0.25) * Math.max(0, (t - 0.35) / 0.65) ** 2
  const S: P2[] = [[-1, 1], [-0.97, 0.55], [-0.9, 0.12], [-0.6, -0.65], [0, -1], [0.6, -0.65], [0.9, 0.12], [0.97, 0.55], [1, 1]], by = o.bandY ?? 0.12
  const rows = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, w = Math.max(0.03, half(t)), h = up(t), k = D * (1 - 0.75 * Math.max(0, (t - 0.55) / 0.45) ** 2); return S.map(([x, y]): V3 => [x * w, y > 0 ? y * h : y * k, L / 2 - L * t]) })
  // Rows run to the bow, columns from port over the keel to starboard: that looks inwards, so it is turned round.
  grid(m, rows, { flip: true, look: (_, j) => m.look(GRP(o.low !== undefined && S[j][1] < by + 0.01 ? o.low : o.out)) }); if (o.low !== undefined) for (const s of [0, 8]) { const at = (i: number, y: number): V3 => { const a = rows[i][s], b = rows[i][s ? 6 : 2], f = (y - b[1]) / (a[1] - b[1]); return [b[0] + (a[0] - b[0]) * f + (s ? 0.012 : -0.012), y, a[2]] }; m.look(GRP(o.low)); for (let i = 0; i < n; i++) { const a = at(i, 0.1), b = at(i + 1, 0.1), c = at(i + 1, by + 0.1), d = at(i, by + 0.1); s ? m.quad(a, b, c, d) : m.quad(b, a, d, c) } }
  m.look(GRP(o.out)); { const r = rows[0]; for (let j = 0; j < 4; j++) m.quad(r[j], r[j + 1], r[7 - j], r[8 - j]) } // stern board
  const f = o.floor ?? 0.08, inn = rows.map((r, i) => { const w = Math.max(0.01, r[8][0] - 0.09), h = r[0][1]; return ([[-w, h], [-w * 0.94, Math.min(h, f + 0.1)], [-w * 0.8, f], [w * 0.8, f], [w * 0.94, Math.min(h, f + 0.1)], [w, h]] as P2[]).map(([x, y]): V3 => [x, y, r[0][2] + (i === 0 ? -0.08 : i === n ? 0.1 : 0)]) })
  m.look(GRP(o.inn ?? 0xd9d8cf, { age: 0.8 })); grid(m, inn, {}); { const r = inn[0]; m.quad(r[5], r[0], r[2], r[3]) } m.look(GRP(o.out, { rough: 0.3 })); for (let i = 0; i < n; i++) for (const [a, b] of [[0, 0], [8, 5]] as const) { const p = rows[i][a], q = rows[i + 1][a], r = inn[i + 1][b], s = inn[i][b]; a ? m.quad(p, q, r, s) : m.quad(s, r, q, p) }
  return { half, up }
}
type P2 = readonly [number, number]
const steel = (col = 0xc9cccb): Look => ({ col, rough: 0.35, metal: 0.7 })
/** Fibreglass speedboat with windscreen, seats and outboard motor; the name of the operator on both sides. */
export function speedboat(m: Mesher, low = 0x2f8f6f, close = true) {
  hull(m, 6.8, 2.1, 0.72, 0.25, { out: 0xeceae2, low, rise: 0.22, full: 0.35, stern: 0.9, bandY: 0.3 }); m.look(GRP(0xe6e4dc)); m.quad([-0.86, 0.76, -0.9], [0.86, 0.76, -0.9], [0.28, 0.93, -2.9], [-0.28, 0.93, -2.9])
  m.look({ col: 0x29343a, rough: 0.12, metal: 0.1 }).quad([-0.82, 0.78, -0.86], [0.82, 0.78, -0.86], [0.7, 1.16, -0.52], [-0.7, 1.16, -0.52]).quad([0.82, 0.78, -0.86], [-0.82, 0.78, -0.86], [-0.7, 1.16, -0.52], [0.7, 1.16, -0.52]); m.look(steel()).bar([-0.7, 1.17, -0.52], [0.7, 1.17, -0.52], 0.02, 0.02, 4)
  for (const z of [0.1, 1.3]) { m.look({ tex: TEX.fabric, col: 0x35506b }).box(0, 0.1, z, 1.35, 0.34, 0.46).box(0, 0.42, z + 0.24, 1.35, 0.36, 0.1) } m.look({ col: 0x1d2022, rough: 0.4 }).box(0, 0.45, 3.58, 0.42, 0.62, 0.42).box(0, -0.35, 3.52, 0.14, 0.85, 0.24); m.look({ col: 0xb0342b, rough: 0.4 }).box(0, 0.98, 3.57, 0.43, 0.07, 0.43)
  if (close) for (const s of [1, -1]) { m.push().move(s * 0.975, 0.5, 0.35).turn(s > 0 ? -90 : 90); m.look({ col: 0x244f9e, rough: 0.5 }); words(m, 'TELANGANA TOURISM', 0, 0, 0.0, 0.13, { mid: true }); m.pop() }
}
/** Pedal boat for four: two seats, bonnet, wheel box; sun roof only if asked. */
export function pedalBoat(m: Mesher, col: number, roof = 0) {
  hull(m, 2.9, 1.7, 0.42, 0.18, { out: 0xe9e7de, low: col, rise: 0.1, full: 0.75, stern: 0.95, n: 6, floor: 0.14 }); m.look(GRP(col)).box(0, 0.36, -0.95, 1.3, 0.26, 0.55).box(0, 0.4, 1.08, 1.5, 0.2, 0.6)
  for (const x of [-0.4, 0.4]) { m.look(GRP(mix(col, 0xffffff, 0.2))).box(x, 0.18, 0.2, 0.62, 0.28, 0.5).box(x, 0.4, 0.5, 0.62, 0.5, 0.12) } m.look({ col: 0x2b2e30, rough: 0.6 }).bar([0, 0.55, -0.55], [0, 0.78, -0.35], 0.025, 0.025, 4).box(0, 0.16, -0.35, 1.0, 0.06, 0.1)
  if (roof) { m.look(steel(0xd8d8d2)); for (const x of [-0.72, 0.72]) for (const z of [-0.6, 0.9]) m.bar([x, 0.4, z], [x * 0.95, 1.75, z], 0.022, 0.022, 4); m.look({ tex: TEX.fabric, col: roof, rough: 0.8 }); const R: V3[][] = [-0.95, 0, 1.2].map(z => [-0.95, -0.5, 0, 0.5, 0.95].map((x): V3 => [x, 1.94 - 0.24 * x * x, z])); grid(m, R.slice().reverse()); grid(m, R.slice().reverse().map(r => r.map((q): V3 => [q[0], q[1] - 0.02, q[2]])), { flip: true }) }
}
/** Motor boat with a flat sun roof on four posts, as they lie in a row by the east pier. */
export function coveredBoat(m: Mesher, roof = 0xe9e9e4, low = 0x2d5f94) {
  hull(m, 5.2, 1.9, 0.62, 0.22, { out: 0xe4e3dc, low, rise: 0.2, full: 0.35, stern: 0.9, n: 6 }); m.look(steel()); for (const x of [-0.75, 0.75]) for (const z of [-1, 1.7]) m.bar([x, 0.5, z], [x, 1.95, z], 0.025, 0.025, 4); m.look(GRP(roof)).box(0, 1.93, 0.35, 1.95, 0.07, 3.4, ''); for (const z of [-0.5, 0.5, 1.5]) m.look({ tex: TEX.plywood, col: 0x8a7a63 }).box(0, 0.38, z, 1.5, 0.05, 0.3, '')
  m.look({ col: 0x202325, rough: 0.4 }).box(0, 0.4, 2.72, 0.36, 0.55, 0.36).box(0, -0.3, 2.68, 0.12, 0.75, 0.2)
}
/** Small sailing dinghy: bright sail, thin mast. */
export function dinghy(m: Mesher, sail: number) {
  hull(m, 3.6, 1.35, 0.42, 0.15, { out: 0xefeee8, rise: 0.12, full: 0.45, n: 6 }); m.look(steel()).bar([0, 0.1, -0.6], [0, 4.9, -0.5], 0.035, 0.02, 5).bar([0, 0.75, -0.55], [0.55, 0.78, 1.5], 0.022, 0.022, 4)
  const R: V3[][] = [0, 0.25, 0.5, 0.75, 1].map(v => [0, 0.35, 0.7, 1].map((u): V3 => { const w = 1 - v; return [0.55 * u * w + 0.22 * Math.sin(u * 3.14) * (1 - v * 0.6), 0.85 + v * 3.9, -0.55 + 2 * u * w] })); m.look({ tex: TEX.fabric, col: sail, rough: 0.7, bump: 0.3 }); grid(m, R); grid(m, R, { flip: true })
}
/**
 * A flat work boat upside down on tyres: broad flat bottom with two skids, sides that lean out to the gunwale, red inside, square stern and a blunt bow that sweeps
 * down. Shape from a_jetty_in_durgam_cheruvu_hyderabad.jpg. Stern at +z.
 */
export function upturned(m: Mesher, L: number, B: number, col: number, edge: number) {
  const n = 10, T = 0.34, rows = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, e = Math.max(0, (t - 0.72) / 0.28), b = B / 2 * (0.94 + 0.06 * Math.min(1, t * 4)) * (1 - 0.62 * e ** 2.4), f = b * (0.76 - 0.1 * e), h = T + 0.86 - 0.42 * e ** 2; return [[-b, T], [-f - 0.03, h - 0.07], [-f + 0.06, h], [f - 0.06, h], [f + 0.03, h - 0.07], [b, T]].map(([x, y]): V3 => [x, y + 0.1 * e, L / 2 - L * t]) })
  const face = (a: V3, b: V3, c: V3, d: V3, q: number) => m.look(GRP(q, { age: 0.75 })).quad(a, b, c, d); for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) face(rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j], j === 2 ? 0xe2e0d8 : col)
  const end = (r: V3[], bow: boolean) => { m.look(GRP(bow ? col : 0xe4e2da, { age: 0.75 })); for (const [a, b, c, d] of [[0, 5, 4, 1], [1, 4, 3, 2]]) bow ? m.quad(r[b], r[a], r[d], r[c]) : m.quad(r[a], r[b], r[c], r[d]) }; end(rows[0], false); end(rows[n], true)
  for (const s of [0, 5]) for (let i = 0; i < n; i++) { const a = rows[i][s], b = rows[i + 1][s], k = s ? 0.035 : -0.035, lo = (p: V3, y: number, o = k): V3 => [p[0] + o, p[1] + y, p[2]]; m.look(GRP(edge)); s ? m.quad(lo(a, -0.17, -0.02), lo(b, -0.17, -0.02), lo(b, 0.05), lo(a, 0.05)) : m.quad(lo(b, -0.17, 0.02), lo(a, -0.17, 0.02), lo(a, 0.05), lo(b, 0.05)); m.look(GRP(0x3a4256)); s ? m.quad(lo(a, 0.03, 0.045), lo(b, 0.03, 0.045), lo(b, 0.09, 0.03), lo(a, 0.09, 0.03)) : m.quad(lo(b, 0.03, -0.045), lo(a, 0.03, -0.045), lo(a, 0.09, -0.03), lo(b, 0.09, -0.03)) }
  m.look(GRP(0xd3d1c8)); for (const x of [-0.38, 0.38]) for (let i = 0; i < 8; i++) { const y = (k: number) => rows[k][2][1] + 0.05, a: V3 = [x, y(i), rows[i][2][2]], b: V3 = [x, y(i + 1), rows[i + 1][2][2]], w = 0.05; m.quad([a[0] - w, a[1], a[2]], [a[0] + w, a[1], a[2]], [b[0] + w, b[1], b[2]], [b[0] - w, b[1], b[2]]).quad([a[0] + w, a[1] - 0.06, a[2]], [b[0] + w, b[1] - 0.06, b[2]], [b[0] + w, b[1], b[2]], [a[0] + w, a[1], a[2]]).quad([b[0] - w, b[1] - 0.06, b[2]], [a[0] - w, a[1] - 0.06, a[2]], [a[0] - w, a[1], a[2]], [b[0] - w, b[1], b[2]]) } // skids
  m.look({ col: 0x23211f, rough: 0.9 }); for (const [x, z] of [[B * 0.36, 1.5], [B * 0.4, -0.7], [-B * 0.4, 1.9], [-B * 0.36, -1.4]]) m.lathe(x, -0.12, z, [[0.18, 0.02], [0.33, 0], [0.37, 0.12], [0.33, 0.24], [0.18, 0.22]], 12) // tyres
}
/**
 * The white houseboat, 20.8 m: two hulls with raised bows, open deck behind, cabin with one porch opening, two windows with blinds, the door, two open windows and a
 * small one, a flat grey roof that reaches over the foredeck on rusty posts. Counted in a_jetty_in_durgam_cheruvu_hyderabad.jpg.
 */
export function houseboat(m: Mesher, fine: boolean) {
  const W = 4.6, Z0 = 10.4, Z1 = -10.4, H = 1.05, white = GRP(0xe7e6df, { age: 0.75 }), cab0 = 6.6, cab1 = -7.6, hw = 2.05, top = 3.35
  m.look(white).box(0, -0.35, 1.6, W, H + 0.35, 17.6, 'bt'); m.look({ tex: TEX.concrete, col: 0xa7a59c }).box(0, H, 1.6, W, 0.04, 17.6, 'b'); m.look(GRP(0x2467a6)); for (const s of [1, -1]) { const x = s * (W / 2 + 0.012); s > 0 ? m.quad([x, -0.1, Z0], [x, -0.1, -7.2], [x, 0.2, -7.2], [x, 0.2, Z0]) : m.quad([x, -0.1, -7.2], [x, -0.1, Z0], [x, 0.2, Z0], [x, 0.2, -7.2]) } m.quad([-W / 2, -0.1, Z0 + 0.012], [W / 2, -0.1, Z0 + 0.012], [W / 2, 0.2, Z0 + 0.012], [-W / 2, 0.2, Z0 + 0.012])
  for (const x of [-1.45, 1.45]) { m.look(white); const b = 0.82, a: V3 = [x - b, -0.35, -7.2], c: V3 = [x + b, -0.35, -7.2], d: V3 = [x, 0.15, Z1], A: V3 = [x - b, H, -7.2], C: V3 = [x + b, H, -7.2], D: V3 = [x, H + 0.75, Z1 - 0.5]; m.quad(d, a, A, D).quad(c, d, D, C).quad(A, C, D, D) } // raised bows
  // cabin: walls as bands round the openings
  const O: [number, number, number][] = [[6.2, 4.5, 0], [4.25, 2.45, 1], [2.1, 0.3, 1], [-0.05, -1.05, 3], [-1.35, -3.3, 2], [-3.65, -5.5, 2], [-5.95, -7.15, 2]] // [stern edge, bow edge, kind] in z: 0 porch, 1 blind, 2 open, 3 door
  for (const s of [1, -1]) { const X = s * hw, q = (z0: number, z1: number, y0: number, y1: number, x = X) => s > 0 ? m.quad([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]) : m.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1])
    let z = cab0; for (const [a, b, k] of O) { const lo = k === 3 ? H + 0.05 : H + 0.95, hi = 3.0; m.look(white); q(z, a, H, top); q(a, b, H, lo); q(a, b, hi, top); z = b
      const x = X - s * 0.12; if (k === 1) m.look({ tex: TEX.fabric, col: 0xb8b2a4, rough: 0.9 }); else m.look({ col: k === 3 ? 0x2b2723 : 0x23282a, rough: k === 3 ? 0.8 : 0.25 }); q(a, b, lo, hi, x); m.look(white); for (const [e, f] of [[a, 1], [b, -1]] as const) { const A: V3 = [X, lo, e], B: V3 = [x, lo, e], C: V3 = [x, hi, e], D: V3 = [X, hi, e]; (f > 0) === (s > 0) ? m.quad(A, B, C, D) : m.quad(B, A, D, C) } m.box(X + s * 0.02, lo - 0.06, (a + b) / 2, 0.1, 0.06, a - b + 0.16, '')
      if (fine) { m.look({ col: 0xd7d5cc, rough: 0.5 }).box(X, hi, (a + b) / 2, 0.09, 0.07, a - b + 0.14, ''); if (k === 1) m.box(X - s * 0.06, lo, (a + b) / 2, 0.05, hi - lo, 0.05, '') ; if (k === 3) { m.look({ col: 0x6b4c36, rough: 0.7 }).box(X - s * 0.1, lo, b + 0.12, 0.06, hi - lo, 0.1, '') } } }
    m.look(white); q(z, cab1, H, top) }
  for (const [z, s] of [[cab0, 1], [cab1, -1]] as const) { m.look(white); const w = hw, y0 = H; s > 0 ? m.quad([-w, y0, z], [w, y0, z], [w, top, z], [-w, top, z]) : m.quad([w, y0, z], [-w, y0, z], [-w, top, z], [w, top, z]); m.look({ col: 0x24282a, rough: 0.4 }); s > 0 ? m.quad([-0.45, y0, z + 0.02], [0.45, y0, z + 0.02], [0.45, 3, z + 0.02], [-0.45, 3, z + 0.02]) : m.quad([0.45, y0, z - 0.02], [-0.45, y0, z - 0.02], [-0.45, 3, z - 0.02], [0.45, 3, z - 0.02]) }
  m.push().move(0, top, -1.2).tilt(-0.9); m.look({ tex: TEX.corrugated, col: 0x74787a, rough: 0.7, age: 0.7 }).box(0, 0, 0, W + 0.5, 0.1, 17.4, ''); m.look(white).box(0, -0.05, 0, W + 0.56, 0.1, 17.46, 'tb'); m.pop()
  m.look({ tex: TEX.rust, col: 0x7a4a32 }); for (const x of [-2.1, 2.1]) for (const z of [-8.7, -9.4]) m.bar([x, H, z], [x, top + 0.1, z], 0.045, 0.045, 5); m.look({ tex: PATTERN.bars, pitch: 0.35, fill: 0.12, col: 0xdad9d2 }, BUCKET.CUT); for (const x of [-W / 2 + 0.05, W / 2 - 0.05]) m.quad([x, H, Z0], [x, H, cab0], [x, H + 0.85, cab0], [x, H + 0.85, Z0])
  if (fine) { m.look({ col: 0x2f8f8a, rough: 0.5 }).box(1.6, H, -8, 0.5, 0.35, 0.4); m.look({ tex: TEX.plywood, col: 0x7d6a55 }).box(-0.8, H, -8.4, 1.2, 0.18, 0.7).box(-0.5, H + 0.18, -8.3, 0.9, 0.12, 0.5); m.look({ col: 0x3a3a38, rough: 0.8 }).lathe(2.38, 0.55, 3, [[0.34, -0.1], [0.4, 0], [0.34, 0.1]], 10).lathe(2.38, 0.55, -4, [[0.34, -0.1], [0.4, 0], [0.34, 0.1]], 10) }
}
/** Awning jetty: float with white posts, a blue striped roof edge and benches. L metres along z. */
export function coveredJetty(m: Mesher, L: number, W = 3.4, roof = 0x5a87ad) {
  m.look({ tex: TEX.concrete, col: 0x8d8a82 }).box(0, -0.25, 0, W, 0.62, L); m.look({ tex: TEX.plywood, col: 0x8a7d68, rough: 0.9 }).box(0, 0.37, 0, W - 0.1, 0.05, L - 0.1, 'b'); const n = Math.round(L / 2.6)
  for (let i = 0; i <= n; i++) for (const x of [-W / 2 + 0.12, W / 2 - 0.12]) m.look({ col: 0xe8e8e2, rough: 0.5 }).bar([x, 0.4, -L / 2 + 0.15 + (L - 0.3) * i / n], [x, 2.75, -L / 2 + 0.15 + (L - 0.3) * i / n], 0.05, 0.05, 6)
  m.look({ tex: TEX.corrugated, col: 0xc9ccca, rough: 0.6 }); const R: V3[][] = [L / 2 + 0.3, -L / 2 - 0.3].map(z => [-1, -0.5, 0, 0.5, 1].map((u): V3 => [u * (W / 2 + 0.35), 3.2 - 0.42 * u * u, z])); grid(m, R); m.look({ tex: TEX.corrugated, col: 0x9ba19f }); grid(m, R.map(r => r.map((q): V3 => [q[0], q[1] - 0.03, q[2]])), { flip: true })
  for (const x of [-1, 1]) for (let k = 0; k < Math.round(L / 0.7); k++) { m.look({ tex: TEX.fabric, col: k % 2 ? 0xe5e7e4 : roof }); const X = x * (W / 2 + 0.36), z0 = L / 2 + 0.3 - k * 0.7, z1 = z0 - 0.7; for (const f of [1, -1]) f * x > 0 ? m.quad([X, 2.45, z0], [X, 2.45, z1], [X, 2.8, z1], [X, 2.8, z0]) : m.quad([X, 2.45, z1], [X, 2.45, z0], [X, 2.8, z0], [X, 2.8, z1]) }
  m.look({ tex: TEX.plywood, col: 0x7c6b55 }).box(-W / 2 + 0.5, 0.8, 0, 0.42, 0.06, L * 0.8, '').box(-W / 2 + 0.5, 0.42, 0, 0.1, 0.38, L * 0.7)
}
/** Low working float of planks on drums. */
export function raft(m: Mesher, L: number, W: number, seed = 1) {
  for (let i = 0; i < Math.round(L / 0.32); i++) { const z = -L / 2 + 0.16 + i * 0.32; m.look({ tex: TEX.plywood, col: mix(0x5d5347, 0x8c8070, rnd(i + seed)), rough: 0.95 }).box(0.06 * (rnd(i * 3 + seed) - 0.5), 0.26, z, W * (0.96 + 0.05 * rnd(i + seed)), 0.05, 0.28, 'b') } m.look({ col: 0x27405f, rough: 0.6 }); for (const x of [-W * 0.36, W * 0.36]) for (let i = 0; i < Math.round(L / 1.2); i++) m.bar([x, 0.02, -L / 2 + 0.15 + i * 1.2], [x, 0.02, -L / 2 + 1.05 + i * 1.2], 0.26, 0.26, 7, true)
}
export { ROOMS }
