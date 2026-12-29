import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { words } from '../../build/letters'
import { CREAM, PALE, TILE } from './abhra'
import { face, G0, G1, gate, on, type P, pt, top, under } from './frame'
/**
 * Main gate of My Home Abhra on Inorbit Mall Road: three lanes under a gatehouse with two tiers of pale red tile roofs, beige piers, white ornate gates, islands with palms and clipped shrubs,
 * the red EXIT board (street frame of December 2020 and aerial view). x along the kerb, middle lane at 0; z towards the road, 0 = middle of the carriageway.
 */
type M = Mesher
export const Z = -14.6, PIERS = [-10.2, -3.4, 3.4, 10.2], H = 4.6
const STONE = { tex: TEX.granite_clad, col: 0xb9ad9b, rough: 0.8, age: 0.4 }, ROOF = { ...TILE, col: 0xb9705a }
const g = (ctx: Ctx, x: number, z: number) => { const p = gate(x, z); return ctx.ground.base(p[0], p[1]) }
const here = (m: M, f: () => void) => on(m, G0, G1, f)
/** Hipped roof on its eaves. */
function hip(m: M, x: number, y: number, z: number, w: number, d: number, rise: number, ridge: number) {
  const a = w / 2, b = d / 2, r = ridge / 2, H1 = y + rise; m.look(ROOF); m.quad([x - a, y, z + b], [x + a, y, z + b], [x + r, H1, z + 0.05], [x - r, H1, z + 0.05]); m.quad([x + a, y, z - b], [x - a, y, z - b], [x - r, H1, z - 0.05], [x + r, H1, z - 0.05]); m.quad([x + a, y, z + b], [x + a, y, z - b], [x + r, H1, z - 0.05], [x + r, H1, z + 0.05]); m.quad([x - a, y, z - b], [x - a, y, z + b], [x - r, H1, z + 0.05], [x - r, H1, z - 0.05]); m.look(PALE); under(m, x - a, x + a, z - b, z + b, y - 0.22); face(m, x - a, x + a, y - 0.22, y, z + b); m.quad([x + a, y - 0.22, z - b], [x - a, y - 0.22, z - b], [x - a, y, z - b], [x + a, y, z - b])
  m.quad([x + a, y - 0.22, z + b], [x + a, y - 0.22, z - b], [x + a, y, z - b], [x + a, y, z + b]); m.quad([x - a, y - 0.22, z - b], [x - a, y - 0.22, z + b], [x - a, y, z + b], [x - a, y, z - b])
}
export const house = (m: M, ctx: Ctx) => here(m, () => {
  const y = g(ctx, 0, Z), T = y + H
  m.look(STONE); for (const x of PIERS) { m.box(x, y - 0.4, Z, 1.3, H + 0.4, 1.5, 'tb'); m.look(PALE); m.box(x, T - 0.35, Z, 1.6, 0.35, 1.8, ''); m.look(STONE) }
  m.look(CREAM); m.box(0, T, Z, 22, 0.75, 3.4, ''); hip(m, -6.8, T + 0.75, Z, 8, 5.4, 1.6, 3.6); hip(m, 6.8, T + 0.75, Z, 8, 5.4, 1.6, 3.6)
  m.look(CREAM); m.box(0, T + 0.75, Z, 5.4, 1.5, 3.2); hip(m, 0, T + 2.25, Z, 7.2, 5.2, 1.5, 3); m.box(0, T + 3.4, Z, 2.4, 1, 2); hip(m, 0, T + 4.4, Z, 4, 3.6, 1.3, 0.6)
})
export const leaves = (m: M, ctx: Ctx) => here(m, () => {
  const y = g(ctx, 0, Z), T = y + H
  // Side gates stand open against the islands, bars with scrolls; the middle lane has a boom.
  for (const [x, w] of [[-9.4, 2.4], [-4.2, 2.4], [4.2, 2.4], [9.4, 2.4]]) { m.push().move(x, 0, Z - 0.6).turn(x < 0 ? 80 : -80); m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.24, col: 0xeceae3 }, BUCKET.CUT); face(m, 0, w, y + 0.12, y + 2.5, 0); m.look({ col: 0xeceae3, rough: 0.5 }); for (const h of [0.1, 1.2, 2.45]) m.box(w / 2, y + h, 0, w, 0.07, 0.05, ''); m.pop() }
  m.look({ col: 0xe7b32a, rough: 0.5 }); m.box(-2.3, y, Z + 2, 0.34, 1.05, 0.34); for (let i = 0; i < 6; i++) { m.look({ col: i & 1 ? 0xf2f1ec : 0xc3261f, rough: 0.5 }); m.box(-1.9 + i * 0.72, y + 0.9, Z + 2, 0.72, 0.1, 0.06, '') }
  m.look({ col: 0xb3221e, rough: 0.5, glow: 0.35 }); m.box(6.8, T - 0.75, Z + 0.95, 1.7, 0.55, 0.08, ''); m.look({ col: 0xf6f4ee, rough: 0.5, glow: 0.5 }); words(m, 'EXIT', 6.8, T - 0.64, Z + 1, 0.32, { w: 0.15, d: 0.02, mid: true, gap: 0.22 })
  // Islands between the lanes and low cream planters towards the footpath.
  for (const [x, w] of [[-3.5, 1.5], [3.5, 1.5], [-11.6, 2.6], [11.6, 2.6]]) { const q = g(ctx, x, -11); m.look(CREAM); m.box(x, q - 0.3, -11, w, 0.85, 5, 'tb'); m.look(PALE); m.box(x, q + 0.5, -11, w + 0.16, 0.1, 5.16, 'b'); m.look({ tex: TEX.soil_red, col: 0x5c4030 }); top(m, x - w / 2 + 0.12, x + w / 2 - 0.12, -13.4, -8.6, q + 0.605) }
  // Guard cabin beside the eastern pier. guess: its exact form.
  const c = g(ctx, -12.6, -16.5); m.look(CREAM); m.box(-12.8, c - 0.3, -16.6, 2.4, 3, 2.4); m.look({ col: 0x2b3338, rough: 0.25 }); face(m, -13.7, -11.9, c + 1, c + 2.1, -15.38); hip(m, -12.8, c + 2.7, -16.6, 3.2, 3.2, 0.9, 0.4)
})
/** Compound wall beside the road, 2.5 m, cream with grooves, posts and a black rail with spear tops; it follows the kerb to the corner of Knowledge City Road. */
const ROAD: readonly P[] = [[161.4, 455.5], [118.8, 421.7], [94.1, 401.7]]
export const WALL: readonly P[] = [gate(12.4, Z), pt(ROAD[0], ROAD[1], 13.4, -11), pt(ROAD[0], ROAD[1], 53, -11), pt(ROAD[1], ROAD[2], 12, -11), [84.5, 415.5]]
export const compound = (m: M, ctx: Ctx) => {
  for (let i = 0; i + 1 < WALL.length; i++) { const A = WALL[i], B = WALL[i + 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(L / 3.4)); on(m, A, B, () => { for (let k = 0; k < n; k++) {
    const p = pt(A, B, L * (k + 0.5) / n, 0), y = ctx.ground.base(p[0], p[1]), a = L * k / n, b = L * (k + 1) / n; m.look(CREAM); face(m, a, b, y - 0.4, y + 2.05, 0.11); m.quad([b, y - 0.4, -0.11], [a, y - 0.4, -0.11], [a, y + 2.05, -0.11], [b, y + 2.05, -0.11]); m.look(PALE); m.box((a + b) / 2, y + 2.05, 0, b - a, 0.12, 0.34, ''); m.box(a, y - 0.4, 0, 0.42, 2.85, 0.42, 'b')
    m.look({ col: 0xb9b09c, rough: 0.9 }); for (const h of [0.6, 1.3]) face(m, a, b, y + h, y + h + 0.05, 0.115); m.look({ tex: PATTERN.bars, pitch: 0.14, fill: 0.2, col: 0x1c1d1e }, BUCKET.CUT); face(m, a + 0.2, b - 0.2, y + 2.17, y + 2.8, 0) } }) }
}
/** Entry block on Knowledge City Road: beige stone-look walls, 12 x 5 m, dark letters MY HOME and red ABHRA, a green ENTRY board (corridor-knowledge.md, 1950 m; its point there is the observer on the road, the block stands at the kerb, 7.5 m from the middle of the lane). guess: distance from the kerb, opening and depth. */
export const ENTRY: readonly [P, P] = [[52.1, 463.4], [44.5, 472.7]]
export const entry = (m: M, ctx: Ctx) => {
  const [A, B] = ENTRY; on(m, A, B, () => {
    const y = ctx.ground.base(49, 468), T = y + 5; m.look(STONE); for (const x of [0.9, 11.1]) m.box(x, y - 0.4, -1, 1.8, 5.4, 2, 'tb'); m.box(6, y + 3.7, -1, 12, 1.3, 2.2, ''); m.look(PALE); m.box(6, T, -1, 12.6, 0.18, 2.6, '')
    m.look({ col: 0x2c2b2a, rough: 0.5, glow: 0.2 }); words(m, 'MY HOME', 3.9, y + 4.05, 0.13, 0.6, { w: 0.16, d: 0.06, mid: true, gap: 0.22 }); m.look({ col: 0xb8231f, rough: 0.5, glow: 0.35 }); words(m, 'ABHRA', 8.5, y + 4.05, 0.13, 0.6, { w: 0.16, d: 0.06, mid: true, gap: 0.22 })
    m.look({ col: 0x1f7a44, rough: 0.5, glow: 0.3 }); m.box(10.4, y + 2.4, 0.06, 1.3, 0.5, 0.08, ''); m.look({ col: 0xf4f4ee, rough: 0.5, glow: 0.4 }); words(m, 'ENTRY', 10.4, y + 2.52, 0.11, 0.24, { w: 0.15, d: 0.02, mid: true, gap: 0.22 })
    m.look({ col: 0x8f5a3c, rough: 0.9 }); for (const x of [2.4, 3.2, 9.2]) m.lathe(x, y, 0.6, [[0.17, 0], [0.24, 0.38], [0.2, 0.38], [0.01, 0.34]], 8)
  })
}
/** Small shrine beside the drive. A map label says that the temple of Sri Abhayanjaneya Swamy belongs to the compound, and the aerial view shows a small white-edged structure here (+-3 m).
 *  guess: that this is the temple, its form and its colours. */
