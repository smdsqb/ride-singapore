// The courtyard side follows the school's own photograph: a camera was fitted to it through the corners of the mapped outline,
// and every column, door and window below was read off that picture (docs/research/landmarks/mdav.json). Nobody has a picture of the
// outer sides: they have plain windows and nothing else.
import { BUCKET, PATTERN, type Look, type Mesher } from '../../../../core/mesh.ts'
import { TEX } from '../../../../core/texindex.ts'
import { letters, textWidth } from '../../../../build/letters.ts'
import { BASE, EAST_END, LEVEL, NORTH_ROOMS, OUTLINE, PARAPET, ROOF, ROOFLINE, ROOMS, WEST_END, align, band, edge, glass, granite, inner, iron,
  ivory, panel, pink, rail, ring, shade, trim, tube, white, wine } from './campus.ts'

const dark: Look = { ...shade, col: 0x2b2829 }
// The terrace is weathered grey in the pictures from above.
const cement: Look = { tex: TEX.concrete, col: 0xa29b93, age: .6 }
const panes = { green: 0x3f7a5e, yellow: 0xc7a04c, red: 0xa82440, blue: 0x2d4c9c }
/** One stretch of gallery. `u` runs along it, left to right as seen from the yard; `cols` are its columns, both ends included. */
type Door = { u: number, first: 'green' | 'yellow', on?: number[] }
type Window = { a: number, b: number, on?: number[] }
interface Run { x: number, z: number, turn: number, depth: number, cols: number[], doors: Door[], windows: Window[], hall?: [number, number, 'east' | 'west'], gap?: [number, number] }
const G = [0], UP = [1, 2]
// West, middle and east part of the main block, seen from the yard; u = -x.
const west: Run = { x: 0, z: 14.5, turn: 180, depth: 2.6, cols: [14.77, 22.11, 29.55, 34.79], hall: [22.4, 29.3, 'west'],
  doors: [{ u: 15.67, first: 'green' }, { u: 30.86, first: 'yellow' }], windows: [{ a: 19.18, b: 20.97 }, { a: 32.1, b: 33.5, on: G }] }
const middle: Run = { x: 0, z: 14.77, turn: 180, depth: 2.6, cols: [-6.32, -3.01, .72, 3.29, 6.73],
  doors: [{ u: -5.6, first: 'yellow', on: UP }, { u: 1.7, first: 'green', on: UP }, { u: -1.3, first: 'green', on: G }],
  windows: [{ a: -1.94, b: -.8, on: UP }, { a: 4.24, b: 5.95, on: UP }, { a: -6.05, b: -4.95, on: G }, { a: 1.03, b: 2.13, on: G }] }
const east: Run = { x: 0, z: 15.25, turn: 180, depth: 2.6, cols: [-34.54, -29.67, -22.01, -14.73], hall: [-29.3, -22.3, 'east'],
  doors: [{ u: -21.05, first: 'yellow' }], windows: [{ a: -32.6, b: -30.7 }, { a: -17.8, b: -16.1 }] }
// East wing, seen from the yard; u = z. The open passage lies where the map leaves a gap.
const eastWing: Run = { x: 34.54, z: 0, turn: 90, depth: 2.64, cols: [-20.66, -14.63, -8.72, -2.73, 1.12, 5.16, 8.7, 15.26], gap: [4.73, 8.91],
  doors: [{ u: -13.94, first: 'green' }, { u: -7.7, first: 'green' }, { u: -1.74, first: 'green' }, { u: 15.8, first: 'green' }],
  windows: [{ a: -16.24, b: -15.3 }, { a: -10.32, b: -9.35 }, { a: -4.2, b: -3.35 }, { a: 3.6, b: 4.55 }, { a: 13.1, b: 14.9 }] }
// West wing, u = -z. The columns are counted; its wall is hidden in the photograph, so doors and windows repeat the east wing (guess).
const westWing: Run = { x: -34.79, z: 0, turn: -90, depth: 2.41, cols: [-14.5, -10.6, -6.7, -3.2, 1, 6.9, 12.8, 18.9],
  doors: [{ u: -15.2, first: 'green' }, { u: 1.8, first: 'green' }, { u: 7.8, first: 'green' }, { u: 13.8, first: 'green' }],
  windows: [{ a: -13.9, b: -12.2 }, { a: -5.6, b: -4.6 }, { a: 3.6, b: 4.55 }, { a: 9.6, b: 10.55 }, { a: 15.6, b: 16.55 }] }
