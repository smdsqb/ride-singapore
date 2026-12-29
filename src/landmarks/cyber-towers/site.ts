// Everything round the drum: podium, canopies, pavers, the stone and steel fence, the domed gate cabin, lamps, planting.
import type { Mesher, V3 } from '../../core/mesh'
import { BUCKET, GLASS, PATTERN, ROOMS } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { letters } from '../../build/letters'
import { AX, HALVES, POD, SLOTS, WHITE, edge, flat, p3, pt, ring, strut } from './kit'
import { each } from './slot'
/** Ground height in model metres (0 = podium floor) at a place in model metres. */
export type Gnd = (x: number, z: number) => number
export const AT: [number, number] = [-200, -1381.3]
export const ground = (ctx: Ctx, y: number): Gnd => (x, z) => ctx.ground.base(AT[0] + x, AT[1] + z) - y - POD
const POLISH = { tex: TEX.granite_clad, col: 0xdcd6cd, age: 0.15 }, RUBBLE = { tex: TEX.stone_rubble, col: 0x8d8880, rough: 1, age: 0.5 }, BLACK = { col: 0x1b1c1e, rough: 0.45, metal: 0.4, age: 0.3 }, BUFF = { tex: TEX.plaster_stained, col: 0xc9ab95, rough: 0.8, age: 0.6 }
const ne = SLOTS[0], fr = (h: number) => pt(edge(h) - 0.45, h)
/** From the frame of the NE slot (x right, z out) to model metres. */
export const fromAxis = (x: number, z: number): [number, number] => { const a = AX * Math.PI / 180; return [z * Math.sin(a) - x * Math.cos(a), -z * Math.cos(a) - x * Math.sin(a)] }
const RIM = 46.2
/** The walk round the drum, clockwise from the main slot to the terrace and on to the slot again: a plinth at floor level, but laid on the ground where that is less than 0.34 m lower (today the closed west side, headings 258 to 316). */
const rim = (g: Gnd) => {
  const a = AX + 21, west = AX + 180 + 21, end = 360 + TERRACE[0], n = 14, out: { a: number; b: number; low: boolean }[] = [{ a, b: west, low: false }]
  for (let i = 0; i < n; i++) { const h = west + (end - west) * i / n, k = west + (end - west) * (i + 1) / n, G = [h, (h + k) / 2, k].flatMap(q => [42.6, 44.3, RIM].map(R => { const [x, z] = pt(R, q); return g(x, z) })), low = Math.min(...G) > -0.34 && Math.max(...G) < 0.3, l = out[out.length - 1]; if (l.low === low) l.b = k; else out.push({ a: h, b: k, low }) }
  return [...out, { a: 360 + TERRACE[1], b: 360 + AX - 21, low: false }]
}
/** Headings where the fence is open: the gate to the slip road (OSM gate -252,-1428), the shut main gate in front of the door, the SE gate beside the cabin. */
export const GATES = { nw: [-51, -46], main: [53.4, 59.6], se: [97.2, 103.6] } as const
export const CABIN = { x: 81.6, z: 3.2, h: 326.6, half: 4.3 }

export function podium(m: Mesher, g: Gnd) {
  // Plinth under the drum and the raised floor in front of the door.
  const TILE = { tex: TEX.footpath_tile, col: 0xb9aca0, age: 0.5 }; m.look(TILE)
  // On the closed west side the ground nearly reaches the floor: there the tiles lie on it, 2 cm up, as UNDERFOOT does in Mindspace; everywhere else they are the floor of the undercroft.
  for (const [a, b] of HALVES) for (let i = 0; i < 28; i++) { const h = a - 1 + (b - a + 2) * i / 28, k = h + (b - a + 2) / 28; for (const [R, S] of [[34, 38.2], [38.2, 42.5]]) { const P = [[S, k], [S, h], [R, h], [R, k]].map(([r, q]) => { const [x, z] = pt(r, q); return { r, q, y: g(x, z) } }), low = k < -40 && P.every(p => p.y > -0.5 && p.y < 0.3), [A, B, C, D] = P.map(p => p3(p.r, p.q, low ? p.y + 0.022 : -0.02)); m.quad(A, B, C, D) } }
  for (const { a, b, low } of rim(g)) {
    const n = Math.max(1, Math.round((b - a) / 6)); if (!low) { m.look(BUFF); ring(m, RIM, a, b, -1.8, -0.02, n) }
    m.look(TILE); for (let i = 0; i < n; i++) { const h = a + (b - a) * i / n, k = a + (b - a) * (i + 1) / n, c = (h + k) / 2; if (!HALVES.some(([p, q]) => [c, c - 360].some(v => v > p - 1 && v < q + 1))) continue
      const at = (R: number, q: number) => { const [x, z] = pt(R, q); return p3(R, q, low ? g(x, z) + 0.022 : -0.02) }; for (const [R, S] of low ? [[42.4, 44.3], [44.3, RIM]] : [[42.4, RIM]]) m.quad(at(S, k), at(S, h), at(R, h), at(R, k)) }
    // The end of the plinth where the walk lies on the ground.
    if (low) { m.look(BUFF); for (const [h, e] of [[a, 1], [b, -1]]) { if (Math.abs(h - 360 - TERRACE[0]) < 0.01) continue; const A = p3(42.4, h, -1.8), B = p3(RIM, h, -1.8), up = (p: V3): V3 => [p[0], -0.02, p[2]]; if (e > 0) m.quad(A, B, up(B), up(A)); else m.quad(B, A, up(A), up(B)) } }
  }
  each(m, s => { m.look(POLISH); m.quad([-s.ow - 0.5, 0, 45.4], [s.ow + 0.5, 0, 45.4], [s.hw + 0.5, 0, s.g - 0.5], [-s.hw - 0.5, 0, s.g - 0.5]) })
  m.push().turn(ne.h + 180); front(m, g); m.pop()
}
/**
 * Everything in front of the main door, in the frame of the slot (x right, z out, 0 = podium floor). Cast from the solved camera of 52853. guess: the photo puts the parapet at z = 52.5 and the foot of the
 * ramps at 56.5, but the mapped service lane runs at 56 +-1.8, so the parapet stands 1.6 m and the ramps end 2.4 m further in; widths, heights and angles are as measured.
 */
