import type { P } from './frame'
/**
 * Plans of the towers in their own metres: u to the east, w to the south, ring counter-clockwise seen from above. From the OpenStreetMap outlines, squared. Corrected: in plan B the
 * middle block stands 1.6 m further north, so that both recesses are 10.3 m wide (picture 32: 148 and 147 pixels; the map has 8.7 and 11.9 m), and the
 * canyon in the long front of plan A is 10.2 m wide, not 7.8, and the two slots beside it are alike (frontal photo: 3.2 storey heights; panorama of 2026: 10.7 +- 0.7 m).
 */
export type Kind = 'W' /* wide window, arched */ | 'F' /* wide window, never arched */ | 'V' /* two panes, arched */ | 'w' /* bowed panel with a small window, arched */ | 'c' /* small bowed balconies, arched */ | 'P' /* blank panel */ | 'B' /* balcony */ | 'b' /* balcony, arched */ | 'R' /* brown bars */ | 'S' /* small windows in a plain wall */
export type Strip = readonly [Kind, number, number]
export interface Face { /** corner of the ring where the face begins */ i: number; /** side for Tower.fine */ side: 'N' | 'E' | 'S' | 'W'; /** outer or inner block (glazed storey under the crown, ledges two storeys higher), or a plain wall */ z: 'o' | 'i' | 'p'; s: readonly Strip[]; /** left out of far() */ minor?: boolean; /** left out of far() only: looks into the court between two blocks */ inward?: boolean; /** 0 none, 1 left, 2 right, 3 both: where ledges run round a corner */ ends?: number }
export interface Slot { /** corner of the ring where the opening begins */ i: number; back: number }
export interface Plan { ring: readonly P[]; faces: readonly Face[]; /** openings between blocks with beams and arches */ slots: readonly Slot[]; /** the canyon with its portal, or tall arches as in plan B */ canyon?: number; tall?: readonly number[]; rooms: readonly (readonly [u: number, w: number, a: number, b: number, h: number])[]; panels: readonly (readonly [u: number, w: number, a: number, b: number])[]; /** grey decks of the open pits on the inner blocks */ pits: readonly (readonly [u: number, w: number, a: number, b: number])[] }
/** Columns of an outer block's front, as shares of its width: read off the owner's picture 32 with its camera solved (18.5 m front: 1.5 to 5.2, 6.5 to 11.3, 12.5 to 17.2 m, +- 0.2). */
const outer = (L: number): Strip[] => [['w', 0.079 * L, 0.281 * L], ['B', 0.348 * L, 0.61 * L], ['W', 0.676 * L, 0.93 * L]]
const OUT = outer(17.1), IN: readonly Strip[] = [['c', 1.1, 2.9], ['B', 3.85, 7.5], ['W', 8.45, 11.65]], YARD: readonly Strip[] = [['W', 1.6, 5.2], ['B', 6.8, 11.4], ['W', 13, 16.6]]
const BASE: Record<'A' | 'B' | 'C', Plan> = {
  A: {
    ring: [[25.2, 40.6], [25.2, 23.4], [9.8, 23.4], [9.8, 18], [24.7, 18], [24.7, 5.4], [9.8, 5.4], [9.8, -4.8], [24.7, -4.8], [24.7, -17.4], [9.8, -17.4], [9.8, -23.6], [25.6, -23.6], [25.6, -40.6], [9.2, -40.6], [9.2, -36.9], [-9.4, -36.9], [-9.4, -23.8], [6.2, -23.8], [6.2, -20.2],
      [-25.3, -20.2], [-25.3, -1.8], [-7.4, -1.8], [-7.4, -11.4], [-3.1, -11.4], [-3.1, -1.8], [6.2, -1.8], [6.2, 5], [-5.7, 5], [-5.7, 3.1], [-25.8, 3.1], [-25.8, 20.6], [-8, 20.6], [-8, 8.5], [-3, 8.5], [-3, 20.6], [6.2, 20.6], [6.2, 23.1], [-12, 23.1], [-12, 37.1], [7.1, 37.1], [7.1, 40.6]],
    faces: [
      { i: 0, side: 'E', z: 'o', s: OUT, ends: 3 }, { i: 4, side: 'E', z: 'i', s: IN, ends: 3 }, { i: 8, side: 'E', z: 'i', s: IN, ends: 3 }, { i: 12, side: 'E', z: 'o', s: OUT, ends: 3 },
      { i: 6, side: 'E', z: 'p', s: [['S', 0.9, 1.5], ['S', 3.2, 4.5], ['S', 5.7, 7], ['S', 8.7, 9.3]], minor: true }, { i: 2, side: 'E', z: 'p', s: [['S', 1.2, 2.3], ['S', 3.1, 4.2]], minor: true }, { i: 10, side: 'E', z: 'p', s: [['S', 1.4, 2.5], ['S', 3.7, 4.8]], minor: true },
      { i: 13, side: 'N', z: 'o', s: [['b', 1.15, 5.55], ['F', 6.5, 9.3], ['R', 9.8, 10.9], ['W', 12, 15.2]], ends: 3 }, { i: 15, side: 'N', z: 'o', s: [['W', 2.2, 5.2], ['F', 6.4, 10.3], ['R', 10.8, 11.9], ['P', 12.9, 16.7]], ends: 2 },
      { i: 19, side: 'N', z: 'o', s: [['F', 17.4, 20.6], ['B', 22.4, 26.8], ['R', 27.3, 29.9]], ends: 2, inward: true },
      { i: 41, side: 'S', z: 'o', s: [['V', 1, 4], ['B', 5.4, 9.6], ['R', 9.8, 11], ['P', 12.2, 16.4]], ends: 3 }, { i: 39, side: 'S', z: 'o', s: [['P', 1, 5.2], ['R', 6.2, 7.5], ['F', 8.1, 11.6], ['R', 12, 13.4], ['W', 14.6, 17.9]], ends: 1 },
      { i: 31, side: 'S', z: 'o', s: [['b', 1.2, 6], ['R', 6.7, 7.9], ['F', 8.4, 12.8]], ends: 1, inward: true },
      { i: 20, side: 'W', z: 'o', s: YARD, ends: 3 }, { i: 30, side: 'W', z: 'o', s: YARD, ends: 3 }, { i: 16, side: 'W', z: 'o', s: [['F', 2, 5.2], ['B', 6.6, 10.8]], ends: 1, minor: true }, { i: 38, side: 'W', z: 'o', s: [['B', 2.6, 6.8], ['F', 8.6, 11.8]], ends: 2, minor: true },
    ],
    slots: [{ i: 1, back: 15 }, { i: 9, back: 15 }], canyon: 5,
    rooms: [[3.4, -11.1, 12.4, 12, 6.6], [3.4, 11.7, 12.4, 12, 6.6]], pits: [[17.1, -11.1, 14.4, 11.8], [17.1, 11.7, 14.4, 11.8]], panels: [[17.5, 32, 9, 10], [17.5, -32, 9, 10], [-16.5, 12, 9, 10], [-16.5, -11, 9, 10], [0, -30.5, 9, 8], [-2, 30, 9, 9]],
  },
  B: {
    ring: [[21, 34.4], [21, 15.9], [5.5, 15.9], [5.5, 5.6], [20.4, 5.6], [20.4, -7.1], [5.5, -7.1], [5.5, -17.4], [21.2, -17.4], [21.2, -34.4], [-19.4, -34.4], [-19.4, -17.2], [0.4, -17.2], [0.4, -10.4], [-7.2, -10.4], [-7.2, 11.8], [0.4, 11.8], [0.4, 15.9], [-21.2, 15.9], [-21.2, 34.4], [-2.4, 34.4], [-2.4, 24.8], [3.6, 24.8], [3.6, 34.4]],
    faces: [
      { i: 0, side: 'E', z: 'o', s: outer(18.5), ends: 3 }, { i: 4, side: 'E', z: 'i', s: IN, ends: 3 }, { i: 8, side: 'E', z: 'o', s: OUT, ends: 3 }, { i: 2, side: 'E', z: 'p', s: [['S', 1, 2.7], ['S', 5.6, 7.3]], minor: true }, { i: 6, side: 'E', z: 'p', s: [['S', 1.4, 3.1], ['S', 5.9, 7.6]], minor: true },
      // guess: the north and south ends; seen are only the brown bars, the balcony next to the west corner and one arched window
      { i: 9, side: 'N', z: 'o', s: [['b', 1.4, 5.4], ['R', 6, 7.2], ['F', 7.8, 11], ['W', 12.6, 15.8], ['R', 19.6, 21], ['W', 24.8, 28], ['F', 29.6, 32.8], ['B', 33.4, 37.4], ['R', 37.8, 39]], ends: 3 },
      { i: 19, side: 'S', z: 'o', s: [['W', 1.6, 4.8], ['B', 6.2, 10.2], ['R', 10.6, 11.8], ['F', 12.8, 16.4]], ends: 3 }, { i: 23, side: 'S', z: 'o', s: [['F', 1.2, 4.8], ['R', 5.6, 6.8], ['B', 7.2, 11.2], ['W', 12.6, 15.8]], ends: 3 },
      // seen on the owner's picture 20: two russet strips with windows on the side of the north block that looks into the recess
      { i: 11, side: 'S', z: 'o', s: [['R', 6.6, 7.9], ['F', 8.6, 11.8], ['R', 12.4, 13.6], ['F', 14.6, 17.8]], ends: 1, inward: true },
      { i: 10, side: 'W', z: 'o', s: [['P', 1.2, 4.6], ['B', 5.8, 10.6], ['W', 12, 15.4]], ends: 3 }, { i: 14, side: 'W', z: 'o', s: [['V', 2.8, 7], ['F', 8, 14.2], ['V', 15.2, 19.4]], ends: 3 }, { i: 18, side: 'W', z: 'o', s: [['P', 1.4, 5.2], ['B', 6.4, 11], ['W', 12.6, 16.4]], ends: 3 },
    ],
    slots: [], tall: [1, 5], rooms: [[-0.9, 0.7, 11.9, 21.4, 8], [6.8, -0.75, 3.2, 12.3, 7.2]], pits: [[12.7, -0.75, 14.6, 11.8]], panels: [[12.4, 29.7, 11.5, 4.4], [12.6, 21.2, 12, 4.4], [-0.4, 21.2, 12, 4.4], [-13.4, 21.2, 12, 4.4], [-12, 29.7, 12, 4.4], [13, -21.6, 11.5, 4.4], [13, -30, 11.5, 4.4], [0, -21.6, 11.5, 4.4], [0, -30, 11.5, 4.4], [-12.6, -25.8, 9, 4.4]],
  },
  C: {
    ring: [[17.2, 9.6], [17.2, -9.3], [5, -9.3], [5, -10.8], [-4.5, -10.8], [-4.5, -9.3], [-17.2, -9.3], [-17.2, 10.8], [5.8, 10.8], [5.8, 9.6]],
    faces: [
      { i: 0, side: 'E', z: 'o', s: [['S', 8.1, 9.4], ['B', 13.8, 17.4]], ends: 3 },
      // guess: the other three sides, in the strips of the sister towers
      { i: 7, side: 'S', z: 'o', s: [['W', 1.4, 4.6], ['B', 6, 10], ['R', 10.5, 11.7], ['F', 12.6, 16], ['W', 18, 21.2]], ends: 1 }, { i: 9, side: 'S', z: 'o', s: [['B', 1.6, 5.8], ['W', 7, 10.2]], ends: 2 },
      { i: 1, side: 'N', z: 'o', s: [['W', 1.4, 4.6], ['B', 6, 10]], ends: 1 }, { i: 3, side: 'N', z: 'o', s: [['F', 1.2, 4.2], ['F', 5.3, 8.3]], ends: 3 }, { i: 5, side: 'N', z: 'o', s: [['B', 2.4, 6.4], ['W', 8, 11.2]], ends: 2 },
      { i: 6, side: 'W', z: 'o', s: [['P', 1.4, 5], ['B', 7.6, 12], ['W', 14.6, 18.2]], ends: 3 },
    ],
    slots: [], rooms: [[0, 0, 10, 9, 5.4]], pits: [], panels: [[-11, 0, 8, 10], [11, 0, 8, 10]],
  },
}
const flat = (s: readonly Strip[], k: number, d = 0): Strip[] => s.map(([t, a, b]) => [t, a * k + d, b * k + d] as const)
/**
 * Plan D, the two western towers 337 and 338: plan A seen in a mirror (w to -w). The map says so: their outlines overlap a turned plan A by 0.81 and its mirror image by 0.94 and 0.96. The strips of
 * the end faces are not mirrored: the photo of the clubhouse shows on 337's north end the same row as on the south end of plan A.
 */