export const runs = [westWing, west, middle, east, eastWing]
const bays = (r: Run) => r.cols.slice(1).map((c, i): [number, number] => [r.cols[i], c])
const here = (on: number[] | undefined, j: number) => !on || on.includes(j)
const place = (m: Mesher, r: Run) => m.push().move(r.x, 0, r.z).turn(r.turn)

/** Full silhouette including the cut-out on the east road. */
export function block(m: Mesher) {
  m.look(ivory).prism(ROOMS, -.45, ROOF).prism(NORTH_ROOMS, -.45, ROOF)
  m.look(cement).cap(ROOFLINE, ROOF)
  m.look(ivory).wall(ROOFLINE, ROOF - .1, PARAPET, true).wall([...ROOFLINE].reverse(), ROOF - .1, PARAPET, true)
  for (const r of runs) {
    place(m, r)
    const a = r.cols[0], b = r.cols[r.cols.length - 1], x = (a + b) / 2, w = b - a
    for (let j = 0; j < 3; ++j) {
      const y = BASE + LEVEL * j
      m.look(j ? ivory : granite).box(x, j ? y : 0, -.1, w, j ? 1 : BASE, .2, 'nb')
      m.look(pink).box(x, y + LEVEL - .6, -.1, w, .44, .2, 'nt')
      m.look(trim).box(x, y + LEVEL - .16, -.1, w, .16, .26, 'nt')
      m.look({ ...inner, col: 0xa89f98 })
      panel(m, x, y, -r.depth + .02, w, 1.85)
      m.look({ ...band, col: 0x5c2f2a })
      panel(m, x, y + 1.85, -r.depth + .02, w, 1.2)
    }
    for (const u of r.cols) m.look(trim).box(u, 0, -.02, .34, ROOF - .3, .34, 'nbt')
    m.pop()
  }
  for (const [x, z, w, d, h] of HEADS) m.look(ivory).box(x, ROOF, z, w, h, d)
  for (const [x, z, , , top] of TANKS) m.look(iron).box(x, ROOF, z, 1.9, top, 1.9)
}

function plaster(m: Mesher) {
  m.look(ivory).prism(ROOMS, -.62, ROOF, false).prism(NORTH_ROOMS, -.62, ROOF, false)
  m.look(granite).prism(OUTLINE, -.51, BASE)
  m.look(cement).cap(ROOFLINE, ROOF + .01)
  const n = ROOFLINE.length
  ring(ROOFLINE, (p, q, i) => {
    if (i === 10 || i === 11 || i >= n - 2) return // open towards the landings of the two end stairs
    edge(m, p, q, w => m.look(ivory).box(0, ROOF - .02, .1, w, PARAPET - ROOF + .02, .2))
  })
  // A narrow window under a small slab in each side of the two blank towers, on every floor.
  for (const [x, z, s] of [[6.33, 12.6, -1], [14.72, 12.7, 1], [-14.77, 12.2, -1], [-6.74, 12.4, 1]]) {
    m.push().move(x, 0, z).turn(-90 * s)
    for (let j = 0; j < 3; ++j) {
      const y = BASE + LEVEL * j
      m.look(dark)
      panel(m, 0, y + 1.05, .012, .5, 1.5)
      m.look(ivory).box(0, y + 2.62, .24, 1.05, .09, .5, 'n')
    }
    m.pop()
  }
}

function door(m: Mesher, u: number, y: number, z: number, first: 'green' | 'yellow') {
  m.look(white).box(u, y, z + .03, 1.2, 2.55, .06, 'nb')
  m.look(glass)
  panel(m, u, y + 2.1, z + .064, 1, .36)
  ;([['blue', .1, .56], ['red', .8, .46], [first, 1.4, .56]] as const).forEach(([k, h, tall]) => {
    m.look({ col: panes[k], rough: .55, age: .15 })
    for (const s of [-1, 1]) panel(m, u + s * .27, y + h, z + .066, .43, tall)
  })
}

