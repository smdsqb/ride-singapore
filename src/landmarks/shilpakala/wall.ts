import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { along, dist, dot, drape, fine, ground, H, low, on, type P, q, slab, TERRA } from './frame'
/** Compound wall of terracotta: low wall, tapering pedestals about 3.3 m apart with slanted tops, stone discs like millstones between them, a taller pair of pierced piers every nine metres; gate at the corner; hoardings along the Kondapur road. */
export const MAINWALL: readonly P[] = [[-69.4, 6.2], [-60, 15.6], [-50, 25.6], [-40, 35.6], [-30, 45.6], [-20, 55.4], [-10, 65.6], [-2.4, 73.2], [4.6, 79.8], [10.6, 84.2], [16.4, 87.6], [23, 89.6], [30, 89.9], [37, 89.3], [47.8, 87.8]]
export const SIDEWALL: readonly P[] = [[62.6, 82.4], [66.8, 78.6], [73, 72.8], [90, 51.7], [108, 29.3], [125.6, 7.6]]
export const GATE: readonly [P, P] = [[47.8, 87.8], [55, 85.2]]
/** Boards: from, to, foot over the ground, height. Seen from the Kondapur road left to right they run the other way round. */
export const BOARDS: readonly (readonly [P, P, number, number])[] = [[[79.4, 62.6], [86.2, 54.2], 0.2, 3.8], [[88.6, 51.2], [93.6, 45], 1.5, 2.6], [[95.6, 42.6], [101.8, 34.8], 1.5, 2.6], [[103.6, 32.6], [114.6, 19], 1.6, 2.8]]
const clay = (m: Mesher, col = TERRA) => m.look({ tex: 18, col, rough: 0.92, age: 0.6 }), lime = (m: Mesher) => m.look({ col: 0xece4d4, rough: 0.9 })
/** Tapering pedestal with a slanted top and white rice-paste lines. */
function pedestal(m: Mesher, y: number, h: number, w: number, s: number) {
  const b = w / 2, t = w * 0.33, d = 0.26, e = 0.17, a = y - 0.5, l = y + h - (s > 0 ? 0.28 : 0), r = y + h - (s > 0 ? 0 : 0.28); clay(m); for (const k of [1, -1]) if (k > 0) m.quad([-b, a, d], [b, a, d], [t, r, e], [-t, l, e]); else m.quad([b, a, -d], [-b, a, -d], [-t, l, -e], [t, r, -e])
  m.quad([b, a, d], [b, a, -d], [t, r, -e], [t, r, e]).quad([-b, a, -d], [-b, a, d], [-t, l, e], [-t, l, -e]).quad([-t, l, e], [t, r, e], [t, r, -e], [-t, l, -e]); lime(m); const z = (k: number) => d - (d - e) * (k + 0.5) / (h + 0.5) + 0.012, w2 = (k: number) => b - (b - t) * (k + 0.5) / (h + 0.5) - 0.07
  for (const k of [0.32, 1.02, h - 0.55]) for (const f of [1, -1]) { m.push(); if (f < 0) m.turn(180); m.quad([-w2(k), y + k, z(k)], [w2(k), y + k, z(k)], [w2(k), y + k + 0.04, z(k)], [-w2(k), y + k + 0.04, z(k)]); m.pop() } const c = 0.68; for (const f of [1, -1]) { m.push(); if (f < 0) m.turn(180); m.quad([0, y + c - 0.2, z(c - 0.2)], [0.15, y + c, z(c)], [0, y + c + 0.2, z(c + 0.2)], [-0.15, y + c, z(c)]); m.pop() }
}
/** Tall tapering pier with three round holes with dark red rims. */
function pier(m: Mesher, y: number, h: number, w: number) {
  const b = w / 2, t = w * 0.36, a = y - 0.5, T = y + h, f = (s: number): [number, number, number][] => [[-b, a, b], [b, a, b], [t, T, t], [-t, T, t]].map(p => { const c = Math.cos(s), k = Math.sin(s); return [p[0] * c + p[2] * k, p[1], p[2] * c - p[0] * k] as [number, number, number] }); clay(m); for (let i = 0; i < 4; i++) { const p = f(i * Math.PI / 2); m.quad(p[0], p[1], p[2], p[3]) } m.box(0, T, 0, 2 * t + 0.16, 0.14, 2 * t + 0.16, 'b'); m.look({ tex: 18, col: 0x9a5133, rough: 0.9 }).box(0, T + 0.14, 0, 2 * t - 0.05, 0.12, 2 * t - 0.05, 'b')
  for (let k = 0; k < 3; k++) { const c = h * (0.36 + 0.21 * k), z = b - (b - t) * (c + 0.5) / (h + 0.5), r = 0.17 - k * 0.02; for (const s of [0, 180]) { m.push().turn(s); m.look({ col: 0x7c2a20, rough: 0.85 }); dot(m, 0, y + c, z + 0.03, r, 10); m.look({ col: 0x17110e, rough: 1 }); dot(m, 0, y + c, z + 0.036, r * 0.66, 8); m.pop() } }
}
/** The wall along a line of points. */
function wall(m: Mesher, ctx: Ctx, line: readonly P[], from: number, to: number) {
  if (!fine()) { low(m, ctx, line, 1.1, 0.4, TERRA); return } low(m, ctx, line.slice(from, to + 1), 0.62, 0.34, TERRA, 0xa65f45, 5); let s0 = 0; for (let i = 0; i < from; i++) s0 += dist(line[i], line[i + 1])
  for (let i = from, s = s0; i < to; i++) { const A = line[i], B = line[i + 1], L = dist(A, B); for (let k = Math.ceil(s / 1.65); k * 1.65 < s + L; k++) { const p = along(A, B, k * 1.65 - s), y = ground(ctx, p[0], p[1]); on(m, p, along(A, B, k * 1.65 - s + 1), () => {
    if (k % 6 === 0) pier(m, y, k % 12 ? 2.3 : 2.9, 0.9); else if (k % 2 === 0) pedestal(m, y, 1.75, 0.95, k % 4 ? 1 : -1); else { m.look({ tex: 15, col: 0xb7a58f, rough: 0.95, age: 0.7 }).bar([0, y + 1.08, -0.09], [0, y + 1.08, 0.09], 0.46, 0.46, 12, true); m.look({ col: 0x7c2a20, rough: 0.9 }); dot(m, 0, y + 1.08, 0.096, 0.13, 7); m.push().turn(180); dot(m, 0, y + 1.08, 0.096, 0.13, 7); m.pop() } }) } s += L }
}
export const mainWall = (k: number) => (m: Mesher, ctx: Ctx) => wall(m, ctx, MAINWALL, k ? 7 : 0, k ? MAINWALL.length - 1 : 7), sideWall = (m: Mesher, ctx: Ctx) => wall(m, ctx, SIDEWALL, 0, SIDEWALL.length - 1)
export function farWalls(m: Mesher, ctx: Ctx) { low(m, ctx, MAINWALL, 1.1, 0.4, TERRA); low(m, ctx, SIDEWALL, 1.1, 0.4, TERRA) }
/** Sliding gate of dark bars between terracotta piers, shut, and the white-topped gatekeeper's box. */
export function gate(m: Mesher, ctx: Ctx) {
  const [A, B] = GATE, y = Math.max(ground(ctx, ...A), ground(ctx, ...B)); for (const [p, w, h] of [[A, 1.5, 3], [[56.2, 84.8], 1.5, 3.2], [[58.4, 84], 1.1, 2.3]] as [P, number, number][]) on(m, p, along(A, B, 99), () => pier(m, ground(ctx, ...p), h, w)); clay(m); low(m, ctx, [[56.2, 84.8], [59.4, 83.6]], 1.5, 0.4, TERRA, 0xa65f45)
  on(m, [60.4, 83.2], [62, 82.6], () => { const g = ground(ctx, 60.4, 83.2); clay(m).box(0, g - 0.4, 0, 2, 3, 2, 'b'); m.look({ tex: 17, col: 0xe8e6df, rough: 0.8 }).box(0, g + 2.6, 0, 2.4, 0.22, 2.4, ''); if (fine()) { m.look({ col: 0x22292c, rough: 0.3 }); q(m, -0.6, 0.6, g + 1, g + 2, 1.012); m.push().turn(180); q(m, -0.4, 0.4, g, g + 2, 1.012); m.pop() } })
  on(m, A, B, L => { m.look({ col: 0x2a2624, rough: 0.6, metal: 0.4 }); const n = fine() ? Math.round((L - 1.4) / 0.16) : 0; for (const e of [0.12, 0.95, 1.75]) slab(m, 0.7, L - 0.1, y + e, y + e + 0.07, -0.04, 0.04, ''); for (let i = 0; i <= n; i++) { const x = 0.7 + (L - 0.8) * i / n; m.box(x, y + 0.12, 0, 0.035, 1.85, 0.035, 'b') } })
}
/** Steel boards between the wall and the car park. guess: no advertiser can be read; pale blue at the foot, empty above. */
export function boards(m: Mesher, ctx: Ctx) { for (const [A, B, f, h] of BOARDS) { const y = Math.min(ground(ctx, ...A), ground(ctx, ...B)); on(m, A, B, L => { m.look({ tex: 28, col: 0xa9adb0, rough: 0.7, metal: 0.2, age: 0.8 }); slab(m, 0, L, y + f, y + f + h, -0.06, 0.06, ''); m.look({ col: 0x6c97b8, rough: 0.75 }); q(m, 0.2, L - 0.2, y + f + 0.15, y + f + h * 0.4, 0.066); m.look({ col: 0xc7cbcc, rough: 0.75 }); q(m, 0.2, L - 0.2, y + f + h * 0.4, y + f + h - 0.15, 0.066); if (!fine()) return; m.look({ tex: 28, col: 0x7d8284, rough: 0.6, metal: 0.5 }); for (let i = 0, n = Math.max(2, Math.round(L / 2.6)); i <= n; i++) { const x = L * i / n; m.box(x, y - 0.4, -0.14, 0.12, f + h + 0.4, 0.12, 'b').bar([x, y + 0.1, -1.3], [x, y + f + h * 0.7, -0.16], 0.04, 0.04, 4) } }) } }
/** Strip between the wall and the footpath of the Kondapur road, world metres: at the wall, at the footpath (its raised edge covers the end of the paving). guess: setts, and a concrete way in at the gate; the map has bare soil there. */
const STRIP: readonly (readonly [P, P])[] = [[[-258.7, -1490.5], [-250, -1490.5]], [[-257.15, -1497.3], [-249, -1497.3]], [[-256.5, -1504.35], [-248.1, -1504.35]], [[-256.06, -1515.25], [-248.2, -1515.25]], [[-257.3, -1522.8], [-249.3, -1522.8]], [[-258.7, -1530.8], [-251.7, -1530.8]], [[-261.7, -1535.6], [-254, -1536]], [[-264.2, -1539.5], [-258.1, -1540.2]]]
export function verge(m: Mesher, ctx: Ctx) { for (let i = 0; i + 1 < STRIP.length; i++) { const [a, b] = STRIP[i], [c, d] = STRIP[i + 1]; m.look(i === 3 ? { tex: 20, col: 0x8f8a82, rough: 0.95, age: 0.8 } : { tex: 5, col: 0x9d9b96, rough: 0.9, age: 0.6 }); drape(m, ctx, [a, b, d, c].map(p => H(p[0], p[1])), 0.02) } }
