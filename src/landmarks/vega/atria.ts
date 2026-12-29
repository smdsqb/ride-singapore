import { ROOMS, type Mesher } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import { ATRIA, beam, cheek, type Draw, foot, type Hole, lowest, on, Path, pierce, rnd, shelf, type UV, wall } from './frame'
import { C, chiller, paint, rail, room, sheet, sign, tank, vines } from './looks'
/**
 * Atria: twelve office floors of blue-green glass over a white two-storey foot with small square windows, car park mouths under it; in the middle of the S front a white strip of bands with beige panels.
 * Rows counted in the S picture, levels solved there: first office floor 34.6, 3.95 m a storey, cornice 82.0 to 83.4.
 */
export const A = new Path(ATRIA, true), aS = A.S[1], aE = A.S[2], aN = A.S[3], LO = 34.6, FH = 3.95, HI = 82, TOP = 83.4, FOOT = 29.4
const uv: UV = { bay: 1.35, fh: FH, y: LO }, M0 = 15.9, M1 = 34.8
/** Curtain wall as seen: dark lattice, in it groups of one to four clearer panes, another pattern in every storey. */
function weave(m: Mesher, near: boolean, s0: number, s1: number, y0: number, y1: number, seed: number) {
  sheet(m, A, s0, s1, y0, y1, 0, { ...uv, o: s0 }, { pane: PANE.petrol, lit: 0.12, seed, spandrel: 0.3, joints: near ? 1 : 0, rooms: ROOMS.dark }); if (!near) return
  const n = Math.round((s1 - s0) / 1.35), w = (s1 - s0) / n
  for (let k = 0; LO + k * FH < y1 - 1; k++) { const y = LO + k * FH; if (y + 2.9 < y0) continue; m.glass(...PANE.ribbon, 0.5, seed + 3 + k, { rooms: ROOMS.office, spandrel: 0.02, joints: 1 }); for (let i = rnd(k * 3.3 + seed) > 0.5 ? 1 : 0; i < n; i++) { const c = Math.min(n - i, 1 + Math.floor(rnd(i * 2.7 + k * 5.1 + seed) * 4)); wall(m, A, s0 + i * w, s0 + (i + c) * w, y + 0.85, y + 3.05, 0.03, { bay: w, o: s0, fh: FH, y: LO }); i += c + (rnd(i + k * 1.9 + seed) > 0.6 ? 1 : 0) } }
}
/** White foot: a row of small squares over a row of tall windows, openings of the car park. */
function base(m: Mesher, near: boolean, s0: number, s1: number, g: number, gates: readonly (readonly [number, number])[], seed: number) {
  const P = 2.17, n = Math.floor((s1 - s0 - 1) / P), o = s0 + (s1 - s0 - (n - 1) * P) / 2, small: Hole[] = [], tall: Hole[] = [], G: Hole[] = gates.map(([a, b]) => [a, b, g, FOOT] as const); for (let i = 0; i < n; i++) { const s = o + i * P; small.push([s - 0.42, s + 0.42, 33.2, 34.05]); tall.push([s - 0.38, s + 0.38, 30.35, 32.3]) }
  m.look(paint(near)); if (!near) { wall(m, A, s0, s1, g, LO); m.look({ col: 0x4f5f65, rough: 0.6 }); wall(m, A, o - 0.4, o + (n - 1) * P + 0.4, 30.8, 32, 0.03); m.look({ col: C.hole, rough: 0.95 }); for (const [a, b] of gates) wall(m, A, a, b, g, FOOT, 0.03); return }
  pierce(m, A, s0, s1, g, LO, [...small, ...tall, ...G], 0.2); m.glass(...PANE.ribbon, 0.3, seed, { spandrel: 0, joints: 2, rooms: ROOMS.dark }); wall(m, A, o - 0.42, o + (n - 1) * P + 0.42, 33.2, 34.05, -0.2, { bay: P / 2, o, fh: 0.85, y: 33.2 }); m.glass(...PANE.ribbon, 0.35, seed + 1, { spandrel: 0, joints: 2 }); wall(m, A, o - 0.38, o + (n - 1) * P + 0.38, 30.35, 32.3, -0.2, { bay: P / 2, o, fh: 1.95, y: 30.35 })
  for (const [a, b] of gates) { m.look({ tex: TEX.concrete, col: 0x7a7771, rough: 0.9, glow: 0.05 }); shelf(m, A, a, b, FOOT, -0.2, -9, false); cheek(m, A, a, g, FOOT, -0.2, -9, true); cheek(m, A, b, g, FOOT, -0.2, -9, false); m.look({ col: 0x1e1f20, rough: 0.95, glow: 0.03 }); wall(m, A, a, b, g, FOOT, -9); m.look({ col: 0xf6f3e2, glow: 0.9 }); for (let s = a + 2; s < b - 1; s += 3.6) for (const z of [-2.5, -6]) shelf(m, A, s, s + 1.2, FOOT - 0.04, z, z - 0.14, false); m.look({ col: 0xe0b021, rough: 0.6, age: 0.4 }); beam(m, A, a, b, FOOT - 0.28, FOOT - 0.12, -0.2, 0.03, 'b') }
}
export const atria: readonly (readonly [string, Draw])[] = [
  ['S glass', (m, _c, near) => { weave(m, near, 0, M0, LO, HI, 121); weave(m, near, M1, aS, LO, HI, 123) }],
  ['S strip', (m, _c, near) => {
    if (!near) { m.look(paint(near, 0xc8cbca)); wall(m, A, M0, M1, LO, HI); m.look({ col: 0x9b968c, rough: 0.9 }); for (let k = 0; k < 12; k += 2) wall(m, A, M0 + 0.4, M1 - 0.4, LO + k * FH + 0.2, LO + k * FH + 1.6, 0.03); return }
    // Every storey: white band, thin dark gap, beige panels a hand's breadth behind it. White uprights at both ends.
    const a = M0 + 0.35, b = M1 - 0.35; m.look(paint(near)); beam(m, A, M0 - 0.05, a, LO, HI, 0, 0.32, 'tb'); beam(m, A, b, M1 + 0.05, LO, HI, 0, 0.32, 'tb'); wall(m, A, a, b, HI - 1.1, HI, 0.15); shelf(m, A, a, b, HI - 1.1, 0.15, -0.35, false)
    for (let k = 0; k < 12; k++) { const y = LO + k * FH; m.look({ tex: TEX.plaster_stained, col: 0xcdc6bb, rough: 0.9, age: 0.6 }); wall(m, A, a, b, y - 0.1, y + 2.1, -0.12); m.look({ col: 0x1c1d1e, rough: 0.95 }); wall(m, A, a, b, y + 2.1, y + 2.62, -0.35); m.look(paint(near)); wall(m, A, a, b, y + 2.62, Math.min(HI - 1.1, y + FH - 0.1), 0.15); shelf(m, A, a, b, y + 2.62, 0.15, -0.35, false); if (k < 3) shelf(m, A, a, b, y + 2.1, -0.12, -0.35)
      m.look({ col: 0x9f9a90, rough: 0.9 }); for (let i = 1; i < 14; i += 2) { const s = a + (b - a) * i / 14; wall(m, A, s - 0.015, s + 0.015, y - 0.1, y + 2.1, -0.11) }
      m.look({ col: 0x77797a, rough: 0.8 }); for (let i = 0; i < 3; i++) { const s = a + 1 + rnd(i * 7 + k * 3) * (b - a - 3); wall(m, A, s, s + 0.9, y + 2.12, y + 2.58, -0.2) } }
    m.look({ col: 0x2f6f5c, rough: 0.6 }); for (const k of [2, 10]) wall(m, A, a, b, LO + k * FH + 2.12, LO + k * FH + 2.4, 0.02) // green net along two gaps
  }],
  ['S foot', (m, ctx, near) => { const g = lowest(ctx.ground.base.bind(ctx.ground), A, 0, aS) - 1; base(m, near, 0, aS, g, [[2.9, 12.8], [37.6, 47.6]], 131); if (near) for (const [a, b, n] of [[16, 22, 26], [28, 33, 22]] as const) { vines(m, A, a, b, 33.6, n, 4.6, a); vines(m, A, a - 0.4, b + 0.4, 31.8, n, 3.4, a + 5) } }],
  ['E side', (m, _c, near) => weave(m, near, aS, aE, LO, HI, 141)],
  ['E foot', (m, ctx, near) => { const g = lowest(ctx.ground.base.bind(ctx.ground), A, aS, aE) - 1; base(m, near, aS, aE, g, [[aS + 26, aS + 34.5], [aS + 37.5, aS + 46], [aS + 49, aS + 57.5]], 151) }],
  ['N side', (m, ctx, near) => {
    // Glass at both ends, between them a grey core that stands out, with a column of small windows and one of louvres (seen in one picture).
    const g = lowest(ctx.ground.base.bind(ctx.ground), A, aE, aN) - 1, c0 = aE + 9.4, c1 = aE + 25, z = 1.3; weave(m, near, aE, c0, LO, HI, 161); weave(m, near, c1, aN, LO, HI, 163); m.look(paint(near)); wall(m, A, aE, c0, g, LO); wall(m, A, c1, aN, g, LO); m.look(paint(near, 0xb3bac0))
    if (near) { const w: Hole[] = Array.from({ length: 14 }, (_, k) => [aE + 15, aE + 15.9, g + 6 + k * FH, g + 7.4 + k * FH] as const); pierce(m, A, c0, c1, g, TOP + 0.4, w, 0.2, z); m.glass(...PANE.ribbon, 0.3, 165, { spandrel: 0, joints: 0 }); wall(m, A, aE + 15, aE + 15.9, g + 5, HI, z - 0.2, { ...uv, bay: 0.9 }); cheek(m, A, c0, g, TOP + 0.4, z, 0, false); cheek(m, A, c1, g, TOP + 0.4, z, 0, true); m.look({ col: 0x34383b, rough: 0.9 }); wall(m, A, aE + 18.4, aE + 23, LO, HI, z + 0.02); m.look(paint(near, 0xd3d8dc)); for (let y = LO + 0.2; y < HI - 1; y += FH / 2) beam(m, A, aE + 18.4, aE + 23, y, y + 0.7, z, z + 0.35, 'l') } else { wall(m, A, c0, c1, g, TOP, z); m.look({ col: 0x7c8387, rough: 0.9 }); wall(m, A, aE + 18.4, aE + 23, LO, HI, z + 0.03) }
  }],
  ['W side', (m, _c, near) => weave(m, near, aN, A.L, LO, HI, 171)],
  // guess: the foot of the W side is like that of the E side; it is not seen in any picture.
  ['W foot', (m, ctx, near) => { const G = ctx.ground.base.bind(ctx.ground), g = lowest(G, A, aN, A.L - 0.1) - 1; base(m, near, aN, A.L, g, [[aN + 40, aN + 48.5]], 181); if (near) { m.look(paint(near)); foot(m, A, G, 13.4, 37, 0.4, 0.06); foot(m, A, G, aS + 0.3, aS + 25.4, 0.4, 0.06); foot(m, A, G, aN + 0.3, aN + 39.4, 0.4, 0.06) } }],
  ['cornice', (m, _c, near) => { m.look(paint(near, 0xc7ced4, { age: 0.5 })); const e = A.L - 0.001; if (near) { beam(m, A, 0, e, HI, TOP, 0, 0.35, 'lr'); wall(m, A, 0, e, HI, TOP, 0.35); shelf(m, A, 0, e, TOP, 0, -0.3); const c = A.cuts(0, e); for (let i = 0; i + 1 < c.length; i++) { const a = A.at(c[i], -0.3), b = A.at(c[i + 1], -0.3); m.quad([b[0], TOP - 1.1, b[1]], [a[0], TOP - 1.1, a[1]], [a[0], TOP, a[1]], [b[0], TOP, b[1]]) } rail(m, A, 0, e, TOP, -0.1, 0.9, 0x8d959b) } else wall(m, A, 0, e, HI, TOP, 0.2); m.look({ tex: near ? TEX.concrete : 0, col: 0x938f86, rough: 0.95, age: 0.8 }).cap(ATRIA.map((_, i) => A.at(A.S[i] + 0.0001, near ? -0.2 : 0)), TOP - (near ? 1.1 : 0)) }],
  ['roof', (m, _c, near) => {
    const y = TOP - 1.1, h = A.face(20), q = (s: number, z: number) => A.at(s, -z); for (const [s, z] of [[15.5, 22], [21, 20], [26.5, 18.5], [19.5, 32]] as const) chiller(m, near, ...q(s, z), h + 90, 10.5, 2.6, y + 0.5, 2.6)
    room(m, near, ...q(33, 30), h, 13, 12, y, 3.8, 0xb6bfc8, 0x98938a); room(m, near, ...q(31, 44), h, 14, 13, y, 3.6, 0xb6bfc8, 0x98938a); room(m, near, ...q(9.5, 4.8), h, 3.6, 3.4, y, 3, 0xe2e6e8, 0xe4e6e6); room(m, near, ...q(43, 5.5), h, 3.8, 3.4, y, 3.8, 0xe2e6e8, 0xe4e6e6); room(m, near, ...q(34.5, 55), h, 4.4, 4, y, 4, 0xcfc4ba, 0xb9b0a4); room(m, near, ...q(26.5, 57), h, 7.5, 4.6, y, 3, 0xc9beb4, 0xb9b0a4); room(m, near, ...q(41.5, 56), h, 4, 4, y, 4.4, 0xdfe3e4, 0xe4e6e6); if (!near) return
    m.look({ tex: TEX.brick, col: 0x8f4f45, rough: 0.9 }); const p = q(21, 22); m.push().move(p[0], y, p[1]).turn(h).box(0, 0.02, 0, 16, 0.3, 12).pop(); for (const s of [12.5, 14.5, 17, 38, 40]) tank(m, ...q(s, 6.5), y, 0.75, 1.3, 0x5b7f95)
    m.look({ tex: TEX.galvanised, col: 0x9ba1a2, rough: 0.5, metal: 0.7 }); const a = q(43, 16), b = q(43.5, 50); for (const d of [0, 0.7, 1.4]) m.bar([a[0] + d, y + 0.5, a[1]], [b[0] + d, y + 0.5, b[1]], 0.16, 0.16, 5); m.look({ tex: TEX.tarpaulin, col: 0x2f6bb5, rough: 0.7 }); const t = q(34, 25); m.push().move(t[0], y + 3.85, t[1]).turn(h).box(0, 0, 0, 4.4, 0.08, 1.8).pop()
  }],
  // guess: a name board on the foot. None is seen; the names are those of the letting page.
  ['name', (m, _c, near) => { if (near) on(m, A, aS - 5.8, () => sign(m, near, 'ATRIA', 0, 28.35 + 1.25, 0.05, 0.55, 0x3a4a55, 0, 0.35)) }],
]
