import type { Ctx } from '../../core/types'
import { type P, dist, ground } from '../kc-around/frame'
/**
 * The large building site between Dallas Centre Road, Mindspace Flyover, Hitech City Main Road, Galaxy and LTM. All outlines and heights in one table. World metres, x east, z south, y 0 = 560 m.
 * Lines and levels of the pit: docs/handover/pits.md. Everything stands on `ctx.ground.base`, so the same model fits the old flat ground (25 to 36, behind its fence) and the cut one (floor 12.5).
 */
/** One switch: false = the ground is still flat, true = the pit is published (then `ctx.ground.base(-640, 20)` gives about 12.5). ?pit=flat and ?pit=cut try the other one. */
const BAKED_PIT = false
export const FLOOR = 12.5
let ask: string | null = null; try { ask = new URLSearchParams(globalThis.location?.search ?? '').get('pit') } catch { /* no address in tests */ }
const CUT = ask === 'cut' ? true : ask === 'flat' ? false : (globalThis as { PIT?: boolean }).PIT ?? BAKED_PIT
export const dug = (_: Ctx) => CUT
export interface Run { p: readonly P[]; tall: number; out: number }
/** Sheet fence, tall sheets: heights as in the street survey (white to the rotary road, grey elsewhere; from inside all of it is grey, picture 35). */
export const FENCE: readonly Run[] = [
  { p: [[-729, 4], [-721, -11], [-701.8, -28.6], [-678, -49], [-656.7, -69], [-645.2, -80], [-632.7, -92.5], [-618, -105], [-607.6, -117], [-603.6, -120.6], [-599, -122.6], [-594.4, -123.2], [-590, -122.3], [-580.2, -118.5], [-561.8, -110.5], [-546, -98.5]], tall: 6.4, out: 0xc9cdcb },
  { p: [[-546, -98.5], [-503.5, -62.2], [-464.1, -28], [-435.6, 3.8], [-431.8, 9.2], [-431.2, 13], [-433.2, 21.2], [-496, 100.5], [-530.7, 129.7], [-575.8, 180], [-600, 208]], tall: 5.5, out: 0xa3a9aa },
]
export type Face = 'hewn' | 'rock' | 'earth' | 'cast' | 'plot'
/** Upper edge of the sheer face, in pieces by what is seen there. Travel: the pit lies on the left hand. */
export const FACES: readonly { p: readonly P[]; kind: Face }[] = [
  { p: [[-431, 14], [-433.3, 9.6], [-465.4, -26.4], [-504.8, -60.6], [-547.2, -96.8]], kind: 'rock' },
  { p: [[-547.2, -96.8], [-562.8, -108.6], [-581, -116.5], [-596, -121.4], [-602, -119], [-616.6, -103.5]], kind: 'hewn' },
  { p: [[-616.6, -103.5], [-631.3, -91], [-643.8, -78.5], [-655.4, -67.5], [-676.7, -47.5], [-700.5, -27], [-719.5, -9.5], [-727, 11]], kind: 'hewn' },
  { p: [[-727, 11], [-665.6, 70]], kind: 'plot' }, { p: [[-665.6, 70], [-717.5, 130]], kind: 'plot' }, { p: [[-717.5, 130], [-636.5, 206]], kind: 'cast' }, { p: [[-636.5, 206], [-602, 204.5]], kind: 'earth' }, { p: [[-602, 204.5], [-579.6, 176.7], [-534.2, 126]], kind: 'earth' },
]
/** Edge of the broken rock that is not dug yet; blue net hangs over the first part. The deep floor lies on the right hand. */
export const ROCK_NET: readonly P[] = [[-534.2, 126], [-549, 114], [-558, 105], [-572, 91], [-583, 83], [-589, 74], [-574, 54], [-561.5, 33], [-551, 19], [-537, 2]]
export const ROCK_BARE: readonly P[] = [[-537, 2], [-524, -8], [-514, -24], [-502, -58.3]]
/** s metres along Dallas Centre Road from the flyover corner, t into the site. */
export const at = (s: number, t: number): P => [-430 - 0.663 * s - 0.751 * t, 14 + 0.751 * s - 0.663 * t]
const RING: readonly P[] = [...ROCK_NET, ...ROCK_BARE, [-465.4, -26.4], [-434.5, 9.6], [-434, 17], [-499.3, 97.3]]
const within = (R: readonly P[], x: number, z: number) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const a = R[i], b = R[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c } return c }
export const inRock = (x: number, z: number) => within(RING, x, z)
/** Inside of fence and walls, half a metre in. */
const SITE: readonly P[] = [[-726, 9], [-719, -9], [-700.5, -27], [-676.7, -47.5], [-655.4, -67.5], [-631.3, -91], [-616.6, -103.5], [-603, -118.5], [-596, -121.4], [-581, -116.5], [-562.8, -108.6], [-547.2, -96.8], [-504.8, -60.6], [-465.4, -26.4], [-433.3, 9.6], [-434.4, 21], [-497.5, 99.5], [-532, 128.5], [-577, 178.8], [-601, 206], [-636.5, 206], [-717.5, 130], [-665.6, 70]]
export const inSite = (x: number, z: number) => within(SITE, x, z)
/**
 * Slabs and frames, corners in (s, t), read from picture 35 with a camera solved on Galaxy, LTM and the fence corners (+-6 m); the tall frame also from pictures 08 and 19 (Galaxy's builder).
 * Heights count from the floor. guess: number of storeys under the low slabs, storey height 4 m (a frame of 4 to 5 storeys ends 20 m over the floor).
 */
