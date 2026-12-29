import type { Mesher } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import { beam, CAPELLA, cheek, type Draw, foot, type Hole, lowest, on, Path, shelf, wall } from './frame'
import { C, chiller, type Col, every, paint, punch, room, sheet, sign, tank, vines } from './looks'
/**
 * Capella: white block of seven office floors over an open stilt floor. SW front counted in an old photo: small windows, two bays of wide sunk windows six rows high, small ones again.
 * SE side and roof from the pictures of 2025. Roof y 56 (solved, 55.8 to 56.5), so about 30 m high. guess: NW side and the core in the N, from what an old photo shows of the one and a slanted picture of the other.
 */
export const K = new Path(CAPELLA, true), kS = K.S[1], kE = K.S[2], kC = K.S[3], F0 = 30.9, FH = 3.6, TOP = 56.2
const row = (n: number, k = 0) => every(F0 + 1.1 + k * FH, n, FH), W = 0xdadde0
/** Open stilt floor: dark hollows between square columns. */
const stilt = (s0: number, s1: number, n: number, g: number): Hole[] => Array.from({ length: n }, (_, i) => { const w = (s1 - s0) / n; return [s0 + i * w + 0.55, s0 + (i + 1) * w - 0.55, g, F0 - 0.7] as const })
const hollow = (m: Mesher, near: boolean, holes: readonly Hole[], seed: number) => { if (!near) { m.look({ col: C.hole, rough: 0.95 }); const a = holes[0], b = holes[holes.length - 1]; wall(m, K, a[0], b[1], a[2], a[3], 0.03); return }
  const a = holes[0][0], b = holes[holes.length - 1][1], g = holes[0][2]; m.look({ col: 0x222322, rough: 0.95, glow: 0.03 }); wall(m, K, a, b, g, F0 - 0.7, -5); m.look({ tex: TEX.concrete, col: 0x75726c, rough: 0.9, glow: 0.05 }); shelf(m, K, a, b, F0 - 0.7, -0.25, -5, false); cheek(m, K, a, g, F0 - 0.7, -0.25, -5, true); cheek(m, K, b, g, F0 - 0.7, -0.25, -5, false); m.look({ col: 0xf6f3e2, glow: 0.9 }); for (const [s, e] of holes) shelf(m, K, (s + e) / 2 - 0.6, (s + e) / 2 + 0.6, F0 - 0.74, -2.4 - seed % 2, -2.54 - seed % 2, false) }
