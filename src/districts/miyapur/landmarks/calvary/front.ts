// The front of Calvary Temple towards Water Works Road, after three aerial pictures (December 2026). Their cameras were
// solved together on some 35 points shared with OpenStreetMap; positions below come from the crossing rays and are good to about 0.5 m, see
// docs/research/landmarks/calvary.json. Frame of this file: x to the right as you look at the front (north), z out towards the road, ground 0.
import type { Mesher, V3 } from '../../../../core/mesh.ts'
import type { Point } from '../../geometry.ts'
import { letters } from '../../../../build/letters.ts'
import { bed, black, bright, brown, carpet, concrete, coping, dark, lawn, leaf, slab, slate, tiles, white, whiteRoof } from './site.ts'

const MID: Point = [56.45, -33.1], TURN = -88.6, co = Math.cos(TURN * Math.PI / 180), si = Math.sin(TURN * Math.PI / 180)
/** From this frame to the church's. */
export const front = ([x, z]: Point): Point => [MID[0] + x * co - z * si, MID[1] + x * si + z * co]
export const facing = (m: Mesher, draw: () => void) => { m.push().move(MID[0], 0, MID[1]).turn(TURN); draw(); m.pop() }

export type Q = (a: V3, b: V3, c: V3, d: V3) => void
/** Draws the right half; for the left half the same points are mirrored and turned the right way round. */
const half = (m: Mesher, d: number): Q => d > 0 ? (a, b, c, e) => { m.quad(a, b, c, e) }
  : (a, b, c, e) => { const f = ([x, y, z]: V3): V3 => [-x, y, z]; m.quad(f(b), f(a), f(e), f(c)) }

/** Balcony, terraces and stair heads are level. */
export const FLOOR = 4.3
const APEX = 27, REAR = 27.4, DOOR = 11.7, Z = -.25, BACK = -4.25
const leg = (y: number) => (APEX - y) * .518, gap = (y: number) => Math.max(0, DOOR - y) * .534
/** Outer edge of the dark wings. */
const flank = (y: number) => 11.55 + (y - 4.6) * .505
/** Face of the lattice walls: they fall back a little towards the ends. */
const face = (x: number) => -1.1 - (x - 19) * .125
const LOW = 4.4, TOP: Point = [flank(16.1), 16.1], END: Point = [39, 14], TOE: Point = [45.45, LOW]
export const roofline = (x: number) => x < TOP[0] ? 16.1 : 16.1 - (x - TOP[0]) * (16.1 - 14) / (END[0] - TOP[0])

function gable(m: Mesher, q: Q, far: boolean) {
  const [a, b, c] = [leg(FLOOR), gap(FLOOR), leg(DOOR)], y0 = 9.5
  m.look(white)
  q([b, FLOOR, Z], [a, FLOOR, Z], [c, DOOR, Z], [0, DOOR, Z])
  q([0, DOOR, Z], [c, DOOR, Z], [0, APEX, Z], [0, APEX, Z])
  // Cheeks of the opening, the dark behind it and the brown floor that runs in.
  q([b, FLOOR, BACK], [b, FLOOR, Z], [0, DOOR, Z], [0, DOOR, BACK])
  m.look(black)
  q([0, FLOOR, BACK], [b, FLOOR, BACK], [0, DOOR, BACK], [0, DOOR, BACK])
  m.look({ ...brown, col: 0x8f6a52 })
  q([0, FLOOR + .03, .35], [b + .1, FLOOR + .03, .35], [b, FLOOR + .5, BACK], [0, FLOOR + .5, BACK])
  m.look(slate)
  q([a, FLOOR, Z], [a, FLOOR, BACK], [0, REAR, BACK], [0, APEX, Z])
  q([leg(y0), y0, BACK], [0, y0, BACK], [0, REAR, BACK], [0, REAR, BACK])
  if (far) return
  // Thin pale edge along the face.
  m.look(bright)
  q([a, FLOOR, Z + .12], [a + .16, FLOOR, Z + .12], [.16, APEX, Z + .12], [0, APEX, Z + .12])
  q([a + .16, FLOOR, Z + .12], [a + .16, FLOOR, Z - .1], [.16, APEX, Z - .1], [.16, APEX, Z + .12])
}

