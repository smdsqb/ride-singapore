// Service lane side: rough grey plaster with louvre banks, off-white above, four continuous ledges, car park entry, balconies over the
// two-wheeler park, and at the north end the timber-lined box of the offices. The loading dock is in dock.ts.
// Places and levels are measured, not guessed: photos 38445 (0.5x lens), 87797 and 16513 (November 2025) solved from the wall's own vanishing
// points. 38445 is anchored on three things at once: the mapped corner 85.5 m from the north end, where its ledges change over; the south-west
// corner of the offices (lake photo, aerial, height raster); the mapped north-west corner. Its photographer then stood 2 m from that of 87797, at the
// same eye level. +-0.5 m near that corner, +-2 m at the north end.
import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { dock } from './dock'
import { C, WEST, bars, face, reveal, wall, type Hole, type Lv } from './site'
/** Undersides of the four ledges over the gate level F, with their heights. The same on both halves of the wall. */
export const LEDGE = [[3, 0.95], [6.9, 0.95], [11.3, 0.45], [15.95, 0.45]] as const
export const GREY = { tex: TEX.plaster_clean, col: C.greyW, rough: 0.95, age: 0.2 }, WHITE = { tex: TEX.plaster_clean, col: C.white, rough: 0.9, age: 0.5 }
/** Bank of white louvre blades in a dark hole, n panes wide. */
export function louvre(m: Mesher, x: number, y: number, w: number, h: number, n = 2) {
  m.look({ col: 0x24272a, rough: 0.9 }).quad([x, y, 0.02], [x + w, y, 0.02], [x + w, y + h, 0.02], [x, y + h, 0.02]); m.look({ col: 0xbab4a5, rough: 0.75, age: 0.5 }); const k = Math.max(3, Math.round(h / 0.11))
  for (let i = 0; i < k; i++) { const q = y + 0.04 + i * (h - 0.06) / k; m.quad([x, q, 0.1], [x + w, q, 0.1], [x + w, q + 0.058, 0.035], [x, q + 0.058, 0.035]) }
  m.box(x + w / 2, y - 0.05, 0.06, w + 0.1, 0.05, 0.12, 'n').box(x + w / 2, y + h, 0.06, w + 0.1, 0.05, 0.12, 'n'); for (let i = 0; i <= n; i++) m.box(x - 0.025 + (w + 0.05) * i / n, y, 0.06, 0.035, h, 0.12, 'nbt')
}
/** Red fire-hose box with two rounded panes, the valve wheel beside it and a small roof of corrugated sheet, sizes from photo 38445. Middle at x, underside at y, against z = 0. */
export function hoseBox(m: Mesher, x: number, y: number, roof = true) {
  const k = 0.66, b = (a: number, c: number, z: number, w: number, h: number, d: number) => m.box(x + a * k, y + c * k, z * k, w * k, h * k, d * k, 'n'), q = (x0: number, x1: number, y0: number, z0: number, y1: number, z1: number) => m.quad([x + x0 * k, y + y0 * k, z0 * k], [x + x1 * k, y + y0 * k, z0 * k], [x + x1 * k, y + y1 * k, z1 * k], [x + x0 * k, y + y1 * k, z1 * k])
  m.look({ col: 0xb3222a, rough: 0.45, age: 0.3 }); b(0, 0, 0.13, 1.08, 0.72, 0.26); m.look({ col: 0xc92a30, rough: 0.45 }); b(0, -0.03, 0.275, 1.16, 0.78, 0.03)
  for (const s of [-0.27, 0.27]) for (const [w, h, col, z] of [[0.4, 0.52, 0xd7d7d2, 0.293], [0.34, 0.46, 0x1b2023, 0.297]] as const) { m.look({ col, rough: 0.2 }); const c = 0.07, W = w / 2, H = h / 2; q(s - W + c, s + W - c, 0.36 - H, z, 0.36 - H + c, z); q(s - W, s + W, 0.36 - H + c, z, 0.36 + H - c, z); q(s - W + c, s + W - c, 0.36 + H - c, z, 0.36 + H, z) }
  m.look({ col: 0xb3222a, rough: 0.5 }); m.push().move(x - 0.95 * k, y + 0.1 * k, 0.02).tilt(90).lathe(0, 0, 0, [[0.035, 0], [0.035, 0.07], [0.085, 0.07], [0.085, 0.09], [0.02, 0.1]], 10).pop(); if (!roof) return
  m.look({ tex: TEX.corrugated, col: 0x9a978d, rough: 0.8, age: 0.7 }); q(-1.2, 0.9, 1.5, 0.62, 1.66, 0); q(-1.2, 0.9, 1.64, 0, 1.47, 0.62); q(-1.2, 0.9, 1.47, 0.62, 1.5, 0.62); m.look({ col: 0x55585a }); for (const s of [-1, 0.7]) m.bar([x + s * k, y + 1.18 * k, 0.02], [x + s * k, y + 1.47 * k, 0.5 * k], 0.022, 0.022, 4)
}
/** Concrete shelf along the wall with ribs under it and short spouts in its face. */
export function ledge(m: Mesher, x0: number, x1: number, y: number, h: number, near: boolean, d = 1.25) {
  m.look({ tex: near ? TEX.plaster_old : 0, col: C.ledge, age: 0.45 }); if (!near) { m.box((x0 + x1) / 2, y, d / 2, x1 - x0, h, d, 'n'); return }
  const t = Math.min(0.16, h * 0.4), s = h > 0.6 ? y + 0.2 : y + h - t; m.box((x0 + x1) / 2, y, d - 0.09, x1 - x0, h, 0.18).box((x0 + x1) / 2, s, d / 2 - 0.09, x1 - x0, t, d - 0.18, 'ns'); for (const x of [x0 + 0.08, x1 - 0.08]) m.box(x, y, d / 2 - 0.09, 0.16, h, d - 0.18, 'ns')
  m.look({ col: 0x9d9b95, rough: 0.9 }); const n = Math.round((x1 - x0) / 2.4); for (let i = 0; i <= n; i++) m.box(x0 + 0.3 + (x1 - x0 - 0.6) * i / n, s - 0.24, d / 2 - 0.1, 0.13, 0.24, d - 0.2, 'nt')
  if (h > 0.6) { m.look({ col: 0x4c4d4d, rough: 0.8 }); for (let x = x0 + 7; x < x1 - 2; x += 10.5) m.bar([x, y + h - 0.22, d], [x + 0.05, y + h - 0.34, d + 0.42], 0.03, 0.03, 4) }
}
/** Small steel window in a plain frame, foot at y. */
export const small = (m: Mesher, x: number, y: number, w = 0.75, h = 0.8) => { m.look({ col: 0xbfbdb6, rough: 0.8 }).box(x, y - 0.05, 0.03, w + 0.08, h + 0.09, 0.06, 'n'); m.glass(0x3d484c, 0.4, 0.5, Math.round(x * 7 + y) & 127, { rooms: ROOMS.empty, spandrel: 0, joints: 0 }).quad([x - w / 2, y, 0.07], [x + w / 2, y, 0.07], [x + w / 2, y + h, 0.07], [x - w / 2, y + h, 0.07], 0, 0, 1, 1) }
/** Tube light: glows after dark. */
export const tube = (m: Mesher, x: number, y: number, z: number, l = 1.25) => m.look({ col: 0xeaf4ff, glow: 1 }).box(x, y, z, l, 0.05, 0.07)
/** Room behind a hole: sides d deep and a back wall, both lit a little after dark. */
export function room(m: Mesher, h: Hole, d: number, col: number, back: number, glow = 0.12, z = 0) { m.look({ tex: TEX.plaster_old, col, glow, age: 0.3 }); reveal(m, h, d, z); m.look({ tex: TEX.plaster_old, col: back, glow, age: 0.3 }).quad([h[0], h[2], z - d], [h[1], h[2], z - d], [h[1], h[3], z - d], [h[0], h[3], z - d]) }
/** One stretch of wall: grey up to g, white from there to hi. Only the holes inside it are cut. */
export function stretch(m: Mesher, x0: number, x1: number, lo: number, g: number, hi: number, open: readonly Hole[], near: boolean, z = 0) { const o = open.filter(h => h[0] >= x0 && h[1] <= x1); m.look(near ? GREY : { col: C.greyW, rough: 0.95 }); if (g > lo) wall(m, x0, x1, lo, g, o, z); m.look(near ? WHITE : { col: C.white, rough: 0.9 }); wall(m, x0, x1, Math.max(lo, g), hi, o, z) }
/** Dark grooves of the storeys in the white plaster. */
const groove = (m: Mesher, x0: number, x1: number, ys: number[], z = 0) => { m.look({ col: 0x9f9d97, rough: 1 }); for (const y of ys) m.quad([x0, y, z + 0.006], [x1, y, z + 0.006], [x1, y + 0.03, z + 0.006], [x0, y + 0.03, z + 0.006]) }
type At = (x: number, out?: number) => number
function northBlock(m: Mesher, L: Lv, len: number, gy: At, lo: number, near: boolean) {
  const F = L.F, R = L.R, T = L.O - 0.9, A = 70.2, B = len, D = -1.2 // the balconies stand back in a niche between A and the corner
  const low: Hole[] = [[71.1, 77.8, gy(74) - 0.3, F - 3.75], [79.5, 85.2, gy(82) - 0.3, F - 3.75]], up: Hole[] = [[71.1, 77.8, F - 3.05, F - 1.7], [79.5, 85.2, F - 3.05, F - 1.7]], bay: Hole = [47.3, 58.5, gy(53) - 0.3, F - 5], open = near ? [...low, ...up, bay] : []
  stretch(m, 0, 40, lo, F - 4.66, R, open, near); stretch(m, 40, A, lo, F - 1.3, R, open, near); stretch(m, A, B, lo, F + 2.8, R, open, near, near ? D : 0); if (near) { m.look(GREY); reveal(m, [A, B, lo, F - 1.3], -D); m.look(WHITE); reveal(m, [A, B, F - 1.3, R], -D) }
  // Offices over the wall: white with two windows, grey panels, and a corner of blue glass (north.ts) left free from 64.6 m on. Above the white box the same white wall with the lift core.
  m.look(near ? WHITE : { col: C.white }).box(A / 2 + 0.5, R, -2, A - 1, 1.7, 4, 'b')
  const y0 = F + 32.3, H = 1.75, PZ = 3, X = [5.7, 26.5, 55, 74.8], cover = (a: number, b: number, lo: number, hi: number, z = -0.12) => m.box((a + b) / 2, lo, z - 0.4, b - a, hi - lo, 0.8, 'bn') // underside level with the office storey, as in photos 38445 and 82158
  m.look({ col: 0x62666e, rough: 0.8 }); cover(3, 23, R + 1.6, y0 + 1.2, 0.02); cover(46.4, 64.6, R + 1.6, y0 + 1.2, 0.02); m.look(near ? WHITE : { col: C.white }); cover(23, 46.4, R + 1.6, y0 + 1.2); cover(47, 64.6, y0 + H, T - 1.5); cover(25, 47, y0 + H, T + 4.3); cover(8, 25, y0 + H, T - 0.3)
  m.glass(0x2d5a8c, 0.75, 0.6, 21, { spandrel: 0.1 }).box(1.7, F + 20.3, -0.1, 2.6, y0 - F - 20.3, 0.9, 'bt') // strip of blue glass at the north end
  m.look({ col: 0x1b1d20, rough: 0.7 }).box(67.5, y0 - 2.1, -0.75, 5.8, 2.9, 0.5, 'n') // black band of glass under the soffit
  for (let i = 0; i < 3; i++) { const p = X[i], q = X[i + 1], h = (k: number) => k === 1 || k === 2 ? 1.1 : 0, a = y0 + h(i), b = y0 + h(i + 1), W = PZ, e = i === 2 ? -3.2 : 0; m.look({ tex: near ? TEX.plywood : 0, col: C.timber, rough: 0.65 }).quad([p, a + 0.5, 0], [q, b + 0.5, 0], [q, b, W], [p, a, W]); if (i === 2) m.quad([70.3, b + 0.55, e], [q, b + 0.5, e], [q, b + 0.5, 0], [70.3, b + 0.55, 0]); m.look({ tex: near ? TEX.plaster_clean : 0, col: C.white, age: 0.35 }).quad([p, a, W], [q, b, W], [q, b + H, W], [p, a + H, W]).quad([p, a + H, W], [q, b + H, W], [q, b + H + 0.1, e], [p, a + H + 0.1, e]) }
  { const x = X[3], a = y0 + H + 0.1; m.quad([x, y0, PZ], [x, y0 + 0.5, -3.2], [x, a, -3.2], [x, y0 + H, PZ]); const w = X[0]; m.quad([w, y0 + 0.5, 0], [w, y0, PZ], [w, y0 + H, PZ], [w, a, 0]) }
  const SLAB = [[2.8, 1.1], [6.65, 0.6], [10.95, 0.6], [15.3, 0.6], [20, 0.9]] as const; if (!near) { m.look({ col: C.ledge }); for (const [y, h] of SLAB) m.box((A + B) / 2, F + y, 0.02, B - A, h, 0.04, 'n'); return }
  for (const x of [34.6, 37.8]) small(m, x, F + 28.4, 0.9, 1.3); for (const [x, y] of [[36, 45], [30, 41.5], [52, 41]]) small(m, x, F + y, 0.6, 1.2) // guess: the three above the box, which 38445 shows only as specks
  // Shelf at the roof line and the steel deck below it, on four struts.
  ledge(m, 21.6, 61.3, R, 1, true, 2.2); m.look({ tex: TEX.corrugated, col: 0x74777a }).box(42.9, F + 16.9, 1.1, 38.8, 0.22, 2.2, 'n').look({ col: 0xe2b21f }).box(62.35, F + 16.8, 1.1, 0.1, 0.45, 2.2).look({ col: 0x6e7072, rough: 0.8 }); for (let i = 0; i < 26; i++) m.box(24.3 + i * 1.5, F + 16.76, 1.08, 0.08, 0.14, 2.1, 'nt'); m.look({ col: C.steel }); for (const x of [25.4, 36.8, 48.9, 59.6]) m.bar([x, F + 15.2, 0.05], [x, F + 16.8, 1.95], 0.075, 0.075, 4); bars(m, [23.5, 2.1], [62.3, 2.1], F + 17.1, F + 17.1, 1, 0x4a4e50, 3.4)
  // Windows in pairs beside the downpipe, singles at the north end.
  for (const x of [31.4, 36.4]) for (const [y, h] of [[-3.4, 1.45], [0.2, 1.55], [2.1, 1.45], [5.1, 1.65], [9.4, 1.8], [13.8, 1.85]]) small(m, x, F + y, 1, h); for (const x of [1.4, 4, 7.4, 17.6, 21]) small(m, x, F + 14, 0.95, 1.8)
  m.look({ col: 0xa9a7a0, rough: 0.7 }).box(41.7, F - 4.6, 0.09, 0.13, 20.6, 0.13, 'nb').box(B - 0.12, gy(B), 0.08, 0.11, R - gy(B), 0.11, 'nb'); groove(m, 0, A, [F + 3, F + 8.2, F + 12.6]); louvre(m, 2, F - 5.9, 2.4, 0.85, 2)
  // Balconies: five slabs from edge to edge of the niche, with windows, a hole in the wall and louvres behind, bird net in front.
  m.look({ tex: TEX.plaster_old, col: 0xb7b5af, age: 0.4 }); for (const [y, h] of SLAB) m.box((A + B) / 2, F + y, D / 2 + 0.02, B - A, h, -D, 'new')
  m.push().move(0, 0, D); for (let k = 0; k < 4; k++) { const y = F + SLAB[k][0] + SLAB[k][1]; louvre(m, 80.8, y + 0.7, 2.6, 1.2, 2); if (k < 3) m.look({ tex: TEX.plaster_old, col: 0x9c7f63, rough: 0.9, glow: 0.08 }).box(74.7, y + 0.1, 0.02, 3.6, 1.7, 0.04, 'n'); small(m, 84.3, y + 1.7, 0.5, 0.5) } groove(m, A, B, [F + 0.4]); m.pop()
  m.look({ tex: PATTERN.net, pitch: 0.12, fill: 0.05, col: 0xe8e6df }, BUCKET.CUT).quad([A + 0.1, F + 3.9, 0.05], [B - 0.1, F + 3.9, 0.05], [B - 0.1, F + 15.3, 0.05], [A + 0.1, F + 15.3, 0.05])
  // Two-wheeler park under them and the narrow openings above, all lit inside.
  for (const h of low) { room(m, h, 6.5, 0x7d7466, 0x5f574c, 0.14, D); for (const z of [-3, -5.4]) tube(m, (h[0] + h[1]) / 2, h[3] - 0.3, z) } for (const h of up) room(m, h, 1.6, 0x5e5b54, 0x191b1e, 0.05, D); m.look({ col: 0x101214, rough: 0.9 }).box(74.6, gy(74), D - 6.4, 2.4, 2.4, 0.1, 'n').look({ tex: TEX.plaster_old, col: 0xb4a78e, age: 0.4 }).box(78.65, gy(78) - 0.2, D + 0.02, 1.68, F - 3.75 - gy(78) + 0.2, 0.04, 'nb').look({ col: 0xeef2f4 }).box(78.6, gy(78) + 1.2, D + 0.05, 0.75, 0.55, 0.02, 'n').box(78.6, gy(78) + 1.85, D + 0.05, 0.75, 0.3, 0.02, 'n').look({ col: 0x2f78b8 }).box(78.6, gy(78) + 1.55, D + 0.062, 0.62, 0.08, 0.004, 'n') // cream pier with a blue notice
  // Goods bay at the north end under an awning of sheet, its hose box, the blue stand.
  room(m, bay, 4, 0x5e574d, 0x37332d, 0.12); tube(m, 53, bay[3] - 0.3, -1.6); m.look({ tex: TEX.corrugated, col: 0x9a978d, rough: 0.8, age: 0.6 }).quad([45.8, F - 4.95, 1.7], [61, F - 4.95, 1.7], [61, F - 4.5, 0], [45.8, F - 4.5, 0]).quad([45.8, F - 4.53, 0], [61, F - 4.53, 0], [61, F - 4.98, 1.7], [45.8, F - 4.98, 1.7]); m.look({ col: 0x55585a }); for (const x of [46.2, 51, 55.8, 60.6]) m.bar([x, F - 5.8, 0.03], [x, F - 4.96, 1.6], 0.035, 0.035, 4)
}
function middle(m: Mesher, L: Lv, len: number, gy: At, lo: number, near: boolean) {
  const F = L.F, R = L.R, door: Hole = [6.1, 7.2, gy(6.5) - 0.1, gy(6.5) + 2.05], way: Hole = [39.4, 45, gy(42) - 0.3, F - 1.9], slot: Hole = [39.4, 40.6, F + 1, F + 2.9], slot2: Hole = [39.4, 40.6, F - 0.95, F + 0.3], niche: Hole = [39.4, 40.7, F + 3.95, F + 6.9]
  stretch(m, 0, len, lo, F + 4.25 - (near ? 0 : 0.3), R, near ? [door, way, slot, slot2, niche] : [], near); for (const [y, h] of LEDGE) ledge(m, 11.8, 61.1, F + y, h, near); if (!near) return
  // Louvre banks: lower row at one level, a narrower one above most of them.
  const LOW: [number, number, number][] = [[11.8, 2.85, 3], [15.3, 2.45, 3], [19.8, 2.35, 3], [24, 2.35, 3], [27.2, 1.85, 2], [29.6, 1.9, 2], [32, 2.4, 3], [36.4, 2.35, 3]], UP: [number, number][] = [[15.7, 1.8], [20.1, 1.8], [25.6, 1.85], [29.2, 1.75], [32.4, 1.8], [36.6, 1.8], [40.85, 1.85]] // guess: the bank at x = 24, which neither photo shows
  for (const [x, w, n] of LOW) louvre(m, x, F - 2.82, w, 1.32, n); for (const [x, w] of UP) louvre(m, x, F - 0.89, w, 1.15); louvre(m, 46.7, F - 2.95, 6.7, 1.35, 4); louvre(m, 12.9, F + 2.05, 1.9, 0.85, 3); louvre(m, 20.9, F + 2.7, 1.1, 0.33); louvre(m, 40.85, F + 2.5, 1, 0.4)
  m.look({ col: 0x2b2d30, rough: 0.9 }).quad([11.75, F + 2.05, 0.012], [12.8, F + 2.05, 0.012], [12.8, F + 2.95, 0.012], [11.75, F + 2.95, 0.012])
  for (const h of [slot, slot2]) room(m, h, 1.1, 0x6a6c6e, 0x202224, 0.03); room(m, niche, 0.35, 0xd6d2c6, 0xcac6ba, 0)
  // Black tray with pipes and brackets under the second ledge, a nest's straw hanging from it, plaster seams, storey joint.
  m.look({ col: 0x26292b, rough: 0.8 }).box(35, F + 6.56, 0.6, 45, 0.1, 0.42, 'n'); for (const [y, z] of [[6.44, 0.42], [6.42, 0.62], [6.44, 0.8]]) m.bar([12.6, F + y, z], [57.8, F + y, z], 0.045, 0.045, 4); for (let i = 0; i < 21; i++) { const x = 13 + i * 2.2; m.box(x, F + 6.36, 0.42, 0.035, 0.035, 0.84, 'nt').box(x, F + 6.36, 0.83, 0.035, 0.52, 0.035, 'tb') } m.bar([57.8, F + 6.44, 0.42], [58.8, F + 5.4, 0.12], 0.045, 0.045, 4).bar([57.8, F + 6.42, 0.62], [59.1, F + 5.4, 0.12], 0.045, 0.045, 4).look({ col: 0x8a7350, rough: 1 }).quad([22, F + 4.95, 0.02], [22.28, F + 4.95, 0.02], [22.2, F + 6.6, 0.02], [22.08, F + 6.6, 0.02])
  m.look({ col: 0x77787a, rough: 1 }).box(26.5, F - 1.32, 0.02, 11, 0.05, 0.04, 'n').box(43.5, F - 1.28, 0.02, 4.5, 0.05, 0.04, 'n'); m.look({ col: 0x8d8c88, rough: 1 }).box(54, lo, 0.01, 0.06, R - lo, 0.02, 'nb'); groove(m, 11.8, len, [F + 9, F + 13.4]); groove(m, 0, 11.8, [F + 8.4, F + 12.6, F + 17.2])
  // Stair windows over the back door; the dark passage behind it.
  for (const [y, h] of [[-3.1, 0.75], [0, 0.75], [6.3, 0.7], [8.8, 0.7], [15, 0.75], [17.8, 0.75]]) small(m, 6.4, F + y, 0.62, h); room(m, door, 1.4, 0x35322d, 0x1c1b1a, 0.04)
  for (const [y, h] of [[-0.6, 1.3], [6, 1.2], [9.9, 0.5], [14.9, 1.1]]) small(m, 62.7, F + y, 0.72, h)
  // Way into the car park: beam, rolling shutter half in its box, yellowish pier, pale wall with a brown foot inside, red barriers.
  const c = (way[0] + way[1]) / 2, g = gy(42); room(m, way, 9, 0x5f5b53, 0x2d2a26, 0.15); m.look({ tex: TEX.concrete, col: 0x8a857b, age: 0.6 }).box(42.75, F - 1.9, 0.1, 6.7, 0.48, 0.24, 'n').look({ tex: TEX.shutter, col: 0x6a6760 }).box(c, way[3] - 0.32, -0.25, way[1] - way[0], 0.32, 0.35, 'n').look({ tex: TEX.plaster_old, col: 0x8f7c56, age: 0.6 }).box(45.55, g - 0.3, 0.05, 1.1, way[3] - g + 0.3, 0.16, 'nb')
  m.look({ tex: TEX.plaster_old, col: 0xa8a296, glow: 0.12 }).box(43.9, g + 1, -5, 2.1, way[3] - g - 1, 0.12, 'nb').look({ col: 0x8a5b43, glow: 0.08 }).box(43.9, g - 0.3, -5, 2.1, 1.3, 0.13, 'nb'); for (const z of [-2, -4.6, -7.4]) { tube(m, 40.8, way[3] - 0.75, z); tube(m, 43.6, way[3] - 0.75, z) } m.look({ col: 0xc4302b, rough: 0.5 }); for (const x of [40.4, 42]) m.box(x, g, -2.4, 1.5, 0.8, 0.42, 'b')
  // Roof rail with yellow posts.
  bars(m, [5.3, -0.2], [61, -0.2], R, R, 1.05, 0x1d1f20, 3); m.look({ col: 0xe2b21f, rough: 0.6 }); for (let i = 0; i <= 5; i++) m.box(11.5 + i * 9.9, R, -0.2, 0.14, 1.15, 0.14)
}
export function west(m: Mesher, L: Lv, near: boolean, from = 0, to = 3) {
  for (let s = from; s < to; s++) {
    const a = WEST[s], b = WEST[s + 1], len = face(m, L, a, b), nx = -(b[1] - a[1]) / len, nz = (b[0] - a[0]) / len, gy = (x: number, o = 2) => { const t = x / len; return L.g(a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + nz * o) }, lo = Math.min(L.g(...a), L.g(...b)) - 1.2
    if (s === 0) northBlock(m, L, len, gy, lo, near); else if (s === 1) middle(m, L, len, gy, lo, near); else dock(m, L, len, gy, lo, near)
    if (near) { const x0 = s ? 0 : 70.2; m.look(WHITE).quad([len, L.R - 0.9, -0.3], [x0, L.R - 0.9, -0.3], [x0, L.R, -0.3], [len, L.R, -0.3]).quad([x0, L.R, 0], [len, L.R, 0], [len, L.R, -0.3], [x0, L.R, -0.3]) } m.pop()
  }
}
/** Small things along the lane, drawn when somebody is close: back door, cartons, hose boxes, drain covers, pipe ends, plywood. */
export function lane(m: Mesher, L: Lv) {
  const on = (s: number, f: (gy: At) => void) => { const a = WEST[s], b = WEST[s + 1], len = face(m, L, a, b), nx = -(b[1] - a[1]) / len, nz = (b[0] - a[0]) / len; f(x => L.g(a[0] + (b[0] - a[0]) * x / len + nx * 2, a[1] + (b[1] - a[1]) * x / len + nz * 2)); m.pop() }
  on(0, gy => { hoseBox(m, 61.4, gy(61) + 0.8, false); m.look({ col: 0x2f6fb0 }).box(62.4, gy(62) + 1.7, 0.5, 2, 0.08, 1) })
  on(1, gy => {
    // Back door standing open, blue notice on it, cartons and a sack on the kerb block, plywood sheets against the wall.
    const g = gy(6.5); m.look({ col: 0xd3d6d6, rough: 0.6 }).push().move(6.05, g, 0.04).turn(118).box(0.55, 0, 0, 1.1, 2.03, 0.05).look({ col: 0x2f78b8 }).box(0.5, 1.12, 0.028, 0.55, 0.16, 0.01, 'n').box(0.5, 1.12, -0.028, 0.55, 0.16, 0.01, 's').look({ col: 0x2a2f33, rough: 0.3 }).box(0.55, 1.45, 0, 0.2, 0.32, 0.06).pop()
    m.look({ tex: TEX.concrete, col: 0xa39a88, age: 0.8 }).box(2.9, gy(3) - 0.4, 0.68, 5.4, 0.72, 1.3, 'bn'); const k = gy(3) + 0.32; m.look({ tex: TEX.plywood, col: 0xb8864f, rough: 0.9 }).box(4.8, k, 0.7, 0.9, 0.5, 0.65).box(3.8, k, 0.6, 0.8, 0.42, 0.6).box(4.5, k + 0.5, 0.65, 0.95, 0.4, 0.6).box(3.5, k + 0.42, 0.6, 0.6, 0.38, 0.5).look({ col: 0xe9e7df, rough: 0.9 }).box(4.1, k + 0.9, 0.55, 0.75, 0.32, 0.5)
    m.look({ tex: TEX.plywood, col: 0xc98d7a }).quad([8.3, gy(8), 0.95], [10.2, gy(10), 0.95], [10.2, gy(10) + 1.25, 0.1], [8.3, gy(8) + 1.25, 0.1]).look({ col: 0xeceae4 }).quad([10.2, gy(10), 0.9], [10.55, gy(10), 0.9], [10.55, gy(10) + 1.2, 0.08], [10.2, gy(10) + 1.2, 0.08])
    hoseBox(m, 17.5, gy(17.5) + 0.68); hoseBox(m, 59.8, gy(60) + 0.95)
    // Slotted drain covers along the wall foot, some broken, with pipe ends lying on them.
    const at = (i: number) => i < 37 ? 11.6 + i * 0.73 : 46.2 + (i - 37) * 0.73; m.look({ tex: TEX.concrete, col: 0xb1a994, age: 0.6 }); for (let i = 0; i < 56; i++) { const x = at(i), k = (i * 7) % 11; if (k !== 3) m.push().move(x, gy(x) + 0.02, 0.42).tilt(k === 5 ? 9 : 0).turn(k === 8 ? 7 : 0).box(0, 0, 0, 0.66, 0.09, 0.62, 'b').pop() } m.look({ col: 0x26241f, rough: 1 }); for (let i = 0; i < 56; i++) { const x = at(i); if ((i * 7) % 11 !== 3) for (const d of [-0.16, 0.05]) m.box(x + d, gy(x) + 0.111, 0.42, 0.05, 0.004, 0.44, 'nsewb') }
    m.look({ col: 0xa08c5a, rough: 0.7 }); for (const [x, y, r] of [[20, 0.24, 0.17], [20.42, 0.16, 0.12], [20.2, 0.1, 0.08]] as const) m.push().move(x, gy(20) + y, 0.5).tilt(80).lathe(0, 0, 0, [[r * 0.75, 0.1], [r * 0.75, 0.5], [r, 0.5], [r, 0]], 12).pop()
  })
}
