import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { words, wordsWidth } from '../../build/letters'
import { TEX } from '../../core/texindex'
import { cheek, fine, pane, q, rnd, slab } from './frame'
/** Pieces of the street front. x along the wall, y world height, z out of the wall. */
export const plaster = (m: Mesher, col: number, age = 0.7) => m.look({ tex: TEX.plaster_stained, col, rough: 0.9, age }), panel = (m: Mesher, col: number) => m.look({ tex: TEX.acp_panel, col, rough: 0.45, age: 0.35 }), trim = (m: Mesher, col = 0xe2e3df) => m.look({ tex: TEX.plaster_clean, col, rough: 0.6, age: 0.4 })
/** Bays of a shop floor: from a to b, shut or open, c the middle of the door. */
export function bays(x0: number, x1: number, bay: number, seed: number) { const n = Math.max(1, Math.round((x1 - x0) / bay)), w = (x1 - x0) / n; return Array.from({ length: n }, (_, i) => { const a = x0 + i * w; return { a, b: a + w, shut: rnd(seed + i * 3.1) > 0.72, c: a + w * (0.3 + 0.4 * rnd(seed * 2 + i)) } }) }
/** Recessed ground floor: shop windows and doors 1.8 m behind the front between piers, some bays with roller shutters, lit soffit, plinth with a step. guess: which bays are shut, doors. */
export function shops(m: Mesher, x0: number, x1: number, lo: number, g: number, top: number, bay: number, seed: number, col: number, d = 1.8) {
  if (!fine()) { m.look({ col: 0x2b3135, rough: 0.7, glow: 0.2 }); q(m, x0, x1, lo, top, 0); return }
  const B = bays(x0, x1, bay, seed), n = B.length; m.look({ tex: TEX.concrete, col: 0x9b978f, rough: 0.9, age: 0.7 }); slab(m, x0, x1, lo, g + 0.3, -d, 0.02); slab(m, x0, x1, lo, g + 0.14, 0.02, 0.4)
  m.look({ col: 0xbdbab2, rough: 0.8, glow: 0.25 }).quad([x0, top, -d], [x1, top, -d], [x1, top, 0], [x0, top, 0]); plaster(m, col); cheek(m, x0, g, top, -d, 0, 1); cheek(m, x1, g, top, -d, 0, -1)
  for (let i = 0; i < n; i++) {
    const { a, b, shut, c } = B[i]
    if (shut) { m.look({ tex: TEX.shutter, col: [0x7f868a, 0x5b7c99, 0x9a9c98][(i + Math.floor(seed)) % 3], rough: 0.6, metal: 0.4, age: 0.6 }); q(m, a, b, g + 0.3, top - 0.7, -d + 0.04); m.look({ col: 0x565b5e, rough: 0.6 }); for (let y = g + 0.6; y < top - 0.8; y += 0.32) q(m, a + 0.1, b - 0.1, y, y + 0.05, -d + 0.05) }
    else { m.glass(0x2f3d42, 0.32, 0.9, seed + i, { spandrel: 0, rooms: ROOMS.shop, joints: 1 }); pane(m, a, b, g + 0.3, top - 0.7, -d + 0.04, 1.3, g + 0.3, top - 1 - g); m.look({ col: 0x1f2426, rough: 0.4 }); for (const s of [-0.95, 0, 0.95]) slab(m, c + s - 0.04, c + s + 0.04, g + 0.3, g + 2.6, -d + 0.04, -d + 0.12, 'nb'); slab(m, c - 0.99, c + 0.99, g + 2.55, g + 2.65, -d + 0.04, -d + 0.13); m.look({ col: 0xc7ccce, rough: 0.3, metal: 0.6 }); for (const s of [-0.14, 0.14]) slab(m, c + s - 0.02, c + s + 0.02, g + 1.1, g + 1.9, -d + 0.13, -d + 0.18, 'n') }
    m.look({ col: 0xd9d9d4, rough: 0.6, glow: shut ? 0 : 0.35 }); q(m, a, b, top - 0.7, top, -d + 0.05); plaster(m, col, 0.6); if (i) slab(m, a - 0.25, a + 0.25, g + 0.3, top, -d, -0.03, 'nbt')
  }
}
/** Name board with raised letters; without a text a plain board (nobody has mapped the shop). */
export function board(m: Mesher, x0: number, x1: number, y0: number, y1: number, text: string, back: number, fore = 0xf6f4ee, z = 0.02) {
  m.look({ tex: TEX.acp_panel, col: back, rough: 0.5, glow: 0.25, age: 0.3 }); if (!fine()) { q(m, x0, x1, y0, y1, z + 0.18); return } slab(m, x0, x1, y0, y1, z, z + 0.2); if (!text) return
  const h = Math.min((y1 - y0) * 0.56, (x1 - x0 - 0.8) / wordsWidth(text, 1, 0.15)); m.look({ col: fore, rough: 0.5, glow: 1 }); words(m, text, (x0 + x1) / 2, (y0 + y1 - h) / 2, z + 0.2, h, { mid: true, w: 0.15, d: 0.07 })
}
/** Window with reveal, sill and frame let into a wall by painting its dark pane in front and its frame round it. */
export function windows(m: Mesher, xs: readonly number[], ys: readonly number[], w: number, h: number, seed: number, frame = 0xd8d9d5) {
  if (!fine()) return
  m.glass(0x2b363b, 0.4, 0.4, seed, { spandrel: 0, rooms: ROOMS.office, joints: 0 }); for (const x of xs) for (const y of ys) q(m, x - w / 2, x + w / 2, y, y + h, 0.02, x, y, x + 1, y + 1)
  trim(m, frame); for (const x of xs) for (const y of ys) { slab(m, x - w / 2 - 0.1, x + w / 2 + 0.1, y - 0.12, y, 0, 0.16); slab(m, x - w / 2 - 0.08, x + w / 2 + 0.08, y + h, y + h + 0.1, 0, 0.12); q(m, x - 0.03, x + 0.03, y, y + h, 0.05) }
}
/** Wall towards the waste ground: no windows, dark streaks and patches of old damp. */
export function blind(m: Mesher, L: number, lo: number, top: number, col: number, seed: number) {
  plaster(m, col, 0.95); q(m, 0, L, lo, top, 0); if (!fine()) return; m.look({ tex: TEX.plaster_old, col: 0x7d827f, rough: 0.95, age: 0.9 })
  for (let i = 0; i < L / 3.2; i++) { const x = rnd(seed + i * 1.7) * (L - 0.4), a = top - rnd(seed + i * 2.9) * 5, h = 2 + rnd(seed + i * 4.1) * 6; q(m, x, x + 0.05 + rnd(i) * 0.09, Math.max(lo + 0.5, a - h), a, 0.012) }
}
/** Corrugated sheet roof with one slope, on posts or walls; x0..x1, z0 (front) .. z1 (back, lower number). */
export function sheet(m: Mesher, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, col: number, wall?: number) {
  m.look({ tex: TEX.corrugated, col, rough: 0.5, metal: 0.2, age: 0.5 }).quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]); if (wall !== undefined && fine()) { plaster(m, wall); const b = Math.min(y0, y1) - 2.4; m.box((x0 + x1) / 2, b, (z0 + z1) / 2, x1 - x0 - 0.5, 2.35, Math.abs(z0 - z1) - 0.5, 'bt') }
  if (!fine()) return; m.look({ tex: TEX.galvanised, col, rough: 0.5, age: 0.6 }); for (let x = x0 + 0.5; x < x1; x += 1) m.quad([x, y0 + 0.05, z0], [x + 0.09, y0 + 0.05, z0], [x + 0.09, y1 + 0.05, z1], [x, y1 + 0.05, z1]); m.look({ col: 0x4e5456, rough: 0.8 }).quad([x0, y1 - 0.04, z1], [x1, y1 - 0.04, z1], [x1, y0 - 0.04, z0], [x0, y0 - 0.04, z0])
}
export function tanks(m: Mesher, list: readonly (readonly [number, number])[], y: number) { if (fine()) for (const [x, z] of list) { m.look({ col: 0xe3e4e1, rough: 0.6, age: 0.6 }).lathe(x, y, z, [[0.75, 0], [0.75, 1.5], [0.3, 1.8], [0, 1.85]], 9) } }
export function grille(m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, col = 0x5a5f61) { if (!fine()) return; m.look({ tex: PATTERN.bars, pitch: 0.14, fill: 0.16, col, rough: 0.6 }, BUCKET.CUT); q(m, x0, x1, y0, y1, z) }