function wing(m: Mesher, q: Q) {
  const zf = -.4, glass = -1.7, zr = -4.1
  const I: Point = [leg(18.4), 18.4], O: Point = [flank(20.15), 20.15], B: Point = [leg(4.55), 4.55]
  // The same triangle half a metre inside.
  const mx = (I[0] + O[0] + B[0]) / 3, my = (I[1] + O[1] + B[1]) / 3, inner = ([x, y]: Point): Point => { const k = .87; return [mx + (x - mx) * k, my + (y - my) * k] }
  const i = inner(I), o = inner(O), b = inner(B)
  m.look(bright)
  for (const [p, r, s, t] of [[B, O, o, b], [O, I, i, o], [I, B, b, i]]) q([p[0], p[1], zf], [r[0], r[1], zf], [s[0], s[1], zf], [t[0], t[1], zf])
  m.look(slate)
  for (const [p, r] of [[b, o], [o, i], [i, b]]) q([p[0], p[1], glass], [p[0], p[1], zf], [r[0], r[1], zf], [r[0], r[1], glass])
  m.look(black)
  q([b[0], b[1], glass], [o[0], o[1], glass], [i[0], i[1], glass], [i[0], i[1], glass])
  m.look(slab)
  q([I[0], I[1], zf], [O[0], O[1], zf], [O[0], O[1] + .3, zr], [I[0], I[1] + .3, zr])
  m.look(slate)
  q([B[0], B[1], zf], [B[0], B[1], zr], [O[0], O[1] + .3, zr], [O[0], O[1], zf])
  q([B[0], B[1], zr], [I[0], I[1] + .3, zr], [O[0], O[1] + .3, zr], [O[0], O[1] + .3, zr])
}

/** Two thin lines leave a plain band from the upper inner corner down to the outer foot. Holes shrink towards it. */
const above = (x: number) => 16 - (x - 20.9) * .4, below = (x: number) => 13.4 - (x - 15.9) * .367
const SIDE = 1.42, ROW = 1.2
function lattice(m: Mesher, q: Q, far: boolean) {
  const poly: Point[] = [[flank(LOW), LOW], TOE, END, TOP]
  const P = ([x, y]: Point, d = 0): V3 => [x, y, face(x) - d]
  m.look(dark)
  // The dark behind the holes stays under the sloping roof edge and is closed towards the wall at its top.
  const down = ([x, y]: Point, k: number): Point => [x, y - k]
  if (!far) q(P(poly[0], .9), P(poly[1], .9), P(down(END, .5), .9), P(down(TOP, .5), .9)), q(P(down(TOP, .5), .9), P(down(END, .5), .9), P(down(END, .1), .01), P(down(TOP, .1), .01))
  else { m.look(white); q(P(poly[0]), P(poly[1]), P(poly[2]), P(poly[3])) }
  /** Keeps the part of a polygon inside the wall. */
  const clip = (p: Point[]) => {
    for (let i = 0; i < 4 && p.length; ++i) {
      const a = poly[i], b = poly[(i + 1) % 4], f = ([x, y]: Point) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]), out: Point[] = []
      p.forEach((v, k) => { const w = p[(k + 1) % p.length], s = f(v), t = f(w); if (s >= 0) out.push(v); if (s * t < 0) { const n = s / (s - t); out.push([v[0] + (w[0] - v[0]) * n, v[1] + (w[1] - v[1]) * n]) } })
      p = out
    }
    return p
  }
  for (let r = 0; r < 10; ++r) for (let c = 6; c < 34; ++c) for (const up of [true, false]) {
    const x = c * SIDE + (r % 2) * SIDE / 2, y = LOW + .1 + r * ROW
    const t: Point[] = up ? [[x, y], [x + SIDE, y], [x + SIDE / 2, y + ROW]] : [[x + SIDE, y], [x + SIDE * 1.5, y + ROW], [x + SIDE / 2, y + ROW]]
    const p = clip(t); if (p.length < 3) continue
    const mx = (t[0][0] + t[1][0] + t[2][0]) / 3, my = (t[0][1] + t[1][1] + t[2][1]) / 3
    const d = Math.max((my - above(mx)) * .93, (below(mx) - my) * .94), whole = p.length === 3 && p.every((v, k) => Math.hypot(v[0] - t[k][0], v[1] - t[k][1]) < 1e-6)
    const s = whole && d > .35 ? .22 + .56 * Math.min(1, d / 4.6) : 0
    if (far) {
      if (s > .3) { m.look(dark); const w = t.map(([a, b]): Point => [mx + (a - mx) * s, my + (b - my) * s]); q(P(w[0], -.03), P(w[1], -.03), P(w[2], -.03), P(w[2], -.03)) }
      continue
    }
    m.look(white)
    if (!s) { for (let k = 1; k + 1 < p.length; ++k) q(P(p[0]), P(p[k]), P(p[k + 1]), P(p[k + 1])); continue }
    const w = t.map(([a, b]): Point => [mx + (a - mx) * s, my + (b - my) * s])
    for (let k = 0; k < 3; ++k) { const j = (k + 1) % 3; q(P(t[k]), P(t[j]), P(w[j]), P(w[k])); q(P(w[k]), P(w[j]), P(w[j], .14), P(w[k], .14)) }
  }
  if (far) return
  m.look({ ...coping, col: 0xa9b0b8 })
  for (const [f, a, b] of [[above, 20.9, 43.6], [below, 15.9, 40.3]] as const) q([a, f(a) - .05, face(a) + .02], [b, f(b) - .05, face(b) + .02], [b, f(b) + .05, face(b) + .02], [a, f(a) + .05, face(a) + .02])
}

