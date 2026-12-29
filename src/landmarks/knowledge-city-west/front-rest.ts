import type { Ground } from '../../core/ground'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import type { Lamp } from '../../props/lightgrid'
import { fr, gfr, rnd, type P } from './frame'
import { BACK12, BLOCK, BOOMS, CABINS, CANOPIES, CLOUDS, EDGING, floorAt, floorY, KERB, PAVILIONS, POSTS, PYLONS, road0, SHELTER, TALL, TERR, WALL } from './front'
/** Collision, lamps and plants of the wide front (road.ts). Everything comes from the constants front.ts draws with; s along the road's edge, d into the campus. */
export function frontSolids(s: Solids, ctx: Ctx) {
  const g = (a: number, d: number) => gfr(ctx, a, d), seg = (a: number, d: number, b: number, e: number, hi: number, thin = 0) => { const A = fr(a, d), B = fr(b, e); s.addWall(A[0], A[1], B[0], B[1], Math.min(g(a, d), g(b, e)) - 2 + thin, hi) }
  const box = (a: number, b: number, d: number, e: number, hi: number) => { seg(a, d, b, d, hi); seg(b, d, b, e, hi); seg(b, e, a, e, hi); seg(a, e, a, d, hi) }, post = (a: number, d: number, r: number, h: number) => { const p = fr(a, d), y = g(a, d); s.addCircle(p[0], p[1], r, y - 1, y + h) }
  for (const t of TERR) { const [a, b] = t, y = floorY(g, t); seg(a, WALL.d, b, WALL.d, y + 0.97); seg(b, WALL.back + 0.2, a, WALL.back + 0.2, y + 0.25)
    if (!TERR.some(q => Math.abs(q[1] - a) < 0.1)) seg(a, WALL.back + 0.2, a, WALL.d - 2, y + 0.25); if (!TERR.some(q => Math.abs(q[0] - b) < 0.1)) seg(b, WALL.d - 2, b, WALL.back + 0.2, y + 0.25) }
  for (const L of EDGING) for (let i = 0; i + 1 < L.length; i++) { const [A, B] = [L[i], L[i + 1]], n = Math.max(1, Math.ceil((B[0] - A[0]) / 18)); for (let k = 0; k < n; k++) { const p = (t: number): P => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], [u, v] = [p(k / n), p((k + 1) / n)]; seg(u[0], u[1], v[0], v[1], Math.max(g(u[0], u[1]), g(v[0], v[1])) + 0.3) } }
  for (const p of PAVILIONS) box(p.s0, p.s1, 8.4, 12.1, floorAt(g, (p.s0 + p.s1) / 2) + 4.4)
  for (const c of CANOPIES) { const y = road0(g, c.at) + c.y; box(c.s0, c.s0 + 0.9, c.d0, c.d1, y); box(c.s1 - 0.9, c.s1, c.d0, c.d1, y) }
  for (const [a, d, w, k] of POSTS) box(a - w / 2, a + w / 2, d - k / 2, d + k / 2, g(a, d) + 7)
  for (const [a, b, d, e, up, ref, h] of CABINS) box(a, b, d, e, road0(g, ref) + up + h)
  for (const [a, d] of PYLONS) box(a - 0.16, a + 0.16, d - 0.58, d + 0.58, g(a, d) + 4.6)
  for (const [a, d] of BOOMS) post(a, d, 0.24, 1.1)
  for (const [a, d] of CLOUDS) post(a, d, 0.13, 2)
  box(BLOCK.s0, BLOCK.s1, BLOCK.d, BLOCK.d + 0.4, road0(g, 170) + 1.32); box(84.8, 89.2, 8.5, 11.3, road0(g, 87) + 0.85); box(238.5, 240.7, 8.3, 10.9, road0(g, 239.6) + 0.9); seg(256.9, 8.6, 263.9, 8.6, g(260, 8.6) + 1.4); box(40.7, 43.9, 5.7, 7.33, g(42, 6) + 0.9)
  // water wall, stone wall and tunnel of gate 9, whose dark end is drawn and therefore shut
  { const y = road0(g, 98), q = road0(g, 128); box(100, 113, 13.15, 15.4, y + 4.1); seg(112.6, 14.4, 117.6, 14.4, y + 5.7); box(117.6, 120.8, 10.65, 14.55, q + 5.1); seg(115, 9.4, 121, 9.4, q + 1); seg(121.2, 9.2, 121.2, 11.2, q + 1)
    box(120.7, 121.9, 11.15, 12.05, q + 4.7); box(121.45, 121.85, 12, 19.6, q + 4.7); box(127.52, 127.92, 11.2, 19.6, q + 4.7); seg(121.85, 19.6, 127.52, 19.6, q + 4.7); seg(125.6, 12.35, 127.6, 12.35, g(126.6, 12.35) + 2.1); box(128.35, 129.65, 6.55, 7.45, q + 0.75) }
  // gate 12
  { const y = road0(g, 2); box(-1.85, -0.15, 6.75, 7.85, y + 0.95); box(4.7, 5.9, 6.75, 7.85, y + 0.85); seg(-2.9, BACK12 - 0.12, 6.1, BACK12 - 0.12, y + 3.7); seg(5.5, 1.9, 5.5, 6.1, y + 0.22); seg(-2.5, 3.3, -2.5, 6.7, y + 0.2) }
  { const { s0, s1, d } = SHELTER; for (const a of [s0 + 0.5, s1 - 2.4]) post(a, d + 0.45, 0.17, 3.2); seg((s0 + s1) / 2 - 2.9, d + 0.4, (s0 + s1) / 2 + 1.1, d + 0.4, g(238, d) + 0.6) }
}
/** Lamps: under both gate canopies, before the glass pavilions, in gate 9 and at the cabins. guess: how bright; no photo shows this side at night. */
export function frontLamps(gr: Ground, put: (p: P, h: number, power: number, dir: P, long: number) => void) {
  const g = (a: number, d: number) => { const p = fr(a, d); return gr.base(p[0], p[1]) }, A = fr(0, 0), B = fr(1, 0), u: P = [B[0] - A[0], B[1] - A[1]], at = (a: number, d: number, y: number, p: number, long = 1) => put(fr(a, d), Math.max(2, y - g(a, d)), p, u, long)
  for (const c of CANOPIES) { const n = Math.round((c.s1 - c.s0) / 6), y = road0(g, c.at) + c.low + 0.3, d = c.d0 + (c.d1 - c.d0) * 0.78; for (let i = 0; i < n; i++) at(c.s0 + (c.s1 - c.s0) * (i + 0.5) / n, d, y, 0.5, 1.4) }
  for (const p of PAVILIONS) for (const t of [0.25, 0.75]) at(p.s0 + (p.s1 - p.s0) * t, 8.1, floorAt(g, (p.s0 + p.s1) / 2) + 3.2, 0.3, 1.6)
  for (const c of CABINS) at((c[0] + c[1]) / 2, c[2] - 0.6, road0(g, c[5]) + c[4] + c[6], 0.3)
  for (const d of [13, 16]) at(124.7, d, road0(g, 128) + 4.5, 0.4, 1.3)
}
/** Plants [kind, place, height, heading along the road or undefined, soil above the baked ground]. guess: spacing and the order of the kinds; hedges, beds and tiered conifers as seen in October 2026. */
export function frontPlants(ctx: Ctx, put: (kind: string, p: P, h: number, turn: number | undefined, lift: number) => void) {
  const g = (a: number, d: number) => gfr(ctx, a, d), j = (n: number, a: number) => (rnd(n) - 0.5) * 2 * a, on = (kind: string, a: number, d: number, y: number, h: number, turn?: number) => put(kind, fr(a, d), h, turn, y - g(a, d))
  // tall clipped hedges: courses of blocks 1.12 m apart, the top one ends at the height seen
  for (const [a, b, d, h0, h1] of TALL) { const n = Math.max(1, Math.round((b - a - 1) / 1.1)); for (let i = 0; i <= n; i++) { const s = a + 0.5 + (b - a - 1) * i / n, y = floorAt(g, s), top = road0(g, s) + h0 + (h1 - h0) * i / n, N = Math.max(1, Math.round((top - y) / 1.12)), k = (top - y) / N; for (let q = 0; q < N; q++) on('hedge', s, d + j(i * 3.1 + a + q * 9, 0.03), y + q * k - 0.02, k + 0.1 + j(i * 2.7 + q * 5, 0.02), (i % 2 ? 180 : 0) + j(i * 1.7 + q * 3, 1.2)) } }
  const KINDS = ['ixora', 'duranta', 'lantana', 'ixora', 'bougwhite', 'duranta', 'bougpink'], h = (k: string) => k[0] === 'b' ? 0.95 : k === 'lantana' ? 0.7 : 0.58, step = (k: string) => k[0] === 'b' ? 1.5 : k === 'lantana' ? 1.35 : 1.08
  for (const t of TERR) { const [a, b] = t, y = floorY(g, t), glass = (s: number) => PAVILIONS.some(p => s > p.s0 - 0.6 && s < p.s1 + 2), shut = (s: number) => glass(s) || (s > 211 && s < 226) || (s > 35.8 && s < 38.8), low = (s: number) => (s > 44 && s < 54) || (s > 206 && s < 228)
    // the sloping bed before the wall: two rows
    for (let r = 0; r < 2; r++) for (let s = a + 0.6 + r * 0.5; s < b - 0.5;) { const k = KINDS[Math.floor(rnd(Math.floor((s + r * 3) / 7) * 5.7 + r * 2.1) * 4)], d = KERB + 0.65 + r * 0.95; on(k, s, d + j(s * 4.1, 0.1), Math.min(y - 0.02, road0(g, s) + 0.13 + 0.59 * (d - KERB - 0.15) / 2.17) - 0.02, h(k) * 0.9 + j(s * 2.2, 0.06), k === 'lantana' ? undefined : j(s, 20)); s += step(k) }
    // the terrace behind the railing: three rows, low before letters, none in the glass
    for (let r = 0; r < 3; r++) for (let s = a + 0.8 + r * 0.4; s < b - 0.6;) { let k = KINDS[Math.floor(rnd(Math.floor((s + r * 2.5) / 7) * 3.3 + r * 4.7) * 7)]; if (low(s) && k[0] === 'b') k = 'ixora'; if (!shut(s)) on(k, s, 9.05 + r * 1.15 + j(s * 3.7, 0.1), y - 0.02, h(k) + j(s * 2.9 + r, 0.07), k === 'ixora' || k === 'duranta' ? j(s, 20) : undefined); s += step(k) } }
  // beds before the water wall, between the gates and on the island
  for (let s = 100.4, i = 0; s < 116; s += 1.1, i++) { const y = road0(g, 98) + 0.72; on(i % 3 ? 'ixora' : 'duranta', s, 9.2, y, 0.55, j(i, 20)); if (i % 2) on('lantana', s, 11.6, y + 0.1, 0.6) }
  for (const s of [85.6, 88.5]) on('ixora', s, 9.9, road0(g, 87) + 0.87, 0.55, j(s, 20)); for (const [s, d] of [[256.6, 7.6], [258.4, 6.6], [260.3, 6.7], [262, 7.7], [257.4, 11], [259.2, 12.6], [261.2, 11.4], [263, 13]]) on('duranta', s, d, g(s, d) + 0.25, 0.6, j(s, 30))
  // tiered conifers: clipped discs, each narrower than the one below
  for (const [s, d, up, H, R] of CLOUDS) { const y = Math.max(g(s, d), road0(g, s) + up); for (let i = 0; i < 4; i++) { const r = R * (1 - i * 0.22), t = y + H * (0.22 + i * 0.21), n = r > 0.75 ? 3 : 1; for (let q = 0; q < n; q++) { const a = q * 2.094 + i, o = n > 1 ? r * 0.45 : 0; on('duranta', s + Math.cos(a) * o, d + Math.sin(a) * o, t, 0.5, q * 40 + i * 25) } } }
  on('gulmohar', 219, 15.9, g(219, 15.9), 5.6)
}
/** Outlines for the plant and furniture lists: beds and walls, and everything the front draws. */
export const frontRing = (d0: number, d1: number): P[] => { const S = Array.from({ length: 9 }, (_, i) => -26 + 292 * i / 8); return [...S.map(s => fr(s, d0)), ...S.reverse().map(s => fr(s, d1))] }
