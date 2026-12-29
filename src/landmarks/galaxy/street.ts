import { BUCKET, type Mesher, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { words } from '../../build/letters'
import { hoarding } from '../mindspace/kit'
import { block, dist, face, g, N, off, on, type P, S, W } from './frame'
/**
 * Galaxy's street front after the street survey of October 2026 (docs/research/corridor-knowledge.md, stations 550 to 950): entrance canopy, low stone wall with the name, white totem, fence and garden wall,
 * car-park entrance in a brown wall, long brown shed roof along the footpath, white hoarding behind the last corner. The survey gives stations on the road, so places along the front are good to about 8 m;
 * the distance from the building follows the lanes and footpaths of our ground. guess: sizes of canopy, wall and shed.
 */
/** Runs along the front: u0 to u1 metres along the face from a to b, `o` metres before it. */
export interface Run { a: P; b: P; u0: number; u1: number; o: number }
export const FENCES: readonly Run[] = [{ a: W, b: S, u0: -8, u1: 88, o: 26.4 }, { a: W, b: S, u0: 105.5, u1: 163, o: 26.4 }, { a: N, b: W, u0: -46, u1: -29.5, o: 40.6 }, { a: N, b: W, u0: -23, u1: 2, o: 41.6 }, { a: N, b: W, u0: 32, u1: 46, o: 47 }]
/** Retaining wall with a dark metal fence on top; every piece stands level, so the top steps down with the street. */
export const fence = (i: number) => (m: Mesher, ctx: Ctx) => { const f = FENCES[i], n = Math.max(1, Math.round((f.u1 - f.u0) / 6)), w = (f.u1 - f.u0) / n
  on(m, f.a, f.b, () => { for (let k = 0; k < n; k++) { const x0 = f.u0 + k * w, x1 = x0 + w, y0 = g(ctx, off(f.a, f.b, x0, f.o)), y1 = g(ctx, off(f.a, f.b, x1, f.o)), y = Math.max(y0, y1) + 0.8, lo = Math.min(y0, y1) - 0.4
    m.look({ tex: TEX.granite_clad, col: 0x85796a, rough: 0.8, age: 0.45 }); block(m, x0, x1, f.o - 0.3, f.o, lo, y, 'b'); m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.18, col: 0x26282a, rough: 0.5 }, BUCKET.CUT); face(m, x0, x1, y, y + 1.4, f.o - 0.15)
    m.look({ col: 0x26282a, rough: 0.5, metal: 0.3 }); block(m, x0, x1, f.o - 0.18, f.o - 0.12, y + 1.32, y + 1.4, 'b'); block(m, x0 - 0.05, x0 + 0.05, f.o - 0.2, f.o - 0.1, y, y + 1.5, 'b') } }) }
/** Canopy before the north-west end, over the drop-off lane: flat, warm wood below, six brown columns that widen upwards. */
export const CANOPY = { u0: 2, u1: 31, o0: 5.4, o1: 20.6, y: 34, posts: [[5, 6.4], [16, 8.6], [27, 9.4], [5, 18.8], [16, 19], [28, 19.8]] } as const
export const canopy = (m: Mesher, ctx: Ctx) => on(m, N, W, () => { const { u0, u1, o0, o1, y } = CANOPY
  m.look({ col: 0x4a3b32, rough: 0.5, metal: 0.3, age: 0.2 }); block(m, u0, u1, o0, o1, y, y + 0.6, 'b'); m.look({ tex: TEX.plywood, col: 0xa8744a, rough: 0.6, glow: 0.22 }); m.quad([u0, y, o0], [u1, y, o0], [u1, y, o1], [u0, y, o1])
  m.look({ col: 0xfff0d2, glow: 1, rough: 0.5, age: 0 }); for (let u = u0 + 2.5; u < u1; u += 4) for (const o of [o0 + 2.4, (o0 + o1) / 2, o1 - 2.4]) m.quad([u - 0.13, y - 0.012, o - 0.13], [u + 0.13, y - 0.012, o - 0.13], [u + 0.13, y - 0.012, o + 0.13], [u - 0.13, y - 0.012, o + 0.13])
  m.look({ col: 0x5e4433, rough: 0.55, metal: 0.2, age: 0.25 }); for (const [u, o] of CANOPY.posts) { const b = g(ctx, off(N, W, u, o)) - 0.4; m.lathe(u, b, o, [[0.3, 0], [0.34, 1.2], [0.8, y - b + 0.02]], 10) } })
