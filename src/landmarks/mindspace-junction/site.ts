import { letters } from '../../build/letters'
import type { Mesher, V3 } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * Mindspace Junction: where everything stands. World metres (x east, z south), heights in metres above 560 m. Dossier: docs/research/landmarks/mindspace-junction.md.
 * The cameras of photos 30932, 94522 and 28923 were solved from the ring itself (outer radius 31.5 m, soffit 35.0), rest error 3 to 12 px of 1440; ring columns,
 * the way the SE leg joins and the turn of the pylons come from them.
 */
export type P = readonly [number, number]
/** One slice of the building work: near() and close() are lists of these, each best under 2 ms, all into the same Mesher. */
export type Part = (m: Mesher, ctx: Ctx, y: number) => void
export const AT: P = [-391, -246]
/** S ring: centre, radius of the deck's middle, top of the edge cladding. N ring the same. Measured (dossier section 7 and 8). */
export const S = { x: -391, z: -246, r: 29.55, top: 36.9 } as const, N = { x: -281, z: -430, r: 26.75, top: 28.9 } as const
/** Half width of the deck, height of the two steps of planks, fins, frame. Measured. The lower step leans inwards by `lean` (estimated on photo 20568). */
export const D = { half: 1.95, upper: 0.7, edge: 1.9, lean: 0.34, fin: 1.25, frame: 3.6, rail2: 0.36, bay: 3.5, fins: 0.2, plank: 0.48 } as const
export const COL = {
  clad: 0x6a5f57, cladLow: 0x50443f, soffit: 0x806a59, joint: 0x3a2c25, fin: 0x74827f, frame: 0x8b8f90, trunk: 0x66452f, red: 0xa93038, brown: 0x8a6151, steel: 0xb9bfc6, cell: 0x75716a,
  yellow: 0xecc010, granite: 0x4a4644, beige: 0xb7a48c, stone: 0xa39a8c, hedge: 0x4c6b24, gold: 0xa3a432, lawn: 0x55702a,
} as const
export type G = (x: number, z: number) => number
export const ground = (ctx: Ctx): G => (x, z) => ctx.ground.base(x, z)
/** One station of a deck: place, top of the edge, unit vector to its right. */
export interface St { x: number; z: number; y: number; nx: number; nz: number; s: number }
export type Span = readonly [number, number]
export interface Run { id: string; st: St[]; closed: boolean; /** as edge(), but running 0.5 m on into the other deck, so that no slit stays open at a joint */ skin(i: number, side: number): Span | null; /** the part of the edge of bay i, 0..1, that is not inside another deck; side -1 left, 1 right */ edge(i: number, side: number): Span | null; /** posts and sails over this bay */ roof(i: number): boolean }

const smooth = (p: readonly (readonly number[])[], times = 2) => { let q = p.map(v => [...v]); for (let k = 0; k < times; k++) { const o = [q[0]]; for (let i = 0; i + 1 < q.length; i++) { const a = q[i], b = q[i + 1]; if (i) o.push(a.map((v, j) => v * 0.75 + b[j] * 0.25)); else o.push(a.map((v, j) => (v + b[j]) / 2)); if (i + 2 < q.length) o.push(a.map((v, j) => v * 0.25 + b[j] * 0.75)) } o.push(q[q.length - 1]); q = o } return q }
function stations(path: readonly (readonly number[])[], step: number): St[] {
  const L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])); const n = Math.max(1, Math.round(L[L.length - 1] / step)), at = (s: number) => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1]); return path[i].map((v, j) => path[i - 1][j] + (v - path[i - 1][j]) * t) }
  return Array.from({ length: n + 1 }, (_, i) => { const s = L[L.length - 1] * i / n, p = at(s), a = at(Math.max(0, s - 0.6)), b = at(Math.min(L[L.length - 1], s + 0.6)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { x: p[0], z: p[1], y: p[2], nx: -(b[1] - a[1]) / l, nz: (b[0] - a[0]) / l, s } })
}
/** Point on a ring at a compass angle, `o` metres outside the middle of its deck. */
export const onRing = (c: { x: number; z: number; r: number }, deg: number, o = 0): P => [c.x + (c.r + o) * Math.sin(deg * Math.PI / 180), c.z - (c.r + o) * Math.cos(deg * Math.PI / 180)]
/** Angles run clockwise, so the right-hand side is the inside of the ring. */
const circle = (c: { x: number; z: number; r: number; top: number }, n: number, first: number): St[] => Array.from({ length: n + 1 }, (_, i) => { const a = (first * Math.PI / 180) + i % n / n * Math.PI * 2, s = Math.sin(a), k = Math.cos(a); return { x: c.x + c.r * s, z: c.z - c.r * k, y: c.top, nx: -s, nz: k, s: i / n * Math.PI * 2 * c.r } })
/** The long deck: from the landing of the metro's walkway (metro-stations draws it, floor 42.61) level beside the roofed stair, past the N end of the gate and in front of Building 9, to a bend into the ramp.
 * Plan +-3 m (OSM; the strip of the height raster ends at the same place, (-428,-288)), at the gate between its roof and the corner of the office block. Heights: two aerial views solved together on the rings and the gate: 42.2 at the kink behind the gate, 35.2 at the E end, +-1.2 m. */
