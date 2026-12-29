// Edge of the plot: entrance board and gate wall at the W drive, granite planter wall along the footpath, black fence and pillar at the N gate of the park, wall with grilles and gatehouse towards Huda Techno Enclave Road.
// Seen on KartaView 2081426 (17 Feb 2020) frames 11, 12, 23 to 25 and on the panorama of Jan 2025 (dossier, section 5). What grows there is real plants: data/dossier/clear/westin.json.
// guess: places to about 3 m, set beside the drives as they are baked (the real entrance lies about 10 m further W); sizes by eye.
import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { textWidth, letters } from '../../build/letters'
import { COL, face, on, type P } from './frame'
import { name } from './porch'
import { LINES } from './telugu'
const gr = (ctx: Ctx, p: P) => ctx.ground.base(p[0], p[1]), mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
/** Black board on two posts, faces W-SW, towards those who come from the N circle. */
export const BOARD = { at: [-189.6, -440.6] as P, n: [-0.87, 0.5] as P, w: 1.9, h: 2.3, low: 0.75 }
export const boardEnds = (): [P, P] => { const { at, n, w } = BOARD; return [[at[0] - n[1] * w / 2, at[1] + n[0] * w / 2], [at[0] + n[1] * w / 2, at[1] - n[0] * w / 2]] }
const board = (m: Mesher, ctx: Ctx, f: (g: number) => void) => { const { at, n } = BOARD; m.push().move(at[0], 0, at[1]).turn(Math.atan2(-n[0], n[1]) * 180 / Math.PI); f(gr(ctx, at)); m.pop() }
export const GATEWALL: readonly [P, P] = [[-188.6, -443.2], [-187.7, -446.7]]
/** Planter wall, W to E, and the fence from its end to the pillar. */
export const PLANTER: readonly P[] = [[-185.2, -436.7], [-176, -435.6], [-160, -433.75], [-144, -432], [-128, -430.3], [-112, -428.75], [-102.4, -427.9]]
export const FENCE: readonly [P, P] = [[-102.2, -428.4], [-98.7, -433]], PILLAR: P = [-98.4, -433.4]
/** Wall towards Huda Techno Enclave Road, S to N, on the strip between the back lane and the road; five bays, the 2nd and 4th are grilles. */
export const EASTWALL: readonly [P, P] = [[-73.6, -460], [-70.6, -478]], HOUSE = { at: [-75, -457.6] as P, w: 2.4, d: 2.2, h: 2.75 }
export function street(m: Mesher, ctx: Ctx) {
  board(m, ctx, g => { const { w, h, low } = BOARD; m.look({ col: 0x17181a, rough: 0.45, metal: 0.2, age: 0.3 }).box(0, g + low, 0, w, h, 0.12, ''); m.look({ col: 0x2a2c2e, rough: 0.5, metal: 0.4 }); for (const x of [-0.68, 0.68]) m.box(x, g - 0.4, -0.01, 0.09, low + 0.45, 0.07, 'bt') })
  // gate wall: beige, 3.4 m, with a coping; the lattice gate stands open against it
  { const [a, b] = GATEWALL, g = Math.min(gr(ctx, a), gr(ctx, b)); on(m, a, b, L => { m.look({ tex: TEX.plaster_clean, col: COL.render, rough: 0.9, age: 0.55 }).box(L / 2, g - 0.4, 0, L, 3.8, 0.45, 'b'); m.look({ tex: TEX.plaster_clean, col: COL.ledge, rough: 0.9, age: 0.6 }).box(L / 2, g + 3.4, 0, L + 0.12, 0.12, 0.57, '') })
    on(m, b, a, L => { m.look({ col: 0x26282a, rough: 0.5, metal: 0.5 }); for (const y of [0.15, 1.1, 2.15]) m.box(L / 2, g + y, 0.42, L - 0.1, 0.05, 0.04, ''); for (const x of [0.08, L / 2, L - 0.08]) m.box(x, g + 0.15, 0.42, 0.05, 2.05, 0.05, 'b'); m.look({ tex: PATTERN.mesh, pitch: 0.12, fill: 0.2, col: 0x26282a, rough: 0.5 }, BUCKET.CUT); const y0 = g + 0.17, y1 = g + 2.15; m.quad([0.08, y0, 0.42], [L - 0.08, y0, 0.42], [L - 0.08, y1, 0.42], [0.08, y1, 0.42]) }) }
  // planter wall: grey granite, follows the slope of the footpath
  for (let i = 0; i + 1 < PLANTER.length; i++) { const n = i === 0 ? 2 : 4; for (let k = 0; k < n; k++) { const a = mix(PLANTER[i], PLANTER[i + 1], k / n), b = mix(PLANTER[i], PLANTER[i + 1], (k + 1) / n), ya = gr(ctx, a), yb = gr(ctx, b), t = 0.15, c = 0.19; on(m, a, b, L => {
    m.look({ tex: TEX.granite_clad, col: 0x8d8c89, rough: 0.55, age: 0.55 }); m.quad([0, ya - 0.3, t], [L, yb - 0.3, t], [L, yb + 0.5, t], [0, ya + 0.5, t], 0, 0, L, 0.8).quad([L, yb - 0.3, -t], [0, ya - 0.3, -t], [0, ya + 0.5, -t], [L, yb + 0.5, -t], 0, 0, L, 0.8)
    m.look({ tex: TEX.granite_clad, col: 0x9b9a96, rough: 0.45, age: 0.5 }); m.quad([0, ya + 0.56, c], [L, yb + 0.56, c], [L, yb + 0.56, -c], [0, ya + 0.56, -c], 0, 0, L, 0.4).quad([0, ya + 0.49, c], [L, yb + 0.49, c], [L, yb + 0.56, c], [0, ya + 0.56, c]).quad([L, yb + 0.49, -c], [0, ya + 0.49, -c], [0, ya + 0.56, -c], [L, yb + 0.56, -c]) }) } }
  for (const p of [PLANTER[0], PLANTER[PLANTER.length - 1]]) m.look({ tex: TEX.granite_clad, col: 0x8d8c89, rough: 0.5, age: 0.5 }).box(p[0], gr(ctx, p) - 0.4, p[1], 0.42, 1.12, 0.42, 'b')
  // black square lattice and the beige pillar at the N gate of the park
  { const [a, b] = FENCE, ya = gr(ctx, a), yb = gr(ctx, b); on(m, a, b, L => { m.look({ col: 0x1b1c1e, rough: 0.5, metal: 0.4 }); for (let i = 0; i <= 3; i++) { const t = i / 3; m.box(0.03 + (L - 0.06) * t, ya + (yb - ya) * t - 0.2, 0, 0.07, 2.6, 0.07, 'b') } for (const h of [0.12, 2.3]) m.bar([0, ya + h, 0], [L, yb + h, 0], 0.03, 0.03, 4); m.look({ tex: PATTERN.mesh, pitch: 0.16, fill: 0.24, col: 0x1b1c1e, rough: 0.5 }, BUCKET.CUT); m.quad([0, ya + 0.14, 0], [L, yb + 0.14, 0], [L, yb + 2.3, 0], [0, ya + 2.3, 0]) })
    const g = gr(ctx, PILLAR); m.look({ tex: TEX.plaster_clean, col: COL.render, rough: 0.9, age: 0.5 }).box(PILLAR[0], g - 0.4, PILLAR[1], 0.64, 3.35, 0.64, 'b'); m.look({ tex: TEX.plaster_clean, col: COL.ledge, rough: 0.9, age: 0.6 }).box(PILLAR[0], g + 2.95, PILLAR[1], 0.84, 0.14, 0.84, '') }
}
/** Wall with pillars and grilles on the E side, and the small gatehouse at its S end. */
export function eastEdge(m: Mesher, ctx: Ctx) {
  const [a, b] = EASTWALL, wall = () => m.look({ tex: TEX.plaster_stained, col: 0xa9886a, rough: 0.9, age: 0.55 }), n = 5
  on(m, a, b, L => { const w = L / n, y = (i: number) => gr(ctx, mix(a, b, i / n)), pil = (i: number) => Math.min(L - 0.25, Math.max(0.25, i * w))
    for (let i = 0; i <= n; i++) { const g = y(i); wall().box(pil(i), g - 0.5, 0, 0.5, 3.4, 0.5, 'b'); m.look({ tex: TEX.plaster_clean, col: 0xc4a88a, rough: 0.9, age: 0.6 }).box(pil(i), g + 2.9, 0, 0.64, 0.12, 0.64, '') }
    for (let i = 0; i < n; i++) { const g = Math.max(y(i), y(i + 1)), p = pil(i) + 0.25, q = pil(i + 1) - 0.25, c = (p + q) / 2, W = q - p; if (i % 2 === 0) { wall().box(c, g - 0.7, 0, W, 3.25, 0.24, 'ewb'); m.look({ tex: TEX.plaster_clean, col: 0xc4a88a, rough: 0.9, age: 0.6 }).box(c, g + 2.55, 0, W, 0.09, 0.34, 'ew'); continue }
      wall().box(c, g - 0.7, 0, W, 1.4, 0.24, 'ewb'); m.look({ col: 0x202224, rough: 0.5, metal: 0.4 }); for (const h of [0.78, 1.6, 2.45]) m.box(c, g + h, 0, W, 0.05, 0.05, 'ew'); m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.16, col: 0x202224, rough: 0.5 }, BUCKET.CUT); face(m, p, q, g + 0.7, g + 2.6, 0, 0, 0, W, 1.9) } })
  const { at, w, d, h } = HOUSE, g = gr(ctx, at); m.push().move(at[0], 0, at[1]).turn(81); m.look({ tex: TEX.plaster_clean, col: COL.render, rough: 0.9, age: 0.5 }).box(0, g - 0.5, 0, w, h + 0.5, d, 'b'); m.look({ tex: TEX.plaster_clean, col: COL.ledge, rough: 0.9, age: 0.6 }).box(0, g + h, 0, w + 0.5, 0.16, d + 0.5, '')
  // small window in a blue frame to the road, lantern beside it, door on the S side
  m.push().turn(180)
  m.look({ col: 0x2f5f97, rough: 0.5 }).box(0, g + 1.05, d / 2 + 0.02, 1.1, 1, 0.06, 'n'); m.glass(0x4a5a60, 0.35, 0.95, 3, { rooms: ROOMS.lobby, spandrel: 0, joints: 0 }); face(m, -0.46, 0.46, g + 1.14, g + 1.96, d / 2 + 0.06, 0, 0, 1, 1)
  m.look({ col: 0x26282a, rough: 0.5, metal: 0.4 }).box(-0.85, g + 1.62, d / 2 + 0.1, 0.05, 0.05, 0.2, ''); m.look({ col: 0xfff0cc, rough: 0.4, glow: 0.95, age: 0 }).box(-0.85, g + 1.7, d / 2 + 0.16, 0.16, 0.26, 0.16, ''); m.pop()
  m.look({ col: 0x5a4636, rough: 0.7 }).quad([w / 2 + 0.02, g + 0.05, 0.42], [w / 2 + 0.02, g + 0.05, -0.42], [w / 2 + 0.02, g + 2.1, -0.42], [w / 2 + 0.02, g + 2.1, 0.42]); m.pop()
}
/** What is written on the board: name, two small lines, and the three lines in Telugu. Shares of the board as in frame 11. */
export function boardText(m: Mesher, ctx: Ctx) {
  board(m, ctx, g => { const { w, h, low } = BOARD, z = 0.065, y = (t: number) => g + low + h * (1 - t); m.look({ col: 0xf1f0ea, rough: 0.5, glow: 0.35, age: 0.1 }); name(m, 0, y(0.3), z, w * 0.84, 0.012)
    for (const [s, t, k] of [['HYDERABAD', 0.385, 0.42], ['MINDSPACE', 0.455, 0.38]] as const) { const q = 0.1, r = w * k / textWidth(s, q); letters(m, s, 0, y(t), z, q * r, 0.012, 0.17) }
    for (const [i, [t, hh]] of ([[0.675, 0.225], [0.755, 0.135], [0.835, 0.135]] as const).entries()) { const [W, , p, tr] = LINES[i], k = hh / 245, v = Array.from({ length: p.length / 2 }, (_, j) => m.v((p[j * 2] - W / 2) * k, y(t) + p[j * 2 + 1] * k, z + 0.012, 0, 0, 1, 0, 0)); for (let j = 0; j < tr.length; j += 3) m.tri(v[tr[j]], v[tr[j + 1]], v[tr[j + 2]]) } })
}
