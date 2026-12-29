import { type Mesher, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { words, wordsWidth } from '../../build/letters'
import { DALLAS, deck, floor, foot, pane, type Piece, rnd, wall, within } from './frame'
/**
 * Dallas Center: four glass boxes, each lower one stepping out to the east and north (photo of July 2024). Frame `dallas`: x from the NW corner to the east, z to the south; footprint 24.5 x 73.4 m (map).
 * Counted from the photo: 4 + 4 + 4 floors, then 2, then the ground floor behind a band; roof 69.9 m above the ground by the raster. The step is 1.75 m to the east and 0.9 m to the north (photo, +-0.4 m).
 */
export const DL = { L: 73.4, top: 90.5, foot: 20.6, f: 4.45 }
/** Boxes from the top down: [y of the top, floors, x0, x1, z0, z1]. */
const F = DL.f, T1 = DL.top - 1, STEP = 1.75
export const BOXES = [[T1, 4], [T1 - 4 * F, 4], [T1 - 8 * F, 4], [T1 - 12 * F, 2]].map(([y, n], i) => ({ y1: y, y0: y - n * F, n, x0: 0, x1: 24.5 - STEP * (3 - i), z0: 0.9 * (3 - i), z1: DL.L }))
const N_GLASS = [0x2b6f8c, 0.65] as const, W_GLASS = [0x7d8f9a, 0.8] as const
/** Upright black joints on the north face, metres from the west end, per box (they shift from box to box). */
const joint = (i: number) => [6.6 + i * 0.95, 10 + i * 0.95, 13.4 + i * 0.95]
/** Two-floor terraces cut into the west face: [box, metres from the north end, width, floors below the box top]. */
const NOTCH = [[0, 13.6, 7.4, 1.6], [1, 12.6, 7, 1.7], [2, 13.6, 13, 1.7]] as const
const mass: Piece = (m, ctx, near) => within(m, DALLAS, () => {
  const lo = Math.min(foot(ctx, DALLAS, 0, 0), foot(ctx, DALLAS, 24.5, 0), foot(ctx, DALLAS, 0, DL.L), foot(ctx, DALLAS, 24.5, DL.L)) - 0.4, last = BOXES[3]
  BOXES.forEach((b, i) => {
    for (let s = 0; s < 4; s++) wall(m, b.x0, b.x1, b.z0, b.z1, s, L => {
      const west = s === 3, bays = Math.round(L / (west ? 1.5 : 1.42)); const G = west ? W_GLASS : N_GLASS; m.glass(G[0], G[1], 0.45, 11 + i * 4 + s, { rooms: ROOMS.office, spandrel: west ? 0.05 : 0.26, joints: 1 }); pane(m, 0, L, b.y0, b.y1, 0, 0, 0, bays, b.n)
      if (s === 2) { m.look({ col: 0x101316, rough: 0.5, age: 0.1 }); for (const x of joint(i)) pane(m, L - x - 0.13, L - x + 0.13, b.y0, b.y1, 0.04) }
      if (west) { m.look({ col: 0x14171a, rough: 0.8, age: 0.1 }); for (const x of [0, 1.5, 3]) pane(m, L * 0.53 + i * 1.5 + x, L * 0.53 + i * 1.5 + x + 0.75, b.y0, b.y1 - (i ? 0 : 0.6), 0.04); for (const [k, x, w, d] of NOTCH) if (k === i) { m.look({ col: 0x191b1d, rough: 0.9 }); pane(m, x, x + w, b.y1 - d * F - 0.7 * F, b.y1 - d * F, 0.05) } }
    })
    if (i) { const u = BOXES[i - 1]; m.look({ tex: TEX.granite_clad, col: 0x24272a, rough: 0.6 }); deck(m, u.x1, b.x1, b.z0, b.z1, b.y1); deck(m, 0, u.x1, b.z0, u.z0, b.y1) }
    m.look({ col: 0x15181b, rough: 0.45, metal: 0.5, age: 0.1 }); for (const s of near ? [0, 1, 2, 3] : [1, 2]) wall(m, b.x0, b.x1, b.z0, b.z1, s, L => m.box(L / 2, b.y1 - 0.16, 0.06, L + 0.1, 0.2, 0.16, 'nb'))
  })
  // ground floor: grey slab band, glass and shops behind
  m.look({ tex: TEX.concrete, col: 0x7e7f7d, rough: 0.8 }); for (let s = 0; s < 4; s++) wall(m, last.x0, last.x1, last.z0, last.z1, s, L => pane(m, 0, L, last.y0 - 0.9, last.y0)); deck(m, last.x0, last.x1, last.z0, last.z1, last.y0 - 0.9, false)
  for (let s = 0; s < 4; s++) wall(m, 0.4, 24.1, 1.6, DL.L - 0.4, s, L => { m.glass(0x33434c, 0.45, 0.9, 40 + s, { rooms: ROOMS.shop, spandrel: 0.05, joints: 2 }); pane(m, 0, L, lo, last.y0 - 0.9, 0, 0, 0, Math.round(L / 2.4), 2) })
  // roof: slab, parapet, dark core in the middle, screens
  m.look({ tex: TEX.concrete, col: 0xa7a59e, age: 0.6 }); deck(m, 0, BOXES[0].x1, BOXES[0].z0, DL.L, T1); m.look({ col: 0x23282d, rough: 0.5, metal: 0.4 }); for (let s = 0; s < 4; s++) wall(m, 0, BOXES[0].x1, BOXES[0].z0, DL.L, s, L => m.box(L / 2, T1, -0.12, L, 1, 0.24, 'b'))
  m.look({ tex: TEX.acp_panel, col: 0x55524f, rough: 0.7, age: 0.4 }); m.box(7.4, T1, 26, 9.5, 5.4, 17); m.box(14.8, T1, 30, 5, 4, 8)
  // sign on the roof edge: white letters on a dark blue plate, towards the junction; it stands over the NW end of the north face
  m.look({ col: 0x24405a, rough: 0.5, age: 0.2 }); m.push().move(18.4 - 0.4, T1 + 1.1, BOXES[0].z0 + 0.7).turn(180); m.box(8.9, 0, 0, 15.6, 2.5, 0.3, ''); m.look({ col: 0xf4f6f6, glow: 1, rough: 0.5, age: 0 }); if (near) { const w = wordsWidth('DALLAS CENTER', 1.25, 0.2); words(m, 'DALLAS CENTER', 8.9 - w / 2, 0.62, 0.17, 1.25, { w: 0.2, d: 0.08 }) } else pane(m, 3, 14.8, 0.8, 1.7, 0.17); m.pop()
})
/** Mullions, open sashes, terraces, louvre slots, names behind the glass, LED lines in the black joints. */
const facade: Piece = m => within(m, DALLAS, () => {
  BOXES.forEach((b, i) => {
    // north and east: the storey grid of the photo: a rail at the sill and one at the ceiling, posts that shift by half a pane above it
    for (const s of [1, 2]) wall(m, b.x0, b.x1, b.z0, b.z1, s, L => { m.look({ col: 0x1a2a33, rough: 0.45, metal: 0.5, age: 0.1 }); for (let k = 0; k < b.n; k++) for (const v of [0.02, 0.27, 0.78]) m.box(L / 2, b.y0 + (k + v) * F - 0.03, 0.02, L, 0.055, 0.07, 'nbew'); const n = Math.round(L / 1.42); if (s === 2) for (let j = 1; j < n; j++) for (let k = 0; k < b.n; k++) { const o = rnd(j * 7.1 + k * 3.3 + i) < 0.5 ? 0.5 : 0; pane(m, (j + o) * L / n - 0.028, (j + o) * L / n + 0.028, b.y0 + (k + 0.27) * F, b.y0 + (k + 1.02) * F, 0.045) } })
    wall(m, b.x0, b.x1, b.z0, b.z1, 2, L => { m.look({ col: 0xffd9b0, glow: 0.9, rough: 0.5, age: 0 }); for (const x of joint(i)) pane(m, L - x - 0.035, L - x + 0.035, b.y0 + 0.2, b.y1 - 0.2, 0.06) })
    wall(m, b.x0, b.x1, b.z0, b.z1, 3, L => {
      m.look({ col: 0x39424a, rough: 0.5, metal: 0.4 }); for (let k = 0; k < b.n * 3; k++) pane(m, 0, L, b.y0 + k * F / 3 - 0.02, b.y0 + k * F / 3 + 0.02, 0.012)
      m.look({ col: 0x0f1114, rough: 0.6 }); for (const x of [0, 1.5, 3]) for (const e of [0, 0.75]) m.box(L * 0.53 + i * 1.5 + x + e, b.y0, 0.1, 0.07, b.y1 - b.y0 - (i ? 0 : 0.6), 0.2, 'tb')
      m.look({ col: 0x20282e, rough: 0.35, metal: 0.4 }); for (let q = 0; q < 6; q++) { const x = Math.round(6 + rnd(q * 5 + i * 31) * (L - 12)) , y = b.y0 + (Math.floor(rnd(q * 9 + i) * b.n) + 0.34) * F; m.quad([x, y, 0.55], [x + 1.45, y, 0.55], [x + 1.45, y + 1.35, 0.03], [x, y + 1.35, 0.03]); m.tri(m.v(x, y, 0.02, -1, 0, 0, 0, 0), m.v(x, y, 0.55, -1, 0, 0, 0, 0), m.v(x, y + 1.35, 0.03, -1, 0, 0, 0, 0)) }
      for (const [k, x, w, d] of NOTCH) if (k === i) { const y1 = b.y1 - d * F, y0 = y1 - 0.7 * F; m.look({ col: 0x29486b, rough: 0.5 }); m.box(x + w - 0.1, y0, 0.08, 0.2, y1 - y0, 0.2, 'n'); m.look({ col: 0xb7b0a2, rough: 0.8, glow: 0.15 }); pane(m, x + 0.4, x + w - 0.4, y1 - 0.9, y1 - 0.15, 0.07); m.look({ col: 0x9fb4b8, metal: 0.6, rough: 0.3 }); m.box(x + w / 2, y0 + 1.1, 0.12, w, 0.06, 0.06, 'n') }
    })
  })
  // names of tenants seen behind the glass: invented firms
  const say = (i: number, x: number, k: number, t: string, h: number, col = 0xe8f0f2) => wall(m, 0, BOXES[i].x1, BOXES[i].z0, DL.L, 2, () => { m.look({ col, glow: 0.8, rough: 0.5, age: 0 }); words(m, t, x, BOXES[i].y0 + k * F, 0.1, h, { w: 0.18 }) })
  say(0, 14.2, 3.05, 'velga', 1.1); say(0, 12.6, 1.3, 'NIRVAHA', 0.62, 0xb9bdf0); say(1, 1.6, 1.3, 'TARANGAM', 0.8); say(2, 6.4, 0.35, 'Relica Bay', 0.6); say(3, 2.6, 0.3, 'INDRAVALI', 0.55); say(3, 20, 0.35, 'PINCHA', 0.75)
})
/** Entrance side to the north, forecourt, roof plant (aerial 12). */
const ground: Piece = (m, ctx) => within(m, DALLAS, () => {
  const g = (x: number, z: number) => foot(ctx, DALLAS, x, z), y1 = BOXES[3].y0 - 0.9
  m.look({ tex: TEX.granite_clad, col: 0x8d8b86, rough: 0.6 }); floor(m, ctx, DALLAS, -1, 25, -8, 1.6, 3); floor(m, ctx, DALLAS, -4, 0.4, 1.6, 73, 4)
  // restaurant on the ground floor at the N side: red letters on a dark board. The real one is not in OpenStreetMap, so the name is invented
  wall(m, 0, 24.5, 0, DL.L, 2, L => { m.look({ col: 0x26292c, rough: 0.6 }); m.box(L / 2, y1 - 1.7, 0.2, L, 1.7, 0.3, 'n'); m.look({ col: 0xe0262a, glow: 1, rough: 0.4, age: 0 }); words(m, 'Chinta Tap', 4, y1 - 1.35, 0.37, 1.05, { w: 0.24, d: 0.08 }) })
  m.look({ tex: TEX.granite_clad, col: 0x3c3f41, rough: 0.5 }); for (let i = 0; i <= 4; i++) m.box(0.6 + i * 5.8, g(0.6 + i * 5.8, 1) - 0.3, 0.9, 0.8, y1 - g(0.6 + i * 5.8, 1) + 0.3, 0.8, 'tb'); for (let i = 1; i <= 9; i++) for (const x of [0.4, 24.1]) m.box(x, g(x, i * 7.6) - 0.3, i * 7.6, 0.8, y1 - g(x, i * 7.6) + 0.3, 0.8, 'tb')
  // canopy over the door, guard's cabin
  m.look({ col: 0x2c3033, rough: 0.5, metal: 0.4 }); m.box(18, g(18, -3) + 3.9, -2.4, 8, 0.3, 5.2); for (const x of [14.4, 21.6]) m.box(x, g(x, -4.6) - 0.2, -4.6, 0.25, 4.1, 0.25, 'tb')
  m.look({ tex: TEX.acp_panel, col: 0xc7c8c4, rough: 0.6 }); m.box(-1.5, g(-1.5, -6) - 0.2, -6, 2.2, 2.7, 1.8); m.glass(0x36454c, 0.4, 0.9, 1, { rooms: ROOMS.shop, spandrel: 0 }); pane(m, -2.3, -0.7, g(-1.5, -6) + 0.9, g(-1.5, -6) + 2, -5.09, 0, 0, 2, 1); m.look({ col: 0x44484a, rough: 0.6 }); m.box(-1.5, g(-1.5, -6) + 2.5, -6, 2.7, 0.14, 2.3)
})
const plant: Piece = m => within(m, DALLAS, () => {
  const y = T1; m.look({ tex: TEX.galvanised, col: 0xb7b9b7, rough: 0.6, metal: 0.4, age: 0.5 }); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) unit(m, 3.6 + r * 5.4, y + 1.1, 6.4 + i * 2.3)
  m.look({ col: 0x6a6c6d, rough: 0.6, metal: 0.4 }); for (let r = 0; r < 3; r++) for (const e of [-1, 1]) m.box(3.6 + r * 5.4 + e, y + 0.9, 12.2, 0.14, 0.18, 14.5); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) for (const e of [-1, 1]) m.box(3.6 + r * 5.4 + e, y, 5.6 + i * 4.4, 0.14, 0.95, 0.14, 'tb')
  m.look({ col: 0x2f66a5, rough: 0.6, age: 0.4 }); for (const z of [21.5, 25, 28.5, 32]) m.lathe(5, y + 5.4, z, [[1.1, 0], [1.1, 1.6], [0.5, 2], [0.01, 2.05]], 12)
  m.look({ tex: TEX.footpath_tile, col: 0x8d8b85 }); deck(m, 1, 18.6, 40, 72, y + 0.03); m.look({ col: 0x6d6f70, rough: 0.6, metal: 0.4 }); for (let i = 0; i < 4; i++) for (const x of [2, 17.6]) m.box(x, y, 42 + i * 9, 0.16, 3, 0.16, 'tb'); for (const x of [2, 17.6]) m.box(x, y + 3, 55.5, 0.16, 0.2, 27.5); for (let i = 0; i < 10; i++) m.box(9.8, y + 3.2, 42 + i * 3, 16, 0.12, 0.1)
})
const unit = (m: Mesher, x: number, y: number, z: number) => { m.box(x, y, z, 2.4, 1.7, 1.7); m.lathe(x, y + 1.7, z, [[0.6, 0], [0.6, 0.16], [0.02, 0.1]], 8) }
export const DALLAS_MASS: readonly Piece[] = [mass]
export const DALLAS_NEAR: readonly Piece[] = [mass, facade, plant]
export const DALLAS_CLOSE: readonly Piece[] = [ground]
