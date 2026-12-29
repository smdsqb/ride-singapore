// North and west of Raidurg station: outlines and shared helpers. World metres, y 0 = 560 m above the sea; index.ts moves everything to the origin.
// Outlines from OpenStreetMap by id. Roof heights: laser where the dossier says so, else the picture measurements in docs/research/landmarks/raidurg-north.md.
import type { Mesher, Look } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { face, on, order, shelf, side, type P, type Side } from '../mindspace/kit'
export const AT: [number, number] = [-735, -545]
export type Draw = (m: Mesher, ctx: Ctx, near: boolean) => void
export type G = (x: number, z: number) => number
export const G = (ctx: Ctx): G => (x, z) => ctx.ground.base(x, z)
const o = (...p: number[]) => order(Array.from({ length: p.length / 2 }, (_, i): P => [p[i * 2], p[i * 2 + 1]]))
/** Every ring runs so that its sides go left to right seen from outside; comments name the sides by index. */
export const RING = {
  /** 0 W, 1 S, 2 E (main road), 3 N */ pearl1: o(-690.6, -836.2, -692.4, -740.6, -657.5, -739.9, -655.7, -835.6),
  /** 0 W, 1 S, 2 E, 3 N */ pearl2: o(-736.5, -868, -755.9, -776, -721.6, -768.8, -702.1, -860.9),
  /** 0 W, 1 S, 2 E, 3 N */ park: o(-758.1, -764.8, -763.4, -734.2, -716.1, -726.1, -710.8, -756.7),
  /** 0 W, 1 S, 2 E, 3 N */ hotel: o(-702.3, -585.6, -701.4, -541.5, -651.8, -531.1, -653.6, -574.5),
  /** 0 W, 1 the short corner, 2 S, 3 the cut SE corner, 4 E, 5 S of the second wing, 6 E, 7 N, 8 W of the second wing, 9 N */ trinity: o(-980, -583.1, -974, -533.6, -973.5, -532.3, -945.5, -527.5, -925.1, -547.9, -923.4, -556.4, -894.6, -550.8, -880.2, -624, -922.5, -632.3, -934, -574.1),
  /** 0 W, 1 S, 2 E, 3 N */ trinityLow: o(-985.1, -648.3, -977.8, -599.6, -946.6, -593.4, -938.3, -638.2),
  /** 0 W, 1 S (lane), 2 E (main road), 3 N */ mouri: o(-684, -419.4, -682.7, -377, -648.7, -376.7, -650, -418.9),
} as const
export type { P, Side }
/** Look with a texture near by and plain colour far off. */
export const mat = (near: boolean, tex: number, col: number, x: Look = {}): Look => ({ tex: near ? tex : 0, col, rough: 0.6, age: 0.4, ...x })
export const WHITE = 0xe3e5e4, RED = 0x95493d
/** Point on a wall and the height of the ground there. */
export const along = (s: Side, t: number): P => [s.A[0] + (s.B[0] - s.A[0]) * t, s.A[1] + (s.B[1] - s.A[1]) * t]
/** Lowest ground under a side, less half a metre. */
export const foot = (s: { A: P; B: P }, g: G) => { let y = 1e9; for (let i = 0; i <= 4; i++) y = Math.min(y, g(s.A[0] + (s.B[0] - s.A[0]) * i / 4, s.A[1] + (s.B[1] - s.A[1]) * i / 4)); return y - 0.5 }
export const low = (r: readonly P[], g: G) => Math.min(...r.map((A, i) => foot({ A, B: r[(i + 1) % r.length] }, g)))
/** Hole in a wall already drawn round it: reveals d deep and a back of its own look. Order: back look must be set by `back`. */
export function niche(m: Mesher, x0: number, x1: number, y0: number, y1: number, d: number, back: () => void, floor = true) {
  m.quad([x0, y0, 0], [x0, y0, -d], [x0, y1, -d], [x0, y1, 0]).quad([x1, y0, -d], [x1, y0, 0], [x1, y1, 0], [x1, y1, -d]); shelf(m, [x0, x1], [x0, x1], y1, 0, -d, false); if (floor) shelf(m, [x0, x1], [x0, x1], y0, 0, -d, true); back(); face(m, x0, x1, y0, y1, -d)
}
/** Low roof things: sheds, tanks. x z middle, h heading, w d size, y foot, t height. */
export function shed(m: Mesher, near: boolean, x: number, z: number, h: number, w: number, d: number, y: number, t: number, col: number, tex: number = TEX.corrugated) { m.push().move(x, 0, z).turn(h).look(mat(near, tex, col, { rough: 0.6, age: 0.5 })).box(0, y, 0, w, t, d).pop() }
/** Black or white water tank. */
export function tank(m: Mesher, x: number, z: number, y: number, r = 0.75, col = 0x1d1f22) { m.look({ col, rough: 0.55, age: 0.5 }).lathe(x, y, z, [[r, 0], [r, 1.35], [r * 0.85, 1.55], [r * 0.3, 1.65], [0, 1.68]], 9) }
/** Rows of solar panels that lean to the south, one quad a row. */
export function solar(m: Mesher, near: boolean, x: number, z: number, h: number, w: number, d: number, y: number, every = 2.2) { m.push().move(x, 0, z).turn(h); if (!near) { m.look({ col: 0x3a4456, rough: 0.35 }); m.quad([-w / 2, y + 0.4, d / 2], [w / 2, y + 0.4, d / 2], [w / 2, y + 0.6, -d / 2], [-w / 2, y + 0.6, -d / 2]) } else { const n = Math.max(1, Math.floor(d / every)); for (let i = 0; i < n; i++) { const Z = d / 2 - (i + 0.3) * d / n; m.look({ col: 0x27324a, rough: 0.25, metal: 0.2, age: 0.35 }).quad([-w / 2, y + 0.35, Z], [w / 2, y + 0.35, Z], [w / 2, y + 0.95, Z - 1.6], [-w / 2, y + 0.95, Z - 1.6]); m.look({ col: 0x9aa0a4, rough: 0.5 }).quad([w / 2, y + 0.93, Z - 1.62], [-w / 2, y + 0.93, Z - 1.62], [-w / 2, y, Z - 1.62], [w / 2, y, Z - 1.62]) } } m.pop() }
export { face, on, shelf, side }