/** What stands on the wall: a grey edge, and behind it sheeting that slopes back down to the hall's roof, first grey, then white. */
function crown(m: Mesher, q: Q, far: boolean, roof: (x: number, z: number) => number) {
  const cut = [0, TOP[0], 28, END[0]], f = (x: number) => face(Math.max(x, 17))
  for (let i = 0; i < 3; ++i) {
    const [a, b] = [cut[i], cut[i + 1]], [s, t] = [roofline(a), roofline(b)]
    m.look(slate)
    q([a, s, f(a) - .3], [b, t, f(b) - .3], [b, roof(b, -8.6) + .05, -8.6], [a, roof(a, -8.6) + .05, -8.6])
    if (i) { q([a, s - .4, f(a) + .2], [b, t - .4, f(b) + .2], [b, t, f(b) + .2], [a, s, f(a) + .2]); m.look(coping); q([a, s, f(a) + .2], [b, t, f(b) + .2], [b, t, f(b) - .3], [a, s, f(a) - .3]) }
    m.look(whiteRoof)
    q([a, roof(a, -8.6) + .04, -8.6], [b, roof(b, -8.6) + .04, -8.6], [b, roof(b, -15) + .04, -15], [a, roof(a, -15) + .04, -15])
  }
  // The slate sheet that leans out at the end, and what it stands on: the ground floor below is open and dark.
  const [x0, y0, x1, y1] = [END[0] + .3, 14.25, TOE[0] + .35, 4.15], zf = face(42) + .45, zr = zf - 8.6
  m.look(slate)
  q([x1, y1, zf], [x1, y1, zr], [x0, y0, zr], [x0, y0, zf])
  q([x1 - .4, y1, zf], [x1, y1, zf], [x0, y0, zf], [x0 - .4, y0, zf])
  q([x1, y1, zr], [x1 - .4, y1, zr], [x0 - .4, y0, zr], [x0, y0, zr])
  q([x1 - .4, y1, zr], [x1 - .4, y1, zf], [x0 - .4, y0, zf], [x0 - .4, y0, zr])
  q([x0 - .4, y0, zf], [x0, y0, zf], [x0, y0, zr], [x0 - .4, y0, zr])
  q([36.3, y1, zr], [x1, y1, zr], [x1, y1, zf], [36.3, y1, zf])
  q([36.3, y1 + .02, zf], [x1 - .4, y1 + .02, zf], [x1 - .4, y1 + .02, zf - .9], [36.3, y1 + .02, zf - .9])
  // Back of the leaning end, closed from the eave to the sheet.
  q([x1, y1, zr], [36.3, y1, zr], [36.3, roof(36.3, -8.6), zr], [x0, y0, zr])
  q([36.3, y1, zr], [x1, y1, zr], [x0, y0, zr], [36.3, roof(36.3, -8.6), zr])
}
/** Posts under the leaning ends. The way below them into the lane on the north and the court on the south is open. */
export const posts: Point[] = [[44.9, -3.9], [44.9, -11.2]]

