import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { fine, ground, on, type P, parapet, q, rnd, slab } from './frame'
import { tank } from './kit'
/** Building site beside Hotel Maritan (OpenStreetMap way 356283169), picture 28: bare concrete block wrapped in black nets on a pipe scaffold, white upstand round the roof, on it an open stair house with a sloping stair and a pale slab.
 * Roof 46.9: seven levels of 2.8 m, from the near corner in the picture, +-4 m (the height raster is older and lower). guess: bays, what stands behind the nets. */
export const NET: readonly P[] = [[-384.4, -1192], [-364.5, -1186.1], [-359.9, -1201.4], [-379.9, -1207.3]]
export const TOP = 46.9
const F = 27.3, FH = 2.8
export function frame(m: Mesher, ctx: Ctx) {
  const lo = Math.min(...NET.map(p => ground(ctx, p))) - 1
  for (let i = 0; i < 4; i++) on(m, NET[i], NET[(i + 1) % 4], L => { m.look({ tex: 21, col: 0x7d6a5e, rough: 0.95, age: 0.8 }); q(m, 0, L, lo, TOP, -0.3, 0, lo); const n = Math.round(L / 4), p = L / n
    m.look({ tex: 20, col: 0x8e8a82, rough: 0.95, age: 0.8 }); for (let k = 0; k <= n; k++) slab(m, Math.max(0, k * p - 0.2), Math.min(L, k * p + 0.2), lo, TOP - 0.05, -0.3, 0, 'nbt'); for (let f = 0; f <= 7; f++) slab(m, 0, L, F + f * FH - 0.4, F + f * FH - (f === 7 ? 0.04 : 0), -0.3, 0.02, 'n')
    m.look({ col: 0x17191a, rough: 0.95, age: 0 }); for (let f = 0; f < 7; f++) for (let k = 0; k < n; k++) if (rnd(f * 7 + k * 3 + i) > 0.35) q(m, k * p + 0.9, k * p + 0.9 + 1.5, F + f * FH + 0.8, F + f * FH + 2.1, -0.28) })
  parapet(m, NET, TOP, TOP + 0.8, 0.2, 0xb9b6ae, 0xa8a49b, 0xd9d7cf)
  on(m, NET[2], NET[3], () => { const con = { tex: 20, col: 0xa5a199, rough: 0.9, age: 0.7 }, Y = TOP, h = 3.4; m.look(con).box(8.5, Y + h, -7, 10, 0.3, 8.4, ''); for (const x of [3.9, 13.1]) for (const z of [-3.2, -10.8]) m.box(x, Y, z, 0.4, h, 0.4, 'bt'); m.look({ tex: 21, col: 0x857367, rough: 0.95, age: 0.7 }).box(8.5, Y, -10.6, 8.8, h, 0.25, 'bt').box(4, Y, -7, 0.25, h, 7.2, 'bt'); m.look(con).box(15.6, Y, -8, 3.4, 2.7, 4.6, 'b').box(11.5, Y + h + 0.3, -9, 2.6, 2, 2.6, 'b')
    if (fine()) for (let k = 0; k < 9; k++) m.box(12.4 - k * 0.42, Y + k * 0.37, -4.2, 0.44, 0.4, 1.3, 'n') })
}
export function nets(m: Mesher, ctx: Ctx) {
  const Z = 0.95
  for (let i = 0; i < 4; i++) on(m, NET[i], NET[(i + 1) % 4], L => { const y0 = F + 0.9, n = fine() ? Math.round(L / 2.6) : 1, rowsN = fine() ? 7 : 1, H = (TOP + 0.9 - y0) / rowsN, bag = (k: number, r: number) => fine() ? Z + 0.1 + 0.22 * rnd(k * 5.1 + r * 2.7 + i) : Z
    m.look({ tex: PATTERN.net, pitch: 0.05, fill: 0.8, col: 0x1b1d1e, rough: 0.95 }, BUCKET.CUT); for (let r = 0; r < rowsN; r++) for (let k = 0; k < n; k++) { if (fine() && rnd(k * 3.3 + r * 9.1 + i * 4) < 0.07) continue; const a = -Z + (L + 2 * Z) * k / n, b = -Z + (L + 2 * Z) * (k + 1) / n, y = y0 + r * H; m.quad([a, y, bag(k, r)], [b, y, bag(k + 1, r)], [b, y + H, bag(k + 1, r + 1)], [a, y + H, bag(k, r + 1)]) }
    if (!fine()) return; m.look({ col: 0x7c6a52, rough: 0.7, metal: 0.2, age: 0.8 }); const c = Math.round(L / 2.6); for (let k = 0; k <= c; k++) { const x = -Z + 0.1 + (L + 2 * Z - 0.2) * k / c; m.bar([x, F - 1.4, Z - 0.06], [x, TOP + 1.3, Z - 0.06], 0.03, 0.03, 4) } for (let r = 0; r <= 7; r++) m.bar([-Z, F + 1.8 + r * FH, Z - 0.02], [L + Z, F + 1.8 + r * FH, Z - 0.02], 0.03, 0.03, 4) })
  if (fine()) { tank(m, -371, TOP, -1195, 0.7, 1.5); void ctx }
}