function gallery(m: Mesher, r: Run) {
  place(m, r)
  const a = r.cols[0], b = r.cols[r.cols.length - 1], mid = (a + b) / 2, w = b - a, back = -r.depth
  // Wall pieces between the openings of the hall and the passage.
  const cut = r.hall ?? r.gap, parts: [number, number][] = cut ? [[a, cut[0]], [cut[1], b]] : [[a, b]]
  for (let j = 0; j < 3; ++j) {
    const y = BASE + LEVEL * j, top = y + LEVEL - .6
    for (const [p, q] of parts) {
      m.look(inner)
      panel(m, (p + q) / 2, y, back + .012, q - p, 1.85)
      m.look(band)
      panel(m, (p + q) / 2, y + 1.85, back + .012, q - p, top - y - 1.85)
    }
    m.look(inner).quad([a, top, back], [b, top, back], [b, top, 0], [a, top, 0])
    if (j) m.look(granite).box(mid, y - .06, back / 2, w, .06, r.depth, 'nbews')
    m.look(pink).box(mid, top, -.1, w, .44, .2, 'nt')
    m.look(trim).box(mid, y + LEVEL - .16, -.07, w + .02, .16, .3, '')
    for (const d of r.doors) if (here(d.on, j)) door(m, d.u, y, back, d.first)
    for (const v of r.windows) if (here(v.on, j)) {
      const c = (v.a + v.b) / 2, wide = v.b - v.a
      m.look(white).box(c, y + 1, back + .03, wide + .12, 1.75, .06, 'n')
      m.look(j === 1 && v === r.windows[0] ? { ...glass, col: 0x8d8371, glow: .35 } : glass)
      panel(m, c, y + 1.07, back + .064, wide, 1.61)
      m.look(white).box(c, y + 1.07, back + .075, .05, 1.61, .03, 'nbt').box(c, y + 2.2, back + .075, wide, .05, .03, 'new')
    }
    if (r.hall) {
      const [p, q, side] = r.hall, h = (p + q) / 2
      m.look(dark)
      panel(m, h, y, back - 2.18, q - p, top - y)
      if (side === 'west') {
        // A dark opening between two white posts, and a white board that covers part of the right half.
        for (const u of [24.9, 26.75]) m.look(inner).box(u, y, back - 1, .32, top - y, .3, 'nbt')
        m.look(inner).box(27.75, y, back - .4, 1.05, 2.5, .06, 'nb')
      } else {
        // One flight of the stair shows between the columns, beside a white post and a brick-red wall.
        m.look(inner).box(-25.6, y, back - .5, .34, top - y, .3, 'nbt')
        m.look(band).box(-24.4, y, back - .4, 1.5, top - y, .2, 'nbt')
        m.look({ ...inner, col: 0x9b948d }).quad([-29.2, y, back - 1.5], [-28.2, y, back - 1.5], [-26, top, back - 1.5], [-27.6, top, back - 1.5])
      }
    }
    if (r.gap) m.look(ivory).box((r.gap[0] + r.gap[1]) / 2, y + LEVEL - .6, back, r.gap[1] - r.gap[0], .6, .14, 'ew') // edge of the slab over the passage
    if (r.gap && j) m.look(ivory).box((r.gap[0] + r.gap[1]) / 2, y, back, r.gap[1] - r.gap[0], 1, .14, 'b')
    for (const [p, q] of bays(r)) {
      if (!j) continue
      const c = (p + q) / 2, wide = q - p - .3
      m.look(ivory).box(c, y, -.1, wide, 1, .13, 'b')
      m.look(rail).box(c, y + 1.09, -.08, wide - .3, .055, .055, '')
      for (const s of [-1, 1]) {
        m.box(c + s * (wide / 2 - .2), y + 1, -.08, .05, .09, .05, 'bt')
        m.look({ col: [0x9aa39a, 0xb99aa0, 0xb3a878, 0x98a2b2][Math.abs(Math.round(c * 3 + s + j)) % 4], rough: .8, age: .3 })
        panel(m, c + s * (wide / 2 - .55), y + .05, -.03, .4, .9)
        m.look(rail)
      }
    }
  }
  r.cols.forEach(u => m.look(trim).box(u, 0, -.06, .34, ROOF - .55, .34, 'bt'))
  // A white pipe rail on thin posts along the ground floor.
  m.look(white).box(mid, 1.08, .32, w - .5, .05, .05, '')
  for (const [p, q] of bays(r)) for (const f of [.02, .5]) m.box(p + (q - p) * f + .1, .02, .32, .05, 1.08, .05, 'b')
  // One tube light in every second bay, under the slab (guess).
  bays(r).forEach(([p, q], i) => { if (i % 2 === 0) for (let j = 0; j < 3; ++j) m.look(tube).box((p + q) / 2, BASE + LEVEL * j + LEVEL - .66, -1.4, 1.2, .05, .09, 't') })
  m.pop()
}