export const PZ = 50.9, FRONT = { rail: [-14.3, 13.3], ramps: [{ e: 1, a: [[13.3, PZ], [15.3, 54.1]], b: [[18.3, 51.9], [19.5, 53.8]], end: 27.7, lawn: 34, z: 51.9 }, { e: -1, a: [[-14.3, PZ], [-17.4, 54.1]], b: [[-20.6, 51.2], [-22.5, 53.4]], end: -23, lawn: -28, z: 51.2 }], back: 43.1 } as const
const CLAD = { tex: TEX.granite_clad, col: 0xb7a18b, rough: 0.95, age: 0.95 }, COPE = { tex: TEX.plaster_stained, col: 0xb09a88, rough: 0.8, age: 0.8 }
/** Low stone wall with a coping between two points; the foot reaches below the ground. */
function low(m: Mesher, a: readonly [number, number], b: readonly [number, number], top: number, t = 0.34) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI - 90; m.push().move((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2).turn(h)
  m.look(CLAD).box(0, -1.8, 0, L, 1.8 + top - 0.07, t, 'bt'); m.look(COPE).box(0, top - 0.07, 0, L + 0.06, 0.07, t + 0.08, ''); m.pop()
}
function front(m: Mesher, g: Gnd) {
  const [l, r] = FRONT.rail, B = FRONT.back, floor = (p: V3, q: V3, u: V3, v: V3) => m.quad(p, q, u, v)
  m.look(POLISH); floor([l, 0.004, PZ], [r, 0.004, PZ], [r, 0.004, B], [l, 0.004, B])
  // Parapet: stone face, seven short blocks and a rail; one looks through under the rail on to the polished floor.
  m.look(CLAD).quad([l, -1.8, PZ], [r, -1.8, PZ], [r, 0.03, PZ], [l, 0.03, PZ]); m.look(COPE).box((l + r) / 2, 0.33, PZ - 0.17, r - l, 0.28, 0.34, ''); m.look(CLAD); for (let i = 0; i <= 6; i++) m.box(l + 0.25 + i * (r - l - 0.5) / 6, 0, PZ - 0.17, 0.5, 0.33, 0.3, 'bt')
  for (const { e, a, b, end, lawn, z } of FRONT.ramps) {
    const flat = (x0: number, x1: number, z0: number, z1: number, y = 0.004) => { const u = Math.min(x0, x1), v = Math.max(x0, x1); m.quad([u, y, z1], [v, y, z1], [v, y, z0], [u, y, z0]) }
    m.look(POLISH); flat(a[0][0], b[0][0], B, PZ); flat(b[0][0], end, B, z)
    // The ramp falls 0.4 m between two low walls, then steps down to the pavers; a green mat on the left one.
    const c = fromAxis((a[1][0] + b[1][0]) / 2, 55), f = Math.min(-0.42, g(c[0], c[1])), n = Math.max(0, Math.min(5, Math.round((-0.4 - f) / 0.15))), A0: V3 = [a[0][0], 0.004, a[0][1]], B0: V3 = [b[0][0], 0.004, b[0][1]], k = 0.62, A1: V3 = [a[0][0] + (a[1][0] - a[0][0]) * k, -0.4, a[0][1] + (a[1][1] - a[0][1]) * k], B1: V3 = [b[0][0] + (b[1][0] - b[0][0]) * k, -0.4, b[0][1] + (b[1][1] - b[0][1]) * k], P: V3 = [a[0][0], 0.004, Math.min(a[0][1], b[0][1])], Q: V3 = [b[0][0], 0.004, Math.min(a[0][1], b[0][1])]
    if (e > 0) m.quad(A0, B0, [B0[0], 0.004, PZ], P).quad(A1, B1, B0, A0); else m.quad(B0, A0, P, Q).quad(B1, A1, A0, B0)
    if (e < 0) { m.look({ tex: TEX.fabric, col: 0x1f6a4a, rough: 1, age: 0.3 }); const w = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + 0.008, p[2] + (q[2] - p[2]) * t]; m.quad(w(B1, A1, 0.2), w(B1, A1, 0.8), w(B0, A0, 0.8), w(B0, A0, 0.2)); flat(-19.4, -17.2, 44, 51, 0.012) }
    const sx = (A1[0] + B1[0]) / 2, sw = Math.abs(B1[0] - A1[0]) - 0.3, sz = Math.min(A1[2], B1[2]); m.look({ tex: TEX.granite_clad, col: 0x6d4038, age: 0.5 }); for (let i = 0; i <= n; i++) m.box(sx, f - 0.3, sz + 0.35 + i * 0.34, sw, 0.3 - f - 0.4 - i * 0.15, 0.9, 'bn')
    low(m, a[0], a[1], 0.7); low(m, b[0], b[1], 0.7); m.look(CLAD); const u = Math.min(b[0][0], lawn), v = Math.max(b[0][0], lawn); m.quad([u, -1.8, z], [v, -1.8, z], [v, 0.03, z], [u, 0.03, z]); m.look(COPE).box((u + v) / 2, 0.33, z - 0.17, v - u, 0.28, 0.34, ''); m.look(CLAD); const N = Math.round((v - u) / 4); for (let i = 0; i <= N; i++) m.box(u + 0.25 + i * (v - u - 0.5) / N, 0, z - 0.17, 0.5, 0.33, 0.3, 'bt')
    // Beds at the level of the floor on both sides, with grass and clipped shrubs (clutter), and the walls that hold them.
    m.look({ tex: TEX.lawn, col: 0x7c8f4c, age: 0 }); flat(end, lawn, B, z - 0.34, 0.03); m.look(CLAD); const L: V3[] = [[lawn, -1.8, z], [lawn, -1.8, B], [lawn, 0.05, B], [lawn, 0.05, z]], K: V3[] = [[lawn, -1.8, B], [e * 16.6, -1.8, B], [e * 16.6, 0.05, B], [lawn, 0.05, B]]; for (const p of [L, K]) { if (e < 0) p.reverse(); m.quad(p[0], p[1], p[2], p[3]) }
  }
  // Both canopies fitted to 52853 and 20483 together: outer ends 16.2 m left and right of the axis and 58.3 m out (drawn 4.3 m further in, clear of the mapped lane), 3.8 m wide, eave 2.65, top 3.8.
  // The right one leads past the pier into the lobby of the north side, turned 17 degrees (10 to 30 fit the photos, less would run into the pier). guess: the left one mirrors it, its inner half is hidden by the pier.
  for (const e of [-1, 1]) { m.push().move(e * 17.5, 0, 54).turn(e * 17); canopy(m, 0, -17.4, 0, 1.9, 2.65, 1.15, -3.2); m.pop() }
}
/** Barrel vault of translucent sheet on dark steel hoops: a flat arch, a lattice tie across each end, posts on foot plates. Posts beyond `out` stand on the ground below the floor. */
function canopy(m: Mesher, x: number, z0: number, z1: number, h: number, eave: number, rise: number, out: number) {
  const n = 10, k = Math.round((z1 - z0) / 1.05), R = (h * h + rise * rise) / 2 / rise, F = Math.asin(h / R), A = (i: number, d = 0): [number, number] => { const t = F - 2 * F * i / n; return [x + (R + d) * Math.sin(t), eave + rise - R + (R + d) * Math.cos(t)] }, STEEL = { col: 0x343b44, rough: 0.5, metal: 0.3, age: 0.4 }
  m.look({ col: 0xa3adb3, rough: 0.35, age: 0.6 }); for (let i = 0; i < n; i++) { const a = A(i), b = A(i + 1); m.quad([a[0], a[1], z1], [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1]) } m.look({ col: 0x7d868c, rough: 0.6, glow: 0.04, age: 0.5 }); for (let i = 0; i < n; i++) { const a = A(i, -0.02), b = A(i + 1, -0.02); m.quad([b[0], b[1], z1], [b[0], b[1], z0], [a[0], a[1], z0], [a[0], a[1], z1]) }
  for (let j = 0; j <= k; j++) { const z = z0 + 0.04 + (z1 - z0 - 0.08) * j / k; m.look(STEEL); for (let i = 0; i < n; i++) { const a = A(i, 0.012), b = A(i + 1, 0.012), c = A(i, -0.06), d = A(i + 1, -0.06), w = 0.035; m.quad([a[0], a[1], z + w], [a[0], a[1], z - w], [b[0], b[1], z - w], [b[0], b[1], z + w]).quad([a[0], a[1], z + w], [b[0], b[1], z + w], [d[0], d[1], z + w], [c[0], c[1], z + w]) }
    if (j % 2 === 0 || j === k) for (const e of [-1, 1]) { const px = x + e * (h - 0.32); m.bar([px, z > out ? -0.9 : 0, z], [px, eave + 0.2, z], 0.045, 0.045, 5); if (z < out) m.box(px, 0, z, 0.26, 0.03, 0.26, 'b') }
    if (j === 0 || j === k) { const y0 = eave + 0.22, y1 = eave + 0.55, half = (y: number) => Math.sqrt(R * R - (y - eave - rise + R) ** 2), w0 = half(y0), w1 = half(y1) * 0.97; m.bar([x - w0, y0, z], [x + w0, y0, z], 0.03, 0.03, 4).bar([x - w1, y1, z], [x + w1, y1, z], 0.03, 0.03, 4); for (let i = 0; i <= 5; i++) { const u = -w1 + 2 * w1 * i / 5, v = u + 2 * w1 / 5; m.bar([x + u, y0, z], [x + u, y1, z], 0.02, 0.02, 4); if (i < 5) m.bar([x + u, y0, z], [x + v, y1, z], 0.016, 0.016, 3).bar([x + u, y1, z], [x + v, y0, z], 0.016, 0.016, 3) } } }
  m.look(STEEL); for (const e of [-1, 1]) m.bar([x + e * h, eave, z0], [x + e * h, eave, z1], 0.04, 0.04, 5).bar([x + e * (h - 0.32), eave + 0.2, z0], [x + e * (h - 0.32), eave + 0.2, z1], 0.035, 0.035, 4)
}
/** Pavers in front of the podium, laid on the ground, with three drain gratings (52853). In the photo they are brown-red hexagons about 0.3 m wide; the texture library has no hexagons, so the common local paver stands in.
 * Colour: against the stone wall in the same shade, allowing the ground twice the sky. */
