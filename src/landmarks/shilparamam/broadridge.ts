import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { words } from '../../build/letters'
import { PANE } from '../../core/glass'
import { along, dist, fine, ground, on, type P, parapet, q, slab } from './frame'
/** Broadridge, OSM relation 5167105: the mapped outline with the inside on the left, starting at the east corner. */
export const RING: readonly P[] = [[-68.6, -1282.5], [-110.4, -1347.2], [-186.1, -1298.8], [-170.4, -1274.6], [-164.9, -1278.2], [-157.9, -1267.4], [-152.8, -1270.6], [-146, -1260.2], [-141.9, -1262.8], [-138.6, -1257.7], [-132.6, -1261.5], [-121.5, -1244.4], [-86.2, -1267], [-88.1, -1270]]
/** guess: five storeys of 4.2 m; the height raster gives the roof (44.5), no picture shows a full elevation. */
export const Y0 = 22.6, FH = 4.2, N = 5, ROOF = Y0 + N * FH, TOP = 44.5
const STONE = 0x9f8a70, SILL = 0xc3a596, stone = (m: Mesher, col = STONE) => m.look({ tex: 22, col, rough: 0.92, age: 0.5 })
/** A front: storeys of deep square windows in threes with a pale sill under each group, a tighter row on top. F false draws the windows flat: far away, and on the stepped side nobody can ride to. */
function front(m: Mesher, A: P, B: P, seed: number, slot = -1, F = fine()) {
  on(m, A, B, L => {
    const g = 7.4, n = Math.max(1, Math.round(L / g)), w = L / n, three = w > 6, D = 0.42; stone(m); q(m, 0, L, Y0 - 3.4, Y0 + 1.15, 0)
    const row = (y: number, h: number, xs: readonly number[], ww: number, f: number) => {
      let x = 0; stone(m); const cut = [...xs.map(a => [a, a + ww])]; if (!F) { q(m, 0, L, y, y + h, 0); m.glass(PANE.nearBlack[0], PANE.nearBlack[1], 0.4, seed + f, { spandrel: 0 }); const k = three && f < N - 1 ? 3 : fine() ? 1 : 8; for (let i = 0; i < xs.length; i += k) { const b = xs[Math.min(xs.length - 1, i + k - 1)] + ww; q(m, xs[i], b, y, y + h, 0.02, 0, f, 1, f + 1) } return }
      for (const [a, b] of cut) { if (a - x > 0.01) q(m, x, a, y, y + h, 0, x, 0); x = b } if (L - x > 0.01) q(m, x, L, y, y + h, 0, x, 0)
      stone(m, 0x86705a); for (const [a, b] of cut) { if (f < N - 1) { m.quad([a, y, 0], [a, y, -D], [a, y + h, -D], [a, y + h, 0]); m.quad([b, y, -D], [b, y, 0], [b, y + h, 0], [b, y + h, -D]) } m.quad([a, y + h, -D], [b, y + h, -D], [b, y + h, 0], [a, y + h, 0]); }
      m.glass(PANE.nearBlack[0], PANE.nearBlack[1], 0.4, seed + f, { spandrel: 0 }); cut.forEach(([a, b], i) => q(m, a, b, y, y + h, f < N - 1 ? -D : -0.02, i, f, i + 1, f + 1))
    }
    for (let f = 0; f < N; f++) {
      const y = Y0 + f * FH + 1.15, top = f === N - 1, h = top ? 1.15 : 1.5, ww = top ? 1.15 : 1.5, xs: number[] = []
      if (top) { const k = Math.max(1, Math.floor((L - 1) / 1.75)); for (let i = 0; i < k; i++) xs.push((L - k * 1.75) / 2 + i * 1.75 + 0.3) } else for (let i = 0; i < n; i++) { const k = three ? 3 : w > 3.6 ? 2 : 1, span = k * ww + (k - 1) * 0.36; for (let j = 0; j < k; j++) xs.push((i + 0.5) * w - span / 2 + j * (ww + 0.36)) }
      const keep = xs.filter(x => !top || slot < 0 || x > slot + 2.8 || x + ww < slot - 0.3); row(y, h, keep, ww, f); stone(m); q(m, 0, L, y + h, top ? TOP : y + FH, 0, 0, y); if (!F) continue
      if (!top) { m.look({ tex: 17, col: SILL, rough: 0.85, age: 0.4 }); for (let i = 0; i < n; i++) { const k = three ? 3 : w > 3.6 ? 2 : 1, s = k * ww + (k - 1) * 0.36 + 0.5, c = (i + 0.5) * w; slab(m, c - s / 2, c + s / 2, y - 0.2, y - 0.03, 0, 0.1, 'n') } } m.look({ col: 0x6f5c49, rough: 0.95 }); q(m, 0, L, y + FH - 1.2, y + FH - 1.17, 0.006)
    }
    if (F) { m.look({ tex: 20, col: 0x9c866e, rough: 0.9 }); slab(m, -0.05, L + 0.05, TOP - 0.02, TOP + 0.1, -0.4, 0.08, 'b') } if (slot >= 0) { m.glass(PANE.nearBlack[0], 0.55, 0.5, seed + 9, { spandrel: 0.1 }); q(m, slot, slot + 2.4, Y0, TOP - 0.6, 0.05, 0, 0, 2, 10); if (F) { m.look({ col: 0x6a6660, rough: 0.5, metal: 0.4 }); for (const x of [slot - 0.12, slot + 2.4]) slab(m, x, x + 0.12, Y0, TOP - 0.6, 0, 0.16, 'nb') } }
  })
}
export const fronts: ((m: Mesher, c: Ctx) => void)[] = [m => front(m, RING[0], RING[1], 5, 29.6), m => front(m, RING[1], RING[2], 40), m => { for (let i = 2; i < 10; i++) front(m, RING[i], RING[i + 1], 80 + i * 6, -1, false) }, m => { for (let i = 10; i < 14; i++) front(m, RING[i], RING[(i + 1) % 14], 140 + i * 6, -1, fine() && (i === 11 || i === 13)) }]
/** Roof with parapet and the sunken yard the height raster shows, stair block and plant. guess: size of plant and stair block; none of it can be seen from the street. */
export function roof(m: Mesher, _c: Ctx) {
  parapet(m, RING, ROOF + 0.12, TOP, 0.35, 0x8f7a62, 0xaaa396, 0x9c866e); m.push().move(-117.5, 0, -1303).turn(-32.7); m.look({ tex: 18, col: 0x8f7a62, rough: 0.9, age: 0.6 }); m.box(0, ROOF, 0, 13.2, 1.1, 23.2, 'b'); m.look({ col: 0x1c1e20, rough: 0.9 }); m.quad([-6, ROOF + 1.11, 11], [6, ROOF + 1.11, 11], [6, ROOF + 1.11, -11], [-6, ROOF + 1.11, -11]); stone(m); m.box(-24, ROOF, 6, 8, 3.4, 6, 'b'); m.box(16, ROOF, -20, 6, 3, 7, 'b'); if (fine()) { m.look({ col: 0xb9bdbd, rough: 0.5, metal: 0.4, age: 0.6 }); for (let i = 0; i < 8; i++) m.box(-45 + (i % 4) * 5, ROOF + 0.12, -6 + Math.floor(i / 4) * 6, 3, 2.1, 4, 'b') } m.pop()
}
/** Compound on the road: spiked steel fence on a low wall between piers of rubble stone with flat caps, 9.5 m from the middle of the carriageway. */
export const FENCE: readonly [P, P] = [[-61, -1286.5], [-97, -1345.7]], SIGN: readonly [P, P] = [[-98, -1347.3], [-101, -1352.2]]
export function fence(m: Mesher, ctx: Ctx) {
  const [A, B] = FENCE, L = dist(A, B), n = Math.round(L / 4.6), w = L / n; on(m, A, B, () => { for (let i = 0; i <= n; i++) { const x = i * w, y = ground(ctx, along(A, B, x)); m.look({ tex: 16, col: 0x9a8f80, rough: 0.95, age: 0.6 }); slab(m, x - 0.3, x + 0.3, y - 0.5, y + 2, -0.3, 0.3, 'bt'); m.look({ tex: 20, col: 0xb7ada0, rough: 0.9 }); slab(m, x - 0.38, x + 0.38, y + 2, y + 2.12, -0.38, 0.38, ''); if (i === n) break; const g = Math.max(y, ground(ctx, along(A, B, x + w))); m.look({ tex: 16, col: 0x9a8f80, rough: 0.95, age: 0.6 }); slab(m, x + 0.3, x + w - 0.3, g - 0.9, g + 0.45, -0.18, 0.18, 'bew'); m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.2, col: 0x4b3527, rough: 0.5 }, BUCKET.CUT); q(m, x + 0.3, x + w - 0.3, g + 0.45, g + 1.85, 0); m.quad([x + w - 0.3, g + 0.45, -0.01], [x + 0.3, g + 0.45, -0.01], [x + 0.3, g + 1.85, -0.01], [x + w - 0.3, g + 1.85, -0.01]); m.look({ col: 0x4b3527, rough: 0.5, metal: 0.3 }); for (const h of [0.6, 1.65]) slab(m, x + 0.3, x + w - 0.3, g + h, g + h + 0.05, -0.03, 0.03, 'ew') } })
  // the name in dark raised letters on a low tan wall by the way in; guess: length of the wall
  const y = Math.max(ground(ctx, SIGN[0]), ground(ctx, SIGN[1])); on(m, SIGN[0], SIGN[1], K => { m.look({ tex: 22, col: 0xb79a78, rough: 0.9, age: 0.4 }); slab(m, 0, K, y - 0.6, y + 1.35, -0.4, 0, 'b'); m.look({ col: 0x2b2a2c, rough: 0.5 }); words(m, 'Broadridge', K / 2, y + 0.6, 0, 0.62, { mid: true, w: 0.17, d: 0.05 }) })
}
