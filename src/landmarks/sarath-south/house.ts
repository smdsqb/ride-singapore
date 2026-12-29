import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { along, dist, fine, on, type P, q, slab } from './frame'
/**
 * The bare concrete house west of the pit (picture 37): two wings joined by an open middle, long balconies with a waved edge, a round stair tower beside the middle, flat roof with stair heads. Corners read off the picture
 * (+-6 m), moved 8 m south so that the mapped track behind it stays free. guess: ground floor and two storeys above it of 3.9 m, the depth, everything on its north side.
 */
export const H0: P = [-2163, -2051], H1: P = [-2079, -2011]
export const D = 21, F: readonly number[] = [39.6, 43.5, 47.4, 51.3]
const L = dist(H0, H1), A = 36, B = 54, FOOT = 35, C = { tex: 20, col: 0x99958d, rough: 0.92, age: 0.8 }, DARK = { tex: 20, col: 0x7d7972, rough: 0.95, age: 0.9 }
export const corner = (s: number, out: number) => along(H0, H1, s, out)
/** Slab whose front edge runs in waves; z0 its straight back, z1 the middle of the wave. */
function waved(m: Mesher, a: number, b: number, z0: number, z1: number, amp: number, y: number, rail: boolean) {
  const n = fine() ? Math.round((b - a) / 1.4) : 5, p: P[] = Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [x, z1 + amp * Math.sin((x - a) * 0.42)] as P }), all: P[] = [[a, z0], ...p, [b, z0]]
  m.look(C).wall(all, y - 0.35, y); m.cap(all, y); m.cap(all, y - 0.35, false); if (rail) { const i = p.map(([x, z]) => [x, z - 0.15] as P); m.wall(p, y, y + 0.9); m.wall([...i].reverse(), y, y + 0.9); for (let k = 0; k < n; k++) m.quad([p[k][0], y + 0.9, p[k][1]], [p[k + 1][0], y + 0.9, p[k + 1][1]], [i[k + 1][0], y + 0.9, i[k + 1][1]], [i[k][0], y + 0.9, i[k][1]]) }
}
export function frame(m: Mesher) {
  on(m, H0, H1, () => {
    m.look(C); for (const [a, b] of [[0, A], [B, L]] as const) for (const [k, y] of F.entries()) { if (k < 3) { m.look(DARK); m.box((a + b) / 2, y - 0.3, -D / 2, b - a, 0.3, D, '') } else { m.look(C); m.box((a + b) / 2, y - 0.3, -D / 2, b - a + 1, 0.3, D + 1, ''); for (const [x, z, w, d] of [[(a + b) / 2, 0.4, b - a + 1, 0.2], [(a + b) / 2, -D - 0.4, b - a + 1, 0.2], [a - 0.4, -D / 2, 0.2, D + 0.6], [b + 0.4, -D / 2, 0.2, D + 0.6]] as const) m.box(x, y, z, w, 0.75, d, 'b') } }
    // the link at the back of the open middle, a sagging beam grid over the court
    for (const y of F.slice(1)) { m.look(C); m.box((A + B) / 2, y - 0.3, -D + 4, B - A, 0.3, 8, '') } for (const z of [-9, -5, -1]) m.box((A + B) / 2, F[3] - 0.7, z, B - A, 0.45, 0.35, 'ew'); for (const x of [A + 6, A + 12]) m.box(x, F[3] - 0.65, -6, 0.3, 0.4, 14, '')
    // columns and end walls
    m.look(C); const xs: number[] = []; for (let x = 0.3; x < A; x += 5.95) xs.push(x); for (let x = B + 0.3; x < L; x += 6.45) xs.push(x); for (const x of xs) for (const z of [-0.3, -7, -14, -D + 0.3]) { if (!fine() && z !== -0.3) continue; m.box(x, FOOT, z, 0.5, F[3] - 0.3 - FOOT, 0.5, 'tb') } for (const x of [A + 6, A + 12]) m.box(x, FOOT, -D + 8, 0.5, F[3] - 0.3 - FOOT, 0.5, 'tb')
    m.look(DARK); for (const [a, b] of [[0, A], [B, L]] as const) q(m, a, b, FOOT, F[0] - 0.3, -0.6)
  })
  // plinth down to the falling ground on the other sides
  for (const [a, b] of [[corner(L, 0), corner(L, -D)], [corner(L, -D), corner(0, -D)], [corner(0, -D), corner(0, 0)]] as const) on(m, a, b, l => { m.look(DARK); q(m, 0, l, FOOT, F[0], -0.1) })
}
/** Walls set back behind the balconies with raw openings; side walls with windows. */
export function walls(m: Mesher) {
  const holes = (X0: number, X1: number, z: number, n: number, seed: number) => { for (let k = 0; k < 3; k++) { const y0 = F[k], y1 = F[k + 1] - 0.3, w = (X1 - X0) / n; for (let i = 0; i < n; i++) { const a = X0 + w * i, door = (i + k + seed) % 3 === 0, p = a + w * 0.28, r = a + w * 0.72, s = door ? y0 : y0 + 0.95, t = y0 + 2.4; m.look({ tex: 20, col: (i + k) % 4 ? 0x9b968c : 0x8d877c, rough: 0.93, age: 0.8 }); q(m, a, p, y0, y1, z, a, y0); q(m, r, a + w, y0, y1, z, r, y0); q(m, p, r, t, y1, z, p, t); if (!door) q(m, p, r, y0, s, z, p, y0); if (!fine()) continue; m.quad([p, s, z], [p, s, z - 0.23], [p, t, z - 0.23], [p, t, z]); m.quad([r, s, z - 0.23], [r, s, z], [r, t, z], [r, t, z - 0.23]); m.quad([p, t, z - 0.23], [r, t, z - 0.23], [r, t, z], [p, t, z]) } } }
  on(m, H0, H1, () => { holes(0, A, -2.4, 6, 0); holes(B, L, -2.4, 7, 1); holes(A, B, -D + 7.8, 3, 2); m.look({ col: 0x24221f, rough: 1 }); for (const [a, b] of [[0, A], [B, L]] as const) for (let k = 0; k < 3; k++) q(m, a, b, F[k], F[k + 1] - 0.3, -5.6) })
  on(m, corner(L, 0), corner(L, -D), l => holes(0, l, 0, 4, 1)); on(m, corner(L, -D), corner(B, -D), l => holes(0, l, 0, 7, 0)); on(m, corner(B, -D), corner(A, -D), l => holes(0, l, -0.05, 3, 1)); on(m, corner(A, -D), corner(0, -D), l => holes(0, l, 0, 6, 2)); on(m, corner(0, -D), corner(0, 0), l => holes(0, l, 0, 4, 0)); on(m, corner(A, 0), corner(A, -D + 8), l => holes(0, l, 0, 3, 0)); on(m, corner(B, -D + 8), corner(B, 0), l => holes(0, l, 0, 3, 1))
}
export function waves(m: Mesher) {
  on(m, H0, H1, () => { for (let k = 1; k < 3; k++) { waved(m, 0, A - 5, 0, 1.6, 0.35, F[k], true); waved(m, B + 0.5, L + 1, 0, 3.4 - k * 0.6, 0.8, F[k], true) } waved(m, B - 2, L + 1, 0, 3.6, 0.8, F[0] + 0.02, false); waved(m, A, B, -D + 8, -D + 10.5, 0.9, F[1], true); waved(m, A, B, -D + 8, -D + 10, 0.9, F[2], true)
    // round stair tower beside the open middle: rings of rail between open turns, a cap on columns
    const x = A - 2, z = 1.8, r = 2.7, n = fine() ? 18 : 6; m.look(C); for (let k = 0; k < 7; k++) { const y = F[0] - 0.6 + k * 1.95; m.lathe(x, y, z, [[r - 0.2, 0], [r, 0], [r, 1.15], [r - 0.18, 1.15], [r - 0.18, 0.2], [0, 0.2]], n) } m.lathe(x, F[3] + 1.9, z, [[0, 0], [r + 0.4, 0], [r + 0.4, 0.3], [0, 0.3]], n); m.bar([x, FOOT, z], [x, F[3] + 1.9, z], 0.35, 0.35, 8); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; m.bar([x + (r - 0.25) * Math.cos(a), FOOT, z + (r - 0.25) * Math.sin(a)], [x + (r - 0.25) * Math.cos(a), F[3] + 1.9, z + (r - 0.25) * Math.sin(a)], 0.16, 0.16, 5) }
    m.look(C); for (const [p, s, w, d] of [[30, -16, 6, 5], [72, -8, 5, 4.5]] as const) { m.box(p, F[3], s, w, 2.8, d, 'bt'); m.box(p, F[3] + 2.8, s, w + 0.8, 0.22, d + 0.8, ''); if (fine()) { m.look({ col: 0x24221f, rough: 1 }); q(m, p - 0.5, p + 0.5, F[3], F[3] + 2.1, s + d / 2 + 0.02); m.look(C) } }
    if (fine()) { m.look({ tex: 27, rough: 0.8 }); for (let i = 0; i < 13; i++) { const X = i < 6 ? 0.3 + i * 5.95 : B + 0.3 + (i - 6) * 6.45; for (const Z of [-7, -14]) for (const [a, b] of [[-0.15, -0.15], [0.15, 0.15]]) m.bar([X + a, F[3], Z + b], [X + a, F[3] + 0.9, Z + b], 0.02, 0.02, 3) } } })
}
