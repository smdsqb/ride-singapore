import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import { beam, cheek, type Draw, foot, type Hole, lowest, ORBIT, Path, pierce, rnd, shelf, wall } from './frame'
import { type Col, every, paint, punch, rail, room, sheet, tank } from './looks'
/**
 * Sumukhi Orbit: flats, three wings, 42 homes on six floors (letting pages; finished 2016), here over a stilt floor with cars.
 * Outline from the map, height from the open raster (27.3 m with the stair heads). Only its white roofs show in the pictures, so
 * guess: the whole facade (white plaster, balconies of 3.4 m with rails, small bath windows), the stilt floor and the shop front on the E side (two shops are on the map there, without names).
 */
export const O = new Path(ORBIT, true), Y0 = 8.4, FH = 3.15, ROOF = Y0 + 6 * FH, TOP = ROOF + 1.1
const W = 0xdcdad3, ACC = 0xb0896a, front = (i: number) => [O.S[i], O.S[i + 1] ?? O.L] as const
const side = (i: number): Draw => (m, ctx, near) => {
  const [a, b] = front(i), L = b - a, g = lowest(ctx.ground.base.bind(ctx.ground), O, a + 0.01, b - 0.01) - 1, col = i % 5 === 2 ? ACC : W; if (L < 6.5 || !near) { punch(m, near, O, a, b, g, TOP, L > 4 && near ? [{ s: (a + b) / 2, w: 0.7, h: 0.9, y: every(Y0 + 1.5, 6, FH) }] : [], paint(near, col), 400 + i); if (!near && L > 9) { m.look({ col: 0x5b6266, rough: 0.8 }); for (let k = 0; k < 6; k += 2) wall(m, O, a + 1, b - 1, Y0 + k * FH + 1, Y0 + k * FH + 2.5, 0.03) } return }
  // One balcony per 8 m, windows and a bath window beside it.
  const n = Math.max(1, Math.round(L / 8.2)), w = L / n, holes: Hole[] = [], cols: Col[] = [], bal: number[] = []; for (let j = 0; j < n; j++) { const s = a + (j + 0.5) * w, f = j % 2 ? -1 : 1; bal.push(s - f * w * 0.18); cols.push({ s: s + f * w * 0.24, w: 1.5, h: 1.35, y: every(Y0 + 0.95, 6, FH) }, { s: s + f * w * 0.415, w: 0.55, h: 0.6, y: every(Y0 + 1.7, 6, FH) }) }
  for (const s of bal) for (let k = 0; k < 6; k++) holes.push([s - 1.7, s + 1.7, Y0 + k * FH, Y0 + k * FH + 2.65]); const stilt: Hole[] = i === 9 ? [] : Array.from({ length: n }, (_, j) => [a + j * w + 0.5, a + (j + 1) * w - 0.5, g, Y0 - 0.5] as const)
  punch(m, near, O, a, b, g, TOP, cols, paint(near, col), 410 + i * 7, 0, 0.16, [...holes, ...stilt]); void pierce
  for (const s of bal) {
    m.look(paint(near, 0xcfccc4)); cheek(m, O, s - 1.7, Y0, ROOF, -0.16, -1.5, true); cheek(m, O, s + 1.7, Y0, ROOF, -0.16, -1.5, false); m.look({ col: 0xbab7ae, rough: 0.9 }); for (let k = 0; k < 6; k++) { wall(m, O, s - 1.7, s + 1.7, Y0 + k * FH, Y0 + k * FH + 2.65, -1.5); shelf(m, O, s - 1.7, s + 1.7, Y0 + k * FH + 2.65, -0.16, -1.5, false) }
    m.glass(...PANE.greyGreen, 0.45, 430 + Math.round(s), { rooms: ROOMS.flat, joints: 2, spandrel: 0 }); for (let k = 0; k < 6; k++) wall(m, O, s - 1, s + 0.8, Y0 + k * FH + 0.1, Y0 + k * FH + 2.25, -1.46, { bay: 0.9, o: s - 1, fh: FH, y: Y0 }); m.look(paint(near, 0xe6e4de)); for (let k = 0; k < 6; k++) beam(m, O, s - 1.85, s + 1.85, Y0 + k * FH - 0.18, Y0 + k * FH + 0.04, -0.05, 0.55, k > 3 ? 't' : ''); for (let k = 0; k < 6; k++) rail(m, O, s - 1.8, s + 1.8, Y0 + k * FH + 0.04, 0.5, 1, 0x55595c)
    for (let k = 0; k < 6; k++) if (rnd(s * 3 + k * 7) > 0.55) { m.look({ col: [0xc9583f, 0xe3dccb, 0x4f79a8, 0x8a8f3f][Math.floor(rnd(s + k * 3) * 4)], rough: 0.95 }); wall(m, O, s - 1.2, s - 0.2, Y0 + k * FH + 1.25, Y0 + k * FH + 2.1, -0.5) }
  }
  if (stilt.length) { m.look({ col: 0x232322, rough: 0.95, glow: 0.03 }); wall(m, O, a + 0.5, b - 0.5, g, Y0 - 0.5, -4.5); m.look({ tex: TEX.concrete, col: 0x8a877f, rough: 0.9, glow: 0.08 }); shelf(m, O, a + 0.5, b - 0.5, Y0 - 0.5, -0.16, -4.5, false); m.look({ col: 0xf6f3e2, glow: 0.9 }); for (const [s] of stilt) shelf(m, O, s + 2, s + 3.2, Y0 - 0.54, -2, -2.14, false); return }
  // Shop fronts on the street side, plain boards without a name.
  const y = Y0 - 0.6; for (const [s, e, c] of [[a + 0.7, a + 7.2, 0xa8482f], [a + 8, a + 15, 0], [a + 15.5, a + 19.4, 0x3d5f82], [a + 20, a + 26.5, 0], [a + 27, a + 34, 0]] as const) { const q = lowest(ctx.ground.base.bind(ctx.ground), O, s, e, 0.5); if (c) { sheet(m, O, s, e, q, y - 0.9, 0.03, { bay: 1.3, o: s, fh: 3, y: q }, { lit: 0.95, seed: 441, rooms: ROOMS.shop, spandrel: 0 }); m.look({ col: c, rough: 0.6, glow: 0.25 }); beam(m, O, s, e, y - 0.85, y - 0.1, 0, 0.25) } else { m.look({ tex: TEX.shutter, col: 0x8f979c, rough: 0.5, metal: 0.4, age: 0.5 }); wall(m, O, s, e, q, y - 0.5, 0.03) } }
}
export const orbit: readonly (readonly [string, Draw])[] = [
  ...ORBIT.map((_, i) => [`side ${i}`, side(i)] as const),
  ['roof', (m, ctx, near) => {
    m.look({ tex: near ? TEX.concrete : 0, col: 0xd7d5ce, rough: 0.9, age: 0.6 }).cap(ORBIT.map((_, i) => O.at(O.S[i] + 0.0005, near ? -0.1 : 0)), near ? ROOF : TOP); const F = O.face(5); for (const [x, z] of [[442.5, 148], [463.5, 143.5], [482, 137.5]] as const) room(m, near, x, z, F, 5.6, 4.6, ROOF, 3.4, 0xe2e0d9, 0xd9d7d0)
    if (!near) return; const e = O.L - 0.001; m.look(paint(near, W)); shelf(m, O, 0, e, TOP, 0.03, -0.18); const c = O.cuts(0, e); for (let i = 0; i + 1 < c.length; i++) { const p = O.at(c[i], -0.18), q = O.at(c[i + 1], -0.18); m.quad([q[0], ROOF, q[1]], [p[0], ROOF, p[1]], [p[0], TOP, p[1]], [q[0], TOP, q[1]]) }
    for (const [x, z] of [[442, 147], [463, 142.8], [464.6, 144.4], [481.5, 137]] as const) tank(m, x, z, ROOF + 3.4, 0.85, 1.5); m.look({ col: 0x25303d, rough: 0.35, metal: 0.3 }); for (let i = 0; i < 6; i++) { const x = 470 + i * 2.6, z = 128 - i * 0.9; m.quad([x, ROOF + 0.5, z + 1.6], [x + 2.2, ROOF + 0.5, z + 1.6], [x + 2.2, ROOF + 1.4, z], [x, ROOF + 1.4, z]) }
    m.look({ tex: PATTERN.bars, pitch: 0.3, fill: 0.2, col: 0x9aa0a4, rough: 0.6 }, BUCKET.CUT); void ctx; void foot
  }],
]
