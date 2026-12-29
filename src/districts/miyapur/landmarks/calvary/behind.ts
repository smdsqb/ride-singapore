// Behind the church: the Bible college hall with solar rows, the blue and white shed north of it (both one outline on OpenStreetMap, way 844903212) and the
// school beside the round garden. Simple true shapes: outlines, heights and roofs from aerial pictures, no names or signs that cannot be read.
import type { Mesher, V3 } from '../../../../core/mesh.ts'
import { edge, type Point } from '../../geometry.ts'
import { black, blueRoof, bright, brown, concrete, dark, pale, umber, white, whiteRoof, type Ground } from './site.ts'

export const COLLEGE: Point[] = [[-71.9, 28.5], [-52.2, 159.6], [-96.9, 167.2], [-116.8, 33.5]]
export const STORE: Point[] = [[-76.6, -4.8], [-133, 2.2], [-133, 30], [-116.8, 33.5], [-71.9, 28.5]]
export const YARD: Point[] = [[-133, 2.2], [-159.3, 5.7], [-130.6, 77.8], [-138.1, 78.7], [-117.1, 121.7], [-129.7, 127.9], [-106, 173], [-96.9, 167.2], [-116.8, 33.5], [-133, 30]]
/** Taller shed at the west end with dark strips across its roof, and a flat-roofed block on the yard's west side: from the picture taken from the north-west alone. */
export const END: Point[] = [[-136, -1.2], [-157.8, 2.8], [-143.7, 37], [-132, 35.5]]
export const FLAT: Point[] = [[-130.5, 83.5], [-146.3, 86.5], [-126.5, 125], [-117.2, 117]]
export const TOP = 11.4
const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

