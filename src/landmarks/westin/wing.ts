// Podium: the strip N of the tower and the wing E of it, 3 levels, top y 30.5, blank in the same render; terrace with a shed, a pergola and a tent on the wing; openings at the foot of the tower.
// Outline: OSM way 89897992. Wall heights, lattice and pergola: street panoramas (dossier, section 3). Shed with arches: KartaView 2081426 frames 13 to 15. Foot of the S and W walls: by eye from picture 17, given as shares of the mapped wall.
import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { COL, face, gso, type Hole, hotel, on, type P, POD_E, POD_N, sheet, shelf, TD, TW, WING_E, WING_N, YP } from './frame'
import { E, frame, N, S, W } from './tower'
import { ball } from '../mindspace-south/green'
const render = (m: Mesher, col: number = COL.wing) => m.look({ tex: TEX.plaster_clean, col, rough: 0.9, age: 0.45 })
export const TER = 29.5
/** Openings at the foot of the tower. S: shutter bay, small door, the glazed entrance behind the porch, a tall bay at the E end. W: one long sunk panel. */
export const ENTRY = { x0: 15.2, x1: 40.8, top: 23.6, deep: 0.8 }
const FS: readonly Hole[] = [[1.7, 8.6, 0, 23.8, 0.5], [10.3, 11.5, 0, 19.2, 0.3], [ENTRY.x0, ENTRY.x1, 0, ENTRY.top, ENTRY.deep], [52.2, 57.2, 0, 23.8, 1.2]], FW: readonly Hole[] = [[2.6, 38.6, 0, 23.4, 0.35]]
const G0 = 13.4
export function tower(m: Mesher, ctx: Ctx, near = true) {
  hotel(m, () => {
    on(m, S.A, S.B, () => frame(m, ctx, S, FS, G0)); on(m, W.A, W.B, () => frame(m, ctx, W, FW, G0)); on(m, N.A, N.B, () => frame(m, ctx, N, [], 28.5)); on(m, E.A, E.B, () => frame(m, ctx, E, [], 28.5))
    // S: grey shutter in ribs with a pale lintel, steel door, entrance glass, tall bay with a lit back
    const g = (s: number) => gso(ctx, s, 0) - 0.05; m.look({ tex: TEX.shutter, col: COL.louvre, rough: 0.6, metal: 0.3, age: 0.5 }); face(m, 1.7, 8.6, g(5), 23.8, -0.5); m.look({ col: COL.white, rough: 0.7 }); if (near) m.box(5.15, 23.8, 0.05, 7.3, 0.4, 0.14, 'n')
    m.look({ col: 0x4b463f, rough: 0.6 }); face(m, 10.3, 11.5, g(11), 19.2, -0.3)
    const { x0, x1, top, deep } = ENTRY, n = 9; m.glass(0x4d4a42, 0.5, 0.95, 5, { rooms: ROOMS.lobby, spandrel: 0.05, joints: near ? 0 : 1 }); face(m, x0, x1, 14.6, top, -deep, 0, 0, n, 2)
    m.glass(0x51565a, 0.45, 0.8, 9, { rooms: ROOMS.lobby, spandrel: 0, joints: 1 }); face(m, 52.2, 57.2, 13.8, 23.8, -1.2, 0, 0, 3, 2)
    if (near) {
      m.look({ col: 0x4a4034, rough: 0.45, metal: 0.5, age: 0.2 }); for (let i = 0; i <= n; i++) { const c = x0 + (x1 - x0) * i / n; m.box(Math.min(x1 - 0.06, Math.max(x0 + 0.06, c)), 14.8, -deep + 0.06, 0.1, top - 14.8, 0.14, 'nbt') } for (const y of [19, 21.4]) m.box((x0 + x1) / 2, y, -deep + 0.06, x1 - x0, 0.12, 0.12, 'new')
      // guess: two pairs of glass doors in the middle, with steel handles, and stone on both sides of them
      const d = g(28); m.look({ tex: TEX.granite_clad, col: 0x8c7a62, rough: 0.35, age: 0.2 }); for (const c of [23.6, 32.4]) m.box(c, d - 0.6, -0.35, 1.4, 4.4, 0.7, 'nb'); m.look({ col: 0x3c342b, rough: 0.4, metal: 0.5 }); m.box(28, d + 2.75, -0.5, 7.4, 0.35, 0.6, 'n'); m.look({ col: COL.steel, rough: 0.3, metal: 0.9 }); for (const c of [26.1, 26.5, 29.5, 29.9]) m.box(c, d + 0.7, -deep + 0.16, 0.04, 1.3, 0.05, 'n')
      m.look({ col: 0xfff0cc, glow: 0.9, age: 0 }); for (let i = 0; i < 9; i++) m.quad([x0 + 1 + i * 2.95, top - 0.01, -0.55], [x0 + 1.5 + i * 2.95, top - 0.01, -0.55], [x0 + 1.5 + i * 2.95, top - 0.01, -0.15], [x0 + 1 + i * 2.95, top - 0.01, -0.15])
    }
  })
  hotel(m, () => on(m, W.A, W.B, () => { // W wall: long grey panel in five fields under a pale line
    m.look({ tex: TEX.plaster_stained, col: 0x9d978c, rough: 0.85, age: 0.5 }); face(m, 2.6, 38.6, 15.5, 23.4, -0.35); m.look({ col: 0x6f6b63, rough: 0.8 }); if (near) for (let i = 1; i < 5; i++) m.box(2.6 + 7.2 * i, 15.5, -0.33, 0.12, 7.9, 0.06, 'nbt'); render(m, COL.ledge); m.box(20.6, 23.4, 0.09, 36.4, 0.3, 0.16, near ? 'n' : 'newb') }))
}
/** Walls of podium and wing with their parapets. */
export function podium(m: Mesher, ctx: Ctx, near = true) {
  const walls: readonly (readonly [P, P, readonly Hole[]])[] = [[[TW, 0], [WING_E, 0], [[17.2, 19.4, 0, 21.2, 0.8]]], [[WING_E, 0], [WING_E, WING_N], [[29.5, 33.5, 0, 16.4, 1.2]]], [[WING_E, WING_N], [POD_E, WING_N], []], [[POD_E, WING_N], [POD_E, POD_N], []], [[POD_E, POD_N], [0, POD_N], [[8, 12, 0, 19, 0.4], [14, 18, 0, 19, 0.4], [30, 31.4, 0, 18.4, 0.3]]], [[0, POD_N], [0, -TD], []]]
  hotel(m, () => {
    for (const [A, B, h] of walls) on(m, A, B, L => { render(m); sheet(m, 0, L, 12, YP, near ? h : []); render(m, COL.ledge); shelf(m, 0, L, YP, -0.3, 0, true); if (near) { render(m); m.quad([L, TER, -0.3], [0, TER, -0.3], [0, YP, -0.3], [L, YP, -0.3]); render(m, COL.ledge); m.box(L / 2, YP - 0.5, 0.03, L, 0.12, 0.1, 'new') } })
    m.look({ tex: TEX.footpath_tile, col: 0x9a958b, rough: 0.9, age: 0.5 }); m.quad([TW, TER, 0], [WING_E, TER, 0], [WING_E, TER, WING_N], [TW, TER, WING_N]).quad([0, TER, -TD], [POD_E, TER, -TD], [POD_E, TER, POD_N], [0, TER, POD_N])
    if (!near) return
    const doors = (A: P, B: P, f: () => void) => on(m, A, B, f)
    doors([TW, 0], [WING_E, 0], () => { m.look({ col: 0x4b4338, rough: 0.7 }); face(m, 17.2, 19.4, 13, 21.2, -0.8) }) // blind recess near the E end
    // E front: three small louvres, dark canopy over a door at the N end (panorama of Jan 2025)
    doors([WING_E, 0], [WING_E, WING_N], () => { m.look({ col: 0x6b6a64, rough: 0.7 }); for (const x of [8, 14, 20]) { m.box(x, 22.6, 0, 1.5, 1.1, 0.08, 'n'); m.look({ col: 0x47463f, rough: 0.8 }); for (let k = 0; k < 5; k++) face(m, x - 0.65, x + 0.65, 22.72 + k * 0.19, 22.8 + k * 0.19, 0.05); m.look({ col: 0x6b6a64, rough: 0.7 }) }
      m.glass(0x4a4f50, 0.4, 0.7, 21, { rooms: ROOMS.lobby, spandrel: 0, joints: 1 }); face(m, 29.5, 33.5, 12.6, 16.4, -1.2, 0, 0, 2, 1); m.look({ col: 0x3b352e, rough: 0.6 }).box(31.5, 16.4, 1.1, 5.4, 0.35, 2.4, 'n'); m.look({ col: 0xfff0cc, glow: 0.8, age: 0 }).box(31.5, 16.36, 1.1, 0.5, 0.04, 0.5, 't') })
    // back lane: two shutters and a steel door. guess
    doors([POD_E, POD_N], [0, POD_N], () => { m.look({ tex: TEX.shutter, col: 0x8f928f, rough: 0.6, metal: 0.4, age: 0.7 }); face(m, 8, 12, 13.6, 19, -0.4); face(m, 14, 18, 13.8, 19, -0.4); m.look({ col: 0x58544c, rough: 0.6 }); face(m, 30, 31.4, 14.4, 18.4, -0.3) })
  })
}
/** Terrace on the wing: planting along the S edge, white lattice and pergola on the E side, shed with three arches in its S gable, white tent. */
export function terrace(m: Mesher, _c: Ctx, near = true) {
  hotel(m, () => {
    const x0 = 66.6, x1 = 75.4, xm = 71, z0 = -3.4, z1 = -17, e = TER + 2.9, r = TER + 4.7 // guess: size of the shed, about half the width of the wing
    // gable with three arches
    on(m, [x0, z0], [x1, z0], L => {
      m.look({ tex: TEX.plaster_clean, col: COL.white, rough: 0.85, age: 0.4 }); const arch = [1.75, L / 2, L - 1.75], hw = 0.75, sp = TER + 1.35, k = near ? 6 : 2, roof = (x: number) => e + (r - e) * (1 - Math.abs(x - L / 2) / (L / 2)); let x = 0
      for (const c of arch) { m.quad([x, TER, 0], [c - hw, TER, 0], [c - hw, roof(c - hw), 0], [x, roof(x), 0]); for (let i = 0; i < k; i++) { const t0 = Math.PI * (1 - i / k), t1 = Math.PI * (1 - (i + 1) / k), a = c + hw * Math.cos(t0), b = c + hw * Math.cos(t1), ya = sp + hw * Math.sin(t0), yb = sp + hw * Math.sin(t1); if (a < L / 2 && b > L / 2) { m.quad([a, ya, 0], [L / 2, sp + hw, 0], [L / 2, r, 0], [a, roof(a), 0]).quad([L / 2, sp + hw, 0], [b, yb, 0], [b, roof(b), 0], [L / 2, r, 0]) } else m.quad([a, ya, 0], [b, yb, 0], [b, roof(b), 0], [a, roof(a), 0]) } x = c + hw }
      m.quad([x, TER, 0], [L, TER, 0], [L, e, 0], [x, roof(x), 0]); m.look({ col: 0x35302a, rough: 0.9 }); for (const c of arch) face(m, c - hw, c + hw, TER, sp + hw, -0.5)
    })
    m.look({ tex: TEX.plaster_clean, col: COL.white, rough: 0.85, age: 0.5 }); m.quad([x1, TER, z0], [x1, TER, z1], [x1, e, z1], [x1, e, z0]).quad([x0, TER, z1], [x0, TER, z0], [x0, e, z0], [x0, e, z1]); m.quad([x1, TER, z1], [x0, TER, z1], [x0, e, z1], [x1, e, z1]); const G = m.v(x1, e, z1, 0, 0, -1, 0, 0), H = m.v(x0, e, z1, 0, 0, -1, 9, 0), I = m.v(xm, r, z1, 0, 0, -1, 4.5, 2); m.tri(G, H, I)
    const ov = 0.6, d = 0.6 * (r - e) / (x1 - xm); m.look({ tex: TEX.corrugated, col: 0x54575a, rough: 0.7, metal: 0.3, age: 0.6 }); m.quad([xm, r + 0.06, z1 - ov], [xm, r + 0.06, z0 + ov], [x0 - ov, e - d + 0.06, z0 + ov], [x0 - ov, e - d + 0.06, z1 - ov]).quad([xm, r + 0.06, z0 + ov], [xm, r + 0.06, z1 - ov], [x1 + ov, e - d + 0.06, z1 - ov], [x1 + ov, e - d + 0.06, z0 + ov])
    if (near) { m.look({ col: 0xd8d5cc, rough: 0.7 }); m.quad([x0 - ov, e - d, z1 - ov], [x0 - ov, e - d, z0 + ov], [xm, r, z0 + ov], [xm, r, z1 - ov]).quad([xm, r, z1 - ov], [xm, r, z0 + ov], [x1 + ov, e - d, z0 + ov], [x1 + ov, e - d, z1 - ov]) }
    // small tiled roof and the white tent with a round back
    m.look({ tex: TEX.plaster_clean, col: COL.render, rough: 0.9 }).box(71, TER, -19.6, 7, 2.6, 3.4, 'b'); m.look({ col: 0xb08a5e, rough: 0.9, age: 0.5 }).box(71, TER + 2.6, -19.6, 7.6, 0.22, 4, near ? '' : 'b')
    const T0 = 68.6, T1 = 77.6, za = -23, zb = -33, n = near ? 10 : 4, tc = (i: number): readonly [number, number] => { const t = Math.PI * i / n; return [(T0 + T1) / 2 - Math.cos(t) * (T1 - T0) / 2, TER + 1.9 + Math.sin(t) * 2] }; m.look({ tex: TEX.fabric, col: 0xf0efea, rough: 0.8, age: 0.3 })
    for (let i = 0; i < n; i++) { const a = tc(i), b = tc(i + 1); m.quad([b[0], b[1], za], [b[0], b[1], zb], [a[0], a[1], zb], [a[0], a[1], za]); if (near) m.quad([a[0], a[1] - 0.02, za], [a[0], a[1] - 0.02, zb], [b[0], b[1] - 0.02, zb], [b[0], b[1] - 0.02, za]) }
    m.look({ col: 0xc9ccce, rough: 0.4, metal: 0.6 }); for (const x of [T0, T1]) for (const z of [za, (za + zb) / 2, zb]) m.box(x, TER, z, 0.1, 1.9, 0.1, 'bt')
    if (!near) return
    // white lattice on the E parapet, flat brown pergola behind it
    m.look({ col: COL.white, rough: 0.7, age: 0.4 }); on(m, [WING_E - 0.15, 0], [WING_E - 0.15, WING_N], L => { const k = 12; for (let i = 0; i <= k; i++) m.box(0.1 + (L - 0.2) * i / k, YP, 0, 0.12, 1.05, 0.12, 'b'); m.box(L / 2, YP + 1, 0, L, 0.08, 0.14, 'b'); m.look({ tex: PATTERN.mesh, col: COL.white, pitch: 0.16, fill: 0.3, rough: 0.7 }, BUCKET.CUT); m.quad([0, YP, 0.01], [L, YP, 0.01], [L, YP + 1, 0.01], [0, YP + 1, 0.01]).quad([L, YP, -0.01], [0, YP, -0.01], [0, YP + 1, -0.01], [L, YP + 1, -0.01]) })
    m.look({ col: COL.wood, rough: 0.8, age: 0.5 }); for (const z of [-4, -8, -12, -16]) for (const x of [76.2, 78.4]) m.box(x, TER, z, 0.16, 2.7, 0.16, 'bt'); for (const x of [76.2, 78.4]) m.box(x, TER + 2.7, -10, 0.14, 0.2, 13.4, ''); for (let i = 0; i < 17; i++) m.box(77.3, TER + 2.9, -3.7 - i * 0.79, 3, 0.12, 0.08, '')
  })
}
/** Shrubs along the edges of the terrace, seen from the road as an uneven green line on top of the wall. */
export function shrubs(m: Mesher) {
  hotel(m, () => { m.look({ tex: TEX.plaster_clean, col: COL.wing, rough: 0.9 }); m.box(68.6, TER, -1.35, 20.4, 0.55, 0.12, 'b'); m.look({ tex: TEX.soil_red, rough: 1 }); m.quad([TW + 0.4, TER + 0.45, -0.3], [78.8, TER + 0.45, -0.3], [78.8, TER + 0.45, -1.3], [TW + 0.4, TER + 0.45, -1.3])
    for (let i = 0; i < 17; i++) { const x = TW + 1 + i * 1.2, h = 1.9 - i * 0.055 + ((i * 7) % 5) * 0.16; ball(m, x, TER + 0.35, -0.8, 0.62 + ((i * 3) % 4) * 0.07, h, [0x6f8a3c, 0x55762f, 0x86983f][i % 3], 7, 4) } })
}
