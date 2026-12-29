// Between the house and the road: compound walls, gates, pillars, name plates. The same outline feeds the drawing and collision.
import type { Mesher } from '../core/mesh.ts'
import { cellHash, FRONT, PAT, type City, type Plan, type Wall } from './plan.ts'
import { at01, board, frame, lettered, shade, taste, type Taste } from './kit.ts'
import { smallUv, type Face } from './signs.ts'
import type { Skin } from './skin.ts'
export interface Fence { w: Wall; /** metres out from the wall */ d: number; s0: number; s1: number; /** gate from and to, along s */ g0: number; g1: number; h: number; style: number; left: boolean; right: boolean; open: boolean }
/** Bay of the front door in a house without shops, or -1. */
export function doorBay(pl: Plan) { const w = pl.walls[pl.front]; return w.ground === 'same' && w.L > 2.4 && w.kind < 3 && w.pat !== PAT.sheet && w.pat < PAT.curtain ? Math.min(w.nb - 1, Math.floor(w.nb * (0.3 + 0.4 * taste(pl).r(21)))) : -1 }
/** Stairs along the wall, for a door more than 1.8 m above the ground: a landing at the door and one flight to the left or right. */
export interface Flight { w: Wall; s: number; W: number; dir: number; n: number; tread: number; drop: number; deep: number }
export function flight(pl: Plan): Flight | null {
  const w = pl.walls[pl.front], lobby = w.ground === 'lobby', i = doorBay(pl); if (w.drop < 1.8 || !lobby && i < 0) return null
  const s = lobby ? w.L / 2 : (i + 0.5) * w.L / w.nb, W = lobby ? Math.min(w.L * 0.5, 7) : 1.75, deep = lobby ? 2.2 : 1.3, n = Math.ceil(w.drop / 0.168), left = s - W / 2, right = w.L - s - W / 2, dir = right > left ? 1 : -1, tread = Math.min(0.3, Math.max(left, right) / n); if (tread < 0.225 || w.road < deep + 0.3 || w.gap < deep + 0.8) return null
  return { w, s, W, dir, n, tread, drop: w.drop, deep }
}
export function flightSolids(pl: Plan, f: Flight, out: number[]) { const w = f.w, a = f.s - f.dir * f.W / 2, b = f.s + f.dir * (f.W / 2 + f.n * f.tread), P = (s: number, z: number) => [w.ax + w.dx * s + w.nx * z, w.az + w.dz * s + w.nz * z], q = [P(a, 0), P(a, f.deep), P(b - f.dir * 0.6, f.deep), P(b - f.dir * 0.6, 0)]; for (let i = 0; i < 3; i++) out.push(0, q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], pl.foot, pl.yb + 0.9) }
export function drawFlight(m: Mesher, f: Flight, lod: number, gy: (s: number, z: number) => number, col: number, metal: number) {
  const c = f.s, z = f.deep / 2, e = f.dir * f.W / 2; m.look({ col, rough: 0.75, age: 0.7 }); const g0 = Math.min(gy(c, f.deep), gy(c - e, 0.3)) - 0.3; m.box(c, g0, z, f.W, -g0, f.deep, 'nb')
  const r = f.drop / f.n; for (let i = 0; i < f.n - 1; i++) { const x = c + e + f.dir * (i + 0.5) * f.tread, y = -r * (i + 1), g = Math.min(gy(x, 0.3), gy(x, f.deep)) - 0.25; if (y < g + 0.2) break; m.box(x, g, z, f.tread, y - g, f.deep, 'nb') }
  m.look({ col: metal, rough: 0.45, metal: 0.5 }); const end = c + e + f.dir * (f.n - 1) * f.tread, zz = f.deep - 0.06, yE = -r * (f.n - 1); for (const h of lod === 2 ? [0.5, 0.95] : [0.95]) m.bar([c - e, h, zz], [c + e, h, zz], 0.025, 0.025, 5).bar([c + e, h, zz], [end, yE + h, zz], 0.025, 0.025, 5).bar([c - e, h, 0.05], [c - e, h, zz], 0.025, 0.025, 5)
  if (lod === 2) { for (let i = 0; i < f.n; i += 4) { const x = c + e + f.dir * i * f.tread; m.bar([x, -r * i, zz], [x, -r * i + 0.95, zz], 0.02, 0.02, 4) } m.bar([c - e, 0, zz], [c - e, 0.95, zz], 0.02, 0.02, 4) }
}
const cache = new WeakMap<Plan, Fence | null>()
/** Where a plot is closed towards its road. Null where shops open to the street, or there is no room, or something stands there. */
export function fence(city: City, pl: Plan): Fence | null {
  const old = cache.get(pl); if (old !== undefined) return old; const w = pl.walls[pl.front], q = cellHash(pl.seed, 5, 401), id = pl.st.id, st = cellHash(pl.street, 5, 402); let f: Fence | null = null
  const wants = !w.shops.length && pl.st.pattern !== 'open' && id !== 'tin_shed' && at01(q, 0) < (id === 'brick_bare' ? 0.45 : id === 'house' || id === 'villa' || id === 'institute' ? 0.95 : 0.8)
  if (wants && w.kind === FRONT && w.road > 1.5 && w.road < 30 && w.L > 4) {
    // guess: plot lines are not mapped here, so the wall stands just inside the road edge, at most 6 m out.
    const d = Math.min(w.road - 0.45, id === 'villa' || id === 'institute' ? 6 : 3.4, w.gap - 1.6), e = Math.min(1.6, d * 0.6); let s0 = -e, s1 = w.L + e; const at = (s: number, z: number) => city.at(w.ax + w.dx * s + w.nx * z, w.az + w.dz * s + w.nz * z)
    if (at(s0, d) >= 0 || at(s0, d / 2) >= 0) s0 = 0; if (at(s1, d) >= 0 || at(s1, d / 2) >= 0) s1 = w.L; let ok = d > (flight(pl) ? 2 : 0.9)
    for (let i = 0; i <= 6 && ok; i++) { const s = s0 + (s1 - s0) * i / 6; if (at(s, d) >= 0) ok = false; else if (city.roads) { const x = w.ax + w.dx * s + w.nx * d, z = w.az + w.dz * s + w.nz * d, r = city.roads.nearest(x, z, 14, undefined, e => e.cls !== 'foot' && !e.bridge); if (r && r.dist < city.roads.edges[r.edge].w / 2 + 0.25) ok = false } }
    if (ok) { const L = s1 - s0, gw = Math.min(L * 0.55, id === 'apt_balcony' || id === 'apt_tower' || id === 'institute' ? 4.2 : 3.1), c = s0 + gw / 2 + 0.6 + at01(q, 2) * Math.max(0, L - gw - 1.2); f = { w, d, s0, s1, g0: c - gw / 2, g1: c + gw / 2, h: 1.25 + at01(st, 1) * 0.55 + at01(q, 3) * 0.2, style: (at01(q, 4) < 0.65 ? st : q) >>> 18 & 3, left: s0 < 0, right: s1 > w.L, open: at01(q, 5) < 0.28 } }
  }
  // Every run is walked in steps of 25 cm; a side that meets something is left out, a front that does drops the whole wall.
  if (f) {
    const me = city.at(w.ax + w.dx * w.L / 2 - w.nx * 0.05, w.az + w.dz * w.L / 2 - w.nz * 0.05), clear = (r: readonly number[]) => { const L = Math.hypot(r[2] - r[0], r[3] - r[1]), n = Math.max(2, Math.ceil(L / 0.25)); for (let i = 0; i <= n; i++) { const s = r[0] + (r[2] - r[0]) * i / n, z = r[1] + (r[3] - r[1]) * i / n, x = w.ax + w.dx * s + w.nx * z, y = w.az + w.dz * s + w.nz * z; if (z > 0.3 && city.at(x, y) >= 0 || city.at(x, y, me) >= 0) return false; if (city.roads) { const e = city.roads.nearest(x, y, 14, undefined, e => e.cls !== 'foot' && !e.bridge); if (e && e.dist < city.roads.edges[e.edge].w / 2 + 0.1) return false } } return true }
    if (f.left && !clear([f.s0, 0.02, f.s0, f.d])) { f.left = false; f.s0 = Math.max(f.s0, 0) } if (f.right && !clear([f.s1, 0.02, f.s1, f.d])) { f.right = false; f.s1 = Math.min(f.s1, w.L) }
    if (f.g0 < f.s0 + 0.2 || f.g1 > f.s1 - 0.2 || !clear([f.s0, f.d, f.s1, f.d])) f = null
  }
  cache.set(pl, f); return f
}
/** Straight runs of a fence as [s0, z0, s1, z1] in the wall's frame. */
export const runs = (f: Fence): [number, number, number, number][] => { const o: [number, number, number, number][] = [[f.s0, f.d, f.g0, f.d], [f.g1, f.d, f.s1, f.d]]; if (f.left) o.push([f.s0, 0.02, f.s0, f.d]); if (f.right) o.push([f.s1, 0.02, f.s1, f.d]); return o.filter(r => Math.hypot(r[2] - r[0], r[3] - r[1]) > 0.25) }
export function fenceSolids(pl: Plan, f: Fence, out: number[]) { const w = f.w, P = (s: number, z: number) => [w.ax + w.dx * s + w.nx * z, w.az + w.dz * s + w.nz * z], add = (a: number, b: number, c: number, d: number) => { const p = P(a, b), q = P(c, d); out.push(0, p[0], p[1], q[0], q[1], pl.foot, pl.yb + f.h + 0.2) }; for (const r of runs(f)) add(...r); if (!f.open) add(f.g0, f.d, f.g1, f.d) }