const DIAMOND = { long: [[38.2, 2.5], [36, 2.55], [33.6, 2.7], [32.1, 1.95], [29.8, 2.4], [27.7, 2.45], [26.4, 1.95], [24.1, 2.1], [21.8, 2.65]] as Point[], short: [[11.2, 2.5], [12.9, 2.6], [14.6, 2.35]] as Point[] }
/** Long planter on a white tiled wall with dark diamonds, a shorter piece beside the balcony. */
function terrace(m: Mesher, q: Q, d: number, far: boolean) {
  for (const [a, b, top, marks] of [[19.9, 38.7, 4.05, DIAMOND.long], [9.4, 15.1, 4.3, DIAMOND.short]] as const) {
    const back = (x: number) => a > 15 ? face(x) + .02 : -.35
    m.look(tiles)
    q([a, -.5, 0], [b, -.5, 0], [b, top - .5, 0], [a, top - .5, 0])
    if (a > 15) q([b, -.5, 0], [b, -.5, back(b) - .2], [b, top - .5, back(b) - .2], [b, top - .5, 0])
    m.look(coping)
    q([a, top - .5, .16], [b + .1, top - .5, .16], [b + .1, top, .16], [a, top, .16])
    q([a, top, .16], [b + .1, top, .16], [b + .1, top, -.85], [a, top, -.85])
    q([b + .1, top - .5, .16], [b + .1, top - .5, back(b) - .2], [b + .1, top, back(b) - .2], [b + .1, top, .16])
    m.look(concrete)
    if (a > 15) q([a, top - .2, -.85], [b, top - .2, -.85], [b, top - .2, back(b)], [a, top - .2, back(a)])
    else q([a, top - .01, -.8], [b, top - .01, -.8], [b, top - .01, -4], [a, top - .01, -4])
    if (far) continue
    m.look(coping)
    q([b, top - .2, -.85], [a, top - .2, -.85], [a, top, -.85], [b, top, -.85])
    q([a, top - .5, 0], [b + .1, top - .5, 0], [b + .1, top - .5, .16], [a, top - .5, .16])
    m.look(dark)
    for (const [x, y] of marks) q([x, y - .75, .02], [x + .57, y, .02], [x, y + .75, .02], [x - .57, y, .02])
  }
  if (far) return
  // End of the long planter: two diamonds and a narrow opening.
  m.look(dark)
  for (const z of [-.7, -3]) q([38.72, 1.75, z], [38.72, 2.5, z - .5], [38.72, 3.25, z], [38.72, 2.5, z + .5])
  q([38.72, .2, -1.5], [38.72, .2, -2.2], [38.72, 2.1, -2.2], [38.72, 2.1, -1.5])
  // Low bed at the foot of the wall.
  m.look(bed)
  q([19.6, .3, 2.1], [39.2, .3, 2.1], [39.2, .8, 0], [19.6, .8, 0])
  m.look(coping)
  m.box(d * 29.4, -.4, 2.15, 19.8, .75, .22).box(d * 39.2, -.4, 1.05, .22, .8, 2.2)
  // Small plants in the planter, counted: seven on the right, eight on the left.
  const n = d > 0 ? 7 : 8
  for (let i = 0; i < n; ++i) tuft(m, d * (22 + i * 15.4 / (n - 1)), 3.85, -1 - i * .13, .9 + (i * 37 % 10) * .05)
}
/** A young palm or dry shrub: a few narrow leaves from one point. */
function tuft(m: Mesher, x: number, y: number, z: number, h: number) {
  m.look({ ...leaf, col: 0x6b6a44 })
  for (let i = 0; i < 7; ++i) {
    const a = i * 2.4 + x, c = Math.cos(a), s = Math.sin(a), w = .07, r = .28 * h, R = .62 * h
    for (const f of [1, -1]) {
      const l: V3 = [x + c * r - s * w * f, y + h * .8, z + s * r + c * w * f], k: V3 = [x + c * r + s * w * f, y + h * .8, z + s * r - c * w * f], t: V3 = [x + c * R, y + h * .72, z + s * R]
      m.quad([x, y, z], l, k, [x, y, z]).quad(l, t, t, k)
    }
  }
}

