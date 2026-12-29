import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { block, dist, fine, on, type P, q, slab, TERRA, WALL, WHITE } from './frame'
import { grid } from './front'
/** Round one-storey building beside the forecourt: disc roof with sixteen radial beams, a small dark dome in the middle, eight ribbed barrel roof lights in pairs, white parapet that steps in and out, strip windows, canopy. */
export const O: P = [57.7, 19.4], TOP = 28.7, DECK = 27.9, FOOT = 24.1
const D = Math.PI / 180, at = (r: number, a: number): P => [O[0] + r * Math.cos(a * D), O[1] + r * Math.sin(a * D)]
/** Radius by bearing (degrees from x towards z): it stands forward on two sides. */
const LOBES: readonly (readonly [number, number, number, number])[] = [[29.5, 97, 22.4, 8], [97, 241, 24.8, 16], [241, 302, 21.9, 7], [302, 389.5, 25.6, 10]]
export const DISC: readonly P[] = LOBES.flatMap(([a, b, r, n]) => Array.from({ length: n + 1 }, (_, i) => at(r, a + (b - a) * i / n))).reverse()
export function disc(m: Mesher) {
  if (fine()) block(m, DISC, 23, TOP, 0xd8cdbf, { up: TOP - DECK, t: 0.28, deck: 0xb3ada3 }); else { m.look({ tex: 17, col: 0xd8cdbf }).wall(DISC, 23, TOP, true); m.look({ tex: 20, col: 0xb3ada3 }).cap(DISC, DECK) }
  m.look({ tex: 17, col: WHITE, rough: 0.8, age: 0.5 }); const n = 24, ring = (r: number, y: number) => Array.from({ length: n }, (_, i) => [...at(r, i * 360 / n), y] as const)
  const a = ring(4.95, DECK + 0.75), b = ring(4.25, DECK + 0.75), c = ring(4.95, DECK); for (let i = 0; i < n; i++) { const j = (i + 1) % n, v = (p: readonly number[]): [number, number, number] => [p[0], p[2], p[1]]; m.quad(v(c[j]), v(c[i]), v(a[i]), v(a[j])).quad(v(a[j]), v(a[i]), v(b[i]), v(b[j])) }
  m.look({ tex: 25, col: 0x4f5250, rough: 0.55, metal: 0.3, age: 0.5 }).lathe(O[0], DECK + 0.65, O[1], [[4.3, 0], [3.9, 0.38], [3.1, 0.72], [2, 0.97], [0.9, 1.08], [0.01, 1.1]], fine() ? 32 : 12)
  if (!fine()) return; m.look({ col: 0x3b3e3d, rough: 0.6 }); for (let i = 0; i < 24; i++) { const p = at(4.2, i * 15), s = at(2, i * 15); m.bar([p[0], DECK + 0.85, p[1]], [s[0], DECK + 1.64, s[1]], 0.035, 0.035, 3) }
  m.look({ tex: 17, col: 0xc9c4ba, rough: 0.9, age: 0.7 }); for (let i = 0; i < 16; i++) { const p = at(5, i * 22.5), s = at(20.6, i * 22.5); on(m, s, p, L => m.box(L / 2, DECK - 0.02, 0, L, 0.34, 0.42, 'b')) }
}
/** Roof lights and the white posts on the parapet. */
export function lights(m: Mesher) {
  for (let i = 0; i < 4; i++) for (const o of [-11.2, 11.2]) { const a = 45 + i * 90 + o, p = at(14.6, a); m.push().move(p[0], DECK, p[1]).turn(a - 90); m.look({ tex: 17, col: 0xbdb8ae, rough: 0.9 }).box(0, 0, 0, 3.5, 0.35, 2.3, 'b')
    const N = 6, pt = (k: number, x: number): [number, number, number] => [x, 0.35 + 0.72 * Math.sin(Math.PI * k / N), 1.05 * Math.cos(Math.PI * k / N)]; m.look({ col: 0x6f7674, rough: 0.35, metal: 0.2, glow: 0.05 }); for (let k = 0; k < N; k++) m.quad(pt(k, -1.65), pt(k, 1.65), pt(k + 1, 1.65), pt(k + 1, -1.65)); for (const s of [-1, 1]) for (let k = 0; k < N / 2; k++) { const u = pt(k, s * 1.65), v = pt(k + 1, s * 1.65), w = pt(N - k - 1, s * 1.65), x = pt(N - k, s * 1.65); if (s > 0) m.quad(u, x, w, v); else m.quad(x, u, v, w) }
    m.look({ col: 0x3f4442, rough: 0.6 }); for (let j = 0; j <= 5; j++) for (let k = 0; k < N; k++) m.bar(pt(k, -1.65 + j * 0.66), pt(k + 1, -1.65 + j * 0.66), 0.035, 0.035, 3); m.pop() }
  m.look({ tex: 17, col: WHITE, rough: 0.8, age: 0.5 }); for (const [a, b, r, n] of LOBES) for (let i = 0; i <= n; i += 2) { const p = at(r - 0.14, a + (b - a) * i / n); m.box(p[0], DECK, p[1], 0.42, 1.05, 0.42, 'b').lathe(p[0], TOP + 0.24, p[1], [[0.08, 0], [0.2, 0.12], [0.17, 0.3], [0.01, 0.42]], 7) }
  // little arches cut in the parapet: a shadow line under the coping
  m.look({ col: 0x8c857b, rough: 0.95 }); for (let i = 0; i < DISC.length; i++) { const A = DISC[i], B = DISC[(i + 1) % DISC.length], L = dist(A, B); on(m, A, B, () => { const n = Math.max(1, Math.round(L / 0.9)); for (let j = 0; j < n; j++) { const x = L * (j + 0.5) / n; q(m, x - 0.16, x + 0.16, DECK + 0.28, DECK + 0.56, 0.006) } }) }
}
/** What the wall carries: band, strip windows with short columns, plinth, canopy with the way in. */
export function skirt(m: Mesher, _: Ctx) {
  const run = (a: number, b: number, r: number, f: (L: number, k: number) => void, n: number) => { for (let i = 0; i < n; i++) on(m, at(r, b - (b - a) * i / n), at(r, b - (b - a) * (i + 1) / n), L => f(L, i)) }
  const rim = (y0: number, y1: number, o: number) => { for (let i = 0; i < DISC.length; i++) on(m, DISC[i], DISC[(i + 1) % DISC.length], L => slab(m, 0, L, y0, y1, 0, o, 'new')) }
  m.look({ tex: 17, col: WHITE, rough: 0.8, age: 0.55 }); rim(DECK - 0.2, DECK, 0.18); rim(TOP - 0.02, TOP + 0.08, 0.07)
  for (const [a, b, r, n] of LOBES) { const w = (b - a) / n; for (let i = 0; i < n; i++) { if (r > 24 && i % 3 === 1 || a === 97 && i > 10) continue; if (a === 29.5 && i > 6) continue; run(a + i * w, a + (i + 1) * w, r, L => { grid(m, 0.45, L - 0.45, 26.1, 27.3, 0.02, 4, 1, 200 + i, ROOMS.lobby); m.look({ tex: 17, col: 0xc5b7a7, rough: 0.9 }); slab(m, 0.3, L - 0.3, 25.95, 26.1, 0, 0.16); slab(m, 0.3, L - 0.3, 27.3, 27.42, 0, 0.16); if (i % 2) for (let j = 1; j < 6; j++) { const x = 0.45 + (L - 0.9) * j / 6; slab(m, x - 0.07, x + 0.07, 26.1, 27.3, 0.05, 0.14, 'ntb') } }, 1) } }
  m.look({ tex: 17, col: 0xe3ded4, rough: 0.85, age: 0.5 }); const N = 12; for (let i = 0; i < N; i++) { const a = 31 + 50 * i / N, b = 31 + 50 * (i + 1) / N, R = 25.7, p = at(R, a), s = at(R, b), u = at(22.4, a), v = at(22.4, b); m.quad([s[0], 24.75, s[1]], [p[0], 24.75, p[1]], [u[0], 24.95, u[1]], [v[0], 24.95, v[1]]); on(m, s, p, L => q(m, 0, L, 23.2, 24.75, 0)) } for (const [a, f] of [[31, 1], [81, 0]] as const) on(m, f ? at(25.7, a) : at(22.4, a), f ? at(22.4, a) : at(25.7, a), L => q(m, 0, L, 23.2, 24.9, 0))
  on(m, at(22.4, 96), at(22.4, 83), L => { m.look({ col: 0x14181a, rough: 0.5 }); q(m, 0.5, L - 0.5, 24.2, 27, 0.02); grid(m, 0.5, L - 0.5, 24.3, 26.9, 0.03, 5, 2, 260, ROOMS.lobby); m.look({ tex: 17, col: 0xd9d0c2, rough: 0.85, age: 0.6 }); slab(m, 0, L, 27.05, 27.5, 0, 3.6, ''); for (const x of [0.4, L - 0.4]) m.lathe(x, 23.4, 3.2, [[0.2, 0], [0.2, 3.65]], 10) })
}
/** Two small walled courts at the west side, facing the white yard. */
export const PORCHES: readonly (readonly P[])[] = [[[33.6, 4.2], [37.6, 1.6], [41.4, 6], [36.6, 10.2]], [[32, 14], [36, 13.6], [36.4, 20], [32.4, 20.6]]]
export function porches(m: Mesher) { for (const r of PORCHES) block(m, r, 23.4, 27.4, fine() ? TERRA : WALL, { up: 1.2, t: 0.3, deck: 0xb9b2a6 }) }