export const capella: readonly (readonly [string, Draw])[] = [
  ['SW front', (m, ctx, near) => {
    const g = lowest(ctx.ground.base.bind(ctx.ground), K, 0, kS) - 1, hs = [...stilt(1, 18.4, 3, g), ...stilt(37, 55, 3, g)], bays: Hole[] = [19.1, 28.2].flatMap(a => Array.from({ length: 6 }, (_, k) => [a, a + 8.2, F0 + 0.85 + k * FH, F0 + 2.95 + k * FH] as const))
    const cols: Col[] = [{ s: 2.2, w: 1.7, h: 1.7, y: row(6) }, { s: 5.2, w: 1.7, h: 1.7, y: row(6) }, { s: 8.2, w: 0.95, h: 1.1, y: row(7) }, { s: 10.7, w: 0.55, h: 0.6, y: row(7) }, { s: 11.8, w: 0.55, h: 0.6, y: row(7) }, { s: 17.6, w: 0.85, h: 0.95, y: row(6) }, { s: 37.8, w: 0.85, h: 0.95, y: row(6) }, { s: 43.8, w: 0.55, h: 0.6, y: row(7) }, { s: 45.1, w: 0.55, h: 0.6, y: row(7) }, { s: 50.2, w: 0.95, h: 1.1, y: row(7) }, { s: 53.6, w: 0.95, h: 1.1, y: row(7) }]
    punch(m, near, K, 0, kS, g, TOP, cols, paint(near, W), 200, 0, 0.25, [...hs, ...bays]); hollow(m, near, hs.slice(0, 3), 1); hollow(m, near, hs.slice(3), 2)
    for (const a of [19.1, 28.2]) { if (!near) { for (let k = 0; k < 6; k++) sheet(m, K, a, a + 8.2, F0 + 0.85 + k * FH, F0 + 2.95 + k * FH, 0.03, { bay: 1.5, fh: FH, y: F0 }, { seed: 210, joints: 0 }); continue } for (let k = 0; k < 6; k++) sheet(m, K, a, a + 8.2, F0 + 0.85 + k * FH, F0 + 2.95 + k * FH, -0.75, { bay: 1.36, o: a, fh: FH, y: F0 }, { pane: PANE.ribbon, seed: 211 + k + a, lit: 0.45, joints: 2 }); m.look(paint(near, 0xb9bec3)); for (let k = 0; k < 6; k++) { const y = F0 + 0.85 + k * FH; shelf(m, K, a, a + 8.2, y, -0.25, -0.8); shelf(m, K, a, a + 8.2, y + 2.1, -0.25, -0.8, false); cheek(m, K, a, y, y + 2.1, -0.25, -0.8, true); cheek(m, K, a + 8.2, y, y + 2.1, -0.25, -0.8, false) } }
    if (near) { m.look(paint(near, W)); beam(m, K, 27.4, 28.1, F0, F0 + 6 * FH, 0, 0.14, 'tb'); foot(m, K, ctx.ground.base.bind(ctx.ground), 18.6, 36.8, 0.5, 0.06); m.look(paint(near, 0xeceeef)); wall(m, K, 0, kS, F0 - 0.25, F0 - 0.05, 0.03) }
  }],
  ['SE side', (m, ctx, near) => {
    const g = lowest(ctx.ground.base.bind(ctx.ground), K, kS, kE) - 1, h = [...stilt(kS + 1, kS + 13.6, 2, g), ...stilt(kS + 14.4, kE - 6, 3, g)], at = Array.from({ length: 12 }, (_, i) => kS + 1.9 + i * 3.13)
    punch(m, near, K, kS, kE, g, TOP, at.map((s, i) => ({ s, w: 0.95, h: 1.1, y: row(i % 3 === 2 ? 6 : 7) })), paint(near, 0xc9cdd1), 220, 0, 0.25, h); hollow(m, near, h.slice(0, 2), 3); hollow(m, near, h.slice(2), 4); if (!near) return
    // White fields that tie windows into groups of four.
    m.look(paint(near, 0xf0f1f1, { age: 0.2 })); for (const [i, ks] of [[0, [1, 4]], [3, [0, 3]], [6, [0, 2, 5]], [9, [1, 4]]] as const) for (const k of ks) { const a = at[i], b = at[i + 1], y = F0 + 1.1 + k * FH; wall(m, K, a + 0.5, b - 0.5, y - 0.35, y + FH + 1.45, 0.03); for (const s of [a, b]) wall(m, K, s - 0.45, s + 0.45, y + 1.14, y + FH - 0.04, 0.03) }
  }],
  ['NE side', (m, ctx, near) => {
    const g = lowest(ctx.ground.base.bind(ctx.ground), K, kE, kC) - 1, e = kE + 36.35, at = [9.5, 12.6, 15.7, 18.8, 22, 25.2].map(d => kE + d); punch(m, near, K, kE, e, g, TOP, at.map(s => ({ s, w: 1, h: 1.15, y: row(7) })), paint(near, 0xc3c8cd), 230)
    // Stack of rounded balconies at the E corner, one a storey; window bands beside the core.
    for (let k = 0; k < 7; k++) { const y = F0 + k * FH, p = K.at(kE + 2.4, 0.2); if (!near) { if (k % 2 === 0) { m.look(paint(near, 0xd7dadc)); m.lathe(p[0], y, p[1], [[2, 0], [2, 1.1], [0, 1.1]], 6) } continue } m.look(paint(near, 0xdcdfe1)); m.lathe(p[0], y - 0.15, p[1], [[0, 0], [2.1, 0], [2.1, 1.15], [1.95, 1.15], [1.95, 0.2], [0, 0.2]], 14); m.look({ col: 0x33393d, rough: 0.7 }); wall(m, K, kE + 1.2, kE + 3.4, y + 0.1, y + 2.4, 0.02) }
    for (let k = 0; k < 7; k++) { if (!near && k % 2) continue; const y = F0 + 0.9 + k * FH; m.look(paint(near, 0xe2e5e7)); if (near) beam(m, K, kE + 28, e - 0.2, y - 0.3, y, 0, 0.3); sheet(m, K, kE + 28.2, e - 0.4, y, y + 1.9, 0.03, { bay: 1.3, fh: FH, y: F0 }, { pane: PANE.nearBlack, seed: 233 + k, lit: 0.4 }) }
  }],
  ['core', (m, ctx, near) => {
    const g = lowest(ctx.ground.base.bind(ctx.ground), K, kC, K.L - 0.1) - 1, a = K.S[4], b = K.S[5], c = K.S[6], d = K.S[7], T = TOP + 2.6; punch(m, near, K, kC, a, g, T, [{ s: (kC + a) / 2, w: 1.1, h: 1.3, y: row(7) }], paint(near, 0xc3c8cd), 240); punch(m, near, K, a, b, g, T, [{ s: a + 3.2, w: 1.1, h: 1.3, y: row(7) }, { s: b - 3, w: 1.1, h: 1.3, y: row(7) }], paint(near, W), 243); punch(m, near, K, b, c, g, T, [], paint(near, W), 246); punch(m, near, K, c, d, g, TOP, [{ s: c + 3, w: 1.4, h: 1.5, y: row(7) }], paint(near, W), 247)
    m.look({ tex: near ? TEX.concrete : 0, col: 0xd8d9d8, rough: 0.9, age: 0.5 }).cap([CAPELLA[3], CAPELLA[4], CAPELLA[5], CAPELLA[6]], T - 0.02); const q = K.at(a + 6, 0); void q
  }],
  ['NW side', (m, ctx, near) => { const s0 = K.S[7], g = lowest(ctx.ground.base.bind(ctx.ground), K, s0, K.L - 0.1) - 1; punch(m, near, K, s0, K.L, g, TOP, Array.from({ length: 9 }, (_, i) => ({ s: s0 + 3 + i * 3.85, w: i % 3 === 1 ? 1.1 : 2, h: i % 3 === 1 ? 1.1 : 1.5, y: row(6) })), paint(near, W), 250); m.look({ col: 0x44525a, rough: 0.6 }); if (near) for (let i = 0; i < 9; i++) wall(m, K, s0 + 2.5 + i * 3.85, s0 + 3.4 + i * 3.85, F0 + 1.2 + 6 * FH, F0 + 2.2 + 6 * FH, 0.02) }],
  ['roof', (m, ctx, near) => {
    m.look({ tex: near ? TEX.concrete : 0, col: 0xdcdcd8, rough: 0.9, age: 0.6 }).cap([K.at(0.001, -0.2), K.at(kS, -0.2), K.at(kE, -0.2), K.at(kC, -0.2), CAPELLA[6], K.at(K.S[7], -0.2)], near ? 55.3 : TOP); const y = near ? 55.3 : TOP
    if (near) { m.look(paint(near, 0xe6e8e8, { age: 0.5 })); for (const [a, b] of [[0, kC], [K.S[6], K.L - 0.001]] as const) { shelf(m, K, a, b, TOP, 0.05, -0.3); const c = K.cuts(a, b); for (let i = 0; i + 1 < c.length; i++) { const p = K.at(c[i], -0.3), q = K.at(c[i + 1], -0.3); m.quad([q[0], y, q[1]], [p[0], y, p[1]], [p[0], TOP, p[1]], [q[0], TOP, q[1]]) } } }
    const F = K.face(10); room(m, near, 266.5, 236, F, 13, 8.5, y, 3.6, 0xcfd3d5, 0xe0e1df); room(m, near, 287, 222.5, F, 7.5, 6.5, y, 2.8, 0xb9c0c5, 0xcfd2d1); room(m, near, 243, 219.5, F, 12, 6, y, 3, 0xdadddf, 0xd9dad8); chiller(m, near, 252, 208, F, 9, 2.6, y + 0.4); chiller(m, near, 246.5, 205, F, 9, 2.6, y + 0.4); if (!near) return
    for (const [x, z] of [[272.4, 244.4], [274.2, 242.2]] as const) tank(m, x, z, y, 0.9, 1.6); m.look({ col: 0x8a8b88, rough: 0.8 }); for (let i = 0; i < 10; i++) m.box(262 + i * 1.5, y, 224.5 + i * 0.9, 0.5, 0.35, 0.5); m.look({ tex: TEX.rust, col: 0x6d4a37, rough: 0.8 }); for (let i = 0; i < 5; i++) m.box(236 + i * 2.1, y, 226.5 - i * 0.4, 0.12, 2.1, 3.2, '')
    // guess: letters by the S corner. The old photo has small green ones there, not legible.
    on(m, K, kS - 5, () => sign(m, near, 'CAPELLA', 0, TOP - 1.35, 0.03, 0.75, 0x2f7a5c, 0, 0.3)); vines(m, K, 38, 42, F0 - 0.3, 10, 1.4, 5); void ctx
  }],
]