function mirrored(p: Plan): Plan {
  const n = p.ring.length, ring = p.ring.map(([u, w]): P => [u, -w]).reverse(), long = (i: number) => { const a = p.ring[i], b = p.ring[(i + 1) % n]; return Math.hypot(b[0] - a[0], b[1] - a[1]) }, of = (i: number) => p.faces.find(f => f.i === i)!.s
  const END: Record<number, Strip[]> = { 13: flat(of(41), long(13) / long(41)), 15: flat(of(39), long(15) / long(39)), 41: flat(of(13), long(41) / long(13)), 39: flat(of(15), long(39) / long(15)), 19: flat(of(31), 1), 31: flat(of(19), 1, long(31) - long(19)) }
  const faces = p.faces.map((f): Face => { const L = long(f.i), e = f.ends ?? 0; return { ...f, i: (2 * n - 2 - f.i) % n, side: f.side === 'N' ? 'S' : f.side === 'S' ? 'N' : f.side, ends: (e & 1) << 1 | e >> 1, s: END[f.i] ?? f.s.map(([k, a, b]) => [k, L - b, L - a] as const).reverse() } })
  return { ...p, ring, faces, slots: p.slots.map(s => ({ ...s, i: n - 4 - s.i })), canyon: p.canyon === undefined ? undefined : n - 4 - p.canyon, rooms: p.rooms.map(([u, w, a, b, h]) => [u, -w, a, b, h] as const), panels: p.panels.map(([u, w, a, b]) => [u, -w, a, b] as const), pits: p.pits.map(([u, w, a, b]) => [u, -w, a, b] as const) }
}
export const PLANS: Record<'A' | 'B' | 'C' | 'D', Plan> = { ...BASE, D: mirrored(BASE.A) }
