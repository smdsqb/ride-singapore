import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import { rnd } from '../tech-park/frame'
import { BAR, BASE, block, DEEP, EDGE, face, FH, frame, G0, GLASS_TOP, LEN, MAIN, NOTCH, side, TOP2, TOWER } from './frame'
export const TAN = { tex: TEX.acp_panel, col: 0x9d968a, rough: 0.6, age: 0.25 }, GREY = { tex: TEX.plaster_clean, col: 0xa3a3a6, rough: 0.85, age: 0.4 }, RIB = { col: 0xbdbdbf, rough: 0.8, age: 0.35 }, WHITE = { tex: TEX.plaster_stained, col: 0xc2c0ba, rough: 0.85, age: 0.4 }
const LOW = G0 - 1.2, DARK = { col: 0x24272a, rough: 0.7 }, LEDGE = { col: 0x9ba1a3, rough: 0.55, age: 0.2 }
/** The pictures show dark petrol blue, a passer-by in 2026 "tall blue mirror glass": the district's petrol (docs/research/glass.md). guess: the narrow rows a tenth darker. The halls behind have no windows to look into. */
const [VIS, MIR] = PANE.petrol, PANEL = 0x173548
/** Runs of panes differ, some near black, some teal, as in picture 07; guess: which. */
const TONES = [VIS, VIS, 0x142d3c, 0x142d3c, 0x1e4759]
/** Curtain wall: panes 1.17 m wide, rows 2.35 and 1.15 m high in turn, two of each to a storey of 7 m. */
function glass(m: Mesher, x0: number, x1: number, y0: number, y1: number, seed: number, near: boolean) {
  const bay = 1.17, half = FH / 2, v = (y: number) => (y - BASE) / half
  if (!near) { m.glass(VIS, MIR, 0, seed, { rooms: ROOMS.dark, spandrel: 0.33, joints: 1 }); m.quad([x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], x0 / bay, v(y0), x1 / bay, v(y1)); return }
  for (let k = 0; BASE + k * half < y1 - 0.02; k++) { const a = BASE + k * half, c = Math.min(y1, a + 2.35), b = Math.min(y1, a + half)
    for (let e = x0, i = 0; e < x1 - 0.01; i++) { let f = e + bay * (5 + Math.floor(9 * rnd(i * 3.3 + k * 7.1 + seed))); if (x1 - f < bay * 4) f = x1; m.glass(TONES[Math.floor(TONES.length * rnd(i * 5.7 + k * 2.9 + seed * 1.3))], MIR, 0.03, seed + k, { rooms: ROOMS.empty, spandrel: 0, joints: 1 }).quad([e, a, 0], [f, a, 0], [f, c, 0], [e, c, 0], e / bay, v(a), f / bay, v(c)); e = f } if (b > c + 0.05) m.glass(PANEL, MIR, 0, seed, { rooms: ROOMS.dark, spandrel: 0, joints: 1 }).quad([x0, c, 0], [x1, c, 0], [x1, b, 0], [x0, b, 0], x0 / bay, v(c), x1 / bay, v(b))
    m.look({ col: 0x7d868a, rough: 0.5, age: 0.1 }); if (k) face(m, x0, x1, a - 0.035, a + 0.035, 0.02); if (b > c + 0.05) face(m, x0, x1, c - 0.03, c + 0.03, 0.02) }
  m.look({ col: 0x6e787d, rough: 0.5, age: 0.1 }); const n = Math.round((x1 - x0) / bay); for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n; face(m, x - 0.022, x + 0.022, y0, y1, 0.025) }
}
/** Bays of the road front, metres from the west corner, measured in picture 07. */
const STRIP = [10.2, 20.2], SLOT = [55.6, 61.8], DOOR = [52.6, 61]
export const front = (m: Mesher, near = true) => frame(m, () => {
  m.look(TAN); face(m, 0, SLOT[0], GLASS_TOP, EDGE, 0.12); face(m, SLOT[1], LEN, GLASS_TOP, EDGE, 0.12); m.quad([0, GLASS_TOP, 0], [LEN, GLASS_TOP, 0], [LEN, GLASS_TOP, 0.12], [0, GLASS_TOP, 0.12]); face(m, STRIP[0], STRIP[1], BASE, GLASS_TOP, 0.12)
  if (near) for (const [x, f] of [[STRIP[0], -1], [STRIP[1], 1]] as const) f < 0 ? m.quad([x, BASE, 0], [x, BASE, 0.12], [x, GLASS_TOP, 0.12], [x, GLASS_TOP, 0]) : m.quad([x, BASE, 0.12], [x, BASE, 0], [x, GLASS_TOP, 0], [x, GLASS_TOP, 0.12])
  glass(m, 0, STRIP[0], BASE, GLASS_TOP, 11, near); glass(m, STRIP[1], SLOT[0], BASE, GLASS_TOP, 23, near); glass(m, SLOT[1], LEN, BASE, GLASS_TOP, 37, near)
  // upright slot from the roof down to the door, dark, with slats low down (07). guess: that it stays open when the building is finished
  m.look(DARK); face(m, SLOT[0], SLOT[1], BASE, EDGE, -1.1); m.quad([SLOT[0], BASE, 0.12], [SLOT[0], BASE, -1.1], [SLOT[0], EDGE, -1.1], [SLOT[0], EDGE, 0.12]).quad([SLOT[1], BASE, -1.1], [SLOT[1], BASE, 0.12], [SLOT[1], EDGE, 0.12], [SLOT[1], EDGE, -1.1])
  if (near) { m.look({ tex: PATTERN.slats, pitch: 0.42, fill: 0.55, col: 0x6b6157, rough: 0.6 }, BUCKET.CUT); face(m, SLOT[0], SLOT[1], BASE, EDGE, -0.35); m.look({ col: 0x5a524a, rough: 0.6 }); for (let y = BASE + FH; y < EDGE; y += FH) m.box((SLOT[0] + SLOT[1]) / 2, y - 0.2, -0.2, SLOT[1] - SLOT[0], 0.4, 0.4, 'new'); for (const x of [SLOT[0] + 0.12, (SLOT[0] + SLOT[1]) / 2, SLOT[1] - 0.12]) m.box(x, BASE, -0.2, 0.16, EDGE - BASE, 0.3, 'nbt') }
  // grey base with the doorway, 8 m wide
  m.look(WHITE); const H = 35.3; face(m, 0, DOOR[0], LOW, BASE, 0.18); face(m, DOOR[1], LEN, LOW, BASE, 0.18); face(m, DOOR[0], DOOR[1], H, BASE, 0.18); m.quad([0, BASE, 0.18], [LEN, BASE, 0.18], [LEN, BASE, 0], [0, BASE, 0])
  m.quad([DOOR[0], LOW, 0.18], [DOOR[0], LOW, -3], [DOOR[0], H, -3], [DOOR[0], H, 0.18]).quad([DOOR[1], LOW, -3], [DOOR[1], LOW, 0.18], [DOOR[1], H, 0.18], [DOOR[1], H, -3]).quad([DOOR[0], H, -3], [DOOR[1], H, -3], [DOOR[1], H, 0.18], [DOOR[0], H, 0.18]); m.look({ tex: TEX.shutter, col: 0x8d9092, rough: 0.6, metal: 0.3 }); face(m, DOOR[0], DOOR[1], LOW, H, -3)
  if (!near) return
  m.look({ col: 0x7f796f, rough: 0.8, age: 0 }); for (const [a, b] of [[0, SLOT[0]], [SLOT[1], LEN]]) { for (const y of [GLASS_TOP + 2.6, GLASS_TOP + 5.2]) face(m, a, b, y - 0.018, y + 0.018, 0.128); for (let x = a + 2.4; x < b - 1; x += 2.4) face(m, x - 0.012, x + 0.012, GLASS_TOP, EDGE, 0.128) } for (let y = BASE + 3.5; y < GLASS_TOP; y += 3.5) face(m, STRIP[0], STRIP[1], y - 0.018, y + 0.018, 0.128)
  // pale ledges, small openings and the windows of the tan strip as picture 07 shows them
  m.look(LEDGE); for (const [a, b, y] of [[0, 10, 55.8], [STRIP[1], 41, 60.4], [STRIP[1], 41, 53.4], [STRIP[1], 41, 46.4], [62.5, LEN, 56], [63, LEN - 0.2, 49], [63, 86, 45.4]] as const) m.box((a + b) / 2, y - 0.1, 0.08, b - a, 0.2, 0.2, 'nb')
  const hole = (x: number, y: number, w: number, h: number, look: object) => { m.look(look); m.box(x, y - h / 2, 0.06, w, h, 0.16, 'n') }; for (let k = 0; k < 5; k++) { hole(48.8, 67.8 - k * FH, 1.1, k & 1 ? 1.3 : 2.3, { col: 0xa9aeb0, rough: 0.5 }); hole(77.6, 67.2 - k * FH, 1.1, k & 1 ? 2.3 : 1.4, { col: 0xa9aeb0, rough: 0.5 }) }
  for (let k = 0; k < 6; k++) { const y = 76.6 - k * FH; m.look({ col: 0xb7b2a8, rough: 0.6 }).box(17.9, y - 0.75, 0.13, 0.85, 1.5, 0.1, 'n'); m.look(DARK); face(m, 17.55, 18.25, y - 0.67, y + 0.67, 0.19) }
  // plinth line, wall lamps
  m.look({ col: 0x8b8a86, rough: 0.8 }); for (const [a, b] of [[0, DOOR[0]], [DOOR[1], LEN]]) m.box((a + b) / 2, LOW, 0.24, b - a, G0 + 0.35 - LOW, 0.12, 'nb'); m.look({ col: 0xfff2d8, glow: 0.8, rough: 0.4 }); for (const x of [6, 27, 38, 49, 64.5, 74, 84, 94]) m.box(x, 33.6, 0.26, 0.5, 0.12, 0.16, 'n')
})
/** Plain wall with raised ribs: uprights at `cols`, level ones at the storeys. */
function ribbed(m: Mesher, L: number, cols: readonly number[], y0: number, y1: number, near: boolean, w = 0.85) {
  m.look(GREY); face(m, 0, L, y0, y1); m.look(RIB); const d = 0.28; for (const x of cols) near ? m.box(x, y0, d / 2, w, y1 - y0, d, 'nb') : face(m, x - w / 2, x + w / 2, y0, y1, 0.1)
  for (let y = y1; y > G0 + 2; y -= FH) near ? m.box(L / 2, y - 0.55, d / 2 - 0.02, L, 0.55, d, 'newb') : face(m, 0, L, y - 0.55, y, 0.09)
}
/** South-east side: tan end of the front block, the yard behind it with its ribbed walls, the grey tower. Finished as the photo of 21 August 2026 shows it. */
export const southEast = (m: Mesher, near = true) => frame(m, () => {
  side(m, [LEN, 0], [LEN, BAR], L => { m.look(TAN); face(m, 0, L, BASE, EDGE, 0.05); if (near) { m.look({ col: 0x7f796f, rough: 0.8, age: 0 }); for (let y = BASE + 3.5; y < EDGE; y += 3.5) face(m, 0, L, y - 0.02, y + 0.02, 0.06); for (let x = L / 6; x < L - 1; x += L / 6) face(m, x - 0.015, x + 0.015, BASE, EDGE, 0.06) } m.look(WHITE); face(m, 0, L, LOW, BASE, 0.18); m.quad([0, BASE, 0.18], [L, BASE, 0.18], [L, BASE, 0], [0, BASE, 0]) })
  side(m, [LEN, BAR], [MAIN, BAR], L => ribbed(m, L, near ? [0.4, 8.1, 15.8, L - 0.5] : [], LOW, EDGE, near))
  side(m, [MAIN, BAR], [MAIN, NOTCH], L => { ribbed(m, L, near ? [0.4, 7.5, 14.9, L - 0.5] : [], LOW, EDGE, near); if (near) for (let k = 0; k < 6; k++) { const y = EDGE - 1.6 - k * FH; m.look({ col: 0xc9c9c8, rough: 0.6 }).box(12.6, y - 1.3, 0.05, 1.5, 1.5, 0.12, 'n'); m.look(DARK); face(m, 12, 13.2, y - 1.15, y + 0.05, 0.12) } })
  side(m, [MAIN, NOTCH], [TOWER, NOTCH], L => { m.look({ tex: TEX.corrugated, col: 0xa9abad, rough: 0.7, age: 0.3 }); face(m, 0, L, LOW, TOP2); m.look(RIB); for (const x of near ? [L - 0.35] : []) m.box(x, LOW, 0.1, 0.7, TOP2 - LOW, 0.2, 'nb') })
  side(m, [TOWER, NOTCH], [TOWER, DEEP], L => { ribbed(m, L, near ? [5, 9.1, L - 0.4] : [], LOW, TOP2, near); m.look({ tex: TEX.plaster_clean, col: 0xb4b3b3, rough: 0.85, age: 0.35 }); face(m, 0, 4.6, LOW, TOP2, 0.3); m.quad([4.6, LOW, 0.3], [4.6, LOW, 0], [4.6, TOP2, 0], [4.6, TOP2, 0.3]); m.look(WHITE); face(m, 0, 4.6, LOW, G0 + 5, 0.36); face(m, 4.6, L, LOW, G0 + 5, 0.32)
    if (near) { m.look({ tex: TEX.shutter, col: 0x7b7f82, rough: 0.6, metal: 0.3 }); face(m, 1.1, 2.3, G0 - 0.4, G0 + 2.2, 0.39); face(m, 5.4, 8.6, G0 - 0.4, G0 + 4.2, 0.35); m.look(RIB).box(7, G0 + 4.3, 0.75, 4, 0.18, 0.9, 'n') } })
})
/** North-east side and the end towards Block A. The rear is read from picture 16; guess: the north-west end, which no picture shows. */
export const rear = (m: Mesher, near = true) => frame(m, () => {
  side(m, [TOWER, DEEP], [MAIN, DEEP], L => { m.look({ tex: TEX.corrugated, col: 0x9c9fa2, rough: 0.7, age: 0.3 }); face(m, 0, L, LOW, TOP2); m.look({ col: 0x3b3e42, rough: 0.8 }); face(m, 5.3, 5.8, LOW, TOP2 - 0.4, 0.03) })
  side(m, [MAIN, DEEP], [0, DEEP], L => { m.look(GREY); face(m, 0, L, LOW, EDGE); m.look(RIB); for (const y of [65.6, 50.3]) near ? m.box(L / 2, y - 0.35, 0.35, L + 0.3, 0.7, 0.7, 'n') : face(m, 0, L, y - 0.35, y + 0.35, 0.2); if (!near) return
    m.look(DARK); for (const [u, y, w, h] of [[65.9, 70.1, 1.4, 1.8], [59.1, 68.9, 1.6, 2.2], [41.9, 70.5, 1.6, 1.4], [65.6, 53, 1.3, 1.6], [54.2, 55.5, 1.5, 1.6], [41.7, 55.5, 1.7, 1.4]] as const) face(m, 93.7 - u - w / 2, 93.7 - u + w / 2, y - h / 2, y + h / 2, 0.04)
    m.look({ tex: TEX.shutter, col: 0x74797f, rough: 0.6 }); for (const x of [31.4, 39.6]) face(m, x, x + 6, 69.4, 74.2, 0.05); m.look({ tex: TEX.shutter, col: 0x8b8f93, rough: 0.6, metal: 0.3 }); for (const x of [12, 30, 52]) face(m, x, x + 4.5, G0 - 0.6, G0 + 4, 0.05) })
  side(m, [0, DEEP], [0, 0], L => { ribbed(m, L - BAR, near ? [0.4, 8.1, 16, 24, 32, L - BAR - 0.4] : [], LOW, EDGE, near); m.look(TAN); face(m, L - BAR, L, BASE, EDGE, 0.05); m.look(WHITE); face(m, L - BAR, L, LOW, BASE, 0.18) })
})
