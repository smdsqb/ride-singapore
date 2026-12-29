import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * World metres (x east, z south) and world heights (y) everywhere in this folder; index.ts moves it all to the landmark's origin.
 * Outlines run so that the outside lies to the right of travel, as `Mesher.wall` wants it: anticlockwise seen from above.
 */
export type P = readonly [number, number]
export const AT: [number, number] = [478, 592]
export const TAU = Math.PI * 2
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export const ground = (ctx: Ctx, p: P) => ctx.ground.base(p[0], p[1])
export const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
export const dist = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** Outer normal of a wall from a to b. */
export const normal = (a: P, b: P): P => { const L = dist(a, b) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L] }
/** The same path moved outwards by d (inwards if negative), corners mitred. */
export function shift(path: readonly P[], d: number, closed = false): P[] {
  const n = path.length
  return path.map((p, i) => {
    const a = closed || i > 0 ? normal(path[(i + n - 1) % n], p) : null, b = closed || i < n - 1 ? normal(p, path[(i + 1) % n]) : null, u = a ?? b!, v = b ?? a!, k = d / Math.max(0.35, 1 + u[0] * v[0] + u[1] * v[1])
    return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k] as P
  })
}
/** Points every `step` metres along a path with the outer normal, first one half a step in. */
export function along(path: readonly P[], step: number, start = step / 2): { p: P; n: P; s: number }[] {
  const o: { p: P; n: P; s: number }[] = []; let s = 0, next = start
  for (let i = 0; i + 1 < path.length; i++) { const L = dist(path[i], path[i + 1]); while (next <= s + L + 1e-6) { o.push({ p: mix(path[i], path[i + 1], (next - s) / (L || 1)), n: normal(path[i], path[i + 1]), s: next }); next += step } s += L } return o
}
export const length = (path: readonly P[]) => { let s = 0; for (let i = 0; i + 1 < path.length; i++) s += dist(path[i], path[i + 1]); return s }
/** Draws on a wall from A (left end, seen from outside) to B: x runs along it, z comes out of it, y is world height. */
export function on(m: Mesher, A: P, B: P, f: (w: number) => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(dist(A, B)); m.pop() }
/** Draws at a point, z towards n. */
export function face(m: Mesher, p: P, n: P, f: () => void) { m.push().move(p[0], 0, p[1]).turn(Math.atan2(-n[0], n[1]) * 180 / Math.PI); f(); m.pop() }

