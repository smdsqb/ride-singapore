import { words, wordsWidth } from '../../build/letters'
import { PANE } from '../../core/glass'
import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { along, dist, fine, on, type P, parapet, q, rnd, slab } from '../kc-around/frame'
import { ac, punched, room, rows, shops, tank } from '../kc-around/kit'
import type { House } from './houses'
const BOARDS = [0x2f6b8f, 0x9c3a2e, 0x3d7a4f, 0xc79a35], mid = (r: readonly P[]): P => [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length]
const board = (m: Mesher, s: string, L: number, y: number, h: number, z: number, col: number) => { const c = Math.min(h * 0.55, h * 0.55 * (L - 0.8) / wordsWidth(s, h * 0.55)); m.look({ col, rough: 0.5, glow: 0.35, age: 0.4 }); slab(m, 0.2, L - 0.2, y, y + h, z, z + 0.12, 'n'); if (fine()) { m.look({ col: 0xf2f0e8, rough: 0.5, glow: 0.6 }); words(m, s, L / 2, y + (h - c) / 2, z + 0.12, c, { mid: true, d: 0.05 }) } }
/** The wall of a house that looks most towards `face`. */
const front = (h: House) => { let best = 0, top = -9; h.p.forEach((a, i) => { const b = h.p[(i + 1) % h.p.length], L = dist(a, b), s = L < 3 ? -9 : (-(b[1] - a[1]) * h.face[0] + (b[0] - a[0]) * h.face[1]) / L; if (s > top) { top = s; best = i } }); return best }
export function house(m: Mesher, h: House, k: number) {
  const top = h.y + h.h, fh = h.h / h.n, f = front(h), wall = () => { m.look({ tex: 18, col: h.col, rough: 0.9, age: 0.8 }) }
  h.p.forEach((a, i) => on(m, a, h.p[(i + 1) % h.p.length], L => {
    const shop = i === f && h.shops > 0, y0 = shop ? h.y + 3.2 : h.y - 1.6, first = shop ? 1 : 0, n = Math.max(1, Math.round(L / 3.4)), w = L / n, xs = L < 2.4 ? [] : Array.from({ length: n }, (_, j) => { const c = (j + 0.5) * w, o = rnd(k * 9 + i * 3 + j) > 0.75 ? 0.4 : 0.65; return [c - o, c + o] as P })
    if (h.n > first && xs.length) punched(m, 0, L, y0, top + 0.9, xs, rows(h.y + first * fh, fh, h.n - first, 0.95, 1.2), wall, { seed: k * 5 + i, bars: rnd(k + i) > 0.5 }); else { wall(); if (top + 0.9 > y0) q(m, 0, L, y0, top + 0.9, 0, 0, y0) }
    m.look({ tex: 18, col: h.trim, rough: 0.85, age: 0.7 }); if (fine()) for (let j = 1; j <= h.n; j++) slab(m, 0, L, h.y + j * fh - 0.12, h.y + j * fh + 0.06, 0, 0.07, 'n')
    if (i === f && h.bal) for (let j = 1; j < h.n; j++) { const y = h.y + j * fh, x0 = L * 0.08, x1 = L * 0.6; m.look({ tex: 18, col: h.trim, rough: 0.88, age: 0.8 }); slab(m, x0, x1, y - 0.14, y, 0, 0.95, 'n'); slab(m, x0, x1, y, y + 0.85, 0.85, 0.95, ''); if (fine()) { slab(m, x0, x0 + 0.1, y, y + 0.85, 0, 0.85, 'n'); slab(m, x1 - 0.1, x1, y, y + 0.85, 0, 0.85, 'n') } }
    if (shop) { shops(m, 0, L, h.y + 0.1, h.y + 3.2, h.shops, k, BOARDS); board(m, h.board, L, h.y + 3.25, 0.9, 0.08, BOARDS[k % 4]) } else if (fine() && xs.length && h.n > 1) for (let j = 1; j < h.n; j++) if (rnd(k * 7 + i * 5 + j) > 0.55) ac(m, Math.min(L - 0.6, xs[j % xs.length][1] + 0.55), h.y + j * fh + 0.3)
  }))
  parapet(m, h.p, top, top + 0.9, 0.18, h.col, 0xa09b91); const c = mid(h.p); if (h.h < 5) return
  const a = h.p[f], b = h.p[(f + 1) % h.p.length], turn = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; room(m, c[0], top, c[1], 3, 2.4, 2.6, h.col, turn); if (fine()) for (let j = 0; j < 1 + k % 3; j++) tank(m, c[0] - 0.7 + j * 1.3 - (k % 3) * 0.4, top + 2.6, c[1], 0.55, 1.2, j % 2 ? 0xe4e4e0 : 0x23272a)
}
/** The double house on the flyover road (OSM way 356252850): Sameer Clinic in the south, white with two rows of small windows, a blue board and blue sheet on the roof; dark glass with boards over it in the north, Sachdev Sports.
 * Picture 40; the split at 44 to 52 % of the front is read from it, +-1 m. guess: shops at the foot, backs of both. */
