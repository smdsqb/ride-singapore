// The long white hall across Water Works Road, "Calvary Temple" food court, help desk and Sunday clinic on OpenStreetMap, with the Shalom bakery and restaurant
// at its north tip. Outline: OpenStreetMap way 872925498 (its wall) and the buildings mapped inside; the height of its west edge was solved from the pictures.
import type { Mesher } from '../../../../core/mesh.ts'
import type { Point } from '../../geometry.ts'
import { edge } from '../../geometry.ts'
import { letters } from '../../../../build/letters.ts'
import { black, blueRoof, bright, dark, umber, white, whiteRoof, coping, pale, type Ground } from './site.ts'

export const WEDGE: Point[] = [[103.4, -57.6], [129.3, -51], [170.4, 121.2], [160.5, 123.6], [156, 107.4], [99.8, 130.9], [96.4, 121.4], [101.8, 87.1], [103.2, 48.7], [103.4, -3.4]]
/** Clinic at the south end, as mapped: a separate roof, its walls not seen from the road. */
export const CLINIC: Point[] = [[101.7, 134.9], [153.6, 110.5], [161.9, 128], [110, 152.5]]
const top = (z: number) => 8.4 + (z + 58) * .011
export const ARCADE = Array.from({ length: 10 }, (_, i) => -20.2 + i * 12.2)
export function wedge(m: Mesher, g: Ground, far: boolean) {
  const p = WEDGE, n = p.length, y = (q: Point) => top(q[1]) + g(103, -50)
  // The west front and the narrow end stand 5 m back under the roof; the other walls stand under its edge. Corners where the two lines meet.
  const side = p.map((a, i) => { const b = p[(i + 1) % n], out: Point = [b[1] - a[1], a[0] - b[0]], L = Math.hypot(...out), west = out[0] < 0 && Math.abs(out[0]) > Math.abs(out[1]) || i > 5; return { nx: -out[0] / L, nz: -out[1] / L, k: west || i === 0 ? 5 : 0 } })
  const inside = p.map((q, i): Point => { const e = side[(i + n - 1) % n], f = side[i], D = e.nx * f.nz - e.nz * f.nx; return Math.abs(D) < .05 ? [q[0] + f.nx * f.k, q[1] + f.nz * f.k] : [q[0] + (e.k * f.nz - f.k * e.nz) / D, q[1] + (f.k * e.nx - e.k * f.nx) / D] })
  for (let i = 0; i < n; ++i) {
    const a = p[i], b = p[(i + 1) % n], sa = inside[i], sb = inside[(i + 1) % n]
    const V = (q: Point, h: number) => [q[0], h, q[1]] as const
    // Deep brown edge under the roof; below it the west side is an arcade in shadow, the other sides plain.
    m.look(umber).quad(V(b, y(b) - 1.6), V(a, y(a) - 1.6), V(a, y(a)), V(b, y(b)))
    if (side[i].k) { m.look(dark).quad(V(sb, g(...b) - 1), V(sa, g(...a) - 1), V(sa, y(a) - 1.6), V(sb, y(b) - 1.6)); m.quad(V(a, y(a) - 1.6), V(b, y(b) - 1.6), V(sb, y(b) - 1.6), V(sa, y(a) - 1.6)) }
    else m.look(white).quad(V(sb, g(...b) - 1), V(sa, g(...a) - 1), V(sa, y(a) - 1.6), V(sb, y(b) - 1.6))
  }
  // One white sheet roof with a slight rise to the middle line.
  const M = (z: number) => 116 + (z + 57) * .09, K = (z: number) => [M(z), top(z) + 1 + g(103, -50), z] as const
  for (let i = 0; i < n; ++i) { const a = p[i], b = p[(i + 1) % n]; m.look(whiteRoof).quad([b[0], y(b), b[1]], [a[0], y(a), a[1]], K(Math.max(-40, Math.min(100, a[1]))), K(Math.max(-40, Math.min(100, b[1])))) }
  shedClinic(m, g)
  // Blue triangle at the tip.
  const t = y(p[0]) + .06; m.look(blueRoof).quad([105, t, -56.2], [105, t + .12, -46.5], [113, t + .5, -50], [113, t + .3, -54.4])
  if (far) return
  for (const z of ARCADE) { const x = 103.9; m.look(bright).box(x, g(x, z) - .5, z, .7, y([x, z]) - g(x, z) - 1, 1.1, 'bt') }
  // Low white wall in front of the arcade and glass fronts behind it.
  m.look(black); for (let i = 0; i < 9; ++i) { const z = ARCADE[i] + 6.1; m.quad([108.2, g(105, z) + .1, z - 4.6], [108.2, g(105, z) + .1, z + 4.6], [108.2, g(105, z) + 2.9, z + 4.6], [108.2, g(105, z) + 2.9, z - 4.6]) }
  m.look(pale)
  edge(m, p[1], p[0], w => { m.look({ ...coping, col: 0xd9c9a0 }); letters(m, 'SHALOM BAKERY & RESTAURANT', 0, y(p[0]) - 1.2, .1, .8, .08); void w })
}
function shedClinic(m: Mesher, g: Ground) {
  const y = CLINIC.reduce((s, q) => s + g(...q), 0) / 4
  m.look(white).prism(CLINIC, y - 1.2, y + 9, false); m.look(whiteRoof).cap(CLINIC, y + 9)
}
