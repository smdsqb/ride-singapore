import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { along, block, DARK, E, face, I, N, on, OUTLINE, type P, PALE, PAR, type Piece, Q, rnd, S, STEEL, TOP, W, WHITE } from './frame'
/**
 * Roof, read off one aerial picture against the outline (+-1.5 m): the pale part stands a storey over the glass wings, whose tops are terraces. Along the north-west edge two plant houses
 * with blue sheet and solar roofs, along the court five green cooling towers, two grey ones, ducts between. guess: sizes of the small boxes, how deep the roof lies behind the parapet.
 */
export const A1 = along(E, N, 21), A2: P = [-260.4, 901.6], A3: P = [-255, 906], A4: P = [-323, 991], A5: P = [-291, 1020], A7 = along(Q, S, 22), A6: P = [A7[0] - 0.74 * 13.8, A7[1] - 0.674 * 13.8]
/** Floor of the terraces: the glass runs up a metre beyond it as their parapet. */
const FLOOR = 133.3, DECK = 135.3, BACK = 3.5, RIB = 57.5, L43 = Math.hypot(68, 85), B4 = along(A4, A3, -BACK, -BACK), B3 = along(A4, A3, RIB, -BACK), B2 = along(A4, A3, RIB), B5 = along(A5, A4, 0, -BACK)
/** Outline of the raised part. */
export const UPPER: readonly P[] = [W, N, A1, A2, A3, A4, A5, A6, A7, S]
const box = (m: Mesher, s0: number, s1: number, d0: number, d1: number, y0: number, y1: number, skip = 'b') => block(m, s0, s1, y0, y1, -d1, -d0, skip)
const steel = (m: Mesher, col = STEEL) => m.look({ col, rough: 0.45, metal: 0.7, age: 0.4 })
export const roof: Piece[] = [
  (m, _c, near) => {
    m.look({ tex: TEX.concrete, col: 0xb7b2a8, rough: 0.9, age: 0.6 }).cap(OUTLINE, FLOOR); m.look({ tex: TEX.concrete, col: 0xa7a59f, rough: 0.9, age: 0.7 }).cap([W, N, A1, A2, A3, B2, B3, B4, B5, A6, A7, S], DECK)
    const wall = (a: P, b: P, col: number, tex: number = TEX.acp_panel, y0 = FLOOR, y1 = PAR) => { m.look({ tex, col, rough: 0.6, age: 0.35 }); on(m, a, b, L => { face(m, 0, L, y0, y1, 0); if (near) block(m, 0, L, y1, y1 + 0.12, -0.35, 0.08, ''); if (near && y0 < DECK) m.quad([L, DECK, -0.3], [0, DECK, -0.3], [0, y1, -0.3], [L, y1, -0.3]) }) }
    wall(A2, A1, DARK); wall(A3, A2, 0x8a8781); wall(A7, A6, DARK); wall(A6, A5, DARK); wall(B2, A3, 0x8b7b6d, TEX.corrugated)
    // The cornice hangs 3.5 m out over the terrace; white curved arms carry it.
    for (const [a, b, L] of [[A5, A4, Math.hypot(32, 29) + BACK], [A4, A3, RIB]] as const) on(m, a, b, () => {
      const x0 = a === A4 ? -BACK : 0; m.look({ tex: TEX.acp_panel, col: 0x6d7276, rough: 0.6, age: 0.35 }); block(m, x0, L - (a === A5 ? BACK : 0), 137.2, PAR, -BACK, 0, near ? 'ew' : 'new'); m.look({ tex: TEX.plaster_clean, col: 0x6b6e70, rough: 0.8 }); face(m, a === A4 ? 0 : 0, L - (a === A5 ? BACK : 0), FLOOR, 137.2, -BACK + 0.02); if (!near) return
      m.look({ col: WHITE, rough: 0.5, age: 0.25 }); for (let x = 4; x < L - 3; x += 8.5) { const pts = [[-1.7, FLOOR], [-1.6, 135.2], [-1.15, 136.4], [-0.35, 137.2]] as const, w = [0.55, 0.5, 0.75, 1.5]; for (let i = 0; i < 3; i++) { const [z0, y0] = pts[i], [z1, y1] = pts[i + 1], p = w[i], q = w[i + 1]; m.quad([x - p, y0, z0 + 0.35], [x + p, y0, z0 + 0.35], [x + q, y1, z1 + 0.35], [x - q, y1, z1 + 0.35]).quad([x + p, y0, z0 + 0.35], [x + p, y0, z0], [x + q, y1, z1], [x + q, y1, z1 + 0.35]).quad([x - p, y0, z0], [x - p, y0, z0 + 0.35], [x - q, y1, z1 + 0.35], [x - q, y1, z1]) } }
    })
    // The glass goes on as parapet; a pale coping.
    if (near) for (const [a, b, x0, x1] of [[E, N, 0, 21], [I, E, 0, 112.7], [Q, I, 0, 45.3], [S, Q, 33, 55]] as const) on(m, a, b, () => { m.look({ tex: TEX.acp_panel, col: 0xb9bbb9, rough: 0.5, age: 0.3 }); block(m, x0, x1, TOP - 0.05, TOP + 0.1, -0.3, 0.06, 'ew'); m.quad([x1, FLOOR, -0.25], [x0, FLOOR, -0.25], [x0, TOP, -0.25], [x1, TOP, -0.25]) })
    // White wire screens on the edge of the raised part.
    if (near) { m.look({ tex: PATTERN.mesh, pitch: 0.5, fill: 0.2, col: 0xeef0ef, rough: 0.6 }, BUCKET.CUT); for (const [a, b] of [[A4, A3], [A5, A4], [A6, A5], [A3, A2]] as const) on(m, a, b, L => face(m, 0, L, PAR, PAR + 3.4, -0.5)); m.look({ col: 0xd9dcdb, rough: 0.5, metal: 0.3 }); for (const [a, b] of [[A4, A3], [A5, A4]] as const) on(m, a, b, L => { for (let x = 0; x <= L; x += 4.5) m.box(x, PAR, -0.55, 0.09, 3.4, 0.09, 'b') }) }
  },
  // plant houses, metres from the north corner along the north-west edge, depth from it
  (m, _c, near) => on(m, N, W, () => {
    for (const [s0, s1, d0, d1, y1, blue] of [[94, 150, 2, 28, 143.2, 0.3], [17, 46, 1.2, 15, 143, 0.12]] as const) {
      m.look({ tex: TEX.corrugated, col: blue > 0.2 ? 0x8b9aa6 : 0xb9c7d2, rough: 0.6, age: 0.3 }); box(m, s0, s1, d0, d1, DECK - 0.3, y1, 'bt'); m.look({ tex: TEX.corrugated, col: 0x66a9d8, rough: 0.55, age: 0.35 }); const h = 0.9, z0 = -d0 + 0.5, z1 = -d1 - 0.5
      m.quad([s0 - 0.5, y1, z0], [s1 + 0.5, y1, z0], [s1 + 0.5, y1 + h, z1], [s0 - 0.5, y1 + h, z1]); face(m, s0 - 0.5, s1 + 0.5, y1 - 0.25, y1, z0); m.look({ col: 0x9db9cb, rough: 0.6 }).quad([s1, y1, z1 + 0.5], [s0, y1, z1 + 0.5], [s0, y1 + h, z1 + 0.5], [s1, y1 + h, z1 + 0.5]).quad([s0, y1, z1 + 0.5], [s0, y1, z0], [s0, y1 + 0.01, z0], [s0, y1 + h, z1 + 0.5]).quad([s1, y1, z0], [s1, y1, z1 + 0.5], [s1, y1 + h, z1 + 0.5], [s1, y1 + 0.01, z0])
      const at = (d: number, s: number, up = 0.12): [number, number, number] => [s, y1 + h * (d - d0) / (d1 - d0) + up, -d]
      m.look({ col: 0x2b3440, rough: 0.25, metal: 0.2, age: 0.25 }); const rows = blue > 0.2 ? [[8, 13.5], [14.3, 17.5], [24, 26.6]] : [[1.6, 6.4], [9, 14]], cells = near ? (blue > 0.2 ? 5 : 3) : 1, P = (s1 - s0 - 3) / cells
      for (const [a, b] of rows) for (let k = 0; k < cells; k++) { const l = s0 + 1.5 + k * P, r = l + P - (near ? 0.7 : 0); m.quad(at(a, l), at(a, r), at(b, r), at(b, l)) }
      if (!near) continue; m.look({ col: 0xb9d4e6, rough: 0.5 }); for (const [a, b] of rows) for (const d of [a, (a + b) / 2, b]) m.quad(at(d - 0.06, s0 + 1.2, 0.16), at(d - 0.06, s1 - 1.2, 0.16), at(d + 0.06, s1 - 1.2, 0.16), at(d + 0.06, s0 + 1.2, 0.16))
      m.look({ col: 0x3a424a, rough: 0.7 }); for (let s = s0 + 4; s < s1 - 3; s += 7) m.quad([s + 2.4, DECK + 0.6, -d1 - 0.06], [s, DECK + 0.6, -d1 - 0.06], [s, y1 - 1.4, -d1 - 0.06], [s + 2.4, y1 - 1.4, -d1 - 0.06])
    }
  }),
  // cooling towers: five green, two grey; four fans each
  (m, _c, near) => on(m, N, W, () => {
    for (let k = 0; k < 7; k++) {
      const s = 81.5 + k * 9.3 - (k < 2 ? 1 : 0), g = k > 1, y = g ? 142.3 : 141.4, yb = y - 3, d0 = 30.6, d1 = 37.6; m.look({ tex: TEX.corrugated, col: g ? 0x7fb08c : 0x9da2a4, rough: 0.6, age: 0.5 }); box(m, s - 4, s + 4, d0, d1, yb, y, near ? 'b' : 'nb'); if (!near) continue
      steel(m); box(m, s - 4.1, s + 4.1, d0 - 0.1, d1 + 0.1, yb - 0.25, yb, ''); for (const a of [-3.7, 0, 3.7]) for (const d of [d0 + 0.3, d1 - 0.3]) box(m, s + a - 0.12, s + a + 0.12, d - 0.12, d + 0.12, DECK, yb, 'bt'); m.look({ tex: PATTERN.slats, pitch: 0.22, fill: 0.5, col: g ? 0x5f8a6b : 0x83888a, rough: 0.7 }, BUCKET.CUT); m.quad([s + 3.6, yb + 0.2, -d1 - 0.05], [s - 3.6, yb + 0.2, -d1 - 0.05], [s - 3.6, y - 1, -d1 - 0.05], [s + 3.6, y - 1, -d1 - 0.05])
      for (const [a, b] of [[-2, 1.8], [2, 1.8], [-2, 5.2], [2, 5.2]]) { m.look({ col: g ? 0xa9d0b2 : 0xc4c8c9, rough: 0.5 }); m.lathe(s + a, y, -(d0 + b), [[1.5, 0], [1.38, 0.55], [1.28, 0.55], [1.28, 0.12]], 10); m.look({ col: 0x24292c, rough: 0.9 }).quad([s + a - 1.1, y + 0.14, -(d0 + b) + 0.7], [s + a + 1.1, y + 0.14, -(d0 + b) + 0.7], [s + a + 1.1, y + 0.14, -(d0 + b) - 0.7], [s + a - 1.1, y + 0.14, -(d0 + b) - 0.7]) }
    }
  }),
  // boxes, ducts and shafts in the middle; stair heads; the short wing
  (m, _c, near) => {
    const grey = (c = 0xb9babb) => m.look({ tex: TEX.plaster_clean, col: c, rough: 0.8, age: 0.5 })
    on(m, N, W, () => {
      grey(0xaaa9a4); box(m, 52, 62, 14, 24, DECK, 141.4); box(m, 66, 74, 3, 9, DECK, 140.2); grey(); box(m, 8, 16, 20, 30, DECK, 140.6); box(m, 62, 72, 26, 33, DECK, 139.6); if (!near) return
      m.look({ col: 0x7c5749, rough: 0.7, age: 0.6 }); for (const [s, d] of [[60, 17], [66, 15], [68, 21], [74, 14], [76, 20], [82, 16]]) box(m, s - 2.6, s + 2.6, d - 1.3, d + 1.3, DECK + 0.4, DECK + 2.6)
      steel(m, 0xc3c7c9); for (const [s0, s1, d, w] of [[47, 92, 11.5, 1.2], [50, 88, 27.5, 1.4], [8, 48, 33, 1], [94, 146, 31, 0.9]]) box(m, s0, s1, d - w / 2, d + w / 2, DECK + 1.1, DECK + 2.2, ''); for (let i = 0; i < 9; i++) { const s = 48 + i * 5; box(m, s - 0.4, s + 0.4, 11.5, 27.5 - (i % 3) * 5, DECK + 1.3, DECK + 2, '') }
      m.look({ col: 0xd8dad7, rough: 0.6, age: 0.5 }); for (let i = 0; i < 16; i++) { const s = 49 + (i % 8) * 5.3 + rnd(i) * 2, d = 5 + (i >> 3) * 16 + rnd(i * 3) * 4; box(m, s, s + 1.6 + rnd(i * 7), d, d + 1.4, DECK, DECK + 1.5 + rnd(i * 5)) }
      m.look({ col: 0xeceeec, rough: 0.4 }); for (const [s, d] of [[11, 14], [13.6, 14], [16.2, 14]]) m.lathe(s, DECK, -d, [[1.1, 0], [1.1, 2.1], [0.4, 2.6], [0, 2.6]], 10)
    })
    on(m, W, S, () => {
      grey(); box(m, 30, 40, 12, 22, DECK, 141.6); box(m, 58, 70, 14, 24, DECK, 140.8); m.look({ tex: TEX.corrugated, col: 0x8cc0e4, rough: 0.5, age: 0.3 }); box(m, 78, 90, 9, 18, DECK, 140.6, 'bn'); if (!near) return
      steel(m, 0xc3c7c9); for (const [s0, s1, d] of [[24, 76, 9], [44, 88, 27]]) box(m, s0, s1, d - 0.7, d + 0.7, DECK + 1, DECK + 2.3, ''); m.look({ col: 0xd8dad7, rough: 0.6, age: 0.5 }); for (let i = 0; i < 12; i++) { const s = 8 + i * 6.6 + rnd(i * 9) * 2, d = 5 + rnd(i * 4) * 22; box(m, s, s + 1.4 + rnd(i) * 1.6, d, d + 1.5, DECK, DECK + 1.4 + rnd(i * 5) * 1.1) }
    })
  },
  // HCL's terrace on the court side: brown paving, white curved benches round planting, a round seat; the other half is bare
  (m, _c, near) => { if (!near) return; on(m, I, E, L => {
    m.look({ tex: TEX.paver_zigzag, col: 0xa58a6e, rough: 0.85, age: 0.4 }).quad([42, FLOOR + 0.05, -0.5], [L - 0.5, FLOOR + 0.05, -0.5], [L - 0.5, FLOOR + 0.05, -13.6], [42, FLOOR + 0.05, -13.6])
    for (const [s, d, r, k] of [[47, 7, 2.6, 1], [60, 5, 1.6, 0], [66, 9, 1.8, 0], [78, 7, 2.3, 0], [90, 5, 1.7, 0], [101, 8, 2, 0]]) { m.look({ col: 0xeeefec, rough: 0.4, age: 0.2 }); m.lathe(s, FLOOR + 0.05, -d, [[r, 0], [r + 0.08, 0.45], [r - 0.45, 0.45], [r - 0.45, 0.3]], 14); m.look({ tex: k ? TEX.paver_zigzag : TEX.lawn, col: k ? 0xb99b7c : 0x4d6b34, rough: 0.9 }); m.lathe(s, FLOOR + 0.05, -d, [[r - 0.4, 0.32], [0, k ? 0.33 : 0.75]], 10) }
  }) },
]