export function college(m: Mesher, _g: Ground, far: boolean) {
  const top = TOP, [a, b, c, d] = COLLEGE, e = mix(a, d, .5), f = mix(b, c, .5), R = top + .9
  m.look(pale).prism(COLLEGE, -2.6, top, false)
  // Brown band under the roof, roof in two very flat slopes with a white line left free along the ridge.
  m.look(umber)
  for (const [p, q] of [[b, a], [c, b], [a, d]]) edge(m, p, q, w => { m.quad([-w / 2, top - 1.5, .3], [w / 2, top - 1.5, .3], [w / 2, top, .3], [-w / 2, top, .3]).quad([-w / 2, top, .3], [w / 2, top, .3], [w / 2, top, 0], [-w / 2, top, 0]) })
  const V = ([x, z]: Point, y: number): V3 => [x, y, z]
  m.look(whiteRoof).quad(V(b, top), V(a, top), V(e, R), V(f, R)).quad(V(d, top), V(c, top), V(f, R), V(e, R))
  m.look(pale).quad(V(a, top), V(d, top), V(e, R), V(e, R)).quad(V(c, top), V(b, top), V(f, R), V(f, R))
  // Solar rows run from eave to ridge over the southern two thirds.
  m.look({ col: 0x34384a, rough: .3, metal: .4, age: .1 })
  const n = far ? 10 : 30
  for (let i = 0; i < n; ++i) for (const [p, q, r, s] of [[a, b, e, f], [d, c, e, f]]) {
    const t = .34 + (i + .5) * .64 / n, w = far ? .0165 : .0062, up = .08
    const L = (k: number, h: number): V3 => { const u = mix(p, q, k), v = mix(r, s, k), z = mix(u, v, h); return [z[0], top + (R - top) * h + up, z[1]] }
    const A = L(t - w, .05), B = L(t + w, .05), C = L(t + w, .9), D = L(t - w, .9)
    if (p === a) m.quad(B, A, D, C); else m.quad(A, B, C, D)
  }
  if (far) return
  // East face: light panels between thin seams, a row of low white lean-tos with four ways in.
  edge(m, b, a, w => {
    m.look(concrete); for (let i = 0; i < 22; ++i) m.box(-w / 2 + (i + .5) * w / 22, -.5, .03, .14, top - .8, .06, 'nbt')
    for (const [x, l] of [[-49, 22], [-22, 24], [8, 24], [38, 26]]) { m.look(whiteRoof).quad([x - l / 2, 4.6, 3.4], [x + l / 2, 4.6, 3.4], [x + l / 2, 5.3, 0], [x - l / 2, 5.3, 0]); m.look(umber).quad([x - l / 2, 0, 3], [x + l / 2, 0, 3], [x + l / 2, 4.6, 3], [x - l / 2, 4.6, 3]) }
    for (const x of [-36, -7, 22]) { m.look(white).box(x, 4.7, 3, 4.2, .7, 6); m.look(dark).quad([x - 1.8, 0, .1], [x + 1.8, 0, .1], [x + 1.8, 4.6, .1], [x - 1.8, 4.6, .1]); m.look(white); for (const s of [-1, 1]) m.box(x + s * 1.8, -.4, 5.7, .35, 5.2, .35, 'bt') }
  })
}
export function store(m: Mesher, _g: Ground, far: boolean) {
  const [a, b, c, d, e] = STORE, h = 6.4, H = 7.2
  m.look(pale).prism(STORE, -2.4, h, false)
  // Northern half of the roof blue, southern half white.
  const p = mix(a, e, .46), q = mix(b, c, .58), V = ([x, z]: Point, y: number): V3 => [x, y, z]
  m.look(blueRoof).quad(V(p, H), V(a, h), V(b, h), V(q, H)); m.look(whiteRoof).quad(V(e, h), V(p, H), V(q, H), V(c, h)).quad(V(e, h), V(c, h), V(d, h), V(d, h))
  m.look(pale).quad(V(e, h), V(a, h), V(p, H), V(p, H))
  // Lower blue lean-to along the north side.
  m.look(blueRoof).quad(V(mix(a, b, .02), 3.4), V([-77, -8], 3), V([-124, -2.2], 3), V(mix(a, b, .85), 3.4))
  m.look(concrete).quad([-77, -2, -8], [-124, -2, -2.2], [-124, 3, -2.2], [-77, 3, -8])
  { const s = mix(a, b, .02), t = mix(a, b, .85); m.quad(V(s, -2), [-77, -2, -8], [-77, 3, -8], V(s, 3.4)).quad([-124, -2, -2.2], V(t, -2), V(t, 3.4), [-124, 3, -2.2]) }
  m.look(pale).prism(YARD, -2.6, 5.6, false); m.look(whiteRoof).cap(YARD, 5.6)
  // Blue roof along the yard's south-west edge.
  m.look(blueRoof).quad([-125.2, 5.68, 124.5], [-131.2, 5.62, 122.2], [-111.4, 5.62, 167.4], [-106.7, 5.68, 166.7])
  const [n0, w0, w1, n1] = END, hi = 9, lo = 7.7
  m.look(pale)
  for (const [p, q, s, t] of [[n0, w0, hi, lo], [w0, w1, lo, lo], [w1, n1, lo, hi], [n1, n0, hi, hi]] as const) m.quad(V(p, -2.6), V(q, -2.6), V(q, t), V(p, s))
  // The roof is laid in slices, white sheet and dark strip in turn: its four corners are not in one plane.
  const cuts = [0, ...[.1, .28, .46, .64, .8, .96].flatMap(t => [t, t + .025]), 1]
  for (let i = 0; i + 1 < cuts.length; ++i) { const [t, s] = [cuts[i], cuts[i + 1]]; m.look(i % 2 ? dark : whiteRoof).quad(V(mix(w0, w1, t), lo), V(mix(w0, w1, s), lo), V(mix(n0, n1, s), hi), V(mix(n0, n1, t), hi)) }
  m.look(concrete).prism(FLAT, -2.6, 7.8, false).cap(FLAT, 7.8)
  m.look({ ...blueRoof, col: 0x2c6f66 }).quad([-136.9, 2.2, 75.8], [-150.4, 2, 80.8], [-147.5, 2, 86.6], [-134.7, 2.2, 79.8])
  if (far) return
  m.look(black); edge(m, e, a, w => { m.quad([-w / 2 + 3, 0, .04], [w / 2 - 3, 0, .04], [w / 2 - 3, 2.6, .04], [-w / 2 + 3, 2.6, .04]) })
}

/** School: two storeys, brown bands, twelve pairs of windows to a storey counted on the garden side. The name over its door cannot be read. */
export const SCHOOL: Point[] = [[38.3, 105], [39.5, 120.3], [-11.6, 146.6], [-20.4, 131]]
export function school(m: Mesher, g: Ground, far: boolean) {
  const y = (g(...SCHOOL[0]) + g(...SCHOOL[3])) / 2, h = 8.2, [a, , , d] = SCHOOL
  m.look(white).prism(SCHOOL, y - 2, y + h, false)
  m.look(whiteRoof).cap(SCHOOL, y + h)
  edge(m, d, a, w => {
    const f = (x: number, b: number, l: number, t: number, z = .05) => m.quad([x - l / 2, y + b, z], [x + l / 2, y + b, z], [x + l / 2, y + b + t, z], [x - l / 2, y + b + t, z])
    m.look(umber); f(0, h - 1, w + .3, 1.05, .3); m.look(brown); f(0, 3.7, w, .35, .08)
    if (far) return
    m.look(black); for (const b of [1.1, 4.9]) for (let i = 0; i < 12; ++i) { const x = -w / 2 + (i + .7) * w / 12.4; if (b < 2 && i === 6) continue; for (const s of [-.55, .55]) f(x + s, b, .95, 1.35) }
    m.look(bright).box(w * .045, y + 3.4, 1.4, 6.5, .25, 2.8, ''); for (const s of [-1, 1]) m.box(w * .045 + s * 3, y - .5, 2.6, .3, 4, .3, 'bt')
  })
}
