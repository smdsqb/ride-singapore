import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { along, dist, fence, fine, ground, on, type P } from './frame'
import { GARDEN, INNER, WAY } from './grounds'
import { CE, CN, CS, CW, parasol } from './niloufer'
import { NE, NW, SE, SW } from './tower'
import { floor } from './yard'
/** Paving and small things of the plot round Cafe Niloufer and Orbit, read off picture 24 (camera solved, 1 to 3 m); the plants stand in data/dossier/clear/orbit.json. */
const SLAB = 0xaba9a1, DARK = 0x8f8e88
/** Row of pale slabs along a wall: from s0 to s1, o0 to o1 metres in front of it, one every `pitch` with a dark joint. */
function row(m: Mesher, ctx: Ctx, A: P, B: P, s0: number, s1: number, o0: number, o1: number, pitch: number, joint: number, step: number, col = SLAB) {
  const n = Math.round((s1 - s0) / pitch); for (let i = 0; i < n; i++) { const a = s0 + i * pitch, b = a + pitch - joint; m.look({ tex: 20, col, rough: 0.9, age: 0.6 }); floor(m, ctx, [along(A, B, a, o0), along(A, B, b, o0), along(A, B, b, o1), along(A, B, a, o1)], step, 0.028); if (!fine()) continue; m.look({ tex: 13, col: 0x3d4437, rough: 0.95 }); floor(m, ctx, [along(A, B, b, o0), along(A, B, b + joint, o0), along(A, B, b + joint, o1), along(A, B, b, o1)], step, 0.018) }
}
export function slabs(m: Mesher, ctx: Ctx) {
  row(m, ctx, CW, CS, -8.4, 44.7, 1.7, 5.5, 5.9, 0.9, 3); row(m, ctx, SW, SE, -8, 62.8, 1.5, 7.2, 5.9, 0.8, 3); row(m, ctx, NE, NW, 3, 59, 1, 7, 8, 1, 3)
  // terrace on the road side: two rows of large slabs; the first of the inner row stands free of the south glass roof
  row(m, ctx, CE, CN, 3, 38.4, 5.1, 9.8, 5.9, 1.3, 3, DARK); row(m, ctx, CE, CN, 3, 38.4, 0.5, 4.2, 5.9, 1.3, 3, DARK)
  // end of the strip at the corner: second slab beside the last one
  m.look({ tex: 20, col: SLAB, rough: 0.9, age: 0.6 }); floor(m, ctx, [[-608.8, 419.4], [-603.6, 418.8], [-602.7, 422.9], [-608, 423.6]], 3, 0.028)
}
/** The raised bed at the corner: return of the inner garden wall. */
export const RETURN: readonly [P, P] = [INNER[0][0], [-594.2, 430.4]]
const [BA, BB] = INNER[0], BN = dist(BA, BB), bed = (s: number, d: number) => along(BA, BB, s, -d)
/** Low walls of the raised bed towards the terrace. */
export const KERBS: readonly (readonly [P, P])[] = [[bed(0, 9.5), bed(9.1, 9.5)], [bed(9.1, 9.5), bed(9.1, 3.6)], [bed(9.1, 3.6), bed(BN, 3.6)], [bed(BN, 3.6), bed(BN, 0.15)]]
/** Shelter behind the garden wall north of the way in. */
export const SHELTER = { at: [-638.9, 381.6] as P, w: 5.8, d: 4.6, turn: 42 }
const WALL: readonly number[] = [13.5, 17, 20.5, 24, 27.5]
export function plot(m: Mesher, ctx: Ctx) {
  fence(m, ctx, RETURN[0], RETURN[1], 1.9, 0.3, { col: 0xc9c5bb, tex: 20, step: fine() ? 5 : 30, age: 0.4 })
  // raised bed: soil 1.5 m over the ground behind the inner wall, 9 m deep at the corner, 3.4 m further on, low wall towards the terrace
  const N = BN, p = bed, o = { col: 0xc9c5bb, tex: 20, step: fine() ? 11 : 30, age: 0.4 }; for (const [a, b] of KERBS) fence(m, ctx, a, b, 1.6, 0.22, o)
  m.look({ tex: 13, col: 0x4c5a30, rough: 0.95 }); floor(m, ctx, [p(9, 9.4), p(9, 0.1), p(0.1, 0.1), p(0.1, 9.4)], fine() ? 4.5 : 30, 1.5); floor(m, ctx, [p(N - 0.1, 3.5), p(N - 0.1, 0.1), p(9, 0.1), p(9, 3.5)], fine() ? 6 : 30, 1.5)
  const h = ground(ctx, SHELTER.at); m.push().move(SHELTER.at[0], h, SHELTER.at[1]).turn(SHELTER.turn); const { w, d } = SHELTER; m.look({ col: 0xbdbab1, rough: 0.7, age: 0.5 }).box(0, 2.7, 0, w, 0.25, d, ''); m.look({ col: 0x4a4f52, rough: 0.8 }).quad([-w / 2 + 0.2, 2.97, d / 2 - 0.2], [w / 2 - 0.2, 2.97, d / 2 - 0.2], [w / 2 - 0.2, 2.97, -d / 2 + 0.2], [-w / 2 + 0.2, 2.97, -d / 2 + 0.2]); m.look({ col: 0xbdbab1, rough: 0.7 }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(a * (w / 2 - 0.3), -0.5, b * (d / 2 - 0.3), 0.18, 3.2, 0.18, 'tb'); m.pop(); if (!fine()) return
  // three teal sunshades at the way in: one at the end of the south wall, two before the low fence
  const L = dist(WAY[1], WAY[0]); for (const [s, o] of [[L + 0.7, 1.5], [0.5, 1.5], [3.6, 1.3]]) { const p = along(WAY[1], WAY[0], s, -o); parasol(m, p[0], ground(ctx, p), p[1]) }
  // terracotta troughs along the south wall of the cafe and pots across the strip. guess: that they are planters; the picture shows orange blocks of this size
  const clay = () => m.look({ tex: 17, col: 0xb8623a, rough: 0.85, age: 0.4 }), leaf = () => m.look({ tex: 14, col: 0x5d7a35, rough: 0.95, age: 0.2 }); on(m, CW, CS, () => {
    for (const x of WALL) { const y = ground(ctx, along(CW, CS, x, 0.95)); clay().box(x, y - 0.1, 0.95, 2.2, 0.6, 0.6, 'bt'); leaf().box(x, y + 0.42, 0.95, 2.1, 0.5, 0.52) }
    for (let i = 0; i < 10; i++) { const x = 3 + i * 3.6, y = ground(ctx, along(CW, CS, x, 6.3)); clay().lathe(x, y - 0.05, 6.3, [[0.28, 0], [0.4, 0.65], [0.34, 0.65]], 8); leaf().lathe(x, y + 0.55, 6.3, [[0.33, 0], [0.5, 0.35], [0.34, 0.75], [0, 0.85]], 7) }
  })
  // row of dark round balls that closes the strip towards the corner bed
  m.look({ col: 0x25282a, rough: 0.55, age: 0.3 }); for (let i = 0; i < 9; i++) { const p: P = [-601.9 - i * 0.2, 427.4 - i * 0.92]; if (i === 4) continue; m.lathe(p[0], ground(ctx, p) + 0.02, p[1], [[0.2, 0], [0.31, 0.2], [0.24, 0.42], [0, 0.5]], 8) }
  // green by the canopy
  m.look({ tex: 13, col: 0x6d8a3a, rough: 0.95 }); floor(m, ctx, [[-649.3, 375.6], [-645.8, 373.4], [-642.8, 383.4], [-651.6, 384.6]], 2.5)
}
