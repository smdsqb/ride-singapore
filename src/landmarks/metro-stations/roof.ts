import type { Mesher } from '../../core/mesh'
import type { Spec } from './spec'
import { bx, ex, face, LOOK, p3, pipe, q4, strut, type P2 } from './shape'
/** The roof: two curved sheets with an open strip over the tracks, crossed by the bare steel arches; Y-shaped columns along the platforms' outer edge.
 *  Photos: raidurg_metro_station_in_hyderabad_02 and _03 (inside), synchrony_raidurg_..._33645 (end), Tarnaka from the air. */
/** Half width of the sheets. With the gutter the roof is 23.1 m wide, as the map's outline has it (measured from above, so gutters count). */
const EAVE = 11.35, RISE = 3.5, CROWN = 7.3, R = (EAVE * EAVE + RISE * RISE) / (2 * RISE), C = CROWN - R
/** Half of the open strip: 4.2 m wide between the sheets, measured in photo raidurg_metro_station_in_hyderabad_03 against rails and platform edge (+-0.3; Tarnaka from the air gives 3.9). */
export const GAP = 2.1
/** Height of an arc r below the skin at v. */
export const arc = (v: number, below = 0) => C + Math.sqrt((R - below) ** 2 - v * v)
const steps = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n)
export const framesAt = (S: Spec) => steps(-S.f.L / 2 + 0.35, S.f.L / 2 - 0.35, S.bays)
const OUT = 0.6
/** Curved skin of one half, smooth, seen from above and from below. */
export const skin = (S: Spec, k: number) => (m: Mesher) => {
  const H = S.f.L / 2 + OUT, V = steps(GAP, EAVE, 9), n = Math.ceil(S.f.L / 20), at = steps(-H, H, n)
  for (const up of [1, -1]) { m.look(up > 0 ? S.sheet ?? LOOK.sheet : S.lining ?? LOOK.lining); const below = up > 0 ? 0 : 0.06; for (let i = 0; i < n; i++) { let pa = -1, pb = -1; V.forEach((v, j) => { const h = arc(v, below), nx = up * v / R, ny = up * (h - C) / R, w = R * Math.asin(v / R), A = m.v(k * v, h, -at[i], k * nx, ny, 0, at[i], w), B = m.v(k * v, h, -at[i + 1], k * nx, ny, 0, at[i + 1], w); if (j) { if (up * k > 0) m.tri(pa, A, B).tri(pa, B, pb); else m.tri(A, pa, pb).tri(A, pb, B) } pa = A; pb = B }) } }
  // edges: flashing along the open strip, trims at both ends, box gutter at the eave
  m.look(LOOK.trim); const g = arc(GAP); ex(m, k, [[GAP - 0.05, g + 0.1], [GAP - 0.05, g - 0.16], [GAP + 0.02, g - 0.16]], -H, H); ex(m, k, [[GAP + 0.16, g - 0.02], [GAP + 0.16, g + 0.1], [GAP - 0.05, g + 0.1]], -H, H)
  for (const d of [-1, 1] as const) for (let j = 0; j + 1 < V.length; j++) { const a = V[j], b = V[j + 1]; m.look(LOOK.trim); face(m, k, [[a, arc(a) - 0.2], [b, arc(b) - 0.2], [b, arc(b) + 0.05], [a, arc(a) + 0.05]], d * (H + 0.04), d); face(m, k, [[a, arc(a) - 0.2], [b, arc(b) - 0.2], [b, arc(b) + 0.05], [a, arc(a) + 0.05]], d * (H - 0.04), -d as 1 | -1); q4(m, k * d, p3(d * (H - 0.04), d * b, arc(b) + 0.05), p3(d * (H + 0.04), d * b, arc(b) + 0.05), p3(d * (H + 0.04), d * a, arc(a) + 0.05), p3(d * (H - 0.04), d * a, arc(a) + 0.05)) }
  const e = arc(EAVE); m.look(LOOK.trim); const gut: P2[] = [[EAVE - 0.12, e - 0.42], [EAVE + 0.16, e - 0.42], [EAVE + 0.2, e + 0.04], [EAVE - 0.05, e + 0.04]]; ex(m, k, gut, -H, H, true); for (const d of [-1, 1] as const) face(m, k, gut, d * H, d)
  m.look(LOOK.rim); const c = Math.round(S.f.L / 2.88); for (let i = 1; i < c; i++) { const s = -H + 2 * H * i / c; bx(m, k, s - 0.02, s + 0.02, EAVE + 0.1, EAVE + 0.22, e - 0.43, e + 0.05, 'itb') }
}
/** Steel arches from i0 to i1, whole width, with their Y columns on both sides. */
export const arches = (S: Spec, i0: number, i1: number) => (m: Mesher) => {
  const at = framesAt(S), T = 0.24, D = 0.34, V = steps(-11.2, 11.2, 12)
  for (let i = i0; i < Math.min(i1, at.length); i++) { const s = at[i]; m.look(S.steel ?? LOOK.steel)
    for (let j = 0; j + 1 < V.length; j++) { const a = V[j], b = V[j + 1], u: P2[] = [[a, arc(a, 0.26 + D)], [b, arc(b, 0.26 + D)], [b, arc(b, 0.26)], [a, arc(a, 0.26)]]; face(m, 1, u, s - T / 2, -1); face(m, 1, u, s + T / 2, 1); m.quad(p3(s - T / 2, u[0][0], u[0][1]), p3(s + T / 2, u[0][0], u[0][1]), p3(s + T / 2, u[1][0], u[1][1]), p3(s - T / 2, u[1][0], u[1][1])); if (Math.abs(a + b) < 2 * GAP + 1.6) m.quad(p3(s - T / 2, u[2][0], u[2][1]), p3(s + T / 2, u[2][0], u[2][1]), p3(s + T / 2, u[3][0], u[3][1]), p3(s - T / 2, u[3][0], u[3][1])) }
    for (const k of [1, -1]) { bx(m, k, s - 0.19, s + 0.19, 9.4, 9.72, 0, 2.45, 'tb'); m.look(LOOK.steelDark); bx(m, k, s - 0.3, s + 0.3, 9.25, 9.87, 0, 0.12, 'b'); m.look(S.steel ?? LOOK.steel); strut(m, k, s, [9.56, 2.3], [6.7, arc(6.7, 0.6) + 0.05], 0.26, 0.28); strut(m, k, s, [9.56, 2.35], [11.0, arc(11.0, 0.6) + 0.05], 0.24, 0.22); strut(m, k, s, [9.56, 1.7], [10.35, 2.62], 0.07, 0.07) } }
}
/** Purlins under the sheets, wind bracing in every second bay, tube lights and the cable tray over each platform. */
export const purlins = (S: Spec, k: number) => (m: Mesher) => {
  const H = S.f.L / 2 + OUT - 0.1, at = framesAt(S); m.look(LOOK.steel)
  for (const v of [2.4, 4.1, 5.8, 7.5, 9.1, 10.6]) { const h = arc(v, 0.06); ex(m, k, [[v - 0.04, h], [v - 0.04, h - 0.2], [v + 0.04, h - 0.2], [v + 0.04, h]], -H, H) }
  for (let i = 0; i + 1 < at.length; i += 2) for (const [a, b] of [[2.4, 6.7], [6.7, 2.4], [6.7, 10.8], [10.8, 6.7]] as const) m.bar(p3(at[i] + 0.1, k * a, arc(a, 0.42)), p3(at[i + 1] - 0.1, k * b, arc(b, 0.42)), 0.035, 0.035, 4)
  m.look({ col: 0xb7b9ac, rough: 0.6, metal: 0.3, age: 0.2 }); const h = arc(7.9, 0.65) - 0.1; ex(m, k, [[7.75, h], [7.75, h - 0.1], [8.15, h - 0.1], [8.15, h]], -H + 1, H - 1); ex(m, k, [[8.15, h - 0.02], [7.75, h - 0.02]], -H + 1, H - 1)
}
/** Tube lights on the purlins: they light the platforms and the lining at night. */
export const tubes = (S: Spec) => (m: Mesher) => { const at = framesAt(S); for (const k of [1, -1]) for (let i = 0; i + 1 < at.length; i++) for (const v of [5.1, 7.5]) { const s = (at[i] + at[i + 1]) / 2, h = arc(v, 0.06) - 0.3; m.look({ col: 0xf4f6f4, glow: 1, rough: 0.4, age: 0 }); bx(m, k, s - 1.2, s + 1.2, v - 0.035, v + 0.035, h - 0.05, h, 'azt'); m.look({ col: 0xd5d8d8, rough: 0.5, age: 0.1 }); bx(m, k, s - 1.22, s + 1.22, v - 0.05, v + 0.05, h, h + 0.05, 'baz') } }
/** Overhead line inside the station: posts hung from every third arch into the open strip, arms, insulators, wires over both tracks. */
export const overhead = (S: Spec) => (m: Mesher) => {
  const at = framesAt(S), H = S.f.L / 2; for (let i = 1; i < at.length; i += 4) { const s = at[i], h = arc(0, 0.6); m.look(LOOK.steel); bx(m, 1, s - 0.4, s + 0.4, -0.7, 0.7, h - 0.12, h + 0.02); bx(m, 1, s - 0.11, s + 0.11, -0.14, 0.14, h - 2.5, h - 0.1, 't')
    for (const k of [1, -1]) { m.look(LOOK.rail); pipe(m, k, [[s, 0.12, h - 0.55], [s, 2.3, h - 0.95]], 0.03, 5); pipe(m, k, [[s, 0.12, h - 2.2], [s, 1.5, h - 0.85]], 0.03, 5); pipe(m, k, [[s, 0.9, h - 1.45], [s, 2.35, h - 1.75]], 0.022, 5); m.look({ col: 0x5b4a40, rough: 0.35, age: 0.1 }); pipe(m, k, [[s, 0.16, h - 0.56], [s, 0.5, h - 0.62]], 0.075, 7); pipe(m, k, [[s, 0.18, h - 2.12], [s, 0.42, h - 1.9]], 0.075, 7) } }
  m.look({ col: 0x4a3f38, rough: 0.5, metal: 0.6, age: 0.3 }); for (const k of [1, -1]) { const h = arc(0, 0.6); pipe(m, k, [[-H, 2.0, h - 1.75], [0, 2.0, h - 1.75], [H, 2.0, h - 1.75]], 0.012, 3); pipe(m, k, [[-H, 2.0, h - 0.98], [0, 2.0, h - 0.98], [H, 2.0, h - 0.98]], 0.012, 3) }
}
/** Solar modules in two rows on each half: [first, last, row] in metres from the first end of the box, row 0 beside the open strip. Along Raidurg's roof they were read off an aerial picture of 2026 (+-0.7 m). */
export const solar = (S: Spec, groups: readonly (readonly [number, number, 0 | 1])[], k: number) => (m: Mesher) => {
  const H = S.f.L / 2, ROW = [[2.45, 4.45], [5.45, 7.5]] as const; for (const [a, b, r] of groups) { const [v0, v1] = ROW[r], h0 = arc(v0) + 0.16, h1 = arc(v1) + 0.16, n = Math.max(1, Math.round((b - a) / 1.13)), w = (b - a) / n, s0 = a - H, s1 = b - H
    m.look({ col: 0x9aa2a8, rough: 0.4, metal: 0.6, age: 0.2 }); q4(m, k, p3(s0, v1, h1), p3(s1, v1, h1), p3(s1, v0, h0), p3(s0, v0, h0)); q4(m, k, p3(s0, v1, h1 - 0.12), p3(s1, v1, h1 - 0.12), p3(s1, v1, h1), p3(s0, v1, h1)); q4(m, k, p3(s1, v0, h0 - 0.12), p3(s0, v0, h0 - 0.12), p3(s0, v0, h0), p3(s1, v0, h0))
    m.look({ col: 0x2a3340, rough: 0.22, metal: 0.1, age: 0.45 }); const step = Math.max(1, Math.round(n / Math.ceil(n / 9))); for (let i = 0; i < n; i += step) { const p = s0 + i * w + 0.04, q = s0 + Math.min(n, i + step) * w - 0.04; q4(m, k, p3(p, v1 - 0.04, h1 + 0.012), p3(q, v1 - 0.04, h1 + 0.012), p3(q, v0 + 0.04, h0 + 0.012), p3(p, v0 + 0.04, h0 + 0.012)) } }
}
