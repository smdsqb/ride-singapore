import type { Mesher } from '../../core/mesh'
import type { Deck } from '../../core/ground'
// Sizes of the bridge and its own axes. s: metres east along the axis from the W pylon, t: metres to the right of that (south), u: metres above the road.
// Every number is from docs/research/landmarks/cable-bridge.md unless it says guess.
export const S0 = -96, S1 = 329.85, PY = [0, 233.85] as const
const W: [number, number] = [632.3, 724.1], E: [number, number] = [858.9, 666.4]
export const AT: [number, number] = [745.6, 695.25]
/** Half widths across the deck. */
export const T = { median: 1.35, kerb: 0.35, road: 10.75, path: 11.1, edge: 12.9, /** ripple rails */ ripple: [0.85, 11.26, 12.72] as const, /** guard rails */ guard: [1.17, 10.93] as const }
export const LENS = (S1 - S0) / 86 // 4.95 m from crossing to crossing: 47.35 of them counted between the pylons in the two drone photographs of 21 August 2026 at full size (4.94 m)
export const RIB = (S1 - S0) / 125 // 3.41 m
/** Metres from the pylon to where each stay meets the deck, lowest stay first. Measured on the drone photographs of 21 August 2026 at full size (aerial_view_of_durgam_cheruvu_cable_bridge.jpg and ..._and_hitech_city.jpg on
 *  Commons): both cameras solved on the pylons (2.4 and 2.7 pixels), every stay as a line of up to 17 points (2 cm), the rail's lenses as a ruler. The steps are even: 6.70 m, two ribs, and 3.35 m for the last five of the
 *  back spans; the four fans agree to 0.4 m. The nearest stay of the western back span is hidden and follows the others. */
