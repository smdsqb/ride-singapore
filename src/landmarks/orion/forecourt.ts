import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { type Draw, inside, near, on, type P, paint, rnd } from './frame'
import { ARCHES } from './site'
/**
 * What lies before and under the gates: striped paving, round flower bed with its trough, guard rooms, small temple behind the red-brown wall, lamps. Places from the owner's aerials 33 and 34 of 25 December 2026 (cameras solved, +-4 m);
 * where the map has a lane in the same place the piece stands beside it. guess: heights of the guard rooms and the temple, lamps.
 */
const G0 = ARCHES[0].a, G1 = ARCHES[1].b, W0 = ARCHES[2].a, W1 = ARCHES[2].b
/** u along the gate from its south end, f metres towards the road. */
export const court = (u: number, f: number): P => inside(G0, G1, u, -f)
const west = (u: number, f: number): P => inside(W0, W1, u, -f)
/** How far the paving reaches towards the kerb. */
const front = (u: number) => 24.5 - 0.16 * u
export const BED = { at: [-467, 1441] as P, r: 5.2 }, TROUGH: readonly [P, P] = [[-461.4, 1437.6], [-468.6, 1431.4]]
/** Guard rooms: place, turn like the gate, length, depth, height. */
export const ROOMS: readonly (readonly [P, number, number, number])[] = [[court(17.6, -13.5), 5, 3, 2.9], [court(52, -4.5), 5.4, 3.2, 2.8]]
export const TEMPLE: P = [-463.5, 1477.5]
export const LAMPS: readonly P[] = [court(-1.5, 15), court(28.5, 13), court(38, 8), west(-3, 9)]
function stripes(m: Mesher, ctx: Ctx, at: (u: number, f: number) => P, L: number, back: number, to: (u: number) => number) {
  const n = Math.round(L / 2.3), y = (p: P) => ctx.ground.base(p[0], p[1]) + 0.035; if (!near()) return
  for (let i = 0; i < n; i++) { const a = L * i / n, b = L * (i + 1) / n, F = Math.min(to(a), to(b)), k = Math.max(1, Math.round((F + back) / 3)); if (i % 3 === 1) m.look({ tex: TEX.granite_clad, col: 0x5c5e5e, rough: 0.75, age: 0.6 }); else m.look({ tex: TEX.footpath_tile, col: i % 3 ? 0xa39d92 : 0x9a958b, rough: 0.85, age: 0.6 })
    for (let j = 0; j < k; j++) { const f0 = -back + (F + back) * j / k, f1 = -back + (F + back) * (j + 1) / k, [p, q, r, s] = [at(a, f1), at(a, f0), at(b, f0), at(b, f1)]; m.quad([p[0], y(p), p[1]], [s[0], y(s), s[1]], [r[0], y(r), r[1]], [q[0], y(q), q[1]], a, f0, b, f1) } }
}
const ringOf = (r: number, n: number, y: number) => Array.from({ length: n }, (_, i): [number, number, number] => { const a = -i / n * Math.PI * 2; return [BED.at[0] + Math.cos(a) * r, y, BED.at[1] + Math.sin(a) * r] })
const bed: Draw = (m, ctx) => { if (!near()) return
  const y = ctx.ground.base(...BED.at), n = 28, tier = (r0: number, r1: number, y0: number, y1: number) => { const A = ringOf(r0, n, y0), B = ringOf(r1, n, y1); for (let i = 0; i < n; i++) { const j = (i + 1) % n; m.quad(A[i], A[j], B[j], B[i]) } }
  m.look({ tex: TEX.granite_clad, col: 0x8f8a82, rough: 0.7, age: 0.5 }); tier(BED.r, BED.r, y - 0.3, y + 0.42); tier(BED.r, BED.r - 0.35, y + 0.42, y + 0.42); m.look({ tex: TEX.soil_red, rough: 0.95 }); tier(BED.r - 0.35, BED.r - 1.5, y + 0.4, y + 0.5); m.look({ tex: TEX.lawn, rough: 0.95 }); tier(BED.r - 1.5, 0.05, y + 0.5, y + 0.95)
  for (let i = 0; i < 90; i++) { const a = rnd(i * 1.7) * 6.283, r = BED.r - 0.55 - 0.85 * rnd(i * 3.1), h = 0.22 + 0.14 * rnd(i); m.look({ tex: TEX.leaf_litter, tri: true, col: [0xb5482c, 0xc9632e, 0x4f6a2c, 0xa83a3a][i % 4], rough: 0.9 }); m.lathe(BED.at[0] + Math.cos(a) * r, y + 0.42, BED.at[1] + Math.sin(a) * r, [[0.16, 0], [0.24, h * 0.6], [0.02, h]], 5) }
  const [A, B] = TROUGH, t = Math.min(ctx.ground.base(...A), ctx.ground.base(...B)); on(m, A, B, L => { m.look({ tex: TEX.granite_clad, col: 0x8f8a82, rough: 0.7, age: 0.5 }); m.box(L / 2, t - 0.3, 0, L, 0.85, 1.5); m.look({ tex: TEX.lawn, rough: 0.95 }); m.box(L / 2, t + 0.55, 0, L - 0.3, 0.22, 1.2) })
}
const rooms: Draw = (m, ctx) => { if (!near()) return; for (const [p, L, d, h] of ROOMS) { const y = ctx.ground.base(...p), a = Math.atan2(G1[1] - G0[1], G1[0] - G0[0]) * 180 / Math.PI; m.push().move(p[0], y, p[1]).turn(a); paint.white(m); m.box(0, -0.8, 0, L, h + 0.8, d); m.look({ tex: TEX.plaster_stained, col: 0xb9b4a8, rough: 0.85, age: 0.7 }); m.box(0, h, 0, L + 0.9, 0.2, d + 0.9, ''); if (near()) { m.glass(0x2c3a40, 0.4, 0.8, 7, { joints: 1, spandrel: 0 }); for (const e of [1, -1]) m.quad([-e * L * 0.36, 1, e * (d / 2 + 0.02)], [e * L * 0.12, 1, e * (d / 2 + 0.02)], [e * L * 0.12, 2.1, e * (d / 2 + 0.02)], [-e * L * 0.36, 2.1, e * (d / 2 + 0.02)], 0, 0, 3, 1); m.look({ col: 0x4a3a30, rough: 0.6 }); m.box(L * 0.34, 0, d / 2 + 0.02, 0.9, 2.1, 0.06, 'n'); paint.metal(m); m.box(-L * 0.12, 0.95, d / 2 + 0.08, L * 0.52, 0.06, 0.16, 'n') } m.pop() } }
/** Small temple: gate tower in stepped tiers over a square base, hall with a sheet roof beside it. */
const temple: Draw = (m, ctx) => { if (!near()) return; const y = ctx.ground.base(...TEMPLE); m.push().move(TEMPLE[0], y, TEMPLE[1]).turn(46); m.look({ tex: TEX.plaster_stained, col: 0xc9bfa9, rough: 0.85, age: 0.6 }); m.box(0, -0.8, 0, 4.4, 4, 3.6); let h = 3.2; for (let k = 0; k < 5; k++) { const s = 1 - k * 0.15; m.look({ tex: TEX.plaster_stained, col: k % 2 ? 0xb9a98c : 0xc8a88a, rough: 0.85, age: 0.6 }); m.box(0, h, 0, 4 * s, 0.9, 3 * s); if (near()) { m.look({ tex: TEX.plaster_stained, col: 0xd8cdb4, rough: 0.8, age: 0.5 }); m.box(0, h + 0.8, 0, 4.4 * s, 0.14, 3.4 * s, ''); for (let i = 0; i < 5; i++) for (const e of [1, -1]) m.box((i - 2) * 0.72 * s, h + 0.05, e * 1.5 * s, 0.3, 0.7, 0.3, 'b') } h += 0.94 }
  m.look({ tex: TEX.plaster_stained, col: 0xc8a88a, rough: 0.8, age: 0.5 }); m.box(0, h, 0, 2, 0.5, 0.9); if (near()) { m.look({ col: 0xc9a24a, rough: 0.4, metal: 0.7 }); for (const x of [-0.7, 0, 0.7]) m.lathe(x, h + 0.5, 0, [[0.05, 0], [0.16, 0.18], [0.04, 0.36], [0.01, 0.6]], 7); m.look({ col: 0x2b2420, rough: 0.9 }); m.quad([-0.8, 0, 1.83], [0.8, 0, 1.83], [0.8, 2.3, 1.83], [-0.8, 2.3, 1.83]) } m.pop() }
const lamps: Draw = (m, ctx) => { if (!near()) return; for (const p of LAMPS) { const y = ctx.ground.base(...p); paint.metal(m); m.lathe(p[0], y - 0.2, p[1], [[0.14, 0], [0.1, 0.5], [0.07, 6.2]], 8); m.push().move(p[0], y + 6, p[1]).turn(46); for (const e of [1, -1]) { m.bar([0, 0, 0], [0, 0.25, e * 1.2], 0.035, 0.035, 6); m.look({ col: 0xf4efe2, rough: 0.5, glow: 1 }); m.box(0, 0.2, e * 1.35, 0.26, 0.08, 0.6, ''); paint.metal(m) } m.pop() } }
export const forecourt: readonly Draw[] = [
  (m, ctx) => { const L = Math.hypot(G1[0] - G0[0], G1[1] - G0[1]); stripes(m, ctx, court, L, 10, front); stripes(m, ctx, west, Math.hypot(W1[0] - W0[0], W1[1] - W0[1]), 8, () => 9) }, bed, rooms, temple, lamps]