/** Centre line of a stair from the terrace to the forecourt and its half width. It bends inwards by some 54 degrees. */
const P0: Point = [17.5, -.1], P1: Point = [17.5, 6.1], P2: Point = [14.3, 8.6]
export const stair = (t: number) => {
  const u = 1 - t, x = u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], z = u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]
  let dx = 2 * u * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]), dz = 2 * u * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]); const l = Math.hypot(dx, dz); dx /= l; dz /= l
  const w = 2.35 - .5 * t
  return { x, z, w, y: FLOOR * (1 - t), at: (s: number): Point => [x + dz * s, z - dx * s] }
}
function steps(m: Mesher, q: Q, d: number, far: boolean) {
  const n = far ? 6 : 27, L = Array.from({ length: n + 1 }, (_, i) => stair(i / n)), V = ([x, z]: Point, y: number): V3 => [x, y, z]
  // The stair head: a level piece between the planter and the lattice wall.
  m.look(concrete)
  q([15.1, FLOOR, 0], [19.9, FLOOR, 0], [19.9, FLOOR, -1.3], [15.1, FLOOR, -1])
  for (let i = 0; i < n; ++i) {
    const a = L[i], b = L[i + 1], y = far ? a.y : a.y - FLOOR / n * .999, y1 = far ? b.y : y, s = a.w - .3, t = b.w - .3
    m.look(coping)
    q(V(b.at(-t), y1), V(b.at(t), y1), V(a.at(s), y), V(a.at(-s), y))
    if (!far) q(V(a.at(-s), y), V(a.at(s), y), V(a.at(s), a.y + .001), V(a.at(-s), a.y + .001))
    // Red carpet: over the whole width on the right, a strip in the middle on the left.
    m.look(carpet)
    const [c, e] = d > 0 ? [s - .04, t - .04] : [.8, .8]
    q(V(b.at(-e), y1 + .012), V(b.at(e), y1 + .012), V(a.at(c), y + .012), V(a.at(-c), y + .012))
    if (!far) { const o = stair(Math.min(1, i / n + .0012)), A1 = o.at(-c), B1 = o.at(c); q(V(A1, y), V(B1, y), V(B1, a.y + .012), V(A1, a.y + .012)) }
    // Solid sides with a grey top.
    for (const f of [1, -1]) {
      const o0 = a.at(f * a.w), o1 = b.at(f * b.w), i0 = a.at(f * s), i1 = b.at(f * t), h = .42, base = -.5, Y0 = a.y + h, Y1 = b.y + h
      if (f > 0) { m.look(white); q(V(o1, base), V(o0, base), V(o0, Y0 - .3), V(o1, Y1 - .3)); m.look(coping); q(V(o1, Y1 - .3), V(o0, Y0 - .3), V(o0, Y0), V(o1, Y1)); q(V(i0, a.y - .4), V(i1, b.y - .4), V(i1, Y1), V(i0, Y0)); q(V(i1, Y1), V(o1, Y1), V(o0, Y0), V(i0, Y0)) }
      else { m.look(white); q(V(o0, base), V(o1, base), V(o1, Y1 - .3), V(o0, Y0 - .3)); m.look(coping); q(V(o0, Y0 - .3), V(o1, Y1 - .3), V(o1, Y1), V(o0, Y0)); q(V(i1, b.y - .4), V(i0, a.y - .4), V(i0, Y0), V(i1, Y1)); q(V(o1, Y1), V(i1, Y1), V(i0, Y0), V(o0, Y0)) }
    }
  }
  const e = L[n]
  for (const f of [1, -1]) { const p = e.at(f * e.w), r = e.at(f * (e.w - .3)), [a, b] = f > 0 ? [r, p] : [p, r]; m.look(coping); q(V(a, -.5), V(b, -.5), V(b, .42), V(a, .42)) }
}