export function pavers(m: Mesher, g: Gnd) {
  const s = 3.5, ok = (x: number, z: number) => { const [a, b] = fromAxis(x, z), h = Math.atan2(a, -b) * 180 / Math.PI; return Math.hypot(a, b) < edge(h) - 1 }, y = (x: number, z: number) => { const [a, b] = fromAxis(x, z); return g(a, b) + 0.02 }; m.push().turn(ne.h + 180); m.look({ tex: TEX.paver_zigzag, col: 0x705b57, age: 0.4 })
  // Squares of 3.5 m, cut in four where the ground bends under them, so that the sheet stays 1 to 3 cm above what wheels and feet stand on.
  const lay = (x: number, z: number, s: number) => { const u = x + s, v = z + s, Y = [y(x, v), y(u, v), y(u, z), y(x, z)], bend = Math.max(Math.abs(y(x + s / 2, z + s / 2) - (Y[0] + Y[2]) / 2), Math.abs(y(x + s / 2, z) - (Y[2] + Y[3]) / 2), Math.abs(y(x + s / 2, v) - (Y[0] + Y[1]) / 2), Math.abs(y(x, z + s / 2) - (Y[0] + Y[3]) / 2), Math.abs(y(u, z + s / 2) - (Y[1] + Y[2]) / 2)); if (bend > 0.009 && s > 1) { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) lay(x + i * s / 2, z + j * s / 2, s / 2); return } m.quad([x, Y[0], v], [u, Y[1], v], [u, Y[2], z], [x, Y[3], z], x, v, u, z) }
  for (let x = -28; x < 28; x += s) for (let z = PZ + 0.1; z < 64; z += s) { const u = x + s, v = z + s; if (ok(x, v) && ok(u, v)) lay(x, z, s) }
  for (const [x, z] of [[-11.3, 2.1], [-1, 2.2], [9, 2.6]]) for (const [w, d, k, col] of [[0.52, 0.42, 0.012, 0x6b6764], [0.45, 0.35, 0.018, 0x121314]] as const) { const Z = PZ + z; m.look({ col, rough: 0.8, metal: 0.3 }).quad([x - w, y(x - w, Z + d) + k, Z + d], [x + w, y(x + w, Z + d) + k, Z + d], [x + w, y(x + w, Z - d) + k, Z - d], [x - w, y(x - w, Z - d) + k, Z - d]); if (k > 0.015) { m.look({ col: 0x4b4d4f, rough: 0.6, metal: 0.5 }); for (let i = -4; i <= 4; i++) { const u = x + i * 0.1; m.quad([u - 0.015, y(u, Z + d) + 0.024, Z + d], [u + 0.015, y(u, Z + d) + 0.024, Z + d], [u + 0.015, y(u, Z - d) + 0.024, Z - d], [u - 0.015, y(u, Z - d) + 0.024, Z - d]) } } }
  // Drain holes in the face of the parapet, each with its dark streak.
  for (const x of [-13.7, -12.7, -11.7, -8.4, -7.3, -5.5, -4.1, -2.7, 0.8, 2.2, 5.6, 7]) { const w = 0.05 + (Math.abs(x) * 7 % 1) * 0.04, k = PZ + 0.012; m.look({ col: 0x6f6053, rough: 1, age: 0 }).quad([x - w, -0.98, k], [x + w, -0.98, k], [x + w * 0.7, -0.53, k], [x - w * 0.7, -0.53, k]); m.look({ col: 0x0e0d0c, rough: 1, age: 0 }).quad([x - 0.045, -0.56, k + 0.006], [x + 0.045, -0.56, k + 0.006], [x + 0.045, -0.47, k + 0.006], [x - 0.045, -0.47, k + 0.006]) }
  m.pop()
}
/** Stone fence with steel panels, on the main road only (photos of 2012). */
const RUNS: [number, number, boolean][] = [[24, GATES.main[0], true], [GATES.main[1], 88.6, true]], piers = (a: number, b: number) => Math.max(1, Math.round((b - a) * Math.PI / 180 * 74 / 5.6))
/** Every globe lamp on a pier of the fence: x, z and height above the ground. */
export const globes = () => RUNS.flatMap(([a, b]) => { const n = piers(a, b); return Array.from({ length: (n >> 1) + 1 }, (_, i) => [...fr(a + (b - a) * 2 * i / n), 2.6] as [number, number, number]) })
/**
 * The north side as the photo 20483 of November 2025 shows it (camera solved from 16 lattice nodes, rms 2.7 px): along the slip road a white wall half a metre high with a steel rail and lamp posts, then an open way in,
 * then a kerb of yellow and black blocks with the same rail along the service lane, a lamp on a white plinth every 19 m, and behind it a polished floor up to the building with pots.
 * The four lamps along the lane come out within 2 m of the lane's mapped edge. guess: the white wall west of heading -18, which no photo shows.
 */
