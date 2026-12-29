// Building 12B, "Accenture": two ribbon blocks in beige frames with a pale full-height core of three slots between them, dark glass under a beige band set back above.
// Front from the owner's aerials of 24 Dec 2026 (facts only: storeys counted, widths +-1.5 m, heights +-1.5 m tied to the ICESat-2 levels y 84.6 and 89). W and N walls: guess, as on its neighbour 12A.
import { type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { curtain, each, face, on, plant, punched, ribbons, roof, shelf, sides, spot, type P, type Ribbon } from '../mindspace/kit'
import { greyTower, ribWall } from './family'
import { B12B, G, type Draw } from './site'
import { bandBlock, beige, beigeBase, boxOn, C, glassStrip, hungPorch, plaster, skirt, ventPanels, volume, white } from './own'
const FH = 4.11, S = sides(B12B), F = S[0], L = F.L, HI = 80.4, CORE = 84.6, A = 27, B = 55.4, SOF = 26.1, TB = 68.8, ZB = 1.6, ZC = -1.6, ZG = -4.8 // blocks 1.6 m out, core 1.6 m and glass 4.8 m behind the mapped line
const r: Ribbon = { fh: FH, sill: 0.95, head: 3.1, deep: 0.3, bay: 1.5, seed: 140, glass: C.glass, mirror: 0.45, lit: 0.42, band: C.white }, Y0 = 26.5, N = 14, FLOOR = 25.8
const g0 = (ctx: Ctx) => (x: number) => { const p = spot(F.A, F.B, x, 1); return ctx.ground.base(p[0], p[1]) }, low = (ctx: Ctx) => Math.min(...B12B.map(p => ctx.ground.base(p[0], p[1]))) - 1.5
/** Beige frame round one ribbon block: head beam all along and one post beside the core. */
const frame = (m: Mesher, near: boolean, x0: number, x1: number, post: number) => { const b = beige(near), z = ZB + 0.25; m.look(b); m.box((x0 + x1) / 2, TB - 2.3, z - 0.6, x1 - x0 + 0.06, 2.5, 1.2, near ? 'n' : 'nb'); m.box(post, SOF - 0.4, z - 0.6, 3.36, TB - 2.3 - SOF + 0.4, 1.2, near ? 'nt' : 'ntb') }
const blocks: Draw = (m, ctx, near) => {
  // counted: ten rows in each block. The ribbons run on round the outer corners.
  for (const [a, b, left] of [[0, A, true], [B, L, false]] as const) { bandBlock(m, near, boxOn(F, a, b, ZB, ZG), Y0, 10, { ...r, seed: left ? 141 : 142 }, SOF, TB - 0.1, { front: left ? [0, 3.4] : [3.4, 0], left, right: !left }); on(m, F.A, F.B, () => frame(m, near, a, b, left ? A - 1.65 : B + 1.65)) }
  on(m, F.A, F.B, () => { const g = g0(ctx); beigeBase(m, near, 0.5, A, g, SOF, -0.6, 1.2); beigeBase(m, near, B, L - 0.5, g, SOF, -0.6, 1.2, [[64, 77]]); hungPorch(m, near, 63.2, 79, 25, ZB, 7, [[65, ZB], [71, ZB], [77.4, ZB]]) })
}
const core: Draw = (m, ctx, near) => {
  const g = g0(ctx), lo = Math.min(g(A), g(B)) - 1.5, mid = (A + B) / 2, y0 = 21.6, top = y0 + N * FH, w: [number, number][] = [[mid - 9.6, mid - 6.4], [mid - 1.65, mid + 1.65], [mid + 6.3, mid + 9.5]], D = 0.7, panel = { ...white(near), col: 0xbcc6d2 }
  volume(m, near, boxOn(F, A, B, ZC, -11), CORE, {
    0: () => { let from = 0; m.look(panel); for (const [a, b] of [...w.map(q => [q[0] - A, q[1] - A] as const), [B - A, B - A] as const]) { face(m, from, a, lo, CORE, 0, from, lo); if (b > a) { face(m, a, b, top, CORE, 0, a, top); face(m, a, b, lo, y0, 0, a, lo) } from = b }
      w.forEach(([p, q], k) => { const a = p - A, b = q - A; if (near) { m.look({ ...panel, col: 0x98a2ae }); m.quad([a, y0, 0], [a, y0, -D], [a, top, -D], [a, top, 0]).quad([b, y0, -D], [b, y0, 0], [b, top, 0], [b, top, -D]); shelf(m, [a, b], [a, b], top, 0, -D, false) }
        // Outer slots: dark glass with a pale bar at every storey. Middle slot: open landings behind pale breast walls.
        if (k !== 1) { glassStrip(m, near, a, b, y0, top, near ? -D : 0.01, FH, 143 + k, [3, 9], C.deep, 2); if (near) { m.look(panel); for (let i = 0; i < N; i++) m.box((a + b) / 2, y0 + i * FH - 0.12, -D + 0.15, b - a, 0.24, 0.3, 'new') } }
        else { m.look({ col: 0x23282e, rough: 0.9, age: 0 }); face(m, a, b, y0, top, near ? -D : 0.01); m.look({ ...panel, col: 0xaab1b9 }); for (let i = 0; i < N; i++) if (near) m.box((a + b) / 2, y0 + i * FH, -D + 0.3, b - a, 1.9, 0.5, 'ewn'); else face(m, a, b, y0 + i * FH, y0 + i * FH + 1.9, 0.03) } }) },
    1: s => { m.look(panel); face(m, 0, s.L, TB - 3, CORE) }, 2: s => { m.look(panel); face(m, 0, s.L, HI - 1.2, CORE) }, 3: s => { m.look(panel); face(m, 0, s.L, TB - 3, CORE) } }, { cope: 0xc6ccd2 })
}
const body: Draw = (m, ctx, near) => {
  const lo = low(ctx), ring: P[] = [spot(F.A, F.B, 0, ZG), spot(F.A, F.B, L, ZG), ...B12B.slice(2)]
  each(m, ring, q => { if (q.i === 0) { for (const [a, b] of [[0, A + 0.2], [B - 0.2, L]] as const) { curtain(m, near, q, TB - 1.2, 2, (HI - 2.9 - TB + 1.2) / 2, { tint: C.deep, mirror: 0.45, lit: 0.35, seed: 146, bay: 1.5, spandrel: 0.14, joints: 1 }, a, b); m.look(beige(near)); face(m, a, b, HI - 2.9, HI, 0.25); if (near) { shelf(m, [a, b], [a, b], HI - 2.9, 0.25, 0, false); m.look({ col: 0xb9c0c8, rough: 0.6, metal: 0.2 }); m.box((a + b) / 2, TB + 3.3, 0.08, b - a, 0.22, 0.16, 'n') } } m.look(beige(near)); m.box(L - 1.8, TB - 1, 0.1, 3.6, HI - TB + 1.02, 0.4, near ? 'nb' : 'nbt') }
    if (q.i === 2) ribbons(m, near, q, FLOOR, 13, { ...r, from: lo, to: HI, seed: 147, glass: C.deep, band: 0xcfd4d8 }) }) // guess: N side, never seen
  roof(m, near, ring, HI, { cope: 0xbfae98 }); const c = spot(F.A, F.B, 24, -30); plant(m, near, c[0], c[1], F.face, 24, 12, HI - (near ? 1.1 : 0), 4.2, 14)
  if (near) for (const q of S) { if (q.i) skirt(m, G(ctx), q, [[0, q.L]], 0.7, 0.1) }
}
const ends: Draw = (m, ctx, near) => {
  const lo = low(ctx), W = S[S.length - 1], E = S[1]; ribWall(m, near, W, FLOOR, 13, FH, lo, HI, { ...r, seed: 148 })
  // E wall, S end first: blank grey, framed louvres, paired small windows, then a plain grey tower a storey higher. aerial, upper half only; the rest repeated downward
  const t = 34.4, pale = 0xb3bbc1; greyTower(m, near, boxOn(E, t, E.L, 0.3, -12), lo, CORE + 0.4, FLOOR, 14, FH, { 0: [3, 10.5, 14.4, 19.5], 1: [3, 8], 3: [] }, 149, pale)
  on(m, E.A, E.B, () => punched(m, near, E, FLOOR, 13, { fh: FH, at: [29.2, 31], w: 0.95, h: 1.7, sill: 1, deep: 0.3, col: pale, tex: TEX.plaster_stained, rough: 0.9, metal: 0, age: 0.4, seed: 150, glass: 0x22303f, from: lo, to: HI - 0.2 }, 22.5, t)); on(m, E.A, E.B, () => { m.look(plaster(near, 0x99a2a9)); face(m, -ZG, 12.6, lo, HI - 0.2, 0); m.look(plaster(near, pale)); face(m, 12.6, 22.5, lo, HI - 0.2, 0); ventPanels(m, near, 14.2, 21.2, FLOOR + 0.7, 13, FH, 2.6) })
}
export const b12b: [string, Draw][] = [['12B ribbon blocks', blocks], ['12B core', core], ['12B body', body], ['12B ends', ends]]