const WEST = [[-588.8, -374.8, 42.71], [-587.2, -373.6, 42.71], [-574, -366.6, 42.71], [-560.5, -359.2, 42.71], [-545, -358.9, 42.1], [-534, -353.6, 41.6], [-510, -341.5, 40.2], [-479.0, -323.6, 38.40], [-462.0, -313.1, 37.30], [-445.1, -302.3, 36.20], [-431.6, -293.7, 35.40], [-426.9, -290.0, 35.10], [-424.9, -286.5, 34.81], [-424.0, -283.4, 34.90]]
/** The ramp S of it: from the footpath E of the side road up to the S ring, about 1 in 10. 44 sails = 22 bays counted, the last metres before the ring are bare. It hugs the kerb; here 1.5 m further N, so that the game's narrow footpath stays free. */
const RAMP = [[-476.2, -316.8, 28.75], [-456.0, -303.9, 31.13], [-439.1, -293.1, 33.12], [-422.3, -282.3, 35.10], [-410.5, -274.8, 36.49], [-405.4, -271.5, 36.89]]
/** NE link: dead straight over the W kerb of the southbound carriageway, falling evenly 1 in 20 from ring to ring. The E soffit edge of photo 94522, read with that slope, lies 5.3 m W of the line between the ring centres over its first 18 m, so the middle is 7.3 m W of it; at the N ring 4.6 m +-1.5 (seen from above: a little W of the ring's S point). */
const along = (s: number, t: number, y: number) => [S.x + 0.5131 * s + 0.8583 * t, S.z - 0.8583 * s + 0.5131 * t, y]
const LINK = [along(28.6, -7.3, 36.89), along(188, -4.6, 28.89)]
/** Along the S footpath to the crossing, over the link road and over the inner road to Building 10. Measured +-3 m (height raster), the first 25 m solved from photo 28923. */
const EAST = [[-391.6, -216.5, 36.89], [-389.4, -210.6, 36.9], [-381.5, -203, 36.9], [-365, -198.2, 36.9], [-333.6, -171.4, 36.9], [-310.2, -146, 36.9], [-303.6, -130, 36.9], [-300.4, -114, 36.9], [-286, -100.4, 36.9], [-273.5, -101.4, 36.9], [-252, -117.6, 36.9]]
const SPUR = [[-280.5, -101, 36.89], [-279, -92.5, 36.9], [-268, -78, 36.9], [-254.5, -66, 36.9]]
/** Platform in the corner between ring and link, over the garden at Building 6: W edge, corner and posts measured on photo 94522, far edge estimated. First and last two points lie inside ring and link. */
export const PLATFORM: readonly P[] = [[-391.2, -275.6], [-386.9, -282.6], [-381.3, -286.8], [-376.6, -284.4], [-381.5, -276]]
/** Landing E of the ring before Building 8's fence: photos 94522 and mindspace_hyderabad_b. Estimated +-2 m. */
export const LANDING: readonly P[] = [[-363.6, -259], [-360.4, -263.4], [-354.6, -261.4], [-351.8, -256], [-352, -252], [-361.6, -249]]
/** W of the N ring: landing between ring, lift tower and the roofed flight. The flight lies on the strip (-326,-454)-(-312,-430) of the height raster; tower and roof as seen from above. +-3 m */
export const LANDING_N: readonly P[] = [[-308.5, -426.5], [-315.3, -427.6], [-316.2, -433.4], [-312.2, -435.2], [-306.5, -433.5]]
/** SE of the N ring: short bent bridge with a flat roof to the W face of the building there (OSM 68907576). Seen from above; place +-3 m. Last and first side lie in ring and wall. */
export const BRIDGE_N: readonly P[] = [[-256.2, -420.4], [-251.65, -417.5], [-248.1, -410.75], [-250.2, -409.5], [-253.55, -415.7], [-257.6, -418.2]]
const near = (p: P, a: P, b: P) => { const ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ex + (p[1] - a[1]) * ez) / (ex * ex + ez * ez))); return Math.hypot(a[0] + ex * t - p[0], a[1] + ez * t - p[1]) }
const toRun = (p: P, st: readonly St[]) => { let d = 1e9; for (let i = 0; i + 1 < st.length; i++) d = Math.min(d, near(p, [st[i].x, st[i].z], [st[i + 1].x, st[i + 1].z])); return d }
const inPoly = (r: readonly P[], x: number, z: number) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c }
const ringGap = (c: { x: number; z: number; r: number }, p: P) => Math.abs(Math.hypot(p[0] - c.x, p[1] - c.z) - c.r)
/** Compass angle of a place seen from a ring's centre. */
export const angle = (c: { x: number; z: number }, x: number, z: number) => (Math.atan2(x - c.x, c.z - z) * 180 / Math.PI + 360) % 360
let made: Run[] | null = null
export function runs(): Run[] {
  if (made) return made
  const ringS = circle(S, 52, 0.6), ringN = circle(N, 47, 0), west = stations(smooth(WEST), D.bay), link = stations(smooth(LINK), D.bay), east = stations(smooth(EAST), D.bay), spur = stations(smooth(SPUR, 1), D.bay), ramp = stations(smooth(RAMP, 1), D.bay), legs = [west, link, east, spur, ramp], h = D.half
  // a leg can only meet a ring or another leg near its ends: look there only
  const ends = legs.map(l => [l.slice(0, 6), l.slice(-6)]), into = (p: P, l: St[][]) => l.some(e => Math.abs(p[0] - e[0].x) < 24 && Math.abs(p[1] - e[0].z) < 24 && toRun(p, e) < h - 0.02)
  const crossed = (p: P, me: St[]) => me !== ringS && ringGap(S, p) < h || me !== ringN && ringGap(N, p) < h || legs.some((l, k) => l !== me && (into(p, ends[k]) || (me === spur && l === east || me === west && l === ramp) && toRun(p, l) < h)) || inPoly(PLATFORM, p[0], p[1]) || inPoly(LANDING, p[0], p[1]) || inPoly(LANDING_N, p[0], p[1]) || inPoly(BRIDGE_N, p[0], p[1])
  const make = (id: string, st: St[], closed: boolean, roof: (i: number) => boolean): Run => {
    const cut = [-1, 1].map(side => { const at = (i: number, t: number): P => { const a = st[i], b = st[i + 1]; return [a.x + (b.x - a.x) * t + side * h * (a.nx + (b.nx - a.nx) * t), a.z + (b.z - a.z) * t + side * h * (a.nz + (b.nz - a.nz) * t)] }, hit = st.map((_, i) => crossed(at(Math.min(i, st.length - 2), i > st.length - 2 ? 1 : 0), st))
      return Array.from({ length: st.length - 1 }, (_, i): Span | null => { const a = hit[i], b = hit[i + 1]; if (a && b) return null; if (!a && !b) return [0, 1]; let lo = 0, hi = 1; for (let k = 0; k < 9; k++) { const t = (lo + hi) / 2; if (crossed(at(i, t), st) === a) lo = t; else hi = t } return a ? [hi, 1] : [0, lo] }) })
    const skin = (i: number, side: number): Span | null => { const c = cut[side < 0 ? 0 : 1], n = c.length, e = c[i], L = st[i + 1].s - st[i].s, g = 0.5 / L, prev = c[closed ? (i + n - 1) % n : i - 1], next = c[closed ? (i + 1) % n : i + 1]; if (e) return [Math.max(0, e[0] - g), Math.min(1, e[1] + g)]; if (prev && prev[1] > 0.999) return [0, g]; if (next && next[0] < 0.001) return [1 - g, 1]; return null }
    return { id, st, closed, edge: (i, side) => cut[side < 0 ? 0 : 1][i], skin, roof }
  }
  const bare = (st: St[], i: number) => { const a = angle(S, (st[i].x + st[i + 1].x) / 2, (st[i].z + st[i + 1].z) / 2); return a > 181 && a < 253 } // in front of Mindspace Social the terrace has fins only: photo 30932 (its first red sail stands at 252) and an aerial view
  return made = [make('ringS', ringS, true, i => !bare(ringS, i)), make('ringN', ringN, true, () => true), make('west', west, false, i => west[i + 1].x < -429), make('link', link, false, () => true), make('east', east, false, () => true), make('spur', spur, false, () => true), make('ramp', ramp, false, i => i < 22)]
}
/** Colour of the two sails in each bay of the S ring, from 0.6 degrees clockwise, 6.92 degrees a bay (52 bays: 11 posts of photo 94522 lie 6.93 apart). Bays 3 to 25 read from 94522, 28923 and 30932, which agree; the rest guess. */
export const SAILS_S = 'BB RR BB RR BR RR RB BB RR RB BB RR RB BB BB RB BR RR BB BB RR BB BB RR BB RR BB RB BB RR BB BB RR BB RB BB RR BB BB RR BB RR BB BB RR RB BB RR BB BB RR RB'.split(' ')
/** Trees of columns: angles on the S ring solved from photos 30932, 94522 and 28923 (+-4 deg); 214 and 248 stand behind the wall of Mindspace Social and are estimated from the slanting branches seen there. 103 was read as 107: moved within the error, off the road's shoulder. */
export const RING_S = [7.25, 15, 36, 66, 90, 103, 130.3, 181, 214, 248, 281, 305, 333.3] as const
/** Six of them seen (29, 95, 196, 216, 237, 356 +-4 deg); 216 is a carriageway in the game, so it stands at 226, the first footpath spot. The rest guess: 10 to 14 m apart where no road runs. */
export const RING_N = [356, 29, 62, 95, 123, 146, 166, 197, 226, 240, 273, 305, 335] as const
/** Metres along the legs. guess: every 13 to 15 m, on footpaths and medians. */
// The spur runs over a low building of the map (v5ed38e9b4a, roof 32 m) and rests on it.
export const LEG: Record<string, readonly number[]> = { west: [8, 21, 35, 57.5, 67, 77, 90, 104, 122, 136, 150, 164], link: [13, 27, 41, 56, 67, 79, 89, 100, 112.5, 123, 132.5], /* the first two seen from above, 15 m apart */ ramp: [36, 51.5, 67], east: [22, 36, 50, 66, 79, 92, 106, 119, 131, 143, 156, 166.5, 184], spur: [8] }
export interface Tree { x: number; z: number; top: number; turn: number; run: string; s: number }
let forest: Tree[] | null = null
export function trees(): Tree[] {
  if (forest) return forest; const o: Tree[] = []
  for (const [id, c, l] of [['ringS', S, RING_S], ['ringN', N, RING_N]] as const) for (const a of l) { const [x, z] = onRing(c, a); o.push({ x, z, top: c.top - D.edge, turn: a + 40, run: id, s: a }) }
  for (const r of runs()) for (const s of LEG[r.id] ?? []) { let i = 0; while (i < r.st.length - 2 && r.st[i + 1].s < s) i++; const a = r.st[i], b = r.st[i + 1], t = Math.min(1, (s - a.s) / (b.s - a.s)); o.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, top: a.y + (b.y - a.y) * t - D.edge, turn: Math.atan2(b.x - a.x, a.z - b.z) * 180 / Math.PI + 45, run: r.id, s }) }
  return forest = o
}
/** Circle of n points. */
export const disc = (x: number, z: number, r: number, n: number, turn = 0): P[] => Array.from({ length: n }, (_, i) => { const a = (i + turn) / n * Math.PI * 2; return [x + r * Math.sin(a), z - r * Math.cos(a)] })
/** Puts the mesher into world coordinates. */
export const world = (m: Mesher, y: number) => m.push().move(-AT[0], -y, -AT[1])
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
/** Painted lettering: only the front faces of the raised letters. */
export const paint = (m: Mesher, s: string, x: number, y: number, z: number, h: number, weight = 0.16) => { letters({ quad: (a: V3, b: V3, c: V3, d: V3) => { if (a[2] === c[2]) m.quad(a, b, c, d) } } as unknown as Mesher, s, x, y, z - 0.01, h, 0.01, weight) }
/** Upright box clad in planks: the grain of the wood runs up. */
export const planks = (m: Mesher, x: number, z: number, w: number, d: number, y0: number, y1: number) => {
  const a = w / 2, b = d / 2, c = [[-a, b], [a, b], [a, -b], [-a, -b]], h = y1 - y0; for (let i = 0; i < 4; i++) { const p = c[i], q = c[(i + 1) % 4], l = i % 2 ? d : w; m.quad([x + q[0], y0, z + q[1]], [x + q[0], y1, z + q[1]], [x + p[0], y1, z + p[1]], [x + p[0], y0, z + p[1]], 0, 0, h, l) }
}