/** Seen from close by: window grilles, the pierced ends of the parapets, and the small coloured squares painted on the white wall. */
function fine(m: Mesher, r: Run) {
  place(m, r)
  const back = -r.depth
  for (let j = 0; j < 3; ++j) {
    const y = BASE + LEVEL * j
    m.look({ col: 0x55565a, tex: PATTERN.bars, pitch: .13, fill: .14 }, BUCKET.CUT)
    for (const v of r.windows) if (here(v.on, j)) panel(m, (v.a + v.b) / 2, y + 1.07, back + .1, v.b - v.a, 1.61)
    if (j) for (const [p, q] of bays(r)) for (const s of [-1, 1]) for (let k = 0; k < 8; ++k) {
      m.look({ col: 0x5e5a58, rough: .9 })
      panel(m, (p + q) / 2 + s * ((q - p - .3) / 2 - .55) + (k % 2 ? .09 : -.09), y + .12 + (k >> 1) * .21, -.026, .11, .13)
    }
    bays(r).forEach(([p, q], i) => {
      for (let k = 0; k < 5; ++k) {
        const f = ((i * 7 + k * 11 + j * 5) % 17) / 17, u = p + .4 + f * (q - p - .8), h = .75 + ((k * 5 + i * 3 + j) % 7) * .14
        if (r.hall && u > r.hall[0] - .1 && u < r.hall[1] + .1 || r.gap && u > r.gap[0] - .1 && u < r.gap[1] + .1) continue
        if (r.doors.some(d => here(d.on, j) && Math.abs(d.u - u) < .75) || r.windows.some(v => here(v.on, j) && u > v.a - .2 && u < v.b + .2)) continue
        m.look({ col: [0xa8323f, 0x3a4a52, 0xc79a3e, 0x3f6a4e, 0x3d5a9a][(k + i + j) % 5], rough: .8 })
        m.push().move(u, y + h, back + .02).roll((k * 31 + i * 17) % 45)
        panel(m, 0, -.08, 0, .16, .16)
        m.pop()
      }
    })
  }
  m.pop()
}

// Outer sides: no picture shows them. Plain windows, one pattern on every floor (guess).
const outer: [number, number, number, number, number][] = [
  [-.03, 23.77, 90.25, 0, 15], [-45.19, 1.9, 43.7, 90, 7], [44.95, -8.74, 26.91, -90, 4], [45.14, 16.34, 14.85, -90, 2],
]
function windows(m: Mesher, [x, z, w, h, n]: typeof outer[number]) {
  m.push().move(x, 0, z).turn(h)
  for (let j = 0; j < 3; ++j) for (let i = 0; i < n; ++i) {
    const u = (i + .5) * w / n - w / 2, y = BASE + LEVEL * j + 1
    m.look(white).box(u, y, .02, 1.72, 1.52, .05, 'n')
    m.look(glass)
    panel(m, u, y + .06, .048, 1.6, 1.4)
    m.look(white).box(u, y + .06, .055, .05, 1.4, .03, 'nbt')
  }
  m.pop()
}

