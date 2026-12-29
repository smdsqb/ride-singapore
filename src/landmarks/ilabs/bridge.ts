import type { Mesher, V3 } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { DECK, dist, ground, mix, normal, type P } from './frame'
import { isNear } from './ribbon'
/** The four legs that reach the ground, two before the low white building, two on the side of iLabs. */
export const LEGS: readonly P[] = (() => { const { a, b } = DECK, L = dist(a, b), n = normal(a, b); return [-8, L + 10.8].flatMap(s => [-1.75, 1.75].map(o => { const p = mix(a, b, s / L); return [p[0] + n[0] * o, p[1] + n[1] * o] as P })) })()
/**
 * Roof of the covered foot bridge over Inorbit Mall Road between iLabs Centre and the low white building (OpenStreetMap "Walking Bridge"; floor, stairs and rails are
 * drawn with the decks). One white ridge beam, splayed legs, tent cloth hung under it: aerial B of 21 August 2026 and the third camera. It reaches from the corner of the low
 * white building 11 m past the mapped deck, 36.7 m in all (view 30: 36.6 m); line of the mapped deck kept, because people walk there.
 */
export function bridge(m: Mesher, c: Ctx) {
  const { a, b, y } = DECK, L = dist(a, b), n = normal(a, b), e0 = mix(a, b, -8.6 / L), e1 = mix(a, b, 1 + 11.4 / L), len = dist(e0, e1), top = y + 4.5, low = y + 2.55, near = isNear(), at = (s: number, o: number, h: number): V3 => { const p = mix(e0, e1, s / len); return [p[0] + n[0] * o, h, p[1] + n[1] * o] }
  const paint = () => m.look({ col: 0xeeeeea, rough: 0.5, age: 0.4 }), S = near ? 8 : 4; paint(); m.bar(at(0, 0, top), at(len, 0, top), 0.2, 0.2, S, true)
  const frames = [0.6, 9.2, 16.8, 24.4, len - 0.6]; if (near) for (const s of frames) for (const o of [-1.75, 1.75]) { const p = at(s, o, 0), over = s > 8.4 && s < 24.8, foot = over ? y - 0.3 : ground(c, [p[0], p[2]] as P) - 0.2; m.bar([p[0], foot, p[2]], at(s + (s < len / 2 ? 0.7 : -0.7), 0, top), 0.1, 0.08, S) }
  if (near) for (const o of [-1.75, 1.75]) { m.bar(at(0.6, o, low), at(len - 0.6, o, low), 0.07, 0.07, S); m.bar(at(8.6, o * 0.94, y - 0.3), at(24.6, o * 0.94, y - 0.3), 0.12, 0.12, 6) }
  // cloth: four tents, each pulled up in the middle of its bay
  for (let i = 0; i < 4; i++) {
    const s0 = frames[i], s1 = frames[i + 1], u = near ? 6 : 2, mid = (s0 + s1) / 2, h = (s: number, o: number) => { const k = Math.abs(s - mid) / ((s1 - s0) / 2), t = Math.abs(o) / 1.75; return low + (top - 0.35 - low) * (1 - t) ** 1.4 * (1 - 0.62 * k ** 1.3) }
    for (let j = 0; j < u; j++) for (const [o0, o1] of near ? [[-1.75, -0.8], [-0.8, 0], [0, 0.8], [0.8, 1.75]] : [[-1.75, 0], [0, 1.75]]) { const p = s0 + (s1 - s0) * j / u, q = s0 + (s1 - s0) * (j + 1) / u, A = at(p, o0, h(p, o0)), B = at(q, o0, h(q, o0)), C = at(q, o1, h(q, o1)), D = at(p, o1, h(p, o1)); m.look({ col: 0xe4e2da, rough: 0.7, glow: 0.04, age: 0.45 }).quad(D, C, B, A); if (near) m.look({ col: 0xcfcdc4, rough: 0.8, glow: 0.04, age: 0.3 }).quad(A, B, C, D) }
  }
  if (near) { paint(); for (const s of frames.slice(1, 4)) for (const o of [-1.75, 1.75]) m.bar(at(s, o, y - 0.3), at(s + (s < len / 2 ? 3 : -3), o, low), 0.05, 0.05, 5) }
}