export const BALCONY = { a: 9.4, b: 6.35 }
export const pillars: Point[] = [[-3.9, 4.8], [3.9, 4.8]]
function balcony(m: Mesher, far: boolean) {
  const n = far ? 12 : 40, ring = (k: number) => Array.from({ length: n + 1 }, (_, i): Point => { const t = i * Math.PI / n; return [-Math.cos(t) * (BALCONY.a - k), Math.sin(t) * (BALCONY.b - k)] })
  const o = ring(0), r = ring(.55), e = ring(.12)
  m.look(concrete).cap([...r, [BALCONY.a, -.4], [-BALCONY.a, -.4]], FLOOR - .1)
  m.look({ ...concrete, col: 0x8a8784 }).cap([...o, [BALCONY.a, -.4], [-BALCONY.a, -.4]], 3.7, false)
  for (let i = 0; i < n; ++i) {
    const V = ([x, z]: Point, y: number): V3 => [x, y, z]
    m.look(coping).quad(V(e[i], 3.7), V(e[i + 1], 3.7), V(e[i + 1], 4.3), V(e[i], 4.3))
    m.look(bright).quad(V(o[i], 4.05), V(o[i + 1], 4.05), V(o[i + 1], 4.45), V(o[i], 4.45))
    m.quad(V(o[i], 4.45), V(o[i + 1], 4.45), V(r[i + 1], 4.45), V(r[i], 4.45))
    if (!far) m.quad(V(r[i + 1], 4.15), V(r[i], 4.15), V(r[i], 4.45), V(r[i + 1], 4.45))
  }
  // Dark glass below it; no picture shows doors, so none are drawn.
  m.look(black).quad([-BALCONY.a, -.3, -.3], [BALCONY.a, -.3, -.3], [BALCONY.a, 3.7, -.3], [-BALCONY.a, 3.7, -.3])
  m.look(white)
  for (const [x, z] of pillars) m.bar([x, -.4, z], [x, 3.75, z], .4, .4, far ? 6 : 18)
}

export const STEP = .14
/** Small lawns between the balcony and the stairs, with a rough low kerb. */
const green: Point[] = [[9.6, .1], [14.6, .1], [14.9, 3.6], [13.6, 6.4], [12.3, 7.4], [4.6, 6.3], [7.2, 5]]
export function facade(m: Mesher, far: boolean, roof: (x: number, z: number) => number) {
  for (const d of [-1, 1]) {
    const q = half(m, d)
    gable(m, q, far); wing(m, q); crown(m, q, far, roof); terrace(m, q, d, far); steps(m, q, d, far)
    if (far) continue
    m.look(white)
    for (const [x, z] of posts) m.box(d * x, -.4, z, .28, 4.6, .28)
    m.look(lawn).cap(green.map(([x, z]) => [d * x, z]), .16)
    m.look(coping)
    for (const [a, b] of [[4, 5], [5, 6]]) { const p = green[a], r = green[b], L = Math.hypot(r[0] - p[0], r[1] - p[1]); m.push().move(d * (p[0] + r[0]) / 2, 0, (p[1] + r[1]) / 2).turn(Math.atan2(r[1] - p[1], d * (r[0] - p[0])) * 180 / Math.PI).box(0, -.3, 0, L, .62, .28).pop() }
  }
  // Five broad steps between the two pillars up to the entrance: seen from above, so their rise is a guess.
  m.look({ ...concrete, col: 0xa9a49d })
  for (let i = 0; i < (far ? 1 : 5); ++i) m.box(0, -.4, 5.7 - i * .2, 8.8, .54 + i * STEP, 2 - i * .4, 'nb')
  m.prism([[-9.6, -.3], [-7.2, 4.7], [7.2, 4.7], [9.6, -.3]], -.4, STEP * 5)
  balcony(m, far)
  // A plain cross on the ridge, behind the white face.
  m.look(bright).box(0, 27, -1.55, .34, 4.2, .34).box(0, 30.2, -1.55, 2.8, .34, .32, '')
}
/** Both lattice walls, one piece each. */
export const screens = (m: Mesher, far: boolean, d: number) => lattice(m, half(m, d), far)
export function name(m: Mesher) {
  m.look({ col: 0x3d4043, rough: .5, age: .1 })
  letters(m, 'CALVARY TEMPLE', 0, 18.75, Z + .08, .7, .1)
}
