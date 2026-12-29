import { BUCKET, type Mesher, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { words, wordsWidth } from '../../build/letters'
import { deck, floor, foot, HUB, type P, pane, type Piece, turned, wall, within } from './frame'
/**
 * What a rider meets at the foot of T-Hub: pavilion under the south-west overhang, lawn and planted bank towards Knowledge City Road, guard house, planters and striped cobbles along the drive,
 * the paved court under the north-east overhang, substation at the south corner, fences, and the planted strips of the car park. Frame `hub`.
 * Lawn, bank, cabins, substation and strips were placed with the solved camera of aerial 01 (+-3 m; dossier 10). The pavilion, the north-west door and the ramp's cover are known from night
 * drone pictures only. guess: their exact size and place, the length of the planters, single lamps, the line of the fences (they follow the mapped plot).
 */
/** Drive round the building (OSM, 4.8 m wide): nothing of ours lies on it. */
const LANE: readonly P[] = [[-93.1, 39.1], [-29.7, 34.3], [33, 30.2], [57.3, 6.3], [48, -31.9], [-13, -31.9], [-67, -30]]
export const onLane = (x: number, z: number, d = 2.9) => { for (let i = 1; i < LANE.length; i++) { const [a, b] = LANE[i - 1], [c, e] = LANE[i], u = c - a, v = e - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v))); if (Math.hypot(x - a - u * t, z - b - v * t) < d) return true } return false }
export const PAV = { x0: -37, x1: -28.6, z0: -7, z1: 16, h: 4.3 }, RAMP = { x0: -43, x1: -25, z0: -19.4, z1: -16, h: 2.6 }, DOOR = { x0: -10, x1: 1, z0: -15.4, z1: -11.6, h: 3.5 }
/** Small houses: middle, size, height, wall and roof colour. Aerial 01. */
export const CABINS = [
  { x: -58.8, z: -23, w: 5.6, d: 5, h: 2.9, wall: 0xe4e1d9, roof: 0xb9b8b3 }, { x: -56.6, z: 30, w: 6, d: 4.8, h: 2.9, wall: 0xdedbd2, roof: 0x9d9c98 }, { x: -45, z: 29, w: 3.4, d: 2.6, h: 2.5, wall: 0xe6e5e1, roof: 0xdad9d5 },
  { x: -58.5, z: -78.2, w: 6, d: 5, h: 2.8, wall: 0xd3d0c8, roof: 0x9b9d9d }, { x: -66.2, z: -59.4, w: 2.8, d: 2.4, h: 2.5, wall: 0x3f83b8, roof: 0x5a9fd0 },
] as const
export const LAWN = { x0: -58, x1: -47.4, z0: -16.4, z1: 14.4 }, BANK = { x0: -67.4, x1: -59.4, z0: -19.6, z1: 20 }, YARD = { x0: -54.6, x1: -37, z0: 41.4, z1: 49 }
/** Planters with pointed ends along the drive, [from, to]; and the rows of the car park. */
export const PLANTERS: readonly P[] = [[-44, -29], [-26, -13], [4, 16], [19, 31], [34, 45]], PZ: P = [-25, -21.8]
/** Eight planted strips (counted in aerial 25, places from its solved camera, +-1.5 m); three of them carry a cross piece at both ends. */
export const ROWS = [-48, -32.5, -15.5, 1, 18.3, 35.9, 50.4, 58.6], ROW = { z0: -86, z1: -52, w: 0.95, head: 5.8, hw: 1.7 }, HEADS = [1, 3, 5]
const FENCES: readonly (readonly P[])[] = [[[-36, 41], [76, 41], [76, -42]]]
const PALE = { tex: TEX.plaster_clean, col: 0xe2dfd8, rough: 0.7, age: 0.25 }, DARK = { tex: TEX.granite_clad, col: 0x2c3034, rough: 0.4, age: 0.2 }, POST = { col: 0x1f2326, rough: 0.5, metal: 0.6, age: 0.2 }, WARM = { col: 0xfff0d2, glow: 1, rough: 0.5, age: 0 }
const low = (ctx: Ctx, x0: number, x1: number, z0: number, z1: number) => { const q = [foot(ctx, HUB, x0, z0), foot(ctx, HUB, x1, z0), foot(ctx, HUB, x1, z1), foot(ctx, HUB, x0, z1)]; return [Math.min(...q), Math.max(...q)] }
/** Glass box under the overhang with a flat pale roof standing out, two bank boards on its edge (the banks are invented). */
const pavilion: Piece = (m, ctx) => within(m, HUB, () => {
  const { x0, x1, z0, z1, h } = PAV, [g, G] = low(ctx, x0, x1, z0, z1), t = G + h
  m.look(DARK); m.box((x0 + x1) / 2, g - 0.3, (z0 + z1) / 2, x1 - x0 + 0.3, G - g + 0.42, z1 - z0 + 0.3, 'bt')
  for (const s of [0, 2, 3]) wall(m, x0, x1, z0, z1, s, L => {
    const n = Math.round(L / 1.9); m.glass(0x51676a, 0.45, 0.85, 5 + s, { rooms: ROOMS.lobby, spandrel: 0, joints: 1 }); pane(m, 0, L, G + 0.1, t, 0, 0, 0, n, 1)
    m.look(POST); for (let i = 0; i <= n; i++) m.box(Math.min(L - 0.04, Math.max(0.04, i * L / n)), G + 0.1, 0.03, 0.07, h - 0.1, 0.1, 'ntb'); m.box(L / 2, G + 2.5, 0.03, L, 0.07, 0.09, 'new')
    if (s === 3) { m.look({ col: 0xc9cccd, rough: 0.35, metal: 0.8, age: 0.1 }); for (const x of [10.9, 12.1]) m.box(x, G + 0.95, 0.12, 0.04, 1.1, 0.05, 'n') } // pull handles of the door
  })
  m.look(PALE); m.box((x0 + x1) / 2 - 0.8, t, (z0 + z1) / 2, x1 - x0 + 1.8, 0.32, z1 - z0 + 2.4, '')
  m.push().move(x0 - 1.7, 0, z0).turn(90)
  for (const [a, b, col, name] of [[0.4, 9.6, 0xd9702a, 'VELUGU BANK'], [13.2, 22.4, 0x1f3566, 'GUTTALA CO-OP BANK']] as const) { // guess: names invented here; not looked up this round
    m.look({ col, rough: 0.45, glow: 0.5, age: 0.15 }); m.box((a + b) / 2, t - 0.74, -0.06, b - a, 1, 0.2, ''); m.look({ col: 0xf6f4ee, glow: 0.9, rough: 0.5, age: 0.05 }); const w = wordsWidth(name, 0.5, 0.2); words(m, name, (a + b) / 2 - w / 2, t - 0.5, 0.05, 0.5, { w: 0.2, d: 0.04 })
  }
  m.pop()
  // red and grey paving before the door
  m.look({ tex: TEX.paver_zigzag, col: 0x9c4a3f, rough: 0.85 }); floor(m, ctx, HUB, -45, x0 - 0.2, 0, 9, 3); m.look({ tex: TEX.paver_zigzag, col: 0x9a9a97, rough: 0.85 }); floor(m, ctx, HUB, -45, x0 - 0.2, -7, 0, 3.5); floor(m, ctx, HUB, -45, x0 - 0.2, 9, 16, 3.5)
})
/** Flat slatted roof on eight posts at the gate of the basement ramp, brown-grey, open at the sides (aerial 26; the switch room of aerial 01 is this roof). */
export const CANOPY = { x0: -64.6, x1: -56, z0: 43.6, z1: 52.6, h: 4.7 }
const canopy: Piece = (m, ctx) => within(m, HUB, () => {
  const { x0, x1, z0, z1, h } = CANOPY, t = low(ctx, x0, x1, z0, z1)[1] + h; m.look({ col: 0x6d675e, rough: 0.6, metal: 0.3, age: 0.4 })
  for (const x of [x0 + 0.4, x1 - 0.4]) { for (let k = 0; k < 4; k++) { const z = z0 + 0.4 + k * (z1 - z0 - 0.8) / 3; m.box(x, foot(ctx, HUB, x, z) - 0.2, z, 0.22, t - foot(ctx, HUB, x, z) + 0.2, 0.22, 'tb') } m.box(x, t, (z0 + z1) / 2, 0.2, 0.3, z1 - z0) }
  m.look({ col: 0x8b8377, rough: 0.7, age: 0.5 }); for (let k = 0; k < 26; k++) m.box((x0 + x1) / 2, t + 0.3, z0 + 0.17 + k * (z1 - z0 - 0.34) / 25, x1 - x0, 0.12, 0.2, '')
})
const cabin = (i: number): Piece => (m, ctx) => within(m, HUB, () => {
  const { x, z, w, d, h, wall: c, roof } = CABINS[i], x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, [g, G] = low(ctx, x0, x1, z0, z1), t = G + h
  for (let s = 0; s < 4; s++) wall(m, x0, x1, z0, z1, s, L => {
    m.look(i === 4 ? { tex: TEX.corrugated, col: c, rough: 0.55, metal: 0.3, age: 0.4 } : { tex: TEX.plaster_clean, col: c, rough: 0.8, age: 0.45 }); pane(m, 0, L, g - 0.3, t)
    m.look({ col: 0x3a4045, rough: 0.5, age: 0.3 }); if (s === (i === 1 ? 2 : i === 2 ? 1 : 3)) m.box(L * 0.3, G, 0.02, 0.95, 2.1, 0.06, 'nb') // door
    if (i !== 2) { m.look({ col: 0xeceae4, rough: 0.6 }); m.box(L * 0.7, G + 0.95, 0.02, 1.34, 1.14, 0.08, 'n'); m.glass(0x27343a, 0.55, 0.6, i, { rooms: ROOMS.dark, joints: 0 }); pane(m, L * 0.7 - 0.6, L * 0.7 + 0.6, G + 1.02, G + 2.02, 0.07) }
    else { m.look({ col: 0x6a6d6c, rough: 0.8 }); for (let k = 0; k < 7; k++) m.box(L * 0.62, G + 2.1 + k * 0.12, 0.03, L * 0.4, 0.05, 0.1, 'n') } // slats of the switch room
  })
  m.look({ tex: TEX.concrete, col: roof, rough: 0.9, age: 0.55 }); m.box(x, t, z, w + 0.8, 0.2, d + 0.8, '')
})
/** Door on the north-west side with its canopy, and the long pale cover of the ramp to the basement. */
const north: Piece = (m, ctx) => within(m, HUB, () => {
  { const { x0, x1, z0, z1, h } = DOOR, [g, G] = low(ctx, x0, x1, z0, z1); for (const s of [1, 2, 3]) wall(m, x0, x1, z0, z1, s, L => { const n = Math.max(2, Math.round(L / 1.8)); m.glass(0x3f5557, 0.5, 0.85, 3 + s, { rooms: ROOMS.lobby, spandrel: 0, joints: 1 }); pane(m, 0, L, g - 0.1, G + h, 0, 0, 0, n, 1); m.look(POST); for (let i = 0; i <= n; i++) m.box(Math.min(L - 0.04, Math.max(0.04, i * L / n)), g - 0.1, 0.03, 0.07, G + h - g + 0.1, 0.1, 'ntb') })
    m.look({ col: 0x34383a, rough: 0.45, metal: 0.5, age: 0.2 }); m.box((x0 + x1) / 2, G + h, (z0 + z1) / 2 - 1.1, x1 - x0 + 2.4, 0.3, z1 - z0 + 2.2, ''); m.look(WARM); for (let i = 0; i < 5; i++) deck(m, x0 + 0.8 + i * 2.3, x0 + 1 + i * 2.3, z0 - 1.4, z0 - 1.2, G + h - 0.01, false) }
  { const { x0, x1, z0, z1, h } = RAMP, [g, G] = low(ctx, x0, x1, z0, z1), t = G + h; for (const s of [0, 1, 2, 3]) wall(m, x0, x1, z0, z1, s, L => { m.look({ tex: TEX.acp_panel, col: 0xd6d4cd, rough: 0.6, metal: 0.1, bump: 0.3, age: 0.3 }); pane(m, 0, L, g - 0.3, t); if (s === 3) { m.look({ col: 0x15181a, rough: 0.9, age: 0 }); pane(m, 0.35, L - 0.35, G, t - 0.4, 0.015); m.look({ tex: TEX.shutter, col: 0x8f9294, metal: 0.4 }); pane(m, 0.35, L - 0.35, G + 1.5, t - 0.4, 0.03) } })
    m.look(PALE); m.box((x0 + x1) / 2, t, (z0 + z1) / 2, x1 - x0 + 0.3, 0.14, z1 - z0 + 0.3, '') }
})
/** Lawn before the south-west wall, planted bank along the road, planters, striped cobbles, court under the north-east overhang. The green itself is real plants (data/dossier/clear/t-hub.json). */
const beds: Piece = (m, ctx) => within(m, HUB, () => {
  m.look({ tex: TEX.soil_red, col: 0x9a7660, rough: 0.95 }); floor(m, ctx, HUB, LAWN.x0, LAWN.x1, LAWN.z0, 5.4, 2, 0.02); m.look({ tex: TEX.lawn }); floor(m, ctx, HUB, LAWN.x0, LAWN.x1, 5.4, LAWN.z1, 2, 0.02); m.look({ tex: TEX.lawn }); floor(m, ctx, HUB, BANK.x0, BANK.x1, BANK.z0, BANK.z1, 2, 0.02)
  m.look({ tex: TEX.kerb_granite, col: 0xc4c1ba, rough: 0.8, age: 0.35 })
  const edge = (x0: number, z0: number, x1: number, z1: number) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 4), a = Math.atan2(z1 - z0, x1 - x0) * 180 / Math.PI; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; m.push().move(x, foot(ctx, HUB, x, z), z).turn(a).box(0, -0.25, 0, L / n, 0.38, 0.14, 'bew').pop() } }
  for (const b of [LAWN, BANK]) { edge(b.x0, b.z0, b.x1, b.z0); edge(b.x1, b.z0, b.x1, b.z1); edge(b.x1, b.z1, b.x0, b.z1); edge(b.x0, b.z1, b.x0, b.z0) }
  for (const [a, b] of PLANTERS) {
    const [z0, z1] = PZ, [g, G] = low(ctx, a, b, z0, z1), zm = (z0 + z1) / 2, ring = (d: number): P[] => [[a + d * 1.3, zm], [a + 1.5, z1 - d], [b - 1.5, z1 - d], [b - d * 1.3, zm], [b - 1.5, z0 + d], [a + 1.5, z0 + d]]
    m.look(DARK); m.prism(turned(ring(0)), g - 0.2, G + 0.42); m.look({ tex: TEX.soil_red, col: 0x7d5a42, rough: 0.95 }); m.cap(turned(ring(0.22)), G + 0.45)
  }
  const stripes = (x0: number, x1: number, z0: number, z1: number, along: boolean) => { for (const k of [0, 1]) { m.look({ tex: TEX.paver_zigzag, col: k ? 0x6f7070 : 0xbdbab3, rough: 0.85 }); floor(m, ctx, HUB, x0, x1, z0, z1, 1.5, 0.02, (x, z) => (Math.floor(along ? (x - x0) / 1.5 : (z - z0) / 1.5) & 1) !== k || onLane(x, z)) } }
  stripes(-46, 47, -27.8, -26.3, true); stripes(50.2, 53.2, -21, 9, false)
  m.look({ tex: TEX.footpath_tile, col: 0xc2c1bc, rough: 0.7, age: 0.2 }); floor(m, ctx, HUB, 25.6, 50, -20.4, 26, 2.4, 0.02, (x, z) => onLane(x, z, 3.4))
  // small dark door in the glass of the north-east side, trough along the foot
  const y = foot(ctx, HUB, 25.4, 4); m.look({ col: 0x101315, rough: 0.4, metal: 0.4, age: 0.1 }); m.box(25.25, y, 4, 0.3, 2.25, 1.15, 'wb'); m.look(DARK); for (const [a, b] of [[-11, 2.4], [5.6, 19]]) m.box(26.2, foot(ctx, HUB, 26.2, (a + b) / 2) - 0.2, (a + b) / 2, 0.9, 0.55, b - a, 'b')
})
/** Open-air transformers behind a bar fence at the south corner: grey portal of steel about 8 m high (dossier 7). */
const substation: Piece = (m, ctx) => within(m, HUB, () => {
  const { x0, x1, z0, z1 } = YARD, g = (x: number, z: number) => foot(ctx, HUB, x, z), S = { col: 0x9a9d9e, rough: 0.5, metal: 0.6, age: 0.4 }, y = g((x0 + x1) / 2, (z0 + z1) / 2)
  m.look({ tex: TEX.dust_gravel, col: 0xa7a29a }); floor(m, ctx, HUB, x0, x1, z0, z1, 4)
  m.look(S); for (const x of [-52.6, -45.8, -39]) { for (const z of [43, 47.4]) m.bar([x, y - 0.4, z], [x, y + 8, z], 0.1, 0.08, 6); m.box(x, y + 7.7, 45.2, 0.16, 0.2, 4.6, '') } for (const z of [43, 47.4]) for (const h of [5.4, 7.8]) m.box(-45.8, y + h, z, 13.8, 0.18, 0.14, '')
  m.look({ col: 0x7b3b2c, rough: 0.35, age: 0.2 }); for (let i = 0; i < 9; i++) for (const z of [43, 47.4]) m.lathe(-51.4 + i * 1.4, y + 4.85, z, [[0.03, 0], [0.09, 0.08], [0.05, 0.16], [0.09, 0.24], [0.05, 0.32], [0.09, 0.4], [0.03, 0.55]], 6)
  for (const x of [-49.4, -42.2]) {
    m.look({ tex: TEX.concrete, col: 0xa8a59e, age: 0.5 }); m.box(x, y - 0.4, 45.2, 3.6, 0.7, 2.6); m.look({ col: 0x8d9694, rough: 0.55, metal: 0.3, age: 0.45 }); m.box(x, y + 0.3, 45.2, 2.3, 1.9, 1.2, 'b'); for (const s of [-1, 1]) for (let k = 0; k < 7; k++) m.box(x - 0.9 + k * 0.3, y + 0.55, 45.2 + s * 0.9, 0.05, 1.4, 0.55, 'b')
    m.push().move(x - 1, y + 2.75, 45.2).roll(-90).lathe(0, 0, 0, [[0, 0], [0.26, 0], [0.26, 1.9], [0, 1.9]], 10).pop(); m.look({ col: 0x7b3b2c, rough: 0.35 }); for (const k of [-0.6, 0, 0.6]) m.lathe(x + k, y + 2.2, 44.8, [[0.06, 0], [0.1, 0.1], [0.06, 0.2], [0.1, 0.3], [0.04, 0.6]], 6)
  }
  m.look({ col: 0xe6e5e0, rough: 0.6, age: 0.4 }); for (const x of [-54, -46]) m.box(x + 0.6, g(x, 42.4) - 0.1, 42.3, 1.6, 1.9, 0.7)
  bars(m, ctx, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 2.2)
})
/** Fence of black upright bars along points of the frame. */
function bars(m: Mesher, ctx: Ctx, p: readonly P[], h: number) {
  for (let k = 1; k < p.length; k++) { const [a, b] = [p[k - 1], p[k]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 3), q = (i: number) => { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; return [x, foot(ctx, HUB, x, z), z] as const }
    m.look({ tex: PATTERN.bars, col: 0x1f2326, pitch: 0.13, fill: 0.17, rough: 0.6 }, BUCKET.CUT); for (let i = 0; i < n; i++) { const A = q(i), B = q(i + 1); m.quad([A[0], A[1] + 0.12, A[2]], [B[0], B[1] + 0.12, B[2]], [B[0], B[1] + h, B[2]], [A[0], A[1] + h, A[2]], L * i / n, 0, L * (i + 1) / n, h) }
    m.look(POST); for (let i = 0; i <= n; i++) { const A = q(i); m.box(A[0], A[1] - 0.2, A[2], 0.07, h + 0.3, 0.07, 'b') } for (let i = 0; i < n; i++) { const A = q(i), B = q(i + 1); for (const o of [0.14, h - 0.06]) m.bar([A[0], A[1] + o, A[2]], [B[0], B[1] + o, B[2]], 0.025, 0.025, 4) } }
}
const fences: Piece = (m, ctx) => within(m, HUB, () => { for (const f of FENCES) bars(m, ctx, f, 2) })
export const POSTS: readonly P[] = [[-27.5, -23.4], [2.4, -23.4], [17.5, -23.4], [32.5, -23.4], [46.6, -23.4], [-46, -9], [-46, 18.6]], STICKS: readonly P[] = [[66, -16], [66, -6], [66, 4], [66, 14]]
/** Slim posts with two short arms, light sticks on the north-east lawn, black posts in the car park. */
const lights: Piece = (m, ctx) => within(m, HUB, () => {
  for (const [x, z] of POSTS) { const y = foot(ctx, HUB, x, z); m.look(POST); m.bar([x, y - 0.2, z], [x, y + 4.8, z], 0.055, 0.04, 6); m.box(x, y + 4.7, z, 1.5, 0.06, 0.12, ''); m.look(WARM); for (const s of [-0.55, 0.55]) deck(m, x + s - 0.16, x + s + 0.16, z - 0.05, z + 0.05, y + 4.69, false) }
  m.look({ tex: TEX.lawn }); floor(m, ctx, HUB, 61, 72, -22, 22, 4, 0.02, (x, z) => onLane(x, z, 3.2)); for (const [x, z] of STICKS) { const y = foot(ctx, HUB, x, z); m.look(POST); m.box(x, y - 0.2, z, 0.14, 0.7, 0.14, 'b'); m.look({ col: 0xf2f4ff, glow: 1, rough: 0.4, age: 0 }); m.box(x, y + 0.5, z, 0.1, 2.7, 0.1, 'b') }
  for (const x of ROWS) { const y = foot(ctx, HUB, x, -69); m.look(POST); m.bar([x, y - 0.1, -69], [x, y + 5, -69], 0.06, 0.05, 6); m.bar([x, y + 5, -69], [x + 1.3, y + 5.35, -69], 0.045, 0.045, 5); m.look(WARM); deck(m, x + 0.9, x + 1.3, -69.07, -68.93, y + 5.2, false) }
})
/** One planted strip of the car park: T-shaped head, kerb in blocks of green and white half a metre long, as on the roads of this quarter. */
const row = (i: number): Piece => (m, ctx) => within(m, HUB, () => {
  const x = ROWS[i], { z0, z1, w, head: H, hw } = ROW, T = HEADS.includes(i), a0 = z0 + hw, a1 = z1 - hw, g = (a: number, b: number) => foot(ctx, HUB, a, b)
  const p: P[] = T ? [[x - H, z0], [x + H, z0], [x + H, a0], [x + w, a0], [x + w, a1], [x + H, a1], [x + H, z1], [x - H, z1], [x - H, a1], [x - w, a1], [x - w, a0], [x - H, a0]] : [[x - w, z0], [x + w, z0], [x + w, z1], [x - w, z1]]
  m.look({ tex: TEX.soil_red, col: 0x8a6b50, rough: 0.95 }); floor(m, ctx, HUB, x - w + 0.15, x + w - 0.15, z0 + 0.15, z1 - 0.15, 4, 0.04); if (T) for (const [a, b] of [[z0, a0], [a1, z1]]) for (const [u, v] of [[x - H + 0.15, x - w + 0.15], [x + w - 0.15, x + H - 0.15]]) floor(m, ctx, HUB, u, v, a + 0.15, b - 0.15, 4, 0.04)
  for (const c of [0, 1]) { m.look({ col: c ? 0x44704f : 0xc8c1be, rough: 0.75, age: 0.45 }); for (let k = 0; k < p.length; k++) { const [a, b] = [p[k], p[(k + 1) % p.length]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.5), u = (b[0] - a[0]) / L, v = (b[1] - a[1]) / L
    for (let j = c; j < n; j += 2) { const s = j * L / n, e = (j + 1) * L / n, q = (t: number, o: number, h: number) => { const X = a[0] + u * t, Z = a[1] + v * t; return [X - v * o, g(X, Z) + h, Z + u * o] as [number, number, number] }; m.quad(q(e, 0, -0.1), q(s, 0, -0.1), q(s, 0, 0.16), q(e, 0, 0.16)); m.quad(q(e, 0, 0.16), q(s, 0, 0.16), q(s, 0.16, 0.16), q(e, 0.16, 0.16)) } } }
})
export const HUBSITE_NEAR: readonly Piece[] = [pavilion, north, canopy, ...CABINS.map((_, i) => cabin(i))]
export const HUBSITE_CLOSE: readonly Piece[] = [beds, substation, fences, lights, ...ROWS.map((_, i) => row(i))]
export { FENCES }