/** Low stone wall with the name beside the gate, white totem. */
export const NAME = { u0: 3, u1: 13.6, o: 41.6 } as const, TOTEM = [15, 42] as const
export const name = (m: Mesher, ctx: Ctx) => on(m, N, W, () => { const { u0, u1, o } = NAME, y = Math.max(g(ctx, off(N, W, u0, o)), g(ctx, off(N, W, u1, o)))
  m.look({ tex: TEX.granite_rock, col: 0x9a8f80, rough: 0.9, age: 0.3 }); block(m, u0, u1, o - 0.5, o, y - 1, y + 1.25, 'b'); m.look({ tex: TEX.granite_clad, col: 0x6e665c, rough: 0.6 }); block(m, u0 - 0.1, u1 + 0.1, o - 0.6, o + 0.1, y + 1.25, y + 1.35, '')
  m.look({ col: 0xf1f1ec, rough: 0.4, glow: 0.7, age: 0.1 }); words(m, 'GALAXY', (u0 + u1) / 2, y + 0.32, o + 0.02, 0.7, { d: 0.05, mid: true })
  const t = g(ctx, off(N, W, TOTEM[0], TOTEM[1])); m.look({ col: 0xeceeec, rough: 0.45, glow: 0.35, age: 0.2 }); block(m, TOTEM[0] - 0.75, TOTEM[0] + 0.75, TOTEM[1] - 0.2, TOTEM[1] + 0.2, t - 0.4, t + 5, 'b'); m.look({ col: 0x2a2c2f, rough: 0.5 }); words(m, 'GALAXY', TOTEM[0], t + 4.2, TOTEM[1] + 0.215, 0.24, { d: 0, mid: true }); m.look({ col: 0x9aa0a2, rough: 0.6 }); for (let k = 0; k < 7; k++) face(m, TOTEM[0] - 0.55, TOTEM[0] + 0.1 + (k * 37 % 5) * 0.08, t + 1.3 + k * 0.36, t + 1.42 + k * 0.36, TOTEM[1] + 0.21) })
/** Car-park entrance: brown wall from the lane up to the level of the platform, two dark mouths (our ground has an in and an out lane there, 10 m apart) with height bars, planted on top. */
export const PARK = { u0: 78, u1: 118, o0: 11.4, o1: 16.8, a: 88.4, b: 104.2, h: 3 } as const
export const park = (m: Mesher, ctx: Ctx) => on(m, W, S, () => { const q = PARK, y = g(ctx, off(W, S, (q.a + q.b) / 2, q.o1)), top = 28, lo = Math.min(g(ctx, off(W, S, q.u0, q.o1)), g(ctx, off(W, S, q.u1, q.o1)), g(ctx, off(W, S, q.u1, q.o0))) - 0.6
  m.look({ tex: TEX.granite_clad, col: 0x6d4b39, rough: 0.7, age: 0.35 }); face(m, q.u0, q.a, lo, top, q.o1); face(m, q.b, q.u1, lo, top, q.o1, q.b); face(m, q.a, q.b, y + q.h, top, q.o1, q.a, 3)
  m.quad([q.u0, lo, q.o0], [q.u0, lo, q.o1], [q.u0, top, q.o1], [q.u0, top, q.o0]).quad([q.u1, lo, q.o1], [q.u1, lo, q.o0], [q.u1, top, q.o0], [q.u1, top, q.o1]).quad([q.u1, lo, q.o0], [q.u0, lo, q.o0], [q.u0, top, q.o0], [q.u1, top, q.o0])
  m.look({ col: 0x111214, rough: 0.95, age: 0 }); face(m, q.a, q.b, lo, y + q.h, q.o1 - 4.4); m.look({ col: 0x2b2826, rough: 0.9 }); m.quad([q.a, lo, q.o1], [q.a, lo, q.o1 - 4.4], [q.a, y + q.h, q.o1 - 4.4], [q.a, y + q.h, q.o1]).quad([q.b, lo, q.o1 - 4.4], [q.b, lo, q.o1], [q.b, y + q.h, q.o1], [q.b, y + q.h, q.o1 - 4.4]).quad([q.a, y + q.h, q.o1 - 4.4], [q.b, y + q.h, q.o1 - 4.4], [q.b, y + q.h, q.o1], [q.a, y + q.h, q.o1])
  m.look({ tex: TEX.granite_clad, col: 0x8b7a6c, rough: 0.6 }); block(m, q.u0 - 0.1, q.u1 + 0.1, q.o1 - 0.35, q.o1 + 0.12, top, top + 0.3, ''); m.look({ tex: TEX.lawn, col: 0x5b7a42, rough: 0.95 }); m.quad([q.u0, top + 0.05, q.o1 - 0.35], [q.u1, top + 0.05, q.o1 - 0.35], [q.u1, top + 0.05, q.o0], [q.u0, top + 0.05, q.o0])
  for (let k = 0; k < 16; k++) { m.look({ col: k % 2 ? 0x1c1c1c : 0xe8b21c, rough: 0.6, glow: 0.1, age: 0.3 }); const w = (q.b - q.a) / 16; face(m, q.a + k * w, q.a + (k + 1) * w, y + q.h - 0.32, y + q.h - 0.06, q.o1 + 0.14) }
  m.look({ tex: TEX.granite_clad, col: 0x6d4b39, rough: 0.7, age: 0.35 }); block(m, q.a + 7.3, q.a + 8.5, q.o1 - 4.4, q.o1 - 0.02, lo, y + q.h, 'nbt')
  m.look({ col: 0xfff0d2, glow: 0.9 }); for (const u of [q.a + 2.5, q.b - 2.5]) m.quad([u - 0.5, y + q.h - 0.03, q.o1 - 2.2], [u + 0.5, y + q.h - 0.03, q.o1 - 2.2], [u + 0.5, y + q.h - 0.03, q.o1 - 2], [u - 0.5, y + q.h - 0.03, q.o1 - 2]) })
