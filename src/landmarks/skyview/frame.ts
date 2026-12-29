import type { Mesher, V3 } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * World metres and world heights; index.ts moves everything to the landmark's origin. Each tower has its own frame:
 *   u = metres from its north-west corner along the screen towards the south, out = metres in front of the screen towards Hitech City Main Road
 *   (so the building reaches from out = 0 to out = -W). How the numbers were found: docs/research/landmarks/skyview.md.
 */
export type P = readonly [number, number]
export const AT: [number, number] = [-790, 690]
export interface Tower { id: 10 | 20; nw: P; sw: P; se: P; ne: P; /** along the screen */ L: number; /** depth */ W: number; seed: number; /** front of the podium in front of the screen, and its edge behind the building */ front: number; back: number }
const tower = (id: 10 | 20, nw: P, sw: P, se: P, ne: P, front: number, back: number): Tower => ({ id, nw, sw, se, ne, L: Math.hypot(sw[0] - nw[0], sw[1] - nw[1]), W: Math.hypot(ne[0] - nw[0], ne[1] - nw[1]), seed: id * 7.3, front, back })
/** way/793742591 as mapped; way/793742592 as corrected in the dossier (the map has it 14 m too far west). */
export const T10 = tower(10, [-834.7, 530.3], [-812.3, 679.3], [-766.7, 672.6], [-789.1, 523.5], 14, -64)
export const T20 = tower(20, [-813.2, 709.3], [-792.5, 859.3], [-745.7, 852.9], [-766.4, 703.0], 12.5, -69.3)
export const TOWERS = [T10, T20] as const
/** Foot of the screen, one storey, storeys counted on the rectified picture. */
export const FOOT = 19.1, ST = 3.95, FLOORS = 22
export const lev = (n: number) => FOOT + ST * n
/** Tips of the panels, coping, roof slab, terrace, band over the lobby, underside of the granite band of the podium. */
export const TIP = lev(FLOORS), COPE = 104.9, DECK = 103.4, TERRACE = 12.3, BAND = 17.8, FASCIA = 10.2
/** The screen: panels a module, module length, inner plane of the panels, how far their north edge stands out, wall behind. */
export const PANELS = 128, IN = -0.35, OUT = 0.72, WALL = -1.5
export const pitch = (t: Tower) => t.L / PANELS
/** Lines of the piers along the lobby and the podium, metres from the north corner. */
export const GRID = [0, 10.6, 21.5, 32.2, 42.9, 53.5, 64, 75, 86, 96.5, 107.2, 117.9, 128.5, 139.5, 151]
export const uo = (t: Tower, u: number, out: number): P => { const ux = (t.sw[0] - t.nw[0]) / t.L, uz = (t.sw[1] - t.nw[1]) / t.L; return [t.nw[0] + u * ux - out * uz, t.nw[1] + u * uz + out * ux] }
export const ground = (ctx: Ctx, t: Tower, u: number, out: number) => { const p = uo(t, u, out); return ctx.ground.base(p[0], p[1]) }
/** Draws on a wall from A (left end, seen from outside) to B: x runs along it, z comes out of it, y is world height. */
export function on(m: Mesher, A: P, B: P, f: () => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(); m.pop() }
/** The tower's own frame: x = u, z = out. */
export const site = (m: Mesher, t: Tower, f: () => void) => on(m, t.nw, t.sw, f)
/** Upright quad facing +z, uv in metres unless given. */
export const face = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, u0 = 0, v0 = 0, u1 = NaN, v1 = NaN) => { if (x1 - x0 > 0.005 && y1 - y0 > 0.005) m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], u0, v0, u1, v1) }
/** Box from edge to edge. Skip letters: s = +z face, n = -z, e = +x, w = -x, t, b. */
export const block = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, skip = 'b') => m.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, skip)
/** Single triangle, counter-clockwise from the front. */
export function tri(m: Mesher, a: V3, b: V3, c: V3) { const x = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), z = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); m.tri(m.v(a[0], a[1], a[2], x, y, z, 0, 0), m.v(b[0], b[1], b[2], x, y, z, 0, 1), m.v(c[0], c[1], c[2], x, y, z, 1, 1)) }
/** Level quad seen from above, or from below. */
export const flat = (m: Mesher, x0: number, x1: number, z0: number, z1: number, y: number, up = true) => up ? m.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], x0, -z1, x1, -z0) : m.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1])
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** A colour made lighter or darker. */
export const tone = (col: number, f: number) => { const c = (s: number) => Math.max(0, Math.min(255, Math.round((col >> s & 255) * f))); return c(16) << 16 | c(8) << 8 | c(0) }
/** Colours judged from sunlit and shaded photographs, see the dossier; the panels are #bd764a on the map, darker on the air pictures. */
export const COL = { panel: 0xab684e, panelBack: 0x7d4a37, steel: 0x2b2927, solid: 0x6d6864, granite: 0xb98a76, graniteGrey: 0x9b9893, louvre: 0x9a9b95, metal: 0xb2a99a, reveal: 0xd08a52, green: 0x485c30, lime: 0x737d36, cream: 0xe2d9c3, trellis: 0x7f92a0, tower: 0x9cc7a8 } as const
