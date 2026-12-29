import { BUCKET, type Mesher, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { words, wordsWidth } from '../../build/letters'
import { along, deck, floor, foot, type P, pane, type Piece, rnd, TOWER, wall, within } from './frame'
/**
 * Sattva Image Tower as the owner's aerials 01, 25 and 26 show it: a bare concrete frame on a white site deck. Frame `tower`: x to the north-east, z to the south-east.
 * Corners seen in two or three of the solved pictures at once meet within 0.2 to 3 m (dossier 11). Plan: a cross of four arms about (-12, 12); in each inner corner a slab block that hangs over a lower hall; four halls at the
 * outer corners. Storeys 4.15 m, counted on the NW front: 10 over the halls on the long bar, 11 on its SE end, 12 on the SW arm. guess: which floors carry glass and nets, inner sides, reach and turn of the cranes, heights of the
 * S and E hanging blocks (+-4 m). A panorama of August 2026 puts the top at y 101 to 109, higher than the pictures (96); published for the finished tower: 104 m.
 */
export const FL = 4.15, DECK = 35.2, HALL = 45.4, Y0 = 46
type Span = readonly [number, number]
interface Arm { x0: number; x1: number; z0: number; z1: number; /** first and last floor level over Y0; -1: from the site deck */ k0: number; k1: number; /** [side, from, to (metres along the wall seen from outside), closed spans] */ sides: readonly (readonly [number, number, number, (readonly Span[])?])[]; glass?: boolean }
export const ARMS: readonly Arm[] = [
  { x0: -35.5, x1: 11, z0: -41.5, z1: 38, k0: -1, k1: 10, sides: [[2, 0, 46.5, [[26, 30.2], [34.6, 46.5]]], [1, 51.5, 79.5], [3, 0, 28]] },
  { x0: -35.5, x1: 11, z0: 38, z1: 66, k0: -1, k1: 11, sides: [[0, 0, 46.5, [[0, 9]]], [1, 0, 28], [3, 0, 28]] },
  { x0: -69, x1: -35.5, z0: -13.5, z1: 38, k0: -1, k1: 12, sides: [[3, 0, 51.5, [[0, 38]]], [2, 0, 33.5], [0, 0, 33.5]] },
  { x0: 11, x1: 44, z0: -13.5, z1: 38, k0: -1, k1: 10, sides: [[1, 0, 51.5, [[34, 51.5]]], [2, 0, 33], [0, 0, 33]] },
  { x0: -58.5, x1: -35.5, z0: -33, z1: -13.5, k0: 3, k1: 9, sides: [[2, 0, 23], [3, 0, 19.5]] }, { x0: 11, x1: 32.5, z0: -35, z1: -13.5, k0: 3, k1: 9, sides: [[2, 0, 21.5], [1, 0, 21.5]], glass: true },
  { x0: -58.5, x1: -35.5, z0: 38, z1: 58, k0: 3, k1: 8, sides: [[0, 0, 23], [3, 0, 20]] }, { x0: 11, x1: 33, z0: 38, z1: 57, k0: 3, k1: 9, sides: [[0, 0, 22], [1, 0, 19]] },
]
/** Halls on the site deck: ribbed precast, one closed bay, a row of large openings under the roof. */
export const HALLS = [{ x0: -69.5, x1: -35.5, z0: -46.5, z1: -13.5 }, { x0: 5.5, x1: 44.5, z0: -47, z1: -13.5 }, { x0: -70.5, x1: -31.5, z0: 38, z1: 70.5 }, { x0: 18.5, x1: 47.5, z0: 38, z1: 66.5 }] as const
/** White deck of the site with parking storeys below, from T-Hub's fence to the natural ground in the north-east; the mapped site lane (OSM, 4.8 m) runs under it in a passage. */
export const SITE = { x0: -92.5, x1: 52, z0: -60, z1: 88 }, ROW = { x0: -113, x1: -92.5 }
export const LANE = { z0: 77.4, z1: 84.6, x0: -76.8, x1: -69.2, end: 23, sx0: 8.4, sx1: 15.6, send: 53 }
const CONC = { tex: TEX.concrete, col: 0xa19d93, rough: 0.92, age: 0.75 }, PALE = { tex: TEX.concrete, col: 0xc3c0b8, rough: 0.9, age: 0.4 }, WHITE = { tex: TEX.concrete, col: 0xd6d4cd, rough: 0.9, age: 0.35 }, NET = { tex: PATTERN.net, col: 0x2f7f86, pitch: 0.05, fill: 0.6, rough: 0.9 }, YEL = { col: 0xcf6f2a, rough: 0.55, metal: 0.3, age: 0.45 }, SHEET = { tex: TEX.corrugated, col: 0xdcdedd, rough: 0.55, metal: 0.25, age: 0.35 }, BLACK = { col: 0x1d1f20, rough: 0.9, age: 0 }
const level = (k: number) => k < 0 ? DECK : Y0 + k * FL
/** One side of the bare frame between a and b: empty rooms behind (drawn by the glass shader), slab edges and columns in front, closed precast strips with a row of small square holes, nets and block walls in some bays. */
function side(m: Mesher, a: number, b: number, k0: number, k1: number, near: boolean, seed: number, blind: readonly Span[] = [], glass = false) {
  const L = b - a, bays = Math.max(1, Math.round(L / 8.2)), w = L / bays, lo = level(k0), top = level(k1), from = Math.max(0, k0), back = near ? -0.5 : 0
  if (glass) m.glass(0x20282c, 0.6, 0.05, seed, { rooms: ROOMS.empty, spandrel: 0.1, joints: 1 }); else m.glass(0x33322f, 0.03, 0.05, seed + 7, { rooms: ROOMS.empty, spandrel: 0.13, joints: 0 })
  pane(m, a, b, level(from), top, back, 0, 0, bays * (glass ? 3 : 1), k1 - from); if (k0 < 0) pane(m, a, b, lo, Y0, back, 0, 0, bays, 2)
  const ys = [...k0 < 0 ? [lo + 5.4] : [], ...Array.from({ length: k1 - from + 1 }, (_, i) => level(from + i))]
  m.look(CONC); for (const y of ys) if (near) m.box((a + b) / 2, y - 0.5, -0.2, L, 0.5, 0.7, 'new'); else pane(m, a, b, y - 0.55, y, 0.05)
  for (const [u, v] of blind) { m.look({ ...PALE, col: 0xb5b1a7 }); pane(m, a + u, a + v, lo, top, 0.2) }
  if (!near) return
  m.look(CONC); for (let i = 0; i <= bays; i++) { const x = a + Math.min(L - 0.42, Math.max(0.42, i * w)); if (!blind.some(([u, v]) => x - a > u + 0.5 && x - a < v - 0.5)) m.box(x, lo, -0.35, 0.8, top - lo, 0.5, 'tbn') }
  for (const [u, v] of blind) {
    m.box(a + (u + v) / 2, lo, 0, v - u, top - lo, 0.42, 'tbns'); m.look({ col: 0x8f8b81, rough: 0.9 }); for (let y = level(Math.max(1, from)); y < top - 1; y += FL) pane(m, a + u, a + v, y - 0.03, y + 0.03, 0.212); for (let x = u + 3.4; x < v - 1; x += 3.4) pane(m, a + x - 0.025, a + x + 0.025, lo, top, 0.212)
    m.look(BLACK); if (v - u > 6) for (let k = from; k < k1; k++) for (const x of v - u > 20 ? [u + 1.6, (u + v) / 2, v - 1.6] : [v - 1.6]) pane(m, a + x - 0.45, a + x + 0.45, level(k) + 1.5, level(k) + 2.4, 0.215)
  }
  for (let k = from; k < k1; k++) for (let i = 0; i < bays; i++) { const q = rnd(seed * 31 + k * 7.3 + i * 1.9), x = a + i * w; if (glass || blind.some(([u, v]) => x - a + w > u && x - a < v)) continue; if (q < 0.14 && k < k1 - 2) { m.look({ tex: TEX.brick, col: 0x9a948a, rough: 0.95 }); pane(m, x + 0.4, x + w - 0.4, level(k), level(k) + (q < 0.08 ? FL - 0.5 : 1.2), -0.42) } else if (q > 0.93) { m.look(NET, BUCKET.CUT); pane(m, x, x + w, level(k) - 0.3, level(k + 1) - 0.3, 0.28) } }
}
const arm = (i: number): Piece => (m, _c, near) => within(m, TOWER, () => {
  const b = ARMS[i], top = level(b.k1), lo = level(b.k0)
  for (const [s, u, v, blind] of b.sides) wall(m, b.x0, b.x1, b.z0, b.z1, s, () => side(m, u, v, b.k0, b.k1, near, i * 5 + s, blind, b.glass))
  m.look(i === 2 || i > 3 ? { ...WHITE, col: i === 4 ? 0xb9ab9c : 0xd6d4cd } : { ...CONC, col: 0x7f7a72 }); deck(m, b.x0, b.x1, b.z0, b.z1, top + 0.03)
  if (b.k0 < 0) { // storeys that rise over the neighbour
    if (i === 1 || i === 2) wall(m, b.x0, b.x1, b.z0, b.z1, i === 1 ? 2 : 1, L => side(m, 0, L, 10, b.k1, near, i + 40)); return
  }
  // hanging block: dark underside, its tall columns down to the hall, a net over the first storey
  m.look({ col: 0x5d5a55, rough: 0.9 }); deck(m, b.x0, b.x1, b.z0, b.z1, lo - 0.5, false); m.look(CONC); const ox = b.x0 < -36 ? b.x0 + 4 : b.x1 - 4, oz = b.z0 < 0 ? b.z0 + 4 : b.z1 - 4, sx = b.x0 < -36 ? 1 : -1, sz = b.z0 < 0 ? 1 : -1; for (const [x, z] of [[ox, oz], [ox + sx * 9, oz], [ox, oz + sz * 9]]) m.box(x, HALL, z, near ? 0.9 : 1.2, lo - HALL - 0.5, near ? 0.9 : 1.2, 'tb')
})
const hall = (i: number): Piece => (m, _c, near) => within(m, TOWER, () => {
  const h = HALLS[i], seen = [[2, 3], [1, 2, 3], [0, 3, 2], [0, 1]][i]
  for (const s of seen) wall(m, h.x0, h.x1, h.z0, h.z1, s, L => {
    m.look(PALE); pane(m, 0, L, DECK, HALL + 0.5); const n = Math.max(1, Math.round((L - 9) / 7.6)), w = (L - 9) / n, from = s === 2 || s === 0 ? 9 : 0 // one closed bay
    m.look(BLACK); for (let k = 0; k < n; k++) pane(m, from + k * w + 0.6, from + (k + 1) * w - 0.6, HALL - 4, HALL - 0.9, 0.03); m.look({ ...BLACK, col: 0x2a2b2a }); pane(m, L * 0.42, L * 0.42 + 4, DECK, DECK + 3, 0.03)
    if (!near) return
    m.look({ col: 0x98948a, rough: 0.9 }); for (let x = 1.2; x < L; x += 1.2) pane(m, x - 0.035, x + 0.035, DECK, HALL - 4.3, 0.02); m.look(PALE); for (let k = 0; k <= n; k++) m.box(Math.min(L - 0.4, Math.max(0.4, from + k * w)), DECK, 0.12, 0.7, HALL + 0.5 - DECK, 0.4, 'nbt'); m.box(L / 2, HALL - 0.7, 0.12, L, 0.6, 0.4, 'new'); m.box(L / 2, HALL - 4.4, 0.1, L, 0.4, 0.34, 'new')
  })
  m.look({ ...CONC, col: 0xa39c92 }); deck(m, h.x0, h.x1, h.z0, h.z1, HALL)
  if (!near) return; m.look({ ...WHITE, col: 0xc9c6be }) // beams and slabs laid out along the outer edges
  for (let k = 0; k < 16; k++) { const lx = rnd(k * 3.3 + i * 17), out = i < 2 ? h.z0 + 2 + rnd(k * 7.7 + i) * 9 : h.z1 - 2 - rnd(k * 7.7 + i) * 9; m.box(h.x0 + 4 + lx * (h.x1 - h.x0 - 8), HALL, out, 2 + rnd(k + i) * 5, 0.4 + rnd(k * 5) * 0.8, 1.1) }
})
/** Open parking storeys under the deck: dark openings between slabs and columns. */
function storeys(m: Mesher, L: number, lo: number, top: number, near: boolean, seed: number) {
  const n = Math.max(1, Math.round((top - lo) / 4.7)), c = Math.max(1, Math.round(L / 8)), h = (top - lo) / n; m.glass(0x33322f, 0.03, 0.06, seed, { rooms: ROOMS.empty, spandrel: 0.2, joints: 0 }); pane(m, 0, L, lo, top, near ? -0.4 : 0, 0, 0, c, n)
  m.look({ ...PALE, col: 0xb7b4ab }); for (let k = 1; k <= n; k++) if (near) m.box(L / 2, lo + k * h - 1.32, -0.1, L, 1.3, 0.6, 'new'); else pane(m, 0, L, lo + k * h - 1.3, lo + k * h, 0.05)
  if (near) for (let i = 0; i <= c; i++) m.box(Math.min(L - 0.35, Math.max(0.35, i * L / c)), lo, 0, 0.7, top - lo, 0.5, 'tbn')
}
/** The site deck with its outer walls and the passage of the lane under it. */
const platform: Piece = (m, _c, near) => within(m, TOWER, () => {
  const { x0, x1, z0, z1 } = SITE, l = LANE
  m.look(WHITE); deck(m, x0, -14, z0, z1, DECK); m.look({ ...CONC, col: 0xa09b90, age: 0.8 }); deck(m, -14, x1, z0, z1, DECK); wall(m, x0, x1, z0, z1, 2, L => storeys(m, L, 20, DECK, near, 3)); wall(m, x0, x1, z0, z1, 0, L => storeys(m, L, 17.5, DECK, near, 4)); m.look(PALE); for (const [a, b] of [[z0, l.z0], [l.z1, z1]]) wall(m, x0, x1, a, b, 1, L => pane(m, 0, L, 24, DECK))
  wall(m, x0, x1, l.z0, l.z1, 1, L => pane(m, 0, L, DECK - 0.8, DECK))
  // passage: walls, end, side pocket, ceiling with lamps
  m.look({ ...PALE, col: 0x9f9c94 }); const w = (a: number, b: number, c: number, d: number, s: number) => wall(m, a, b, c, d, s, L => pane(m, 0, L, 16.5, DECK - 0.7))
  w(l.x1, l.sx0, 0, l.z0, 0); w(l.sx1, x1, 0, l.z0, 0); w(l.x0, x1, l.z1, 99, 2); w(l.x1, 0, l.end, l.z0, 3); w(-99, l.x0, l.end, l.z1, 1); w(l.x0, l.x1, 0, l.end, 0); w(-9, l.sx0, l.send, l.z0, 1); w(l.sx1, 99, l.send, l.z0, 3); w(l.sx0, l.sx1, 0, l.send, 0)
  m.look({ ...CONC, col: 0x8d8a83 }); deck(m, l.x0, x1, l.z0, l.z1, DECK - 0.7, false); deck(m, l.x0, l.x1, l.end, l.z0, DECK - 0.7, false); deck(m, l.sx0, l.sx1, l.send, l.z0, DECK - 0.7, false)
  if (!near) return
  m.look(PALE); for (let x = l.x1 + 8; x < x1; x += 8) { if (x < l.sx0 - 1 || x > l.sx1 + 1) m.box(x, 16.5, l.z0 + 0.1, 0.7, DECK - 17.2, 0.3, 'nbt'); m.box(x, 16.5, l.z1 - 0.1, 0.7, DECK - 17.2, 0.3, 'sbt'); m.box(x, DECK - 1.5, 81, 0.5, 0.8, l.z1 - l.z0, 'tns') }
  m.look({ col: 0xfff2dc, glow: 1, rough: 0.5, age: 0 }); for (let x = -62; x < x1; x += 16) m.box(x, DECK - 0.85, 81, 1.3, 0.1, 0.2, 't'); for (let z = 30; z < 74; z += 14) m.box(-73, DECK - 0.85, z, 0.2, 0.1, 1.3, 't')
  // rail and kerb of the deck, stacks along the road side, two small lift houses
  m.look({ ...WHITE, col: 0xbdbab2 }); for (const s of [0, 2]) wall(m, x0, x1, z0, z1, s, L => m.box(L / 2, DECK, -0.15, L, 0.9, 0.3, 'ewb'))
  for (let i = 0; i < 26; i++) { const x = -70 + i * 4.5, q = rnd(i * 5.7); if (q < 0.25) continue; m.look({ ...PALE, col: [0xb9b6ae, 0xcfccc4, 0xa6a39b][i % 3] }); m.box(x, DECK, -56.6 + rnd(i * 2.9) * 1.6, 2.2 + q * 2.2, 0.5 + rnd(i * 1.3) * 1.3, 1.5) }
  for (const [x, z] of [[-79.5, -57], [-84, 79], [18.5, -53]]) { m.look(PALE); m.box(x, DECK, z, 5.4, 5.7, 5); m.look(BLACK); m.box(x, DECK, z + 2.51, 1.4, 2.3, 0.04, 'nb'); m.look({ ...WHITE, col: 0xd8d0c0 }); m.box(x, DECK + 5.7, z, 5.8, 0.25, 5.4, '') }
  m.look({ tex: TEX.corrugated, col: 0x8fa3ab, rough: 0.6, metal: 0.3, age: 0.4 }); m.box(-79, DECK, -9, 2.6, 2.6, 6); m.look({ tex: TEX.tarpaulin, col: 0x2f6fa6, rough: 0.7 }); m.box(-61, DECK, -51.5, 4, 1.5, 2.2); m.box(-86, DECK, 71, 2.2, 1.7, 2.2)
})
/** Buildings along T-Hub's fence, on the edge of the deck: at the NW end a slab with openings under a ring of beams on columns; a yard with red earth and bars; the grey roofed house with a rust-brown strip. */
export const ROWS = { frame: [-61, -8] as P, yard: [-8, 34] as P, house: [34, 88.5] as P, slab: 37.5, beam: 42.2, earth: 34, roof: 38.3 }
const annex: Piece = (m, _c, near) => within(m, TOWER, () => {
  const { x0, x1 } = ROW, R = ROWS, B = (a: P, top: number, lo: number, sides: readonly number[], seed: number) => { for (const s of sides) wall(m, x0, x1, a[0], a[1], s, L => storeys(m, L, s === 1 ? DECK - 1.8 : lo, top, near, seed + s)) }
  B(R.frame, R.slab, 17, [0, 1, 2, 3], 11); B(R.yard, R.earth, 16.5, [3], 21); B(R.house, R.roof, 16.5, [0, 1, 2, 3], 31)
  m.look({ ...WHITE, col: 0xcac7bf }); deck(m, x0, x1, R.frame[0], R.frame[1], R.slab); m.look({ tex: TEX.soil_red, col: 0x8a6047, rough: 0.95 }); deck(m, x0, x1, R.yard[0], R.yard[1], R.earth); m.look({ tex: TEX.concrete, col: 0xb4b5b1, rough: 0.9, age: 0.4 }); deck(m, x0, x1, 49, R.house[1], R.roof); m.look({ tex: TEX.rust, col: 0x9a6248, rough: 0.9 }); deck(m, x0, x1, R.house[0], 49, R.roof + 0.02)
  m.look(BLACK); for (let k = 0; k < 5; k++) for (const x of [-108.5, -101.5]) deck(m, x - 2.6, x + 2.6, -21 - k * 3.6, -19.2 - k * 3.6, R.slab + 0.02); for (let k = 0; k < 4; k++) deck(m, -103.6, -101.4, -45 - k * 3.8, -43.2 - k * 3.8, R.slab + 0.02)
  // ring of beams on columns, going on along the fence beside the yard
  const [f0, f1] = R.frame, t = near ? 0.5 : 0.6; m.look(WHITE); for (const z of [f0 + 0.3, f1 - 0.3]) m.box((x0 + x1) / 2, R.beam - 0.6, z, x1 - x0, 0.6, t, ''); for (const x of [x0 + 0.3, x1 - 0.3]) { m.box(x, R.beam - 0.6, (f0 + f1) / 2, t, 0.6, f1 - f0 - 1.2, 'ns'); for (let i = 0; i < 7; i++) m.box(x, R.slab, f0 + 0.3 + i * (f1 - f0 - 0.6) / 6, t, R.beam - R.slab - 0.6, t, 'tb') }
  m.box(x0 + 0.3, R.roof - 0.5, 13, t, 0.6, 42, 'ns'); for (let i = 1; i < 6; i++) m.box(x0 + 0.3, R.earth, -8 + i * 7, t, R.roof - R.earth - 0.5, t, 'tb'); m.box(-95, R.slab, -10.5, 4.4, 5.6, 3.6)
  m.look(NET, BUCKET.CUT); wall(m, x0, x1, -61, 88.5, 3, L => { for (let i = 0; i < Math.round(L / 7); i++) if (rnd(i * 4.3) < 0.62) pane(m, i * 7 + 0.4, i * 7 + 6.6, 24 + rnd(i) * 4, 33.6, 0.45) })
  if (!near) return
  m.look({ ...WHITE, col: 0xe0deda }); const [a, b] = R.house; for (const [x, z, w, d] of [[(x0 + x1) / 2, a + 0.15, x1 - x0, 0.3], [(x0 + x1) / 2, b - 0.15, x1 - x0, 0.3], [x0 + 0.15, (a + b) / 2, 0.3, b - a - 0.6], [x1 - 0.15, (a + b) / 2, 0.3, b - a - 0.6]]) m.box(x, R.roof, z, w, 0.9, d)
  m.look({ col: 0x4b4a48, rough: 0.7, metal: 0.4, age: 0.5 }); for (let i = 0; i < 26; i++) { const x = -109 + rnd(i * 2.3) * 8, z = 0 + rnd(i * 6.1) * 20, y = R.earth + 0.1 + (i % 3) * 0.12; m.bar([x, y, z], [x + 9, y, z + rnd(i) * 1.2], 0.09, 0.09, 4) }
  m.look({ ...WHITE, col: 0xd0d6d8 }); for (const [x, z] of [[-97, 28], [-101, 31], [-96, 12]]) m.box(x, R.earth, z, 2.4, 1.3, 2)
})
/** Tower cranes, one before the middle of each side (all four found in two pictures, +-2 m); a height is the least one seen. guess: turn and reach. `y`: foot on the site deck, else on the ground. */
export const CRANES: readonly { x: number; z: number; top: number; t: number; jib: number; y?: number }[] = [{ x: -19.5, z: -62.4, top: 116, t: 35, jib: 50 }, { x: -75.5, z: 39.5, top: 130, t: -110, jib: 46, y: DECK }, { x: -10, z: 86, top: 124, t: 160, jib: 52, y: DECK }, { x: 54.6, z: 23.5, top: 120, t: 75, jib: 48 }]
const crane = (i: number): Piece => (m, ctx, near) => within(m, TOWER, () => {
  const c = CRANES[i], g = c.y ?? foot(ctx, TOWER, c.x, c.z), W = 0.95, lattice = { tex: PATTERN.chain, col: 0xcf6f2a, pitch: 1.4, fill: 0.1, rough: 0.55 }
  m.push().move(c.x, 0, c.z)
  m.look(lattice, BUCKET.CUT); for (let s = 0; s < 4; s++) wall(m, -W, W, -W, W, s, L => pane(m, 0, L, g, c.top))
  m.look(YEL); if (near) for (const [a, b] of [[-W, -W], [W, -W], [W, W], [-W, W]]) m.bar([a, g, b], [a, c.top, b], 0.1, 0.1, 4)
  if (near) { m.look(CONC); m.box(0, g - 0.5, 0, 2.9, 1, 2.9); m.look({ col: 0x6d6a60, rough: 0.8 }); for (let y = Y0 + 16; y < c.top - 18; y += 26) m.box(0, y, 0, 2.6, 0.35, 2.6) }
  m.move(0, c.top, 0).turn(c.t); m.look(YEL)
  // jib and counter-jib, peak with ties, cab, ballast, hook
  const tri = (x0: number, x1: number, h: number) => { m.look(lattice, BUCKET.CUT); m.quad([x0, 0.6, 0.7], [x1, 0.6, 0.7], [x1, 0.6 + h * 0.6, 0], [x0, 0.6 + h, 0]); m.quad([x0, 0.6, -0.7], [x1, 0.6, -0.7], [x1, 0.6 + h * 0.6, 0], [x0, 0.6 + h, 0]); m.quad([x0, 0.6, -0.7], [x1, 0.6, -0.7], [x1, 0.6, 0.7], [x0, 0.6, 0.7]); m.look(YEL); if (near) { for (const z of [-0.7, 0.7]) m.bar([x0, 0.6, z], [x1, 0.6, z], 0.08, 0.08, 4); m.bar([x0, 0.6 + h, 0], [x1, 0.6 + h * 0.6, 0], 0.09, 0.09, 4) } else m.bar([x0, 0.9, 0], [x1, 0.9, 0], 0.22, 0.12, 3) }
  tri(1, c.jib, 1.5); m.look(YEL); m.box(-7.5, 0.5, 0, 14, 0.4, 1.5, near ? '' : 'b'); m.bar([0, 0, 0], [0, 7.5, 0], 0.55, 0.12, 4); m.look({ col: 0x3b3b3b, rough: 0.6 }); for (const x of [c.jib * 0.62, -13.5]) m.bar([0, 7.3, 0], [x, 1.9, 0], 0.05, 0.05, 3)
  m.look(CONC); m.box(-13, -1.4, 0, 2.6, 2.6, 1.6, '')
  if (near) { m.look({ col: 0xe8e6df, rough: 0.5 }); m.box(1.5, -1.9, 1.35, 1.5, 2, 1.3, ''); m.glass(0x2c3a42, 0.6, 0.3, 1, { rooms: ROOMS.dark }); pane(m, 0.85, 2.15, -1.5, -0.2, 2.02); m.look({ col: 0x2d2d2d, rough: 0.6 }); const x = c.jib * 0.7; m.box(x, 0.2, 0, 1.6, 0.35, 1.2, ''); m.bar([x, 0.2, 0], [x, -24, 0], 0.025, 0.025, 3); m.look({ col: 0xd23b2f, rough: 0.5 }); m.box(x, -25, 0, 0.6, 1, 0.4, ''); m.look({ col: 0xff4030, glow: 1, rough: 0.5, age: 0 }); m.box(0, 7.5, 0, 0.3, 0.3, 0.3, ''); m.box(c.jib - 0.2, 1.2, 0, 0.3, 0.3, 0.3, '') }
  m.look({ col: 0xf4f6ff, glow: 1, rough: 0.5, age: 0 }); for (const z of [-0.9, 0.9]) m.box(-3, -0.2, z, 1.1, 0.7, 0.25, '') // floodlights of the 2025 photo
  m.pop()
})
/**
 * Workers' camp behind T-Works in the tower's frame: four blue ridge roofs (aerial 01, +-2 m), the long house of two storeys, the pale ribbed roof and the low rows towards Dallas Centre Road (picture 36, +-4 m; the pale one
 * stands 4 m east of where it was seen, so that the mapped lane stays free). [x0, x1, z0, z1, ridge along x, height of the eaves, colour of the roof, storeys with windows]
 */
export const CAMP: readonly (readonly [number, number, number, number, boolean, number, number, number])[] = [[-95, -74, -94.9, -89.5, true, 2.7, 0x63a6d4, 0], [-95, -74, -101.5, -96.1, true, 2.7, 0x63a6d4, 0], [-95, -74, -108, -102.6, true, 2.7, 0x5b9fcf, 0], [-93.5, -72, -114.5, -109.1, true, 2.7, 0x63a6d4, 0],
  [-119.4, -109, -158, -121.5, false, 5.4, 0x5fa3d2, 2], [-106.8, -101.4, -119.5, -99, false, 2.7, 0x69a9d4, 0], [-105.6, -102.4, -160, -137, false, 2.6, 0x5a9ccb, 1], [-91, -81.6, -148, -121, false, 3, 0xb9b8b1, 1], [-87.4, -83.4, -169.5, -155, false, 2.8, 0x6cadd8, 1], [-82.6, -79.6, -169, -155, false, 2.1, 0x9b9a92, 0],
  [-114.2, -109.4, -164.6, -160.4, true, 2.5, 0x4f9acb, 0], [-119, -114.6, -169.6, -165.8, true, 2.5, 0x5fa9d6, 0], [-97, -92, -175.4, -171.6, true, 2.4, 0x55a0cf, 0]]
const camp: Piece = (m, ctx) => within(m, TOWER, () => { CAMP.forEach(([x0, x1, z0, z1, ax, h, col, win], i) => {
  const g = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(q => foot(ctx, TOWER, q[0], q[1])), lo = Math.min(...g) - 0.3, e = Math.max(...g) + h, r = e + Math.min(1.5, (ax ? z1 - z0 : x1 - x0) * 0.17), o = 0.35
  for (let s = 0; s < 4; s++) wall(m, x0, x1, z0, z1, s, L => {
    m.look({ tex: TEX.corrugated, col: [0x9fb4bd, 0xb4b9b6, 0x8fa9b6][i % 3], rough: 0.6, metal: 0.2, age: 0.7 }); pane(m, 0, L, lo, e); if ((s % 2 === 1) === ax) { const a = m.v(0, e, 0, 0, 0, 1, 0, 0), b = m.v(L, e, 0, 0, 0, 1, L, 0), c = m.v(L / 2, r, 0, 0, 0, 1, L / 2, 0.9); m.tri(a, b, c) }
    m.look({ tex: TEX.concrete, col: 0x8f8a80, rough: 0.92, age: 0.8 }); pane(m, 0, L, lo, e - h + 0.35, 0.03)
    if (!win || (s % 2 === 1) === ax) return; const n = Math.floor(L / 3.4)
    for (let k = 0; k < win; k++) for (let j = 0; j < n; j++) { const x = (j + 0.5) * L / n, y = e - h + k * 2.75; m.look({ col: 0x20262a, rough: 0.6 }); if (j % 2 || k) pane(m, x - 0.5, x + 0.5, y + 1.05, y + 2, 0.06); else pane(m, x - 0.42, x + 0.42, y + 0.05, y + 2.05, 0.06); if (rnd(i * 9 + s * 5 + j + k * 31) < 0.3) { m.look({ tex: TEX.fabric, col: [0xb8564a, 0xd0c24f, 0x4a7f9e, 0xc9c4b8][j & 3], rough: 0.9 }); pane(m, x + 0.55, x + 1.2, y + 0.9, y + 1.7, 0.12) } }
    if (win > 1) { m.look({ tex: TEX.galvanised, col: 0x8d9092, rough: 0.6, metal: 0.4, age: 0.6 }); m.box(L / 2, e - h + 2.55, 0.45, L, 0.1, 0.9, ''); m.box(L / 2, e - h + 3.55, 0.88, L, 0.06, 0.05, ''); for (let j = 0; j <= n; j += 2) m.box(j * L / n * 0.99 + 0.05, e - h - 0.4, 0.86, 0.08, h + 0.3, 0.08, 'b') } // gallery of the upper storey (guess)
  })
  m.look({ tex: TEX.corrugated, col, rough: 0.5, metal: 0.3, age: 0.45 }); const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2
  if (ax) { m.quad([x0 - o, e - 0.1, z1 + o], [x1 + o, e - 0.1, z1 + o], [x1 + o, r, zm], [x0 - o, r, zm]); m.quad([x1 + o, e - 0.1, z0 - o], [x0 - o, e - 0.1, z0 - o], [x0 - o, r, zm], [x1 + o, r, zm]) }
  else { m.quad([x1 + o, e - 0.1, z1 + o], [x1 + o, e - 0.1, z0 - o], [xm, r, z0 - o], [xm, r, z1 + o]); m.quad([x0 - o, e - 0.1, z0 - o], [x0 - o, e - 0.1, z1 + o], [xm, r, z1 + o], [xm, r, z0 - o]) }
}) })
/** Scaffold and dark dust nets before the open bays, as picture 36 shows the N and E sides: brown below, olive above, a sheet missing here and there. guess: which bay is covered on the sides no picture shows. */
const DUST = [0x574a3a, 0x474a3c, 0x3d4539, 0x51493d]
const nets: Piece = m => within(m, TOWER, () => {
  for (const [i, s, u, v, k0, k1] of [[3, 1, 0.6, 33.4, -1, 9], [0, 2, 8.4, 25.6, -1, 8], [0, 1, 0.5, 27.5, 2, 9], [2, 2, 1, 32.5, 3, 11], [1, 1, 0.5, 27.5, 1, 10], [2, 3, 38.6, 51, 0, 11], [4, 2, 0.5, 11, 3, 9], [6, 3, 0.5, 19.5, 3, 7]] as const) { const b = ARMS[i]; wall(m, b.x0, b.x1, b.z0, b.z1, s, () => {
    const n = Math.max(1, Math.round((v - u) / 5.6)), w = (v - u) / n, lo = level(k0), top = level(k1), bands = Math.round((top - lo) / (FL * 2)), h = (top - lo) / bands
    for (let a = 0; a < n; a++) for (let c = 0; c < bands; c++) { const q = rnd(i * 41 + s * 13 + a * 3.7 + c * 9.1); if (q < 0.13) continue; m.look({ tex: PATTERN.net, col: c < bands * 0.45 ? DUST[Math.floor(q * 40) % 2] : DUST[1 + Math.floor(q * 40) % 3], pitch: 0.05, fill: 0.72 + q * 0.14, rough: 0.95 }, BUCKET.CUT); const x = u + a * w, y = lo + c * h, d = 1.06 + rnd(q * 77) * 0.12; m.quad([x + 0.04, y, 1.06], [x + w - 0.04, y, 1.06], [x + w - 0.04, y + h - 0.1, d], [x + 0.04, y + h - 0.1, d]) }
    m.look({ tex: TEX.rust, col: 0x9a8a78, rough: 0.7, metal: 0.4, age: 0.6 }); for (let a = 0; a <= n * 2; a++) m.bar([u + a * w / 2, lo, 0.93], [u + a * w / 2, top + 1.2, 0.93], 0.035, 0.035, 3); for (let y = lo + FL / 2; y < top + 1; y += FL) m.bar([u, y, 0.98], [v, y, 0.98], 0.03, 0.03, 3)
  }) }
})
/** Roofs of the frame: sheet decks on props with dark gaps between, column stubs with starter bars, lift opening, stacks; the tower for lifts at the NE end. guess: which bay carries a sheet. */
const roofs: Piece = m => within(m, TOWER, () => {
  const A = level(10) + 0.03
  for (const [x0, x1, z0, z1, nx, nz, p] of [[-35, 10.5, -41, 37.5, 6, 11, 0.7], [11.5, 38, -13, 37.5, 4, 7, 0.75]] as const) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const w = (x1 - x0) / nx, d = (z1 - z0) / nz, x = x0 + (i + 0.5) * w, z = z0 + (j + 0.5) * d, q = rnd(i * 13.7 + j * 5.1 + nx)
    if (q < p) { m.look({ ...SHEET, col: [0xe2e4e3, 0xd3d5d3, 0xc7cac9][Math.floor(q * 30) % 3] }); const h = 1 + Math.floor(q * 10) % 2 * 0.25; m.box(x, A + h, z, w - 0.45, 0.16, d - 0.45, 'b'); if (q < 0.12) { m.look({ col: 0x9c3a30, rough: 0.7 }); m.box(x, A + h - 0.35, z - d / 2 + 0.3, w - 0.5, 0.34, 0.12) } }
    else if (q > 0.86) { m.look({ col: 0x1b1a18, rough: 0.95 }); deck(m, x - w / 2 + 0.8, x + w / 2 - 0.8, z - d / 2 + 0.8, z + d / 2 - 0.8, A + 0.02) }
  }
  m.look({ col: 0x8a5a3e, rough: 0.8 }); for (const [x, z, w, d] of [[-12.2, -41.2, 46, 0.25], [-35.3, -27.5, 0.25, 27.5], [10.8, -27.5, 0.25, 27.5], [27.5, 37.7, 33, 0.25], [43.7, 12, 0.25, 51]]) m.box(x, A, z, w, 1.15, d) // shutter boards along the edges
  const stub = (x: number, z: number, y: number, h: number) => { m.look(CONC); m.box(x, y, z, 0.8, h, 0.8); m.look({ col: 0x7a4a30, rough: 0.9 }); for (const [e, g] of [[-0.25, -0.25], [0.25, 0.25], [0.25, -0.25]]) m.bar([x + e, y + h, z + g], [x + e, y + h + 1.5, z + g], 0.025, 0.025, 3) }
  const C = level(12) + 0.03; for (const [x, z] of [[-67.5, -4], [-59, -5], [-50, -7], [-41, -6], [-37, 3], [-46, 6], [-38, 14], [-47, 21], [-37.5, 26], [-52, 33]]) stub(x, z, C, 3.2)
  m.look({ col: 0x1b1a18, rough: 0.95 }); deck(m, -67.5, -58, 19, 30, C + 0.02); m.look(PALE); for (const z of [19, 24.5, 30]) m.box(-62.7, C, z, 10, 0.5, 0.5); for (const x of [-67.5, -58]) m.box(x, C, 24.5, 0.5, 0.5, 11.4)
  m.look({ tex: TEX.plywood, col: 0xa88a66, rough: 0.9 }); for (const [x, z] of [[-57, 3], [-52.5, -0.5], [-51, 3.6]]) m.box(x, C, z, 5, 0.7, 2.2)
  const F = level(11) + 0.03; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) stub(-34 + i * 8.7, 40 + j * 8.2, F, 3.4); m.look({ ...SHEET, col: 0xcfcdc7 }); for (let i = 0; i < 5; i++) for (let j = 1; j < 3; j++) if (rnd(i * 3 + j) < 0.75) m.box(-29.7 + i * 8.7, F + 3.4, 40 + (j + 0.5) * 8.2 - 8.2, 7.6, 0.25, 7.2, ''); m.look({ col: 0xb4553a, rough: 0.8 }); for (const z of [40, 56.4]) m.box(-12.2, F + 3.07, z, 44, 0.3, 0.25, '')
  // stacks of beams on the hanging block in the N, earth and a yellow box on the one in the W
  const N = level(9) + 0.03; m.look(WHITE); for (let i = 0; i < 9; i++) m.box(i < 5 ? 26 - i * 2 : 22, N, i < 5 ? -21 : -33.4 + (i - 5) * 2.1, i < 5 ? 1.3 : 17, 0.9, i < 5 ? 8 : 1.1)
  m.look({ tex: TEX.soil_red, col: 0x8a5f44, rough: 0.95 }); deck(m, -55, -44, -30, -21, N + 0.02); m.look({ col: 0xd0852f, rough: 0.6, age: 0.4 }); m.box(-42, N, -30, 2.2, 1.9, 1.8); m.look(PALE); for (const x of [-46, -39]) m.box(x, N, -31, 2.4, 1, 1.4)
  // lift tower: closed walls with one small hole per storey, from the ground to over the roof
  m.look(PALE); m.box(46, 26, 3, 4, 67, 16); m.look(BLACK); for (let k = 0; k < 11; k++) { m.box(46.6, level(k) + 1.6, -5.01, 0.9, 0.9, 0.04, 'bs'); m.box(48.01, level(k) + 1.6, 6, 0.04, 0.9, 0.9, 'bw') }
  // catch nets on brackets two storeys under the edges
  m.look(NET, BUCKET.CUT); for (const [i, s, k] of [[0, 2, 6], [2, 3, 10], [2, 2, 10], [2, 0, 9], [1, 0, 8], [3, 1, 7], [4, 3, 5], [6, 0, 5], [7, 1, 6]] as const) { const b = ARMS[i], y = level(k); wall(m, b.x0, b.x1, b.z0, b.z1, s, L => m.quad([0, y, 0.25], [L, y, 0.25], [L, y + 1.2, 2.9], [0, y + 1.2, 2.9])) }
  m.look({ tex: PATTERN.mesh, col: 0xc9c6bc, pitch: 0.55, fill: 0.07 }, BUCKET.CUT); for (const b of ARMS) for (const [s, u, v] of b.sides) wall(m, b.x0, b.x1, b.z0, b.z1, s, () => pane(m, u, v, level(b.k1), level(b.k1) + 1.15, 0.05))
})
/** Precast yard on the natural ground north-east of the deck: rows of slabs and beams, a bar yard, white site offices and a row of huts with blue roofs at the NW end (aerials 01 and 25). guess: every single stack. */
export const YARD = { x0: 56, x1: 98, z0: -62, z1: 104 }
const yard: Piece = (m, ctx) => within(m, TOWER, () => {
  const g = (x: number, z: number) => foot(ctx, TOWER, x, z)
  for (let r = 0; r < 34; r++) for (let c = 0; c < 7; c++) { const i = r * 7 + c, x = 59.5 + c * 5.9 + rnd(i * 3.7) * 1.4, z = -7 + r * 3.3 + rnd(i * 9.1) * 1, q = rnd(i * 5.3); if ((z > 75.5 && z < 86.5) || q < 0.16 || (x < 61 && z > 18 && z < 29)) continue; m.look({ ...PALE, col: [0xc4c1b9, 0xb0ada4, 0xd2cfc7][i % 3] }); const turn = q > 0.6, h = 0.35 + rnd(i * 2.2) * 1.5; m.push().move(x, g(x, z), z).turn(turn ? 90 : 0).box(0, -0.2, 0, turn ? 2.2 : 4.4, h + 0.2, 1.3 + rnd(i * 4) * 0.9); if (i % 3 === 0) m.box(0.2, h, 0.1, 1.6, 0.4, 0.9); m.pop() }
  m.look({ col: 0x4b4a48, rough: 0.7, metal: 0.4, age: 0.5 }); for (let i = 0; i < 22; i++) { const x = 59 + (i % 11) * 1.5, z = i < 11 ? -30 : -17; m.bar([x, g(x, z - 5) + 0.35, z - 5], [x, g(x, z + 5) + 0.35, z + 5], 0.12, 0.12, 4) }
  const hut = (x: number, z: number, w: number, d: number, col: number, roof: number) => { const y = g(x, z); m.look({ tex: TEX.corrugated, col, rough: 0.6, metal: 0.2, age: 0.35 }); m.box(x, y - 0.4, z, w, 3, d); m.look({ tex: TEX.corrugated, col: roof, rough: 0.55, metal: 0.25, age: 0.35 }); m.box(x, y + 2.6, z, w + 0.5, 0.14, d + 0.5, ''); m.look({ col: 0x23282c, rough: 0.8 }); m.box(x - w * 0.25, y, z - d / 2, 0.9, 2, 0.05, 'bs'); m.box(x + w * 0.22, y + 1, z - d / 2, 1.1, 0.9, 0.05, 's') }
  for (let i = 0; i < 6; i++) hut(61 + i * 3.9, -58, 2.9, 5.4, 0xd9d9d4, 0x3f8cc4); hut(83.9, -58, 3.2, 5.6, 0xb9bab4, 0xd8d6ce); hut(97, 40, 3.2, 10, 0xd9d7d0, 0xe4e2dc); hut(92, -46, 6, 3.2, 0xdcdad4, 0xe4e2dc); hut(82, -47.5, 11, 3.2, 0xe6e6e2, 0xeceae6); hut(70.5, -42.5, 4, 4, 0xbdb9b0, 0xe2e0da)
  m.look(PALE); m.box(66, g(66, 71) - 0.4, 71, 4.6, 5.4, 4.6); m.look(BLACK); m.box(66, g(66, 71) + 2.2, 68.68, 0.9, 1.1, 0.04, 'bs') // one concrete tower among the stacks
  // open concrete basin with rubble in it (picture 36; moved 9 m to the south-east, the mapped lane runs where it was seen)
  { const y = g(95, 95), x0 = 87.5, x1 = 102.5, z0 = 87.5, z1 = 103; for (let k = 0; k < 4; k++) wall(m, x0, x1, z0, z1, k, L => { m.look(PALE); m.box(L / 2, y - 1, -0.15, L, 5, 0.3, 'b'); m.look({ ...PALE, col: 0xa39f95 }); for (let i = 0; i <= 5; i++) m.box(0.2 + i * (L - 0.4) / 5, y - 1, 0.1, 0.35, 5, 0.2, 'bn') }); m.look({ ...CONC, col: 0xb0aca2 }); deck(m, x0 + 0.3, x1 - 0.3, z0 + 0.3, z1 - 0.3, y + 3.1); m.look(PALE); for (let i = 0; i < 9; i++) { m.push().move(91 + rnd(i * 3) * 8, y + 3.1, 91 + rnd(i * 7) * 8).turn(rnd(i) * 180).box(0, 0, 0, 3 + rnd(i * 5) * 2, 0.4, 1.2, 'b'); m.pop() } }
  // red earth between the yard and the hoarding, low retaining wall along the slabs
  m.look({ tex: TEX.soil_red, col: 0x9a6a4c, rough: 0.95 }); floor(m, ctx, TOWER, 100.6, 117, -44, 74, 4); m.look({ ...PALE, col: 0xa8a49a, age: 0.8 }); for (let z = -50; z < 72; z += 6) { const y = Math.min(g(99.8, z), g(99.8, z + 6)); if (z !== 10) m.box(99.8, y - 0.5, z + 3, 0.35, 1.5, 6, 'b') }
  m.look({ tex: TEX.rust, col: 0x6b4a38, rough: 0.9, age: 0.5 }); for (const [x0, z0, w, d] of [[57, -11, 14, 12], [76, -36, 16, 13], [77, -20, 14, 10]]) for (let i = 0; i <= 16; i++) { const x = x0 + i * w / 16; m.bar([x, g(x, z0) + 0.22, z0], [x, g(x, z0 + d) + 0.22, z0 + d], 0.05, 0.05, 3); if (i < 9) { const z = z0 + i * d / 8; m.bar([x0, g(x0, z) + 0.3, z], [x0 + w, g(x0 + w, z) + 0.3, z], 0.05, 0.05, 3) } } // mats of bars
})
/** Hoarding on Inorbit Mall Road: world points on the inner edge of the footpath. The walls and fences west of it belong to plot.ts. */
export const HOARD: readonly [P, P] = [[-190, 193.6], [-266, 128.7]], GATE = 38
const hoarding: Piece = (m, ctx) => {
  // seen from the road: left end is the southern one
  along(m, HOARD[1], HOARD[0], L => {
    const y = (x: number) => ctx.ground.base(HOARD[1][0] + (HOARD[0][0] - HOARD[1][0]) * x / L, HOARD[1][1] + (HOARD[0][1] - HOARD[1][1]) * x / L), n = Math.round(L / 5), W = L / n
    for (let i = 0; i < n; i++) { const a = i * W, b = a + W, g = Math.min(y(a), y(b)), gate = Math.abs((a + b) / 2 - GATE) < 5
      m.look(gate ? { tex: TEX.corrugated, col: 0x3a6f9d, rough: 0.55, metal: 0.3, age: 0.4 } : { tex: TEX.corrugated, col: 0x8a5a39, rough: 0.65, metal: 0.1, age: 0.35 }); pane(m, a, b, g - 0.2, g + 4, 0); m.quad([b, g - 0.2, -0.06], [a, g - 0.2, -0.06], [a, g + 4, -0.06], [b, g + 4, -0.06])
      m.look({ col: 0x8d9092, rough: 0.6, metal: 0.4 }); m.box(a, g - 0.3, -0.18, 0.1, 4.4, 0.12, 'b'); m.look({ col: 0xf0f0ec, rough: 0.5, age: 0.3 })
      if (!gate) { for (const [k, c] of [[0, 0x2f5fae], [1, 0xc7362f], [2, 0xe0b52c]] as const) { m.look({ col: c, rough: 0.5, age: 0.3 }); pane(m, a, b, g + 3.52 + k * 0.15, g + 3.67 + k * 0.15, 0.03) } m.look({ col: 0xf0f0ec, rough: 0.5, age: 0.3 }); for (const o of [0.6, 1.1, 1.6]) m.quad([a + o, g + 0.3, 0.05], [a + o + 0.16, g + 0.3, 0.05], [a + o + 1.36, g + 3.3, 0.05], [a + o + 1.2, g + 3.3, 0.05]) }
      m.look({ col: 0x23452f, rough: 0.8 }); if (!gate) pane(m, a, b, g - 0.2, g + 0.25, 0.04) }
    m.look({ col: 0xf4f4f0, rough: 0.5, glow: 0.35, age: 0.15 }); const t = 'SATTVA IMAGE TOWER', h = 0.95, g = Math.min(y(0), y(L)); words(m, t, L * 0.66 - wordsWidth(t, h, 0.2) / 2, g + 1.55, 0.09, h, { w: 0.2, d: 0.05 })
    m.look({ col: 0x1f4f86, rough: 0.5 }); m.box(GATE + 7.4, g + 1.7, 0.05, 2.7, 0.8, 0.08, ''); m.look({ col: 0xf6f6f2, rough: 0.5, glow: 0.3 }); words(m, 'GATE 01', GATE + 6.3, g + 1.92, 0.1, 0.36, { w: 0.18 })
  })
}
export const TOWER_MASS: readonly Piece[] = [...ARMS.map((_, i) => arm(i)), ...HALLS.map((_, i) => hall(i)), platform, annex, ...CRANES.map((_, i) => crane(i))]
export const TOWER_NEAR: readonly Piece[] = [...TOWER_MASS, roofs, nets, camp]
export const TOWER_CLOSE: readonly Piece[] = [hoarding, yard]
