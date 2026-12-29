import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { type P } from '../knowledge-city/frame'
export { inset, on, type P } from '../knowledge-city/frame'
/**
 * Everything is written in world metres and world heights (y 0 = 560 m above sea), as in the front half; index.ts moves it to the origin.
 * Corners run left to right seen from outside. OpenStreetMap draws Orwell and Argus 7 to 19 m too near to Knowledge City Road. Three sources agree on
 * that: street-view bearings of April 2026 (dossier, +-1.5 m), Knowledge_City_2.jpg (the same corners fit it to 1 px, camera at (-167.9, 768.2),
 * eye y 29.8) and the height raster of 2023. The ends on that road are therefore the measured ones. The walls inside the campus stay as mapped: the raster
 * shows them further north-east as well, but only to +-5 m, and the mapped lane behind Orwell leaves no room for it.
 */
export const AT: [number, number] = [-190, 550]
/** Way 558351785; the north-east end of the south-east wing stands 1.5 m further back than mapped (frames 161, 165 and 167 agree within 0.2 m). Sides: 0 SE, 1 NE end, 2 3 4 slot, 5 NE end, 6 NW, 7 SW end, 8 9 10 slot, 11 SW end. */
export const NOVA: readonly P[] = [[-168, 386.4], [-100.7, 308.2], [-128.6, 285.6], [-154.4, 316.2], [-166.9, 306.6], [-140.7, 274.8], [-166.3, 252.7], [-234.7, 334.3], [-208.5, 355.8], [-199.4, 343.9], [-187.4, 354.1], [-196, 364.3]]
/**
 * Orwell, way 558276571. South-west ends and both outer corners triangulated from three to five street views (canopy corners, rays meet within 0.3 m): the block stands
 * 15 to 19 m further north-east than mapped. The north-east wall should stand at (-101, 592) as well, but the mapped lane runs there, so it stops 5 m short of the lane, 10 m short of its place.
 * Sides: 0 SE, 1 NE, 2 NW, 3 SW head, 4 head SE, 5 step, 6 7 8 court, 9 SW end.
 */
export const ORWELL: readonly P[] = [[-159.1, 659.1], [-108.7, 598.6], [-197.4, 523.2], [-267.4, 609], [-226.7, 643.7], [-203.5, 616.5], [-222.1, 600.7], [-196.5, 570.6], [-156.1, 605], [-184, 637.9]]
/** Argus, way 793742588; south-west ends measured, 7 and 8 m further in than mapped. Sides: 0 NW, 1 SW end of the west wing, 2 3 4 court, 5 SW end of the south wing, 6 SE, 7 NE. */
export const TWIN: readonly P[] = [[-331.7, 442.8], [-380.9, 502.2], [-355.3, 523.7], [-327.3, 489.5], [-297.3, 514], [-325.6, 547.4], [-300.1, 569], [-250.3, 509.4]]
/** Way 1496345306. Sides: 0 NW, 1 SW, 2 SE, 3 NE. Raster and one street view hint that it stands about 12 m further north-east and 6 m further south-east; kept as mapped, since neither fixes it. */
export const NEW: readonly P[] = [[-284.4, 390.9], [-309, 419.9], [-245.8, 472.9], [-221.3, 444]]
/** Knowledge City Road: s metres from (-389, 556) towards Inorbit, c metres from the middle of the campus-side carriageway into the campus. */
const D: P = [0.77019, 0.63781]
export const sc = (s: number, c: number): P => [-389 + D[0] * s + D[1] * c, 556 + D[1] * s - D[0] * c]
export const gsc = (ctx: Ctx, s: number, c: number) => { const p = sc(s, c); return ctx.ground.base(p[0], p[1]) }
/** Draws in that frame: x = s, z = -c, y = world height. Faces that look at +z look at the road. */
export function road(m: Mesher, f: () => void) { m.push().move(-389, 0, 556).turn(Math.atan2(D[1], D[0]) * 180 / Math.PI); f(); m.pop() }
/**
 * The whole front on Knowledge City Road hangs on one line, the edge of the campus carriageway: c = EDGE.c + EDGE.k * s. Read from thirteen street views of October 2026 (facts file, "road"), +-0.6 m. Move the road, and footpath,
 * beds, terraces, gates, pavilions, signs, plants, people, lamps and collision follow. Front frame: s metres along that line, d metres from it into the campus; the footpath reaches to d 5.8.
 */
export const EDGE = { c: 13.5, k: -0.0093 }
const EL = Math.hypot(1, EDGE.k), U: P = [(D[0] + D[1] * EDGE.k) / EL, (D[1] - D[0] * EDGE.k) / EL], O = sc(0, EDGE.c)
export const fr = (s: number, d: number): P => [O[0] + U[0] * s + U[1] * d, O[1] + U[1] * s - U[0] * d]
export const gfr = (ctx: Ctx, s: number, d: number) => { const p = fr(s, d); return ctx.ground.base(p[0], p[1]) }
/** Draws in the front frame: x = s, z = -d, y = world height. Faces that look at +z look at the road. */
export function front(m: Mesher, f: () => void) { m.push().move(O[0], 0, O[1]).turn(Math.atan2(U[1], U[0]) * 180 / Math.PI); f(); m.pop() }
/** Compass heading along the front, the way the traffic beside it goes. */
export const ALONG = 90 + Math.atan2(U[1], U[0]) * 180 / Math.PI
/** The cut rock across the road: u metres along its foot from the south-east end, w metres into the hill. Placed from the photo's camera. */
export const ROCK = { a: [-144.9, 794.2] as P, e: [-0.78935, -0.61394] as P, q: [-0.61394, 0.78935] as P, len: 228 }
export const uw = (u: number, w: number): P => [ROCK.a[0] + ROCK.e[0] * u + ROCK.q[0] * w, ROCK.a[1] + ROCK.e[1] * u + ROCK.q[1] * w]
/** Repeatable 0..1 from any number; integer hash, since the rock asks for it 100,000 times. */
export const rnd = (n: number) => { let h = Math.imul(n * 8191 | 0, 0x9e3779b1); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ h >>> 16) >>> 0) / 4294967296 }
export const foot = (ctx: Ctx, p: P) => ctx.ground.base(p[0], p[1])