const SE: P = [-1901.6, -2179.3], NE: P = [-1888.3, -2214.5], NW: P = [-1903.9, -2220.4], SW: P = [-1917.2, -2185.2]
export const Y = 33.14, H = 10.6, DOUBLE: readonly P[] = [SE, NE, NW, SW]
const len = dist(SE, NE), E = (t: number, out = 0) => along(SE, NE, len * t, out), W = (t: number) => along(SW, NW, len * t), TOP = Y + H, plain = (m: Mesher, col: number) => m.look({ tex: 18, col, rough: 0.9, age: 0.8 })
const back = (m: Mesher, r: readonly P[], col: number, seed: number) => { for (let i = 1; i < 4; i++) on(m, r[i], r[(i + 1) % 4], L => { const n = Math.max(1, Math.round(L / 3.6)); punched(m, 0, L, Y - 1.6, TOP + 0.9, Array.from({ length: n }, (_, j) => [(j + 0.5) * L / n - 0.6, (j + 0.5) * L / n + 0.6] as P), rows(Y + 3.5, 3.5, 2), () => { plain(m, col) }, { seed: seed + i }) }) }
export function clinic(m: Mesher) {
  const r = [E(0), E(0.44), W(0.44), W(0)]; back(m, r, 0xdeddd8, 60)
  on(m, r[0], r[1], L => {
    const n = 12, w = L / n; punched(m, 0, L, Y + 3.3, TOP + 0.9, Array.from({ length: n }, (_, j) => [j * w + 0.28, (j + 1) * w - 0.28] as P), [[Y + 4, Y + 5.6], [Y + 7.9, Y + 9.6]], () => { plain(m, 0xeceae5) }, { seed: 71, rooms: ROOMS.office, d: 0.25, flat: true })
    shops(m, 0, L, Y + 0.1, Y + 3.3, 4, 3, BOARDS); board(m, 'SAMEER CLINIC', L, Y + 6.15, 1.2, 0.05, 0x3f7fa6)
    m.look({ tex: 28, col: 0x4b9cc0, rough: 0.5, metal: 0.3, age: 0.6 }); const a = TOP + 1, z = -6; m.quad([-0.2, a, 0.7], [L + 0.2, a, 0.7], [L + 0.2, a + 1.3, z], [-0.2, a + 1.3, z]); m.quad([-0.2, a - 0.03, z], [-0.2, a + 1.27, z], [L + 0.2, a + 1.27, z], [L + 0.2, a - 0.03, z]); slab(m, -0.2, L + 0.2, a - 0.45, a, 0.62, 0.7, '')
  })
  parapet(m, r, TOP, TOP + 0.9, 0.18, 0xdeddd8, 0xa9a59c); const c = mid(r); room(m, c[0] - 4, TOP, c[1] + 3, 3.4, 2.6, 3, 0xd9d7d0, -69)
}
export function sports(m: Mesher) {
  const r = [E(0.52), E(1), W(1), W(0.52)]; back(m, r, 0xb9b6af, 80)
  on(m, r[0], r[1], L => {
    shops(m, 0, L, Y + 0.1, Y + 3.4, 3, 1, [0x26292c, 0x3a3230]); m.glass(...PANE.nearBlack, 0.45, 91, { spandrel: 0.12, rooms: ROOMS.shop, joints: 1 }); q(m, 0, L, Y + 3.4, TOP + 1.6, 0.05, 0, 0, Math.round(L / 1.6), 3)
    m.look({ tex: 23, col: 0x2a2d30, rough: 0.5, metal: 0.3, age: 0.4 }); for (const y of [Y + 3.35, Y + 6.5, TOP + 1.3]) slab(m, 0, L, y, y + 0.4, 0.05, 0.25, 'n'); for (const x of [0, L - 0.4]) slab(m, x, x + 0.4, Y + 3.4, TOP + 1.7, 0.05, 0.25, 'n')
    board(m, 'SACHDEV SPORTS CO.', L, Y + 7.4, 1.5, 0.12, 0x1f2326); board(m, 'ZAFRANI HANDI', L, Y + 4.3, 1.1, 0.12, 0x4a2f22) // guess: second board, invented name
    m.look({ tex: 23, col: 0x3a3d40, rough: 0.6, age: 0.5 }); q(m, 0, L, TOP + 0.9, TOP + 1.7, 0, 0, 0); m.quad([L, TOP, -0.02], [0, TOP, -0.02], [0, TOP + 1.7, -0.02], [L, TOP + 1.7, -0.02])
  })
  parapet(m, r, TOP, TOP + 0.9, 0.18, 0xb9b6af, 0x9aa7ad); const c = mid(r); room(m, c[0], TOP, c[1], 4, 2.6, 3, 0xc9c6be, -69); if (fine()) for (const j of [0, 1, 2]) tank(m, c[0] + 3 + j * 1.5, TOP, c[1] - 4, 0.6, 1.4)
  const g = [E(0.44, -1.5), E(0.52, -1.5), W(0.52), W(0.44)]; plain(m, 0x7f7c76); on(m, g[0], g[1], L => { q(m, 0, L, Y - 1.6, TOP - 0.6, 0, 0, 0) }); on(m, g[2], g[3], L => { q(m, 0, L, Y - 1.6, TOP - 0.6, 0, 0, 0) }); m.look({ tex: 20, col: 0x8d8a84, rough: 0.9, age: 0.8 }).cap(g, TOP - 0.6)
}
