// What stands on the tower. guess: kinds, number and rough place on the roof by eye from the owner's picture 17 (a solar field on a frame, one block with a round slab, a row of cooling towers along the E edge,
// tanks, ducts); sizes are ordinary sizes of such things. No other view of this roof is known.
import { BUCKET, PATTERN, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { COL, DECK, hotel } from './frame'
const box = (m: Mesher, s0: number, s1: number, o0: number, o1: number, y0: number, h: number, skip = 'b') => m.box((s0 + s1) / 2, y0, (o0 + o1) / 2, s1 - s0, h, Math.abs(o1 - o0), skip)
/** Solar field: five blocks of panels in rows, leaning a little to the S, on one steel frame over the middle of the roof. */
export function solar(m: Mesher, _c: Ctx, near = true) {
  hotel(m, () => {
    const s0 = 11, s1 = 49, o0 = -8, o1 = -25, n = 5, rows = near ? 6 : 1, y = DECK + 2.3, w = (s1 - s0 - (n - 1) * 0.7) / n, d = (o0 - o1) / rows
    for (let i = 0; i < n; i++) for (let k = 0; k < rows; k++) { const a = s0 + i * (w + 0.7), z = o0 - k * d, zb = z - d + (near ? 0.35 : 0), up = near ? 0.32 : 0.2
      m.look({ tex: TEX.none, col: 0x1d2b45, rough: 0.18, metal: 0.4, age: 0.25 }); m.quad([a, y, z], [a + w, y, z], [a + w, y + up, zb], [a, y + up, zb]); if (!near) continue
      m.look({ col: 0xb9bdc0, rough: 0.4, metal: 0.6 }); m.quad([a, y - 0.05, z + 0.02], [a + w, y - 0.05, z + 0.02], [a + w, y, z + 0.02], [a, y, z + 0.02]); m.quad([a + w, y + up - 0.12, zb], [a, y + up - 0.12, zb], [a, y + up, zb], [a + w, y + up, zb])
      for (let j = 1; j < 7; j++) { const x = a + w * j / 7; m.quad([x - 0.02, y + 0.012, z], [x + 0.02, y + 0.012, z], [x + 0.02, y + up + 0.012, zb], [x - 0.02, y + up + 0.012, zb]) } }
    if (!near) return
    m.look({ tex: TEX.galvanised, col: 0x9da3a5, rough: 0.6, metal: 0.5, age: 0.5 }); for (let i = 0; i <= n; i++) for (const z of [o0 - 0.4, (o0 + o1) / 2, o1 + 0.6]) { const x = i === n ? s1 - 0.2 : s0 + i * (w + 0.7) + 0.2; m.box(x, DECK, z, 0.14, 2.25, 0.14, 'bt') }
    for (const z of [o0 - 0.4, (o0 + o1) / 2, o1 + 0.6]) box(m, s0, s1, z - 0.07, z + 0.07, y - 0.2, 0.14, 'ew')
  })
}
/** Eight-sided block with a flat round slab on it, tanks in blue, ducts. */
export function block(m: Mesher, _c: Ctx, near = true) {
  hotel(m, () => {
    const c = 2.6, a = 25, b = 49, f = -27.5, g = -39.5; m.look({ tex: TEX.plaster_clean, col: COL.render, rough: 0.9, age: 0.45 })
    const r = [[a + c, f], [b - c, f], [b, f - c], [b, g + c], [b - c, g], [a + c, g], [a, g + c], [a, f - c]] as const; m.wall(r, DECK, DECK + 4.4, true); m.look({ tex: TEX.concrete, col: 0xb0a898, rough: 0.95, age: 0.6 }).cap(r, DECK + 4.4)
    const n = near ? 28 : 12, y = DECK + 4.4, x = 37, z = -33.5; m.look({ tex: TEX.concrete, col: 0xbdb5a5, rough: 0.9, age: 0.5 }).bar([x, y, z], [x, y + 0.8, z], 6.1, 6.1, n); m.bar([x, y + 0.8, z], [x, y + 1.15, z], 6.9, 6.9, n, true)
    if (!near) return
    m.look({ tex: TEX.plaster_clean, col: COL.wing, rough: 0.9 }); for (const [p, q, u, v, h] of [[5, 11, -31, -40, 3.2], [11, 15, -34, -40, 2.4]] as const) box(m, p, q, v, u, DECK, h) // low rooms in the NW corner
    m.look({ col: 0x57504a, rough: 0.8 }); box(m, 7, 8, -30.98, -30.9, DECK, 2.1, 'b'); box(m, a + 6, a + 7.2, f, f + 0.06, DECK, 2.1, 'b')
    m.look({ col: COL.blue, rough: 0.5, age: 0.5 }); for (const [p, q, u, v, h] of [[54.6, 57.2, -9.6, -11.8, 1.9], [32, 34.4, -1.6, -3.4, 1.7], [35, 37, -1.6, -3.2, 1.7], [1.6, 4.2, -36, -39, 2]] as const) box(m, p, q, v, u, DECK + 0.25, h)
    m.look({ tex: TEX.galvanised, col: 0xc3c7c8, rough: 0.45, metal: 0.6 }); box(m, 50.2, 51.2, -14, -36, DECK + 0.4, 0.7, 'b'); box(m, 44, 50.2, -26.2, -27, DECK + 0.4, 0.7, 'b'); box(m, 16, 25, -29.4, -30.2, DECK + 0.4, 0.6, 'b'); for (const x of [10.2, 11.3]) m.bar([x, DECK + 0.35, -7], [x, DECK + 0.35, -30], 0.16, 0.16, 6)
  })
}
/** Four cooling towers in a row along the E edge: green boxes with louvres and a fan on top. */
export function coolers(m: Mesher, _c: Ctx, near = true) {
  hotel(m, () => { for (let i = 0; i < 4; i++) { const z = -17 - i * 5.4, x = 54.4, y = DECK + 0.5; if (near) { m.look({ tex: TEX.concrete, col: 0xa09a8e, rough: 0.95 }); m.box(x, DECK, z, 3.9, 0.5, 4.6, 'b') }
    m.look({ col: COL.green, rough: 0.7, age: 0.55 }).box(x, y, z, 3.6, 3.3, 4.2, 'b'); if (!near) continue
    m.look({ tex: PATTERN.slats, col: 0x43594c, pitch: 0.18, fill: 0.55, rough: 0.8 }, BUCKET.CUT); m.quad([x + 1.82, y + 0.3, z + 1.9], [x + 1.82, y + 0.3, z - 1.9], [x + 1.82, y + 1.5, z - 1.9], [x + 1.82, y + 1.5, z + 1.9]).quad([x - 1.82, y + 0.3, z - 1.9], [x - 1.82, y + 0.3, z + 1.9], [x - 1.82, y + 1.5, z + 1.9], [x - 1.82, y + 1.5, z - 1.9])
    m.look({ col: 0x74927f, rough: 0.7, age: 0.4 }).bar([x, y + 3.3, z], [x, y + 3.95, z], 1.35, 1.45, 14); m.look({ col: 0x26302a, rough: 0.9 }); const c = Array.from({ length: 12 }, (_, k) => [x + Math.cos(k * Math.PI / 6) * 1.36, z + Math.sin(k * Math.PI / 6) * 1.36] as const); m.cap(c, y + 3.55) } })
}
