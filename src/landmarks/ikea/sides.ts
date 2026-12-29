// The other walls and the roofs: yellow end wall, blue wall with the small name, wall to the junction with the name in two scripts, back.
import { ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { words } from '../../build/letters'
import { each, span } from '../mindspace/kit'
import { LOOPS, PTS, TRIS } from './telugu'
import { band, strip } from './front'
import { homeLine } from './west'
import { farRoofs } from './roofs'
import { C, DOCK, HALL, S, TALL, W, Y, armLamp, bars, cassettes, face, ground, lattice, local, look, name, on, rail, sheet, type P, type Piece, type Wash } from './frame'

/** ఐకియ, x0..x1 wide, standing on y0, d thick. */
export function telugu(m: Mesher, x0: number, x1: number, y0: number, z: number, d: number, edges = true) {
  const k = (x1 - x0) / 1000, p = (i: number) => [x0 + PTS[i * 2] * k, y0 + PTS[i * 2 + 1] * k] as const, id: number[] = []; for (let i = 0; i < PTS.length / 2; i++) { const [x, y] = p(i); id.push(m.v(x, y, z + d, 0, 0, 1, 0, 0)) }
  for (let i = 0; i < TRIS.length; i += 3) { const [a, b, c] = [p(TRIS[i]), p(TRIS[i + 1]), p(TRIS[i + 2])], up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0; m.tri(id[TRIS[i]], id[TRIS[up ? i + 1 : i + 2]], id[TRIS[up ? i + 2 : i + 1]]) }
  if (edges) for (const [s, n] of LOOPS) for (let i = 0; i < n; i++) { const a = p(s + (i + 1) % n), b = p(s + i); m.quad([a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], z + d], [a[0], a[1], z + d]).quad([b[0], b[1], z], [a[0], a[1], z], [a[0], a[1], z + d], [b[0], b[1], z + d]) }
}
export const LETTER = (m: Mesher) => m.look({ col: 0xffcf0a, rough: 0.45, glow: 0.95, age: 0.05 })
const east = (m: Mesher, y: number, f: () => void) => local(m, y, () => on(m, [S.end, 0], [S.end, S.inner], f)), inner = (m: Mesher, y: number, f: (L: number) => void) => local(m, y, () => on(m, [S.end, S.inner], [S.ne, S.inner], f)), ne = (m: Mesher, y: number, f: (L: number) => void) => local(m, y, () => on(m, [S.ne, S.inner], [141.8, S.back], f))

