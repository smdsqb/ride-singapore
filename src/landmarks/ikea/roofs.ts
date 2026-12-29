// Roofs. Rows, plant and paths are placed as read in the owner's aerial picture no. 19, about 1 m off (docs/research/apple-views.md); numbers only.
// guess: the shapes of single machines, which the picture shows as melted lumps.
import { type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { each, span } from '../mindspace/kit'
import { C, HALL, TALL, Y, local, look, rnd, type P, type Piece } from './frame'
const R = 47.95, T = Y.tall - 0.45
/** Rows of solar panels: rows of [n of the middle, spans along s]. */
const A = [-54.9, -18.1], B = [-14.9, 20.1], Cc = [24.6, 44], D = [48.1, 53.9], gapA = [[-54.9, -50.9], [-46.9, -18.1]], gapC = [[24.6, 28.4], [32.4, 44]], low = [[-54.6, -50.6], [-46.7, -17.6], [-14.9, 4.6], [8.6, 20.1], Cc, D]
export const SOLAR: readonly (readonly [number, readonly (readonly number[])[]])[] = [
  ...[-102.4, -99.1].map(n => [n, [A, B, Cc, D]] as const), ...[-95.3, -92].map(n => [n, [...gapA, B, ...gapC, D]] as const), ...[-87.1, -83.7, -80.4, -75.7, -72.6].map(n => [n, [A, B, Cc, D]] as const), [-67.9, [A, B, ...gapC, D]], ...[-62.9, -59.3].map(n => [n, low] as const),
  ...[-111.6, -107.9, -102.9, -99.3, -95.7, -92.1, -87.1, -83.6, -78.7, -74.9, -71.3, -67.9, -62.9, -59.1, -55.9, -52.3, -46.9, -43.3, -40, -36.7, -33, -29.3].map((n, i) => [n, [[93.4, i < 2 ? 129 : i === 16 || i === 17 ? 127.7 : i > 19 ? 135.9 : 131.2]]] as const),
]
const TALL_SOLAR = [-31.9, -28.3, -24.2, -20.7, -17, -13]
const row = (m: Mesher, a: number, b: number, n: number, y: number) => { m.look({ col: 0x232a36, rough: 0.22, metal: 0.1, age: 0.25 }); m.quad([a, y + 0.22, n + 0.98], [b, y + 0.22, n + 0.98], [b, y + 0.52, n - 0.98], [a, y + 0.52, n - 0.98]); m.look({ col: 0x8f9496, rough: 0.6 }); m.quad([b, y, n - 0.98], [a, y, n - 0.98], [a, y + 0.52, n - 0.98], [b, y + 0.52, n - 0.98]).quad([a, y, n + 0.98], [b, y, n + 0.98], [b, y + 0.22, n + 0.98], [a, y + 0.22, n + 0.98]) }
const solar: Piece = (m, _c, y) => local(m, y, () => { for (const [n, g] of SOLAR) for (const [a, b] of g) row(m, a, b, n, R); for (const n of TALL_SOLAR) { row(m, -37.6, -18, n, T); row(m, -15.9, 1.7, n, T) } })
const sheets: Piece = (m, _c, y) => local(m, y, () => { m.look({ tex: TEX.concrete, col: 0xd6d4cd, rough: 0.85, age: 0.5 }).cap(HALL, R); m.look({ tex: TEX.concrete, col: 0xa39a8f, rough: 0.9, age: 0.6 }).cap(TALL, T)
  m.look({ col: C.blueCap, rough: 0.5, age: 0.3 }); for (const [ring, t, r] of [[HALL, 48.5, R], [TALL, 51.6, T]] as const) each(m, ring, s => { if (ring === HALL && (s.i === 11 || s.i === 12)) return; const F = span(s, 0), I = span(s, -0.25); m.look({ col: C.blueCap, rough: 0.5, age: 0.3 }).quad([F[0], t, 0], [F[1], t, 0], [I[1], t, -0.25], [I[0], t, -0.25]); m.look({ col: 0xcfcec8, rough: 0.7, age: 0.4 }).quad([I[1], r, -0.25], [I[0], r, -0.25], [I[0], t, -0.25], [I[1], t, -0.25]) })
  // dark gutters between the groups of rows
  m.look({ col: 0x77766f, rough: 0.8, age: 0.4 }); for (const [a, b, n] of [[-42, 92, -57], [10, 100, -113], [90, 138, -114.8], [-30, 89, -38.5]]) m.box((a + b) / 2, R - 0.02, n, b - a, 0.07, 0.6, 'b'); m.box(90.5, R - 0.02, -74, 0.7, 0.07, 80, 'b')
  // planted terrace of the staff over the front windows
  m.look({ tex: TEX.footpath_tile, col: 0xb79c82, rough: 0.85, age: 0.4 }); m.quad([5, R + 0.03, -1], [36, R + 0.03, -1], [36, R + 0.03, -8], [5, R + 0.03, -8]); for (let i = 0; i < 9; i++) { m.look({ col: 0x8a5f43, rough: 0.8 }).box(7 + i * 3.4, R, -2.6 - (i % 3) * 2, 0.9, 0.45, 0.9, 'bt'); m.look({ tex: TEX.grass_dry, col: 0x5c7a38, rough: 0.9 }); face3(m, 7 + i * 3.4, R + 0.46, -2.6 - (i % 3) * 2) } })
const face3 = (m: Mesher, s: number, y: number, n: number) => m.quad([s - 0.42, y, n + 0.42], [s + 0.42, y, n + 0.42], [s + 0.42, y, n - 0.42], [s - 0.42, y, n - 0.42])
/** Air handlers with their big bent ducts: [s, n, heading]. */
export const UNITS: readonly (readonly [number, number, number])[] = [[-38, -114, 0], [-6, -113, 0], [-22, -44, 90], [-4, -50, 0], [6, -52, 0], [28, -47, 90], [52, -48, 0], [70, -95, 90], [74, -78, 90], [73, -62, 0], [80, -36, 90], [82, -22, 90]]
const TOPS: readonly (readonly [number, number, number])[] = [[10, -14, 0], [22, -20, 90], [38, -14, 0], [44, -20, 0]]
const unit = (m: Mesher, s: number, n: number, h: number, y: number, k: number) => { m.push().move(s, y, n).turn(h); m.look({ tex: TEX.corrugated, col: 0xdadbd7, rough: 0.6, age: 0.45 }).box(0, 0.25, 0, 5.4, 2, 2.3, 'b'); m.look({ tex: TEX.galvanised, col: 0xb4babc, rough: 0.5, metal: 0.5, age: 0.4 }); const w = 0.55 + 0.15 * rnd(k); m.box(3.9, 0.9, -0.2, 2.6, 1.1, w * 2, 'w').box(5.2, 0, 1.5, 1.1, 2, 3.4 + rnd(k * 3) * 2, 'b').box(-3.4, 0.4, 0.5, 1.6, 0.9, 1, 'e'); m.pop() }
const plants: Piece = (m, _c, y) => local(m, y, () => { UNITS.forEach(([s, n, h], k) => unit(m, s, n, h, R, k)); TOPS.forEach(([s, n, h], k) => unit(m, s, n, h, T, k + 20))
  // chillers in their well at the west end of the back wing, with green pipes; four small coolers
  m.look({ tex: TEX.concrete, col: 0x9b8f7e, rough: 0.9, age: 0.6 }); m.quad([-9, R + 0.02, -122.5], [16, R + 0.02, -122.5], [16, R + 0.02, -137.2], [-9, R + 0.02, -137.2]); for (const s of [0.6, 7.6]) { m.look({ tex: TEX.shutter, col: 0x9a9c99, rough: 0.6, age: 0.4 }).box(s, R + 0.4, -130.4, 4.6, 2.5, 8.4, 'b'); m.look({ col: 0x24282b, rough: 0.7 }); for (let i = 0; i < 6; i++) m.lathe(s - 1.1 + (i % 2) * 2.2, R + 2.9, -133 + Math.floor(i / 2) * 2.6, [[0.95, 0], [0.95, 0.16], [0, 0.16]], 8) }
  m.look({ col: 0x6fae84, rough: 0.5 }); for (const [a, b] of [[[-2.5, -125.4], [13, -125.4]], [[-2.5, -124.5], [13, -124.5]], [[12.6, -124.5], [12.6, -135]], [[11.6, -125.4], [11.6, -135]]]) m.bar([a[0], R + 1.1, a[1]], [b[0], R + 1.1, b[1]], 0.16, 0.16, 5); m.look({ col: 0xc4c4bf, rough: 0.6, age: 0.4 }); for (let i = 0; i < 4; i++) m.box(-6.8, R, -124.6 - i * 3.6, 1.7, 1.9, 1.7, 'b')
  // plant rooms at the north end with a sky-blue lean-to roof
  m.look({ tex: TEX.plaster_stained, col: 0xb7b5ac, rough: 0.85, age: 0.6 }).box(87.5, R, -126.6, 13, 3.1, 9, 'b'); m.look({ col: 0x2a5f9e, rough: 0.6, age: 0.4 }); for (const s of [83, 88.5]) m.box(s, R + 3.1, -126, 4.2, 1.3, 6, 'b'); m.look({ tex: TEX.corrugated, col: 0x3f9fc4, rough: 0.55, age: 0.3 }); m.quad([74.3, R + 1.7, -121.6], [81, R + 2.6, -121.6], [81, R + 2.6, -130.2], [74.3, R + 1.7, -130.2]).quad([81, R + 2.55, -121.6], [74.3, R + 1.65, -121.6], [74.3, R + 1.65, -130.2], [81, R + 2.55, -130.2])
  // glass lift house and light strips on the tall roof
  m.look({ col: 0x6f7c80, rough: 0.4, metal: 0.2, age: 0.3 }).box(28.4, T, -32.5, 4, 2.4, 6, 'b'); m.look({ col: 0xc9cbc7, rough: 0.6, age: 0.4 }); for (const s of [53.5, 56.3, 59.1, 61.9]) m.box(s, T, -14.5, 2, 0.2, 8, 'b'); m.box(48, T, -26, 2.6, 0.2, 5, 'b') })
/** More of the machines that stand close together north and east of the solar field and on the tall block: places from picture 19 (fitted to six rows of panels, about 1.3 m), shapes a guess. */
const MORE: readonly (readonly [number, number, number])[] = [[82.9, -51.2, 90], [78, -108, 0], [5, -43, 0], [-33, -41, 0]], BENDS: readonly (readonly [number, number, number, number])[] = [...UNITS.map(([s, n, h]) => [s, n, h, R] as const), ...MORE.map(([s, n, h]) => [s, n, h, R] as const), ...TOPS.map(([s, n, h]) => [s, n, h, T] as const)]
const RECT = [[-0.55, -0.45], [0.55, -0.45], [0.55, 0.45], [-0.55, 0.45]] as const
const ducts: Piece = (m, _c, y) => local(m, y, () => { MORE.forEach(([s, n, h], k) => unit(m, s, n, h, R, k + 40))
  BENDS.forEach(([s, n, h, f], k) => { m.push().move(s, f, n).turn(h); const w = rnd(k * 5 + 1), e = 3.6 + w; m.look({ tex: TEX.galvanised, col: k % 3 ? 0xb9bdbd : 0x9b9f9f, rough: 0.5, metal: 0.45, age: 0.45 })
    m.sweep([[1.6, 1.3, 1.1], [1.6, 1.35, 2.2], [1.2, 1.4, e - 0.5], [0.2, 1.4, e + 0.1], [-1.2, 1.35, e + 0.2], [-2.3, 1, e + 0.2], [-2.7, 0, e + 0.2]], RECT); if (w > 0.4) m.bar([-3.4, 0, -0.6], [-3.4, 2.1 + w, -0.6], 0.28, undefined, 8).bar([-3.4, 2.1 + w, -0.6], [-3.4, 2.35 + w, -0.6], 0.45, 0.2, 8, true)
    m.look({ col: 0xd3d3ce, rough: 0.6, age: 0.45 }); for (let i = 0; i < 2 + (k % 3); i++) m.box(-0.6 + i * 1.25, 0.12, -2.2, 0.95, 0.85, 0.4, ''); m.pop() })
  // the duct that runs over to the tall block beside the glass lift house, and trays for cables and pipes round the machines
  m.look({ tex: TEX.galvanised, col: 0xa9adad, rough: 0.5, metal: 0.45, age: 0.5 }).box(25.4, R + 0.5, -40.5, 1.1, 0.9, 5.6, ''); m.look({ col: 0x8b8d88, rough: 0.7, age: 0.5 }); for (const [a, b, n] of [[57, 90, -100], [57, 90, -72.6], [57, 90, -43], [-40, 57, -54.6]]) m.box((a + b) / 2, R + 0.08, n, b - a, 0.12, 0.3, ''); for (const [s, a, b] of [[56.9, -112, -22], [15.4, -54.4, -39], [-13.6, -54.4, -39]]) m.box(s, R + 0.06, (a + b) / 2, 0.3, 0.12, b - a, '') })
export const ROOFS: Piece[] = [sheets, solar, plants], ROOFS_CLOSE: Piece[] = [ducts]
export const farRoofs = (m: Mesher) => { m.look({ col: 0xd0cec7, rough: 0.9 }).cap(HALL as readonly P[], 48.4); m.look({ col: 0xa39a8f, rough: 0.9 }).cap(TALL, Y.tall) }
