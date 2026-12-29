import type { Mesher } from '../core/mesh'
// Plain sans lettering as strokes, so signs have depth and need no font file. Shared by the landmarks.
//   letters()  capitals, centred, as wide as textWidth()
//   words()    upper and lower case, from the left edge or centred, flat or solid, as wide as wordsWidth()
// Strokes have an even width with mitred bends; stems and slanted legs are cut level at the base line and the cap line.
type S = readonly number[]
const G: Record<string, readonly S[]> = {
  A: [[0, 0, .42, 1, .58, 1, 1, 0], [.18, .36, .82, .36]], B: [[0, 0, 0, 1, .7, 1, .92, .88, .92, .64, .7, .53, 0, .53], [.7, .53, 1, .4, 1, .14, .76, 0, 0, 0]], C: [[1, .8, .8, 1, .25, 1, 0, .78, 0, .22, .25, 0, .8, 0, 1, .2]],
  D: [[0, 0, 0, 1, .65, 1, 1, .74, 1, .26, .65, 0, 0, 0]], E: [[1, 1, 0, 1, 0, 0, 1, 0], [0, .52, .82, .52]], F: [[1, 1, 0, 1, 0, 0], [0, .5, .8, .5]], G: [[1, .8, .8, 1, .25, 1, 0, .78, 0, .22, .25, 0, .8, 0, 1, .2, 1, .46, .56, .46]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, .52, 1, .52]], I: [[.5, 0, .5, 1]], J: [[.9, 1, .9, .22, .68, 0, .25, 0, 0, .22]], K: [[0, 0, 0, 1], [1, 1, .05, .42], [.36, .6, 1, 0]], L: [[0, 1, 0, 0, .95, 0]], M: [[0, 0, 0, 1, .5, .3, 1, 1, 1, 0]],
  N: [[0, 0, 0, 1, 1, 0, 1, 1]], O: [[.25, 0, 0, .22, 0, .78, .25, 1, .75, 1, 1, .78, 1, .22, .75, 0, .25, 0]], P: [[0, 0, 0, 1, .75, 1, 1, .84, 1, .6, .75, .45, 0, .45]], Q: [[.25, 0, 0, .22, 0, .78, .25, 1, .75, 1, 1, .78, 1, .22, .75, 0, .25, 0], [.6, .3, 1, -.05]],
  R: [[0, 0, 0, 1, .75, 1, 1, .84, 1, .62, .75, .48, 0, .48], [.55, .48, 1, 0]], S: [[1, .82, .8, 1, .22, 1, 0, .85, 0, .65, .2, .54, .8, .46, 1, .34, 1, .15, .78, 0, .2, 0, 0, .18]], T: [[0, 1, 1, 1], [.5, 1, .5, 0]], U: [[0, 1, 0, .22, .25, 0, .75, 0, 1, .22, 1, 1]],
  V: [[0, 1, .5, 0, 1, 1]], W: [[0, 1, .24, 0, .5, .72, .76, 0, 1, 1]], X: [[0, 0, 1, 1], [0, 1, 1, 0]], Y: [[0, 1, .5, .48, 1, 1], [.5, .48, .5, 0]], Z: [[0, 1, 1, 1, 0, 0, 1, 0]], '-': [[.15, .5, .85, .5]], '.': [[.45, 0, .55, 0]], '&': [[1, 0, .2, .72, .3, .98, .6, .98, .68, .76, .05, .32, .1, .04, .5, 0, .95, .42]], '/': [[0, 0, 1, 1]],
  0: [[.25, 0, 0, .22, 0, .78, .25, 1, .75, 1, 1, .78, 1, .22, .75, 0, .25, 0]], 1: [[.2, .78, .55, 1, .55, 0]], 2: [[0, .8, .22, 1, .78, 1, 1, .82, 1, .6, 0, 0, 1, 0]], 3: [[0, .85, .2, 1, .8, 1, 1, .84, 1, .64, .75, .53, .4, .53], [.75, .53, 1, .4, 1, .16, .8, 0, .2, 0, 0, .16]], 4: [[.78, 0, .78, 1, 0, .3, 1, .3]],
  5: [[.95, 1, .1, 1, .05, .55, .7, .6, 1, .42, 1, .18, .75, 0, .2, 0, 0, .16]], 6: [[.9, 1, .4, 1, 0, .6, 0, .2, .25, 0, .75, 0, 1, .18, 1, .4, .75, .56, .25, .56, 0, .38]], 7: [[0, 1, 1, 1, .4, 0]], 8: [[.3, .53, .05, .68, .05, .86, .3, 1, .7, 1, .95, .86, .95, .68, .7, .53, .3, .53, 0, .38, 0, .15, .25, 0, .75, 0, 1, .15, 1, .38, .7, .53]], 9: [[.1, 0, .6, 0, 1, .4, 1, .8, .75, 1, .25, 1, 0, .82, 0, .6, .25, .44, .75, .44, 1, .62]],
}
const WIDE: Record<string, number> = { I: .18, M: 1.18, W: 1.3, '.': .2, '-': .5, 1: .55, J: .8, L: .85, E: .88, F: .85 }
type W = readonly [width: number, ...strokes: (readonly number[])[]]
/** Lower case, narrow figures and signs. By the builder of the IKEA landmark: own strokes, cap height 1, x-height 0.72, x in cap heights. */
const X = 0.72, o = (w: number): readonly number[] => [w * 0.32, 0, 0, 0.17, 0, 0.55, w * 0.32, X, w * 0.68, X, w, 0.55, w, 0.17, w * 0.68, 0, w * 0.32, 0], arch = [0, 0.55, 0.14, X, 0.34, X, 0.48, 0.55, 0.48, 0] as const
const F: Record<string, W> = {
  C: [0.62, [0.62, 0.8, 0.46, 1, 0.18, 1, 0, 0.8, 0, 0.2, 0.18, 0, 0.46, 0, 0.62, 0.2]],
  a: [0.46, [0.04, 0.62, 0.14, X, 0.32, X, 0.46, 0.58, 0.46, 0], [0.46, 0.42, 0.14, 0.42, 0, 0.3, 0, 0.12, 0.14, 0, 0.32, 0, 0.46, 0.14]], c: [0.44, [0.44, 0.58, 0.32, X, 0.14, X, 0, 0.55, 0, 0.17, 0.14, 0, 0.32, 0, 0.44, 0.14]], d: [0.48, o(0.48), [0.48, 1, 0.48, 0]], e: [0.48, [0.02, 0.37, 0.48, 0.37, 0.48, 0.55, 0.34, X, 0.14, X, 0, 0.55, 0, 0.17, 0.14, 0, 0.34, 0, 0.46, 0.12]],
  f: [0.34, [0.12, 0, 0.12, 0.84, 0.22, 1, 0.36, 1], [0, 0.68, 0.34, 0.68]], g: [0.48, o(0.48), [0.48, X, 0.48, -0.12, 0.36, -0.27, 0.08, -0.27]], h: [0.48, [0, 0, 0, 1], arch], i: [0, [0, 0, 0, X], [0, 0.92, 0, 1.04]], k: [0.46, [0, 0, 0, 1], [0.44, X, 0, 0.3], [0.16, 0.44, 0.46, 0]], l: [0, [0, 0, 0, 1]], m: [0.8, [0, 0, 0, X], [0, 0.55, 0.12, X, 0.28, X, 0.4, 0.55, 0.4, 0], [0.4, 0.55, 0.52, X, 0.68, X, 0.8, 0.55, 0.8, 0]],
  n: [0.48, [0, 0, 0, X], arch], o: [0.5, o(0.5)], p: [0.48, o(0.48), [0, X, 0, -0.27]], r: [0.32, [0, 0, 0, X], [0, 0.52, 0.13, X, 0.33, X]], s: [0.42, [0.4, 0.62, 0.3, X, 0.1, X, 0, 0.6, 0, 0.48, 0.12, 0.38, 0.3, 0.34, 0.42, 0.24, 0.42, 0.1, 0.3, 0, 0.1, 0, 0, 0.12]], t: [0.34, [0.13, 0.96, 0.13, 0.12, 0.22, 0, 0.36, 0], [0, 0.7, 0.34, 0.7]],
  u: [0.48, [0, X, 0, 0.17, 0.14, 0, 0.34, 0, 0.48, 0.17], [0.48, X, 0.48, 0]], v: [0.48, [0, X, 0.24, 0, 0.48, X]], w: [0.74, [0, X, 0.18, 0, 0.37, 0.62, 0.56, 0, 0.74, X]], x: [0.48, [0, 0, 0.48, X], [0, X, 0.48, 0]], y: [0.48, [0, X, 0.25, 0.05], [0.48, X, 0.16, -0.27, 0, -0.27]],
  '0': [0.52, [0.16, 0, 0, 0.2, 0, 0.8, 0.16, 1, 0.36, 1, 0.52, 0.8, 0.52, 0.2, 0.36, 0, 0.16, 0]], '1': [0.2, [0, 0.8, 0.2, 1, 0.2, 0]], '2': [0.5, [0.02, 0.82, 0.16, 1, 0.36, 1, 0.5, 0.82, 0.5, 0.64, 0, 0, 0.52, 0]], '3': [0.5, [0.02, 0.86, 0.16, 1, 0.36, 1, 0.48, 0.86, 0.48, 0.66, 0.34, 0.53, 0.18, 0.53], [0.34, 0.53, 0.5, 0.38, 0.5, 0.15, 0.36, 0, 0.14, 0, 0, 0.15]], '4': [0.54, [0.4, 0, 0.4, 1, 0, 0.3, 0.54, 0.3]],
  b: [0.48, o(0.48), [0, 1, 0, 0]], j: [0.1, [0.1, X, 0.1, -0.12, 0, -0.27, -0.06, -0.27], [0.1, 0.92, 0.1, 1.04]], q: [0.48, o(0.48), [0.48, X, 0.48, -0.27]], z: [0.44, [0, X, 0.44, X, 0, 0, 0.44, 0]], ':': [0, [0, 0, 0, 0.1], [0, 0.46, 0, 0.64]], '!': [0, [0, 1, 0, 0.32], [0, 0, 0, 0.1]],
  '-': [0.3, [0, 0.38, 0.3, 0.38]], '.': [0, [0, 0, 0, 0.1]], ',': [0, [0.03, 0.08, -0.05, -0.16]], "'": [0, [0, 0.82, 0, 1.04]], '(': [0.16, [0.18, 1.1, 0, 0.8, 0, 0.1, 0.18, -0.2]], ')': [0.16, [0, 1.1, 0.18, 0.8, 0.18, 0.1, 0, -0.2]], ' ': [0.26],
}
/** Width of a line of text at cap height h. */
export const textWidth = (s: string, h: number, gap = .24) => { let w = 0; for (const c of s.toUpperCase()) w += (c === ' ' ? .45 : .68 * (WIDE[c] ?? 1) + gap * .68) * h; return w - gap * .68 * h }
type P2 = readonly [number, number]
type Pen = Pick<Mesher, 'quad'>
const level = (v: number) => v === 0 || v === 1 || v === X || v === -0.27, lim = (v: number, m: number) => Math.max(-m, Math.min(m, v))
/** One stroke of half width t: fronts at z + d, sides if d > 0. `flat` marks points on the base, x or cap line, `ext` lengthens the other ends. */
function stroke(m: Pen, src: readonly P2[], flat: readonly boolean[], t: number, z: number, d: number, ext: number, back: boolean) {
  const P: P2[] = [], K: boolean[] = []; src.forEach((p, i) => { const q = P[P.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-5) { P.push(p); K.push(flat[i]) } }); let n = P.length; if (n < 2) return
  const loop = n > 3 && Math.hypot(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1]) < 1e-5, N = n - 1, f = z + d, solid = d > 0
  const D = Array.from({ length: N }, (_, i) => { const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { x: (b[0] - a[0]) / L, y: (b[1] - a[1]) / L, L } })
  // Corners of every piece: left and right at its start and its end.
  const S: { l0: P2; r0: P2; l1: P2; r1: P2 }[] = D.map(() => ({ l0: [0, 0], r0: [0, 0], l1: [0, 0], r1: [0, 0] })), side = (a: P2, b: P2) => { if (solid) m.quad([a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], f], [a[0], a[1], f]) }
  const face = (a: P2, b: P2, c: P2, e: P2) => { m.quad([a[0], a[1], f], [b[0], b[1], f], [c[0], c[1], f], [e[0], e[1], f]); if (solid && back) m.quad([e[0], e[1], z], [c[0], c[1], z], [b[0], b[1], z], [a[0], a[1], z]) }
  const end = (i: number, k: number, s: 1 | -1) => {
    const q = D[i], p = P[k], cut = (e: 1 | -1): P2 => { const x = p[0] - q.y * t * e, y = p[1] + q.x * t * e, a = K[k] && Math.abs(q.y) > 0.35 ? lim((p[1] + Math.sign(q.y) * s * t - y) / q.y, 3 * t) : ext * s; return [x + q.x * a, y + q.y * a] }
    const l = cut(1), r = cut(-1); if (s < 0) { S[i].l0 = l; S[i].r0 = r; side(l, r) } else { S[i].l1 = l; S[i].r1 = r; side(r, l) }
  }
  const bend = (i: number, j: number, k: number) => {
    const a = D[i], b = D[j], p = P[k], turn = a.x * b.y - a.y * b.x, c = Math.sqrt(Math.max(0, (1 + a.x * b.x + a.y * b.y) / 2)), g = turn > 0 ? -1 : 1 // outer side: right in a left turn
    let ux = -(a.y + b.y) * g, uy = (a.x + b.x) * g; const l = Math.hypot(ux, uy); if (l < 1e-6) { ux = a.x; uy = a.y } else { ux /= l; uy /= l } const sin = Math.sqrt(Math.max(0, 1 - c * c)), reach = t / Math.max(c, 1e-3), room = (v: number, free: boolean) => D[v].L * (free ? 0.95 : 0.5), inn = Math.min(reach, Math.min(room(i, !loop && i === 0), room(j, !loop && j === N - 1)) / Math.max(sin, 1e-3)), I: P2 = [p[0] - ux * inn, p[1] - uy * inn]
    let o1: P2, o2: P2; if (reach <= 2.2 * t) o1 = o2 = [p[0] + ux * reach, p[1] + uy * reach]
    else { // too sharp for a point: cut level on the base and cap lines, square to the bend elsewhere
      const lv = K[k] && Math.abs(a.y) > 0.3 && Math.abs(b.y) > 0.3 && Math.abs(uy) > 0.3, e = 1.5 * t, Y = p[1] + Math.sign(uy) * t, s1 = lim(lv ? (Y - p[1] - a.x * t * g) / a.y : (e - t * c) / sin, 4 * t), s2 = lim(lv ? (Y - p[1] - b.x * t * g) / -b.y : (e - t * c) / sin, 4 * t)
      o1 = [p[0] - a.y * t * g + a.x * s1, p[1] + a.x * t * g + a.y * s1]; o2 = [p[0] - b.y * t * g - b.x * s2, p[1] + b.x * t * g - b.y * s2]
      const M: P2 = [(o1[0] + o2[0]) / 2, (o1[1] + o2[1]) / 2]; if (g < 0) { face(I, o1, M, o2); side(o1, o2) } else { face(I, o2, M, o1); side(o2, o1) }
    }
    if (g < 0) { S[i].r1 = o1; S[i].l1 = I; S[j].r0 = o2; S[j].l0 = I } else { S[i].l1 = o1; S[i].r1 = I; S[j].l0 = o2; S[j].r0 = I }
  }
  if (loop) bend(N - 1, 0, 0); else { end(0, 0, -1); end(N - 1, N, 1) } for (let i = 0; i + 1 < N; i++) bend(i, i + 1, i + 1)
  for (const q of S) { face(q.r0, q.r1, q.l1, q.l0); side(q.r0, q.r1); side(q.l1, q.l0) }
}
const run = (m: Pen, g: readonly number[], x: number, wx: number, y: number, h: number, t: number, z: number, d: number, ext: number, back: boolean) => stroke(m, Array.from({ length: g.length / 2 }, (_, i) => [x + g[i * 2] * wx, y + t + g[i * 2 + 1] * (h - 2 * t)] as P2), Array.from({ length: g.length / 2 }, (_, i) => level(g[i * 2 + 1])), t, z, d, ext, back)
/** Raised capitals on the plane facing +z, centred on x, standing on y, front at z + depth. Set the look first. */
export function letters(m: Mesher, s: string, x: number, y: number, z: number, h: number, depth = .08, weight = .15, gap = .24) {
  let cx = x - textWidth(s, h, gap) / 2; const t = weight * h / 2
  for (const ch of s.toUpperCase()) { if (ch === ' ') { cx += .45 * h; continue } const g = G[ch], w = .68 * (WIDE[ch] ?? 1) * h; if (g) for (const st of g) run(m, st, cx, w, y, h, t, z, depth, t, false); cx += w + gap * .68 * h }
  return m
}
const GAP = 0.2, wide = (c: string) => F[c]?.[0] ?? (G[c] ? 0.68 * (WIDE[c] ?? 1) : 0.4)
/** Width of a line set by words() with the same weight and gap. */
export const wordsWidth = (s: string, h: number, weight = 0.17, gap = GAP) => ([...s].reduce((t, c) => t + wide(c) + gap + weight * 0.6, 0) - gap - weight * 0.6) * h
/** Upper and lower case as written, standing on y with descenders below it; left edge at x, or the middle with `mid`. w: weight, stroke by cap height.
 *  d = 0 gives fronts only, d > 0 solid letters, `back` closes them behind for signs that stand free. */
export function words(m: Mesher, s: string, x: number, y: number, z: number, h: number, o: { w?: number; d?: number; mid?: boolean; back?: boolean; gap?: number } = {}) {
  const w = o.w ?? 0.17, gap = o.gap ?? GAP, d = o.d ?? 0, t = w * h / 2; let cx = o.mid ? x - wordsWidth(s, h, w, gap) / 2 : x
  for (const c of s) { const f = F[c], g = f ? f.slice(1) as (readonly number[])[] : G[c] ?? []; for (const q of g) run(m, q, cx, f ? h : wide(c) * h, y, h, t, z, d, f ? 0 : t, !!o.back); cx += (wide(c) + gap + w * 0.6) * h }
  return m
}
