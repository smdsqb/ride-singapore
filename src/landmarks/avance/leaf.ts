import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { fine, inset, orient, type P } from './frame'
import { cooler, room } from './kit'
/** The white wavy house along the east side of the towers (map label Tshc, a club or amenity house by its look: guess): a narrow leaf with a terrace round every storey, two rows of green balls on the southern end of its roof. Outline and roof height (y 68 +-2 m) from pictures 43 and 44; storeys: 5 over the deck, counted on picture 43, +-1. */
const KEY = orient([[-1027, -823], [-1016, -814], [-1000, -826], [-979, -862], [-967, -897], [-973, -907], [-986, -900], [-1000, -862], [-1021, -834]]), BASE = 50, FH = 3.6, N = 5, WHITE = 0xe3e3df
const loop = (sub: number): P[] => KEY.flatMap((b, i) => { const a = KEY[(i + 8) % 9], c = KEY[(i + 1) % 9], d = KEY[(i + 2) % 9]; return Array.from({ length: sub }, (_, k) => { const t = k / sub, f = (p: number, q: number, r: number, s: number) => 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t); return [f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])] as P }) })
export const LEAF = loop(2)
const wave = (k: number): P[] => { const r = loop(fine() ? 5 : 2), n = r.length; return r.map((p, i) => { const a = r[(i + n - 1) % n], b = r[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), w = 0.9 * Math.sin(i / n * Math.PI * 10 + k * 1.3) + 0.35 * k - 1; return [p[0] - (b[1] - a[1]) / L * w, p[1] + (b[0] - a[0]) / L * w] as P }) }
export function storey(m: Mesher, k: number) {
  const y = BASE + k * FH, up = y + FH - 0.45, r = wave(k), body = inset(r, 2.3); let u = 0
  m.glass(...PANE.greyGreen, 0.5, 200 + k, { spandrel: 0.1, joints: 2, rooms: k ? ROOMS.office : ROOMS.lobby }); body.forEach((a, i) => { const b = body[(i + 1) % body.length], w = Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6; m.quad([a[0], y - (k ? 0 : 3), a[1]], [b[0], y - (k ? 0 : 3), b[1]], [b[0], up, b[1]], [a[0], up, a[1]], u, k, u + w, k + 0.98); u += w })
  // floor slab over it with its white parapet
  const top = y + FH + (k === N - 1 ? 0.9 : 1.05); m.look({ tex: 18, col: WHITE, rough: 0.8, age: 0.55 }).wall(r, up, top, true); m.look({ tex: 18, col: 0xb9b8b2, rough: 0.85, age: 0.5 }).cap(r, up, false)
  if (fine()) { const s = inset(r, 0.25); m.look({ tex: 18, col: 0xd6d5cf, rough: 0.85, age: 0.6 }).wall([...s].reverse(), y + FH, top, true); r.forEach((a, i) => { const j = (i + 1) % r.length; m.quad([a[0], top, a[1]], [r[j][0], top, r[j][1]], [s[j][0], top, s[j][1]], [s[i][0], top, s[i][1]]) }) }
  m.look({ tex: k === N - 1 ? 20 : 24, col: k === N - 1 ? 0xb5b2aa : 0xa7a298, rough: 0.8, age: 0.6 }).cap(r, y + FH)
}
export const STOREYS = N
export function garden(m: Mesher) {
  const y = BASE + N * FH; const A: P = [-1015.5, -825], d: P = [0.5, -0.866], e: P = [0.866, 0.5]
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { const x = A[0] + d[0] * i * 2.9 + e[0] * (j * 3 - 3.4), z = A[1] + d[1] * i * 2.9 + e[1] * (j * 3 - 3.4), s = fine() ? 12 : 4; if (!fine() && j) continue; m.look({ tex: 20, col: 0xcfcdc6, rough: 0.85 }).lathe(x, y, z, [[0.75, 0], [0.9, 0.75], [0.75, 0.75]], s); m.look({ tex: 13, rough: 0.95, tri: true }).lathe(x, y + 0.6, z, fine() ? [[0.3, 0], [0.95, 0.25], [1.3, 0.85], [1.25, 1.5], [0.85, 2.1], [0, 2.4]] : [[0.4, 0], [1.3, 1], [0, 2.4]], s) }
  room(m, -988, y, -868, 9, 3, 6, 0xd9d8d2, -62); if (fine()) for (let i = 0; i < 5; i++) { m.push().move(-982 + i * 1.6, y, -880 - i * 3.4).turn(-65); cooler(m, 2.6, 2, 2, 1, 0xcfd3d0); m.pop() }
  m.look({ tex: 18, col: WHITE, rough: 0.8 }).lathe(-1008, y, -823, [[1.5, 0], [1.5, 2.2], [0, 2.5]], fine() ? 12 : 6)
}
