import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { letters } from '../../build/letters'
import { along, dist, fine, inset, on, type P, q, slab } from './frame'
/** Cafe Niloufer: four floors of dark blue glass and a louvred screen of 6.4 m round the roof machines. Champagne strips stand proud of the glass; pane pitch 1.14 m, counted on the road side: 5, 24 and 5 panes between the strips. */
export const Y0 = 16.2, YT = 38.3, YD = 31.9, NFH = (YD - Y0) / 4
export const CW: P = [-647.7, 428.4], CS: P = [-613.2, 424.7], CE: P = [-614.8, 419.2], CN: P = [-644.8, 391.8], CNW: P = [-652.8, 392.8]
export const NRING: readonly P[] = [CW, CS, CE, CN, CNW]
const GOLD = 0xc4a878, PITCH = 1.14
interface Side { A: P; B: P; at: readonly number[]; /** louvred screen between these */ lou?: P; seed: number }
const SIDES: readonly Side[] = [{ A: CW, B: CS, at: [0.9, 6.7, 28, 33.8], lou: [0.9, 33.8], seed: 81 }, { A: CS, B: CE, at: [0.75, 4.95], seed: 83 }, { A: CE, B: CN, at: [1.2, 7, 34.2, 39.7], lou: [1.2, 34.2], seed: 85 }, { A: CN, B: CNW, at: [1, 7], seed: 87 }, { A: CNW, B: CW, at: [0.9, 7, 29, 35], lou: [0.9, 35], seed: 89 }]
export function niloufer(m: Mesher) {
  for (const s of SIDES) on(m, s.A, s.B, L => {
    const u = (x: number) => x / PITCH + 10, glass = (x0: number, x1: number, y0: number, y1: number) => q(m, x0, x1, y0, y1, 0, u(x0), (y0 - Y0) / NFH, u(x1), (y1 - Y0) / NFH)
    m.glass(...PANE.petrol, 0.75, s.seed, { spandrel: 0.24, rooms: ROOMS.shop, joints: 1 }); glass(0, L, Y0, YD); m.glass(...PANE.petrol, 0, s.seed, { spandrel: 0, rooms: ROOMS.dark, joints: 1 }); if (s.lou) { glass(0, s.lou[0], YD, YT - 0.6); glass(s.lou[1], L, YD, YT - 0.6) } else glass(0, L, YD, YT - 0.6)
    if (s.lou) { const [a, b] = s.lou; m.look({ tex: PATTERN.slats, pitch: 0.27, fill: 0.42, col: 0x54483c, rough: 0.7 }, BUCKET.CUT); q(m, a, b, YD - 0.1, YT - 0.6, 0.06); if (fine()) { q(m, a, b, YD - 0.1, YT - 0.6, -0.12); m.look({ col: 0x3a332c, rough: 0.7 }); for (let x = a + 3.42; x < b - 1; x += 3.42) slab(m, x - 0.06, x + 0.06, YD, YT - 0.6, -0.1, 0.02, 'bt') } }
    m.look({ col: GOLD, rough: 0.45, metal: 0.25, age: 0.25 }); for (const x of s.at) slab(m, x - 0.27, x + 0.27, Y0 - 0.6, YT - 0.5, 0, 0.55, 'nbt'); slab(m, -0.62, L + 0.62, YT - 0.6, YT, -0.12, 0.62, '')
    m.look({ tex: 22, col: 0x2d2e30, rough: 0.35 }); q(m, 0, L, Y0 - 1.2, Y0 + 0.25, 0.05); if (!fine()) return
    // backs of the glass above the roof, seen from the air
    m.look({ col: 0x3b444a, rough: 0.6 }); for (const [a, b] of s.lou ? [[0, s.lou[0]], [s.lou[1], L]] : [[0, L]]) m.quad([b, YD, -0.1], [a, YD, -0.1], [a, YT - 0.6, -0.1], [b, YT - 0.6, -0.1])
    m.look({ col: 0x15191c, rough: 0.5 }); for (let k = 1; k <= 4; k++) q(m, 0, L, Y0 + k * NFH - 0.04, Y0 + k * NFH + 0.04, 0.03)
  })
  m.look({ tex: 20, col: 0x8b8a86, rough: 0.9, age: 0.7 }).cap(inset(NRING, 0.3), YD + 0.02)
}
/** Flat roof of the plant room over the north third, on a level with the rim; its stepped south-east edge as seen in picture 24. */
const PLANT: readonly P[] = [[-650.6, 403.6], [-643.6, 402.7], [-644, 400.2], [-642, 399.9], [-642.3, 397], [-640.4, 396.8], [-645.1, 392.6], [-652, 393.5]]
export function plantRoom(m: Mesher) {
  m.look({ col: 0x596066, rough: 0.7, age: 0.5 }).prism(PLANT, YD, YT - 0.5, false); m.look({ tex: 20, col: 0xb9b5aa, rough: 0.9, age: 0.7 }).cap(PLANT, YT - 0.5); if (!fine()) return
  m.look({ col: 0xcfcbc0, rough: 0.7, age: 0.4 }); for (let i = 0; i < 5; i++) { const a = PLANT[i], b = PLANT[i + 1]; m.bar([a[0], YT - 0.42, a[1]], [b[0], YT - 0.42, b[1]], 0.14, 0.14, 4) }
  // steel stair with its landing, white tank
  m.look({ col: 0xb7babb, rough: 0.5, metal: 0.4 }).box(-644.9, YT - 3, 405, 2.4, 0.1, 1.7, ''); m.quad([-643.7, YT - 3, 404.2], [-643.7, YT - 3, 405.8], [-640.2, YD + 0.1, 405.8], [-640.2, YD + 0.1, 404.2]); for (const [x, z] of [[-646, 404.3], [-646, 405.7], [-643.8, 404.3], [-643.8, 405.7]]) m.bar([x, YD, z], [x, YT - 2, z], 0.05, 0.05, 4)
  m.look({ col: 0xe3e5e4, rough: 0.5 }).lathe(-638.6, YD, 404.4, [[0.65, 0], [0.65, 2.6], [0.4, 2.9], [0, 2.9]], 10)
}
/** Cooling units seen in picture 24 through the open frame: x, z, width, depth, fans across and along with their spacing. South group: two of four fans and one of two; north group: one of four. guess: what stands under the label of that map. */
const UNITS: readonly (readonly [number, number, number, number, number, number, number, number])[] = [[-642.2, 419.8, 5.9, 8.6, 2, 3, 2, 4.7], [-634.3, 419.2, 5.9, 8.6, 2, 3.1, 2, 4.5], [-627.3, 418.6, 3.3, 8.6, 1, 0, 2, 4.8], [-642.4, 410, 8, 6.3, 2, 4.2, 2, 2.9]]
const DECK = YT - 1.5
export function machines(m: Mesher) {
  for (const [x, z, w, d, nx, sx, nz, sz] of UNITS) { m.push().move(x, 0, z).turn(-8)
    m.look({ col: 0x4c5a52, rough: 0.7, age: 0.4 }).box(0, YD + 1, 0, w - 0.5, DECK - YD - 1.3, d - 0.5, 'bt'); m.look({ col: 0xb6c8b8, rough: 0.55, age: 0.5 }).box(0, DECK - 0.35, 0, w, 0.35, d, ''); if (!fine()) { m.pop(); continue }
    m.look({ col: 0x9fb5a4, rough: 0.6, age: 0.4 }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(a * (w / 2 - 0.1), YD, b * (d / 2 - 0.1), 0.2, DECK - YD - 0.35, 0.2, 'bt')
    m.look({ tex: PATTERN.slats, pitch: 0.14, fill: 0.55, col: 0x8ea795 }, BUCKET.CUT); for (const [t, l, o] of [[0, w, d], [180, w, d], [90, d, w], [270, d, w]]) { m.push().turn(t); q(m, -l / 2 + 0.2, l / 2 - 0.2, YD + 1.1, DECK - 0.4, o / 2 - 0.12); m.pop() }
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) fan(m, (i - (nx - 1) / 2) * sx, (k - (nz - 1) / 2) * sz, i * 23 + k * 41 + x)
    m.pop() }
  // steel frame level with the rim: lattice 2.9 m wide along the south and the west side, beams between the units
  m.look({ col: 0xc2bdb2, rough: 0.6, age: 0.4 }); const y = YT - 0.4, bar = (a: P, b: P, r: number) => m.bar([a[0], y, a[1]], [b[0], y, b[1]], r, r, 4)
  if (fine()) for (const [A, B, s0, s1] of [[CW, CS, 0.8, 33.6], [CNW, CW, 11.4, 33.2]] as const) { const n = Math.round((s1 - s0) / 2.9), p = (i: number, o: number) => along(A, B, s0 + (s1 - s0) * i / n, o); bar(p(0, -0.35), p(n, -0.35), 0.08); bar(p(0, -3.1), p(n, -3.1), 0.12); for (let i = 0; i <= n; i++) { m.bar([p(i, -0.35)[0], y, p(i, -0.35)[1]], [p(i, -3.1)[0], y, p(i, -3.1)[1]], 0.06, 0.06, 3); if (i < n) { const a = p(i, i % 2 ? -0.35 : -3.1), b = p(i + 1, i % 2 ? -3.1 : -0.35); m.bar([a[0], y, a[1]], [b[0], y, b[1]], 0.05, 0.05, 3) } } }
  for (const [a, b] of [[[-649.9, 414.9], [-621.4, 412.8]], [[-637.4, 425], [-639, 403]], [[-622.6, 423.2], [-624, 415.2]], [[-650.9, 403.9], [-633.6, 402]]] as const) bar(a, b, 0.13)
}
/** Ring, dark well, eight blades and hub. */
function fan(m: Mesher, x: number, z: number, t: number) {
  m.look({ col: 0xaebfb0, rough: 0.5, age: 0.4 }).lathe(x, DECK, z, [[1.42, 0], [1.32, 0.42], [1.22, 0.42], [1.22, 0.06]], 12); m.look({ col: 0x161a19, rough: 0.9 }).lathe(x, DECK, z, [[1.24, 0.06], [0, 0.06]], 8)
  m.look({ col: 0x59615d, rough: 0.6 }); for (let i = 0; i < 8; i++) { m.push().move(x, DECK + 0.26, z).turn(t + i * 45); m.quad([0.1, 0.07, 0.2], [1.16, 0.09, 0.27], [1.16, -0.09, -0.27], [0.1, -0.07, -0.2]); m.pop() } m.look({ col: 0x868e89, rough: 0.5 }).lathe(x, DECK + 0.1, z, [[0.24, 0], [0.24, 0.3], [0, 0.36]], 6)
}
/** One flat stroke through the points, t to either side, from z0 to z1; open ends go on by t when `ext`. */
function stroke(m: Mesher, p: readonly P[], t: number, z0: number, z1: number, o: { loop?: boolean; ext?: boolean } = {}) {
  const n = p.length, dir = (a: P, b: P): P => { const l = dist(a, b); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }, L: P[] = [], R: P[] = []
  for (let i = 0; i < n; i++) {
    const a = o.loop || i > 0 ? dir(p[(i + n - 1) % n], p[i]) : null, b = o.loop || i < n - 1 ? dir(p[i], p[(i + 1) % n]) : null, u = a ?? b!, v = b ?? a!, k = t / (1 + u[0] * v[0] + u[1] * v[1]), ox = -(u[1] + v[1]) * k, oy = (u[0] + v[0]) * k, e = o.ext && !(a && b) ? (a ? t : -t) : 0
    const c: P = [p[i][0] + u[0] * e, p[i][1] + u[1] * e]; L.push([c[0] + ox, c[1] + oy]); R.push([c[0] - ox, c[1] - oy])
  }
  for (let i = 0; i < (o.loop ? n : n - 1); i++) { const j = (i + 1) % n, v = (a: P, z: number) => [a[0], a[1], z] as const; m.quad(v(R[i], z1), v(R[j], z1), v(L[j], z1), v(L[i], z1)); m.quad(v(R[i], z0), v(R[j], z0), v(R[j], z1), v(R[i], z1)); m.quad(v(L[j], z0), v(L[i], z0), v(L[i], z1), v(L[j], z1)) }
}
/** Narrow capitals of the big line, strokes in a unit cell; `x`: slanted strokes that end inside others. */
const CAPS: readonly { w: number; s: readonly (readonly P[])[]; x?: readonly P[]; loop?: boolean }[] = [
  { w: 1.1, s: [[[0, 0], [0, 1]], [[1, 0], [1, 1]]], x: [[0, 1], [1, 0]] }, { w: 0, s: [[[0, 0], [0, 1]]] }, { w: 0.85, s: [[[0, 1], [0, 0], [1, 0]]] }, { w: 1.1, s: [[[0.3, 0], [0.7, 0], [1, 0.14], [1, 0.86], [0.7, 1], [0.3, 1], [0, 0.86], [0, 0.14]]], loop: true },
  { w: 1.05, s: [[[0, 1], [0, 0.14], [0.3, 0], [0.7, 0], [1, 0.14], [1, 1]]] }, { w: 0.85, s: [[[0, 0], [0, 1], [1, 1]], [[0.2, 0.53], [0.8, 0.53]]] }, { w: 0.85, s: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0.2, 0.53], [0.8, 0.53]]] }, { w: 1, s: [[[0, 0], [0, 1], [0.7, 1], [1, 0.88], [1, 0.62], [0.7, 0.5], [0.2, 0.5]]], x: [[0.5, 0.5], [1, 0]] }]
