import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { words } from '../../build/letters'
import { face, FR, gnd, inFrame, ledge, low, near, on, type P, PH, type Piece, rnd } from './frame'
/**
 * Phenom's building (Blueprint 23 Nordwest): five basements, ground, ten storeys. Seen: the roof with a deep well behind its parapet, the long north-east side with level bands and short coloured strips,
 * the north end in two dark boxes with upright fins. guess: the south-west side, the ground floor and the entrance, which no picture shows.
 */
export const PY = 70, PF = 3.95, PB = PY - 10 * PF - 1.2
const bands = (m: Mesher, L: number, g: number, seed: number, strips: boolean) => {
  m.glass(0x4b6f75, 0.5, 0.55, seed, { spandrel: 0.36, joints: near() ? 1 : 3 }); face(m, 0, L, g, PY - 1.2, 0, 0, (g - PB) / PF, L / 1.5, (PY - 1.2 - PB) / PF)
  for (let k = 0; k <= 10; k++) { const y = PB + k * PF - 1.1; if (y < g) continue; m.look({ tex: TEX.acp_panel, col: k & 1 ? 0xb9b7b0 : 0xa7a5a0, rough: 0.55, age: 0.35, bump: 0.5 }); if (near()) ledge(m, 0, L, y, 1.35, 0, 0.35, true); else if (k & 1) face(m, 0, L, y, y + 1.35, 0.3) }
  if (!strips) return
  // blank pale top storey with a few small openings (picture 21)
  m.look({ tex: TEX.acp_panel, col: 0xb4b4b1, rough: 0.6, age: 0.4, bump: 0.4 }); if (near()) ledge(m, 0, L, PY - 6.1, 6, 0, 0.42); else face(m, 0, L, PY - 6.1, PY - 0.1, 0.42)
  if (near()) { m.look({ col: 0x24282b, rough: 0.7 }); for (const [t, w, y] of [[0.09, 1.1, 2.6], [0.2, 3.6, 4.6], [0.36, 1.6, 2.2], [0.44, 0.9, 4.4], [0.63, 1.2, 2.8], [0.82, 1.1, 4.2]] as const) face(m, L * (1 - t), L * (1 - t) + w, PY - y - 0.9, PY - y, 0.44); m.look({ col: 0x8d8e8c, rough: 0.7 }); for (let i = 1; i < 12; i++) face(m, L * i / 12 - 0.04, L * i / 12 + 0.04, PY - 6.1, PY - 1.2, 0.43) }
  const C = [0xe0a92e, 0x2f8f93, 0xb5533a, 0xe0a92e, 0x2f8f93, 0xb0483a]; for (let i = 0; i < 24; i++) { const k = 1 + i % 8, s = (L - 6) / 3, x = 3 + (Math.floor(i / 8) + rnd(i * 3.7 + seed) * 0.6) * s, w = Math.min(5 + rnd(i * 1.9) * 6, s * 0.39), y = PB + k * PF + 0.35; if (!near() && i % 4) continue; m.look({ col: C[i % 6], rough: 0.5, age: 0.2 }); if (near()) ledge(m, x, x + w, y, 0.75, 0.3, 0.55, true); else face(m, x, x + w, y, y + 0.9, 0.36) }
}
const phenom: Piece = (m, ctx) => {
  const [NW, NE, SE, SW] = PH, g = low(ctx, null, PH) - 0.6, len = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  on(m, SE, NE, L => bands(m, L, g, 81, true)); on(m, NW, SW, L => bands(m, L, g, 85, true)); on(m, SW, SE, L => bands(m, L, g, 87, false))
  // north end: two dark boxes, the western one stands forward
  on(m, NE, NW, L => {
    const M = L * 0.52, box = (a: number, b: number, z: number, y0: number, y1: number, s: number) => { m.glass(0x26353a, 0.6, 0.55, s, { spandrel: 0.25, joints: 1 }); face(m, a, b, y0, y1, z, 0, (y0 - PB) / PF, (b - a) / 1.5, (y1 - PB) / PF); m.look({ col: 0x2b2f33, rough: 0.6, metal: 0.2 }); if (z) for (const x of [a, b]) m.quad([x, y0, x === a ? 0 : z], [x, y0, x === a ? z : 0], [x, y1, x === a ? z : 0], [x, y1, x === a ? 0 : z]); const n = near() ? Math.round((b - a) / 1.5) : 3; for (let i = 0; i <= n; i++) m.box(a + (b - a) * i / n, y0, z + 0.3, 0.2, y1 - y0, 0.6, near() ? 'nb' : 'nbtew'); m.box((a + b) / 2, y0 - 0.5, z / 2 + 0.3, b - a + 0.4, 0.5, z + 0.6, 'n') }
    box(0, M, 0, PB + PF, PY - 1.4, 91); box(M, L, 2.2, PB + PF * 2, PY + 0.6, 93); m.glass(0x5b8a8e, 0.35, 0.95, 95, { spandrel: 0.1, joints: 2, rooms: 3 }); face(m, 0, L, g, PB + PF * 2, -0.02, 0, 0, L / 2, (PB + PF * 2 - g) / 4.5)
    if (near()) m.look({ col: 0x8b8f91, rough: 0.5, metal: 0.3 }).box(L * 0.36, gnd(ctx, null, NE[0], NE[1]) + 4.2, 3, 12, 0.5, 6); m.look({ col: 0xf2f4f2, rough: 0.4, glow: 0.9, age: 0 }); if (near()) words(m, 'phenom', L * 0.16, PY - 4.4, 0.7, 2, { d: 0.15 })
  })
  // roof well behind a deep white parapet
  const at = (u: number, t: number): P => len(len(NW, SW, u), len(NE, SE, u), t), inn: P[] = [at(0.12, 0.2), at(0.12, 0.5), at(0.88, 0.5), at(0.88, 0.2)]; m.look({ tex: TEX.acp_panel, col: 0xe3e2dc, rough: 0.6, age: 0.4, bump: 0.4 })
  for (let i = 0; i < 4; i++) { const j = (i + 3) % 4, a = PH[i], b = PH[j], d = inn[i], e = inn[j]; m.quad([a[0], PY, a[1]], [b[0], PY, b[1]], [e[0], PY, e[1]], [d[0], PY, d[1]]); m.quad([a[0], PY - 1.2, a[1]], [b[0], PY - 1.2, b[1]], [b[0], PY, b[1]], [a[0], PY, a[1]]); m.quad([e[0], PY - 4.5, e[1]], [d[0], PY - 4.5, d[1]], [d[0], PY, d[1]], [e[0], PY, e[1]]) }
  m.look({ tex: TEX.concrete, col: 0xc3c2bc, rough: 0.9 }).cap(inn, PY - 4.5)
}
const phenomRoof: Piece = m => {
  const at = (s: number, t: number): P => { const a = [PH[0][0] + (PH[3][0] - PH[0][0]) * s, PH[0][1] + (PH[3][1] - PH[0][1]) * s], b = [PH[1][0] + (PH[2][0] - PH[1][0]) * s, PH[1][1] + (PH[2][1] - PH[1][1]) * s]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] }, box = (s: number, t: number, w: number, h: number, d: number) => { const p = at(s, t); m.push().move(p[0], PY - 4.5, p[1]).turn(130); m.box(0, 0, 0, w, h, d, 'b'); m.pop() }
  // white plant rooms in a row along the north-east edge, ducts beside them, a ladder frame and a few units in the well
  const up = (s: number, t: number, w: number, h: number, d: number) => { const p = at(s, t); m.push().move(p[0], PY, p[1]).turn(130); m.box(0, 0, 0, w, h, d, 'b'); m.pop() }
  m.look({ tex: TEX.plaster_clean, col: 0xe2e2de, rough: 0.75, age: 0.4 }); up(0.2, 0.74, 15, 2.6, 8.5); up(0.4, 0.72, 11, 1.7, 8); up(0.62, 0.74, 24, 2.9, 9); up(0.86, 0.74, 12, 2.2, 8); m.look({ tex: TEX.corrugated, col: 0xc9ccca, rough: 0.6, age: 0.4 }); up(0.31, 0.78, 4, 2.2, 3.4); up(0.49, 0.6, 5, 1.4, 2.6); up(0.77, 0.6, 4, 1.8, 3)
  m.look({ col: 0xc3c6c5, rough: 0.6, age: 0.4 }); for (let i = 0; i < 9; i++) box(0.36 + i * 0.022, 0.45, 0.5, 4.1, 2.6); m.look({ col: 0xaeb2b0, rough: 0.6, age: 0.4 }); for (let i = 0; i < 4; i++) box(0.62 + i * 0.06, 0.32, 3.6, 2.2, 2.4)
}
/**
 * Unfinished concrete tower south of Shilpa Layout Road (survey no. 47). Name and owner were not found. Counted on its south face in the owner's aerial picture: 20 slab edges over an open ground storey of double height, eight bays;
 * two belts of blue scaffold net and one at the roof edge. Position and size come from the same picture and are good to about 5 m; no map shows it.
 */
