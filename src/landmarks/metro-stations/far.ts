import type { Mesher } from '../../core/mesh'
import type { Spec } from './spec'
import { run, type Flight } from './access'
import { arc, GAP } from './roof'
import { bx, ex, face, LOOK, p3, q4, wa, wq, type P2 } from './shape'
import { pierAt } from './under'
/** The station from far off: box, piers, roof halves, end walls; under 3,000 triangles with the arms. */
export const farBody = (S: Spec) => (m: Mesher) => {
  const H = S.f.L / 2, L = S.wall ?? LOOK.wall, V = [GAP, 4.5, 6.9, 9.2, 11.35], P = pierAt(S)
  P.forEach((s, i) => { const g = S.f.low(s, 0) - 0.5; m.look(S.pier?.(i) ?? LOOK.grey); bx(m, 1, s - 1.45, s + 1.45, -1, 1, g, -11, 'tb'); m.look(S.head?.(i) ?? LOOK.grey); bx(m, 1, s - 1.45, s + 1.45, -2.05, 2.05, -11, -9.9, 't') })
  m.look(LOOK.under); const E = S.ribTo ?? H; for (const k of [1, -1]) { ex(m, k, [[0, -10.3], [2.4, -10.02], [4.25, -9.0], [6.6, -8.1], [9.98, -7.9], [9.98, -7.0]], -H, E); for (const d of [-1, 1] as const) face(m, k, [[0, -10.3], [2.4, -10.02], [4.25, -9.0], [6.6, -8.1], [9.98, -7.9], [9.98, -7.0], [0, -7]], d < 0 ? -H : E, d) }
  for (const k of [1, -1]) { for (const p of S.sides[k > 0 ? 1 : 0]) { m.look(p.kind === 'wall' ? L : p.kind === 'blue' ? { col: 0x2d5f94, rough: 0.5 } : { col: 0x4a4b4c, rough: 0.9, glow: 0.16 }); wq(m, k, p.s0, p.s1, p.kind === 'wall' ? -6.52 : -6.45, p.kind === 'wall' ? 0.1 : -1.5, p.kind === 'wall' ? 10 : 9.8); if (p.kind !== 'wall') { m.look(L); wq(m, k, p.s0, p.s1, -1.5, 0.1, 10); wq(m, k, p.s0, p.s1, -6.52, -6.3, 10) } }
    m.look(LOOK.trim); ex(m, k, [[9.98, -7.02], [10.2, -7.02], [10.2, -6.52], [9.98, -6.52]], -H, H); ex(m, k, [[10, -0.34], [10.32, -0.34], [10.34, 0.12], [10, 0.12]], -H, H); m.look(LOOK.floor); ex(m, k, [[10, 0], [3.55, 0]], -H, H); m.look(LOOK.concrete); wq(m, -k, -H, H, -1.9, 0, -3.55, 0)
    m.look(L); for (const d of [-1, 1] as const) { wa(m, k, d * H, d, 4.62, 10, -7.5, 0); wa(m, k, d * H, d, 0, 4.62, -7.5, -3.62) }
    const s0 = -H - 0.6, s1 = H + 0.6, at = [s0, s0 + (s1 - s0) / 3, s1 - (s1 - s0) / 3, s1]; for (const up of [1, -1]) { m.look(up > 0 ? S.sheet ?? LOOK.sheet : { ...LOOK.lining, glow: 0.22 }); const b = up > 0 ? 0 : 0.35; for (let j = 0; j + 1 < V.length; j++) for (let i = 0; i < 3; i++) { const a = V[j], c = V[j + 1], A = p3(at[i], a, arc(a, b)), B = p3(at[i + 1], a, arc(a, b)), C = p3(at[i + 1], c, arc(c, b)), D = p3(at[i], c, arc(c, b)); if (up > 0) q4(m, k, B, A, D, C); else q4(m, k, A, B, C, D) } }
    m.look(LOOK.trim); const e = arc(11.35); wq(m, k, s0, s1, e - 0.42, e + 0.04, 11.5); for (const d of [-1, 1] as const) for (let j = 0; j + 1 < V.length; j++) { const q: P2[] = [[V[j], arc(V[j], 0.35)], [V[j + 1], arc(V[j + 1], 0.35)], [V[j + 1], arc(V[j + 1])], [V[j], arc(V[j])]]; face(m, k, q, d < 0 ? s0 : s1, d) }
    m.look(LOOK.steel); const n = Math.round(S.bays / 2); for (let i = 0; i <= n; i++) { const s = -H + 0.35 + (2 * H - 0.7) * i / n; bx(m, k, s - 0.19, s + 0.19, 9.4, 9.72, 0, arc(9.56) - 0.3, 'tb') } }
  m.look(LOOK.steel); const n = Math.round(S.bays / 2); for (let i = 0; i <= n; i++) { const s = -H + 0.35 + (2 * H - 0.7) * i / n; m.quad(p3(s - 0.12, -GAP, arc(GAP) - 0.45), p3(s + 0.12, -GAP, arc(GAP) - 0.45), p3(s + 0.12, GAP, arc(GAP) - 0.45), p3(s - 0.12, GAP, arc(GAP) - 0.45)) }
}
/** Arms from far off: a sloping slab with cheeks and its roof. */
export const farArm = (S: Spec, F: Flight) => (m: Mesher) => { const pts = run(S, F), { k, v0, v1 } = F, asc = (a: P2, b: P2): [P2, P2] => b[0] > a[0] ? [a, b] : [b, a]
  const band = (h0: number, h1: number) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = asc(pts[i], pts[i + 1]); q4(m, k, p3(a[0], v1, a[1] + h0), p3(b[0], v1, b[1] + h0), p3(b[0], v1, b[1] + h1), p3(a[0], v1, a[1] + h1)); q4(m, k, p3(b[0], v0, b[1] + h0), p3(a[0], v0, a[1] + h0), p3(a[0], v0, a[1] + h1), p3(b[0], v0, b[1] + h1)); q4(m, k, p3(a[0], v0, a[1] + h0), p3(b[0], v0, b[1] + h0), p3(b[0], v1, b[1] + h0), p3(a[0], v1, a[1] + h0)); q4(m, k, p3(a[0], v1, a[1] + h1), p3(b[0], v1, b[1] + h1), p3(b[0], v0, b[1] + h1), p3(a[0], v0, a[1] + h1)) } }
  m.look(S.wall ?? LOOK.wall); band(-0.42, 0.24); if (F.roof !== 'none') { m.look(F.sheet ?? { tex: LOOK.sheet.tex, col: 0xc5c9c8, rough: 0.7, metal: 0.1, age: 0.5 }); band(2.6, 2.8) } }
