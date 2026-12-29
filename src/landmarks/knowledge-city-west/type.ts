import type { Mesher } from '../../core/mesh'
/** Block letters with true rounds for the names on Knowledge City Road and on the tenants' boards (ARGUS, ORWELL, SATTVA, KNOWLEDGE CITY). Own drawing, no font. Cap height 1, x from the left edge, stroke 0.2. */
type P2 = readonly [number, number]
const T = 0.2, H = T / 2
/** Points on an ellipse from angle a to b (degrees, 0 = right, 90 = top). */
type Arc = (cx: number, cy: number, rx: number, ry: number, a: number, b: number) => P2[]
const arcs = (step: number): Arc => (cx, cy, rx, ry, a, b) => { const n = Math.max(2, Math.round(Math.abs(b - a) / step)); return Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry] }) }
/** Bent strokes along their middle line; straight ones as outlines, cut level at the base and cap lines. */
interface Glyph { w: number; bent?: P2[][]; flat?: P2[][] }
const box = (x0: number, y0: number, x1: number, y1: number): P2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], leg = (x0: number, y0: number, x1: number, y1: number, w = 0.225): P2[] => y1 > y0 ? [[x0, y0], [x0 + w, y0], [x1 + w, y1], [x1, y1]] : leg(x1, y1, x0, y0, w)
const glyphs = (arc: Arc): Record<string, Glyph> => ({
  A: { w: 0.86, flat: [leg(0, 0, 0.3175, 1), leg(0.635, 0, 0.3175, 1), box(0.17, 0.22, 0.69, 0.39)] }, V: { w: 0.86, flat: [leg(0.3175, 0, 0, 1), leg(0.3175, 0, 0.635, 1)] },
  W: { w: 1.22, flat: [leg(0.21, 0, 0, 1), leg(0.21, 0, 0.4975, 1), leg(0.785, 0, 0.4975, 1), leg(0.785, 0, 0.995, 1)] }, Y: { w: 0.84, flat: [leg(0.3075, 0.4, 0, 1), leg(0.3075, 0.4, 0.615, 1), box(0.32, 0, 0.52, 0.42)] },
  N: { w: 0.78, flat: [box(0, 0, T, 1), box(0.58, 0, 0.78, 1), leg(0.555, 0, 0, 1)] }, K: { w: 0.8, flat: [box(0, 0, T, 1), leg(0.16, 0.36, 0.545, 1, 0.25), leg(0.55, 0, 0.268, 0.54, 0.25)] },
  E: { w: 0.62, flat: [box(0, 0, T, 1), box(T, 0, 0.62, 0.18), box(T, 0.82, 0.62, 1), box(T, 0.415, 0.57, 0.59)] }, L: { w: 0.6, flat: [box(0, 0, T, 1), box(T, 0, 0.6, 0.18)] }, T: { w: 0.7, flat: [box(0.25, 0, 0.45, 0.82), box(0, 0.82, 0.7, 1)] }, I: { w: T, flat: [box(0, 0, T, 1)] },
  O: { w: 0.94, bent: [arc(0.47, 0.5, 0.37, 0.41, 90, 450)] }, C: { w: 0.86, bent: [arc(0.47, 0.5, 0.37, 0.41, 42, 318)] }, G: { w: 0.94, bent: [[...arc(0.47, 0.5, 0.37, 0.41, 42, 342), [0.84, 0.44], [0.84, 0.5]]], flat: [box(0.48, 0.34, 0.84, 0.5)] },
  D: { w: 0.8, bent: [[[0.1, 0.1], [0.36, 0.1], ...arc(0.36, 0.5, 0.34, 0.4, -75, 75), [0.36, 0.9], [0.1, 0.9]]], flat: [box(0, 0, T, 1)] }, U: { w: 0.76, bent: [[[0.1, 1], ...arc(0.38, 0.37, 0.28, 0.28, 180, 360), [0.66, 1]]] },
  R: { w: 0.76, bent: [[[0.1, 0.9], [0.4, 0.9], ...arc(0.4, 0.67, 0.23, 0.23, 75, -75), [0.4, 0.44], [0.1, 0.44]]], flat: [box(0, 0, T, 1), leg(0.51, 0, 0.3, 0.44, 0.24)] },
  S: { w: 0.72, bent: [[...arc(0.35, 0.69, 0.26, 0.22, 35, 235), ...arc(0.37, 0.31, 0.26, 0.22, 75, -145)]] },
  H: { w: 0.78, flat: [box(0, 0, T, 1), box(0.58, 0, 0.78, 1), box(T, 0.41, 0.58, 0.59)] }, M: { w: 0.98, flat: [box(0, 0, T, 1), box(0.78, 0, 0.98, 1), leg(0.3775, 0.1, 0.02, 1), leg(0.3775, 0.1, 0.735, 1)] },
  P: { w: 0.74, bent: [[[0.1, 0.9], [0.38, 0.9], ...arc(0.38, 0.645, 0.255, 0.255, 75, -75), [0.38, 0.39], [0.1, 0.39]]], flat: [box(0, 0, T, 1)] }, X: { w: 0.82, flat: [leg(0, 0, 0.58, 1, 0.24), leg(0.58, 0, 0, 1, 0.24)] },
  0: { w: 0.76, bent: [arc(0.38, 0.5, 0.28, 0.4, 90, 450)] }, 1: { w: 0.5, flat: [box(0.2, 0, 0.4, 1), leg(0, 0.72, 0.16, 1, 0.24)] }, 2: { w: 0.7, bent: [[...arc(0.35, 0.65, 0.25, 0.25, 165, -30), [0.12, 0.1]]], flat: [box(0, 0, 0.7, 0.18)] },
  8: { w: 0.74, bent: [arc(0.37, 0.71, 0.2, 0.19, 90, 450), arc(0.37, 0.29, 0.26, 0.21, 90, 450)] }, 9: { w: 0.74, bent: [arc(0.37, 0.65, 0.26, 0.25, 90, 450), [[0.63, 0.65], ...arc(0.21, 0.6, 0.42, 0.5, 0, -72)]] },
  Z: { w: 0.7, flat: [box(0, 0, 0.7, 0.18), box(0, 0.82, 0.7, 1), leg(0, 0.18, 0.45, 0.82, 0.25)] },
})
/** Fine for letters one walks up to, coarse for boards. */
const L = glyphs(arcs(15)), COARSE = glyphs(arcs(30))
const GAP = 0.13, SPACE = 0.42
export const width = (s: string, h: number, gap = GAP) => { let w = -gap; for (const c of s) w += c === ' ' ? SPACE - GAP : (L[c]?.w ?? 0.7) + gap; return w * h }
/** Draws text centred on x with its foot at y, front at z + d; look() is the caller's. Letters less than 2 cm deep are painted: fronts only; `back` closes free-standing ones behind. */
export function text(m: Mesher, s: string, x: number, y: number, z: number, h: number, d: number, back = false, gap = GAP) {
  let X = x - width(s, h, gap) / 2; const f = z + d, K = d < 0.02
  const side = (a: P2, b: P2) => K ? m : m.quad([a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], f], [a[0], a[1], f])
  const face = (a: P2, b: P2, c: P2, e: P2) => { m.quad([a[0], a[1], f], [b[0], b[1], f], [c[0], c[1], f], [e[0], e[1], f]); if (back) m.quad([b[0], b[1], z], [a[0], a[1], z], [e[0], e[1], z], [c[0], c[1], z]) }
  for (const c of s) { if (c === ' ') { X += SPACE * h; continue } const g = (K ? COARSE : L)[c]; if (!g) throw new Error('no letter ' + c); const at = (p: P2): P2 => [X + p[0] * h, y + p[1] * h]
    for (const q of g.flat ?? []) { const [a, b, e, k] = q.map(at); face(a, b, e, k); side(a, b); side(b, e); side(e, k); side(k, a) }
    for (const q of g.bent ?? []) { const n = q.length, ring = Math.hypot(q[0][0] - q[n - 1][0], q[0][1] - q[n - 1][1]) < 1e-6, E: [P2, P2][] = q.map((p, i) => { const a = i ? q[i - 1] : ring ? q[n - 2] : p, b = i < n - 1 ? q[i + 1] : ring ? q[1] : p, u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(u[0], u[1]) || 1, lv = Math.hypot(v[0], v[1]) || 1, tx = u[0] / lu + v[0] / lv, ty = u[1] / lu + v[1] / lv, l = Math.hypot(tx, ty), nx = -ty / l, ny = tx / l, k = H / Math.max(0.5, lu < 1 && lv < 1 && i && i < n - 1 || ring ? l / 2 : 1); return [at([p[0] + nx * k, p[1] + ny * k]), at([p[0] - nx * k, p[1] - ny * k])] })
      for (let i = 0; i + 1 < n; i++) { const [a, b] = E[i], [e, k] = E[i + 1]; face(b, k, e, a); side(b, k); side(e, a) } if (!ring) { side(E[0][0], E[0][1]); side(E[n - 1][1], E[n - 1][0]) } }
    X += (g.w + gap) * h }
}