export const FY = 125, FS = 4.1, FN = 20, FT = FY - FN * FS
/** Plan: L with the north-west corner left out. */
export const FPLAN: readonly P[] = [[0, 0], [0, -107], [-72, -107], [-72, -47], [-93, -47], [-93, 0]]
const edge = (i: number): readonly [P, P] => [FPLAN[i], FPLAN[(i + 1) % FPLAN.length]]
const slabs = (from: number, to: number, first: boolean): Piece => (m, ctx) => inFrame(m, FR, () => {
  const con = () => m.look({ tex: TEX.concrete, col: 0xaaa79f, rough: 0.9, age: 0.7 }), g = low(ctx, FR, FPLAN) - 0.6
  // dark core 7 m behind the edge: from outside the open storeys read as shadow
  if (first) { m.look({ tex: TEX.concrete, col: 0x55534f, rough: 0.95, age: 0.6 }); m.wall([[-7, -7], [-7, -100], [-65, -100], [-65, -40], [-86, -40], [-86, -7]], g, FY - 0.4, true) }
  for (let i = 0; i < FPLAN.length; i++) { const [a, b] = edge(i); on(m, a, b, L => {
    con(); if (!near()) { if (first) for (let k = 0; k <= FN; k += 2) face(m, 0, L, FT + k * FS - 1.1, FT + k * FS + 0.6, 0); return }
    for (let k = from; k < to; k++) { const y = FT + k * FS; face(m, 0, L, y - 0.75, y, 0); m.quad([0, y - 0.75, -7], [L, y - 0.75, -7], [L, y - 0.75, 0], [0, y - 0.75, 0]); if (k < FN) m.quad([0, y, 0], [L, y, 0], [L, y, -7], [0, y, -7]) }
  }) }
})
const columns: Piece = (m, ctx) => inFrame(m, FR, () => {
  const g = low(ctx, FR, FPLAN) - 0.6, n = near(); for (let i = 0; i < FPLAN.length; i++) { const [a, b] = edge(i); on(m, a, b, L => { const k = Math.max(2, Math.round(L / 11.6)); m.look({ tex: TEX.concrete, col: 0xb5b2aa, rough: 0.9, age: 0.6 }); for (let j = 0; j <= k; j++) m.box(0.8 + (L - 1.6) * j / k, g, -1.6, j % k ? 1.1 : 1.9, FY - g - 0.5, 1.1, n ? 'nbt' : 'nbtew') }) }
})
const top: Piece = m => inFrame(m, FR, () => {
  const con = (c: number) => m.look({ tex: TEX.concrete, col: c, rough: 0.9, age: 0.7 }); con(0xb4b1a9).cap([...FPLAN], FY)
  con(0xa7a49c); for (const [x, z, w, d, h] of [[-40, -66, 21, 13, 5.4], [-34, -36, 24, 12, 4.6], [-52, -84, 9, 7, 3.4], [-16, -54, 7, 7, 3.2]]) m.box(x, FY, z, w, h, d, 'b')
  if (near()) m.look({ tex: TEX.tarpaulin, col: 0x8fb8d6, rough: 0.7 }).box(-49, FY, -60, 7, 4, 9, 'b').box(-20, FY, -38, 5, 3, 7, 'b')
  const net = (y: number, h: number, o: number) => { for (let i = 0; i < FPLAN.length; i++) { const [a, b] = edge(i); on(m, a, b, L => { m.look(near() ? { tex: PATTERN.net, pitch: 0.12, fill: 0.7, col: 0x5a7fa3, rough: 0.9 } : { col: 0x6d8494, rough: 0.9 }, near() ? BUCKET.CUT : BUCKET.SOLID); for (const s of near() ? [0, 1] : [0]) { const p = [[0, y, 0.1], [L, y, 0.1], [L, y + h, o], [0, y + h, o]] as const; if (s) m.quad(p[1], p[0], p[3], p[2]); else m.quad(p[0], p[1], p[2], p[3]) } }) } }
  net(FT + 14 * FS - 0.8, 1.9, 2.6); net(FT + 0.3, 1.9, 2.6); net(FY - 1.6, 2.8, 0.15)
  if (near()) { on(m, FPLAN[5], FPLAN[0], L => { m.glass(0x3b7f72, 0.55, 0, 7, { spandrel: 0.3, joints: 2 }); face(m, L * 0.79, L * 0.94, FT + 3 * FS + 0.1, FT + 4 * FS - 0.8, 0.12, 0, 0, 9, 1) }); m.look({ col: 0x9a958b, rough: 0.8 }); for (let i = 0; i < FPLAN.length; i++) { const [a, b] = edge(i); on(m, a, b, L => { for (let x = 1; x < L; x += 6) m.box(x, FY, -0.4, 0.09, 1.1, 0.09, 'b') }) } }
})
export const PHENOM: readonly Piece[] = [phenom], PHENOMROOF: readonly Piece[] = [phenomRoof], CONCRETE: readonly Piece[] = [slabs(0, 10, true), slabs(10, 21, false), columns, top]