// ---- iLabs Centre. Window rows are numbered as in the dossier: row 8 is the last one below the roof of the middle block. ----
/** Upper edge of the glass of row k; the rows are 3.6 m apart, the glass 1.72 m high. */
export const T = (k: number) => 24.95 + 3.6 * (k - 1)
export const VIS = 1.72
/** Roofs: slab, upper edge of the parapet. N block, block south of it, middle block, terrace over the round south end. */
export const ROOF = { n: 65.5, nTop: 66.5, nm: 58.3, nmTop: 59.4, m: 51.1, mTop: 52.1, s: 43.9, sTop: 45.3 } as const
/** West flank from the round north end to the stair, stair to the south block, round south end, east side back north. */
export const FLANK_N: readonly P[] = [[374.2, 575], [374.6, 581.5], [378, 587.8], [384.1, 593.5], [393.2, 600.2], [403.2, 607.5], [406, 609.5]]
export const FLANK_NM: readonly P[] = [[406, 609.5], [413, 614.4], [422.8, 621.3], [430.6, 626.7]]
export const NOTCH: readonly P[] = [[430.6, 626.7], [434, 622.9], [441.5, 628.2], [439, 632.4]]
export const FLANK_M: readonly P[] = [[439, 632.4], [447.3, 637.5], [457.8, 643.9], [467.7, 649.5], [472.7, 652.4]]
export const FLANK_S: readonly P[] = [[472.7, 652.4], [475, 653.6], [482.2, 657.4], [489.1, 661.1]]
export const PROW: readonly P[] = [[489.1, 661.1], [493.7, 663.4], [497.7, 664.6], [501.3, 664.7], [504.5, 663.7], [507.3, 661.9], [509.8, 659], [511.3, 655.7], [511.7, 653.1], [511.3, 650.8], [510.4, 647.4], [507.7, 643], [503.8, 637.9], [497.5, 631.2], [491.9, 625.6], [488.3, 622.3]]
/** Behind the round end the wall falls back to the south face of the middle block, whose corner stands free by 9 m: (488.3, 622.3) and (479.9, 616.1) met by two cameras within 1 m, owner's view 30. guess: how deep the wedge goes. */
export const WEDGE: P = [475.3, 624.9]
export const EAST_M: readonly P[] = [[481.2, 616.8], [459, 600.3]]
export const BAY: readonly P[] = [[459, 600.3], [456.2, 603.6], [451.2, 600.4], [446.1, 596.9], [449, 592.6]]
export const EAST_NM: readonly P[] = [[449, 592.6], [423.6, 580.6], [419.2, 578.2]]
export const EAST_N: readonly P[] = [[419.2, 578.2], [406.8, 571.2], [394.8, 566.3], [387.5, 564.7], [381.9, 565.2], [378.2, 567.4], [375.6, 570.6], [374.2, 575]]
/** South faces of the upper steps. */
export const STEP_N: readonly P[] = [[406, 609.5], [419.2, 578.2]]
export const STEP_NM: readonly P[] = [[434, 622.9], [451.2, 600.4]]
export const STEP_M: readonly P[] = [[472.7, 652.4], [478.4, 638.8], [471.1, 630.5], [481.2, 616.8]]
const join = (...p: (readonly P[])[]) => p.flatMap((q, i) => i ? q.slice(1) : q.slice()), open = (p: P[]) => p.slice(0, -1)
export const RING_N = open(join(FLANK_N, STEP_N, EAST_N)), RING_NM = open(join(FLANK_NM, NOTCH.slice(0, 2), STEP_NM, BAY.slice(2), EAST_NM, [STEP_N[1], STEP_N[0]]))
export const RING_M = open(join(FLANK_M, STEP_M, EAST_M, BAY.slice(0, 3), [STEP_NM[1], STEP_NM[0]], NOTCH.slice(1))), RING_S = open(join(FLANK_S, PROW, [PROW[PROW.length - 1], WEDGE, STEP_M[2], STEP_M[1], STEP_M[0]]))
/** The whole outline. */
/** Front line of the open lower floor: round end, across the mouth of the wedge, east side. */
export const UNDER: readonly P[] = [FLANK_S[3], ...PROW.slice(1), ...EAST_M]
export const RING = open(join(FLANK_N, FLANK_NM, NOTCH, FLANK_M, FLANK_S, PROW, [PROW[PROW.length - 1], WEDGE, EAST_M[0]], EAST_M, BAY, EAST_NM, EAST_N))

// ---- Sanali Spazio: corners south, east, north, west; foot of two and more storeys round it. ----
export const SAN = { S: [454.4, 534.6] as P, E: [474, 512.2] as P, N: [436, 484.6] as P, W: [423.5, 518.6] as P, roof: 75.6, pitch: 3.66, base: 35.4 }
export const FOOT: readonly P[] = [[419.4, 519.6], [455.6, 537.6], [478.5, 511.5], [437.2, 480.8]]
export const FOOT_TOP = 31.5
/** Paved terrace round the south-east and north-east side of the foot, open parking storeys under it (owner's view 30): 8.6 m wide, corner at the lake (490.3, 509.5). guess: how it ends at the north and at the forecourt. */
export const TERRACE: readonly P[] = [[455.6, 537.6], [461.8, 543], [490.3, 509.5], [437.3, 470.2], [432.2, 477], [437.2, 480.8], [478.5, 511.5]]
export const TERRACE_Y = 21.7
// ---- The low white building across Inorbit Mall Road. ----
export const SEEC: readonly P[] = [[473.5, 546.8], [514.9, 575.7], [530.6, 586.7], [542.2, 569.2], [538.9, 549.9], [536.7, 546], [534, 542.1], [518.8, 530.3], [511.4, 524.6], [505.5, 522.5], [501, 523.2], [498, 524.7]]
export const SEEC_ROOF = 27, SEEC_TOP = 27.7
/** Deck of the covered foot bridge between the two, as in public/world/decks.json (walking-bridge-1). */
export const DECK = { a: [509.75, 583.38] as P, b: [500.8, 596.61] as P, y: 20.28 }
