import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { ABHRA, ABHRA_ROOF, face, len, near, on, type P, pt, top, under } from './frame'
/**
 * My Home Abhra: 18 rows of windows under a parapet, tall shafts between the stair towers, red hipped tile roofs over the corners.
 * Counted: the front (aerial view from the north, street frames of 2020). Measured before for the city's tower kit (pipeline/towers_bake.py): the rhythm of the long north-west side and of the south-east ends.
 * Seen in the aerial views 01 and 02: stair and yellow base on the south-west front and in the court, the two court fronts mirror each other. guess: single windows there, depth of the shafts.
 */
export const CREAM = { tex: TEX.plaster_clean, col: 0xeee9dc, rough: 0.9, age: 0.3 }, PALE = { tex: TEX.plaster_clean, col: 0xf3eee2, rough: 0.88, age: 0.2 }, SAND = { tex: TEX.plaster_clean, col: 0xdfcb97, rough: 0.9, age: 0.3 }, TILE = { tex: TEX.ceramic_tile, col: 0xa4503f, rough: 0.75, age: 0.35 }
const SHADE = { tex: TEX.plaster_stained, col: 0xb3a596, rough: 0.92 }, RAIL = { col: 0x2c2a28, rough: 0.6 }
export const ROWS = 18, SLAB = ABHRA_ROOF - 1.2, FLOOR = 3.28
/** Floor level of row k, 0 at the level of the forecourt. */
export const FL = (k: number) => SLAB - (ROWS - k) * FLOOR
type Kind = 'w' | 'z' | 'l'
interface Side { a: P; b: P; /** x, kind */ cols: [number, Kind][]; /** x of the middle, width */ shafts: [number, number][]; stair?: number; /** seen from a road */ road: boolean; seed: number; warm?: [number, number] }
const WIDE = { w: 2, z: 0.7, l: 2.9 }, SILL = { w: 0.85, z: 1.05, l: 0 }, HEAD = { w: 2.35, z: 1.95, l: 2.75 }
const [E, N, W, S, S2, C1, C2, E2] = ABHRA, LN = len(N, W), LE = len(E2, E), LS = len(S, S2), LW = len(W, S), LC = len(C2, E2)
const from = (L: number, c: [number, Kind][]) => c.map(([x, k]) => [L - x, k] as [number, Kind])
const FRONT: [number, Kind][] = [[2.8, 'w'], [7.8, 'w'], [11.8, 'z'], [15.2, 'w'], [22.3, 'w'], [26.6, 'l'], [30.5, 'w'], [40.9, 'w'], [44.7, 'l'], [48.8, 'w'], [56, 'w'], [59.5, 'z'], [62.8, 'l'], [68.8, 'w']]
const SE: [number, Kind][] = [[2.4, 'w'], [6.9, 'l'], [10.8, 'w'], [14.6, 'w'], [24.2, 'w'], [28.7, 'l'], [32.6, 'w'], [42.3, 'w'], [47.6, 'l'], [51.7, 'w']]
export const SIDES: Side[] = [
  { a: E, b: N, cols: FRONT, shafts: [[19, 2.2], [52.6, 2.2]], stair: 35.9, road: true, seed: 71, warm: [20.4, 51.4] },
  { a: N, b: W, cols: [[2.5, 'w'], [4.9, 'z'], [7.3, 'z'], [10.4, 'w'], [14.3, 'w'], ...[0, 1, 2, 3, 4, 5].flatMap(i => ([[1.5, 'w'], [5.2, 'l'], [9.2, 'w'], [12.2, 'z'], [14.9, 'w']] as [number, Kind][]).map(([x, k]) => [22.4 + 22.4 * i + x, k] as [number, Kind])), ...from(LN, [[2.5, 'w'], [4.9, 'z'], [7.3, 'z'], [10.4, 'w']])], shafts: [0, 1, 2, 3, 4, 5, 6].map(i => [19.7 + 22.4 * i, 5.4]), road: true, seed: 73 },
  { a: W, b: S, cols: FRONT.filter(([x]) => x < LW - 2).map(([x, k]) => [x, k]), shafts: [[19, 2.2], [52.6, 2.2]], stair: 35.9, road: false, seed: 79, warm: [20.4, 51.4] },
  { a: S, b: S2, cols: from(LS, SE), shafts: [[LS - 19.6, 4.4], [LS - 37, 4.4]], road: false, seed: 83 },
  { a: S2, b: C1, cols: [[2.6, 'w'], [6.9, 'l'], [10.8, 'w'], [17.4, 'w'], [21.6, 'l'], [25.4, 'w'], [35, 'w'], [39, 'l'], [43, 'w']], shafts: [[14.1, 2.2]], stair: 30.2, road: false, seed: 89, warm: [15.2, 47] },
  { a: C1, b: C2, cols: SE.map(([x, k]) => [x, k]), shafts: [[19.6, 4.4], [37, 4.4]], road: false, seed: 97 },
  { a: C2, b: E2, cols: from(LC, [[2.6, 'w'], [6.9, 'l'], [10.8, 'w'], [17.4, 'w'], [21.6, 'l'], [25.4, 'w'], [35, 'w'], [39, 'l'], [43, 'w']]), shafts: [[LC - 14.1, 2.2]], stair: LC - 30.2, road: false, seed: 101, warm: [-1, LC - 15.2] },
  { a: E2, b: E, cols: from(LE, SE), shafts: [[LE - 19.6, 4.4], [LE - 37, 4.4]], road: true, seed: 103 },
]
/** Openings of a face from left to right: columns of windows and balconies, shafts, the stair. */
const slots = (s: Side) => [...s.cols.map(([x, k]) => ({ x, w: WIDE[k], k: k as Kind | 'shaft' | 'stair' })), ...s.shafts.map(([x, w]) => ({ x, w, k: 'shaft' as const })), ...s.stair ? [{ x: s.stair, w: 3, k: 'stair' as const }] : []].sort((a, b) => a.x - b.x)
/** Lowest edge of the walls: a little under the ground on every side. */
const BASE = 25.6
export const wall = (s: Side) => (m: Mesher) => {
  const L = len(s.a, s.b), list = slots(s), n = near()
  on(m, s.a, s.b, () => {
    let x = 0; const warm = (q: number) => s.warm && q > s.warm[0] && q < s.warm[1]
    for (const o of [...list, { x: L, w: 0, k: 'end' as const }]) {
      const a = o.x - o.w / 2, mid = (x + a) / 2; if (a > x) { m.look(CREAM); if (warm(mid)) { face(m, x, a, FL(5), ABHRA_ROOF, 0); m.look(SAND); face(m, x, a, BASE, FL(5), 0) } else face(m, x, a, BASE, ABHRA_ROOF, 0) }
      x = o.x + o.w / 2; if (o.k === 'end') break
      if (o.k === 'shaft') shaft(m, o.x, o.w, s); else if (o.k === 'stair') stair(m, o.x, o.w, s); else column(m, o.x, o.w, o.k, s, !!warm(o.x))
    }
    if (!n) { for (let k = 0; k <= ROWS; k++) { const y0 = k ? FL(k - 1) + 2.35 : BASE, y1 = k < ROWS ? FL(k) + 0.85 : ABHRA_ROOF; for (const [p, q] of gaps(s, L)) { m.look(k <= 5 && warm((p + q) / 2) ? SAND : CREAM); face(m, p, q, y0, y1, 0.12) } } return }
    // Cornices and the parapet's cap.
    if (s.road) { m.look(PALE); for (const [k, h] of [[14, 0.35], [10, 0.6], [5, 0.6]] as const) for (const [p, q] of gaps(s, L)) { m.box((p + q) / 2, FL(k) - h, 0.12, q - p, h, 0.3, 'nt') } }
  })
}
/** Parts of the face without shafts and stair. */
const gaps = (s: Side, L: number) => { const c = [...s.shafts.map(([x, w]) => [x - w / 2, x + w / 2]), ...s.stair ? [[s.stair - 1.5, s.stair + 1.5]] : []].sort((a, b) => a[0] - b[0]), out: [number, number][] = []; let x = 0; for (const [a, b] of c) { out.push([x, a]); x = b } out.push([x, L]); return out }
/** One upright row of windows or balconies: a single pane behind, sill walls in front of it, so that every opening has real depth. */
function column(m: Mesher, x: number, w: number, k: Kind, s: Side, warm: boolean) {
  const a = x - w / 2, b = x + w / 2, n = near(), d = k === 'l' ? 1.3 : 0.2, lit = 0.3
  m.glass(0x54616a, 0.3, lit, s.seed + Math.round(x), { rooms: ROOMS.flat, spandrel: 0, joints: n ? 2 : 1 }); face(m, a, b, FL(0), SLAB, n ? -d : 0.02, 0, 0, k === 'z' ? 1 : 3, ROWS)
  if (!n) return
  const skin = warm ? SAND : CREAM
  m.look(k === 'l' ? SHADE : PALE); m.quad([a, BASE, 0], [a, BASE, -d], [a, SLAB, -d], [a, SLAB, 0]); m.quad([b, BASE, -d], [b, BASE, 0], [b, SLAB, 0], [b, SLAB, -d])
  m.look(skin); face(m, a, b, BASE, FL(0) + SILL[k], 0); m.look(CREAM); face(m, a, b, FL(ROWS - 1) + HEAD[k], ABHRA_ROOF, 0)
  // Raised pale strips on both sides of a row of windows, as wide as a hand: they run through all storeys.
  if (s.road && k === 'w') { m.look(PALE); for (const q of [a - 0.12, b + 0.12]) m.box(q, FL(0) + 0.4, 0.04, 0.24, SLAB - FL(0) - 0.8, 0.12, 'ntb') }
  if (k === 'l') { // balconies: slab and low curved front, dark rail on it
    for (let j = 0; j < ROWS; j++) { const y = FL(j); m.look(PALE); if (j) { m.quad([a, y - 0.4, 0], [b, y - 0.4, 0], [b, y + 0.45, 0.22], [a, y + 0.45, 0.22]); under(m, a, b, -d, 0, y - 0.4); top(m, a, b, -d, 0.1, y) } m.look({ ...RAIL, tex: PATTERN.bars, pitch: 0.12, fill: 0.2 }, BUCKET.CUT); face(m, a, b, y + 0.45, y + 1.05, 0.2) }
    return
  }
  for (let j = 0; j < ROWS - 1; j++) { m.look(PALE); face(m, a, b, FL(j) + HEAD[k], FL(j + 1) + SILL[k], 0.03); if (s.road) under(m, a, b, -d, 0.03, FL(j) + HEAD[k]) }
}
/** Shaft between two stair towers: open to the front, a beam across at row 10 and at row 5, cream piers. */
function shaft(m: Mesher, x: number, w: number, s: Side) {
  const a = x - w / 2, b = x + w / 2, d = near() ? w > 3 ? 7 : 3.4 : 0
  m.look({ ...SHADE, col: near() ? 0xb3a596 : 0x7d736a }); face(m, a, b, BASE, near() ? SLAB : ABHRA_ROOF, -d)
  if (near()) { under(m, a, b, -d, 0, SLAB - 0.02) /* the roof goes over it */; m.quad([a, BASE, 0], [a, BASE, -d], [a, SLAB, -d], [a, SLAB, 0]); m.quad([b, BASE, -d], [b, BASE, 0], [b, SLAB, 0], [b, SLAB, -d]); m.look(PALE); m.box(x, SLAB, -d - 0.15, w + 0.6, ABHRA_ROOF - SLAB, 0.3, 'bew'); for (const q of [a - 0.15, b + 0.15]) m.box(q, SLAB, -d / 2, 0.3, ABHRA_ROOF - SLAB, d, 'bns'); if (w > 3) { m.glass(0x3f484c, 0.25, 0.25, s.seed + 7, { rooms: ROOMS.flat, spandrel: 0.5, joints: 0 }); face(m, x - 0.5, x + 0.5, FL(0), SLAB, -d + 0.03, 0, 0, 1, ROWS) } }
  m.look(PALE); for (const [k, h] of [[10, 1.2], [5, 0.9]] as const) { if (near()) m.box(x, FL(k) - h, 0.02, w, h, 0.6, 'nt'); else face(m, a, b, FL(k) - h, FL(k), 0.13) }
  if (near() && s.road) for (const [p, k] of [[a - 0.35, 10], [b + 0.35, 10]] as const) m.box(p, BASE, 0.1, 0.55, FL(k) - BASE, 0.3, 'ntb')
}
/** The stair in the middle of a front: white grid with glass from row 5 to 14, an arch with an emblem over it, open above. */
function stair(m: Mesher, x: number, w: number, s: Side) {
  const a = x - w / 2, b = x + w / 2, y0 = FL(5), y1 = FL(14), arch = FL(15)
  m.look(s.warm ? SAND : CREAM); face(m, a, b, BASE, y0, 0)
  if (s.warm && !s.road && near()) { m.glass(0x39434b, 0.35, 0.9, s.seed + 3, { rooms: ROOMS.empty, spandrel: 0.12, joints: 2 }); face(m, a + 0.4, b - 0.4, FL(1) + 0.4, y0 - 0.8, 0.03, 0, 0, 2, 7); m.look({ col: 0x3a3532, rough: 0.9 }); face(m, a + 0.4, b - 0.4, BASE, FL(0) + 2.7, 0.03) /* guess: the door */ }
  m.look(PALE); face(m, a, b, y1, arch + 0.6, 0.02)
  m.glass(0x39434b, 0.35, 0.9, s.seed, { rooms: ROOMS.empty, spandrel: 0.12, joints: 2 }); face(m, a + 0.15, b - 0.15, y0, y1, 0.03, 0, 0, 3, 18)
  if (!near()) { m.look(SHADE); face(m, a, b, arch + 0.6, ABHRA_ROOF, 0); return }
  m.look(SHADE); face(m, a, b, arch, ABHRA_ROOF, -6); m.quad([a, arch, 0], [a, arch, -6], [a, ABHRA_ROOF, -6], [a, ABHRA_ROOF, 0]); m.quad([b, arch, -6], [b, arch, 0], [b, ABHRA_ROOF, 0], [b, ABHRA_ROOF, -6]); m.look(PALE); top(m, a, b, -6, 0, arch + 0.6)
  m.look(PALE); for (const q of [a, b]) m.box(q, y0, 0.08, 0.35, arch + 0.6 - y0, 0.3, 'ntb'); m.box(x, arch + 0.5, 0.08, w + 0.35, 0.35, 0.34, 'n')
  // Arched window with its emblem: a ring and a figure in dark metal, in plain strokes.
  m.look({ col: 0xd9cfb6, rough: 0.8 }); const c = y1 + 1.6, pts: [number, number][] = []; for (let i = 0; i <= 8; i++) pts.push([x + 1.05 * Math.cos(Math.PI * i / 8), c + 1.05 * Math.sin(Math.PI * i / 8)])
  for (let i = 0; i < 8; i++) m.quad([x, y1 + 0.2, 0.06], [pts[i][0], pts[i][1], 0.06], [pts[i + 1][0], pts[i + 1][1], 0.06], [x, y1 + 0.2, 0.06]); m.quad([x - 1.05, y1 + 0.2, 0.06], [x + 1.05, y1 + 0.2, 0.06], [x + 1.05, c, 0.06], [x - 1.05, c, 0.06])
  m.look({ col: 0x5a4a3c, rough: 0.6, metal: 0.3 }); for (const [p, q, r, t] of [[-0.5, 1.5, 0.35, 2.2], [0.5, 1.5, -0.35, 2.2], [-0.45, 0.5, 0.45, 0.6], [0, 0.4, 0, 1.6]]) m.bar([x + p, y1 + q, 0.1], [x + r, y1 + t, 0.1], 0.05, 0.05, 4)
}
/** Base of the front: a yellow-cream block that stands out over five storeys, a cornice on it, an arch in the middle and the white board over it. */
export function base(m: Mesher) {
  const s = SIDES[0], [p, q] = s.warm!, y = FL(5), x = s.stair!
  on(m, s.a, s.b, () => {
    m.look(PALE); m.box((p + q) / 2, y - 0.1, 0.3, q - p + 0.8, 0.7, 0.8, 'n'); for (const c of [p, 24.5, 28.7, 32.6, 39.2, 42.8, 46.7, q]) m.box(c, BASE, 0.2, 0.5, y - BASE, 0.4, 'ntb')
    m.look({ col: 0xf4f4f1, rough: 0.6, glow: 0.35 }); m.box(x, FL(3) + 1, 0.5, 5.4, 2.7, 0.18, 'n')
    m.look({ col: 0x3a3532, rough: 0.9 }); face(m, x - 1.4, x + 1.4, BASE, FL(0) + 3.4, 0.05); m.look(PALE); for (const c of [-1.6, 1.6]) m.box(x + c, BASE, 0.3, 0.45, FL(0) + 3.4 - BASE, 0.6, 'ntb'); for (let i = 0; i < 8; i++) { const t = (v: number) => [x + 1.6 * Math.cos(Math.PI * v / 8), FL(0) + 3.4 + 1.6 * Math.sin(Math.PI * v / 8), 0.35] as const; m.bar(t(i), t(i + 1), 0.24, 0.24, 4) }
  })
}
/** Places of the red roofs: side of SIDES, metres along it, width. Read off the aerial views 01, 02 and 06, good to about 3 m, moved up to 2 m so that none hangs over a shaft; estimated: the link's court side. */
const HATS: [number, number[], number][] = [[0, [15, 31, 41.5, 56.6], 5.6], [1, [25.5, 48, 58.7, 81, 92.8, 115.1, 125.8, 148.3], 6], [2, [15, 30.5, 40.3, 56.6], 5.6], [3, [11.5, 30.4], 5.6], [4, [18.2, 34.7], 5.6], [5, [4.5, 29.6, 55], 5.6], [6, [LC - 34.7, LC - 18.2], 5.6], [7, [23, 43], 5.6]]
export function roof(m: Mesher) {
  const ring = SIDES.flatMap(s => s.stair && near() ? [s.a, pt(s.a, s.b, s.stair - 1.5, 0), pt(s.a, s.b, s.stair - 1.5, -6), pt(s.a, s.b, s.stair + 1.5, -6), pt(s.a, s.b, s.stair + 1.5, 0)] : [s.a])
  m.look({ tex: TEX.concrete, col: 0xc2beb4, rough: 0.92, age: 0.6 }); m.cap(ring, SLAB)
  if (near()) for (const s of SIDES) { const L = len(s.a, s.b); on(m, s.a, s.b, () => { m.look(PALE); for (const [p, q] of gaps(s, L)) { top(m, p, q, -0.3, 0.1, ABHRA_ROOF); m.look(CREAM); m.quad([q, SLAB, -0.3], [p, SLAB, -0.3], [p, ABHRA_ROOF, -0.3], [q, ABHRA_ROOF, -0.3]); m.look(PALE) } }) }
}
export function hats(m: Mesher) {
  for (const [i, xs, w] of HATS) { const s = SIDES[i]; on(m, s.a, s.b, () => { for (const x of xs) {
    const h = SLAB + 2.7, d = 4.6, z = -0.3 - d / 2, a = w / 2 + 0.45, b = d / 2 + 0.45, r = a - 1.75, t = b - 1.75, H = h + 1.35 /* a skirt of tiles round a sunk flat top */
    m.look(near() ? PALE : { ...CREAM, col: 0xcabfaa }); m.box(x, SLAB, z, w, 2.7, d, near() ? 'tb' : 'tbnew')
    if (near()) { m.look({ col: 0x4a4038, rough: 0.9 }); face(m, x - w / 2 + 0.6, x + w / 2 - 0.6, SLAB + 1.25, h - 0.3, z + d / 2 + 0.03) }
    if (near()) { m.look(PALE); under(m, x - a, x + a, z - b, z + b, h) }
    m.look(TILE); m.quad([x - a, h, z + b], [x + a, h, z + b], [x + r, H, z + t], [x - r, H, z + t]); m.quad([x + a, h, z - b], [x - a, h, z - b], [x - r, H, z - t], [x + r, H, z - t]); m.quad([x + a, h, z + b], [x + a, h, z - b], [x + r, H, z - t], [x + r, H, z + t]); m.quad([x - a, h, z - b], [x - a, h, z + b], [x - r, H, z + t], [x - r, H, z - t]); m.look({ col: 0x77736c, rough: 0.95 }); top(m, x - r, x + r, z - t, z + t, H - (near() ? 0.25 : 0)); if (near()) { m.look(TILE); m.quad([x + r, H - 0.25, z + t], [x - r, H - 0.25, z + t], [x - r, H, z + t], [x + r, H, z + t]); m.quad([x - r, H - 0.25, z - t], [x + r, H - 0.25, z - t], [x + r, H, z - t], [x - r, H, z - t]); m.quad([x + r, H - 0.25, z - t], [x + r, H - 0.25, z + t], [x + r, H, z + t], [x + r, H, z - t]); m.quad([x - r, H - 0.25, z + t], [x - r, H - 0.25, z - t], [x - r, H, z - t], [x - r, H, z + t]) }
  } }) }
}
/** On the roofs (aerial views 01, 02): in the middle of both end blocks two grey lift cores with a light well and a pale blue ridge between them, solar panels on the south-west block only, low rooms on the link. Places good to about 4 m. The well is a dark field with a parapet, not a real hole. */
export function things(m: Mesher) {
  const core = (x: number, z: number, w: number, h: number, d: number) => { m.look({ ...PALE, col: 0xe4e0d6 }); m.box(x, SLAB, z, w, h, d, 'tb'); m.look({ tex: TEX.concrete, col: 0x9b9a96, rough: 0.9 }); top(m, x - w / 2, x + w / 2, z - d / 2, z + d / 2, SLAB + h) }
  on(m, SIDES[1].a, SIDES[1].b, () => { for (const x of [60, 85.7, 111]) core(x, -12.5, 5, 2.4, 6) })
  for (const s of [SIDES[0], SIDES[2]]) { const L = len(s.a, s.b), x = L / 2; on(m, s.a, s.b, () => {
    for (const q of [0.3, 0.7]) core(q * L, -27, 10, 3.4, 9)
    m.look({ col: 0x23221f, rough: 0.95 }); top(m, x - 4.4, x + 4.4, -31.2, -22.8, SLAB + 0.06); m.look(PALE); for (const e of [-1, 1]) { m.box(x, SLAB, -27 + e * 4.2, 9.1, 1.1, 0.3); m.box(x + e * 4.4, SLAB, -27, 0.3, 1.1, 8.1) }
    m.look({ col: 0xb4cdd4, rough: 0.5 }); m.box(x, SLAB + 2.2, -27, 0.4 * L - 9.8, 0.5, 1, 'ew')
  }) }
  on(m, SIDES[2].a, SIDES[2].b, () => { m.look({ col: 0x34414f, rough: 0.3, metal: 0.3 }); for (const [x, z] of [[9, -9], [24, -14], [45, -14], [58, -9], [16, -43], [38, -42]]) for (let j = 0; j < 3; j++) { const c = z + 3 - j * 2.1; m.quad([x - 4, SLAB + 0.4, c], [x + 4, SLAB + 0.4, c], [x + 4, SLAB + 1.1, c - 1.6], [x - 4, SLAB + 1.1, c - 1.6]); m.quad([x + 4, SLAB, c - 1.62], [x - 4, SLAB, c - 1.62], [x - 4, SLAB + 1.1, c - 1.62], [x + 4, SLAB + 1.1, c - 1.62]) } })
}

/** Close to the road: sills under the windows, arched heads over the balconies. */
export const trims = (i: number, k0: number, k1: number) => (m: Mesher) => {
  const s = SIDES[i]; on(m, s.a, s.b, () => { m.look(PALE); for (const [x, k] of s.cols) { const a = x - WIDE[k] / 2, b = x + WIDE[k] / 2; for (let j = k0; j < k1; j++) {
    const y = FL(j); if (k !== 'l') { m.box(x, y + SILL[k] - 0.1, 0.1, b - a + 0.5, 0.12, 0.24, 'nt'); continue }
    const t = y + HEAD.l + 0.15, r = (b - a) / 2, P = (q: number) => t - 0.62 * (1 - Math.sqrt(Math.max(0, 1 - q * q))); for (const [p, q] of [[-1, -0.8], [-0.8, -0.45], [-0.45, 0.45], [0.45, 0.8], [0.8, 1]]) m.quad([x + r * p, P(p), -0.05], [x + r * q, P(q), -0.05], [x + r * q, t + 0.12, -0.05], [x + r * p, t + 0.12, -0.05])
  } } })
}