/** Open stair at the end of a wing: three round posts in front, one behind, landings at every floor, flights along the blank end wall. */
function endStair(m: Mesher, s: 1 | -1, close: boolean) {
  const [zw, zf, z0] = s > 0 ? [-22.19, -24.4, EAST_END] : [-19.95, -22.1, WEST_END], p3 = 34.62, p2 = 37.35, p1 = 41.6, foot = 39.9
  const flight = (x0: number, y0: number, x1: number, y1: number, z: number, d: number) => {
    const L = Math.hypot(x1 - x0, y1 - y0), angle = Math.atan2(y1 - y0, (x1 - x0) * s) * 180 / Math.PI
    if (!close) {
      m.push().move(s * (x0 + x1) / 2, (y0 + y1) / 2 - .24, z).roll(angle)
      m.look(trim).box(0, 0, 0, L, .2, d, '').pop()
      return
    }
    for (let k = 0; k < 10; ++k) {
      const f = (k + .5) / 10, x = s * (x0 + (x1 - x0) * f), y = y0 + (y1 - y0) * (k + 1) / 10
      m.look(trim).box(x, y - .19, z, .28, .16, d - .06, 'b')
      m.look(pink).box(x, y - .035, z, .25, .036, d - .08, 'b')
    }
  }
  if (!close) {
    for (const x of [p1, p2, p3]) m.look(trim).bar([s * x, 0, zf], [s * x, ROOF + .8, zf], .16, .16, 10, true)
    m.look(trim).bar([s * 40.75, 0, zw - .3], [s * 40.75, ROOF - .1, zw - .3], .12, .12, 8, true)
    for (let k = 1; k <= 3; ++k) {
      const y = BASE + LEVEL * k
      m.look(pink).box(s * (p3 + p2) / 2, y - .3, (z0 + zf) / 2, p2 - p3 + .3, .3, z0 - zf, '')
      m.look(trim).box(s * (p3 + p2) / 2, y - .46, zf + .16, p2 - p3 + .3, .16, .3, 't')
      m.look(pink).box(s * (foot + p1) / 2, y - LEVEL / 2 - .2, (zw + zf) / 2, p1 - foot + .2, .2, zw - zf, '')
      m.look(trim).box(s * (foot + p1) / 2, y - LEVEL / 2 - .3, zf + .1, p1 - foot + .2, .1, .2, 't')
    }
  }
  for (let k = 0; k < 3; ++k) {
    const y = BASE + LEVEL * k, half = y + LEVEL / 2
    flight(foot, half, p2, y + LEVEL, zw - .55, 1)
    if (k) flight(p2, y, foot, half, zf + .55, 1)
  }
  // The first flight comes in from the north, over the ground beside the wall.
  const y1 = BASE + LEVEL / 2, run = 3.5
  if (!close) {
    m.push().move(s * 40.7, y1 / 2 - .24, zf - run / 2).tilt(Math.atan2(y1, run) * 180 / Math.PI)
    m.look(trim).box(0, 0, 0, 1.55, .2, Math.hypot(run, y1), '').pop()
    m.look(iron).bar([s * 41.45, .95, zf - run], [s * 41.45, y1 + .95, zf], .025, .025, 5).bar([s * 41.45, y1 + .95, zf], [s * 41.45, y1 + .95, zw], .025, .025, 5)
  } else for (let k = 0; k < 12; ++k) {
    const z = zf - run + run * (k + .5) / 12, y = y1 * (k + 1) / 12
    m.look(trim).box(s * 40.7, y - .19, z, 1.5, .16, .3, 'b')
    m.look(pink).box(s * 40.7, y - .035, z, 1.46, .036, .26, 'b')
    if (k % 3 === 0) m.look(iron).box(s * 41.45, y - .1, z, .035, 1.05, .035, 'b')
  }
}

