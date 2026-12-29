import type { Mesher } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { FENCE, fr, gy, type P, PAL, sc, Side } from './frame'
import { HUT, PORTAL, portalSide } from './portal'
import { ARCH, FRONT, LONG } from './foot'
import { lane, TENTS, WALL } from './garden'
import { BEDS, COURT, fences, ISLAND, RAMP, RAMPS, SE, STACK, totemAt, TOTEMS, TREEBOX, VENTBOX, WATER } from './site'
import { SOF20, TEN, THIRTY, type Tower, walls, walls20 } from './tower'
/** What stops a rider, as it is drawn: shopfronts behind the columns, the columns, fences with open gates, cabins, ramps, pools and beds. The lanes and the forecourts stay free. */
export function solids(s: Solids, ctx: Ctx) {
  const none = null as unknown as Mesher
  const wall = (a: P, b: P, h: number, lo = 1) => { const y0 = gy(ctx, a), y1 = gy(ctx, b); s.addWall(a[0], a[1], b[0], b[1], Math.min(y0, y1) - lo, Math.max(y0, y1) + h) }
  const line = (p: readonly P[], h: number) => { for (let i = 0; i + 1 < p.length; i++) wall(p[i], p[i + 1], h) }, ring = (p: readonly P[], h: number) => line([...p, p[0]], h)
  const upTo = (p: readonly P[], y: number) => { for (let i = 0; i + 1 < p.length; i++) s.addWall(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], Math.min(gy(ctx, p[i]), gy(ctx, p[i + 1])) - 1, y) }
  const post = (p: P, r: number, h: number) => { const y = gy(ctx, p); s.addCircle(p[0], p[1], r, y - 0.5, y + h) }, box = (s0: number, s1: number, c0: number, c1: number): P[] => [sc(s0, c0), sc(s1, c0), sc(s1, c1), sc(s0, c1)]
  const pair = (t: Tower) => { const w = walls(none, t), F = w.front.L, D = w.side.L
    upTo([w.front.at(9, -9), w.front.at(20, -9), w.front.at(20, -3.6), w.front.at(F - 4.4, -3.6), w.plaza.at(D, -4.4), w.back.at(F, 0), w.back.at(0.9, 0), w.side.at(D - 0.1, -3.6), w.side.at(20, -3.6), w.side.at(20, -9), w.front.at(9, -9)], t.sof)
    for (const u of FRONT) post(w.front.at(u, -1.3), 1.05, 12); for (const u of LONG) post(w.side.at(u, -1.3), 1.05, 12) }
  pair(TEN); pair(THIRTY)
  const t = walls20(none), L = t.end.L, D = t.se.L
  upTo([t.end.at(2, -8), t.end.at(L - 2, -8)], SOF20); for (const q of [t.se, t.nw]) upTo([q.at(0.5, 0), q.at(0.5, -8), q.at(8, -8), q.at(8, -3.6), q.at(D, -3.6)], SOF20)
  upTo([t.ne.at(0, 0), t.ne.at(t.ne.L, 0)], SOF20); for (const u of ARCH) post(t.end.at(u, -1.2), 0.95, 12); for (const q of [t.se, t.nw]) for (let u = 9; u <= D - 3; u += 11) post(q.at(u, -1.5), 0.85, 12)
  // Palladium: glass set back 2.6 m at the west corner
  const S = (i: number) => new Side(none, PAL[(i + 3) % 4], PAL[i]), sw = S(0), nw = S(3); upTo([sw.at(0, -2.6), sw.at(24, -2.6), sw.at(24, 0), PAL[0], PAL[1], PAL[2], nw.at(nw.L - 26, 0), nw.at(nw.L - 26, -2.6), nw.at(nw.L - 2.6, -2.6)], 110)
  const q = lane(none); line([WALL.u0, 43, 60, WALL.u1].map(u => q.at(u, WALL.z(u))), 2.9); for (const u of [4.4, 14.6]) post(q.at(u, 0.8), 0.8, 5); for (const [u, z] of TENTS) for (const a of [-1.5, 1.5]) for (const b of [-1.5, 1.5]) post(q.at(u + a, z + b), 0.05, 2.3)
  const G = portalSide(none); for (const u of PORTAL.posts) for (const z of [-0.5, -2, -3.5]) post(G.at(u, z), 0.5, 5); ring(box(...HUT), 2.9)
  for (const [a, b] of fences()) line([sc(a[0], a[1]), sc(b[0], b[1])], 2)
  for (const c of [82.6, 93, 106.6, 115.2, 166.4, 186.8]) post(sc(SE, c), 0.6, 2)
  for (const [a, b, c, d] of [[548, 553.4, 75.4, 81.6], [556.4, 560.4, 172.6, 176.4], [436.2, 439, 12.6, 18.4]] as const) ring(box(a, b, c, d), 3)
  for (const p of TOTEMS) post(totemAt(p), 0.75, 9); post(STACK, 1.5, 4.5); for (const [a, b] of [[548.6, 86], [548.6, 116], [556, 181.6]]) post(sc(a, b), 0.3, 1.1)
  ring(box(...ISLAND), 0.9); for (const b of BEDS) ring(box(...b), 0.32); for (const c of TREEBOX) ring(box(449, 452.4, c, c + 4.6), 0.8)
  for (const [a, b] of [[WATER[0], 488], [492.6, WATER[1]]]) ring(box(a, b, WATER[2], WATER[3]), 0.6)
  for (const [s0, s1, c0, c1] of [[529.8, 538.6, 28, 46], [529.8, 538.6, 151, 168.4], [399.4, 427.5, 30, 35.6]]) ring(box(s0, s1, c0, c1), 0.5)
  ring(box(...COURT), 4); for (const [a, b] of VENTBOX) ring(box(a - 1.4, a + 1.4, b - 3.1, b + 3.1), 2.3)
  for (const r of RAMPS) ring([fr(r.s0, RAMP.d0), fr(r.s1, RAMP.d0), fr(r.s1, RAMP.d0 + RAMP.w), fr(r.s0, RAMP.d0 + RAMP.w)], 3)
  ring([fr(467.7, FENCE + 3.2), fr(473.9, FENCE + 3.2), fr(473.9, FENCE + 6), fr(467.7, FENCE + 6)], 2.3)
}
