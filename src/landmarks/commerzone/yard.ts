import { BUCKET, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { louvres } from '../mindspace/kit'
import { block, face, N, on, type P, type Piece, W, WHITE } from './frame'
/**
 * West side, Dallas Centre Road: white service building on slanting struts, exhaust towers, cooling towers behind it, and the chillers outside the north-west lane.
 * Lines, heights and panel spacing: camera solves of the owner's aerial pictures and of a street view, +-1.5 m. guess: depth of the building, what stands under it.
 */
const SW = 0xe1eaf3, RUB = 0x999a95
/** Line of its front, north end to south end; seen from the road that is left to right. x runs along it, z towards the road. */
export const SA: P = [-427, 940], SB: P = [-422, 985], X0 = 17.2, X1 = 45.3, DEEP = 15
/** Smooth box with a rounded south end, in the frame of the line. */
const BODY: P[] = (() => { const o: P[] = [[X0, 0]], r = 3; for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; o.push([X1 - r + r * Math.sin(a), -r + r * Math.cos(a)]) } for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; o.push([X1 - r + r * Math.cos(a), -DEEP + r - r * Math.sin(a)]) } o.push([X0, -DEEP]); return o })()
const at = (x: number, z: number): P => { const l = Math.hypot(SB[0] - SA[0], SB[1] - SA[1]), c = (SB[0] - SA[0]) / l, s = (SB[1] - SA[1]) / l; return [SA[0] + c * x - s * z, SA[1] + s * x + c * z] }
export const yardAt = at
const gy = (ctx: Ctx, x: number, z: number) => { const p = at(x, z); return ctx.ground.base(p[0], p[1]) }
/** Top of the grey rubble wall: 31.1, or just over the ground where the game's ground lies higher. */
const coping = (ctx: Ctx, x: number) => Math.max(31.1, gy(ctx, x, 0.4) + 0.35, gy(ctx, x, -0.6) + 0.2)
const service: Piece = (m, ctx, near) => on(m, SA, SB, () => {
  m.look({ tex: near ? TEX.acp_panel : 0, col: SW, rough: 0.5, age: 0.35 }).prism(BODY, 39.2, 46); m.look({ col: 0x8b9195, rough: 0.8, age: 0.5 }).cap(BODY, 39.2, false)
  for (let i = 0; i < 5; i++) { const c = X0 + 3.4 + 4.7 * i; louvres(m, near, c - 1.6, c + 1.6, 40.8, 44.5, { col: 0x9aa1a6, dark: 0x3b4147, pitch: 0.24, frame: 0xc9d0d4 }) }
  // the northern part: white wall in square relief four metres back, under a flat slab that reaches to the front
  const lo = Math.min(gy(ctx, 1, -4), gy(ctx, 17, -4)) - 0.8; m.look({ tex: near ? TEX.plaster_clean : 0, col: SW, rough: 0.7, age: 0.45 }); block(m, 0.6, X0, lo, 42.4, -16, -4, 'b'); m.look({ col: 0xdfe5ea, rough: 0.6, age: 0.4 }); block(m, -1, X0, 42.4, 42.95, -17, 0.5, '')
  // back wall of the open space under the box
  const b = Math.min(gy(ctx, X0, -9), gy(ctx, X1, -9)) - 0.8; m.look({ tex: near ? TEX.concrete : 0, col: 0x84888a, rough: 0.9, age: 0.6 }); face(m, X0, X1 - 0.5, b, 39.2, -9); m.quad([X1 - 0.5, b, -9], [X1 - 0.5, b, -DEEP + 1], [X1 - 0.5, 39.2, -DEEP + 1], [X1 - 0.5, 39.2, -9])
  if (!near) { m.look({ col: RUB, rough: 0.9 }); face(m, -1, 60, 29, 31.6, 0.8); m.look({ col: 0xf1f3f4, rough: 0.6 }); for (let i = 0; i < 6; i++) face(m, X0 + 2 + i * 4.7, X0 + 2.4 + i * 4.7, 31, 39.2, -0.8); return }
  m.look({ col: SW, rough: 0.7, age: 0.4 }); for (let i = 0; i < 13; i++) for (let j = 0; j < 8; j++) { const x = 0.9 + i * 1.25, y = 42.1 - (j + 1) * 1.25; if (y > lo + 0.4) block(m, x, x + 1.02, y, y + 1.02, -4, -3.88) }
})
const under: Piece = (m, ctx, near) => { if (near) on(m, SA, SB, () => {
  // slanting white struts in pairs, cable trays under the ceiling
  m.look({ col: 0xf1f3f4, rough: 0.55, age: 0.35 }); for (let i = 0; i < 6; i++) { const x = X0 + 2.2 + i * 4.7, y = gy(ctx, x, -1) - 0.4; m.bar([x, y, -1.2], [x - 1.9, 39.25, -0.7], 0.17, 0.17, 8); m.bar([x, y, -1.2], [x + 1.9, 39.25, -0.7], 0.17, 0.17, 8); m.bar([x, gy(ctx, x, -6) - 0.4, -6], [x, 39.25, -6], 0.2, 0.2, 8) }
  m.look({ tex: TEX.galvanised, col: 0xaab0b3, rough: 0.5, metal: 0.8 }); for (const [z, y] of [[-2.2, 38.5], [-3, 38.5], [-7.4, 38.2]]) { m.box((X0 + X1) / 2, y, z, X1 - X0 - 2, 0.1, 0.55, ''); for (let x = X0 + 2; x < X1 - 1; x += 4.7) for (const e of [-0.25, 0.25]) m.box(x, y, z + e, 0.04, 39.2 - y, 0.04, 'tb') }
  // rubble wall with picket fence on top; both go on to the foot of the rock
  const n = 25, d = 2.4; for (let i = 0; i < n; i++) { const a = -1 + i * d, e = a + d, ya = coping(ctx, a + d / 2), g = Math.min(gy(ctx, a, 0.8), gy(ctx, e, 0.8)) - 0.8
    m.look({ tex: TEX.stone_rubble, col: RUB, rough: 0.95, age: 0.6 }); block(m, a, e, g, ya, 0.3, 0.8, i && i < n - 1 ? 'nbt' : 'bt'); m.look({ col: 0xd9dcdb, rough: 0.8, age: 0.5 }); block(m, a, e, ya, ya + 0.12, 0.22, 0.88, '')
    m.look({ tex: PATTERN.bars, pitch: 0.17, fill: 0.5, col: 0xeff2f3, rough: 0.6 }, BUCKET.CUT); face(m, a, e, ya + 0.12, ya + 2.55, 0.55); m.look({ col: 0xeff2f3, rough: 0.6, age: 0.35 }); block(m, a - 0.05, a + 0.05, ya, ya + 2.7, 0.44, 0.54, 'b'); for (const y of [0.45, 2.15]) block(m, a, e, ya + y, ya + y + 0.08, 0.47, 0.52, 'ew') }
}) }
/** Six rows of white chillers on the roof. */
const chillers: Piece = (m, _c, near) => on(m, SA, SB, () => { for (let i = 0; i < 6; i++) { const x = X0 + 3.4 + i * 4.25; m.look({ tex: near ? TEX.acp_panel : 0, col: 0xe9ecec, rough: 0.5, age: 0.5 }).box(x, near ? 46.35 : 46, -7.6, 2.3, near ? 2.1 : 2.45, 11, 'b'); if (!near) continue
  m.look({ col: 0x9da3a6, rough: 0.6 }); for (const z of [-3, -7.6, -12.2]) m.box(x, 46, z, 2, 0.35, 0.2, 'b'); m.look({ col: 0x2d3338, rough: 0.7 }); for (let k = 0; k < 5; k++) m.lathe(x, 48.45, -3.3 - k * 2.15, [[0.86, 0], [0.86, 0.24], [0.74, 0.24], [0.74, 0.04], [0, 0.04]], 9); m.look({ tex: PATTERN.slats, pitch: 0.12, fill: 0.5, col: 0xb9bfc2 }, BUCKET.CUT); for (const e of [-1, 1]) m.quad([x + e * 1.17, 46.6, -7.6 - e * -5], [x + e * 1.17, 46.6, -7.6 + e * -5], [x + e * 1.17, 48.2, -7.6 + e * -5], [x + e * 1.17, 48.2, -7.6 - e * -5]) } })
