import { BUCKET, PATTERN, type Mesher } from '../../core/mesh'
import { framesAt } from './roof'
import type { Spec } from './spec'
import { bx, ex, LOOK, p3, q4, railing, strut, wa, wq } from './shape'
/** Platforms with their floor marks and what stands on them, and the ticket hall one sees through the open bays. */
export const EDGE = 3.55
export const slab = (S: Spec, k: number) => (m: Mesher) => {
  const H = S.f.L / 2, up = (v0: number, v1: number, h = 0) => ex(m, k, [[v1, h], [v0, h]], -H, H)
  m.look(LOOK.edge); up(EDGE, EDGE + 0.62); m.look(LOOK.floor); up(EDGE + 0.62, 10.02)
  m.look({ tex: 0, col: 0xd8a44c, rough: 0.7, age: 0.4 }); up(EDGE + 0.6, EDGE + 0.7, 0.012); m.look({ tex: 7, col: 0xb9ab93, rough: 0.8, age: 0.4 }); up(EDGE + 1.75, EDGE + 2.05, 0.012)
  // edge: a light coping that juts out, the wall of the track bed below it
  m.look({ col: 0xb9b8b2, rough: 0.8, age: 0.5 }); ex(m, k, [[EDGE + 0.3, -0.16], [EDGE, -0.16], [EDGE, 0]].slice().reverse() as [number, number][], -H, H); m.look(LOOK.concrete); wq(m, -k, -H, H, -1.9, -0.16, -(EDGE + 0.3), -0.16)
  // underside, seen from the hall and from the street through the open bays
  m.look(LOOK.inner); ex(m, k, [[EDGE + 0.3, -0.6], [9.66, -0.6]], S.hall[0], S.hall[1])
}
/** Railing at the back of the platforms, between the columns; boards on it here and there. */
export const backRail = (S: Spec, k: number) => (m: Mesher) => { const H = S.f.L / 2, at = framesAt(S); railing(m, [[-H + 0.1, k * 9.85, 0], [0, k * 9.85, 0], [H - 0.1, k * 9.85, 0]], 1.15, 2.9)
  if (!S.plain) for (let i = 1; i + 1 < at.length; i++) if ((i * 7 + (k > 0 ? 3 : 0)) % 5 < 2) { const s = (at[i] + at[i + 1]) / 2, lit = (i + (k > 0 ? 1 : 0)) % 3 === 0; m.look(LOOK.steelDark); bx(m, k, s - 1.15, s + 1.15, 9.66, 9.74, 0.75, 2.2); m.look(lit ? { col: 0x2b5c9a, glow: 0.4, rough: 0.5 } : i % 2 ? { col: 0xe9e4d8, glow: 0.3, rough: 0.5 } : { col: 0xd8952e, glow: 0.35, rough: 0.5 }); for (const o of [1, -1]) wq(m, k, s - 1.1, s + 1.1, 0.8, 2.15, o > 0 ? 9.745 : 9.655, 1e9, o > 0) } }
/** Ends of the platforms: railing across, a gate and steel steps down to the track beside the girder. */
export const ends = (S: Spec) => (m: Mesher) => { const H = S.f.L / 2; for (const d of [-1, 1] as const) for (const k of [1, -1]) { const s = d * (H - 0.12); railing(m, [[s, k * 9.85, 0], [s, k * 4.95, 0]], 1.15, 1.6)
  const a = d * (H + 0.95), g = d * (H + 0.03); m.look(LOOK.steelDark); bx(m, k, Math.min(a, g), Math.max(a, g), 3.75, 4.95, -0.12, -0.04); for (let i = 1; i < 6; i++) bx(m, k, Math.min(g, a), Math.max(g, a), 3.75 - 0.0 + i * 0, 4.95, -0.12 - i * 0.2, -0.09 - i * 0.2); railing(m, [[g, k * 4.95, 0], [a, k * 4.95, 0], [a, k * 4.6, -0.9]], 1.1, 1.0); m.look(LOOK.steelDark); strut(m, k, d * (H + 0.5), [4.95, -0.2], [4.3, -1.5], 0.08, 0.1) } }
