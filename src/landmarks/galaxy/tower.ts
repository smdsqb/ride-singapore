import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { A, block, D, E, face, FH, FLOORS, L, mode, N, on, rnd, ROOF, S, SCR, SOF, W } from './frame'
import { BLUE, BRONZE, DARK, glazing, type Hole, lattice, screen } from './skin'
/**
 * Galaxy above its podium. South-west face, metres from the west corner, read off a rectified view (9 px a metre): dark glass 0 to 29.25, pale strip to 68.25, dark to 126.75,
 * pale strip to 165.75, dark to 195. Two pale strips, not three. Sixty half diamonds of 3.25 m make 195.0 m, the mapped length is 195.01 m.
 */
export const STRIPS = [[29.25, 68.25], [126.75, 165.75]] as const, DARKS = [[0, 29.25], [68.25, 126.75], [165.75, 195]] as const
/** Open terraces on this face, counted from the roof: beside each pale strip, some 6.5 to 7 m wide, most 17 m. */
export const HOLES: readonly Hole[] = [
  ...[29.25, 126.75].flatMap(x => [{ x0: x - 6.5, x1: x, k: 3 }, { x0: x - 17, x1: x, k: 10 }, { x0: x - 17, x1: x, k: 18 }]),
  ...[68.25, 165.75].flatMap(x => [{ x0: x, x1: x + 7, k: 3 }, { x0: x, x1: x + 17, k: 6 }, { x0: x, x1: x + 17, k: 14 }]),
]
const OUT = 2.55, inHole = (i: number, k: number) => HOLES.some(h => h.k === k && (i + 0.5) * A > h.x0 && (i + 0.5) * A < h.x1)
const SCREEN_SW = 0x8f918f, SCREEN_NE = 0x4b4643
function terrace(m: Mesher, h: Hole) {
  const y1 = ROOF - FH * h.k, y0 = y1 - FH, d = -3.2
  m.look({ col: 0xa9785a, rough: 0.75, age: 0.25 }); face(m, h.x0, h.x1, y0 + 0.4, y1 - 0.3, d); m.quad([h.x0, y0, 0], [h.x0, y0, d], [h.x0, y1, d], [h.x0, y1, 0]); m.quad([h.x1, y0, d], [h.x1, y0, 0], [h.x1, y1, 0], [h.x1, y1, d])
  m.look({ col: 0x8b6a53, rough: 0.8, glow: 0.12 }); m.quad([h.x0, y1 - 0.02, d], [h.x1, y1 - 0.02, d], [h.x1, y1 - 0.02, 0], [h.x0, y1 - 0.02, 0])
  m.look({ col: 0xc4c4bd, rough: 0.8 }); block(m, h.x0, h.x1, d, 0.3, y0 - 0.12, y0 + 0.42, 'n'); if (h.x1 - h.x0 > 10) block(m, (h.x0 + h.x1) / 2 - 0.45, (h.x0 + h.x1) / 2 + 0.45, d, 0.1, y0 + 0.42, y1, 'nbt')
  m.look({ tex: TEX.footpath_tile, col: 0x8f6148, rough: 0.8 }); m.quad([h.x0, y0 + 0.44, -0.25], [h.x1, y0 + 0.44, -0.25], [h.x1, y0 + 0.44, d], [h.x0, y0 + 0.44, d]); m.look({ col: 0x555a5c, rough: 0.4, metal: 0.6 }); block(m, h.x0, h.x1, 0.1, 0.16, y0 + 1.45, y0 + 1.51, 'nb')
}
/** The dark glass of the south-west face. */
export const westDark = (n: number) => (m: Mesher) => on(m, W, S, () => {
  const [a, b] = DARKS[n], near = mode.near, holes = near ? HOLES.filter(h => h.x1 > a && h.x0 < b) : []
  glazing(m, a, b, 0, FLOORS, DARK, holes, near); screen(m, a, b, ROOF, SCR, 0.12, SCREEN_SW, near)
  m.look({ col: BRONZE, rough: 0.5, metal: 0.5, age: 0.2 }); lattice(m, { x0: a, n: Math.round((b - a) / A), k0: -1, k1: FLOORS, phase: Math.round(a / A) & 1, gap: (i, k) => near && inHole(i + Math.round(a / A), k), sides: near })
  if (near) for (const h of holes) terrace(m, h)
  else for (const h of HOLES) if (h.x1 > a && h.x0 < b) { m.look({ col: 0x8f6a54, rough: 0.8 }); const y = ROOF - FH * (h.k + 1); face(m, h.x0, h.x1, y + 0.4, y + FH - 0.3, 0.44); m.look({ col: 0xc4c4bd, rough: 0.8 }); face(m, h.x0, h.x1, y - 0.12, y + 0.4, 0.45) }
})
/** The two pale strips: smooth panels 2.55 m before the glass from the podium to the top of the screen, thin dark lattice lines, brown-grey side walls. */
export const westStrips = (m: Mesher) => on(m, W, S, () => {
  for (const [a, b] of STRIPS) {
    m.look({ tex: TEX.acp_panel, col: 0xa3a5a4, rough: 0.5, metal: 0.15, age: 0.25 }); face(m, a, b, SOF - 0.2, SCR, OUT)
    m.look({ col: 0x59524c, rough: 0.6, age: 0.3 }); m.quad([a, SOF - 0.2, 0], [a, SOF - 0.2, OUT], [a, SCR, OUT], [a, SCR, 0]); m.quad([b, SOF - 0.2, OUT], [b, SOF - 0.2, 0], [b, SCR, 0], [b, SCR, OUT]); m.quad([a, SCR, OUT], [b, SCR, OUT], [b, SCR, 0], [a, SCR, 0]); m.quad([a, SOF - 0.2, 0], [b, SOF - 0.2, 0], [b, SOF - 0.2, OUT], [a, SOF - 0.2, OUT])
    face(m, b, a, ROOF, SCR, 0)
    m.look({ col: 0x4d4a47, rough: 0.6, age: 0.2 }); lattice(m, { x0: a, n: 12, k0: -1, k1: FLOORS, phase: Math.round(a / A) & 1, w: 0.17, z0: OUT, z1: OUT + 0.025, sides: false })
    if (mode.near) { m.look({ col: 0x36312d, rough: 0.7 }); for (let k = 0; k <= FLOORS; k += 2) for (const [x, w] of [[a - 0.012, 0], [b + 0.012, 1]] as const) { const y = ROOF - FH * k; m.quad(...(w ? [[x, y - 0.06, OUT], [x, y - 0.06, 0], [x, y + 0.06, 0], [x, y + 0.06, OUT]] : [[x, y - 0.06, 0], [x, y - 0.06, OUT], [x, y + 0.06, OUT], [x, y + 0.06, 0]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]]) } }
  }
})
/** North-east face, metres from the east corner. Every eighth crossing is left out, which mixes larger diamonds into the net: read bar by bar off the photo of August 2024, storeys 1 to 17; guess: below that it goes on. */
const gapNE = (i: number, k: number) => { const r = ((k % 4) + 4) % 4, c = i % 8; return r < 2 ? c === 6 || c === 7 : c === 2 || c === 3 }
export const JOINT = 113.75
export const eastGlass = (a: number, b: number) => (m: Mesher) => on(m, E, N, () => { glazing(m, a, b, 0, FLOORS, DARK, [], mode.near); screen(m, a, b, ROOF, SCR, 0.12, SCREEN_NE, mode.near) })
export const eastNet = (m: Mesher) => on(m, E, N, () => {
  m.look({ col: BRONZE, rough: 0.5, metal: 0.5, age: 0.2 }); lattice(m, { x0: 0, n: 60, k0: -1, k1: FLOORS, gap: gapNE, sides: mode.near })
  m.look({ col: 0x17191b, rough: 0.6 }); block(m, JOINT - 0.12, JOINT + 0.12, 0, 0.2, SOF, SCR, 'nbt')
})
/** Both ends: lattice left and right of a smooth middle. South-east: brown louvres at every second storey and the concrete core rising above the screen. North-west: a dark upright slot in the middle (night photos). */
export const ends = (m: Mesher) => {
  const near = mode.near
  on(m, S, E, w => {
    glazing(m, 0, 16.25, 0, FLOORS, DARK, [], near); glazing(m, 16.25, 22.6, 0, FLOORS, BLUE, [], near); glazing(m, 22.6, w, 0, FLOORS, DARK, [], near); screen(m, 0, 13.3, ROOF, SCR, 0.12, SCREEN_NE, near); screen(m, 25.3, w, ROOF, SCR, 0.12, SCREEN_NE, near)
    m.look({ tex: TEX.concrete, col: 0x9b9a95, rough: 0.9 }); block(m, 13.3, 25.3, -9, 0.2, ROOF - 0.4, SCR + 1.4, 'b')
    m.look({ col: 0x2f2b28, rough: 0.7 }); face(m, 17, 21.6, ROOF + 0.6, ROOF + 2.4, 0.22); if (near) for (let i = 0; i < 14; i++) face(m, 13.9 + i * 0.8, 14.2 + i * 0.8, SCR + 0.3, SCR + 0.6, 0.22)
    for (let k = 1; k < 22; k += 2) { const y = ROOF - FH * (k + 1); m.look({ col: 0x5a463b, rough: 0.6, metal: 0.2 }); block(m, 15.3, 23.3, 0, 0.3, y + 0.7, y + 3.6, 'nb'); if (near) { m.look({ col: 0x3c2e27, rough: 0.7 }); for (let j = 1; j < 6; j++) face(m, 15.4, 23.2, y + 0.65 + j * 0.48, y + 0.77 + j * 0.48, 0.32) } }
    if (near) { m.look({ col: 0x8b9396, rough: 0.4, metal: 0.4 }); for (let k = 0; k < FLOORS; k++) for (const x of [6.5, 32.35]) { const y = ROOF - FH * (k + 1) + 0.8; block(m, x - 0.62, x + 0.62, 0, 0.09, y + 1.1, y + 1.18, 'nb'); block(m, x - 0.62, x + 0.62, 0, 0.09, y + 2.7, y + 2.78, 'nb') } }
    m.look({ col: BRONZE, rough: 0.5, metal: 0.5, age: 0.2 }); lattice(m, { x0: 0, n: 5, k0: -1, k1: FLOORS, sides: near }); lattice(m, { x0: 22.6, n: 5, k0: -1, k1: FLOORS, phase: 1, sides: near })
  })
  on(m, N, W, w => {
    glazing(m, 0, 18.6, 0, FLOORS, DARK, [], near); glazing(m, 20.9, w, 0, FLOORS, DARK, [], near); screen(m, 0, 18.6, ROOF, SCR, 0.12, SCREEN_NE, near); screen(m, 20.9, w, ROOF, SCR, 0.12, SCREEN_NE, near)
    m.look({ col: 0x15171a, rough: 0.6 }); face(m, 18.6, 20.9, SOF, ROOF + 2, -1.6); m.quad([18.6, SOF, 0], [18.6, SOF, -1.6], [18.6, SCR, -1.6], [18.6, SCR, 0]); m.quad([20.9, SOF, -1.6], [20.9, SOF, 0], [20.9, SCR, 0], [20.9, SCR, -1.6])
    m.look({ col: BRONZE, rough: 0.5, metal: 0.5, age: 0.2 }); lattice(m, { x0: 0, n: 5, k0: -1, k1: FLOORS, sides: near }); lattice(m, { x0: 22.6, n: 5, k0: -1, k1: FLOORS, phase: 1, sides: near })
  })
}
/**
 * Roof after the owner's picture 19 (camera solved, good to about 2 m): plain beige deck at the north-west end, housings and ducts over the first pale strip, five mint-green cooling units with two by two fans, pipe racks,
 * more housings over the second strip. guess: heights of the housings, everything beyond 170 m from the west corner, where the picture ends.
 */
