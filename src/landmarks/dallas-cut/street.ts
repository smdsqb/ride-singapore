import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { words } from '../../build/letters'
import type { Ctx } from '../../core/types'
import { dist, foot, on, type P, type Piece, UP } from './frame'
/** Corner wall, booth and low wall at the footpath, foot bridge, sign gantry. Places: aerials 33 and 34 of 25 December 2026, cameras solved, moved by up to 12 m so that nothing stands on the lanes of the map. */
const stone = (m: Mesher, col = 0xa79d8e) => m.look({ tex: TEX.stone_rubble, col, rough: 0.95, age: 0.6 }), grey = (m: Mesher) => m.look({ tex: TEX.concrete, col: 0xb9b2a6, rough: 0.9, age: 0.7 }), white = (m: Mesher) => m.look({ tex: TEX.plaster_stained, col: 0xe4e2dc, rough: 0.85, age: 0.7 }), steel = (m: Mesher) => m.look({ tex: TEX.galvanised, col: 0xb4b8ba, rough: 0.5, metal: 0.5, age: 0.6 })
/** Corner wall behind the footpath: from u to u, metres from the road's middle, height; then the low wall along the green strip. */
const CORNER = { u0: 3, u1: 39, off: 9.6, h: 2.5 }, LOW = { u0: 53, u1: 296, off: 7, h: 0.6 }, BOOTH = { u: 46, off: 7.4 }
const run = (w: { u0: number; u1: number; off: number }, step: number): [P, P][] => { const n = Math.round((w.u1 - w.u0) / step); return Array.from({ length: n }, (_, i) => [UP.at(w.u0 + (w.u1 - w.u0) * i / n, w.off), UP.at(w.u0 + (w.u1 - w.u0) * (i + 1) / n, w.off)]) }
const wall = (m: Mesher, ctx: Ctx, A: P, B: P, h: number, t: number, near: boolean) => on(m, A, B, L => { const a = foot(ctx, A), b = foot(ctx, B), y = Math.max(a, b) + h, lo = Math.min(a, b) - 0.5; stone(m); m.box(L / 2, lo, 0, L, y - lo, t, near ? 'b' : 'btew'); if (near) { grey(m); m.box(L / 2, y, 0, L, 0.12, t + 0.12, 'b') } })
const corner: Piece = (m, ctx, near) => {
  for (const [A, B] of run(CORNER, near ? 4 : 12)) wall(m, ctx, A, B, CORNER.h, 0.5, near); if (!near) return
  // drain pipes in the wall
  for (const [A, B] of run(CORNER, 4)) on(m, B, A, () => { m.look({ col: 0x2b2a28, rough: 0.9 }); const y = foot(ctx, A) + 0.7; m.box(1.2, y, 0.27, 0.12, 0.12, 0.06, 'n'); m.box(3, y + 0.6, 0.27, 0.12, 0.12, 0.06, 'n') })
  const p = UP.at(BOOTH.u, BOOTH.off), q = UP.at(BOOTH.u + 1, BOOTH.off), y = foot(ctx, p); m.push().move(p[0], y, p[1]).turn(Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI)
  grey(m); m.box(0, -0.4, 0, 1.9, 0.6, 1.7); m.look({ tex: TEX.acp_panel, col: 0xb9c2c6, rough: 0.6, age: 0.5 }); m.box(0, 0.2, 0, 1.6, 2.2, 1.4); m.look({ col: 0x6d7a80, rough: 0.5, metal: 0.3 }); m.box(0, 2.4, 0, 1.9, 0.1, 1.7, ''); m.glass(0x33434a, 0.4, 0.6, 3, { joints: 1, spandrel: 0 }); m.quad([-0.5, 1.1, 0.72], [0.5, 1.1, 0.72], [0.5, 2, 0.72], [-0.5, 2, 0.72], 0, 0, 1, 1); m.quad([0.82, 1.1, 0.4], [0.82, 1.1, -0.4], [0.82, 2, -0.4], [0.82, 2, 0.4], 0, 0, 1, 1); m.pop()
}
const low = (from: number, to: number): Piece => (m, ctx, near) => { if (near) for (const [A, B] of run(LOW, 6).slice(from, to)) wall(m, ctx, A, B, LOW.h, 0.32, true) }
/** Foot bridge: s metres along the main road to the north-west, t across it to the north-east (both from FB). */
const FB: P = [-422.7, 1441.1], fb = (s: number, t: number): P => [FB[0] - 0.73 * s + 0.68 * t, FB[1] - 0.68 * s - 0.73 * t], WT = -11.2, ET = 25.4, DECK = 6.1, TOP = 10.6, SPAN: [P, P] = [fb(0, WT), fb(0, ET)]
/** Stairs: [from tower side, to the foot, offset across]. */
const STAIRS = [{ s0: 1.8, s1: 12, t: WT - 2 }, { s0: -1.8, s1: -15, t: ET + 0.2 }] as const
const lying = (m: Mesher, f: (y: number, L: number) => void, ctx: Ctx) => on(m, SPAN[0], SPAN[1], L => f(Math.max(foot(ctx, FB), -1.8), L))
const bridge: Piece = (m, ctx, near) => lying(m, (y, L) => {
  // two towers clad in white slats, a dark door on both sides at the foot
  for (const x of [0, L]) { white(m); m.box(x, y - 0.8, 0, 3.4, TOP + 1.8, 3.4); if (near) { m.look({ tex: TEX.acp_panel, col: 0xd9dcdc, rough: 0.5, age: 0.6 }); for (let k = 0; k < 14; k++) for (const e of [-1, 1]) { m.box(x, y + 2.6 + k * 0.6, e * 1.74, 3.3, 0.34, 0.08, e > 0 ? 'nb' : 'sb'); m.box(x + e * 1.74, y + (k * 0.6 + 2.6 < DECK + 2.6 && k * 0.6 + 2.6 > DECK - 0.6 && (x ? e < 0 : e > 0) ? DECK + 2.8 : 2.6 + k * 0.6), 0, 0.08, 0.34, 3.3, e > 0 ? 'wb' : 'eb') } m.look({ col: 0x3a3f42, rough: 0.6 }); for (const e of [-1, 1]) m.box(x, y, e * 1.74, 1.5, 2.2, 0.06, e > 0 ? 'nb' : 'sb'); grey(m); m.box(x, y + TOP + 1, 0, 3.9, 0.22, 3.9, '') } }
  const a = 1.7, b = L - 1.7; steel(m); m.box(L / 2, y + DECK - 0.5, 0, b - a, 0.5, 2.7, ''); m.box(L / 2, y + DECK + 2.7, 0, b - a, 0.16, 3, '')
  // truss: posts, slanting bars, rails
  const n = near ? 14 : 5, d = (b - a) / n; for (const z of [-1.3, 1.3]) { m.box(L / 2, y + DECK + 1.1, z, b - a, 0.08, 0.08, ''); for (let i = 0; i <= n; i++) { const x = a + d * i; m.box(x, y + DECK, z, 0.12, 2.7, 0.12, 'tb'); if (near && i < n) m.bar([x, y + DECK + (i % 2 ? 2.6 : 0.1), z], [x + d, y + DECK + (i % 2 ? 0.1 : 2.6), z], 0.05, 0.05, 4) } if (near) { m.look({ tex: PATTERN.mesh, pitch: 0.1, fill: 0.16, col: 0x8b9194 }, BUCKET.CUT); m.quad([a, y + DECK, z], [b, y + DECK, z], [b, y + DECK + 1.1, z], [a, y + DECK + 1.1, z]); m.quad([b, y + DECK, z], [a, y + DECK, z], [a, y + DECK + 1.1, z], [b, y + DECK + 1.1, z]); steel(m) } }
  // middle post on the median of the main road
  const c = L * (7.8 - WT) / (ET - WT); grey(m); m.box(c, y - 0.8, 0, 0.7, DECK + 0.3, 1.6, 'tb')
  // advertising band over the deck on both sides, invented firm
  for (const e of [1, -1]) { m.push().move(L / 2, 0, 0).turn(e > 0 ? 0 : 180); m.look({ col: 0x33393d, rough: 0.7 }); m.box(0, y + DECK + 2.95, 1.62, b - a - 1, 3.1, 0.18, ''); m.look({ col: 0xeee7d8, rough: 0.6, glow: 0.35, age: 0.3 }); m.quad([-13.8, y + DECK + 3.1, 1.73], [13.8, y + DECK + 3.1, 1.73], [13.8, y + DECK + 5.9, 1.73], [-13.8, y + DECK + 5.9, 1.73]); m.look({ col: 0x7c2f3a, rough: 0.6, glow: 0.35 }); m.quad([-13.8, y + DECK + 3.1, 1.76], [-4.6, y + DECK + 3.1, 1.76], [-3.4, y + DECK + 5.9, 1.76], [-13.8, y + DECK + 5.9, 1.76])
    if (near) { m.look({ col: 0xf6f1e4, rough: 0.5, glow: 0.5 }); words(m, 'NEELAVANI', -8.8, y + DECK + 4.4, 1.8, 0.95, { mid: true, d: 0.04 }); words(m, 'silks', -8.8, y + DECK + 3.5, 1.8, 0.6, { mid: true, d: 0.04 }); m.look({ col: 0x5a2a30, rough: 0.5, glow: 0.4 }); words(m, 'The wedding season begins here', 5.2, y + DECK + 4.5, 1.8, 0.72, { mid: true, d: 0.04 }); words(m, 'Miyapur  -  Kothaguda', 5.2, y + DECK + 3.55, 1.8, 0.5, { mid: true, d: 0.04 }) } m.pop() }
}, ctx)
const stairs: Piece = (m, ctx, near) => { for (const { s0, s1, t } of STAIRS) { const A = fb(s0, t), B = fb(s1, t), g = foot(ctx, B), top = Math.max(foot(ctx, FB), -1.8) + DECK; on(m, A, B, L => {
  const n = near ? 34 : 1, at = (x: number) => top + (g - top) * x / L; for (const z of [-0.95, 0.95]) { steel(m); m.quad([0, at(0) - 0.45, z], [L, at(L) - 0.45, z], [L, at(L) + 0.1, z], [0, at(0) + 0.1, z]); m.quad([L, at(L) - 0.45, z], [0, at(0) - 0.45, z], [0, at(0) + 0.1, z], [L, at(L) + 0.1, z]); m.bar([0, at(0) + 1.05, z], [L, at(L) + 1.05, z], 0.035, 0.035, near ? 6 : 3); if (near) for (let i = 0; i <= 9; i++) m.box(L * i / 9, at(L * i / 9), z, 0.06, 1.05, 0.06, 'tb') }
  grey(m); m.quad([0, at(0) - 0.4, -0.95], [L, at(L) - 0.4, -0.95], [L, at(L) - 0.4, 0.95], [0, at(0) - 0.4, 0.95]); if (near) for (let i = 0; i < n; i++) m.box(L * (i + 0.5) / n, at(L * (i + 0.5) / n) - 0.3, 0, L / n, 0.3, 1.86, 'bns'); else m.quad([0, at(0), 0.95], [L, at(L), 0.95], [L, at(L), -0.95], [0, at(0), -0.95])
  for (const f of [0.33, 0.6]) { steel(m); m.box(L * f, foot(ctx, FB) - 0.8, 0, 0.3, at(L * f) - foot(ctx, FB) + 0.5, 0.3, 'tb') } }) } }