/** Long brown sheet-metal roof on frames beside the footpath; white wall with louvres and planters under it. */
export const SHED = { u0: 165, u1: 197, o0: 20.2, o1: 25.6 } as const
export const shed = (m: Mesher, ctx: Ctx) => on(m, W, S, () => { const q = SHED, y = g(ctx, off(W, S, q.u0, q.o1)) + 3, G = (u: number, o: number) => g(ctx, off(W, S, u, o)), n = 8, w = (q.u1 - q.u0) / n
  m.look({ tex: TEX.corrugated, col: 0x6e4a38, rough: 0.6, metal: 0.2, age: 0.45 }); m.quad([q.u0 - 0.4, y, q.o1 + 0.3], [q.u1 + 0.4, y, q.o1 + 0.3], [q.u1 + 0.4, y + 0.75, q.o0 - 0.3], [q.u0 - 0.4, y + 0.75, q.o0 - 0.3], 0, 0, 33, 6).quad([q.u1 + 0.4, y - 0.05, q.o1 + 0.3], [q.u0 - 0.4, y - 0.05, q.o1 + 0.3], [q.u0 - 0.4, y + 0.7, q.o0 - 0.3], [q.u1 + 0.4, y + 0.7, q.o0 - 0.3], 0, 0, 33, 6)
  m.look({ col: 0x5a3c2e, rough: 0.55, metal: 0.3 }); block(m, q.u0 - 0.4, q.u1 + 0.4, q.o1 + 0.26, q.o1 + 0.34, y - 0.22, y + 0.02, ''); for (let i = 0; i <= n; i++) { const u = q.u0 + i * w; block(m, u - 0.07, u + 0.07, q.o1 - 0.07, q.o1 + 0.07, G(u, q.o1) - 0.3, y, 'bt'); m.bar([u, y - 0.08, q.o1], [u, y + 0.62, q.o0], 0.06, 0.06, 4) }
  for (let i = 0; i < n; i++) { const a = q.u0 + i * w, b = a + w, lo = Math.min(G(a, q.o0), G(b, q.o0)) - 0.4; m.look({ tex: TEX.plaster_clean, col: 0xe5e4de, rough: 0.8, age: 0.4 }); block(m, a, b, q.o0 - 0.2, q.o0, lo, y + 0.45, 'bew'); if (i % 2) { m.look({ col: 0x8f9694, rough: 0.5, metal: 0.2 }); for (let k = 0; k < 9; k++) block(m, a + 0.6, b - 0.6, q.o0, q.o0 + 0.07, y - 1.9 + k * 0.2, y - 1.8 + k * 0.2, 'nb') } else { const p = G((a + b) / 2, q.o0 + 0.5); m.look({ tex: TEX.concrete, col: 0xb9b2a6, rough: 0.85, age: 0.4 }); block(m, a + 0.5, b - 0.5, q.o0 + 0.1, q.o0 + 0.75, p - 0.3, p + 0.55, 'b'); m.look({ tex: TEX.lawn, col: 0x4e6d35, tri: true, rough: 0.95 }); for (let k = 0; k < 4; k++) m.lathe(a + 0.95 + k * 0.7, p + 0.5, q.o0 + 0.42, [[0.1, 0], [0.32, 0.25], [0.26, 0.5], [0.02, 0.66]], 6) } } })
/** White sheets with gaps behind the last corner, 4 m high. */
export const WHITE: readonly (readonly [number, number])[] = [[203, 209], [218.5, 244]]
export const white = (m: Mesher, ctx: Ctx) => { for (const [a, b] of WHITE) hoarding(m, true, [off(W, S, a, 26.6), off(W, S, b, 26.6)], (x, z) => ctx.ground.base(x, z), 4, 0xe4e5e2) }
export const LSW = dist(W, S)