export const DECK = {
  main: [18.1, 24.8, 31.5, 38.2, 44.9, 51.6, 58.3, 65, 71.7, 78.4, 85.1, 91.9, 98.6],
  back: [18.1, 24.8, 31.5, 38.2, 44.9, 51.6, 58.3, 64.9, 68.2, 71.6, 74.9, 78.2, 81.5],
} as const
/** Height of the anchors on the pylon above the road, lowest first, from the same lines: the eight readings of each stay lie within 0.3 m. */
export const ANCHOR = [11.8, 13.15, 14.3, 15.4, 16.45, 17.5, 18.5, 19.5, 20.4, 21.35, 22.25, 23.2, 24.1]
/** Laser levels of the road (data/survey/deck_levels.csv) as [s, y], used only when the deck file does not hold the finished bridge. */
const LASER: [number, number][] = [[-96, 21.3], [-30.2, 21.9], [203, 22.45], [261.8, 22.75], [330, 22.95]]
export interface Frame { /** W pylon */ x: number; z: number; dx: number; dz: number; road(s: number): number; from: 'decks' | 'laser'; /** height of the road for shaders: a polynomial of the fourth degree in (s - 117) / 213, within 5 cm */ poly: number[] }
const lerp = (l: [number, number][], s: number) => { let i = 1; while (i < l.length - 1 && l[i][0] < s) i++; const a = l[i - 1], b = l[i]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1))) }
/** In Node (the accuracy tool) the ground has no decks yet; there they are read from the baked file. */
const decksOf = (g: { decks?: Deck[] }): Deck[] => { if (g.decks?.length) return g.decks; try { const fs = (globalThis as any).process?.getBuiltinModule?.('fs'); if (!fs) return []; const j = JSON.parse(fs.readFileSync('public/world/decks.json', 'utf8')); return Array.isArray(j) ? j : j.decks ?? [] } catch { return [] } }
/** The same curve as a table of one-metre steps, because it is asked tens of thousands of times while building. */
const quick = (y: (s: number) => number) => { const a = S0 - 12, n = Math.ceil(S1 - S0) + 24, l = Float64Array.from({ length: n + 1 }, (_, i) => y(a + i)); return (s: number) => { const q = Math.max(0, Math.min(n - 1e-6, s - a)), i = q | 0; return l[i] + (l[i + 1] - l[i]) * (q - i) } }
let memo: { key: unknown; f: Frame } | null = null
/** The axis: the middle between the two carriageway decks as baked, with the measured pylons projected on it. */
export function frame(g: { decks?: Deck[] }): Frame {
  const key = g.decks ?? g; if (memo && memo.key === key) return memo.f
  const L = Math.hypot(E[0] - W[0], E[1] - W[1]), ux = (E[0] - W[0]) / L, uz = (E[1] - W[1]) / L, line: { t: [number, number][]; y: [number, number][] }[] = []
  for (const d of decksOf(g)) { if (d.kind !== 'cable') continue
    const q = d.pts.map(p => ({ s: (p[0] - W[0]) * ux + (p[2] - W[1]) * uz, t: -(p[0] - W[0]) * uz + (p[2] - W[1]) * ux, y: p[1] })).filter(p => p.s > S0 - 8 && p.s < S1 + 8 && Math.abs(p.t) < 11); if (q.length < 2) continue
    const near = line.find(l => Math.sign(l.t[0][1]) === Math.sign(q[0].t)) ?? (line.push({ t: [], y: [] }), line[line.length - 1]); for (const p of q) { near.t.push([p.s, p.t]); near.y.push([p.s, p.y]) } }
  for (const l of line) { l.t.sort((a, b) => a[0] - b[0]); l.y.sort((a, b) => a[0] - b[0]) }
  const full = line.length === 2 && line.every(l => l.t[0][0] < S0 + 12 && l.t[l.t.length - 1][0] > S1 - 12), mid = (s: number) => (lerp(line[0].t, s) + lerp(line[1].t, s)) / 2, y = (s: number) => (lerp(line[0].y, s) + lerp(line[1].y, s)) / 2
  const good = full && [S0, 0, 117, 233, S1].every(s => Math.abs(mid(s)) < 1.5 && Math.abs(Math.abs(lerp(line[0].t, s) - mid(s)) - 6.45) < 0.8 && Math.abs(lerp(line[0].y, s) - lerp(line[1].y, s)) < 0.4 && Math.abs(y(s) - lerp(LASER, s)) < 2.5)
  let f: Omit<Frame, 'poly'>
  if (good) { const a = mid(0), b = mid(PY[1]), x0 = W[0] - uz * a, z0 = W[1] + ux * a, x1 = W[0] + ux * PY[1] - uz * b, z1 = W[1] + uz * PY[1] + ux * b, l = Math.hypot(x1 - x0, z1 - z0); f = { x: x0, z: z0, dx: (x1 - x0) / l, dz: (z1 - z0) / l, road: y, from: 'decks' } }
  else { const r = (s: number) => lerp(LASER, s); f = { x: W[0], z: W[1], dx: ux, dz: uz, road: r, from: 'laser' } }
  f.road = quick(f.road); memo = { key, f: { ...f, poly: fit(f.road) } }; return memo.f
}
/** Least squares over every metre of the bridge. */
function fit(road: (s: number) => number, n = 4) {
  const A = Array.from({ length: n + 1 }, () => new Float64Array(n + 2)); for (let s = S0; s <= S1; s++) { const x = (s - 117) / 213; for (let i = 0; i <= n; i++) { for (let j = 0; j <= n; j++) A[i][j] += x ** (i + j); A[i][n + 1] += x ** i * road(s) } }
  for (let i = 0; i <= n; i++) for (let r = 0; r <= n; r++) if (r !== i) { const q = A[r][i] / A[i][i]; for (let c = i; c <= n + 1; c++) A[r][c] -= q * A[i][c] }
  return A.map((r, i) => r[n + 1] / r[i])
}
/** World position of a point given in the bridge's own axes. */
export const world = (f: Frame, s: number, t: number, u: number): [number, number, number] => [f.x + f.dx * s - f.dz * t, f.road(s) + u, f.z + f.dz * s + f.dx * t]
/** Sets the mesher to x = s, z = t; y stays metres above the landmark's own zero. */
export const axes = (m: Mesher, f: Frame) => m.push().move(f.x - AT[0], 0, f.z - AT[1]).turn(-Math.atan2(-f.dz, f.dx) * 180 / Math.PI)
/** Outer edge of the pylon, metres from its centre along the road, by height. Straight column, then the arms open like a tulip. */
const OUT: [number, number][] = [[0, 2.2], [13, 2.2], [15, 2.22], [17, 2.34], [18, 2.53], [19, 2.8], [20, 3.14], [21, 3.54], [22, 3.98], [23, 4.46], [24, 4.94], [25, 5.4], [26, 5.8], [26.8, 6.02], [27.4, 5.98], [27.8, 5.7], [28, 5.25]]
export const outer = (u: number) => lerp(OUT, u)
/** Half width of the leaf by height: point at the bottom, widest at 28.5 to 30 m, then nearly straight to a point on top; the level ridge on top runs across the road (durgam_cheruvu_97127.jpg, read every 40 px). */
export const LEAF: [number, number][] = [[19.3, 0.04], [20.6, 0.62], [22, 1.32], [23.4, 2.02], [24.8, 2.72], [26.2, 3.34], [27.4, 3.78], [28.5, 4.0], [29.6, 4.0], [30.7, 3.78], [31.8, 3.3], [33.1, 2.6], [34.5, 1.8], [36, 0.98], [37.2, 0.36], [37.9, 0.1]]
export const leaf = (u: number) => lerp(LEAF, u)
/** Extra depth of the girder over a pier, 1 at the pier to 0 at 17 m: read off rib by rib in durgam_cheruvu_10764.jpg. */
const HAUNCH: [number, number][] = [[0, 1], [1.7, 1], [5.1, 0.74], [8.5, 0.42], [11.9, 0.17], [15.3, 0.04], [18, 0]]
export const haunch = (s: number) => Math.max(lerp(HAUNCH, Math.abs(s - PY[0])), lerp(HAUNCH, Math.abs(s - PY[1])))
/** Heights above the road of the web's foot (|t| = 5) and of the soffit in the middle. */
export const foot = (s: number) => -(3.95 + 3.55 * haunch(s)), soffit = (s: number) => -(5.3 + 3.4 * haunch(s))
/** Length of the smooth thicker collar in which every stay leaves the pylon, metres along the stay (the drone photographs of August 2026): the ribbons and the pattern in the shader both take it from here. */
export const COLLAR = 5.4
export interface Stay { pylon: 0 | 1; /** towards +s or -s */ way: 1 | -1; /** 0 lowest .. 12 */ i: number; /** at the pylon */ a: [number, number]; /** at the deck */ b: [number, number]; /** direction from a to b, in s and u */ ds: number; du: number; len: number }
/** All 52 stays as [s, height above landmark road line]. The lowest pylon anchor serves the nearest deck anchor. */
export function stays(): Stay[] {
  const o: Stay[] = []
  for (const p of [0, 1] as const) for (const way of [-1, 1] as const) { const list = (p === 0) === (way === 1) ? DECK.main : DECK.back
    list.forEach((d, i) => { const u = ANCHOR[i], a: [number, number] = [PY[p] + way * (outer(u) - 0.25), u], b: [number, number] = [PY[p] + way * d, 0.15], ds = b[0] - a[0], du = b[1] - a[1], len = Math.hypot(ds, du); o.push({ pylon: p, way, i, a, b, ds: ds / len, du: du / len, len }) }) }
  return o
}
/** Codes that the bridge's own shader reads from the mesher's `glow`. */
export const CODE = { plain: 0, rail: 1, slit: 2, kerb: 3, leaf: 4, sheet: 5, lamp: 6, red: 7, under: 8, /** box beams, posts and base plates of the guard rail */ guard: 9, /** upright bars and posts of the ripple rail */ bar: 10 } as const
export const code = (c: number) => c / 20
