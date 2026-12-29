import type { Mesher } from '../../core/mesh'
import { BUCKET, GLASS, PATTERN, ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { gy, type Side } from './frame'
import { B20, BACK, BF, BS, CUTIN, SOF20, spread, type Tower, walls, walls20 } from './tower'
/**
 * Ground floor and mezzanine. Counted on two award photos: big grey stone columns 1.9 m square on an 11 m grid, shopfronts 3.3 m high under black fascias, over them a planted terrace slab with
 * a band of frosted and clear glass (2.6 m) on the plaza side and on the inner half of the front; the outer corner stays open over both storeys, with a planted island and a pool under it.
 * Real forecourts are level, our ground slopes by up to 5 m under each tower: fronts start at the ground bay by bay, everything above keeps one level.
 */
export const GRID = 11, STONE = 0x97968f, BLACK = 0x17191b
/** Terrace slab over the shops: underside. */
export const slabOf = (ctx: Ctx, t: Tower, p: Side) => Math.min(t.sof - 3, Math.max(gy(ctx, p.at(1, 1)), gy(ctx, p.at(p.L / 2, 1)), gy(ctx, p.at(p.L - 1, 1))) + 5.6)
const g = (ctx: Ctx, s: Side, u: number, z: number) => gy(ctx, s.at(u, z))
export const low = (ctx: Ctx, s: Side, a: number, b: number, z: number) => Math.min(g(ctx, s, a, z), g(ctx, s, b, z)), high = (ctx: Ctx, s: Side, a: number, b: number, z: number) => Math.max(g(ctx, s, a, z), g(ctx, s, b, z))
/** Shopfronts between piers from u0 to u1 at depth z, up to `top`. */
function shops(ctx: Ctx, s: Side, u0: number, u1: number, z: number, top: number, near: boolean, seed: number, rooms: number = ROOMS.shop) {
  const m = s.m, n = Math.max(1, Math.round((u1 - u0) / GRID)), w = (u1 - u0) / n
  if (!near) { m.glass(PANE.darkGreen[0], 0.35, 0.95, seed, { rooms, spandrel: 0.1, joints: 2 }); s.q(u0, u1, low(ctx, s, u0, u1, z) - 0.3, top, z, z, 0, 0, n * 5, 2); return }
  for (let i = 0; i < n; i++) { const a = u0 + i * w, b = a + w, lo = low(ctx, s, a, b, z), hi = high(ctx, s, a, b, z), head = Math.min(top - 0.5, hi + 3.3), fas = Math.min(top, head + 0.95)
    m.look({ tex: TEX.granite_clad, col: 0x5d5d5a, rough: 0.5, age: 0.3 }); s.q(a, b, lo - 0.4, hi + 0.12, z + 0.04); m.glass(GLASS.clear[0], 0.22, 1, seed + i, { rooms, spandrel: 0, joints: 2 }); s.q(a, b, hi + 0.12, head, z, z, 0, 0, 5, 1)
    m.look({ col: BLACK, rough: 0.45, age: 0.15 }); s.box(a + 0.1, b - 0.1, head, fas, z, z + 0.22, 'n'); if (top - fas > 0.4) { m.glass(PANE.darkGreen[0], 0.4, 0.7, seed + i + 20, { rooms: ROOMS.lobby, spandrel: 0.05, joints: 2 }); s.q(a, b, fas, top, z, z, 0, 0, 5, 1) }
    m.look({ col: 0x2a2e30, rough: 0.4, metal: 0.4 }); for (const u of [a + w * 0.4, a + w * 0.6]) s.box(u - 0.04, u + 0.04, hi, head, z, z + 0.08, 'n') }
}
/** Stone columns on the grid. */
function columns(ctx: Ctx, s: Side, at: readonly number[], z: number, top: number, w = 1.9) { const m = s.m; m.look({ tex: TEX.granite_clad, col: STONE, rough: 0.5, age: 0.3 }); for (const u of at) { s.box(u - w / 2, u + w / 2, g(ctx, s, u, z) - 0.8, top, z - w / 2, z + w / 2, 'bt') } }
const lamps = (s: Side, us: readonly number[], z: number, y: number) => { s.m.look({ col: 0xfff0d2, glow: 1, rough: 0.5, age: 0 }); for (const u of us) s.deck(u - 0.14, u + 0.14, z - 0.14, z + 0.14, y, false) }
const run = (a: number, b: number, d: number) => { const r: number[] = []; for (let u = a; u <= b + 0.01; u += d) r.push(u); return r }
export const FRONT = [1.5, 12.5, 23.5, 34.5, 45.5], LONG = [12.5, 23.5, 34.5, 45.5, 56.5, 67.5], OPEN = 20, IN = 3.6, HALL = 9
export function base(m: Mesher, ctx: Ctx, t: Tower, near: boolean) {
  const w = walls(m, t), sof = t.sof, slab = slabOf(ctx, t, w.plaza), F = w.front.L, D = w.side.L
  w.front.in(() => { const s = w.front; columns(ctx, s, near ? FRONT : [1.5, 23.5, 45.5], -1.3, sof); shops(ctx, s, OPEN, F - IN, -IN, near ? slab : sof, near, t.seed + 60)
    // hall behind the open corner: tall glass, warm ceiling
    m.glass(GLASS.clear[0], 0.25, 1, t.seed + 70, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }); s.q(HALL, OPEN, low(ctx, s, HALL, OPEN, -HALL) - 0.3, sof, -HALL, -HALL, 0, 0, 5, 2); s.r(OPEN, -IN, -HALL, low(ctx, s, OPEN, OPEN, -HALL) - 0.3, sof, -1, 3, 2)
    if (!near) return
    m.look({ tex: TEX.granite_clad, col: STONE, rough: 0.5, age: 0.3 }); for (const u of [1.5, 12.5, 23.5]) spread(s, u, sof - 0.02, -2.25, -0.35, 0.95, 3.4, 3, u < 2 ? [1] : [-1, 1])
    m.look({ col: 0xe9e7df, rough: 0.6, glow: 0.12, age: 0.2 }); s.deck(BF, F, -IN - 2, 0, slab, false); band(s, BF, F, 0, slab); m.look({ tex: TEX.plaster_clean, col: 0xdcdbd4, rough: 0.7 }); s.r(BF, 0, -IN, slab, slab + 1.15, -1); s.deck(BF, F - CUTIN - 0.4, -IN, 0, slab + 1.1); m.glass(PANE.darkGreen[0], 0.4, 0.8, t.seed + 80, { rooms: ROOMS.lobby, spandrel: 0.05, joints: 2 }); s.q(OPEN, F, slab, sof, -IN, -IN, 0, 0, 16, 1); lamps(s, run(3, F - 7, 4), -2.8, sof - 0.02); lamps(s, run(4, 19, 5), -6.4, sof - 0.02); lamps(s, run(BF + 2, F - 2, 3.4), -1.8, slab - 0.02) })
  w.side.in(() => { const s = w.side; if (near) columns(ctx, s, LONG, -1.3, sof); shops(ctx, s, OPEN, D - 3, -IN, sof, near, t.seed + 62, ROOMS.lobby); m.glass(GLASS.clear[0], 0.25, 1, t.seed + 71, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }); s.q(HALL, OPEN, low(ctx, s, HALL, OPEN, -HALL) - 0.3, sof, -HALL, -HALL, 0, 0, 5, 2); s.r(OPEN, -IN, -HALL, low(ctx, s, OPEN, OPEN, -HALL) - 0.3, sof, -1, 3, 2)
    if (near) { m.look({ tex: TEX.granite_clad, col: STONE, rough: 0.5, age: 0.3 }); spread(s, 1.5, sof - 0.02, -2.25, -0.35, 0.95, 3.4, 3, [1]); for (const u of [12.5, 23.5, 34.5]) spread(s, u, sof - 0.02, -2.25, -0.35, 0.95, 3.4, 3); lamps(s, run(5, D - 4, 5.5), -2.8, sof - 0.03) } })
  w.plaza.in(() => { const s = w.plaza; if (!near) { m.look({ col: 0xc9ceca, rough: 0.5 }); s.q(0, D, slab, slab + 2.5, 0); shops(ctx, s, 0.2, D, -4.4, slab, false, t.seed + 64); return }
    shops(ctx, s, 0.2, D, -4.4, slab, true, t.seed + 64); m.look({ col: 0xe9e7df, rough: 0.6, glow: 0.12, age: 0.2 }); s.deck(0, D, -4.6, 0, slab, false); m.look({ tex: TEX.footpath_tile, col: 0xb9b6ac, rough: 0.8 }); s.deck(0, D, -CUTIN - 0.4, 0, slab + 1.1); band(s, 0, D, 0, slab); m.glass(PANE.darkGreen[0], 0.4, 0.8, t.seed + 81, { rooms: ROOMS.lobby, spandrel: 0.05, joints: 2 }); s.q(0, D, slab + 1.1, sof, -CUTIN, -CUTIN, 0, 0, 34, 1)
    columns(ctx, s, run(1.2, D, GRID), -3.9, slab, 1.5); lamps(s, run(3, D - 2, 3.67), -1.4, slab - 0.02) })
  w.back.in(() => { const s = w.back; m.look({ tex: TEX.granite_clad, col: 0x86857e, rough: 0.6, age: 0.4 }); s.q(BACK, s.L, low(ctx, s, 1, s.L - 1, 0.5) - 1, sof, 0); if (!near) return; m.look({ tex: TEX.shutter, col: 0x7f888b, rough: 0.5, metal: 0.3 }); for (const u of [12, 24, 36]) { const y = g(ctx, s, u, 0.5); s.box(u - 2.4, u + 2.4, y - 0.4, Math.min(sof - 0.5, y + 3.6), 0, 0.08, 'nb') } })
}
/** The terrace band: pale ribbed panels under a light edge, as in the owner's picture 31; it is not see-through. */
function band(s: Side, a: number, b: number, z: number, slab: number) { const m = s.m, n = Math.round((b - a) / 1.1); m.look({ col: 0xdfe5e2, rough: 0.4, glow: 0.2, age: 0.2 }); s.q(a, b, slab, slab + 1.18, z); m.look({ tex: TEX.corrugated, col: 0xc6cdcb, rough: 0.45, age: 0.25 }); s.q(a, b, slab + 1.26, slab + 2.52, z); m.look({ col: 0x8d9698, rough: 0.4, metal: 0.4 }); for (const y of [slab - 0.06, slab + 1.18, slab + 2.52]) s.box(a, b, y, y + 0.09, z - 0.06, z + 0.05, 'n'); for (let i = 0; i <= n; i += 2) { const u = a + i * (b - a) / n; s.q(u - 0.04, u + 0.04, slab, slab + 2.55, z + 0.04) } }
/** Foot of tower 20: open portico towards Knowledge City Road whose columns spread into arches, hall behind; shops along the plaza side. */
export const ARCH = [1.4, 13.5, 25.6, 37.6]
export function base20(m: Mesher, ctx: Ctx, near: boolean) {
  const w = walls20(m), s = w.end, D = w.se.L
  s.in(() => { columns(ctx, s, ARCH, -1.2, SOF20, 1.7)
    m.glass(GLASS.clear[0], 0.25, 1, 91, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }); s.q(2, s.L - 2, low(ctx, s, 2, s.L - 2, -8) - 0.5, SOF20, -8, -8, 0, 0, 16, 2)
    if (!near) return
    for (let i = 0; i < 3; i++) { const a = ARCH[i] + 0.85, b = ARCH[i + 1] - 0.85, N = 10, drop = (u: number) => { const e = Math.min(u - a, b - u), R = 3.4; return e >= R ? 0.28 : 0.28 + 2.7 * (1 - Math.sqrt(Math.max(0, 1 - ((R - e) / R) ** 2))) }
      m.look({ tex: TEX.granite_clad, col: STONE, rough: 0.5, age: 0.3 }); for (let k = 0; k < N; k++) { const p = (q: number) => a + (b - a) * (0.5 - 0.5 * Math.cos(Math.PI * q / N)), u = p(k), v = p(k + 1), y0 = SOF20 - drop(u), y1 = SOF20 - drop(v); for (const z of [-0.35, -2.05]) z > -1 ? m.quad([u, y0, z], [v, y1, z], [v, SOF20, z], [u, SOF20, z]) : m.quad([v, y1, z], [u, y0, z], [u, SOF20, z], [v, SOF20, z]); m.quad([u, y0, -2.05], [v, y1, -2.05], [v, y1, -0.35], [u, y0, -0.35]) } }
    lamps(s, run(4, 36, 4), -4.4, SOF20 - 0.02) })
  for (const q of [w.se, w.nw]) q.in(() => { const z = -IN; q.r(0.5, 0, -8, low(ctx, q, 0, 8, -4) - 0.5, SOF20 - 3, 1); if (near) columns(ctx, q, run(9, D - 3, GRID), -1.5, SOF20, 1.5)
    shops(ctx, q, 8, D - 1, z, SOF20, near, q === w.se ? 92 : 96); if (near) lamps(q, run(6, D - 4, 5.5), -2.4, SOF20 - 0.02) })
  w.ne.in(() => { m.look({ tex: TEX.granite_clad, col: 0x86857e, rough: 0.6, age: 0.4 }); w.ne.q(BACK, w.ne.L - BACK, low(ctx, w.ne, 1, 38, 0.5) - 1, SOF20, 0); if (near) { m.look({ tex: PATTERN.slats, pitch: 0.3, fill: 0.55, col: 0x747c7e, rough: 0.5 }, BUCKET.CUT); w.ne.q(12, 27, high(ctx, w.ne, 12, 27, 0.5) + 0.6, SOF20 - 1, 0.06) } })
}
export { B20, BF, BS }
