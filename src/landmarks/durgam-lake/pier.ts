import type { Mesher, V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { coveredBoat, hull, pedalBoat, raft, speedboat } from './boats'
import { skin, coast, type Edge, type Gr, grid, level, mast, mix, off, on, type P, pitching, rail, rnd, rubble, shoreBand, walk } from './kit'
/**
 * East pier under the bridge: teal boat shed 22 m long (ridge from (854.6, 675) to (851, 696), triangulated from the two aerials), the row of small motor boats
 * with white sun roofs on the north side, working floats, the stone slip south of the shed and the flood mast up the bank.
 * The mapped shore lies 22 to 25 m west of the real edge of the platform here (both aerials); the game follows the map, so boats and floats keep their
 * distance from the shed as far as the water allows and otherwise lie at the mapped edge.
 */
const ROUGH: P[] = [[826, 729], [831, 719], [830, 706], [820, 696], [814, 681], [812.5, 664], [812.5, 650], [815, 640], [822, 634], [838, 628.5], [852, 629], [866, 632.5], [885, 633], [897, 627]]
// The lake lies to the right of somebody who walks this line backwards, from the north-east round to the south.
export const line = (g: Gr) => coast(g, [...ROUGH].reverse(), 1.5, 9)
export const SHED = { x: 852.8, z: 685.5, h: 9.8, L: 22, W: 9.6 }
const part = (C: Edge[], a: number, b: number) => C.filter(e => e.d >= a && e.d <= b)
export function platform(m: Mesher, g: Gr) {
  const C = line(g), L = C[C.length - 1].d; m.look({ tex: TEX.concrete, col: 0xb3aea2, rough: 0.9, age: 0.8 }); shoreBand(m, g, part(C, 34, L - 30), [6.5, 6.2, 4.4, 2.6, 1.3, 0.55], [-0.06, 0, 0.004, 0.004, 0.004, 0.004]); m.look({ tex: TEX.concrete, col: 0x9d988c, rough: 0.9, age: 0.9 })
  grid(m, part(C, 34, L - 30).map(e => [0.55, 0.5, 0.35].map((o, i): V3 => { const p = off(e, o), q = off(e, 0.6), y = skin(g, ...q) + 0.004; return [p[0], [y, y - 0.05, level(g) - 0.9][i], p[1]] }))); rubble(m, g, part(C, 30, L - 26).map(e => off(e, -0.25)), { every: 1.5, wide: 1.1, r: 0.45, seed: 41, col: 0xa79f90 })
}
export function edge(m: Mesher, g: Gr) {
  const C = line(g), L = C[C.length - 1].d;
  // yellow and black edge stones, faded, and iron rings to tie up to
  for (const e of part(C, 40, L - 36)) { const k = Math.round(e.d / 1.5), p = off(e, 0.75), y = skin(g, ...p) + 0.004; m.look({ col: k % 2 ? 0xb99a35 : 0x4a4741, rough: 0.9, age: 0.9 }); const dx = -e.nz * 0.72, dz = e.nx * 0.72, u = e.nx * 0.13, v = e.nz * 0.13; m.quad([p[0] + dx - u, y + 0.012, p[1] + dz - v], [p[0] - dx - u, y + 0.012, p[1] - dz - v], [p[0] - dx + u, y + 0.012, p[1] - dz + v], [p[0] + dx + u, y + 0.012, p[1] + dz + v]); if (k % 5 === 0) { m.look({ tex: TEX.rust, col: 0x5b4334 }).lathe(p[0] + u * 4, y, p[1] + v * 4, [[0.1, 0], [0.1, 0.2], [0.16, 0.22], [0.16, 0.28], [0.01, 0.3]], 8) } }
}
export function slip(m: Mesher, g: Gr) { const C = line(g), L = C[C.length - 1].d; pitching(m, g, part(C, L - 25, L), { wide: 6.5, rib: 6, ribW: 0.5, ribCol: 0x9b9486, col: 0xc0bbad, cells: 6 }) }
export function shed(m: Mesher, g: Gr) {
  const { x, z, h, L, W } = SHED, C = [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]].map(([a, b]) => { const c = Math.cos(h * Math.PI / 180), s = Math.sin(h * Math.PI / 180); return g.base(x + c * a * W / 2 - s * b * L / 2, z + s * a * W / 2 + c * b * L / 2) }), Y = Math.max(...C) + 0.04, lo = Math.min(...C) - 0.5
  on(m, x, 0, z, h, () => {
    m.look({ tex: TEX.concrete, col: 0xa39e92, age: 0.9 }).box(0, lo, 0, W + 0.5, Y - lo, L + 0.5); const eave = Y + 2.9, ridge = Y + 4.15, col = 0x2f9aa3; m.look({ tex: TEX.corrugated, col: 0x2a7f8a, rough: 0.55, age: 0.7 })
    // long sides: sheet with openings for the boats to the water (west), windows to the bank (east)
    const n = 6, b = L / n; for (let i = 0; i < n; i++) { const z0 = L / 2 - i * b, z1 = z0 - b; m.look({ tex: TEX.corrugated, col: i % 3 === 1 ? 0x35909a : 0x2a7f8a, rough: 0.55, age: 0.7 }); m.quad([W / 2, Y, z0], [W / 2, Y, z1], [W / 2, Y + 1, z1], [W / 2, Y + 1, z0]).quad([W / 2, Y + 2.1, z0], [W / 2, Y + 2.1, z1], [W / 2, eave, z1], [W / 2, eave, z0]).quad([W / 2, Y + 1, z0], [W / 2, Y + 1, z0 - 0.9], [W / 2, Y + 2.1, z0 - 0.9], [W / 2, Y + 2.1, z0]).quad([W / 2, Y + 1, z1 + 0.9], [W / 2, Y + 1, z1], [W / 2, Y + 2.1, z1], [W / 2, Y + 2.1, z1 + 0.9])
      m.look({ col: 0x27343a, rough: 0.3 }).quad([W / 2 - 0.08, Y + 1, z0 - 0.9], [W / 2 - 0.08, Y + 1, z1 + 0.9], [W / 2 - 0.08, Y + 2.1, z1 + 0.9], [W / 2 - 0.08, Y + 2.1, z0 - 0.9]); m.look({ col: 0xd6d9d4, rough: 0.5 }).box(W / 2, Y + 1.5, (z0 + z1) / 2, 0.07, 0.06, b - 1.8, '').box(W / 2, Y + 1, (z0 + z1) / 2, 0.07, 1.1, 0.06, '')
      m.look({ tex: TEX.corrugated, col: 0x2a7f8a, rough: 0.55 }).quad([-W / 2, Y + 2.35, z1], [-W / 2, Y + 2.35, z0], [-W / 2, eave, z0], [-W / 2, eave, z1]); m.look({ tex: TEX.corrugated, col: 0x20626b }).quad([-W / 2 + 0.03, eave, z1], [-W / 2 + 0.03, eave, z0], [-W / 2 + 0.03, Y + 2.35, z0], [-W / 2 + 0.03, Y + 2.35, z1]) }
    m.look({ col: 0xd9dbd6, rough: 0.5, metal: 0.3 }); for (let i = 0; i <= n; i++) m.box(-W / 2, Y, L / 2 - i * b, 0.16, eave - Y, 0.16); for (const s of [1, -1]) { m.look({ tex: TEX.corrugated, col: 0x2a7f8a, rough: 0.55 }); const Z = s * L / 2, v = (a: number, y: number): V3 => [a * s, y, Z]; m.quad(v(-W / 2, Y + 2.6), v(W / 2, Y + 2.6), v(W / 2, eave), v(-W / 2, eave)).quad(v(-W / 2, eave), v(W / 2, eave), v(0, ridge), v(0, ridge)).quad(v(1.9, Y), v(W / 2, Y), v(W / 2, Y + 2.6), v(1.9, Y + 2.6)).quad(v(-W / 2, Y), v(-1.9, Y), v(-1.9, Y + 2.6), v(-W / 2, Y + 2.6)) }
    m.look({ tex: TEX.concrete, col: 0x8d897f }).quad([-W / 2, Y + 0.01, L / 2], [W / 2, Y + 0.01, L / 2], [W / 2, Y + 0.01, -L / 2], [-W / 2, Y + 0.01, -L / 2]); m.look({ tex: TEX.corrugated, col: 0x1d5057, rough: 0.7 }).quad([W / 2 - 0.1, Y, -L / 2], [W / 2 - 0.1, Y, L / 2], [W / 2 - 0.1, eave, L / 2], [W / 2 - 0.1, eave, -L / 2])
    const E = W / 2 + 0.6, G = L / 2 + 0.55, ye = eave - 0.13; for (const s of [1, -1]) { m.look({ tex: TEX.corrugated, col, rough: 0.45, age: 0.6 }); const a: V3 = [s * E, ye, s * G], c: V3 = [s * E, ye, -s * G], d: V3 = [0, ridge + 0.06, -s * G], e: V3 = [0, ridge + 0.06, s * G]; m.quad(a, c, d, e); m.look({ tex: TEX.corrugated, col: 0x9fb0b0 }).quad([c[0], c[1] - 0.04, c[2]], [a[0], a[1] - 0.04, a[2]], [e[0], e[1] - 0.04, e[2]], [d[0], d[1] - 0.04, d[2]]); m.look({ col: 0xe9ebe6, rough: 0.5 }).box(s * E, ye - 0.14, 0, 0.05, 0.18, 2 * G, '') }
    m.look({ col: 0xf0f1ed, rough: 0.4 }).box(0, ridge + 0.03, 0, 0.75, 0.09, 2 * G, ''); m.look({ col: 0xe9ebe6 }); for (const s of [1, -1]) for (const k of [1, -1]) m.bar([k * E, ye - 0.04, s * G], [0, ridge + 0.02, s * G], 0.07, 0.07, 4)
    // inside: two boats on trestles, a rack of oars and life jackets, tubes of light
    m.push().move(-1.5, Y + 0.55, 5).turn(8); hull(m, 5, 1.8, 0.6, 0.25, { out: 0xe5e3da, low: 0xc23a32, rise: 0.2, full: 0.35 }); m.pop(); m.push().move(-1.6, Y + 0.55, -3.5).turn(-6); hull(m, 4.4, 1.7, 0.55, 0.25, { out: 0xe5e3da, low: 0x2b6aa8, rise: 0.2, full: 0.4 }); m.pop(); m.look({ tex: TEX.plywood, col: 0x6d5a45 }); for (const q of [6.5, 3.4, -2, -5]) m.box(-1.5, Y, q, 1.7, 0.32, 0.2)
    for (let i = 0; i < 9; i++) { m.look({ tex: TEX.fabric, col: i % 3 ? 0xe2641f : 0xe8a21f }).box(W / 2 - 0.35, Y + 1.05 + 0.02 * (i % 2), -8 + i * 0.55, 0.3, 0.62, 0.44) } m.look({ col: 0xf2f6f4, glow: 0.8, rough: 0.4 }); for (const q of [-7, 0, 7]) m.box(0, eave - 0.1, q, 0.1, 0.08, 1.3, '')
  })
}
/** Motor boats side by side along the north edge, bows to the bank as in both aerials; two floats and small craft west and south of the shed. */
export function fleet(m: Mesher, g: Gr) {
  const Y = level(g), C = line(g); let k = 0; for (const e of C) { if (e.d < 34 + k * 2.75 || k > 9) continue; const p = off(e, -3.9 - 0.25 * rnd(k)); on(m, p[0], Y, p[1], Math.atan2(e.nx, -e.nz) * 180 / Math.PI + 14 + 5 * (rnd(k * 3) - 0.5), () => coveredBoat(m, k % 4 === 2 ? 0xcfd6d8 : 0xeceae4, [0x2d5f94, 0x2f7f6a, 0x8f3a32][k % 3])); k++ }
}
export function floats(m: Mesher, g: Gr) {
  const Y = level(g), C = line(g), L = C[C.length - 1].d, at = (d: number, o: number) => { const e = C.reduce((a, b) => Math.abs(b.d - d) < Math.abs(a.d - d) ? b : a); return [...off(e, o), Math.atan2(e.nx, -e.nz) * 180 / Math.PI] as const }
  { const [x, z, h] = at(L - 46, -4.4); on(m, x, Y, z, h, () => { m.look({ tex: TEX.concrete, col: 0x55524b }).box(0, -0.1, 0, 3, 0.5, 11); raft(m, 10.5, 3.2, 5) }); on(m, x, Y, z, h, () => { m.look({ col: 0x9a9d9b, rough: 0.5, metal: 0.4 }); for (const q of [-4, 0, 4]) m.bar([1.45, 0.3, q], [1.45, 1.35, q], 0.03, 0.03, 5); m.bar([1.45, 1.33, -4.6], [1.45, 1.33, 4.6], 0.025, 0.025, 5) }) }
  { const [x, z, h] = at(L - 34, -6.2); on(m, x, Y, z, h + 90, () => raft(m, 12, 2.6, 2)); } { const [x, z, h] = at(L - 52, -7); on(m, x, Y, z, h + 75, () => speedboat(m, 0x2b5fa0)) } { const [x, z, h] = at(L - 61, -4.5); on(m, x, Y, z, h + 100, () => speedboat(m, 0xb8372e)) }
  for (let i = 0; i < 5; i++) { const [x, z, h] = at(L - 30 + i * 2.1, -2.6); on(m, x, Y, z, h + 8 * (rnd(i) - 0.5), () => pedalBoat(m, [0xe0b52a, 0xc8372c, 0x2e78b8, 0xe0b52a, 0x3a9a58][i])) }
}
export const MAST: P = [823, 798]
export function bank(m: Mesher, g: Gr) {
  mast(m, MAST[0], g.base(...MAST), MAST[1], 16, 6, 300); mast(m, 846, g.base(846, 652), 652, 11, 4, 250)
  rail(m, g, [[846, 700], [842, 712], [838, 724]], { h: 1.05, gap: 2.2, col: 0x34383a }); m.look({ tex: TEX.soil_red, col: 0xa98660, rough: 0.98 }); const W = walk([[850, 707], [846, 716], [841, 728], [836, 738], [828, 752]], 2); grid(m, W.map(([x, z, dx, dz]) => [-1.9, -1.5, 0, 1.5, 1.9].map((o, j): V3 => { const X = x - dz * o, Z = z + dx * o; return [X, skin(g, X, Z) + (j % 4 ? 0 : -0.06), Z] })))
  for (let i = 0; i < 6; i++) { const x = 838 + i * 1.1, z = 668 + (i % 2) * 0.7; m.look({ col: [0x2d5f94, 0xc9c5b8, 0x2d5f94, 0xb0522e][i % 4], rough: 0.6 }).lathe(x, g.base(x, z) + 0.1, z, [[0.28, 0], [0.29, 0.86], [0.27, 0.88], [0.01, 0.88]], 10) } m.look({ tex: TEX.tarpaulin, col: 0x356a9c }).box(842, g.base(842, 664) + 0.1, 664, 2.6, 1, 1.8); void mix
}
export function far(m: Mesher, g: Gr) {
  const { x, z, h, L, W } = SHED, Y = g.base(x, z); on(m, x, Y, z, h, () => { m.look({ tex: TEX.corrugated, col: 0x2a7f8a }).box(0, -1, 0, W, 4, L, 'tb'); for (const s of [1, -1]) { m.look({ tex: TEX.corrugated, col: 0x2f9aa3 }).quad([s * (W / 2 + 0.6), 2.9, s * (L / 2 + 0.5)], [s * (W / 2 + 0.6), 2.9, -s * (L / 2 + 0.5)], [0, 4.3, -s * (L / 2 + 0.5)], [0, 4.3, s * (L / 2 + 0.5)]); m.look({ tex: TEX.corrugated, col: 0x2a7f8a }).quad([-s * W / 2, 2.9, s * L / 2], [s * W / 2, 2.9, s * L / 2], [0, 4.25, s * L / 2], [0, 4.25, s * L / 2]) } m.look({ col: 0xf0f1ed }).box(0, 4.28, 0, 0.75, 0.08, L + 1) })
  const l = level(g), C = line(g); m.look({ col: 0xeceae4 }); let k = 0; for (const e of C) { if (e.d < 34 + k * 2.75 || k > 9) continue; const p = off(e, -3.9); on(m, p[0], l, p[1], Math.atan2(e.nx, -e.nz) * 180 / Math.PI + 14, () => m.box(0, 1.95, 0.35, 1.95, 0.07, 3.4, 'b').box(0, 0, 0, 1.7, 0.6, 5, 'b')); k++ }
  m.look({ tex: TEX.concrete, col: 0xb3aea2 }); shoreBand(m, g, C.filter((e, i) => i % 6 === 0 && e.d > 34 && e.d < C[C.length - 1].d - 30), [6.2, 0.55], 0.2)
}