/** Gantry over the first metres of the flyover ramp; blue boards towards riders coming from the south-east. The words on the real boards cannot be read: destinations are those the flyover leads to on the map. */
const GA: P = [-437.4, 1415.4], GB: P = [-444.71, 1424.69]
const gantry: Piece = (m, ctx, near) => on(m, GB, GA, L => { const y = Math.min(foot(ctx, GA), foot(ctx, GB)); steel(m); for (const x of [0, L]) { m.bar([x, y - 0.4, 0], [x, y + 7.4, 0], 0.16, 0.13, near ? 10 : 5); if (near) m.box(x, y - 0.3, 0, 0.8, 0.5, 0.8) }
  for (const h of [5.7, 7.2]) m.bar([-0.2, y + h, 0], [L + 0.2, y + h, 0], 0.08, 0.08, near ? 8 : 4); if (near) for (let i = 0; i < 10; i++) m.bar([L * i / 10, y + (i % 2 ? 7.2 : 5.7), 0], [L * (i + 1) / 10, y + (i % 2 ? 5.7 : 7.2), 0], 0.035, 0.035, 4)
  for (const [x, w, a, b] of [[L * 0.27, L * 0.46, 'Gachibowli', 'Financial District'], [L * 0.76, L * 0.42, 'Kothaguda', 'Miyapur']] as const) { m.look({ col: 0x1d4f9c, rough: 0.5, glow: 0.15, age: 0.3 }); m.box(x, y + 5.45, 0.2, w, 2.2, 0.08, ''); if (!near) continue; m.look({ col: 0xf2f5f7, rough: 0.5, glow: 0.3 }); m.box(x, y + 5.52, 0.25, w - 0.14, 0.05, 0.01, 'n'); m.box(x, y + 7.53, 0.25, w - 0.14, 0.05, 0.01, 'n'); words(m, a, x, y + 6.75, 0.25, 0.42, { mid: true, d: 0.02 }); words(m, b, x, y + 5.95, 0.25, 0.36, { mid: true, d: 0.02 }) } })