/** Call inside the wall's frame. gy gives the ground at (s, z) relative to the ground floor. */
export function drawFence(k: Skin, m: Mesher, pl: Plan, t: Taste, f: Fence, lod: number, name: Face | null, gy: (s: number, z: number) => number) {
  const w = f.w, q = cellHash(pl.seed, 6, 403), T = 0.16, col = f.style === 3 && pl.st.id !== 'villa' ? 0x8f8a80 : at01(q, 0) < 0.45 ? t.wall : at01(q, 0) < 0.7 ? 0xd9d3c2 : t.trim, cap = at01(q, 1) < 0.5 ? t.trim : shade(col, 0.8), old = { rough: 0.9, age: 0.85 } as any; frame(m, pl, w)
  for (const [a, z0, b, z1] of runs(f)) {
    const along = z0 === z1, L = along ? b - a : z1 - z0, n = Math.max(1, Math.round(L / 3)), at = (i: number): [number, number] => along ? [a + (b - a) * i / n, z0] : [a, z0 + (z1 - z0) * i / n]
    for (let i = 0; i < n; i++) {
      const p = at(i), r = at(i + 1), ya = gy(p[0], p[1]), yb = gy(r[0], r[1]), base = Math.min(ya, yb) - 0.4, top = Math.max(ya, yb) + f.h, low = f.style === 1 ? top - 0.65 : top, cx = (p[0] + r[0]) / 2, cz = (p[1] + r[1]) / 2, W = along ? r[0] - p[0] : T, D = along ? T : r[1] - p[1]
      m.look({ col, ...old }).box(cx, base, cz, W, low - base, D, 'tb'); m.look({ col: cap, ...old }).box(cx, low, cz, W + (along ? 0 : 0.08), 0.06, D + (along ? 0.08 : 0), lod === 2 ? '' : 'b')
      if (f.style === 1) { m.look({ col: t.metal, rough: 0.5, metal: 0.4 }); m.box(cx, top - 0.03, cz, along ? W : 0.03, 0.03, along ? 0.03 : D, ''); if (lod === 2 && along) for (let j = 0, c = Math.round(W / 0.13); j < c; j++) { const x = p[0] + W * (j + 0.5) / c; m.quad([x - 0.009, low, cz], [x + 0.009, low, cz], [x + 0.009, top + 0.09, cz], [x - 0.009, top + 0.09, cz]).quad([x + 0.009, low, cz - 0.004], [x - 0.009, low, cz - 0.004], [x - 0.009, top + 0.09, cz - 0.004], [x + 0.009, top + 0.09, cz - 0.004]) } }
      if (lod === 2 && f.style === 2) { m.look({ col: 0x6f8f86, rough: 0.2 }); for (let j = 0; j < Math.round(L / n / 0.22); j++) { const u = 0.1 + j * 0.22; m.box(along ? p[0] + u : cx, low + 0.05, along ? cz : p[1] + u, 0.05, 0.05 + at01(cellHash(q & 0xffff, i * 40 + j, 3), 0) * 0.05, 0.02, 'b') } }
      if (lod === 2 && f.style !== 3) m.look({ col: cap, ...old }).box(p[0], base, p[1], 0.26, low - base + 0.1, 0.26, 'b')
    }
  }
  // Gate: pillars with lamps, two leaves of sheet or bars, a plate with the house name.
  const ya = gy(f.g0, f.d), yb = gy(f.g1, f.d), hi = Math.max(ya, yb), base = Math.min(ya, yb) - 0.4, ph = hi + f.h + 0.45, gw = f.g1 - f.g0, sheet = at01(q, 3) < 0.6, gc = [0x202225, 0x6b2f22, 0x2b4a6b, 0x8a8f93, 0x2f5a42, 0x3d3126][(q >>> 21) % 6], y0 = hi + 0.06, y1 = hi + Math.min(1.9, f.h + 0.25)
  for (const x of [f.g0 - 0.2, f.g1 + 0.2]) { m.look({ col: at01(q, 2) < 0.5 ? t.trim : col, rough: 0.85, age: 0.7 } as any).box(x, base, f.d, 0.38, ph - base, 0.38, 'b').box(x, ph, f.d, 0.5, 0.07, 0.5, ''); if (lod === 2 && at01(q, 4) < 0.55) m.look({ col: 0xfff3dc, rough: 0.4, glow: 0.7 }).lathe(x, ph + 0.07, f.d, [[0.05, 0], [0.12, 0.1], [0.09, 0.22], [0, 0.26]], 8) }
  for (const s of [-1, 1]) {
    m.push().move(s < 0 ? f.g0 : f.g1, 0, f.d).turn(f.open ? s * 78 : 0); const W = gw / 2 - 0.02, x = -s * W / 2, H = y1 - y0
    m.look({ col: gc, rough: 0.5, metal: 0.35, age: 0.6 } as any); if (sheet || lod < 2) m.box(x, y0, 0, W, H, 0.035, '')
    if (sheet && lod === 2) { m.look({ col: shade(gc, 1.35), rough: 0.45, metal: 0.4 }); for (const fz of [0.02, 0.48, 0.96]) m.box(x, y0 + H * fz, 0, W, 0.045, 0.07, ''); for (let i = 0; i <= 4; i++) m.box(x - W / 2 + W * i / 4, y0, 0, 0.03, H, 0.06, 'tb') }
    else if (lod === 2) { for (const fz of [0, 0.36, 0.97]) m.box(x, y0 + H * fz, 0, W, 0.05, 0.05, ''); for (let i = 0, n = Math.round(W / 0.12); i <= n; i++) m.box(x - W / 2 + W * i / n, y0, 0, 0.02, H + 0.08, 0.02, 'b'); m.box(x, y0, 0, W, H * 0.36, 0.012, 'tb') } m.pop()
  }
  if (name) { const x = f.g1 + 0.2, y = ph - 0.62; m.look({ col: 0x1a1b1d, rough: 0.15 }).box(x, y, f.d + 0.2, 0.74, 0.21, 0.03, 'n'); lettered(k, pl, w, x - 0.35, x + 0.35, y + 0.015, y + 0.195, f.d + 0.217, f.d + 0.217, name, at01(q, 6) < 0.6 ? [0x17181a, 0xe2c26a] : [0xe9e5da, 0x22252a], 0.1) }
  else if (lod === 2 && at01(q, 5) < 0.75) { const x = f.g1 + 0.2, y = ph - 0.62; m.look({ col: 0x1a1b1d, rough: 0.15 }).box(x, y, f.d + 0.2, 0.34, 0.24, 0.03, 'n'); board(k, pl, w, x - 0.16, x + 0.16, y + 0.01, y + 0.23, f.d + 0.217, f.d + 0.217, smallUv((q >>> 13) % 48), at01(q, 6) < 0.6 ? [0x17181a, 0xe2c26a] : [0xe9e5da, 0x22252a], 0.1) }
  if (lod === 2 && at01(q, 7) < 0.5 && !f.open && sheet) { const x = f.g0 + 0.7, y = y1 - 0.55; board(k, pl, w, x, x + 0.5, y, y + 0.3, f.d + 0.05, f.d + 0.05, smallUv(48 + (q >>> 9) % 32), [0xf4f2ec, 0xb3161c], 0) }
  m.pop()
}