/** Openings of the stairs in the platform floor with their railings, plus the glass box of the lift. Every platform has two flights. */
const flights = (S: Spec): readonly (readonly [number, number])[] => S.flights ?? [[S.hall[0] + 3.2, S.hall[0] - 9.6], [S.hall[1] - 3.2, S.hall[1] + 9.6]] as const
export const wells = (S: Spec, k: number) => (m: Mesher) => { for (const [a, b] of flights(S)) { const d = Math.sign(b - a), lo = Math.min(a, b), hi = Math.max(a, b); m.look(LOOK.black); ex(m, k, [[8.95, 0.014], [6.65, 0.014]], lo, hi); railing(m, [[b, k * 6.6, 0], [a, k * 6.6, 0], [a, k * 9.0, 0], [b, k * 9.0, 0]], 1.15, 1.7); m.look(LOOK.inner); bx(m, k, Math.min(a, a - d * 0.16), Math.max(a, a - d * 0.16), 6.5, 9.1, 0, 1.25, 'b') }
  const s = (S.hall[0] + S.hall[1]) / 2 + 5; m.look(LOOK.steel); for (const q of [s - 1.2, s + 1.2]) for (const v of [6.4, 8.6]) bx(m, k, q - 0.07, q + 0.07, v - 0.07, v + 0.07, 0, 2.75, 'b'); m.look(LOOK.inner); bx(m, k, s - 1.35, s + 1.35, 6.25, 8.75, 2.75, 3.0); m.glass(0xbfd0cf, 0.3, 0.9, 5, { rooms: 3, spandrel: 0, joints: 0 }); for (const o of [1, -1]) { q4(m, k * o, p3(s - 1.2, o * (o > 0 ? 8.6 : 6.4), 0.05), p3(s + 1.2, o * (o > 0 ? 8.6 : 6.4), 0.05), p3(s + 1.2, o * (o > 0 ? 8.6 : 6.4), 2.75), p3(s - 1.2, o * (o > 0 ? 8.6 : 6.4), 2.75), 0, 0, 1, 1) } m.look(LOOK.trim); wa(m, k, s - 1.2, -1, 6.4, 8.6, 0, 2.75); wa(m, k, s + 1.2, 1, 6.4, 8.6, 0, 2.75) }
