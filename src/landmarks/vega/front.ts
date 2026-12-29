import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { PANE } from '../../core/glass'
import { beam, cheek, type Draw, foot, lowest, Path, type P, shelf, slope, wall } from './frame'
import { C, garage, paint, panel, room, sheet } from './looks'
import { crest, DECK, DH, F0, FH, ROOF, sB, V } from './vega'
/**
 * The way in on the W front, known from two photos taken when the block was still orange. In the middle a round stair tower with dark curved glass, ribbon windows with louvres on both sides,
 * painted stripes round the corners; before it a lobby of glass with a hipped roof under one big white canopy on leaning columns, and a small second canopy over the drop-off.
 * guess: today's colours of tower and lobby (everything else was repainted white and pale grey), and the place of the tower along the front, +-2 m.
 */
const sill = (k: number) => F0 + 0.95 + k * FH, slot = (k: number) => DECK + 1 + k * DH
export const T0 = 23.4, T1 = 34.6, OUT = 4.4
/** Round tower: points of a flat arc before the front. */
export const ARC: P[] = Array.from({ length: 11 }, (_, i) => { const a = Math.PI * i / 10; return V.at((T0 + T1) / 2 - Math.cos(a) * (T1 - T0) / 2, Math.sin(a) * OUT) })
const tower = new Path(ARC)
/** Canopy: u0..u1 along the front, how far out, underside. */
export const CAN = { a: 9, b: 47.5, out: 15.4, y: 32.3, lob: 7.4, l0: 13.5, l1: 44 } as const
const cols: readonly (readonly [number, number, number])[] = [[11.5, 14.6, 10.2], [24, 14.6, 23], [36.5, 14.6, 36], [46, 14.4, 44.6]] // foot along, foot out, head along
export const COLS = cols
export const front: readonly (readonly [string, Draw])[] = [
  ['front walls', (m, ctx, near) => {
    const G = ctx.ground.base.bind(ctx.ground), g = lowest(G, V, 0, sB) - 1, B = [[0, 8.6, 0], [8.6, T0, 1], [T1, 48.2, 1], [48.2, sB, 0]] as const
    m.look(paint(near)); for (const [a, b, q] of B) { m.look(paint(near, q ? C.white : C.field)); if (!q) wall(m, V, a, b, g, 72.6) }
    m.look(paint(near, C.stripe, { age: 0.25 })); for (let k = 0; k < 7; k++) { wall(m, V, 0, 6.6, sill(k), sill(k) + 1.55, 0.02); wall(m, V, 50, sB, sill(k), sill(k) + 1.55, 0.02) } if (near) for (let k = 0; k < 6; k++) { wall(m, V, 0.5, 6.6, slot(k), slot(k) + 1.4, 0.02); wall(m, V, 50, sB - 1.4, slot(k), slot(k) + 1.4, 0.02) }
    m.look(paint(near)); slope(m, V, 0, sB, () => 72.6, crest, 0, 1)
    for (const [w0, w1, q] of [[11.4, 21.4, 1], [36.2, 46.2, -1]] as const) {
      const a = w0 < 20 ? 8.6 : T1, b = w0 < 20 ? T0 : 48.2, lv = q > 0 ? [w1 - 2.7, w1] : [w0, w0 + 2.7], gl = q > 0 ? [w0, w1 - 2.7] : [w0 + 2.7, w1]
      m.look(paint(near)); wall(m, V, a, w0, g, 72.6); wall(m, V, w1, b, g, 72.6); wall(m, V, w0, w1, g, slot(3)); for (let k = 3; k < 6; k++) wall(m, V, w0, w1, slot(k) + 1.45, k < 5 ? slot(k + 1) : sill(0)); for (let k = 0; k < 7; k++) wall(m, V, w0, w1, sill(k) + 1.65, k < 6 ? sill(k + 1) : 72.6)
      if (!near) { sheet(m, V, w0, w1, sill(0), sill(6) + 1.65, -0.05, { bay: 1.5, fh: FH, y: F0 }, { pane: PANE.ribbon, seed: 90, joints: 0 }); m.look({ col: C.hole, rough: 0.95 }); wall(m, V, w0, w1, slot(3), sill(0), -0.05); continue }
      garage(m, V, w0, w1, [3, 4, 5].map(k => [slot(k), slot(k) + 1.45] as const), 5, 21 + w0, 0); for (let k = 3; k < 6; k++) shelf(m, V, w0, w1, slot(k), 0, -0.24)
      for (let k = 0; k < 7; k++) { sheet(m, V, gl[0], gl[1], sill(k), sill(k) + 1.65, -0.3, { bay: 1.45, o: gl[0], fh: FH, y: F0 }, { pane: PANE.ribbon, lit: 0.45, seed: 91 + k, joints: 2 }); m.look({ col: 0x2a2f33, rough: 0.9 }); wall(m, V, lv[0], lv[1], sill(k), sill(k) + 1.65, -0.3); m.look(paint(near)); shelf(m, V, w0, w1, sill(k) + 1.65, 0, -0.3, false); cheek(m, V, w0, sill(k), sill(k) + 1.65, 0, -0.3, true); cheek(m, V, w1, sill(k), sill(k) + 1.65, 0, -0.3, false) }
      m.look({ tex: PATTERN.bars, pitch: 0.18, fill: 0.45, col: 0x9ea6ab, rough: 0.6, metal: 0.3 }, BUCKET.CUT); for (let k = 0; k < 7; k++) wall(m, V, lv[0], lv[1], sill(k), sill(k) + 1.65, -0.12)
    }
    if (!near) return; m.look(paint(near)); for (const s of [9.8, 47.6]) beam(m, V, s - 0.3, s + 0.3, g, 73.8, 0, 0.35, 'b'); m.glass(...PANE.ribbon, 0.3, 97, { joints: 1 }); for (let k = 0; k < 7; k++) wall(m, V, 48.6, 49.9, sill(k), sill(k) + 1.55, 0.03, { bay: 1.3, fh: FH, y: F0 }); for (let k = 0; k < 6; k++) wall(m, V, 48.6, 49.9, slot(k), slot(k) + 1.4, 0.03, { bay: 1.3, fh: FH, y: F0 }); m.look(paint(near)); foot(m, V, G, 0, 9.5, 0.5, 0.06); foot(m, V, G, 47.9, sB, 0.5, 0.06)
    for (const [a, b] of [[0, T0], [T1, sB]] as const) { m.look(paint(near, 0xb9bec3, { age: 0.6 })); shelf(m, V, a, b, 74.1, 0, -0.35); const p = V.at(a, -0.35), q = V.at(b, -0.35); m.quad([q[0], ROOF, q[1]], [p[0], ROOF, p[1]], [p[0], 74.1, p[1]], [q[0], 74.1, q[1]]) }
  }],
  ['round tower', (m, ctx, near) => {
    const g = lowest(ctx.ground.base.bind(ctx.ground), V, T0, T1) - 1, top = 77.4, L = tower.L, a = L * 0.27, b = L * 0.73, y0 = 33.4, y1 = 71.6, clad = 0xb4c0ca; m.look(panel(near, clad)); if (near) { wall(m, tower, 0, a, g, top); wall(m, tower, b, L, g, top); wall(m, tower, a, b, y1, top); wall(m, tower, a, b, g, y0); shelf(m, tower, a, b, y1, 0, -0.25, false); cheek(m, tower, a, y0, y1, 0, -0.25, true); cheek(m, tower, b, y0, y1, 0, -0.25, false) } else { wall(m, tower, 0, L, g, top) }
    sheet(m, tower, a, b, y0, y1, near ? -0.25 : 0.03, { bay: 1.15, o: a, fh: FH / 2, y: F0 }, { pane: PANE.petrol, lit: 0.55, seed: 101, joints: near ? 2 : 0, spandrel: 0.06 }); m.look({ tex: near ? TEX.concrete : 0, col: 0xcdd1d2, rough: 0.9, age: 0.4 }).cap(ARC, top - (near ? 0.4 : 0)); room(m, near, ...V.at((T0 + T1) / 2, -4.9), V.face(20), T1 - T0, 9.8, ROOF, top - ROOF - 0.4, 0xb9c3cb, 0xd2d5d5)
    if (near) { m.look(panel(near, clad)); const p = V.at(T0, 0), q = V.at(T1, 0); m.quad([q[0], top - 0.4, q[1]], [p[0], top - 0.4, p[1]], [p[0], top, p[1]], [q[0], top, q[1]]); m.look({ col: 0x20303a, rough: 0.5 }); for (const [s, y] of [[a + 1.4, 41], [b - 1.6, 47.2], [a + 2.6, 55], [b - 2.7, 61.1], [a + 1.4, 66.8]] as const) beam(m, tower, s, s + 1, y, y + 1.1, -0.2, 0.22, '') }
  }],
  ['canopy', (m, ctx, near) => {
    const { a, b, out, y } = CAN; m.look(paint(near, 0xe8eaeb, { age: 0.3 })); const t = (s: number) => y + 1.9 - 0.9 * (s - a) / (b - a)
    // One big flat roof, thicker at its left end; its lower face shows ribs, lamps between them.
    const lip = (z: number) => slope(m, V, a, b, () => y, t, z); lip(out); shelf(m, V, a, b, t, out, 0); shelf(m, V, a, b, y, out, 0, false); for (const [s, e] of [[a, false], [b, true]] as const) cheek(m, V, s, y, t(s), out, 0, e); if (!near) return
    m.look(paint(near, 0xc9cdd0)); for (let s = a + 2.4; s < b; s += 2.75) beam(m, V, s - 0.09, s + 0.09, y - 0.3, y, 0.1, out - 0.2, 't'); m.look({ col: 0xfff1d6, glow: 0.9, age: 0 }); for (let s = a + 3.8; s < b - 1; s += 5.5) for (const z of [9.2, 13]) shelf(m, V, s - 0.2, s + 0.2, y - 0.02, z + 0.2, z - 0.2, false)
    m.look(paint(near, 0xe8eaeb)); for (const [f, z, h] of cols) { const p = V.at(f, z), q = V.at(h, z - 0.6); m.bar([p[0], ctx.ground.base(p[0], p[1]) - 0.4, p[1]], [q[0], y, q[1]], 0.34, 0.3, 12) }
    // Small canopy on one mushroom column over the kerb.
    const c = V.at(38.5, 9), gy = ctx.ground.base(c[0], c[1]); m.look(paint(near, 0xe4e6e6)); m.lathe(c[0], gy - 0.3, c[1], [[0.38, 0], [0.36, 2.5], [0.6, 2.95], [0.75, 3.05]], 14); beam(m, V, 21, 43, gy + 2.75, gy + 3, 7.6, 10.1, '', true)
  }],
  ['lobby', (m, ctx, near) => {
    const { l0, l1, lob } = CAN, g = ctx.ground.base(...V.at(29, 5)), y = g + 3.3, e = g + 0.12; m.glass(0x5d7f86, 0.35, 0.95, 111, { rooms: ROOMS.lobby, joints: near ? 2 : 0, spandrel: 0.05 }); wall(m, V, l0, l1, g - 0.3, y, lob, { bay: 1.55, o: l0, fh: 3.6, y: g - 0.3 })
    for (const [s, q] of [[l0, false], [l1, true]] as const) { const p = V.at(s, lob), r = V.at(s, 0), u: readonly P[] = q ? [p, r] : [r, p]; m.quad([u[0][0], g - 0.3, u[0][1]], [u[1][0], g - 0.3, u[1][1]], [u[1][0], y, u[1][1]], [u[0][0], y, u[0][1]], 1, 1, 6, 2) } if (!near) return
    // Hipped roof of blue-green panels, white eaves, door frames, mats.
    const q = (s: number, z: number, Y: number) => { const p = V.at(s, z); return [p[0], Y, p[1]] as const }; m.look(panel(near, 0x5d8389, { rough: 0.35 })); m.quad(q(l0 - 0.3, lob + 0.3, y + 0.25), q(l1 + 0.3, lob + 0.3, y + 0.25), q(l1 - 4, 3.6, y + 1.7), q(l0 + 4, 3.6, y + 1.7)).quad(q(l1 + 0.3, lob + 0.3, y + 0.25), q(l1 + 0.3, 0, y + 0.25), q(l1 - 4, 0, y + 1.7), q(l1 - 4, 3.6, y + 1.7)).quad(q(l0 - 0.3, 0, y + 0.25), q(l0 - 0.3, lob + 0.3, y + 0.25), q(l0 + 4, 3.6, y + 1.7), q(l0 + 4, 0, y + 1.7))
    m.look(paint(near, 0xe8eaeb)); beam(m, V, l0 - 0.3, l1 + 0.3, y, y + 0.27, lob - 0.1, lob + 0.32); for (const [s, r] of [[l0, false], [l1, true]] as const) cheek(m, V, s + (r ? 0.3 : -0.3), y, y + 0.27, lob + 0.3, 0, r)
    m.look({ col: 0xb9c0c4, rough: 0.35, metal: 0.7, age: 0.2 }); for (const s of [26, 28.2, 30.4, 32.6]) beam(m, V, s - 0.05, s + 0.05, g - 0.3, y, lob, lob + 0.1, 'tb'); beam(m, V, 26, 32.6, g + 2.45, g + 2.6, lob, lob + 0.1); m.look({ col: 0x3b3230, rough: 0.95 }); shelf(m, V, 26.3, 32.3, e - 0.09, lob + 1.5, lob + 0.15)
    // Pots by the door. guess: how many.
    for (const s of [22, 24, 35, 37.5, 41]) { const p = V.at(s, lob + 0.55), h = ctx.ground.base(p[0], p[1]); m.look({ col: 0x9a5a3c, rough: 0.9 }).lathe(p[0], h, p[1], [[0.18, 0], [0.26, 0.4], [0.22, 0.4]], 8); m.look({ tex: TEX.lawn, col: 0x4c6a33, rough: 0.95 }).lathe(p[0], h + 0.38, p[1], [[0.1, 0], [0.4, 0.35], [0.28, 0.8], [0, 1.1]], 7) }
  }],
]