/** Lamps on the roof edge light three walls to the junction from above (night photo): bright under the lamps, half as bright at the foot. */
const down = (top: number, foot: number) => (y: number) => foot + (top - foot) * Math.max(0, Math.min(1, (y - 36) / 12)) ** 1.3
const onYellow: Wash = (x, y) => down(0.62, 0.34)(y) * (x > 22 ? 0.9 : 1), onSmall: Wash = (x, y) => down(0.6, 0.26)(y) * Math.max(0.25, Math.min(1, (x - 8) / 10)), onNe: Wash = (x, y) => down(0.62, 0.24)(y) * Math.max(0.08, Math.min(1, 1 - (x - 32) / 18))
const eastFace: Piece = (m, ctx, y) => east(m, y, () => { const g = ground(ctx), lo = g(S.end, -13) - 1.2
  cassettes(m, 0, 26, 39.05, 48.35, 13, 14, { hole: [6, 22, Y.ff0 - 0.02, Y.ff1 + 0.03], wash: onYellow }); band(m, 6, 22, Y.ff0, Y.ff1, 8, { bars: [43.86, 40.93], seed: 41, heavy: 4 }); m.look({ col: 0x4a3f1c, rough: 0.7, age: 0 }); face(m, 0, 26, 48.3, 48.36, 0.03); look.yellow(m); rail(m, -0.09, 26, 48.36, 48.5, 0.1)
  // under the canopy: the doors, brightly lit
  m.glass(0x9aa6a8, 0.3, 1, 9, { rooms: ROOMS.lobby, spandrel: 0, joints: 0 }); face(m, 4, 20, lo + 1, 38.5, -0.1, 0, 0, 8, 1); look.frame(m); for (let i = 0; i <= 10; i++) m.box(4 + i * 1.6, lo, -0.04, i % 2 ? 0.06 : 0.12, 38.5 - lo, 0.14, 'nbt'); look.yellow(m); face(m, 0, 4, lo, 39.05); face(m, 20, 26, lo, 39.05); face(m, 4, 20, 38.5, 39.05)
})
/** "Entrance" turned on its side, reading downwards (night photo). */
const upright: Piece = (m, _c, y) => east(m, y, () => { m.push().move(2.75, 41.2, 0).roll(-90); m.look({ col: C.red, rough: 0.5, glow: 0.75, age: 0 }); words(m, 'Entrance', 0, 0, 0.02, 0.98, { w: 0.19, d: 0.12, mid: true, gap: 0.16 }); m.pop() })
const innerWall: Piece = (m, ctx, y) => inner(m, y, L => { const lo = ground(ctx)(122, S.inner) - 1.2; sheet(m, true, 0, L, Y.seam, 48.35, 0, onSmall); sheet(m, true, 0, L, 39, Y.seam, 0, onSmall); look.blue(m); face(m, 0, L, lo, 39, 0, 0, lo, L, 39); m.look({ col: C.blueCap, rough: 0.45 }); rail(m, 0, L + 0.09, 48.35, 48.5, 0.09); rail(m, 0, L, Y.seam - 0.05, Y.seam + 0.04, 0.05)
  LETTER(m); name(m, 23.6, 39.2, 43.75, 46.95, 0.05, 0.3); homeLine(m, 23.7, 39.2, 41.2, 0.14) /* the same line stands clearly readable under the big name on the other side of the shop */
  for (let i = 0; i < 6; i++) armLamp(m, 20.6 + i * 3.7, 48.4, 2.1, true) })
/** Loading bays for customers in the open court, at the foot of the blue wall (aerial 19; their use is a guess): closed box, four open bays of 4 m, closed box.
 *  x from the inner corner. The two white boxes left of them are known from the night photo only. */
export const BAYS = [18, 22, 26, 30, 34, 40.8] as const, BAY_Z = 6.7, WHITE = [[0.8, 6, 41.9, 4.2], [6.1, 15.1, 41, 4.2], [13.2, 18, 39.7, BAY_Z]] as const
const court: Piece = (m, ctx, y) => inner(m, y, () => { const g = ground(ctx), lo = (x: number) => g(S.end + x, -21) - 0.5; m.look({ tex: TEX.corrugated, col: 0xd6d7d2, rough: 0.6, age: 0.4 }); for (const [a, b, h, d] of WHITE) m.box((a + b) / 2, lo(a), d / 2, b - a, h - lo(a), d, 'nb'); m.look({ col: 0x50565a, rough: 0.7 }); for (let i = 0; i < 3; i++) face(m, 7.2 + i * 2.7, 8.9 + i * 2.7, 39.6, 40.6, 4.22)
  m.look({ tex: TEX.concrete, col: 0xb4b2a9, rough: 0.85, age: 0.55 }); for (let i = 0; i < 5; i++) m.box(BAYS[i], lo(BAYS[i]), BAY_Z / 2, 0.34, 39.3 - lo(BAYS[i]), BAY_Z, 'nbt'); m.box((BAYS[4] + BAYS[5]) / 2, lo(37), BAY_Z / 2, BAYS[5] - BAYS[4], 39.3 - lo(37), BAY_Z, 'nbt'); m.box((BAYS[0] + BAYS[5]) / 2, 39.3, BAY_Z / 2 + 0.1, BAYS[5] - BAYS[0] + 0.4, 0.35, BAY_Z + 0.2, 'n')
  m.look({ col: 0x5d6063, rough: 0.8, age: 0.5 }); for (let i = 0; i < 4; i++) face3(m, BAYS[i] + 0.9, BAYS[i + 1] - 0.5, 39.67, 0.4, BAY_Z - 0.4); m.look({ tex: TEX.shutter, col: 0x9ba1a4, rough: 0.6 }); for (let i = 0; i < 4; i++) face(m, BAYS[i] + 0.5, BAYS[i + 1] - 0.5, lo(BAYS[i]), 38.9, 0.06); face(m, BAYS[4] + 1.2, BAYS[5] - 1.4, lo(36), 38.8, BAY_Z + 0.03); m.look({ col: 0xfff3d8, glow: 0.9, age: 0 }); for (let i = 0; i < 4; i++) m.box(BAYS[i] + 2, 39.22, 3.4, 1.3, 0.08, 0.2, 't') })