/** Ticket hall: floor, end walls, columns, cross beams, stairs up to the platforms, ceiling lamps, counters and gates. */
export const hall = (S: Spec) => (m: Mesher) => {
  const [a, b] = S.hall, n = Math.max(2, Math.round((b - a) / 6.65)), w = (b - a) / n; m.look({ ...LOOK.floor, col: 0x8b8f8e }); ex(m, 1, [[9.75, -7.3], [-9.75, -7.3]], a, b)
  m.look(LOOK.inner); for (const k of [1, -1]) { wa(m, k, a, 1, 0, 9.7, -7.3, -0.6); wa(m, k, b, -1, 0, 9.7, -7.3, -0.6) }
  for (let i = 0; i <= n; i++) { const s = a + i * w, q = Math.max(a + 0.25, Math.min(b - 0.25, s)); for (const k of [1, -1]) { m.look(S.wall ?? LOOK.wall); bx(m, k, q - 0.25, q + 0.25, 4.1, 9.96, -2.6, -1.5, 't'); m.look(LOOK.inner); bx(m, k, q - 0.25, q + 0.25, 4.1, 9.66, -1.5, -0.6, 'tbo'); if (i && i < n) bx(m, k, q - 0.35, q + 0.35, 3.9, 4.6, -7.3, -0.6, 'tb') } }
}
/** Stairs between hall and platforms: a sloping body with white cheeks and steel railings. */
export const stairs = (S: Spec, k: number) => (m: Mesher) => { const T = 7.3 / Math.tan(30 * Math.PI / 180); for (const [a, b] of flights(S)) { const d = Math.sign(b - a) as 1 | -1, top = b, foot = b - d * T, lo = d > 0 ? Math.min(b, S.hall[1]) : Math.max(b, S.hall[0]), h = (s: number) => -7.3 + 7.3 * (s - foot) / (top - foot), e = lo, he = h(e)
  for (const v of [6.6, 9.0]) { m.look(LOOK.inner); for (const o of [1, -1]) { const q: [number, number, number][] = [[foot, v, -7.3], [e, v, Math.max(-7.3, he - 1.1)], [e, v, he + 0.1], [foot, v, -7.2]], y = o * 0.05, P = q.map(c => p3(c[0], v + y, c[2])), f = o * d > 0 ? P : [P[1], P[0], P[3], P[2]]; q4(m, k, f[0], f[1], f[2], f[3]) } railing(m, [[foot, k * v, -7.2], [e, k * v, he + 0.1]], 1.0, 1.8) }
  m.look({ ...LOOK.floor, col: 0x6b7072 }); const N = 24; for (let i = 0; i < N; i++) { const s0 = foot + (top - foot) * i / N, s1 = foot + (top - foot) * (i + 1) / N; if (d * s1 > d * e) break; bx(m, k, Math.min(s0, s1), Math.max(s0, s1), 6.65, 8.95, -7.3 + 7.3 * i / N, -7.3 + 7.3 * (i + 1) / N, 'bio' + (d > 0 ? 'z' : 'a')) } m.look(LOOK.inner); q4(m, k * d, p3(foot, d * 6.6, -7.42), p3(e, d * 6.6, he - 0.3), p3(e, d * 9.0, he - 0.3), p3(foot, d * 9.0, -7.42)) } }
