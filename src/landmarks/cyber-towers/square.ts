// The two islands of the junction that belong to this place: HOPE letters with USB-stick benches beside the drum, umbrellas and the toy well to the N.
import type { Mesher } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import { TEX } from '../../core/texindex'
import { POD } from './kit'
import { hope } from './serif'
import { AT, type Gnd } from './site'
/** World places. The photos carry GPS of +-15 m; both are moved inside the traffic islands of the baked road surface, where OSM maps benches too, clear of the two mapped crossings. */
const HOPE: [number, number] = [-196.9, -1469.6], USB: [number, number, number][] = [[-190.6, -1466, 62], [-208.2, -1466, 118], [-205.2, -1466.6, 80], [-189.2, -1463.7, 95]], ISLE: [number, number] = [-203, -1537]
const at = (p: readonly [number, number]) => [p[0] - AT[0], p[1] - AT[1]] as const, KERB = 0.2
export function square(m: Mesher, g: Gnd) {
  { const [x, z] = at(HOPE), y = g(x, z) + KERB; m.push().move(x, y, z).turn(180); m.look({ tex: TEX.granite_clad, col: 0x26272a, age: 0.3 }).box(0, -0.4, 0, 5.2, 2, 1.9); m.move(0, 1.6, 0); hope(m, 2.05, 0.95, () => m.look({ col: 0xb3232b, rough: 0.45, age: 0.35 }), () => m.look({ col: 0x24406e, rough: 0.6, age: 0.4 })); m.pop() }
  for (const [X, Z, h] of USB) { const [x, z] = at([X, Z]); m.push().move(x, g(x, z) + KERB, z).turn(h); m.look({ tex: TEX.granite_clad, col: 0x2b2c2f, age: 0.5 }).box(0, 0.12, 0, 1.05, 0.4, 2.1, ''); m.look({ col: 0x232426, rough: 0.7 }).box(0, -0.1, 0, 0.8, 0.24, 1.7); m.look({ col: 0x8c8f92, rough: 0.55, metal: 0.4, age: 0.6 }).box(0, 0.17, -1.4, 0.68, 0.28, 0.75, ''); m.look({ col: 0x2a2a2c }).box(-0.15, 0.27, -1.78, 0.14, 0.09, 0.03, '').box(0.15, 0.27, -1.78, 0.14, 0.09, 0.03, ''); m.pop() }
  const [ix, iz] = at(ISLE), y = g(ix, iz) + KERB; m.push().move(ix, y, iz)
  UMB.forEach(([x, z, h, r], i) => umbrella(m, x, z, h, r, [0x7d62b0, 0x3f9a4c, 0xc79a34][i], [0x6a4f9c, 0x3a7a42, 0xa87f2a][i]))
  // Toy well: blue drum on a red round base, posts and a small roof.
  m.push().move(WELL[0], 0, WELL[1]); m.look({ tex: TEX.brick, col: 0xa8412f }).lathe(0, 0, 0, [[1.7, 0], [1.7, 0.4], [0, 0.4]], 16); m.look({ col: 0x2f7fb5, rough: 0.6, age: 0.4 }).lathe(0, 0.4, 0, [[1, 0], [1, 0.85], [0.8, 0.85], [0.8, 0.2]], 16); m.look({ col: 0x7a4a30 }).box(-0.95, 1.2, 0, 0.12, 1.5, 0.12).box(0.95, 1.2, 0, 0.12, 1.5, 0.12); m.bar([-1, 2.2, 0], [1, 2.2, 0], 0.07, 0.07, 6); m.look({ col: 0x9a3a2c, rough: 0.8 }).quad([-1.3, 2.6, 0.8], [1.3, 2.6, 0.8], [1.3, 3.2, 0], [-1.3, 3.2, 0]).quad([1.3, 2.6, -0.8], [-1.3, 2.6, -0.8], [-1.3, 3.2, 0], [1.3, 3.2, 0]); m.pop()
  bench(m, -7.5, -1.2, 150, 0x7f9433, 0xd8b93a); bench(m, 6.5, 0.4, 10, 0xd8b93a, 0xd8b93a); bench(m, -7.5, 3.4, 60, 0x2f7f8c, 0x3f93a0); bench(m, 11, -2.2, 200, 0x2f7f8c, 0x3f93a0); m.pop()
  // Paving in two greys and the cream picket railing round both islands (photos Nov 2025).
  const top = (X: number, Z: number) => { const [x, z] = at([X, Z]); return [x, g(x, z) + KERB, z] as const }
  paving(m, top, [[-219.5, -1540.2], [-186.5, -1540.2], [-201.8, -1524.6], [-204.6, -1524.6]], 1, 45, 0xb3aa9d, 0x6b6a6b); paving(m, top, [[-210.5, -1465], [-187.5, -1465], [-194, -1471.6], [-198.8, -1471.6]], 0.8, 60, 0x8a8a8a, 0x3f4042)
  for (const f of RAILS) rail(m, top, f)
}
const UMB = [[-3, -0.8, 4.3, 2.5], [3.4, 4.2, 3.5, 1.9], [0.2, 9.6, 3.8, 2]] as const, WELL = [-3.4, 5.2] as const
/** Railings as world segments; the gaps are where people walk through (OSM crossing over the HOPE island, the N side of the other). */
const RAILS: [number, number, number, number][] = [[-222, -1541.2, -206, -1541.2], [-201, -1541.2, -184, -1541.2], [-222.6, -1540.4, -205.6, -1523.2], [-183.4, -1540.4, -200.6, -1523.2], [-213, -1464.6, -203.3, -1464.6]]
type Top = (X: number, Z: number) => readonly [number, number, number]
/** One light slab and the dark squares on it, clipped to a convex outline by leaving out squares that cross its edge. */
function paving(m: Mesher, top: Top, o: [number, number][], s: number, deg: number, a: number, b: number) {
  const P = (x: number, z: number, u: number) => { const [X, Y, Z] = top(x, z); return [X, Y + u, Z] as const }; m.look({ tex: TEX.granite_clad, col: a, rough: 3, age: 0.6 }).quad(P(...o[3], 0.02), P(...o[2], 0.02), P(...o[1], 0.02), P(...o[0], 0.02))
  const c = Math.cos(deg * 0.01745), n = Math.sin(deg * 0.01745), cx = (o[0][0] + o[1][0]) / 2, cz = (o[0][1] + o[2][1]) / 2, inside = (x: number, z: number) => o.every((p, i) => { const q = o[(i + 1) % 4]; return Math.sign((q[0] - p[0]) * (z - p[1]) - (q[1] - p[1]) * (x - p[0])) === Math.sign((q[0] - p[0]) * (cz - p[1]) - (q[1] - p[1]) * (cx - p[0])) })
  m.look({ tex: TEX.granite_clad, col: b, rough: 3, age: 0.6 }); for (let i = -30; i < 30; i++) for (let j = -30; j < 30; j++) { if ((i + j) & 1) continue; const w = (u: number, v: number): [number, number] => [cx + (u * c - v * n) * s, cz + (u * n + v * c) * s], k = [w(i, j + 1), w(i + 1, j + 1), w(i + 1, j), w(i, j)]; if (k.every(p => inside(p[0], p[1]))) m.quad(P(...k[0], 0.03), P(...k[1], 0.03), P(...k[2], 0.03), P(...k[3], 0.03)) }
}
function rail(m: Mesher, top: Top, [x0, z0, x1, z1]: readonly [number, number, number, number]) {
  const a = top(x0, z0), b = top(x1, z1), L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(L / 0.2), h = Math.atan2(b[0] - a[0], -(b[2] - a[2])) * 57.2958 - 90; m.push().move(a[0], a[1], a[2]).turn(h); m.look({ tex: TEX.concrete, col: 0xa9a49a, age: 0.6 }).box(L / 2, -0.15, 0, L, 0.27, 0.18); m.look({ col: 0xe3dac4, rough: 0.75, age: 0.6 }); const k = (b[1] - a[1]) / L
  for (let i = 0; i <= n; i++) { const x = i * L / n, big = i % 12 === 0, y = 0.12 + k * x; if (big) m.box(x, y, 0, 0.1, 1, 0.1, 'b'); else picket(m, x, y) } for (const u of [0.3, 0.8]) m.box(L / 2, u + k * L / 2, -0.03, L, 0.06, 0.03, ''); m.pop()
}
/** A flat board to the road; its back, seen only across the island, is a ridge instead of a face and two edges. */
function picket(m: Mesher, x: number, y: number) { const a = [x - 0.03, y, 0.02] as const, b = [x + 0.03, y, 0.02] as const, c = [x, y, -0.02] as const, up = (p: readonly [number, number, number]) => [p[0], y + 0.88, p[2]] as const; m.quad(a, b, up(b), up(a)).quad(b, c, up(c), up(b)).quad(c, a, up(a), up(c)); const t = (p: readonly [number, number, number]) => m.v(p[0], y + 0.88, p[2], 0, 1, 0, 0, 0); m.tri(t(a), t(b), t(c)) }
/** Eight-ribbed umbrella on a bent pole. */
function umbrella(m: Mesher, x: number, z: number, h: number, r: number, col: number, pole: number) {
  m.push().move(x, 0, z); m.look({ col: pole, rough: 0.5, age: 0.3 }).bar([0, -0.2, 0], [0, h, 0], 0.11, 0.08, 8); for (let i = 0; i < 5; i++) { const a = Math.PI * i / 5, b = Math.PI * (i + 1) / 5; m.bar([0.28 - 0.28 * Math.cos(a), 0.45 - 0.35 * Math.sin(a), 0.05], [0.28 - 0.28 * Math.cos(b), 0.45 - 0.35 * Math.sin(b), 0.05], 0.07, 0.07, 5) }
  m.look({ col, rough: 0.5, age: 0.35 }); const d: [number, number][] = [[r, -0.75], [r * 0.86, -0.3], [r * 0.6, 0.08], [r * 0.3, 0.3], [0.03, 0.38]]; m.lathe(0, h, 0, d, 8).lathe(0, h - 0.03, 0, [...d].reverse(), 8).lathe(0, h + 0.36, 0, [[0.05, 0], [0.02, 0.35]], 5); m.pop()
}
/** Curved bench: a bent box in two colours. */
function bench(m: Mesher, x: number, z: number, h: number, side: number, top: number) {
  m.push().move(x, 0, z).turn(h); const n = 6, P = (i: number, r: number, y: number) => { const t = (i / n - 0.5) * 1.15; return [r * Math.sin(t), y, 2.6 - r * Math.cos(t)] as const }
  for (let i = 0; i < n; i++) { m.look({ col: side, rough: 0.6, age: 0.4 }).quad(P(i + 1, 2.9, 0), P(i, 2.9, 0), P(i, 2.9, 0.48), P(i + 1, 2.9, 0.48)).quad(P(i, 2.3, 0), P(i + 1, 2.3, 0), P(i + 1, 2.3, 0.48), P(i, 2.3, 0.48)); m.look({ col: top, rough: 0.6, age: 0.4 }).quad(P(i + 1, 2.94, 0.48), P(i, 2.94, 0.48), P(i, 2.26, 0.48), P(i + 1, 2.26, 0.48)) } for (const i of [0, n]) { const a = P(i, 2.9, 0), b = P(i, 2.3, 0), c = P(i, 2.3, 0.48), d = P(i, 2.9, 0.48); m.look({ col: side, rough: 0.6 }); if (i) m.quad(b, a, d, c); else m.quad(a, b, c, d) } m.pop()
}
export function squareWalls(s: Solids, g: Gnd, y: number) {
  const C = (p: readonly [number, number], r: number, h: number) => { const [x, z] = at(p), b = y + POD + g(x, z); s.addCircle(p[0], p[1], r, b - 0.5, b + h) }; for (const dx of [-1.8, 0, 1.8]) C([HOPE[0] + dx, HOPE[1]], 0.95, 5.5); for (const u of USB) C([u[0], u[1]], 0.7, 0.7); for (const [dx, dz] of UMB) C([ISLE[0] + dx, ISLE[1] + dz], 0.15, 3); C([ISLE[0] + WELL[0], ISLE[1] + WELL[1]], 1.7, 1.6)
  for (const [a, b, c, d] of RAILS) { const [x, z] = at([a, b]), q = y + POD + g(x, z); s.addWall(a, b, c, d, q - 0.5, q + 1.2) }
}