const LANE: readonly (readonly [number, number])[] = [[45.4, 57.1], [38.7, 58.8], [34.3, 60.4], [30.1, 62.3], [26, 63.7], [19.7, 63.7], [13.9, 64.8], [9.7, 65.3], [1.8, 65.6], [-3.8, 65.4], [-7.3, 64.8], [-9.6, 63.8], [-15.8, 61.2], [-22.5, 59.3], [-29.5, 58.3], [-36.7, 58.2], [-43.7, 59], [-50.5, 60.6], [-57.4, 63], [-63.7, 66.3]]
/** Inner edge of the mapped service lane (centre line of roads.json less 2.35 m) at a compass heading. */
const lane = (h: number) => { let i = 0; while (i < LANE.length - 2 && LANE[i + 1][0] > h) i++; const [a, b] = [LANE[i], LANE[i + 1]], t = Math.max(0, Math.min(1, (a[0] - h) / (a[0] - b[0]))); return a[1] + (b[1] - a[1]) * t - 2.35 }
const BEND = -32, POTS = [[[-32.4, -35.4], [-39.7, -38.6]], [[-28.2, -38.5], [-36.5, -41.2]]] as const, TERRACE = [-44, 28] as const, floorR = (h: number) => { const c = Math.cos((AX - h) * Math.PI / 180); return Math.min(lane(h) - 0.2, c > 0.5 ? 51.7 / c : 1e3) } // the straight front edge ends where it turns away from the axis
const sweepH = (a: number, b: number, step: number, r: (h: number) => number) => { const n = Math.max(1, Math.round((b - a) / step)); return Array.from({ length: n + 1 }, (_, i) => pt(r(a + (b - a) * i / n), a + (b - a) * i / n) as [number, number]) }
const WHITES = [[-72, GATES.nw[0]], [GATES.nw[1], -18], [-3, 24]] as const, whites = () => WHITES.map(([a, b]) => sweepH(a, b, 1.9, h => edge(h) - 0.45)), kerbs = () => sweepH(-63.7, -10, 2.25, lane)
export function north(m: Mesher, g: Gnd) {
  const KERB = 0.18, PIPE = { col: 0x77848f, rough: 0.5, metal: 0.3, age: 0.5 }
  const along = (P: [number, number][], up: number, f: (V: (t: number, k: number, y: number) => V3, L: number, i: number) => void) => { for (let i = 0; i + 1 < P.length; i++) { const p = P[i], q = P[i + 1], yp = g(p[0], p[1]), yq = g(q[0], q[1]), L = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L, V = (t: number, k: number, y: number): V3 => [p[0] + dx * t + dz * k, yp + (yq - yp) * t / L + y, p[1] + dz * t - dx * k]
    f(V, L, i); m.look(PIPE).bar(V(0, 0, up), V(0, 0, up + 0.9), 0.024, 0.024, 4).bar(V(0, 0, up + 0.9), V(L, 0, up + 0.9), 0.027, 0.027, 4).bar(V(0, 0, up + 0.45), V(L, 0, up + 0.45), 0.014, 0.014, 3); if (i + 2 === P.length) m.bar(V(L, 0, up), V(L, 0, up + 0.9), 0.024, 0.024, 4) } }
  const block = (V: (t: number, k: number, y: number) => V3, a: number, b: number, w: number, y0: number, y1: number, inner = true) => (inner ? m.quad(V(a, -w, y0), V(b, -w, y0), V(b, -w, y1), V(a, -w, y1)) : m).quad(V(b, w, y0), V(a, w, y0), V(a, w, y1), V(b, w, y1)).quad(V(a, -w, y1), V(b, -w, y1), V(b, w, y1), V(a, w, y1))
  for (const P of whites()) { along(P, 0.5, (V, L) => { m.look({ ...WHITE, age: 0.95 }); block(V, -0.03, L + 0.03, 0.15, -0.8, 0.5) }); m.look({ ...WHITE, age: 0.95 }); for (const [x, z] of [P[0], P[P.length - 1]]) m.box(x, g(x, z) - 0.8, z, 0.34, 1.32, 0.34) }
  along(kerbs(), KERB, (V, L, i) => { for (let k = 0; k < 5; k++) { m.look({ tex: TEX.kerb_paint, col: (i + k) % 2 ? 0x1f1f1e : 0xb9a24e, rough: 0.85, age: 0.8 }); block(V, k * L / 5 + 0.01, (k + 1) * L / 5 - 0.01, 0.13, -0.5, KERB, false) } m.look(CLAD).quad(V(0, -0.12, -2.4), V(L, -0.12, -2.4), V(L, -0.12, 0.02), V(0, -0.12, 0.02)) })
  for (const [x, z, up] of LAMPS) if (up) { m.push().move(x, g(x, z), z).turn(Math.atan2(x, -z) * 57.3); m.look({ ...WHITE, age: 0.9 }).box(0, -0.8, 0, up > 0.6 ? 1 : 0.75, 0.8 + up, 0.55); m.pop() }
  // Polished floor from the building to the lane, its edge, and the pots along the shop wall.
  const [a, b] = TERRACE, n = 15, H = (i: number) => BEND + (b - BEND) * i / n, EDGE_W = 0.8; for (let i = 0; i < n; i++) { const h = H(i), k = H(i + 1), p = floorR(h), q = floorR(k), P = p - EDGE_W, Q = q - EDGE_W; m.look(POLISH).quad(p3(42.4, h, -0.004), p3(42.4, k, -0.004), p3(Q, k, -0.004), p3(P, h, -0.004)); m.look(CLAD).quad(p3(P, h, -0.004), p3(Q, k, -0.004), p3(q, k, -0.004), p3(p, h, -0.004)).quad(p3(q, k, -1.8), p3(p, h, -1.8), p3(p, h, -0.004), p3(q, k, -0.004)) }
  // West of that the same pale floor goes on to heading -54 (aerial 27). In reality it stays level behind a retaining wall; our ground rises there by up to a metre, so the floor lies on it as far as BEND, in cells cut in four where the ground bends, and there one step of about 0.4 m leads up to the level floor (guess: the step).
  const up = (r: number, h: number): V3 => { const [x, z] = pt(r, h); return p3(r, h, g(x, z) + 0.06) } // 6 cm: at 2 cm the drawn ground came through in patches
  const lay = (h: number, k: number, s: number, t: number, A: (h: number) => number, B: (h: number) => number, cut: number) => {
    const V = (h: number, s: number) => up(A(h) + (B(h) - A(h)) * s, h), c = [V(h, s), V(k, s), V(k, t), V(h, t)], H = (h + k) / 2, S = (s + t) / 2, off = (p: V3, a: V3, b: V3) => Math.abs(p[1] - (a[1] + b[1]) / 2)
    if (cut && Math.max(off(V(H, S), c[0], c[2]), off(V(H, S), c[1], c[3]), off(V(H, s), c[0], c[1]), off(V(H, t), c[3], c[2]), off(V(h, S), c[0], c[3]), off(V(k, S), c[1], c[2])) > 0.017) for (const [a, b] of [[h, H], [H, k]]) for (const [p, q] of [[s, S], [S, t]]) lay(a, b, p, q, A, B, cut - 1); else m.quad(c[0], c[1], c[2], c[3])
  }
  for (const [h0, h1, r0] of [[-54, a, RIM], [a, BEND, 42.4]]) for (let i = 0; i < 3; i++) { const h = h0 + (h1 - h0) * i / 3, k = h + (h1 - h0) / 3, rim = (q: number) => floorR(q) - EDGE_W; m.look(POLISH); for (let t = 0; t < 4; t++) lay(h, k, t / 4, (t + 1) / 4, () => r0, rim, 2); m.look(CLAD); lay(h, k, 0, 1, rim, floorR, 2); if (h0 === a) { const A = up(floorR(h), h), B = up(floorR(k), k); m.quad([B[0], -1.8, B[2]], [A[0], -1.8, A[2]], A, B) } }
  // The way between the two rows of pots is beige.
  m.look({ tex: TEX.granite_clad, col: 0xb9ab9c, age: 0.3 }); { const [[a0, a1], [b0, b1]] = POTS, W = (s: number, t: number): V3 => { const P = (u: readonly number[], v: readonly number[], i: number) => u[i] + (v[i] - u[i]) * s, x = P(a0, a1, 0) * (1 - t) + P(b0, b1, 0) * t, z = P(a0, a1, 1) * (1 - t) + P(b0, b1, 1) * t; return [x, g(x, z) + 0.095, z] }; for (let i = 0; i < 8; i++) for (const t of [0.08, 0.5]) m.quad(W(i / 8, t + 0.42), W((i + 1) / 8, t + 0.42), W((i + 1) / 8, t), W(i / 8, t)) }
  // Two rows of pots lead from the lane to the building, and a planted bed lies in the floor further east (both placed from the aerial 27, +-1 m).
  for (const [A, B] of POTS) for (let i = 0; i < 9; i++) { const x = A[0] + (B[0] - A[0]) * i / 8, z = A[1] + (B[1] - A[1]) * i / 8, y = g(x, z) + 0.06; m.look({ col: 0x7d4630, rough: 0.9 }).lathe(x, y, z, [[0.15, 0], [0.2, 0.34], [0.05, 0.34]], 5); m.look({ tex: TEX.lawn, col: 0x4d6b2c, rough: 1, tri: true, age: 0 }).lathe(x, y + 0.3, z, [[0.1, 0], [0.28, 0.26], [0, 0.6]], 5) }
  m.push().move(-1.2, 0, -57.5).turn(-33); m.look(CLAD).box(0, -0.02, 0, 6, 0.2, 5.8, 'bt'); m.look({ tex: TEX.lawn, col: 0x6d8443, age: 0 }).quad([-3, 0.18, 2.9], [3, 0.18, 2.9], [3, 0.18, -2.9], [-3, 0.18, -2.9]); for (const [x, z, r] of [[-1.6, 1.4, 0.5], [1.2, -0.4, 0.42], [-1, -1.7, 0.46]]) bush(m, x, 0.18, z, r, 0.8); m.pop()
  m.look(CLAD); for (const [h, e, r] of [[BEND, -1, 42.4], [b, 1, 46.2]] as const) { const A = p3(r, h, -1.8), B = p3(floorR(h), h, -1.8), up = (p: V3): V3 => [p[0], -0.004, p[2]]; if (e > 0) m.quad(A, B, up(B), up(A)); else m.quad(B, A, up(A), up(B)) }
  for (const [i, h] of [-2.2, -10.4, -12.6, -15, -17.8, -20.5, -23.4, -26, -29, -31.4].entries()) { const [x, z] = pt(44 + (i % 3) * 0.25, h); m.look({ col: i % 2 ? 0x8a4a34 : 0x2f2d2b, rough: 0.9 }).lathe(x, 0, z, [[0.14, 0], [0.2, 0.32], [0.17, 0.32]], 7); bush(m, x, 0.3, z, 0.24 + (i * 7 % 5) * 0.04, 0.8) }
  for (const [i, h] of [3, 6.5, 9, 12.5, 15].entries()) { const [x, z] = pt(floorR(h) - 1.1, h); bush(m, x, 0, z, 0.5 + (i * 3 % 4) * 0.09, 0.8) }
}
/** Fence along the main road: grey stone, piers with white caps and globe lamps, dark blue steel panels with yellow diamonds. */
export function fence(m: Mesher, g: Gnd) {
  // The stretch from the main gate to the cabin is known from photos of 2012.
  for (const [a, b, panel] of RUNS) {
    const n = piers(a, b); for (let i = 0; i <= n; i++) {
      const h = a + (b - a) * i / n, p = fr(h), y = g(p[0], p[1]); m.push().move(p[0], y, p[1]).turn(h); m.look(RUBBLE).box(0, -0.5, 0, 0.62, panel ? 2.55 : 2.2, 0.62); m.look(WHITE).box(0, panel ? 2.05 : 1.7, 0, 0.76, 0.12, 0.76, ''); if (i % 2 === 0) globe(m, 0, panel ? 2.17 : 1.82, 0); m.pop(); if (i === n) continue
      const q = fr(h + (b - a) / n), yq = g(q[0], q[1]), L = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L, w = panel ? 0.85 : 1.55
      const V = (t: number, k: number, up: number): V3 => [p[0] + dx * t + dz * k, y + (yq - y) * t / L + up, p[1] + dz * t - dx * k], face = (k: number, y0: number, y1: number, d0 = 0.3, d1 = L - 0.3) => { m.quad(V(d1, k, y0), V(d0, k, y0), V(d0, k, y1), V(d1, k, y1)); m.quad(V(d0, -k, y0), V(d1, -k, y0), V(d1, -k, y1), V(d0, -k, y1)) }
      m.look(RUBBLE); face(0.2, -0.5, w); m.look(WHITE); m.quad(V(L - 0.3, 0.24, w + 0.08), V(0.3, 0.24, w + 0.08), V(0.3, -0.24, w + 0.08), V(L - 0.3, -0.24, w + 0.08)); face(0.24, w, w + 0.08)
      if (panel) { m.look({ col: 0x26305e, rough: 0.5, age: 0.5 }); const o: V3 = [dz, 0, -dx]; for (const u of [w + 0.14, w + 1.02]) strut(m, V(0.3, 0, u), V(L - 0.3, 0, u), 0.05, 0.05, o); m.look({ tex: PATTERN.bars, pitch: 0.14, fill: 0.13, col: 0x26305e }, BUCKET.CUT).quad(V(L - 0.3, 0, w + 0.14), V(0.3, 0, w + 0.14), V(0.3, 0, w + 1.02), V(L - 0.3, 0, w + 1.02)); m.look({ col: 0xd9b23a, rough: 0.5, age: 0.4 }); for (let k = 0; k < 4; k++) { const c = 0.3 + (L - 0.6) * (k + 0.5) / 4, u = w + 0.58, D: V3[] = [V(c - 0.22, 0.02, u), V(c, 0.02, u + 0.3), V(c + 0.22, 0.02, u), V(c, 0.02, u - 0.3)]; for (let j = 0; j < 4; j++) { const A = D[j], B = D[(j + 1) % 4], C = V(c, 0.02, u), i = (P: V3): V3 => [C[0] + (P[0] - C[0]) * 0.86, C[1] + (P[1] - C[1]) * 0.86, C[2] + (P[2] - C[2]) * 0.86]; m.quad(A, B, i(B), i(A)).quad(B, A, i(A), i(B)) } } }
    }
  }
  mainGate(m, g)
}
function globe(m: Mesher, x: number, y: number, z: number) { m.look({ col: 0x8f9290, rough: 0.6 }).lathe(x, y, z, [[0.07, 0], [0.07, 0.22]], 6); m.look({ col: 0xfff4e2, rough: 0.4, glow: 0.75, age: 0.2 }).lathe(x, y + 0.2, z, [[0.09, 0], [0.2, 0.1], [0.24, 0.24], [0.19, 0.38], [0.08, 0.46], [0, 0.48]], 8) }
/** The old main gate, shut: two blue leaves with wheels, a gold lotus where they meet, fine yellow mesh. */
function mainGate(m: Mesher, g: Gnd) {
  const [a, b] = GATES.main, p = fr(a), q = fr(b), c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], L = Math.hypot(q[0] - p[0], q[1] - p[1]) - 0.7, y = g(c[0], c[1]); m.push().move(c[0], y + 0.08, c[1]).turn((a + b) / 2 + 180); const B = { col: 0x27356b, rough: 0.45, age: 0.5 }, Y = { col: 0xc79a34, rough: 0.5, age: 0.4 }
  m.look(B); for (const u of [0.05, 1.85]) m.box(0, u, 0, L, 0.09, 0.07, ''); for (const x of [-L / 2, 0, L / 2]) m.box(x, 0.05, 0, 0.09, 1.9, 0.08, ''); const wheel = (x: number, r: number, n = 14) => { for (let i = 0; i < n; i++) { const s = i / n * 6.2832, t = (i + 1) / n * 6.2832; m.bar([x + r * Math.cos(s), 1 + r * Math.sin(s), 0], [x + r * Math.cos(t), 1 + r * Math.sin(t), 0], 0.035, 0.035, 4) } }
  for (const x of [-L * 0.36, L * 0.36]) { wheel(x, 0.62); wheel(x, 0.26, 10) } wheel(0, 0.74); for (const e of [-1, 1]) m.box(e * L * 0.18, 0.98, 0, L * 0.18, 0.06, 0.05, '')
  m.look(Y); for (let i = 0; i < 12; i++) { const s = i / 12 * 6.2832; m.bar([0.2 * Math.cos(s), 1 + 0.2 * Math.sin(s), 0.05], [0.6 * Math.cos(s), 1 + 0.6 * Math.sin(s), 0.05], 0.06, 0.02, 4) } m.look({ tex: PATTERN.chain, pitch: 0.09, fill: 0.16, col: 0xc79a34 }, BUCKET.CUT).quad([-L / 2, 0.1, -0.02], [L / 2, 0.1, -0.02], [L / 2, 1.85, -0.02], [-L / 2, 1.85, -0.02]); m.pop()
}
/** SE gate: off-white cabin with a deep flat roof and a shallow dome, bare grey today (50970, November 2025; it was white in 2008), SECURITY twice, yellow steel gate beside it. Place and size from two photos (kv3048282_39, cybertowers_hyd), +-2 m. */
export function gate(m: Mesher, g: Gnd) {
  const { x, z, h, half: H } = CABIN, y = g(x, z), P = { tex: TEX.plaster_stained, col: 0xa9a59d, rough: 0.9, age: 0.95 }, W = 3.7
  // Frame: the cabin's +x looks at the main road (NE), its +z at the gate (SE).
  m.push().move(x, y, z).turn(h); m.look(P).box(0, 2.35, 0, 2 * H, 0.85, 2 * H, 'b'); m.look({ col: 0x8a857c, rough: 0.9 }).quad([-H, 2.35, -H], [H, 2.35, -H], [H, 2.35, H], [-H, 2.35, H]); m.look({ tex: TEX.concrete, col: 0x8f9295, age: 0.7 }); const d: [number, number][] = []; for (let i = 0; i <= 7; i++) { const t = i / 7 * 1.05; d.push([3.35 * Math.sin(1.05 - t) / Math.sin(1.05), 1.95 * (Math.cos(1.05 - t) - Math.cos(1.05)) / (1 - Math.cos(1.05))]) } m.lathe(-0.3, 3.2, -0.3, d, 24)
  m.look(P); const wall = (s: number, f: (u: number, v: number, w: number, k: number, skip?: string) => void) => { f(0, -1, 2 * W, 1.9); f(-W + 0.35, 0.9, 0.7, 1.45); f(W - 0.35, 0.9, 0.7, 1.45); f(0, 2.1, 2 * W, 0.25); void s }
  wall(0, (u, v, w, k) => m.box(W + 0.35, v, u, 0.25, k, w, '')); wall(1, (u, v, w, k) => m.box(u, v, W - 0.6, w, k, 0.25, '')); m.box(0, -1, -W, 2 * W, 3.35, 0.25).box(-W, -1, 0, 0.25, 3.35, 2 * W)
  m.glass(...GLASS.black, 0.9, 31, { rooms: ROOMS.lobby, joints: 0, spandrel: 0 }).quad([W + 0.3, 0.9, W - 0.7], [W + 0.3, 0.9, -W + 0.7], [W + 0.3, 2.1, -W + 0.7], [W + 0.3, 2.1, W - 0.7], 0, 0.3, 2, 0.75).quad([-W + 0.7, 0.9, W - 0.65], [W - 0.7, 0.9, W - 0.65], [W - 0.7, 2.1, W - 0.65], [-W + 0.7, 2.1, W - 0.65], 0, 0.3, 2, 0.75)
  m.look({ col: 0x8c8f90, rough: 0.5, metal: 0.4 }); for (const u of [-1, 1]) m.box(W + 0.42, 0.9, u, 0.08, 1.2, 0.06, '').box(u, 0.9, W - 0.55, 0.06, 1.2, 0.08, ''); m.box(W + 0.42, 1.45, 0, 0.08, 0.05, 2 * W - 1.4, '').box(0, 1.45, W - 0.55, 2 * W - 1.4, 0.05, 0.08, '')
  for (const s of [0, 1]) { m.push(); if (s) m.move(H, 2.42, H - 1.05).turn(-90); else m.move(H - 1.05, 2.42, H); m.look({ col: 0xf0f0ec, rough: 0.5 }).box(0, 0, 0.02, 1.9, 0.62, 0.05, 'n'); m.look({ col: 0x24408c, rough: 0.5 }); letters(m, 'SECURITY', 0, 0.15, 0.05, 0.31, 0.015, 0.17); m.pop() }
  // The opening reaches over the mapped service road (OSM way under edge 2701); the far post is a guess.
  // Yellow gate with dark blue bars, its thick post with a globe lamp, and white bollards on the footpath side.
  const Yl = { col: 0xd9a21c, rough: 0.5, age: 0.5 }; m.push().move(H - 0.5, 0, H + 1); const leaf = (z0: number, L: number) => { m.look(Yl); for (const u of [0.15, 1.65]) m.box(0, u, z0 + L / 2, 0.12, 0.14, L, ''); for (const v of [z0 + 0.06, z0 + L - 0.06]) m.box(0, 0.15, v, 0.12, 1.6, 0.12, ''); m.look({ col: 0x23306a, rough: 0.5 }); for (let i = 1; i < L / 0.16 - 1; i++) m.box(0, 0.29, z0 + i * 0.16, 0.03, 1.36, 0.03, 'bt') }
  m.look(Yl).box(0, -0.5, 0, 0.42, 2.7, 0.42); globe(m, 0, 2.2, 0); leaf(-1.6, 1.4); m.push().move(0, 0, 0.3).turn(78); leaf(0, 4.2); m.pop(); m.look(Yl).box(0, -0.5, 13.3, 0.42, 2.5, 0.42); m.push().move(0, 0, 13).turn(86); leaf(0, 4.2); m.pop()
  m.look({ col: 0x26348a, rough: 0.5 }).box(0.3, 1.15, 0.6, 0.05, 0.8, 1.1, ''); m.push().move(0.33, 1.68, 0.6).turn(-90); m.look({ col: 0xf2f2ee }); letters(m, 'ENTRY', 0, 0, 0, 0.17, 0.01, 0.17); m.pop(); m.pop(); m.pop()
}
/** Black cast lamp posts with two white cups. Two on the N side (77219) and [42.4, -47.6] (52853) are placed from photos by arm width, +-1.5 m; the others are a guess. */
/** x, z and height of the plinth they stand on. The first six are cast from 20483. */
export const LAMPS: [number, number, number?][] = [[...fr(10.3), 0.5], [...fr(2.1), 0.5], ...[-11.2, -28.6, -47.5, -63.2].map(h => [...pt(lane(h) - 0.3, h), 0.9] as [number, number, number]), fromAxis(28, 52.7), [19.6, -56], fromAxis(-26, 53), fromAxis(-16.7, 62.6), [42.4, -47.6], [73.2, 10.1], [58, 30]]
export function lamps(m: Mesher, g: Gnd) { for (const [x, z, up = 0] of LAMPS) { m.push().move(x, g(x, z) + up, z).turn(Math.atan2(x, -z) * 57.3); m.look(BLACK).lathe(0, 0, 0, [[0.2, -0.3], [0.2, 0.25], [0.12, 0.4], [0.075, 0.9], [0.055, 4.2], [0.09, 4.3], [0, 4.85]], 6).box(0, 4.18, 0, 0.95, 0.09, 0.1, ''); for (const e of [-0.45, 0.45]) { m.look(BLACK).lathe(e, 4.22, 0, [[0.07, 0], [0.1, 0.15], [0.06, 0.3]], 6); m.look({ col: 0xfff1da, rough: 0.45, glow: 0.9, age: 0.2 }).lathe(e, 4.5, 0, [[0.07, 0], [0.2, 0.3], [0.21, 0.34], [0, 0.36]], 6) } m.pop() } }
/** Small things: diamonds in the podium floor, pots and cones along the walls, clipped shrubs, parked scooters' bay marks. */
export function clutter(m: Mesher, g: Gnd) {
  m.push().turn(ne.h + 180); m.look({ tex: TEX.granite_clad, col: 0x4a3f3b, age: 0.1 }); const dia = (x: number, z: number, a: number, b: number) => m.quad([x, 0.012, z + b], [x + a, 0.012, z], [x, 0.012, z - b], [x - a, 0.012, z])
  for (const e of [-1, 1]) for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) { const z = 31.5 + i * 2, x = e * (3.2 + k * 2.2 + (i % 2) * 1.1); if (Math.abs(x) < 9.6 + (z - 28.8) * 0.36) dia(x, z, 0.62, 0.62) } m.quad([-1.15, 0.01, 50], [-1, 0.01, 50], [-1, 0.01, 31], [-1.15, 0.01, 31]).quad([1, 0.01, 50], [1.15, 0.01, 50], [1.15, 0.01, 31], [1, 0.01, 31])
  for (const e of [-1, 1]) for (let i = 0; i < 11; i++) { const t = 0.08 + i * 0.085, x = e * (ne.hw + (ne.ow - ne.hw) * t - 0.55), z = ne.g + (ne.o - ne.g) * t; if (i % 3 === 2) { cone(m, x - e * 0.15, z + 0.3) } m.look({ col: i % 2 ? 0x8a4a34 : 0x55504a, rough: 0.9 }).lathe(x, 0, z, [[0.14, 0], [0.2, 0.32], [0.17, 0.32]], 7); bush(m, x, 0.3, z, 0.3 + (i * 7 % 5) * 0.03, 0.5) }
  m.pop()
  // Clipped shrubs in the two raised beds beside the front (52853), then along the undercroft (photo 2008).
  m.push().turn(ne.h + 180); for (const [x, z, s] of [[29.2, 50.3, .8], [31, 49.2, .75], [32.8, 50.4, .7], [29.6, 47.4, .85], [31.8, 46.6, .7], [30.2, 44.8, .7], [-24.4, 50, .75], [-26.2, 49.2, .8], [-24.6, 47.6, .7], [-26.6, 46.4, .85], [-24.8, 45, .75], [-27, 44.2, .6]]) bush(m, x, 0, z, s, 0.7); m.pop()
  for (const [h, r, s] of [[96, 57.5, .65], [100, 56, .7], [104, 58, .6], [108, 55.5, .75], [112, 57, .6], [116, 56, .7], [121, 57, .7]]) { const [x, z] = pt(r, h); bush(m, x, g(x, z) - 0.1, z, s, 0.75) }
}
const cone = (m: Mesher, x: number, z: number) => { m.look({ col: 0xc8442a, rough: 0.6 }).box(x, 0, z, 0.36, 0.04, 0.36).lathe(x, 0.04, z, [[0.14, 0], [0.09, 0.3]], 7).lathe(x, 0.44, z, [[0.07, 0], [0.03, 0.24]], 7); m.look({ col: 0xeeeeea, rough: 0.6 }).lathe(x, 0.34, z, [[0.09, 0], [0.07, 0.1]], 7) }
function bush(m: Mesher, x: number, y: number, z: number, r: number, k: number) { const big = r > 0.5; m.look({ tex: TEX.lawn, col: 0x4d6b2c, rough: 1, tri: true, age: 0 }).lathe(x, y, z, big ? [[r * 0.6, 0], [r, r * k * 0.7], [r * 0.85, r * k * 1.4], [r * 0.4, r * k * 1.85], [0, r * k * 1.95]] : [[r * 0.6, 0], [r, r * k * 0.8], [r * 0.7, r * k * 1.6], [0, r * k * 1.95]], big ? 8 : 6) }