/** Lamps, counters, machines, gates, lit boards of the hall. */
export const fittings = (S: Spec) => (m: Mesher) => {
  const [a, b] = S.hall, n = Math.round((b - a) / 3.3), c = (a + b) / 2
  for (let i = 0; i < n; i++) for (const k of [1, -1]) for (const v of [5.4, 8.0]) { const s = a + (i + 0.5) * (b - a) / n; m.look({ col: 0xfafaf2, glow: 1, rough: 0.5, age: 0 }); q4(m, k, p3(s - 0.6, v - 0.08, -0.66), p3(s + 0.6, v - 0.08, -0.66), p3(s + 0.6, v + 0.08, -0.66), p3(s - 0.6, v + 0.08, -0.66)) }
  // customer care on one side of the middle, first aid on the other
  for (const [k, s, col] of [[1, c - 3, 0x2b5c9a], [-1, c + 4, 0xa7322c]] as const) { m.look(LOOK.inner); bx(m, k, s - 2.4, s + 2.4, 1.2, 3.9, -7.3, -4.6, 'b'); m.look({ col, glow: 0.25, rough: 0.5, age: 0.1 }); wq(m, k, s - 2.4, s + 2.4, -5.15, -4.65, 3.915, 1e9); m.glass(0xdfe9e6, 0.12, 1, 3, { rooms: 2, spandrel: 0, joints: 0 }); q4(m, k, p3(s - 2.1, 3.92, -6.3), p3(s + 2.1, 3.92, -6.3), p3(s + 2.1, 3.92, -5.2), p3(s - 2.1, 3.92, -5.2), 0, 0, 1.6, 1) }
  // ticket gates in two rows across the hall
  for (const s of [c - 11, c + 11]) for (let i = -5; i <= 5; i++) { m.look({ col: 0xaeb4b6, rough: 0.35, metal: 0.7, age: 0.1 }); bx(m, 1, s - 0.8, s + 0.8, i * 0.78 - 0.1, i * 0.78 + 0.1, -7.3, -6.3, 'b'); m.look({ col: i % 3 ? 0x38c25a : 0xd8362c, glow: 1, age: 0 }); wa(m, 1, s - 0.805, -1, i * 0.78 - 0.05, i * 0.78 + 0.05, -6.55, -6.45) }
  // ticket machines and boards on the end walls
  for (const [s, d] of [[a + 0.05, 1], [b - 0.05, -1]] as const) for (const k of [1, -1]) { m.look({ col: 0x2f6aa8, glow: 0.5, rough: 0.5, age: 0.1 }); wa(m, k, s + d * 0.02, d, 1.0, 3.4, -5.9, -4.3); m.look({ col: 0xe7eaea, glow: 0.55, rough: 0.5, age: 0.1 }); wa(m, k, s + d * 0.02, d, 4.0, 6.2, -5.9, -4.3) }
}
/** Hung from the roof over the platforms: train boards with amber lines, blue finger boards, white station boards. */
export const hangings = (S: Spec) => (m: Mesher) => {
  const H = S.f.L / 2; for (const k of [1, -1]) { for (const s of [-H * 0.62, -H * 0.1, H * 0.45]) { m.look(LOOK.steelDark); for (const v of [5.0, 6.6]) m.bar(p3(s, k * v, 3.1), p3(s, k * v, 5.3), 0.025, 0.025, 4); bx(m, k, s - 0.12, s + 0.12, 4.7, 6.9, 2.55, 3.1); for (const d of [-1, 1] as const) { m.look({ col: 0xf08a2a, glow: 1, age: 0 }); for (const [h, l] of [[2.9, 1.0], [2.68, 0.85]] as const) { wa(m, k, s + d * 0.125, d, 4.85, 4.85 + l, h - 0.045, h + 0.045); wa(m, k, s + d * 0.125, d, 6.5, 6.75, h - 0.045, h + 0.045) } } }
    for (const s of [-H * 0.8, -H * 0.35, H * 0.2, H * 0.72]) { m.look(LOOK.steelDark); for (const v of [5.2, 8.2]) m.bar(p3(s, k * v, 3.0), p3(s, k * v, 4.9), 0.025, 0.025, 4); m.look({ col: 0x23518f, glow: 0.45, rough: 0.5, age: 0.1 }); bx(m, k, s - 0.06, s + 0.06, 5.0, 8.4, 2.5, 3.0); m.look({ col: 0xf4f6f6, glow: 0.8, age: 0 }); for (const d of [-1, 1] as const) { wa(m, k, s + d * 0.065, d, 5.5, 6.6, 2.72, 2.84); wa(m, k, s + d * 0.065, d, 6.9, 7.6, 2.72, 2.84); wa(m, k, s + d * 0.065, d, 5.5, 6.3, 2.58, 2.65) } } }
}
/** Steel benches, bins, fire boxes at the back of the platforms. */
export const furniture = (S: Spec) => (m: Mesher) => { const at = framesAt(S); for (const k of [1, -1]) for (let i = 2; i + 2 < at.length; i += 3) { const s = (at[i] + at[i + 1]) / 2 + 0.6; m.look(LOOK.rail); bx(m, k, s - 0.9, s + 0.9, 8.85, 9.25, 0.42, 0.46); m.look({ tex: PATTERN.holes, pitch: 0.06, fill: 0.7, col: 0xaab0b2, metal: 0.7, rough: 0.4 }, BUCKET.CUT); wq(m, k, s - 0.9, s + 0.9, 0.5, 0.95, 9.28, 1e9, false); m.look(LOOK.steelDark); for (const q of [s - 0.7, s + 0.7]) bx(m, k, q - 0.03, q + 0.03, 8.9, 9.25, 0, 0.42, 'tb'); m.look({ col: 0xb3271f, rough: 0.5, age: 0.2 }); bx(m, k, at[i] - 0.25, at[i] + 0.25, 9.05, 9.3, 0.9, 1.6) } }