export const SHRINE: P = [112, 543]
export const shrine = (m: M, ctx: Ctx) => {
  const y = ctx.ground.base(SHRINE[0], SHRINE[1]); m.push().move(SHRINE[0], 0, SHRINE[1]).turn(130); m.look({ tex: TEX.plaster_clean, col: 0xf0ead9, rough: 0.85 }); m.box(0, y - 0.3, 0, 4, 0.75, 4.4); m.box(0, y + 0.45, -0.5, 2.8, 2.5, 2.8, 'b'); m.look({ col: 0xb4402f, rough: 0.8 }); m.box(0, y + 2.95, -0.5, 3.3, 0.2, 3.3, ''); m.look({ tex: TEX.plaster_clean, col: 0xd8d0bd, rough: 0.85 }); for (let i = 0; i < 3; i++) m.box(0, y + 3.15 + i * 0.55, -0.5, 2.3 - i * 0.55, 0.55, 2.3 - i * 0.55); m.look({ col: 0xc79a3c, metal: 0.7, rough: 0.35 }); m.lathe(0, y + 4.8, -0.5, [[0.2, 0], [0.3, 0.2], [0.1, 0.42], [0.02, 0.75]], 8); m.look({ col: 0x2a1c14, rough: 0.9 }); face(m, -0.55, 0.55, y + 0.5, y + 2.4, 0.92); m.pop()
}
