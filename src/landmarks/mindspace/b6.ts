// Building 6: round west nose, blue ribbons between white bands, tall glazed top storey between paired columns, flying canopy, brown stone portal.
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { words, wordsWidth } from '../../build/letters'
import { apron, curtain, each, face, grow, growBy, on, plinth, punched, ribbons, shelf, solar, span, spot, type P, type Ribbon } from './kit'
import { B6, G, PORTAL6, UNDERFOOT, type Draw } from './site'
const F = 27.4, R0 = 32.4, FH = 4.16, NR = 8, TOP = R0 + NR * FH, FAS = 73.6, ROOF = 75.5, CAN = 76.5, EDGE = 77.6 // measured: canopy edge 77.6 (one sight line); storeys published: ground + 9
/** The W nose is a round front; the map has five straight pieces. Drawn through the same corners with one more point between each two (at most 0.5 m outside the map). */
export const NOSE: P[] = B6.slice(0, 6).flatMap((p, i, q) => { if (i > 4) return [p]; const a = q[Math.max(0, i - 1)], b = q[i + 1], c = B6[Math.min(6, i + 2)]; return [p, [(-a[0] + 9 * p[0] + 9 * b[0] - c[0]) / 16, (-a[1] + 9 * p[1] + 9 * b[1] - c[1]) / 16] as P] })
export const b6: Draw = (m, ctx, near) => {
  const g = G(ctx), r: Ribbon = { fh: FH, sill: 1.05, head: 3, deep: 0.35, seed: 6, band: 0xdde2e6, glass: 0x33598c, mirror: 0.68, bay: 1.5 }, ring: readonly P[] = near ? [...NOSE, ...B6.slice(6)] : B6, E7 = ring.length - 3
  each(m, ring, s => {
    if (s.i === E7) { // E end: stacked blue glass with dark slab lines between white panels, brown stone foot
      const a = s.L * 0.24, b = s.L * 0.76; punched(m, near, s, R0, NR, { fh: FH, at: [a / 2], w: 1.1, h: 2.4, sill: 0.8, col: 0xdde2e6, seed: 61, to: ROOF }, 0, a); punched(m, near, s, R0, NR, { fh: FH, at: [(b + s.L) / 2], w: 1.1, h: 2.4, sill: 0.8, col: 0xdde2e6, seed: 62, to: ROOF }, b, s.L)
      curtain(m, near, s, R0, NR, FH, { tint: 0x33598c, mirror: 0.7, seed: 63, caps: 0x2b3540, z: 0.02 }, a, b); m.look({ col: 0xdde2e6, rough: 0.5 }); face(m, a, b, TOP, ROOF, 0); m.look({ tex: near ? TEX.granite_clad : 0, col: 0x74564a, rough: 0.5 }); face(m, 0, s.L, F - 4, R0, 0.05); return }
    if (s.i === E7 - 1) { // E end of the front, 11 m: dark glass with a white line at every storey beside a plain pier (owner's picture 18)
      const e = s.L - 11; ribbons(m, near, s, R0, NR, r, 0, e - 1.5); m.look({ tex: near ? TEX.acp_panel : 0, col: r.band, rough: 0.5, metal: 0.15, age: 0.3 }); face(m, e - 1.5, e, R0, TOP, 0.02); curtain(m, near, s, R0, NR, FH, { tint: 0x26323a, mirror: 0.6, seed: 67, caps: 0xe2e6e9, z: 0.02 }, e, s.L)
    } else ribbons(m, near, s, R0, NR, r); const q = span(s, 0), d = span(s, -1.1)
    // Ground storey: glass set back under the first band.
    m.glass(0x3c4c58, 0.45, 0.8, 64, { rooms: ROOMS.lobby, joints: 2, spandrel: 0.12 }); const e = span(s, -0.6); face(m, e[0], e[1], F, R0, -0.6, 0, 0, Math.max(1, Math.round(s.L / 1.6)), 1)
    // Tall top storey between paired columns, white fascia above.
    m.glass(0x4a7ab8, 0.7, 0.35, 65, { joints: 2, spandrel: 0.06 }); face(m, d[0], d[1], TOP, FAS, -1.1, 0, 0, Math.max(1, Math.round(s.L / 1.5)), 2); m.look({ tex: near ? TEX.acp_panel : 0, col: 0xe2e6e9, rough: 0.45, metal: 0.2, age: 0.25 }); face(m, q[0], q[1], FAS, ROOF, 0)
    if (!near) return; shelf(m, q, d, FAS, 0, -1.1, false); shelf(m, q, d, TOP, 0, -1.1, true); shelf(m, q, e, R0, 0, -0.6, false)
    m.look({ col: 0xb4bac0, rough: 0.4, metal: 0.4 }); const c = Math.max(1, Math.round(s.L / 12)) /* 11 to 13 m apart, one of 18 (owner's picture 18) */; for (let i = 0; i < c; i++) for (const o of [-0.55, 0.55]) m.box((i + 0.5) * s.L / c + o, TOP, -0.35, 0.5, FAS - TOP, 0.7, 'nbt')
  })
  plinth(m, ring, g, { y1: F, lip: near, col: 0x74675c }); if (near) { m.look({ tex: TEX.concrete, col: 0xa9a59b, rough: 0.9 }).cap(ring, ROOF - 0.4) }
  // Flying canopy: hangs 3.5 m out over the seen fronts, on short struts; its underside is slatted.
  const can = growBy(ring, s => s.i < E7 ? 3.5 : s.i === E7 ? 2 : 0.2); m.look({ col: 0xc3c9ce, rough: 0.4, metal: 0.1, age: 0.35 }).prism(can, CAN, EDGE, false); m.look({ col: 0x8d959c, rough: 0.6, age: 0.2 }).cap(can, CAN, false)
  // From the air (owner's picture 18): a brown-red rim round the roof, inside it a pale deck with two white plant rooms, green coolers and solar panels. Heights of the rooms: guess.
  m.look({ col: 0x8a5f55, rough: 0.8, age: 0.4 }).cap(can, EDGE); m.look({ tex: near ? TEX.concrete : 0, col: 0xb3aca2, rough: 0.9, age: 0.5 }).prism(grow(B6, -2.5), EDGE - 0.2, EDGE + 0.25)
  on(m, B6[5], B6[6], () => { const y = EDGE + 0.25; m.look({ tex: near ? TEX.plaster_stained : 0, col: 0xd9dada, rough: 0.8, age: 0.3 }).box(36, y, -17, 18, 4, 10, 'b').box(-4, y, -31, 27, 3.4, 7, 'b'); if (near) { m.look({ col: 0x5fa583, rough: 0.5, age: 0.4 }); for (const z of [-13.5, -20]) m.box(21.5, y, z, 6, 2.8, 5, 'b') } }); solar(m, near, spot(B6[5], B6[6], -24, -8), spot(B6[5], B6[6], 14, -8), 14, EDGE + 0.25)
  if (near) { m.look({ tex: PATTERN.slats, pitch: 0.5, fill: 0.5, col: 0x6e767d, rough: 0.5 }, BUCKET.CUT).cap(can, CAN - 0.05, false); each(m, ring, s => { m.look({ col: 0xaab1b7, rough: 0.4, metal: 0.4 }); const c = Math.max(1, Math.round(s.L / 6)); for (let i = 0; i < c; i++) m.box((i + 0.5) * s.L / c, ROOF - 0.05, -0.8, 0.35, CAN - ROOF + 0.1, 0.35, 'tb') }) }
  // "Qualcomm" on the fascia of the nose, as from the gate (photo mindspace_hyderabad.jpg): upper and lower case in plain letters, one by one along the curve.
  if (near) { const T = 'Qualcomm', H = 1.38, w = [...T].map(c => wordsWidth(c, H, 0.16) + 0.42), W = w.reduce((a, b) => a + b, 0), A = NOSE[6], M = NOSE[7], B = NOSE[8], l0 = Math.hypot(M[0] - A[0], M[1] - A[1]), l1 = Math.hypot(B[0] - M[0], B[1] - M[1]); let x = (l0 + l1 - W) / 2; for (const [i, c] of [...T].entries()) { const at = x + w[i] / 2; x += w[i]; on(m, at < l0 ? A : M, at < l0 ? M : B, () => { m.look({ col: 0x2c4fa0, rough: 0.4, glow: 0.7, age: 0 }); words(m, c, at < l0 ? at : at - l0, FAS + 0.28, 0.02, H, { w: 0.16, d: 0.16, mid: true }) }) } }
  // Brown stone portal: 20 m wide, its head three ribbons under the tall storey (owner's picture 18, measured along the front and by the ribbon rows). guess: the slope and the depth of its glass porch.
  on(m, B6[5], B6[6], () => { const { x, half, pier } = PORTAL6, w = half * 2, h = R0 + 5 * FH + 0.4, st = { tex: near ? TEX.granite_clad : 0, col: 0x7a5e54, rough: 0.45, age: 0.3 }; m.look(st); for (const e of [-1, 1]) m.box(x + e * (half - pier / 2), F - 2.5, 0.5, pier, h - F + 2.5, 2, 'nb'); m.box(x, h - 2.6, 0.5, w - 2 * pier, 2.6, 2, 'new'); m.glass(0x26323b, 0.55, 0.9, 66, { rooms: ROOMS.lobby, joints: 2, spandrel: 0.08 }); face(m, x - half + pier, x + half - pier, near ? F - 1 : F, h - 2.6, 0.12, 0, 0, 8, 6)
    if (near) { m.look({ col: 0x2c3034, rough: 0.5, metal: 0.4 }); for (const Y of [R0, R0 + FH, R0 + 2 * FH, R0 + 3 * FH]) m.box(x, Y, 0.2, w - 2 * pier, 0.16, 0.14); const a = half - pier - 0.2, y0 = 44.8, y1 = 42.2, z1 = 8.5; m.look({ col: 0xe3e6e4, rough: 0.35, age: 0.3 }).quad([x - a, y1, z1], [x + a, y1, z1], [x + a, y0, 0.3], [x - a, y0, 0.3]); m.look({ col: 0xc9cdcc, rough: 0.5 }).quad([x - a, y0 - 0.12, 0.3], [x + a, y0 - 0.12, 0.3], [x + a, y1 - 0.12, z1], [x - a, y1 - 0.12, z1])
      m.look({ col: 0xb9bdc0, rough: 0.4, metal: 0.5 }).box(x, y1 - 0.3, z1, 2 * a, 0.35, 0.14, ''); for (let i = 0; i <= 5; i++) { const X = x - a + 0.1 + (2 * a - 0.2) * i / 5; m.bar([X, y0 - 0.3, 0.3], [X, y1 - 0.3, z1], 0.09, 0.09, 4) } for (const e of [-1, 1]) m.bar([x + e * (a - 0.3), h - 2.8, 0.4], [x + e * (a - 0.3), y1 + 0.75, z1 - 2], 0.05, 0.05, 5)
      m.look({ tex: TEX.footpath_tile, col: 0xa9a196, rough: 0.8 }); apron(m, B6[5], B6[6], x - w / 2 - 1, x + w / 2 + 1, 0.2, 5.4, UNDERFOOT(ctx)) } })
}
