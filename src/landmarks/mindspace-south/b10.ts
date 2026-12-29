// Building 10: white panel walls, 8 window rows on the SE side, a louvred blue glass box at the S corner, one dark side.
// Dossier section 5 (street panoramas, looked at for facts only) and the way's outline; roof y 72 from the 2023 raster (+-6 m) and 11 storeys. The dossier calls the rows blue ribbons; the floors under them are a guess.
import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { curtain, face, louvres, on, plant, plinth, punched, ribbons, roof, sides, spot, type Side } from '../mindspace/kit'
import { B10, G, type Draw } from './site'
import { boxOn, course, ventPanels, volume, type Look } from './own'
const TOP = 72.4, FH = 4, Y0 = 36.6 // the 8 counted rows end under the parapet: 36.6 + 8 x 4 = 68.6
const wh = (near: boolean): Look => ({ tex: near ? TEX.acp_panel : 0, col: 0xcdd3da, rough: 0.5, metal: 0.1, age: 0.4 })
const set = (ctx: Ctx) => ({ S: sides(B10), low: Math.min(...B10.map(p => ctx.ground.base(p[0], p[1]))) - 1.5 })
/** Eight ribbon rows between white panel bands, the wall below them closed. */
const rows = (m: Mesher, near: boolean, s: Side, a: number, b: number, seed: number) => ribbons(m, near, s, Y0, 8, { fh: FH, sill: 1.05, head: 2.95, deep: 0.25, band: 0xcdd3da, glass: 0x24568a, mirror: 0.48, lit: 0.4, seed, bay: 1.3, from: Y0, to: TOP }, a, b)
/** Parking and service floors under the rows: white panels with two lines of louvred openings. guess */
const base = (m: Mesher, near: boolean, s: Side, a: number, b: number, low: number) => { m.look(wh(near)); face(m, a - 1.2, b + 1.2, low, Y0, 0); const n = Math.max(2, Math.round((b - a) / 9)); if (near) for (let i = 0; i < n; i++) ventPanels(m, near, a + (b - a) * (i + 0.12) / n, a + (b - a) * (i + 0.88) / n, 27.4, 2, 4, 1.9) }
const box: Draw = (m, ctx, near) => {
  // Glass box at the corner of the road front (side 2) and the SE wall (side 3), behind level louvre blades.
  const { S, low } = set(ctx), F = S[2], E = S[3], w = 13, bl = (a: number, b: number) => { if (near) louvres(m, near, a, b, 33.5, TOP - 3, { col: 0xc6ccd1, dark: 0x1e4166, pitch: 0.75, fh: FH, z: 0.5 }) }
  on(m, F.A, F.B, l => { curtain(m, near, F, 32.6, 9, 4.1, { tint: 0x24568a, mirror: 0.48, lit: 0.4, seed: 301, bay: 1.4, joints: 1, spandrel: 0.12, z: 0.3, caps: 0xc3ccd3 }, l - w, l + 0.3); bl(l - w * 0.55, l - 0.4); m.look(wh(near)); face(m, l - w, l + 0.3, low, 32.6, 0.3); face(m, l - w, l + 0.3, 69.5, TOP + 0.8, 0.3); m.quad([l - w, low, 0], [l - w, low, 0.3], [l - w, TOP + 0.8, 0.3], [l - w, TOP + 0.8, 0]); rows(m, near, F, 1.6, l - w - 1.2, 302); m.look(wh(near)); face(m, 0, 1.6, low, TOP); face(m, l - w - 1.2, l - w, low, TOP); base(m, near, F, 2.5, l - w - 2, low) })
  on(m, E.A, E.B, l => { curtain(m, near, E, 32.6, 9, 4.1, { tint: 0x24568a, mirror: 0.48, lit: 0.4, seed: 303, bay: 1.4, joints: 1, spandrel: 0.12, z: 0.3, caps: 0xc3ccd3 }, -0.3, 9); bl(0.4, 5.2); m.look(wh(near)); face(m, -0.3, 9, low, 32.6, 0.3); face(m, -0.3, 9, 69.5, TOP + 0.8, 0.3); m.quad([9, low, 0.3], [9, low, 0], [9, TOP + 0.8, 0], [9, TOP + 0.8, 0.3]); rows(m, near, E, 10.4, l - 2, 304); m.look(wh(near)); face(m, 9, 10.4, low, TOP); face(m, l - 2, l, low, TOP); base(m, near, E, 11, l - 3, low); if (near) { course(m, 9, l, Y0 - 0.3); course(m, 9, l, TOP - 1.4) } })
}
const rest: Draw = (m, ctx, near) => {
  const { S, low } = set(ctx), dark: Look = { tex: near ? TEX.acp_panel : 0, col: 0x4d525a, rough: 0.55, metal: 0.2, age: 0.35 }
  on(m, S[0].A, S[0].B, l => { rows(m, near, S[0], 2, l - 2, 305); m.look(wh(near)); face(m, 0, 2, low, TOP); face(m, l - 2, l, low, TOP); base(m, near, S[0], 3, l - 3, low); if (near) { course(m, 0, l, Y0 - 0.3); course(m, 0, l, TOP - 1.4) } })
  on(m, S[1].A, S[1].B, l => { m.look(wh(near)); face(m, 0, l, low, TOP) })
  on(m, S[5].A, S[5].B, l => { m.look(dark); face(m, 0, l, low, TOP); m.glass(0x1d2c3c, 0.6, 0.35, 306, { joints: 2, spandrel: 0.35 }); for (const x of [6, 17, 28]) face(m, x, x + 7, Y0, TOP - 2, 0.03, 0, 0, 5, 9) })
  on(m, S[4].A, S[4].B, l => punched(m, near, S[4], Y0, 8, { fh: FH, at: Array.from({ length: 17 }, (_, i) => 4 + i * 4.7), w: 1.6, h: 1.6, sill: 1.1, col: 0xcfd2d3, tex: near ? TEX.plaster_stained : 0, from: low, to: TOP, seed: 307 }, 0, l)) // guess: back wall
  // Stair tower at the notch, a storey higher.
  const t = boxOn(S[1], 0.5, S[1].L - 0.5, 0.6, -7); volume(m, near, t, TOP + 3.4, { 0: s => { m.look(dark); face(m, 0, s.L, low, TOP + 3.4) }, 1: s => { m.look(dark); face(m, 0, s.L, low, TOP + 3.4) }, 2: s => { m.look(dark); face(m, 0, s.L, TOP - 1, TOP + 3.4) }, 3: s => { m.look(dark); face(m, 0, s.L, low, TOP + 3.4) } })
  roof(m, near, B10, TOP, { cope: 0xc9ccce }); if (near) plinth(m, B10, G(ctx), { h: 0.6, out: 0.08 }); const c = spot(S[3].A, S[3].B, 27, -22); plant(m, false, c[0], c[1], S[3].face, 24, 12, TOP - (near ? 1.1 : 0), 3.4, 61)
}
export const b10: [string, Draw][] = [['10 corner', box], ['10 rest', rest]]
