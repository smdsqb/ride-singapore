import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { fine, type P, q, slab } from './frame'
export interface Win { /** depth of the reveal */ d?: number; seed: number; rooms?: number; tint?: number; /** no sill */ flat?: boolean; /** grille of upright bars */ bars?: boolean; frame?: number }
/** Wall from X0 to X1, y0 to y1, with real holes: every column of `xs` has a window in every row of `ys`. `wall` sets the look of the wall. From afar the windows lie on the wall. */
export function punched(m: Mesher, X0: number, X1: number, y0: number, y1: number, xs: readonly P[], ys: readonly P[], wall: () => void, o: Win) {
  const d = o.d ?? 0.18, pane = (z: number) => { m.glass(o.tint ?? 0x222a2e, 0.42, 0.45, o.seed, { spandrel: fine() ? 0 : 0.5, rooms: o.rooms ?? ROOMS.flat, joints: 0 }); if (fine()) xs.forEach(([a, b], i) => ys.forEach(([p, r], k) => q(m, a, b, p, r, z, i * 2 + 0.1, k + 0.1, i * 2 + 0.1 + (b - a) / 2.4, k + 0.75))); else { const u = ys[0][0], h = ys.length > 1 ? ys[1][0] - u : 3; xs.forEach(([a, b], i) => q(m, a, b, u, u + ys.length * h, z, i * 2 + 0.1, 0, i * 2 + 0.6, ys.length)) } }
  wall(); if (!fine()) { q(m, X0, X1, y0, y1, 0, X0, y0); pane(0.03); return }
  let x = X0; for (const [a, b] of xs) {
    if (a > x) q(m, x, a, y0, y1, 0, x, y0); let y = y0
    for (const [p, r] of ys) { q(m, a, b, y, p, 0, a, y); m.quad([a, p, 0], [a, p, -d], [a, r, -d], [a, r, 0]); m.quad([b, p, -d], [b, p, 0], [b, r, 0], [b, r, -d]); m.quad([a, r, -d], [b, r, -d], [b, r, 0], [a, r, 0]); y = r }
    q(m, a, b, y, y1, 0, a, y); x = b
  }
  if (X1 > x) q(m, x, X1, y0, y1, 0, x, y0); pane(-d)
  if (!o.flat) { m.look({ tex: 20, col: 0x9c9890, rough: 0.85, age: 0.8 }); for (const [a, b] of xs) for (const [p] of ys) slab(m, a - 0.08, b + 0.08, p - 0.09, p, -d, 0.1, 'n') }
  m.look({ col: o.frame ?? 0xc9cbc9, rough: 0.5, metal: 0.3 }); for (const [a, b] of xs) for (const [p, r] of ys) q(m, (a + b) / 2 - 0.03, (a + b) / 2 + 0.03, p, r, -d + 0.03)
  if (o.bars) { m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.14, col: 0x35383a }, BUCKET.CUT); for (const [a, b] of xs) for (const [p, r] of ys) q(m, a, b, p, r, 0.02) }
}
/** Window rows: n storeys of height h, sill `s` above the first floor y, window height w. */
export const rows = (y: number, h: number, n: number, s = 0.95, w = 1.25): P[] => Array.from({ length: n }, (_, k) => [y + k * h + s, y + k * h + s + w] as P)
/** Split unit on the wall, its back at z. */
export function ac(m: Mesher, x: number, y: number, z = 0) { m.look({ col: 0xd4d4cc, rough: 0.6, age: 0.7 }); slab(m, x - 0.42, x + 0.42, y, y + 0.58, z + 0.08, z + 0.4, ''); m.look({ tex: PATTERN.slats, pitch: 0.05, fill: 0.5, col: 0x55595a }, BUCKET.CUT); q(m, x - 0.32, x + 0.18, y + 0.06, y + 0.52, z + 0.41) }
/** Round water tank. */
export function tank(m: Mesher, x: number, y: number, z: number, r = 0.75, h = 1.7, col = 0x23272a) { m.look({ col, rough: 0.6, age: 0.6 }).lathe(x, y, z, [[r, 0], [r, h * 0.8], [r * 0.55, h * 0.95], [r * 0.3, h]], 10); m.look({ col, rough: 0.6 }).lathe(x, y + h, z, [[r * 0.3, 0], [0, 0.04]], 10) }
/** Cooling tower or condenser: box with louvres on two sides and n fan rings on top. Middle at the origin of the frame. */
export function cooler(m: Mesher, w: number, h: number, d: number, n: number, col: number) {
  m.look({ col, rough: 0.6, age: 0.6 }).box(0, 0.35, 0, w, h, d, ''); if (!fine()) return
  m.look({ col: 0x55595a, rough: 0.7 }).box(0, 0, 0, w * 0.96, 0.35, 0.2, 'b').box(0, 0, d * 0.4, w * 0.96, 0.35, 0.14, 'b').box(0, 0, -d * 0.4, w * 0.96, 0.35, 0.14, 'b')
  m.look({ tex: PATTERN.slats, pitch: 0.12, fill: 0.5, col: 0x4b5551 }, BUCKET.CUT); for (const t of [0, 180]) { m.push().turn(t); q(m, -w / 2 + 0.15, w / 2 - 0.15, 0.6, h * 0.75, d / 2 + 0.02); m.pop() }
  for (let i = 0; i < n; i++) { const x = w * ((i + 0.5) / n - 0.5), r = Math.min(w / n, d) * 0.42; m.look({ col: 0x8d9692, rough: 0.5 }).lathe(x, h + 0.35, 0, [[r, 0], [r * 0.94, 0.3], [r * 0.86, 0.3], [r * 0.86, 0.04], [0, 0.04]], 10); m.look({ col: 0x2c3032 }); for (const t of [15, 75, 135]) { m.push().move(x, h + 0.5, 0).turn(t + i * 21); m.box(0, 0, 0, r * 1.6, 0.03, 0.16, 'b'); m.pop() } }
}
/** Row of shops: per bay a lit front, a shutter or a glass door, with a plain board over it. Names are unknown and left out. */
export function shops(m: Mesher, x0: number, x1: number, y0: number, y1: number, n: number, seed: number, boards: readonly number[]) {
  const w = (x1 - x0) / n, d = -0.9, h = y1 - 1.05
  m.look({ tex: 18, col: 0xa8a49b, rough: 0.9, age: 0.8 }).quad([x0, y1, d], [x1, y1, d], [x1, y1, 0], [x0, y1, 0])
  for (let i = 0; i < n; i++) { const a = x0 + i * w, b = a + w, kind = (i * 7 + seed) % 5
    if (kind === 2) { m.look({ tex: 26, col: 0x8f9698, rough: 0.5, metal: 0.4, age: 0.7 }); q(m, a, b, y0, h, d) } else { m.glass(0x39474c, 0.3, 0.9, seed + i, { spandrel: 0, rooms: ROOMS.shop, joints: 0 }); q(m, a, b, y0, h, d, i * 2, 0, i * 2 + 1.5, 0.95); if (fine()) { m.look({ col: 0x2d3133, rough: 0.5, metal: 0.4 }); for (const t of [0.33, 0.66]) slab(m, a + w * t - 0.03, a + w * t + 0.03, y0, h, d, d + 0.06, 'nbt'); slab(m, a, b, y0 + 2.15, y0 + 2.22, d, d + 0.06, 'n') } }
    m.look({ col: boards[i % boards.length], rough: 0.5, glow: kind === 2 ? 0 : 0.35, age: 0.5 }); slab(m, a + 0.12, b - 0.12, h, y1 - 0.12, d, -0.35, 'n')
    if (fine()) { m.look({ col: 0xeceae2, rough: 0.6, glow: kind === 2 ? 0 : 0.5 }); slab(m, a + w * 0.22, b - w * 0.3, h + 0.36, h + 0.58, -0.35, -0.31, 'nb'); m.look({ tex: 24, col: 0x8d8478, rough: 0.6, age: 0.8 }); slab(m, a, b, y0 - 0.45, y0 + 0.02, d, 0.35, 'n') }
    m.look({ tex: 18, col: 0xb7b2a7, rough: 0.85, age: 0.8 }); slab(m, a - 0.2, a + 0.2, y0 - 1.5, y1, d, 0, 'nb')
  }
}
/** Lift room or stair head: plaster box with a door, flat slab roof with a lip. */
export function room(m: Mesher, x: number, y: number, z: number, w: number, h: number, d: number, col: number, turn = 0) {
  m.push().move(x, y, z).turn(turn); m.look({ tex: 18, col, rough: 0.88, age: 0.7 }).box(0, 0, 0, w, h, d, 'bt'); m.look({ tex: 20, col: 0x8d8a84, rough: 0.9, age: 0.8 }).box(0, h, 0, w + 0.5, 0.18, d + 0.5, '')
  if (fine()) { m.look({ col: 0x4a5257, rough: 0.6, metal: 0.3 }); q(m, -0.5, 0.45, 0.05, Math.min(2.1, h - 0.2), d / 2 + 0.02) } m.pop()
}
