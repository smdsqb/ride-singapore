import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { TOP } from './facade'
import { front, L, on, RING, W, X, Y } from './frame'
/**
 * Roof of Block A in the frame of the road front: u = metres from the south corner to the north-west, w = metres behind the front, heights over the roof floor. Places and sizes read from the owner's aerial pictures 01, 07 and 26
 * with solved cameras (facts only, docs/research/apple-views.md; 01 looks down steeply and gives the plan, +-1.5 m; heights +-1 m). guess: what lies under the map's labels (u 97 to 120, w 8 to 30), posts, small pipes, doors.
 */
const F = Y(TOP - 1.4), PV = { col: 0x1d2632, rough: 0.28, metal: 0.1, age: 0.15 }, JOINT = { col: 0x8f98a0, rough: 0.5, age: 0.1 }, STEEL = { col: 0x8d9295, rough: 0.6, metal: 0.3, age: 0.3 }, WALL = { tex: TEX.plaster_stained, col: 0xd0cabd, rough: 0.85, age: 0.5 }, PALE = { col: 0xd3d4d1, rough: 0.6, age: 0.35 }, DARK = { col: 0x22262a, rough: 0.75 }
const box = (m: Mesher, u0: number, u1: number, w0: number, w1: number, h0: number, h1: number, skip = 'b') => m.box(X((u0 + u1) / 2), F + h0, -(w0 + w1) / 2, u1 - u0, h1 - h0, w1 - w0, skip)
const flat = (m: Mesher, u0: number, u1: number, w0: number, w1: number, h: number) => m.quad([X(u1), F + h, -w0], [X(u0), F + h, -w0], [X(u0), F + h, -w1], [X(u1), F + h, -w1])
/** Field of panels between two heights, front edge h0, rear edge h1, with joints; `under`: seen from below as well. */
function solar(m: Mesher, u0: number, u1: number, w0: number, w1: number, h0: number, h1: number, step = 2.2, rows = 2, under = false) {
  const a = X(u1), b = X(u0), P = (s: number, t: number, e: number) => [a + (b - a) * s, F + h0 + (h1 - h0) * t + e, -w0 - (w1 - w0) * t] as const
  m.look(PV).quad(P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)); if (under) m.look(STEEL).quad(P(1, 0, -0.1), P(0, 0, -0.1), P(0, 1, -0.1), P(1, 1, -0.1)); m.look(JOINT)
  const n = Math.round((u1 - u0) / step), x = 0.045 / (u1 - u0), y = 0.045 / (w1 - w0); for (let i = 0; i <= n; i++) { const s = Math.min(1 - x, Math.max(x, i / n)); m.quad(P(s - x, 0, 0.02), P(s + x, 0, 0.02), P(s + x, 1, 0.02), P(s - x, 1, 0.02)) } for (let j = 0; j <= rows; j++) { const s = Math.min(1 - y, Math.max(y, j / rows)); m.quad(P(0, s - y, 0.02), P(1, s - y, 0.02), P(1, s + y, 0.02), P(0, s + y, 0.02)) }
}
/** Steel under a high canopy: posts along both long edges, edge beams, a truss line between the posts. */
function frame(m: Mesher, u0: number, u1: number, w0: number, w1: number, h: number, n: number) {
  m.look(STEEL); for (const w of [w0 + 0.3, w1 - 0.3]) { m.bar([X(u0), F + h - 0.35, -w], [X(u1), F + h - 0.35, -w], 0.16, 0.16, 4); m.bar([X(u0), F + h - 1.3, -w], [X(u1), F + h - 1.3, -w], 0.08, 0.08, 4) }
  for (let i = 0; i <= n; i++) { const u = u0 + 0.3 + (u1 - u0 - 0.6) * i / n; for (const w of [w0 + 0.3, w1 - 0.3]) m.bar([X(u), F, -w], [X(u), F + h - 0.3, -w], 0.15, 0.13, 6); m.bar([X(u), F + h - 0.3, -w0 - 0.3], [X(u), F + h - 0.3, -w1 + 0.3], 0.12, 0.12, 4); if (i < n) { const v = u + (u1 - u0 - 0.6) / n; m.bar([X(u), F + h - 1.3, -w0 - 0.3], [X((u + v) / 2), F + h - 0.35, -w0 - 0.3], 0.06, 0.06, 4).bar([X((u + v) / 2), F + h - 0.35, -w0 - 0.3], [X(v), F + h - 1.3, -w0 - 0.3], 0.06, 0.06, 4) } }
}
/** Square cooling tower, 6 m wide, with one great fan in a ring. */
function tower(m: Mesher, u: number, w: number, s = 6, h = 3.7) {
  m.look({ col: 0x8f9496, rough: 0.65, metal: 0.2, age: 0.35 }); box(m, u - s / 2, u + s / 2, w - s / 2, w + s / 2, 0.45, h, ''); m.look({ tex: PATTERN.slats, pitch: 0.32, fill: 0.55, col: 0x565b5e, rough: 0.6 }, BUCKET.CUT); const a = s / 2 - 0.25, o = s / 2 + 0.03, y0 = F + 0.7, y1 = F + h * 0.62, x = X(u), z = -w
  m.quad([x - a, y0, z + o], [x + a, y0, z + o], [x + a, y1, z + o], [x - a, y1, z + o]).quad([x + o, y0, z + a], [x + o, y0, z - a], [x + o, y1, z - a], [x + o, y1, z + a]).quad([x - o, y0, z - a], [x - o, y0, z + a], [x - o, y1, z + a], [x - o, y1, z - a]).quad([x + a, y0, z - o], [x - a, y0, z - o], [x - a, y1, z - o], [x + a, y1, z - o])
  m.look({ col: 0xa5aaab, rough: 0.6, age: 0.3 }).lathe(x, F + h, z, [[s * 0.4, 0], [s * 0.36, 0.95], [s * 0.34, 0.95], [s * 0.33, 0.3]], 16); m.look(DARK).lathe(x, F + h + 0.25, z, [[s * 0.33, 0], [0.01, 0.02]], 14); m.look(PALE); for (let i = 0; i < 3; i++) { const t = i * Math.PI / 3 + u, c = Math.cos(t) * s * 0.32, d = Math.sin(t) * s * 0.32; m.bar([x - c, F + h + 0.55, z - d], [x + c, F + h + 0.55, z + d], 0.1, 0.1, 4) }
}
const pipe = (m: Mesher, col: number, r: number, h: number, pts: readonly (readonly [number, number])[]) => { m.look({ col, rough: 0.5, metal: 0.2, age: 0.25 }); for (let i = 0; i + 1 < pts.length; i++) m.bar([X(pts[i][0]), F + h, -pts[i][1]], [X(pts[i + 1][0]), F + h, -pts[i + 1][1]], r, r, 6) }
/** Plain room: walls, slab with a lip, a door and louvres to the road side. */
function room(m: Mesher, u0: number, u1: number, w0: number, w1: number, h: number, look: object = WALL) {
  m.look(look); box(m, u0, u1, w0, w1, 0, h); m.look({ tex: TEX.concrete, col: 0xb7b4ac, rough: 0.9, age: 0.6 }); box(m, u0 - 0.15, u1 + 0.15, w0 - 0.15, w1 + 0.15, h, h + 0.18, ''); if (h < 2.2) return; m.look(DARK); box(m, u0 + 0.7, u0 + 1.7, w0 - 0.04, w0, 0, 2.1, 'nb'); m.look({ tex: TEX.shutter, col: 0x7b8286, rough: 0.7 }); for (let u = u0 + 3; u < u1 - 2.5; u += 4) box(m, u, u + 2.4, w0 - 0.05, w0, h - 1.5, h - 0.4, 'nb')
}
const CANOPY = [94, 170, 33, 45.6, 8.3] as const, STEP = [111, 133, 25, 32.9, 8.3] as const, CORNER = [157, 174.5, 0.8, 15] as const
const plate = (m: Mesher) => { m.look({ tex: TEX.concrete, col: 0xd0cdc4, rough: 0.9, age: 0.4 }).cap(RING, F) }
/** For far(): floor, the two canopies, the hall. */
export const roofFar = (m: Mesher) => { plate(m); front(m, () => { m.look(PV); for (const [u0, u1, w0, w1, h] of [CANOPY, STEP, [...CORNER, 2.9]] as const) flat(m, u0, u1, w0, w1, h); m.look(WALL); box(m, 32, 56, 19.5, 28.5, 0, 4.5); box(m, 96, 168, 36, 44.5, 0, 4.8) }) }
type Piece = (m: Mesher) => void
export const roofs: readonly Piece[] = [
  m => { plate(m); m.look({ col: 0x9b9a95, rough: 0.7, age: 0.4 }); RING.forEach((A, i) => on(m, RING[(i + 1) % 4], A, () => { const l = i % 2 ? W : L, y1 = Y(TOP - 0.1); m.quad([l, F, -0.4], [0, F, -0.4], [0, y1, -0.4], [l, y1, -0.4]).quad([0, y1, 0], [l, y1, 0], [l, y1, -0.4], [0, y1, -0.4]) }))
    front(m, () => { // corner canopy on thin posts, seen from three sides at street level too; small masts along the edge
      const [u0, u1, w0, w1] = CORNER; solar(m, u0, u1, w0, w1, 2.7, 3.4, 2.19, 7, true); m.look(STEEL); for (let i = 0; i < 6; i++) for (const w of [w0 + 0.4, w1 - 0.4]) m.bar([X(u0 + 0.4 + i * 3.34), F, -w], [X(u0 + 0.4 + i * 3.34), F + (w < 5 ? 2.65 : 3.3), -w], 0.06, 0.06, 5)
      m.look({ col: 0x8c8f91, rough: 0.6 }); for (const u of [58, 60.5, 90, 92, 96, 118, 131, 139]) { m.bar([X(u), Y(TOP - 1), -1.2], [X(u), Y(TOP + 1.7), -1.2], 0.035, 0.035, 4); m.bar([X(u), Y(TOP + 1.6), -1.2], [X(u + 0.9), Y(TOP + 1.75), -0.6], 0.03, 0.03, 4) } }) },
  m => front(m, () => { // two broken rows of panels along the rear, the small field at the front edge
    for (const [a, b, c, d] of [[0.8, 29.5, 41.6, 44.2], [34, 75, 41.6, 44.2], [0.8, 22, 38.1, 40.4], [40, 75, 38.1, 40.4]] as const) { solar(m, a, b, c, d, 0.45, 1.05, 2.1, 2); m.look(STEEL); for (let u = a + 0.5; u < b; u += 4.2) box(m, u, u + 0.1, d - 0.15, d - 0.05, 0, 1, 'bt') }
    solar(m, 80.6, 90.4, 1.2, 7.4, 0.5, 0.9, 2, 3); solar(m, 32, 56, 19.4, 28.6, 4.72, 4.95, 2, 4) }),
  m => front(m, () => { // hall under panels, its doors; rooms
    room(m, 32.3, 55.7, 19.7, 28.3, 4.5); m.look(STEEL); for (const u of [36, 41, 46, 51]) box(m, u, u + 0.16, 19.5, 19.7, 0, 4.5, 'bn'); room(m, 80, 88, 41, 47, 3); room(m, 80.5, 88, 10, 13.4, 2.4, PALE); room(m, 84, 88.4, 14.2, 17, 2.8); room(m, 118, 134, 18, 24.3, 3.9, { tex: TEX.corrugated, col: 0xc6c9c6, rough: 0.6, age: 0.4 }); solar(m, 117.7, 134.3, 17.7, 24.5, 4.15, 4.35, 2, 3); room(m, 63, 68, 24, 28, 2.6); room(m, 145, 149, 24, 29, 2.8) }),
  m => front(m, () => { for (const u of [33, 42, 51, 60]) tower(m, u, 11.8); tower(m, 18.5, 23, 5.4, 3.2) }),
  m => front(m, () => { // pack of white coolers, twelve in three rows
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { const u = 116.2 + i * 3, w = 8.2 + k * 2.8; m.look(PALE); box(m, u, u + 2.6, w, w + 2.4, 0.4, 2.7, ''); m.look({ tex: TEX.shutter, col: 0x9ba1a3, rough: 0.7 }); box(m, u + 0.15, u + 2.45, w - 0.03, w, 0.7, 2.1, 'nbt'); m.look(DARK).lathe(X(u + 1.3), F + 2.72, -w - 1.2, [[0.85, 0], [0.02, 0.02]], 10) }
    m.look({ col: 0x3f8fc4, rough: 0.6, age: 0.3 }); box(m, 109.5, 113, 5, 7.4, 0, 1.9); m.look({ tex: TEX.plywood, col: 0xb79a80, rough: 0.9, age: 0.5 }); box(m, 150.5, 160.5, 17, 31, 0, 0.35); m.look(PALE); for (const [u, w, s, h] of [[152, 19, 3, 1.6], [156.5, 24, 2.4, 2], [152.5, 27.5, 3.4, 1.4], [164, 24, 4.4, 2.6], [140, 14, 3, 2], [99, 26, 3, 1.8], [103, 11, 3.4, 2], [72, 22, 3, 1.6], [70, 6, 2.4, 1.2]] as const) box(m, u, u + s, w, w + s * 0.8, 0.35, h) }),
  m => front(m, () => { // pipes and ducts: a loop round the coolers and the hall, teal water pipes, beige ducts, orange fire boxes
    pipe(m, 0xc9cac6, 0.13, 0.4, [[11, 5], [72, 5], [72, 35], [11, 35], [11, 5]]); pipe(m, 0xb3b6b5, 0.1, 0.4, [[74, 9], [74, 34], [100, 34], [100, 31]]); for (const d of [0, 0.7]) pipe(m, 0x2b8c8a, 0.2, 0.75, [[13.5 + d, 14], [13.5 + d, 32 + d], [40, 32 + d]]); pipe(m, 0x2b8c8a, 0.18, 0.75, [[30, 16.4], [64, 16.4]]); for (const u of [33, 42, 51, 60]) pipe(m, 0x2b8c8a, 0.14, 0.9, [[u, 16.4], [u, 14.8]]); pipe(m, 0x2b8c8a, 0.14, 0.75, [[18.5, 25.7], [18.5, 32]])
    m.look({ col: 0xb7a893, rough: 0.75, age: 0.5 }); for (const [a, b, c, d, h] of [[89, 105, 17.4, 18.9, 1.7], [90, 104, 20, 21.4, 1.5], [57.5, 72, 30.2, 31.6, 1.5]] as const) { box(m, a, b, c, d, 0.5, h, ''); for (let u = a + 1; u < b; u += 3.5) box(m, u, u + 0.12, c, d, 0, 0.5, 'bt') }
    m.look({ col: 0xc9713a, rough: 0.65, age: 0.3 }); for (const [u, w, a, b, h] of [[25.5, 35.6, 3.4, 1.8, 1.7], [58.5, 22, 2.2, 3, 2], [15.5, 9.6, 3.6, 2, 1.8], [89.4, 13, 2, 2.8, 2.2], [142, 14, 1.6, 3, 1.6]] as const) box(m, u, u + a, w, w + b, 0, h) }),
  // great canopy along the rear and its step to the front, 8 m up on steel
  m => front(m, () => { const [u0, u1, w0, w1, h] = CANOPY; solar(m, u0, u1, w0, w1, h, h + 0.4, 2.1, 6, true); const [a, b, c, d] = STEP; solar(m, a, b, c, d, h - 0.25, h, 2.1, 4, true) }),
  m => front(m, () => { frame(m, ...CANOPY, 8); frame(m, ...STEP, 3) }),
  m => front(m, () => { // glazed terrace rooms under it, blue at one end, green at the other
    for (const [a, b, col, wl] of [[95.5, 112, 0x3c5f86, 0x4d6f95], [137, 168, 0x355f4c, 0x3f6a55]] as const) { m.look({ col: wl, rough: 0.6, age: 0.3 }); box(m, a, b, 36, 44.6, 0, 4.7); m.look({ col: 0xc9cbc8, rough: 0.6, age: 0.3 }); box(m, a - 0.3, b + 0.3, 35.7, 44.9, 4.7, 4.95, ''); m.glass(col, 0.35, 0.6, 71, { rooms: ROOMS.lobby, spandrel: 0.1, joints: 2 }); m.quad([X(b - 0.4), F + 0.8, -35.96], [X(a + 0.4), F + 0.8, -35.96], [X(a + 0.4), F + 4.2, -35.96], [X(b - 0.4), F + 4.2, -35.96], 0, 0, Math.round((b - a) / 1.6), 1) }
    m.look(WALL); box(m, 113, 136, 38, 44.4, 0, 4.2) }),
]
