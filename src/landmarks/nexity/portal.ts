import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { gsc, type Piece, sc, Side } from './frame'
/**
 * Gate of Gowra Palladium on Knowledge City Road, from the owner's picture 02 (camera solved): flat white portal over two openings, the wider one over the lane at s 364 to 371, about 5.4 m high and 4 m deep;
 * beside it a long white hut with a sheet roof and slit windows. Both stand 1 m further in than read, so that the footpath stays free. guess: lamps under the beam.
 */
export const PORTAL = { s0: 352, s1: 374.8, c: 13.4, deep: 4, h: 5.4, posts: [0.5, 9.6, 22.3] } as const, HUT = [376.4, 380.6, 14.4, 26.4] as const
export const portalSide = (m: Mesher) => new Side(m, sc(PORTAL.s0, PORTAL.c), sc(PORTAL.s1, PORTAL.c))
export const portal: Piece = (m, ctx) => { const s = portalSide(m), P = PORTAL, y = Math.max(gsc(ctx, P.s0, P.c), gsc(ctx, P.s1, P.c)), L = s.L; s.in(() => {
  const WHITE = { col: 0xeceeec, rough: 0.5, age: 0.3 }, GREY = { tex: TEX.concrete, col: 0x9b9c99, rough: 0.8, age: 0.4 }, t = y + P.h
  for (const u of P.posts) { m.look(GREY); s.box(u - 0.42, u + 0.42, y - 1.5, t - 0.9, -P.deep + 0.12, -0.12, 'bt'); m.look(WHITE); for (const z of [0, -P.deep + 0.14]) s.box(u - 0.5, u + 0.5, y - 1.5, t - 0.9, z - 0.14, z, 'bt') }
  m.look(GREY); s.box(0, L, t - 0.8, t - 0.06, -P.deep + 0.14, -0.14, ''); m.look(WHITE); for (const z of [0, -P.deep + 0.14]) s.box(0, L, t - 0.9, t, z - 0.14, z, '')
  m.look({ col: 0xfff0d2, glow: 1, rough: 0.5, age: 0 }); for (const u of [3, 7, 12.8, 16, 19.2]) s.deck(u - 0.5, u + 0.5, -2.1, -1.9, t - 0.81, false)
  m.look({ tex: TEX.granite_clad, col: 0x8f8f8a, rough: 0.7 }); s.box(P.posts[1] - 1.1, P.posts[1] + 1.1, y - 1, y + 0.45, 0.1, 1.1); m.look({ tex: TEX.lawn, col: 0x4e6d35, rough: 0.95 }); s.box(P.posts[1] - 0.95, P.posts[1] + 0.95, y + 0.4, y + 1, 0.2, 1) })
  const [a, b, c, d] = HUT, h = new Side(m, sc(b, c), sc(b, d)), W = b - a, g = Math.max(gsc(ctx, a, c), gsc(ctx, b, c), gsc(ctx, a, d), gsc(ctx, b, d)); h.in(() => { m.look({ tex: TEX.plaster_clean, col: 0xe4e4df, rough: 0.75, age: 0.4 }); h.box(0, h.L, g - 1.2, g + 2.75, -W, 0); m.look({ tex: TEX.corrugated, col: 0xeeeeea, rough: 0.55, metal: 0.1, age: 0.35 }); h.box(-0.3, h.L + 0.3, g + 2.75, g + 2.95, -W - 0.3, 0.3, '')
    m.look({ col: 0x23282a, rough: 0.4 }); for (let u = 1.6; u < h.L - 1; u += 2.2) h.q(u - 0.14, u + 0.14, g + 0.9, g + 2.2, 0.02); m.look({ col: 0x5b6266, rough: 0.5 }); m.quad([-0.02, g - 0.3, -W + 1.2], [-0.02, g - 0.3, -W + 2.2], [-0.02, g + 2.1, -W + 2.2], [-0.02, g + 2.1, -W + 1.2]) }) }