export const roof = (m: Mesher) => {
  m.look({ tex: TEX.concrete, col: 0xb7b2a4, rough: 0.9 }).cap([W, S, E, N], ROOF)
  const near = mode.near, Y = ROOF
  on(m, W, S, () => { // x from the west corner, z negative towards the north-east face
    for (const [a, b] of STRIPS) for (let r = 0; r < (near ? 3 : 1); r++) for (let i = 0; i < (near ? 5 : 2); i++) { const s = near ? 7.4 : 18, k = i + r * 5 + a, x = a + 1 + i * s + rnd(k) * 1.6, w = s * (0.45 + 0.35 * rnd(k + 9)), z = -5 - r * 8.4, d = near ? 3.6 + 2.6 * rnd(k + 5) : 22; if (x + w > b) continue
      m.look({ tex: near && rnd(k + 2) < 0.5 ? TEX.galvanised : 0, col: rnd(k + 3) < 0.45 ? 0xd6d8d6 : 0xa4a39c, rough: 0.7, age: 0.5 }); block(m, x, x + w, z - d, z, Y, Y + 1.9 + 2.2 * rnd(k + 7), 'b') }
    if (near) { m.look({ tex: TEX.galvanised, col: 0xb9bebd, rough: 0.5, metal: 0.4 }); for (const [a, b] of STRIPS) for (const z of [-11.6, -20.2]) block(m, a + 1, b - 1, z, z + 0.9, Y + 1.5, Y + 2.3, '') }
    // cooling units 8.9 m apart, each with two by two fans
    for (let i = 0; i < 5; i++) { const x = 70.5 + i * 8.9; m.look({ col: 0x8dbb8e, rough: 0.6, age: 0.4 }); block(m, x, x + 6.9, -29.8, -24.2, Y + 0.8, Y + 4.4, near ? '' : 'b'); if (near) for (const u of [1.85, 5.05]) for (const z of [-28.3, -25.7]) { m.look({ col: 0x9fcf9f, rough: 0.6 }).lathe(x + u, Y + 4.4, z, [[1.25, 0], [1.15, 0.55], [1.05, 0.55]], 10); m.look({ col: 0x2b2e2c, rough: 0.7 }); disc(m, x + u, Y + 4.62, z, 1.08, 8) } }
    if (near) { m.look({ col: 0x6d706d, rough: 0.8 }); for (let i = 0; i < 5; i++) for (const u of [0.6, 5.9]) block(m, 70.5 + i * 8.9 + u, 71 + i * 8.9 + u, -29.6, -24.4, Y, Y + 0.8, 'bt')
      m.look({ col: 0x9aa09c, rough: 0.5, metal: 0.4 }); for (const z of [-20.5, -19.6, -12.4]) m.bar([69, Y + 0.9, z], [126, Y + 0.9, z], 0.17, 0.17, 5); m.look({ col: 0x7b6f63, rough: 0.8 }); for (let x = 70; x < 126; x += 8) for (const z of [-20, -12.4]) block(m, x, x + 0.25, z - 1, z + 0.8, Y, Y + 0.75, 'b')
      m.look({ col: 0x2f6fb4, rough: 0.6 }); for (const [x, z] of [[92, -33.5], [96.5, -9.5], [98.8, -9.5]]) m.lathe(x, Y, z, [[0.95, 0], [0.95, 1.5], [0.3, 1.8], [0.01, 1.8]], 8)
      // rim round the plain deck at the north-west end, light walkway behind the north-east screen
      m.look({ tex: TEX.concrete, col: 0xc6c2b6, rough: 0.9 }); block(m, 2.4, 27, -3.2, -2.8, Y, Y + 0.45, 'b'); block(m, 2.4, 27, -34.6, -34.2, Y, Y + 0.45, 'b'); block(m, 2.4, 2.8, -34.2, -3.2, Y, Y + 0.45, 'b'); m.look({ col: 0xc4c5c0, rough: 0.7, metal: 0.2 }); block(m, 1, L - 1, -D + 0.6, -D + 2.4, Y + 1.9, Y + 2.05, '')
      m.look({ col: 0x6c6a66, rough: 0.6, metal: 0.4 }); for (let x = 3.25; x < L; x += 9.75) { m.bar([x, Y, -2.4], [x, SCR - 0.3, -0.2], 0.09, 0.09, 4); m.bar([x, Y, -D + 2.4], [x, SCR - 0.3, -D + 0.2], 0.09, 0.09, 4) } }
  })
}
export function disc(m: Mesher, x: number, y: number, z: number, r: number, n = 10) { const c = m.v(x, y, z, 0, 1, 0, 0, 0); let p = 0; for (let i = 0; i <= n; i++) { const t = -i / n * Math.PI * 2, q = m.v(x + Math.cos(t) * r, y, z + Math.sin(t) * r, 0, 1, 0, 0, 0); if (i) m.tri(c, p, q); p = q } }
