// What stands on a flat roof: parapet, stair head, water tanks, solar heaters, dishes, washing, bars left for a floor to come.
import type { Mesher } from '../core/mesh.ts'
import { cellHash, OPEN, type P2, type Plan, plantRoom } from './plan.ts'
import { PANEL, panel, pitched, rnd, rooftop } from './city.ts'
import { at01, shade, washing, type Taste } from './kit.ts'
import type { Skin } from './skin.ts'
/** Do bars run along the top of the parapet? */
const railed = (pl: Plan) => pl.lv > 1 && at01(cellHash(pl.seed, 8, 501), 0) < 0.42 && pl.par < 1.1
const flat = (pl: Plan) => !pitched(pl) && pl.st.pattern !== 'open'
/** Inner faces and coping of the parapet; the outer face belongs to the wall. */
export function parapet(m: Mesher, pl: Plan, t: Taste) {
  if (!flat(pl) || pl.par < 0.25) return; const T = 0.13, y0 = pl.roof - pl.yb, y1 = pl.top - pl.yb, q = cellHash(pl.seed, 8, 501), rail = railed(pl), o = 0.05
  for (const w of pl.walls) {
    m.push().move(w.ax, pl.yb, w.az).turn(Math.atan2(w.dz, w.dx) * 180 / Math.PI); m.look({ col: shade(t.wall, 0.86), rough: 0.92, age: 0.9 } as any).quad([w.L, y0, -T], [0, y0, -T], [0, y1, -T], [w.L, y1, -T])
    m.look({ col: at01(q, 1) < 0.55 && !plantRoom(pl.rec) ? t.trim : shade(t.wall, 0.8), rough: 0.9, age: 0.9 } as any).box(w.L / 2, y1 - 0.02, -T / 2, w.L + 2 * o, 0.08, T + 2 * o, '')
    if (rail && w.L > 1.5) { m.look({ col: t.metal, rough: 0.45, metal: 0.5 }); for (const f of [0.22, 0.42]) m.bar([0, y1 + f, -T / 2], [w.L, y1 + f, -T / 2], 0.02, 0.02, 4); for (let i = 0, n = Math.max(1, Math.round(w.L / 1.8)); i <= n; i++) m.bar([w.L * i / n, y1, -T / 2], [w.L * i / n, y1 + 0.43, -T / 2], 0.022, 0.022, 4) }
    m.pop()
  }
}
/** Plastic water tank: ribbed drum with a domed top and a lid. */
export function tank(m: Mesher, x: number, y: number, z: number, r: number, h: number, col: number, lod: number) {
  m.look({ col, rough: 0.42, age: 0.5 } as any); const p: [number, number][] = lod === 2 ? [[r * 0.96, 0], [r, 0.04], [r, h * 0.2], [r * 0.955, h * 0.22], [r * 0.955, h * 0.26], [r, h * 0.28], [r, h * 0.46], [r * 0.955, h * 0.48], [r * 0.955, h * 0.52], [r, h * 0.54], [r, h * 0.72], [r * 0.9, h * 0.83], [r * 0.42, h * 0.95], [r * 0.4, h * 1.01], [0, h * 1.03]] : lod === 1.5 ? [[r, 0], [r, h * 0.22], [r * 0.95, h * 0.25], [r, h * 0.28], [r, h * 0.72], [r * 0.9, h * 0.83], [r * 0.42, h * 0.95], [0, h * 1.03]] : [[r, 0], [r, h * 0.72], [r * 0.86, h * 0.85], [r * 0.4, h * 0.97], [0, h]]
  m.lathe(x, y, z, p, lod === 2 ? 14 : lod === 1.5 ? 10 : 8)
}
export function roofKit(k: Skin, m: Mesher, pl: Plan, t: Taste, lod: number) {
  if (!flat(pl)) return; const r = rooftop(pl), y = pl.roof, st = pl.st, q = cellHash(pl.seed, 9, 502), at = (u: number, v: number): P2 => [pl.mx + pl.ox * u - pl.oz * v, pl.mz + pl.oz * u + pl.ox * v], inside = (p: P2, d: number) => pl.walls.every(w => (p[0] - w.ax) * w.nx + (p[1] - w.az) * w.nz < -d), deg = Math.atan2(pl.oz, pl.ox) * 180 / Math.PI, plant = st.roof === 'plant'
  if (r.stair) {
    const s = r.stair; m.push().move(s.x, y, s.z).turn(deg); m.look({ col: at01(q, 0) < 0.7 ? t.wall : t.trim, rough: 0.9, age: 0.9 } as any).box(0, 0, 0, 2 * s.hw, s.h, 2 * s.hd, 'tb'); m.look({ col: shade(t.trim, 0.95), rough: 0.9, age: 0.9 } as any).box(0, s.h, 0, 2 * s.hw + 0.5, 0.14, 2 * s.hd + 0.5, '')
    if (lod === 2 || plant) { const f = at01(q, 1) < 0.5 ? 1 : -1; m.look({ col: at01(q, 2) < 0.5 ? 0x3a5f7d : 0x6d4a34, rough: 0.6 }).box(0.15, 0, f * (s.hd + 0.02), 0.85, 1.95, 0.05, 'b'); m.look({ col: t.trim, rough: 0.9 }).box(0.15, 2.05, f * (s.hd + 0.3), 1.3, 0.07, 0.6, '') }
    if (plant && lod >= 1) { m.look({ col: 0x9aa0a2, rough: 0.5, metal: 0.5 }); const n = Math.floor(2 * s.hw / 0.6); for (let i = 0; i < n; i++) m.box(-s.hw + 0.3 + i * 0.6, s.h * 0.45, s.hd + 0.03, 0.5, s.h * 0.4, 0.06, 'nb') } m.pop()
  }
  for (const a of r.tanks) {
    const onStair = !!r.stair && a.lift === r.stair.h; if (!onStair) { m.look({ col: st.id === 'brick_bare' ? 0x9a5a42 : 0x9c968a, rough: 0.92, age: 0.9 } as any).box(a.x, y + a.lift - 0.12, a.z, a.r * 2.3, 0.12, a.r * 2.3, ''); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.box(a.x + u * a.r * 0.85, y, a.z + v * a.r * 0.85, 0.23, a.lift - 0.12, 0.23, 'tb') }
    tank(m, a.x, y + a.lift + (onStair ? 0.14 : 0), a.z, a.r, a.h, a.col, lod === 2 && y - pl.yb > 7 ? 1.5 : lod); if (lod === 2 && y - pl.yb < 12) { m.look({ col: 0xd8d5cb, rough: 0.5 }).bar([a.x + a.r + 0.03, y + a.lift + 0.2, a.z], [a.x + a.r + 0.12, y, a.z], 0.03, 0.03, 5).bar([a.x + a.r + 0.12, y + 0.05, a.z], [a.x + a.r + 0.12 + pl.ox * 1.8, y + 0.05, a.z + pl.oz * 1.8], 0.03, 0.03, 5) }
  }
  if (r.pv.length) {
    m.look({ col: PANEL, rough: 0.12, metal: 0.3 }); for (const q of r.pv) m.quad(...panel(pl, q) as [any, any, any, any]); m.look({ col: 0xb9bec1, rough: 0.4, metal: 0.6 })
    for (const q of r.pv) { const [a, b, c, d] = panel(pl, q, -0.04) as [any, any, any, any]; m.quad(b, a, d, c); for (let i = 0, n = lod === 2 ? Math.max(1, Math.round(q.hw / 1.7)) : 1; i <= n; i++) { const p = (e: number[], f: number[]) => e.map((v, k) => v + (f[k] - v) * (0.04 + 0.92 * i / n)), h = p(d, c), l = p(a, b); m.bar([h[0], y, h[2]], h as any, 0.03, 0.03, 4).bar([l[0], y, l[2]], l as any, 0.03, 0.03, 4) } }
    if (lod === 2 && y - pl.yb < 25) { m.look({ col: 0x8d99a4, rough: 0.4, metal: 0.4 }); for (const q of r.pv) { const [a, b, c, d] = panel(pl, q, 0.006) as number[][], n = Math.round(q.hw * 2 / 1.05), at = (e: number[], f: number[], t: number) => e.map((v, k) => v + (f[k] - v) * t) as any; for (let i = 1; i < n; i++) { const t = i / n, w = 0.012 / q.hw; m.quad(at(a, b, t - w), at(a, b, t + w), at(d, c, t + w), at(d, c, t - w)) } } }
  }
  if (r.shed) {
    const s = r.shed, f = rnd(pl, 34) < 0.5 ? 1 : -1; m.push().move(s.x, y, s.z).turn(deg); if (s.open) { m.look({ col: 0x7d8284, rough: 0.55, metal: 0.5 }); const n = Math.max(1, Math.round(s.hw / 1.6)); for (let i = 0; i <= n; i++) for (const v of [-1, 1]) m.bar([(i / n * 2 - 1) * (s.hw - 0.1), 0, v * (s.hd - 0.1)], [(i / n * 2 - 1) * (s.hw - 0.1), s.h - 0.2 * f * v * (1 - 0.1 / s.hd), v * (s.hd - 0.1)], 0.035, 0.035, 4); m.look({ col: s.col, rough: 0.5, metal: 0.3, age: 0.7, tex: 25 } as any) } else { m.look({ col: rnd(pl, 35) < 0.5 ? shade(t.wall, 0.9) : 0x9a5a42, rough: 0.92, age: 0.9 } as any).box(0, 0, 0, 2 * s.hw - 0.3, 1, 2 * s.hd - 0.3, 'tb'); m.look({ col: s.col, rough: 0.55, metal: 0.3, age: 0.8, tex: 25 } as any).box(0, 1, 0, 2 * s.hw - 0.36, s.h - 1, 2 * s.hd - 0.36, 'tb') }
    m.quad([-s.hw - 0.2, s.h - 0.22 * f, s.hd + 0.25], [s.hw + 0.2, s.h - 0.22 * f, s.hd + 0.25], [s.hw + 0.2, s.h + 0.22 * f, -s.hd - 0.25], [-s.hw - 0.2, s.h + 0.22 * f, -s.hd - 0.25]).quad([s.hw + 0.2, s.h - 0.22 * f - 0.02, s.hd + 0.25], [-s.hw - 0.2, s.h - 0.22 * f - 0.02, s.hd + 0.25], [-s.hw - 0.2, s.h + 0.22 * f - 0.02, -s.hd - 0.25], [s.hw + 0.2, s.h + 0.22 * f - 0.02, -s.hd - 0.25]); if (!s.open) m.look({ col: 0x24282b, rough: 0.5 }).box(s.hw * 0.4, 1.05, s.hd - 0.14, 0.9, 0.85, 0.03, 'b').box(-s.hw * 0.5, 0, s.hd - 0.14, 0.8, 1.9, 0.04, 'b'); m.pop()
  }
  for (const c of r.cols) { m.push().move(c.x, y, c.z).turn(deg); m.look({ col: 0x9d978c, rough: 0.95, age: 0.8 } as any).box(0, 0, 0, 0.3, c.h, 0.3, 'b'); m.look({ col: 0x6e4a34, rough: 0.85, metal: 0.3 }); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.bar([u * 0.1, c.h, v * 0.1], [u * 0.12, c.h + 0.75 + (u + v) * 0.09, v * 0.1], 0.009, 0.009, 3); m.pop() }
  for (const a of r.plant) {
    m.push().move(a.x, y, a.z).turn(deg); m.look({ col: a.col, rough: 0.5, metal: 0.4, age: 0.7 }).box(0, a.y0, 0, 2 * a.hw, a.h, 2 * a.hd, a.room ? 'b' : '')
    if (a.room) { m.look({ col: 0x7f8587, rough: 0.5, metal: 0.4 }); for (let i = 0, n = lod === 2 ? 8 : 4; i < n; i++) m.box(0, 0.4 + i * (a.h - 0.6) / n, a.hd + 0.03, 2 * a.hw - 0.3, (a.h - 0.6) / n * 0.5, 0.07, 'nbew') }
    else { m.look({ col: 0x2f3335, rough: 0.6 }); for (const u of [-0.8, 0.8]) m.lathe(u, a.y0 + a.h, 0, [[0.62, 0], [0.62, 0.16], [0.12, 0.1]], lod === 2 ? 12 : 7); m.look({ col: 0x5b6062, rough: 0.6, metal: 0.4 }).box(0, a.y0 + 0.35, a.hd + 0.01, 2 * a.hw - 0.4, a.h - 0.7, 0.03, 'nbew'); if (lod === 2) for (const u of [-1.4, 1.4]) m.box(u, 0, 0, 0.12, a.y0, 2 * a.hd, 'tb') } m.pop()
  }
  if (at01(q, 3) < st.top.solar) { const p = at(-pl.hw * 0.3, pl.hd * 0.35); if (inside(p, 1.3)) { m.push().move(p[0], y, p[1]); m.look({ col: 0x14202f, rough: 0.12, metal: 0.3 }).quad([-0.95, 0.3, 0.75], [0.95, 0.3, 0.75], [0.95, 1.25, -0.6], [-0.95, 1.25, -0.6]); m.look({ col: 0xc6cbce, rough: 0.35, metal: 0.6 }).quad([0.95, 0.27, 0.74], [-0.95, 0.27, 0.74], [-0.95, 1.21, -0.63], [0.95, 1.21, -0.63]).bar([-1.05, 1.5, -0.75], [1.05, 1.5, -0.75], 0.24, 0.24, lod === 2 ? 10 : 6, true); m.look({ col: 0x7d8284, rough: 0.5, metal: 0.6 }); for (const s of [-0.85, 0.85]) m.bar([s, 0, -0.75], [s, 1.35, -0.75], 0.025, 0.025, 4).bar([s, 0, 0.72], [s, 0.3, 0.72], 0.025, 0.025, 4); m.pop() } }
  // From further away: a rail along the street side and a dish on its pole, so that the edge is not one straight cut.
  if (lod < 2) {
    for (const w of pl.walls) if (w.kind <= OPEN && w.L > 1.5 && railed(pl)) { m.look({ col: t.metal, rough: 0.45, metal: 0.5 }); const T = 0.065, a = [w.ax - w.nx * T, w.az - w.nz * T], b = [w.bx - w.nx * T, w.bz - w.nz * T]; for (const f of [0.22, 0.43]) m.bar([a[0], pl.top + f, a[1]], [b[0], pl.top + f, b[1]], 0.022, 0.022, 3); for (let i = 0, n = Math.max(1, Math.round(w.L / 1.8)); i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; m.bar([x, pl.top, z], [x, pl.top + 0.43, z], 0.022, 0.022, 3) } }
    if (at01(q, 4) < st.top.mast) { const p = at(pl.hw * 0.75, -pl.hd * 0.78); if (inside(p, 0.4)) { m.look({ col: 0x8e9294, rough: 0.5, metal: 0.5 }).bar([p[0], y, p[1]], [p[0], y + 1.25, p[1]], 0.03, 0.03, 3); m.push().move(p[0], y + 1.25, p[1]).turn(-15).tilt(-32).look({ col: at01(q, 5) < 0.6 ? 0xd9dad6 : 0x4a4f54, rough: 0.5 }).box(0, -0.3, 0.05, 0.6, 0.6, 0.04, ''); m.pop() } }
    if (st.roof === 'bare' || at01(q, 6) < 0.16) { m.look({ col: 0x6e4a34, rough: 0.85, metal: 0.3 }); for (const w of pl.walls) if (w.kind <= OPEN) for (let i = 0, n = Math.max(1, Math.round(w.L / 3.6)); i < n; i++) { const s = w.L * i / n + 0.3, x = w.ax + w.dx * s - w.nx * 0.25, z = w.az + w.dz * s - w.nz * 0.25, g = at01(cellHash(pl.seed, i, 503), 0) * 0.35; m.bar([x, pl.top - 0.1, z], [x + 0.03, y + pl.par + 0.55 + g, z], 0.035, 0.035, 3) } }
    return
  }
  if (at01(q, 4) < st.top.mast) for (let i = 0; i < 1 + (q >>> 27 & 1); i++) {
    // Home dishes here look to the south-east, high up.
    const p = at(pl.hw * (0.75 - i * 0.5), -pl.hd * 0.78); if (!inside(p, 0.4)) continue; m.look({ col: 0x8e9294, rough: 0.5, metal: 0.5 }).bar([p[0], y, p[1]], [p[0], y + 1.25, p[1]], 0.025, 0.025, 5); m.push().move(p[0], y + 1.25, p[1]).turn(165 - 180).tilt(-32); m.look({ col: at01(q, 5) < 0.6 ? 0xd9dad6 : 0x4a4f54, rough: 0.5 }); const N = 12
    for (const s of [1, -1]) { const c = m.v(0, 0, s > 0 ? 0 : -0.01, 0, 0, s, 0, 0); let u = 0; for (let j = 0; j <= N; j++) { const a = j / N * 6.2832, v = m.v(Math.cos(a) * 0.33, Math.sin(a) * 0.36, 0.09 + (s > 0 ? 0 : -0.01), 0, 0, s, 0, 0); if (j) s > 0 ? m.tri(c, u, v) : m.tri(c, v, u); u = v } } m.look({ col: 0x6b6f72, rough: 0.5 }).bar([0, -0.33, 0.09], [0, -0.12, 0.42], 0.012, 0.012, 4).box(0, -0.15, 0.42, 0.06, 0.09, 0.1, ''); m.pop()
  }
  // Rods of the columns for the floor that may come one day.
  if (st.roof === 'bare' || at01(q, 6) < 0.16) { m.look({ col: 0x6e4a34, rough: 0.85, metal: 0.3 }); for (const w of pl.walls) for (let i = 0, n = Math.max(1, Math.round(w.L / 3.6)); i < n; i++) { const s = w.L * i / n + 0.2, bx = w.ax + w.dx * s - w.nx * 0.2, bz = w.az + w.dz * s - w.nz * 0.2; for (const [u, v] of [[0, 0], [0.18, 0], [0, 0.18], [0.18, 0.18]]) { const g = at01(cellHash(pl.seed, i, 503), 0) * 0.35; m.bar([bx + u, y, bz + v], [bx + u + 0.03, y + pl.par + 0.55 + g, bz + v], 0.009, 0.009, 3) } } }
  if (at01(q, 7) < st.clutter.wash * 1.5 && pl.hw > 2.5) { const w = pl.walls[pl.front], a = Math.min(w.L - 0.8, 4.5), yy = pl.roof - pl.yb; if (a > 1.5) { const zz = -Math.min(1.6, pl.hd); washing(k, pl, w, 0.6, a, yy + 1.75, zz, q); m.look({ col: 0x7b7f80, rough: 0.6, metal: 0.4 }); for (const s of [0.6, a]) { const x = w.ax + w.dx * s + w.nx * zz, z = w.az + w.dz * s + w.nz * zz; m.bar([x, y, z], [x, y + 1.85, z], 0.022, 0.022, 4) } } }
}
