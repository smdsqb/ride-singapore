// Compound wall and street gate. Only the wall towards the park is in the school's photograph: bare grey blocks between piers, 1.9 m high.
// The other three sides repeat it. Nobody has a picture of the street gate, so it is as plain as a gate can be: two posts, two sheet-steel
// leaves and the school's name (unknown: its form, width, colours and any arch).
import type { Mesher } from '../../../../core/mesh.ts'
import { TEX } from '../../../../core/texindex.ts'
import { letters, textWidth } from '../../../../build/letters.ts'
import { COMPOUND, GATE, align, edge, granite, iron, panel, ring, tube, white, type Point } from './campus.ts'

const block = { tex: TEX.concrete, col: 0xc4bcb2, age: .5, bump: .8 }
const pier = { ...block, col: 0xb3aba1 }
const sheet = { col: 0x6c7478, rough: .62, metal: .2, age: .4 }
const TOP = 1.94, PIER = 3.1, HALF = 3.45

export function boundary(m: Mesher, far = false) {
  ring(COMPOUND, (a, b, i) => {
    const p: Point = i === 1 ? [GATE[0], GATE[1] + HALF + .4] : a
    // Reversed edge so +z faces out to the street.
    edge(m, b, p, w => {
      const n = Math.round(w / PIER), pitch = w / n
      m.look(block).box(0, -.38, 0, w, TOP + .38, .2)
      if (far) return
      for (let j = 0; j <= n; ++j) m.look(pier).box(-w / 2 + j * pitch, -.38, 0, .28, TOP + .43, .32)
      // Joints of the block courses.
      m.look({ ...pier, col: 0x8f887f })
      for (const s of [-1, 1]) {
        m.push().turn(s > 0 ? 0 : 180)
        for (let h = .4; h < TOP - .1; h += .4) panel(m, 0, h, .104, w - .3, .018)
        m.pop()
      }
    })
  })
  // The short piece between the gate and the corner to the north.
  const [q, r] = [COMPOUND[1], [GATE[0], GATE[1] - HALF - .4] as Point]
  edge(m, r, q, w => m.look(block).box(0, -.38, 0, w, TOP + .38, .2))
}

function gate(m: Mesher) {
  m.push().move(GATE[0], 0, GATE[1]).turn(-88.89)
  m.look({ tex: TEX.concrete, col: 0xb9b0a5, age: .5 })
  m.quad([-HALF, .055, -4.2], [-HALF, .1, 1.45], [HALF, .1, 1.45], [HALF, .055, -4.2])
  for (const s of [-1, 1]) {
    m.look(granite).box(s * (HALF + .25), -.45, 0, .62, .75, .62)
    m.look(block).box(s * (HALF + .25), .3, 0, .5, 2.3, .5)
    m.look(iron).box(s * (HALF + .25), 2.6, 0, .2, .05, .2)
    m.look(tube).box(s * (HALF + .25), 2.65, 0, .16, .2, .16)
    const mid = s * HALF / 2, w = HALF - .06
    m.look(sheet).box(mid, .22, 0, w, 2, .03)
    m.look(iron)
    for (const h of [.2, 1.2, 2.18]) m.box(mid, h, 0, w, .06, .07, '')
    for (const u of [-1, 0, 1]) m.box(mid + u * (w / 2 - .03), .2, 0, .06, 2.04, .075)
    m.look(white)
    const text = s < 0 ? 'MATRUSRI DAV' : 'PUBLIC SCHOOL'
    letters(m, text, mid, 1.52, .022, 2.9 / textWidth(text, 1, .3), .006, .16, .3)
  }
  m.pop()
}
export const ENTRANCE = [align(m => boundary(m)), align(gate)]