export function walls(s: Solids, g: Gnd, y: number) {
  const W = (a: readonly [number, number], b: readonly [number, number], lo: number, hi: number) => s.addWall(AT[0] + a[0], AT[1] + a[1], AT[0] + b[0], AT[1] + b[1], y + POD + lo, y + POD + hi), loop = (p: (readonly [number, number])[], lo: number, hi: number, shut = true) => { for (let i = 0; i < p.length - (shut ? 0 : 1); i++) W(p[i], p[(i + 1) % p.length], lo, hi) }
  // The plinth stops wheels and walkers where it is a step; where its walk lies on the ground (rim) nothing stands in the way before the wall of the drum.
  const tb = TERRACE[1], north = sweepH(BEND, tb, 5, floorR), at = (h: number) => pt(RIM, h) as [number, number], rims = rim(g), [P, Q] = FRONT.ramps, B = FRONT.back; for (const o of rims) if (!o.low) loop(sweepH(o.a, o.b, 8, () => RIM), -2, 1, false); else for (const h of [o.a, o.b]) if (Math.abs(h - 360 - TERRACE[0]) > 0.01) W(at(h), pt(42.6, h), -2, 1)
  loop([pt(42.6, BEND), ...north, at(tb)], -2, 1, false); const pod = [at(AX - 21), fromAxis(P.lawn, B), ...[[P.lawn, P.z], P.b[0], P.b[1], P.a[1], P.a[0], Q.a[0], Q.a[1], Q.b[1], Q.b[0], [Q.lawn, Q.z], [Q.lawn, B]].map(p => fromAxis(p[0], p[1])), at(AX + 21)] as [number, number][]; loop(pod, -2, 0.7, false)
  loop(Array.from({ length: 28 }, (_, i) => pt(42.6, i * 360 / 28)), -2, 45)
  for (const [p, q] of POTS) { const b = g(p[0], p[1]), c = g(q[0], q[1]); W(p, q, Math.min(b, c) - 0.5, Math.max(b, c) + 0.8) }
  for (const P of [...whites(), kerbs()]) for (let i = 0; i + 1 < P.length; i += 2) { const q = P[Math.min(i + 2, P.length - 1)], b = g(P[i][0], P[i][1]); W(P[i], q, b - 1, b + 1.3) }
  for (const [a, b] of [[24, 88.6]]) { const k = Math.ceil((b - a) / 4); for (let i = 0; i < k; i++) { const p = fr(a + (b - a) * i / k), q = fr(a + (b - a) * (i + 1) / k), b0 = g(p[0], p[1]); W(p, q, b0 - 1, b0 + 1.9) } }
  const c = CABIN, t = c.h * Math.PI / 180, L = (x: number, z: number): [number, number] => [c.x + x * Math.cos(t) - z * Math.sin(t), c.z + x * Math.sin(t) + z * Math.cos(t)], b = g(c.x, c.z); loop([L(-3.8, -3.8), L(4.1, -3.8), L(4.1, 3.2), L(-3.8, 3.2)], b - 1, b + 3); for (const [z, k] of [[5.6, 0.9], [18.3, 0.3]]) W(L(3.8, z), L(3.8 - 4.1, z + k), b - 1, b + 1.8) // the open leaves
  for (const z of [5.3, 18.6]) { const p = L(3.8, z); s.addCircle(AT[0] + p[0], AT[1] + p[1], 0.3, y + POD + b - 1, y + POD + b + 2.2) }
  for (const [x, z] of LAMPS) s.addCircle(AT[0] + x, AT[1] + z, 0.2, y + POD + g(x, z) - 1, y + POD + g(x, z) + 4.5)
}