// Stair heads: middle, width, depth and height above the terrace. The open front stands over the gallery, between two of its columns.
const HEADS = [[-25.72, 18.2, 8.3, 7, 7.45], [25.7, 18.6, 8.4, 6.6, 3.75]] as const
const TANKS = [[40.93, -15.5, 1.08, 'black', 2.55], [-39.9, 10.8, 1.05, 'white', 2.5], [-43.2, 13.6, 1, 'black', 1.9]] as const
function roof(m: Mesher) {
  HEADS.forEach(([x, z, w, d, h], k) => {
    m.push().move(x, ROOF, z).turn(180)
    const front = d / 2, storeys = k ? [[0, h]] : [[0, 3.85], [3.85, h]]
    m.look(ivory).box(0, 0, -.9, w, h - .1, d - 1.8, 't')
    for (const [y, top] of storeys) {
      const tall = top - .62 - y
      m.look(ivory).box(0, top - .5, .15, w + .5, .5, d + .3, '')
      m.look(trim).box(0, top - .14, front + .2, w + .54, .1, .24, '')
      m.look(pink).box(0, top - .62, front + .06, w + .3, .5, .2, 't')
      for (const s of [-1, 1]) {
        m.look(y ? ivory : trim).box(s * (w / 2 - .3), y, front - .1, y ? .55 : .34, tall, .34, 'bt')
        m.look(ivory).box(s * (w / 2 - .1), y, front - .95, .2, tall, 1.7, 'bt')
      }
      // Set back behind the opening: a dark flight on the left, a white wall in the middle, a brown one on the right.
      m.look(y ? { ...ivory, col: 0x8d6350 } : dark)
      panel(m, -w / 3 + .1, y, front - 1.75, w / 3, tall)
      m.look(inner)
      panel(m, 0, y, front - 1.72, w / 3, tall)
      if (y) panel(m, -w / 3 + .1, y, front - 1.73, w / 3, 1.2)
      m.look(y ? { ...ivory, col: 0x7d5542 } : k ? band : { ...inner, col: 0x6e645c })
      panel(m, w / 3 - .1, y, front - 1.75, w / 3, tall)
      if (y) m.look(ivory).box(0, y, front - .05, w - .8, .14, .2, 'b')
    }
    m.pop()
  })
  // White stumps of the columns stand on the terrace along the rooms' front wall, one on nearly every column line (seen from above).
  for (const r of runs) {
    place(m, r)
    for (const u of r.cols) if (!r.hall || u < r.hall[0] - 1 || u > r.hall[1] + 1) m.look(ivory).box(u, ROOF, -r.depth - .1, .36, .5, .36).box(u, ROOF + .5, -r.depth - .1, .5, .12, .5, '')
    m.pop()
  }
  // The black tank behind the lower stair head shows above its slab.
  for (const [x, z, r, kind, top] of [...TANKS, [23.6, 21.3, .95, 'black', 5.6] as const]) {
    const on = top > 5 ? ROOF + 3.75 : ROOF, tall = top > 5 ? 1.8 : top - .4
    m.look(cement).box(x, on, z, r * 2 + .3, .36, r * 2 + .3)
    m.look(kind === 'black' ? { ...iron, col: 0x25272c, metal: .05 } : white)
    m.lathe(x, on + .36, z, [[r * .95, 0], [r, .1], [r, tall - .35], [r * .75, tall - .12], [r * .28, tall - .04], [r * .28, tall], [0, tall]], 14)
  }
}

function nameplate(m: Mesher) {
  m.push().move(10.52, 0, 10.45).turn(180)
  const title = 'MATRUSRI D.A.V PUBLIC SCHOOL'
  m.look({ ...wine, col: 0x8f2a2c })
  letters(m, title, 0, PARAPET - 1.32, .012, 7.3 / textWidth(title, 1, .3), .02, .17, .3)
  // Three more lines stand under the name; the photograph is too coarse to read them. Only the rule between them is drawn.
  m.look(iron)
  panel(m, 0, PARAPET - 1.98, .014, 7.1, .05)
  // Three slender poles in front of the tower with green, white and saffron flags hanging down.
  for (const k of [-1, 0, 1]) {
    const x = k * .56 - .03
    m.look(white).bar([x, 0, .5], [x, 5.7, .5], .03, .025, 6, true)
    m.look({ tex: TEX.fabric, col: [0x2f6b48, 0xf4efe4, 0xdd6f2c][k + 1] })
    const hem = (i: number, f: number): [number, number, number] => {
      const u = i / 4, fold = Math.sin(9 * u + .9 * k + f * 1.4)
      return [x + .02 + u * (.1 + .42 * f), 5.6 - f * (1.45 - .35 * u), .5 + .07 * fold * f]
    }
    for (let i = 0; i < 4; ++i) for (let t = 0; t < 3; ++t) {
      m.quad(hem(i, (t + 1) / 3), hem(i + 1, (t + 1) / 3), hem(i + 1, t / 3), hem(i, t / 3))
      m.quad(hem(i + 1, (t + 1) / 3), hem(i, (t + 1) / 3), hem(i, t / 3), hem(i + 1, t / 3))
    }
  }
  m.pop()
  // Round emblem on the parapet over the middle galleries, too small in the picture to make out: a plain disc.
  m.push().move(-.67, 11.5, 14.6).turn(180)
  m.look(wine).bar([0, 0, .1], [0, 0, .16], .34, .34, 16, true)
  m.pop()
}

export const SCHOOL = [
  align(plaster), ...runs.map(r => align(m => gallery(m, r))), ...outer.map(r => align(m => windows(m, r))),
  align(m => { endStair(m, 1, false); endStair(m, -1, false) }), align(roof), align(nameplate),
]
export const SCHOOL_DETAILS = [
  ...runs.map(r => align(m => fine(m, r))), align(m => { endStair(m, 1, true); endStair(m, -1, true) }),
]
