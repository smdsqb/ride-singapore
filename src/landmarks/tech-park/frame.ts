import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * World metres and world heights; index.ts moves everything to the landmark's origin. The working frame lies on the road front:
 *   u = metres from the south corner along the front to the north-west, out = metres in front of the glass towards the road, h = metres above
 *   the road as measured (H0). The mapped outline (way/1496345307) leans 11 m; the ring below is the corrected one, see the dossier.
 */
export type P = readonly [number, number]
export const AT: [number, number] = [16, 272]
export const H0 = 29.4, L = 180.4, W = 50.4
export const Y = (h: number) => H0 + h
/** Corners: south, west, north, east. */
export const RING: readonly P[] = [[78.44, 336.28], [-63.37, 224.77], [-32.22, 185.16], [109.59, 296.66]]
const D: P = [-0.78609, -0.61811], N: P = [-0.61811, 0.78609]
/** Front frame to world. */
export const uo = (u: number, out: number): P => [RING[0][0] + u * D[0] + out * N[0], RING[0][1] + u * D[1] + out * N[1]]
export const ground = (ctx: Ctx, u: number, out: number) => { const p = uo(u, out); return ctx.ground.base(p[0], p[1]) }
/** Draws on a wall from A (left end, seen from outside) to B: x runs along it, z comes out of it, y is world height. */
export function on(m: Mesher, A: P, B: P, f: () => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(); m.pop() }
/** The road front and the ground before it: x = L - u, z = out. */
export const front = (m: Mesher, f: () => void) => on(m, RING[1], RING[0], f)
export const X = (u: number) => L - u
/** Upright quad on the front from u0 to u1 (u0 < u1), heights in world metres, uv in metres unless given. */
export const face = (m: Mesher, u0: number, u1: number, y0: number, y1: number, z: number, U0 = 0, V0 = 0, U1 = NaN, V1 = NaN) => m.quad([X(u1), y0, z], [X(u0), y0, z], [X(u0), y1, z], [X(u1), y1, z], U0, V0, U1, V1)
/** Box in the front frame: u0..u1, out o0..o1, heights in world metres. Skip letters: s road, n building, e south-east, w north-west. */
export const block = (m: Mesher, u0: number, u1: number, o0: number, o1: number, y0: number, y1: number, skip = 'b') => m.box(X((u0 + u1) / 2), y0, (o0 + o1) / 2, u1 - u0, y1 - y0, o1 - o0, skip)
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** u of the lamp posts on the terrace, 0.9 m behind its wall; their light on the ground is in lamps.ts. */
export const POSTS = [104, 117.8, 131.6, 145.4, 159.2, 173]