const box = (s0: number, s1: number, t0: number, t1: number, h: number): (readonly [P, P, number])[] => { const c = [fb(s0, t0), fb(s1, t0), fb(s1, t1), fb(s0, t1)]; return c.map((p, i) => [p, c[(i + 1) % 4], h] as const) }
const line = (w: { u0: number; u1: number; off: number }, h: number): (readonly [P, P, number])[] => run(w, 12).map(([a, b]) => [a, b, h] as const)
/** For solids.ts: walls (from, to, height over the ground) and posts (x, z, radius, height). One can pass under the upper half of the stairs. */
export const BARS: readonly (readonly [P, P, number])[] = [...line(CORNER, CORNER.h), ...line(LOW, LOW.h), ...box(-1.75, 1.75, WT - 1.75, WT + 1.75, TOP), ...box(-1.75, 1.75, ET - 1.75, ET + 1.75, TOP), ...box(6.4, 12, WT - 3, WT - 1, 3.4), ...box(-15, -7.4, ET - 0.8, ET + 1.2, 3.4)]
export const POSTS: readonly (readonly [number, number, number, number])[] = [[...UP.at(BOOTH.u, BOOTH.off), 1, 2.5], [...GA, 0.3, 7], [...GB, 0.16, 7], [...fb(0, 7.8), 0.8, 6]]
export const street: Piece[] = [corner, low(0, 14), low(14, 28), low(28, 60), bridge, stairs, gantry]
export const spots = { WT: fb(0, WT), ET: fb(0, ET), WS: fb(12, WT - 2), ES: fb(-15, ET + 0.2), GA, GB, booth: UP.at(BOOTH.u, BOOTH.off), span: dist(SPAN[0], SPAN[1]) }