export type Q = readonly [P, P, P, P]
const quad = (a: P, b: P, c: P, d: P): Q => [at(...a), at(...b), at(...c), at(...d)]
export const TALL: Q = [[-664, 34], [-634, -11], [-652, -52], [-703, -14]], LOW = quad([92, 161], [49, 177], [90, 206], [113, 171]), RED = quad([74, 138], [34, 147], [44, 174], [88, 160]), FRONT = quad([67, 102], [28, 102], [28, 142], [70, 130])
export const SOUTH = quad([258, 26], [204, 26], [204, 61], [258, 61]), SOUTH2 = quad([203.4, 28], [169, 30], [169, 61], [203.4, 61]), BRIDGE = quad([92, 113], [78, 104], [74, 110], [88, 120])
export const STOREY = 4, N_TALL = 5, N_LOW = 3, Y_RED = 5.8, Y_FRONT = 3.4, Y_SOUTH = 4.6
export const mid = (q: Q): P => [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4]
/** Height on which a group stands: the floor of the pit, or the highest ground under its corners while the ground is flat. */
export const stand = (ctx: Ctx, q: Q) => { const g = ground(ctx, mid(q)); return dug(ctx) ? Math.min(g, FLOOR + 1.5) : Math.max(...q.map(p => ground(ctx, p)), g) + 0.1 }
/** Tower cranes: foot, height of the slewing ring over the datum in the pit, jib direction at the start. Four are seen in picture 35; guess: the fifth beside the front slab, the jibs (not drawn in the picture) and their directions. */
export const CRANES: readonly { x: number; z: number; top: number; h: number }[] = [{ x: -636, z: 130, top: 71, h: 35 }, { x: -596, z: 17, top: 47, h: 250 }, { x: -641.5, z: -66.5, top: 67, h: 160 }, { x: -715, z: -4, top: 57, h: 60 }, { x: -561, z: -76, top: 41, h: 300 }]
export const JIB = 46, TAIL = 13
/** Silos (x, z, height) and the shed of the batching plant; +-8 m. */
export const SILOS: readonly (readonly [number, number, number])[] = [[-619, -78, 17.5], [-621, -82.4, 18.2], [-623, -86.8, 18.2], [-617.5, -98.5, 10]], SHED: P = [-606, -95]
export const pathLength = (p: readonly P[]) => p.slice(1).reduce((s, q, i) => s + dist(p[i], q), 0)
/** Point s metres along a path, `inn` metres to the right of travel. */
export function onPath(p: readonly P[], s: number, inn = 0): P {
  for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1], L = dist(a, b); if (s <= L || i + 2 === p.length) { const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, k = Math.min(s, L); return [a[0] + ux * k - uz * inn, a[1] + uz * k + ux * inn] } s -= L } return p[0]
}
