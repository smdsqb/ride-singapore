import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { letters, words } from '../../build/letters'
import type { Ctx } from '../../core/types'
import { cheek, fine, inset, low, lump, on, type P, pane, q, rnd, slab } from './frame'
/**
 * Arete Hospitals, built as BN Tech Square. Outline g-871_1154. Roof edge at y 57.8 (picture 23, camera solved), 12 storeys of 3.85 m of glass over a set-back ground floor, counted on KartaView 10828969/147.
 * North front in a frame of dark stone, stone strips 9 to 10 m wide on both sides of its corners, two white frames with open terraces: the upper one storey high, the lower three.
 */
export const SE: P = [-860, 1183.4], NE: P = [-849.4, 1130.6], NW: P = [-881.8, 1124.1], SW: P = [-893.3, 1176.9], AR: readonly P[] = [SE, NE, NW, SW]
const F = 8.4, S = 3.85, TOP = 57.8, GT = 55.4, K = (k: number) => F + k * S
const glass = (m: Mesher, seed: number) => m.glass(PANE.petrol[0], 0.62, 0.55, seed, { spandrel: 0.2, joints: 1 }), stone = (m: Mesher, col = 0x5d6165) => m.look({ tex: 22, col, rough: 0.5, age: 0.3 }), white = (m: Mesher) => m.look({ tex: 23, col: 0xeceeec, rough: 0.5, age: 0.25 })
/** Strip of grey stone slabs, light and dark ones scattered over it. guess: which. */
function strip(m: Mesher, x0: number, x1: number, seed: number) {
  stone(m, 0x85888b); slab(m, x0, x1, F - 1, TOP, -0.5, 0.35, 'nb'); if (!fine()) return
  for (let i = 0; i < 46; i++) { const w = 1.15, h = 2.1, c = Math.floor(rnd(i * 3.7 + seed) * 7.9), r = Math.floor(rnd(i * 5.3 + seed * 3) * 18), x = x0 + 0.15 + c * w; if (x + w > x1 || r > 16) continue; stone(m, rnd(i + seed * 9) > 0.45 ? 0xb9bbba : 0x6a6d71); q(m, x, x + w, F + 1 + r * h, F + 1 + r * h + h * (rnd(i * 2.1) > 0.6 ? 2 : 1), 0.355 + (i % 23) * 0.002) }
  white(m); m.look({ col: 0xf4f5f4, rough: 0.5, glow: 1 }); words(m, 'Arete', (x0 + x1) / 2, TOP - 5.6, 0.4, 2.2, { mid: true, d: 0.14, w: 0.16 }); letters(m, 'HOSPITALS', (x0 + x1) / 2, TOP - 7, 0.4, 0.62, 0.08)
}
/** Ground floor set back behind stone piers, ledge above it. */
function foot(m: Mesher, L: number, lo: number, seed: number) {
  m.glass(0x24343c, 0.5, 0.8, seed, { spandrel: 0.1, rooms: ROOMS.lobby, joints: 2 }); pane(m, 0, L, lo, F - 0.9, -1.4, 2.2, lo, F - lo); stone(m); slab(m, 0, L, F - 0.9, F, -1.4, 0.4); if (!fine()) return
  for (let i = 0; i <= Math.round(L / 8); i++) { const x = Math.min(L - 1.1, L * i / Math.round(L / 8)); slab(m, x, x + 1.1, lo, F - 0.9, -1.2, -0.1, 'nbt') }
}
export function eastSide(m: Mesher, ctx: Ctx) {
  const lo = low(ctx, AR); on(m, SE, NE, L => {
    foot(m, L, lo, 71); glass(m, 72); pane(m, 0, L - 9.3, F, GT, 0, 1.5, F, S); strip(m, L - 9.3, L, 3); m.look({ tex: 23, col: 0x4b5054, rough: 0.6 }); slab(m, 0, L - 9.3, GT - 0.02, GT + 0.35, -0.4, 0.1); if (!fine()) return
    // top-hung sashes: the darker panes in four upright rows (street photo of 2022), a few of them open
    for (let i = 0; i < 40; i++) { const x = [8.4, 19.4, 25.6, 35.5][i % 4] + (rnd(i) > 0.5 ? 0.1 : 0), k = Math.floor(rnd(i * 2.7) * 12); m.look({ col: 0x20282e, rough: 0.4 }); for (const [a, b, c, d] of [[0, 1.3, 0, 0.06], [0, 1.3, 1.1, 1.16], [0, 0.06, 0, 1.16], [1.24, 1.3, 0, 1.16]]) q(m, x + a, x + b, K(k) + 1.2 + c, K(k) + 1.2 + d, 0.03); if (i % 4 === 3) { m.look({ col: 0x9fb0ba, rough: 0.25 }); m.quad([x, K(k) + 1.2, 0.35], [x + 1.3, K(k) + 1.2, 0.35], [x + 1.3, K(k) + 2.36, 0.05], [x, K(k) + 2.36, 0.05]) } }
  })
}
/** White frame that stands out from the glass; `n` open storeys in it, each with a dark room, a rail and a light. */
function box(m: Mesher, x0: number, x1: number, k0: number, n: number) {
  const y0 = K(k0) - 0.9, y1 = K(k0 + n) + 0.45, w = 0.95, z = 1; white(m); slab(m, x0, x1, y0, K(k0), 0, z, 'n'); slab(m, x0, x1, y1 - w, y1, 0, z); slab(m, x0, x0 + w, K(k0), y1 - w, 0, z, 'nbt'); slab(m, x1 - w, x1, K(k0), y1 - w, 0, z, 'nbt'); for (let k = 1; k < n; k++) slab(m, x0 + w, x1 - w, K(k0 + k) - 0.35, K(k0 + k) + 0.35, 0, z - 0.08, 'new')
  m.look({ col: 0x22282b, rough: 0.8, glow: 0.12 }); q(m, x0 + w, x1 - w, K(k0), y1 - w, 0.06); if (!fine()) return; m.look({ col: 0x5f676b, rough: 0.6 }); const c = n > 1 ? 1 : 3; for (let i = 1; i <= c; i++) { const x = x0 + (x1 - x0) * i / (c + 1); slab(m, x - 0.3, x + 0.3, K(k0), y1 - w, 0.06, 0.3, 'nbt') }
  m.look({ col: 0xb8bec0, rough: 0.35, metal: 0.4 }); for (let k = 0; k < n; k++) for (const h of [0.75, 1.1]) slab(m, x0 + w, x1 - w, K(k0 + k) + (k ? 0.35 : 0) + h, K(k0 + k) + (k ? 0.35 : 0) + h + 0.05, 0.7, 0.75, 'newb')
}
export function northSide(m: Mesher, ctx: Ctx) {
  const lo = low(ctx, AR); on(m, NE, NW, L => {
    foot(m, L, lo, 74); glass(m, 75); pane(m, 1.8, L - 0.9, F, 54.4, 0, 1.5, F, S); stone(m, 0x4e5256); slab(m, 0, 1.8, F, TOP, 0, 0.6, 'nb'); slab(m, L - 0.9, L, F, TOP, 0, 0.6, 'nb'); slab(m, 1.8, L - 0.9, 56.2, TOP, -1, 0.6)
    m.look({ col: 0x2b2f32, rough: 0.8 }); q(m, 1.8, L - 0.9, 54.4, 56.2, -1); box(m, 0.135 * L, 0.818 * L, 8, 1); box(m, 0.278 * L, 0.61 * L, 4, 3); if (!fine()) return
    stone(m, 0x4e5256); for (let i = 1; i < 6; i++) slab(m, 1.8 + i * 5, 2.4 + i * 5, 54.4, 56.2, -1, 0.2, 'nbt'); m.look({ col: 0xf4f5f4, rough: 0.5, glow: 1 }); letters(m, 'ARETE HOSPITALS', 0.47 * L, 50.9, 0.06, 2.3, 0.14, 0.16)
  })
}
/** West side: stone strip, glass with one row of small sashes, dark slot, a lower part; the roof storey of rendered wall stands above. South side guess: plain glass. */
export function westSouth(m: Mesher, ctx: Ctx) {
  const lo = low(ctx, AR); on(m, NW, SW, L => {
    foot(m, L, lo, 77); strip(m, 0, 9.8, 8); glass(m, 78); pane(m, 9.8, 35.6, F, GT, 0, 1.5, F, S); pane(m, 42, L, F, 53, 0, 1.5, F, S); m.glass(0x14283a, 0.5, 0.4, 79, { spandrel: 0.2 }); pane(m, 35.6, 42, F, GT, -1.5, 1.5, F, S); m.look({ col: 0x33393d, rough: 0.6 }); cheek(m, 35.6, F, GT, -1.5, 0, 1); cheek(m, 42, F, 53, -1.5, 0, -1); q(m, 42, L, 53, GT, -1.5)
    m.look({ tex: 23, col: 0x4b5054, rough: 0.6 }).quad([42, 53, 0], [L, 53, 0], [L, 53, -1.5], [42, 53, -1.5]); if (fine()) { m.look({ col: 0x1d2328, rough: 0.4 }); for (let k = 0; k < 12; k++) q(m, 18.5, 19.4, K(k) + 1.1, K(k) + 2.5, 0.03) }
  })
  on(m, SW, SE, L => { foot(m, L, lo, 80); glass(m, 81); pane(m, 0, L, F, GT, 0, 1.5, F, S) })
}
/** Roof: rendered plant storey in the west, blue sheet-metal room, tank house with pipes at the east edge. */
export function roof(m: Mesher) {
  const T = 11.3; m.look({ tex: 20, col: 0xb9b6ad, rough: 0.9, age: 0.7 }).cap(inset(AR, 0.05), GT - 0.05); m.look({ tex: 18, col: 0xb3afa3, rough: 0.9, age: 0.6 }); lump(m, -883.4, GT - 0.05, 1149.5, 4.5, 3.6, 30, 12.3); lump(m, -861.5, GT - 0.05, 1158, 6, 4.4, 15, T); m.look({ tex: 25, col: 0x3f82bd, rough: 0.5, age: 0.4 }); lump(m, -873.4, GT - 0.05, 1156, 9, 5.1, 14, T); if (!fine()) return
  m.look({ col: 0x8d9296, rough: 0.5, metal: 0.4 }); for (let i = 0; i < 7; i++) { const z = 1152.5 + i * 1.9; m.bar([-864 - i * 0.35, GT + 4.7, z], [-858.8 - i * 0.35, GT + 4.7, z + 1], 0.2, 0.2, 6) } m.look({ tex: 28, rough: 0.5, metal: 0.5 }); for (let i = 0; i < 4; i++) lump(m, -876 + i * 4.2, GT, 1172 + i * 0.8, 3.2, 2, 5, T)
}