/** Plinth with green cooling towers behind the service building, on the outline the map data have there (g-400_949). guess: four towers. */
export const COOL: readonly P[] = [[-401, 938.4], [-410.6, 948], [-399, 959.6], [-389.4, 950]]
const cooling: Piece = (m, ctx, near) => {
  const g = Math.min(...COOL.map(p => ctx.ground.base(p[0], p[1]))) - 0.6; m.look({ tex: near ? TEX.plaster_stained : 0, col: 0xc9cdcc, rough: 0.85, age: 0.6 }).prism(COOL, g, 40.4); m.push().move(-400, 0, 949).turn(45)
  for (const x of [-3.4, 3.4]) for (const z of [-3.4, 3.4]) { m.look({ tex: near ? TEX.corrugated : 0, col: 0x138a55, rough: 0.6, age: 0.45 }).box(x, 41, z, 5.6, 3, 5.6, 'b'); if (!near) continue; m.look({ col: 0x1a2320, rough: 0.9 }).box(x, 40.4, z, 5.2, 0.6, 5.2, 'tb'); m.look({ col: 0x024739, rough: 0.6 }).lathe(x, 44, z, [[2.3, 0], [2, 0.5], [2, 1.05], [1.86, 1.05], [1.86, 0.35], [0, 0.35]], 14)
    m.look({ tex: PATTERN.slats, pitch: 0.3, fill: 0.55, col: 0x0b6b44 }, BUCKET.CUT); for (let k = 0; k < 4; k++) { m.push().move(x, 0, z).turn(k * 90); face(m, -2.5, 2.5, 41.3, 43.2, 2.84); m.pop() } } m.pop()
}
/** Exhaust stacks of the generators: galvanised lattice, six pipes with bent black mouths, two of them taller. */
export const STACKS: readonly P[] = [[-421, 993], [-418.6, 1010.5]]
const stack = (x: number, z: number): Piece => (m, ctx, near) => {
  const g = ctx.ground.base(x, z) - 0.6, top = 63, w = 2.2, d = 1.4; m.push().move(x, 0, z).turn(-83.7)
  if (!near) { m.look({ col: 0xaeb4b7, rough: 0.6 }).box(0, g, 0, 4.2, top - g, 2.6, 'b'); for (const X of [-1.15, 0, 1.15]) m.box(X, top, 0, 0.6, X ? 1.6 : 4.6, 1.6, 'b'); m.pop(); return }
  for (let i = 0; i < 6; i++) { const X = (i % 3 - 1) * 1.15, Z = i < 3 ? -0.55 : 0.55, t = i === 1 || i === 4 ? 67.6 : 64.6; m.look({ col: 0xb9bec0, rough: 0.45, metal: 0.6, age: 0.45 }).bar([X, g, Z], [X, t, Z], 0.32, 0.32, 9); m.look({ col: 0x1b1d1f, rough: 0.8, age: 0.6 }).bar([X, t - 0.3, Z], [X, t + 0.45, Z + Math.sign(Z) * 0.35], 0.34, 0.34, 9).bar([X, t + 0.4, Z + Math.sign(Z) * 0.3], [X, t + 0.6, Z + Math.sign(Z) * 1.1], 0.34, 0.36, 9, true) }
  m.look({ tex: TEX.galvanised, col: 0xaab0b3, rough: 0.5, metal: 0.8, age: 0.4 }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(a * w, g, b * d, 0.2, top - g, 0.2, 'b'); m.box(0, top, 0, 5.6, 0.12, 4, '')
  { const n = Math.round((top - g) / 3.6), h = (top - g) / n; for (let k = 0; k < n; k++) { const y = g + k * h; for (const e of [-1, 1]) { m.box(0, y + h - 0.12, e * d, 2 * w, 0.12, 0.1, 'ew'); m.box(e * w, y + h - 0.12, 0, 0.1, 0.12, 2 * d, 'ns'); const s = (k + (e > 0 ? 1 : 0)) % 2 ? 1 : -1; m.bar([-s * w, y, e * d], [s * w, y + h, e * d], 0.05, 0.05, 4); m.bar([e * w, y, -s * d], [e * w, y + h, s * d], 0.05, 0.05, 4) } }
    m.look({ tex: PATTERN.bars, pitch: 0.5, fill: 0.1, col: 0xaab0b3 }, BUCKET.CUT); m.wall([[-2.8, -2], [2.8, -2], [2.8, 2], [-2.8, 2]], top + 0.12, top + 1.2, true); m.look({ col: 0xc7a52a, rough: 0.6 }); for (const e of [-1, 1]) { m.box(0, top + 1.16, e * 2, 5.6, 0.05, 0.05, ''); m.box(e * 2.8, top + 1.16, 0, 0.05, 0.05, 4, '') } }
  m.pop()
}
/** Chillers under blue sheet roofs along the lane at the north-west side, metres from N and from the wall. The mapped lane needs the first 12 m. */
export const STRIP = { x0: 95, x1: 143, z0: 13, z1: 16.6 }
const strip: Piece = (m, ctx, near) => on(m, N, W, L => { const g = (x: number, z: number) => ctx.ground.base(N[0] + (W[0] - N[0]) * x / L - (W[1] - N[1]) * z / L, N[1] + (W[1] - N[1]) * x / L + (W[0] - N[0]) * z / L)
  for (let i = 0; i < 4; i++) { const a = STRIP.x0 + i * 12, b = a + 11, y = g((a + b) / 2, 15), lo = Math.min(g(a, 13), g(b, 13), g(a, 16.6), g(b, 16.6)) - 0.3, c = 14.9; if (near) m.look({ tex: TEX.concrete, col: 0xb3b2ab, rough: 0.9 }); if (near) block(m, a, b, lo, y + 0.35, STRIP.z0, STRIP.z1, 'b'); m.look({ tex: near ? TEX.acp_panel : 0, col: 0xe6e9e8, rough: 0.5, age: 0.5 }); block(m, a + 0.8, b - 0.8, near ? y + 0.35 : lo, y + 2.6, c - 1.1, c + 1.1, 'b')
    m.look({ tex: near ? TEX.corrugated : 0, col: 0x66a9d8, rough: 0.55, age: 0.5 }); const q = [[a - 0.3, y + 4.7, STRIP.z1 + 0.4], [b + 0.3, y + 4.7, STRIP.z1 + 0.4], [b + 0.3, y + 5.3, STRIP.z0 - 0.4], [a - 0.3, y + 5.3, STRIP.z0 - 0.4]] as const; m.quad(q[0], q[1], q[2], q[3]); m.quad([q[3][0], q[3][1] - 0.04, q[3][2]], [q[2][0], q[2][1] - 0.04, q[2][2]], [q[1][0], q[1][1] - 0.04, q[1][2]], [q[0][0], q[0][1] - 0.04, q[0][2]]); if (!near) continue
    m.look({ col: 0x8f979b, rough: 0.5, metal: 0.4 }); for (const x of [a, (a + b) / 2, b]) { m.box(x, y - 0.4, STRIP.z0, 0.1, 5.6, 0.1, 'tb'); m.box(x, y - 0.4, STRIP.z1, 0.1, 5.1, 0.1, 'tb') } m.look({ col: 0x2d3338, rough: 0.7 }); for (let k = 0; k < 4; k++) m.lathe(a + 2 + k * 2.35, y + 2.6, c, [[0.8, 0], [0.8, 0.22], [0.68, 0.22], [0.68, 0.03], [0, 0.03]], 9)
    m.look({ tex: PATTERN.slats, pitch: 0.12, fill: 0.5, col: 0xaab1b4 }, BUCKET.CUT); face(m, a + 1, b - 1, y + 0.6, y + 2.3, c + 1.13); m.quad([b - 1, y + 0.6, c - 1.13], [a + 1, y + 0.6, c - 1.13], [a + 1, y + 2.3, c - 1.13], [b - 1, y + 2.3, c - 1.13]) }
  if (near) for (let i = 0; i < 3; i++) { const x = 146 + i * 2.9, y = g(x, 15.4); m.look({ col: WHITE, rough: 0.5, age: 0.5 }).lathe(x, y - 0.2, 15.4, [[1.25, 0], [1.25, 2.6], [1.1, 2.85], [0.4, 3.05], [0.4, 3.15], [0, 3.15]], 14) }
})
export const yard: readonly Piece[] = [service, under, chillers, cooling, stack(...STACKS[0] as [number, number]), stack(...STACKS[1] as [number, number]), strip]