const face3 = (m: Mesher, a: number, b: number, y: number, z0: number, z1: number) => m.quad([a, y, z1], [b, y, z1], [b, y, z0], [a, y, z0])
const neWall: Piece = (m, ctx, y) => ne(m, y, L => { const g = ground(ctx), lo = g(143, -75) - 1.6; sheet(m, true, 0, L, Y.seam, 48.35, 0, onNe); sheet(m, true, 0, L, 39.8, Y.seam, 0, onNe); sheet(m, true, 0, L, lo, 39.8, 0, onNe); m.look({ col: C.blueCap, rough: 0.45 }); rail(m, 0, L, 48.35, 48.5, 0.09); rail(m, 0, L, Y.seam - 0.05, Y.seam + 0.04, 0.05); rail(m, 0, L, 39.75, 39.84, 0.05); for (let x = 11.8; x < L; x += 11.8) m.box(x, lo, 0.012, 0.09, 48.35 - lo, 0.03, 'nbt') })
const neName: Piece = (m, _c, y) => ne(m, y, () => { LETTER(m); telugu(m, 4, 11, 44.05, 0.05, 0.3); name(m, 13.2, 27.9, 44, 47.5, 0.05, 0.35) })
const neLamps: Piece = (m, _c, y) => ne(m, y, () => { for (let i = 0; i < 9; i++) armLamp(m, 3 + i * 3.7, 48.4, 2.1, true); for (const x of [36.9, 42.4]) { m.look({ col: 0x4a4e52, rough: 0.5 }).bar([x, 48.4, 0], [x, 49.6, 0.2], 0.05, 0.05, 5).box(x, 49.5, 0.3, 0.9, 0.5, 0.3, ''); m.look({ col: 0xeaf2ff, glow: 1, age: 0 }); face(m, x - 0.4, x + 0.4, 49.54, 49.96, 0.46) } })
/** White portals in front of the wall, seen at night over the hedge. guess: goods-in gate for the food hall. */
const neGate: Piece = (m, ctx, y) => ne(m, y, () => { const lo = ground(ctx)(145, -62) - 0.6; m.look({ col: 0xe6e5de, rough: 0.7, age: 0.45 }); for (const [a, b, h] of [[28.2, 33.4, 39.6], [33.4, 40.9, 40.5], [40.9, 45.6, 40.1]] as const) { m.box((a + b) / 2, h - 0.9, 1.9, b - a, 0.9, 3.8, 'n'); for (const x of [a + 0.35, b - 0.35]) m.box(x, lo, 1.9, 0.7, h - 0.9 - lo, 3.8, 'nbt') } m.look({ tex: TEX.shutter, col: 0x9ba1a4, rough: 0.6 }); for (const [a, b] of [[29, 32.6], [34.2, 40.1], [41.7, 44.8]]) face(m, a, b, lo, 38.9, 0.1); m.look({ col: 0xfff3d8, glow: 0.9 }); for (const x of [30.8, 37.2, 43.2]) m.box(x, 38.95, 2.4, 1.3, 0.08, 0.2, 't') })
/** Steel escape stair with landings against a wall, x0 its left end, w long, from y0 to y1. */
export function escape(m: Mesher, x0: number, w: number, y0: number, y1: number, z = 1.7, z0 = 0.1) {
  look.grey(m); for (const x of [x0, x0 + 1.2, x0 + w - 1.2, x0 + w]) for (const q of [z0 + 0.1, z]) m.box(x, y0, q, 0.16, y1 - y0 + 1, 0.16, 'b'); const n = Math.max(1, Math.round((y1 - y0) / 1.55)), h = (y1 - y0) / n
  for (let k = 0; k < n; k++) { const a = y1 - k * h, b = a - h, e = k % 2 === 0, xa = e ? x0 + 1.2 : x0 + w - 1.2, xb = e ? x0 + w - 1.2 : x0 + 1.2, l = e ? [x0, x0 + 1.2] : [x0 + w - 1.2, x0 + w]; look.grey(m); m.box((l[0] + l[1]) / 2, a - 0.12, (z + z0) / 2, l[1] - l[0], 0.12, z - z0, ''); const q = (e ? (z + z0) / 2 : z0), r = q + (z - z0) / 2 - 0.05; m.quad([xa, a, r], [xb, b, r], [xb, b, q + 0.05], [xa, a, q + 0.05]).quad([xa, a - 0.18, q + 0.05], [xb, b - 0.18, q + 0.05], [xb, b - 0.18, r], [xa, a - 0.18, r]); m.quad([xa, a - 0.18, r], [xb, b - 0.18, r], [xb, b, r], [xa, a, r]).quad([xb, b - 0.18, q + 0.05], [xa, a - 0.18, q + 0.05], [xa, a, q + 0.05], [xb, b, q + 0.05]); bars(m); lattice(m, [xa, r], [xb, r], a, b, 1.05); lattice(m, [l[0], z], [l[1], z], a, a, 1.05) }
}
const neStairs: Piece = (m, ctx, y) => ne(m, y, () => { const g = ground(ctx); for (const x of [56, 78]) { escape(m, x, 7, g(143, S.inner - x) - 0.4, 43.4); m.look({ col: 0xe9eaea, rough: 0.5 }); face(m, x + 0.1, x + 1.1, 43.4, 45.5, 0.03) } strip(m, true, 86.5, 93.5, Y.up0 - 1.9, Y.up1 - 1.9, 4, 51, { blinds: 0.3 }) })
/** Back of the shop. Not seen in any picture: plain blue sheet, a row of loading doors, a lower wing. All guess, outline from the map. */
const back: Piece = (m, ctx, y) => local(m, y, () => { const g = ground(ctx)
  on(m, [141.8, S.back], [94.4, S.back], L => { const lo = g(118, -121) - 1.5; sheet(m, true, 0, L, 40.6, 48.35); sheet(m, true, 0, L, lo, 40.6); m.look({ col: C.blueCap, rough: 0.45 }); rail(m, 0, L, 48.35, 48.5, 0.09); rail(m, 0, L, 40.55, 40.65, 0.05); m.look({ tex: TEX.shutter, col: 0x9ba1a4, rough: 0.6 }); for (const x of [8, 22, 36]) face(m, x, x + 3.6, lo, lo + 5.4, 0.04) })
  each(m, HALL, s => { if (s.i < 5 || s.i > 8) return; const lo = s.i === 8 ? Y.skirt : Math.min(g(s.A[0], s.A[1]), g(s.B[0], s.B[1])) - 1.5; sheet(m, true, 0, s.L, Y.seam, 48.35); sheet(m, true, 0, s.L, 39, Y.seam); look.blue(m); face(m, 0, s.L, lo, 39, 0, 0, lo, s.L, 39); m.look({ col: C.blueCap, rough: 0.45 }); rail(m, 0, s.L, 48.35, 48.5, 0.09); rail(m, 0, s.L, Y.seam - 0.05, Y.seam + 0.04, 0.05) })
  on(m, [94.35, -122.6], [94.15, -134.6], L => { const lo = g(95.5, -128) - 0.3; m.look({ tex: TEX.shutter, col: 0x9ba1a4, rough: 0.6 }); face(m, 2, 7.6, lo, lo + 5, 0.05); m.look({ col: C.yellow, rough: 0.55 }); for (const x of [1.7, 7.6]) face(m, x, x + 0.3, lo, lo + 5, 0.06); m.look({ col: 0xfff3d8, glow: 0.9 }).box(4.8, lo + 5.3, 0.2, 1.4, 0.1, 0.3, 't'); void L }) // a mapped service lane ends at this wall
  on(m, [94.1, -137.2], [-9.4, -138], () => { for (let i = 0; i < 9; i++) { const x = 5 + i * 4.4, lo = g(94 - x, -138); m.look({ col: 0x2b2d2f, rough: 0.9 }); face(m, x, x + 3, lo + 1.1, lo + 4.2, 0.05); m.look({ col: C.yellow, rough: 0.55 }); for (const e of [-0.35, 3]) face(m, x + e, x + e + 0.35, lo + 1.1, lo + 4.2, 0.06) } m.look({ tex: TEX.shutter, col: 0xa4a9ab, rough: 0.6 }); for (const x of [56, 66, 84]) { const lo = g(94 - x, -138); face(m, x, x + 4, lo, lo + 4.4, 0.04) } })
})
const dockRoof: Piece = (m, ctx, y) => local(m, y, () => { const g = ground(ctx); m.look({ tex: TEX.corrugated, col: 0xc8ccce, rough: 0.55, age: 0.5 }).prism(DOCK, 40, 40.35); m.cap(DOCK, 40, false); look.steel(m); for (let i = 0; i < 7; i++) { const s = 50.4 + i * 6.9, lo = g(s, -145.4) - 0.5; m.box(s, lo, -145.3, 0.3, 40 - lo, 0.3, 'bt') } m.look({ col: 0xfff3d8, glow: 0.9 }); for (let i = 0; i < 9; i++) m.box(54 + i * 4.4, 39.92, -141, 1.2, 0.08, 0.2, 't') })
export const SIDES: Piece[] = [eastFace, upright, innerWall, court, neWall, neName, neLamps, neGate, neStairs, back, dockRoof]
export const farSides = (m: Mesher, y: number) => {
  east(m, y, () => { look.yellow(m, 0, 0.48); face(m, 0, 26, 35, 48.5); m.glass(C.glass, 0.5, 0.95, 41, { rooms: ROOMS.shop, spandrel: 0 }); face(m, 6, 22, Y.ff0, Y.ff1, 0.04, 0, 0, 8, 1) })
  inner(m, y, L => { sheet(m, false, 0, L, 34, 48.5); look.blue(m, false, 0, 0.42); face(m, 16, L, 34, 48.5, 0.03); LETTER(m); name(m, 23.6, 39.2, 43.75, 46.95, 0.05, 0.1, false) }); ne(m, y, L => { look.blue(m, false, 0, 0.42); face(m, 0, 36, 34, 48.5); look.blue(m, false); face(m, 36, L, 34, 48.5); LETTER(m); telugu(m, 4, 11, 44.05, 0.05, 0.1, false); name(m, 13.2, 27.9, 44, 47.5, 0.05, 0.1, false) })
  local(m, y, () => { look.blue(m, false); each(m, HALL, s => { if (s.i > 3 && s.i < 9) { const e = span(s, 0); face(m, e[0], e[1], 28, 48.5) } }); each(m, TALL, s => { const e = span(s, 0); face(m, e[0], e[1], s.i === 3 || s.i === 0 ? 26 : 48.4, Y.tall) }); farRoofs(m) }) }
export const at = (s: number, n: number): P => W(s, n)
