import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { JPM, OCT, on, type P, type Piece } from './frame'
import { ROOF } from './west'
/**
 * Roofs of JPMorgan and Octave as aerial pictures of 2026 show them (docs/research/apple-views.md, 01, 02 and 16, looked at for facts only): places and sizes of solar groups, coolers, rooms, ducts and
 * the steel frame measured with solved cameras, +-1 m on the plan, +-1 m in height. guess: what lies under the map's own labels is left empty; small pipes; heights of the low boxes.
 * JPMorgan: x = metres from the N corner along the long side, z = metres out over the north-west line (the road side of the bar lies at z -28).
 * Octave: x = metres from the E corner along the front, z = minus the metres behind the front.
 */
const DEEP = 3.4, PALE = { col: 0xd4d5d2, rough: 0.6, age: 0.35 }, STEEL = { col: 0x8f9496, rough: 0.6, metal: 0.3, age: 0.3 }, ROOM = { tex: TEX.plaster_stained, col: 0xc9c9c5, rough: 0.85, age: 0.5 }, SHEET = { tex: TEX.corrugated, col: 0xc2ccd2, rough: 0.6, age: 0.35 }, DARK = { col: 0x1c2024, rough: 0.7 }, PV = { col: 0x1d2530, rough: 0.28, metal: 0.1, age: 0.15 }
const box = (m: Mesher, x0: number, x1: number, z0: number, z1: number, y: number, h: number, skip = 'b') => m.box((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, h, z1 - z0, skip)
const flat = (m: Mesher, x0: number, x1: number, z0: number, z1: number, y: number) => m.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0])
/** Group of panels on low legs, tilted, with pale joints. */
function solar(m: Mesher, x0: number, x1: number, z0: number, z1: number, y: number, nx = 3, nz = 4, rise = 0.35) {
  const a = y + 0.45, b = a + rise, Y = (z: number) => a + (b - a) * (z1 - z) / (z1 - z0); m.look(PV).quad([x0, a, z1], [x1, a, z1], [x1, b, z0], [x0, b, z0]); m.look(STEEL).quad([x1, y, z0], [x0, y, z0], [x0, b, z0], [x1, b, z0]).quad([x0, y, z1], [x1, y, z1], [x1, a, z1], [x0, a, z1])
  m.look({ col: 0x8e979e, rough: 0.5, age: 0.1 }); for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx; m.quad([x - 0.035, a + 0.012, z1], [x + 0.035, a + 0.012, z1], [x + 0.035, b + 0.012, z0], [x - 0.035, b + 0.012, z0]) } for (let i = 1; i < nz; i++) { const z = z0 + (z1 - z0) * i / nz; m.quad([x0, Y(z) + 0.012, z + 0.035], [x1, Y(z) + 0.012, z + 0.035], [x1, Y(z) + 0.012, z - 0.035], [x0, Y(z) + 0.012, z - 0.035]) }
}
/** Big white cooler with fans on top, open slats in the lower half of its sides. */
function cooler(m: Mesher, x0: number, x1: number, z0: number, z1: number, y: number, nx: number, nz: number, h = 2.6) {
  m.look(PALE); box(m, x0, x1, z0, z1, y + 0.4, h - 0.4, ''); m.look({ tex: TEX.shutter, col: 0x6d7477, rough: 0.7 }); const o = 0.03, a = y + 0.7, b = y + h * 0.62; m.quad([x0 + 0.3, a, z1 + o], [x1 - 0.3, a, z1 + o], [x1 - 0.3, b, z1 + o], [x0 + 0.3, b, z1 + o]).quad([x1 + o, a, z1 - 0.3], [x1 + o, a, z0 + 0.3], [x1 + o, b, z0 + 0.3], [x1 + o, b, z1 - 0.3]).quad([x0 - o, a, z0 + 0.3], [x0 - o, a, z1 - 0.3], [x0 - o, b, z1 - 0.3], [x0 - o, b, z0 + 0.3]).quad([x1 - 0.3, a, z0 - o], [x0 + 0.3, a, z0 - o], [x0 + 0.3, b, z0 - o], [x1 - 0.3, b, z0 - o])
  const r = Math.min((x1 - x0) / nx, (z1 - z0) / nz) * 0.33; for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const x = x0 + (x1 - x0) * (i + 0.5) / nx, z = z0 + (z1 - z0) * (k + 0.5) / nz; m.look(PALE).lathe(x, y + h, z, [[r + 0.1, 0], [r + 0.1, 0.3], [r, 0.3]], 6); m.look(DARK).lathe(x, y + h, z, [[r, 0.2], [0.02, 0.2]], 6) }
}
/** Rows of dark finned coolers side by side. */
const fins = (m: Mesher, x0: number, x1: number, z0: number, z1: number, y: number, n: number, col = 0x5a6165) => { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { m.look({ tex: TEX.shutter, col, rough: 0.65, metal: 0.2, age: 0.3 }); box(m, x0 + i * w + 0.2, x0 + (i + 1) * w - 0.45, z0, z1, y + 0.3, 1.5, 'b'); m.look(DARK); for (let z = z0 + 0.7; z < z1 - 0.6; z += 1.5) flat(m, x0 + i * w + 0.45, x0 + (i + 1) * w - 0.7, z, z + 1.05, y + 1.815) } }
/** Duct with its feet. */
const duct = (m: Mesher, x0: number, x1: number, z0: number, z1: number, y: number, h: number, look: object) => { m.look(look); box(m, x0, x1, z0, z1, y + 0.5, h, ''); m.look(STEEL); const long = x1 - x0 > z1 - z0, n = Math.max(1, Math.round((long ? x1 - x0 : z1 - z0) / 4)); for (let i = 0; i <= n; i++) { const t = (i + 0.2) / (n + 0.4), x = long ? x0 + (x1 - x0) * t : (x0 + x1) / 2, z = long ? (z0 + z1) / 2 : z0 + (z1 - z0) * t; m.box(x, y, z, long ? 0.12 : x1 - x0, 0.5, long ? z1 - z0 : 0.12, 'tb') } }
/** Room on the roof: rendered walls, slab with a lip, a door and louvres. */
function room(m: Mesher, x0: number, x1: number, z0: number, z1: number, y: number, h: number, look: object = ROOM) {
  m.look(look); box(m, x0, x1, z0, z1, y, h, 'b'); m.look({ tex: TEX.concrete, col: 0xb3b1ab, rough: 0.9, age: 0.6 }); box(m, x0 - 0.15, x1 + 0.15, z0 - 0.15, z1 + 0.15, y + h, 0.18, ''); m.look(DARK); m.quad([x0 + 0.8, y, z1 + 0.03], [x0 + 1.8, y, z1 + 0.03], [x0 + 1.8, y + Math.min(h - 0.1, 2.1), z1 + 0.03], [x0 + 0.8, y + Math.min(h - 0.1, 2.1), z1 + 0.03]); if (z1 - z0 > 4 && h > 1.8) m.look({ tex: TEX.shutter, col: 0x7b8286, rough: 0.7 }).quad([x1 + 0.03, y + h - 1.4, z1 - 0.9], [x1 + 0.03, y + h - 1.4, z0 + 0.9], [x1 + 0.03, y + h - 0.4, z0 + 0.9], [x1 + 0.03, y + h - 0.4, z1 - 0.9])
}
/** Floor sunk 3.4 m behind the glass parapet: pale sheet inside with a post every 5 m and a rail half way up, white coping. */
function deck(m: Mesher, p: readonly P[], top: number, near: boolean, col = 0xaeaca6) {
  m.look({ tex: TEX.concrete, col, rough: 0.9, age: 0.4 }).cap(p, near ? top - DEEP : top - 0.7); if (!near) return
  p.forEach((A, i) => on(m, A, p[(i + 1) % p.length], L => { const y = top - DEEP, z = -0.7; m.look({ col: 0xc3c4c1, rough: 0.7, age: 0.35 }).quad([L, y, z], [0, y, z], [0, top, z], [L, top, z]); m.look(PALE).quad([0, top + 0.03, 0.5], [L, top + 0.03, 0.5], [L, top + 0.03, z], [0, top + 0.03, z]); if (L < 5) return
    m.look({ col: 0xdededa, rough: 0.6, age: 0.25 }); const n = Math.round(L / 5); for (let k = 1; k < n; k++) m.box(L * k / n, y, z - 0.11, 0.16, DEEP - 0.1, 0.22, 'sbtew'); m.box(L / 2, y + 1.7, z - 0.08, L - 1.4, 0.12, 0.16, 'sew') }))
}
const JR = 101.6, OR = 102, J = JR - DEEP, O = OR - DEEP, BLUE = { tex: TEX.tarpaulin, col: 0x5b93b4, rough: 0.7, age: 0.3 }
const onJ = (m: Mesher, f: () => void) => on(m, JPM[1], JPM[2], f), onO = (m: Mesher, f: () => void) => on(m, OCT[0], OCT[1], f)
/** Plant room under a roof full of panels. */
const hall = (m: Mesher, x0: number, x1: number, z0: number, z1: number, y: number, top: number, look: object, near: boolean) => { m.look(look); box(m, x0, x1, z0, z1, y, top - y, 'bt'); m.look({ col: 0x2f363d, rough: 0.35, metal: 0.1, age: 0.25 }); flat(m, x0 - 0.2, x1 + 0.2, z0 - 0.2, z1 + 0.2, top); if (!near) return; m.look({ col: 0x7f878c, rough: 0.5, age: 0.15 }); const nx = Math.round((x1 - x0) / 2.1), nz = Math.round((z1 - z0) / 2.1); for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx; flat(m, x - 0.05, x + 0.05, z0 - 0.2, z1 + 0.2, top + 0.02) } for (let i = 0; i <= nz; i++) { const z = z0 + (z1 - z0) * i / nz; flat(m, x0 - 0.2, x1 + 0.2, z - 0.05, z + 0.05, top + 0.02) } }
export const roofs: readonly Piece[] = [
  (m, _, near) => { deck(m, JPM, JR, near, 0xcfcdc7); deck(m, ROOF, OR, near, 0x9f9d97) },
  (m, _, near) => onJ(m, () => {
    hall(m, 84.5, 107.3, -10, 6.4, J, 102.9, SHEET, near); if (!near) { m.look(ROOM); box(m, 108.4, 114, -1, 11, J, 4); m.look(PV); flat(m, 0, 20, -11.7, -4.3, J + 3); flat(m, 65, 83, -4, 11, J + 3); return }
    // north-east half: white floor with five groups of panels; coolers, a blue and white ducts behind them
    for (const [a, b, z0, z1] of [[0.9, 5.5, -11.7, -4.3], [7.4, 12.4, -12, -4.4], [14.2, 19, -12, -4.2], [21.6, 26.2, -6.2, -2.2], [28.4, 32.8, -5.9, -2.2]]) solar(m, a, b, z0, z1, J, 3, z1 - z0 > 5 ? 5 : 3)
    cooler(m, 54, 58, 2.8, 10.8, J, 1, 3); m.look({ col: 0xcfcbb9, rough: 0.7, age: 0.4 }); box(m, 59.4, 63.6, 2.4, 10.8, J + 0.3, 2); fins(m, 65.4, 83, -4.6, 9.6, J, 5)
    room(m, 47, 60.4, -22.4, -14.6, J, 2.7); room(m, 108.4, 114, -1, 11, J, 4)
  }),
  (m, _, near) => { if (near) onJ(m, () => {
    duct(m, 30, 44.4, -11.6, -9.4, J, 1.1, { tex: TEX.tarpaulin, col: 0x47689e, rough: 0.7, age: 0.3 }); duct(m, 44.6, 46.4, -20, -8.6, J, 0.9, BLUE); duct(m, 20.4, 31.6, -18.2, -16.4, J, 1.2, PALE); duct(m, 4, 19, -18, -16.8, J, 0.8, PALE); m.look({ col: 0xd9dbd9, rough: 0.5, age: 0.3 }).bar([97, J + 1.5, -23.6], [122, J + 1.5, -23.2], 0.75, 0.75, 9)
    // small rooms and boxes along the long side
    for (const [a, b, z0, z1, h] of [[3, 9, -26, -20.5, 1.6], [11, 16, -25.4, -20.8, 2.2], [22, 27, -25.6, -21, 2.4], [32, 41, -26, -20, 1.9], [62, 70, -25.6, -16, 2.6], [72, 79, -25.6, -18.6, 2.2], [81.5, 92, -25.8, -14.6, 2.8]]) room(m, a, b, z0, z1, J, h, h > 2.5 ? SHEET : ROOM)
    m.look({ tex: TEX.tarpaulin, col: 0xa8544a, rough: 0.8, age: 0.4 }); box(m, 93.6, 95, -22, -19.6, J, 1.1); cooler(m, 110, 113, -9, -4, J, 1, 2, 2); cooler(m, 116, 119, -12, -7, J, 1, 2, 2)
  }) },
  (m, _, near) => onO(m, () => {
    hall(m, 22.8, 44.6, -185, -154, O, 102.7, SHEET, near); m.look({ tex: TEX.acp_panel, col: 0xe3e4e0, rough: 0.5, age: 0.3 }); box(m, 41.6, 49.4, -153.6, -146, O, 7.2, 'bt'); if (!near) { m.look(PV); flat(m, 23.6, 30, -102, -35, O + 3.1); return }
    m.look(DARK); flat(m, 41.9, 49.1, -153.3, -146.3, O + 5.6); m.look({ col: 0xc9cac6, rough: 0.6, age: 0.3 }); for (const [a, b, z0, z1] of [[41.6, 49.4, -153.6, -153.3], [41.6, 49.4, -146.3, -146], [41.6, 41.9, -153.3, -146.3], [49.1, 49.4, -153.3, -146.3]]) flat(m, a, b, z0, z1, O + 7.2)
    for (const d of [34.6, 40.8, 47.2, 54.6, 82, 89.8, 96.8]) solar(m, 24.2, 29.8, -d - 5.2, -d, O, 3, 4); for (const d of [114.2, 120.5]) solar(m, 23.6, 35.2, -d - 5, -d, O, 6, 4); solar(m, 26.4, 32, -133.2, -128, O, 3, 4)
    for (const d of [134.8, 138.2]) { m.look(PALE); box(m, 26.8, 40.2, -d - 2.4, -d, O + 0.4, 2, ''); m.look(DARK); for (let x = 27.4; x < 39.6; x += 1.5) flat(m, x, x + 1.05, -d - 2, -d - 0.4, O + 2.42) }
    m.look(BLUE); m.quad([25.4, O + 2.1, -146.2], [38.4, O + 2.1, -146.2], [38.4, O + 2.7, -151.4], [25.4, O + 2.7, -151.4]); m.look(STEEL); for (const x of [25.7, 32, 38.1]) for (const d of [146.5, 151.1]) m.box(x, O, -d, 0.12, 2.3, 0.12, 'tb')
  }),
  (m, _, near) => { if (near) onO(m, () => {
    for (const [s, d] of [[13, 165.6], [4.8, 164.6], [13.6, 175], [4.8, 175.2], [-3.2, 175.2]]) cooler(m, s, s + 6.2, -d - 7, -d, O, 2, 2, 3); m.look(ROOM); box(m, 18.2, 48, -203.4, -198.6, O, 2.2); // long low walls and ducts beside the hall, across the whole end (26)
    m.look({ tex: TEX.plaster_stained, col: 0xb9b7b0, rough: 0.85, age: 0.5 }); box(m, 3, 47.5, -189.4, -187.8, O, 3.3); for (let x = 5; x < 47; x += 4.2) box(m, x, x + 0.35, -190, -189.4, O, 3.3); m.look({ col: 0xc4c5c1, rough: 0.6, age: 0.4 }); box(m, 3.4, 47, -192.6, -191, O + 0.5, 1.5, ''); m.look({ col: 0x9f7f68, rough: 0.8, age: 0.5 }); box(m, 6, 45, -190.9, -190.1, O + 2.4, 0.5, ''); solar(m, 18.6, 29, -203, -199, O + 2.2, 6, 3)
  }) },
  (m, _, near) => { if (near) onO(m, () => {
    // stair houses; the steel struts that 01 shows beside them carry the board on the roof (west.ts)
    room(m, 40.4, 49, -53, -46.2, O, 5, SHEET); room(m, 45.2, 49, -82, -75, O, 4.6, SHEET)
    // the head block at the road: two blue containers, a brown one with its duct, three rows of coolers
    m.look(BLUE); box(m, 19, 31.4, -14.6, -12, O, 2.4); box(m, 35.6, 40, -38, -33, O, 2.5); m.look({ col: 0x9a6552, rough: 0.7, age: 0.4 }); box(m, 39, 42.6, -21.6, -17.4, O, 2.7); duct(m, 40.4, 41.6, -37, -22, O, 1, { col: 0xb0683f, rough: 0.7, age: 0.4 }); fins(m, 7.8, 17.6, -26, -14, O, 3, 0x767d80)
    for (const [a, b, z0, z1, h] of [[31, 38, -8, -3, 1.2], [43, 48.4, -44, -39, 1.8], [33, 39, -74, -66, 2.2], [32, 38, -110, -100.4, 2.4], [40, 48.4, -99, -86, 2.6], [38, 46.4, -118.4, -110.6, 2.2]]) room(m, a, b, z0, z1, O, h); m.look({ col: 0xa3553c, rough: 0.7, age: 0.4 }); box(m, 39, 42, -107, -103, O, 1.8); duct(m, 36, 37.2, -98, -76, O, 0.9, STEEL)
  }) },
]