/** The name in the middle of the louvred screen, road side and south side: CAFE small, NILOUFER about 3 m high and narrow on a line that arches up over SINCE 1978. Place and size from picture 24, colours from the street photo; plain letters. */
export function names(m: Mesher) {
  for (const [A, B, x] of [[CW, CS, 17.35], [CE, CN, 20.6]] as const) on(m, A, B, () => {
    const t = 0.21, gap = 0.5, W = CAPS.reduce((s, c) => s + c.w + 2 * t + gap, -gap); let at = x - W / 2; m.look({ col: 0xe88a2e, rough: 0.5, glow: 1 })
    for (const c of CAPS) { const u = (at + t + c.w / 2 - x) / (W / 2), lo = 33.5 - 0.75 * u * u + t, hi = 36.3 - 0.25 * u * u - t, f = ([a, b]: P): P => [at + t + a * c.w, lo + b * (hi - lo)]; for (const s of c.s) stroke(m, s.map(f), t, 0.12, 0.42, { loop: c.loop, ext: true }); if (c.x) stroke(m, c.x.map(f), t * 0.9, 0.12, 0.4); at += c.w + 2 * t + gap }
    letters(m, 'CAFE', x, 36.55, 0.3, 0.95, 0.12, 0.18, 0.5); m.look({ col: 0xf2f3f4, rough: 0.5, glow: 1 }); letters(m, 'SINCE 1978', x, 32.6, 0.3, 0.6, 0.1, 0.17, 0.4); m.look({ col: 0x23262a, rough: 0.7 }); for (const y of [32.42, 36.4]) slab(m, x - 5.6, x + 5.6, y, y + 0.08, 0.1, 0.3, 'n')
  })
}
/** Two glass roofs on the road side: over the terrace doors in the south, over the entrance beside the fourth strip in the north (picture 24). guess: the doors under them. */
export function porch(m: Mesher) {
  on(m, CE, CN, () => { for (const [x0, x1, d] of [[9, 14.6, 2.8], [28.7, 33.8, 2.7]]) {
    const y = Y0 + 3.7; m.glass(0x7f979c, 0.4, 0, 8, { spandrel: 0, rooms: ROOMS.empty, joints: 2 }); m.quad([x0, y, d], [x1, y, d], [x1, y + 0.25, 0], [x0, y + 0.25, 0], 0, 0, 4, 2); m.quad([x0, y + 0.23, 0], [x1, y + 0.23, 0], [x1, y - 0.02, d], [x0, y - 0.02, d], 0, 0, 4, 2)
    m.look({ col: GOLD, rough: 0.45, metal: 0.25 }); slab(m, x0 - 0.1, x1 + 0.1, y - 0.12, y + 0.1, d, d + 0.12, ''); for (const x of [x0 - 0.05, x1 + 0.05]) m.bar([x, y + 0.2, 0.05], [x, y, d], 0.06, 0.06, 4); if (!fine()) continue
    m.look({ col: 0xb9bcbb, rough: 0.5, metal: 0.4 }); for (const x of [x0 + 0.6, x1 - 0.6]) m.bar([x, y + 2, 0.05], [x, y + 0.1, d - 0.3], 0.035, 0.035, 4)
    const c = (x0 + x1) / 2; m.look({ col: 0x1d2225, rough: 0.5 }); for (const x of [c - 1.2, c, c + 1.2]) slab(m, x - 0.05, x + 0.05, Y0, Y0 + 2.6, 0.03, 0.12, 'n'); slab(m, c - 1.25, c + 1.25, Y0 + 2.6, Y0 + 2.72, 0.03, 0.13, 'n'); m.look({ col: 0xd8c9a4, metal: 0.4, rough: 0.35 }); for (const x of [c - 0.15, c + 0.15]) slab(m, x - 0.02, x + 0.02, Y0 + 0.8, Y0 + 1.7, 0.14, 0.2, 'n')
  } })
}
export function parasol(m: Mesher, x: number, y: number, z: number) {
  m.look({ col: 0x3c4043, rough: 0.5 }).bar([x, y, z], [x, y + 2.75, z], 0.035, 0.035, 5); m.look({ tex: 31, col: 0x2c9c93, rough: 0.9, age: 0.3 }).lathe(x, y, z, [[1.55, 2.2], [1.5, 2.35], [0, 2.95]], 4)
  m.look({ col: 0x6b4a34, rough: 0.6 }).box(x, y + 0.7, z, 0.8, 0.05, 0.8, ''); m.look({ col: 0x2c2f31 }).bar([x, y, z], [x, y + 0.7, z], 0.05, 0.05, 5); for (const s of [-0.75, 0.75]) { m.box(x + s, y + 0.42, z, 0.42, 0.05, 0.42, ''); m.box(x + s * 1.25, y + 0.45, z, 0.04, 0.42, 0.42, 'b'); m.box(x + s, y, z, 0.34, 0.42, 0.34, 'tb') }
}
