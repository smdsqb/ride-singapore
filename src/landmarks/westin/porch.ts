// The porch: one flat slab with a deep plain fascia on four round columns, "THE WESTIN" in raised capitals on it; drives, planters and flags before it.
// Length, column spacing, height: panorama of Aug 2013 (dossier, section 3), scaled with the depth that the height raster gives (front 16 m before the wall, 24 m long): s 16 to 40, columns 7.4 m apart, top y 28.5.
// Not drawn: the drop-off is really two levels, the upper drive runs on a deck under the slab. The baked ground has both drives on the slope, see the dossier.
import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { letters, textWidth } from '../../build/letters'
import { cheek, COL, face, gso, hotel, on, shelf } from './frame'
export const PORCH = { s0: 16, s1: 40, o1: 16, top: 28.5, low: 26.3 }, COLS = [16.9, 24.3, 31.7, 39.1], COL_O = 14.75
const { s0, s1, o1, top, low } = PORCH
export function porch(m: Mesher, ctx: Ctx, near = true) {
  hotel(m, () => {
    const render = (c: number = COL.render) => m.look({ tex: TEX.plaster_clean, col: c, rough: 0.9, age: 0.4 }); render()
    on(m, [s0, 0], [s0, o1], L => face(m, 0, L, low, top)); on(m, [s0, o1], [s1, o1], L => face(m, 0, L, low, top)); on(m, [s1, o1], [s1, 0], L => face(m, 0, L, low, top))
    shelf(m, s0, s1, top, o1 - 0.45, o1, true); m.quad([s0, top, o1 - 0.45], [s0 + 0.45, top, o1 - 0.45], [s0 + 0.45, top, 0], [s0, top, 0]).quad([s1 - 0.45, top, o1 - 0.45], [s1, top, o1 - 0.45], [s1, top, 0], [s1 - 0.45, top, 0])
    if (near) { cheek(m, s0 + 0.45, top - 0.4, top, 0, o1 - 0.45, true); cheek(m, s1 - 0.45, top - 0.4, top, 0, o1 - 0.45, false); m.quad([s1 - 0.45, top - 0.4, o1 - 0.45], [s0 + 0.45, top - 0.4, o1 - 0.45], [s0 + 0.45, top, o1 - 0.45], [s1 - 0.45, top, o1 - 0.45]) }
    m.look({ tex: TEX.ceramic_tile, col: COL.tile, rough: 0.85, age: 0.8 }); m.quad([s0 + 0.45, top - 0.35, o1 - 0.45], [s1 - 0.45, top - 0.35, o1 - 0.45], [s1 - 0.45, top - 0.35, 0], [s0 + 0.45, top - 0.35, 0])
    // underside: pale, in square panels between shallow ribs
    m.look({ tex: TEX.plaster_clean, col: COL.ceiling, rough: 0.9, age: 0.2 }); m.quad([s0, low + 0.22, 0], [s1, low + 0.22, 0], [s1, low + 0.22, o1], [s0, low + 0.22, o1])
    if (near) { const n = 10, k = 7, w = (s1 - s0) / n, d = o1 / k; m.look({ tex: TEX.plaster_clean, col: 0xd9d0bd, rough: 0.9, age: 0.2 }); for (let i = 0; i <= n; i++) m.box(Math.min(s1 - 0.16, Math.max(s0 + 0.16, s0 + i * w)), low, o1 / 2, 0.24, 0.22, o1, 'tns'); for (let i = 0; i <= k; i++) m.box((s0 + s1) / 2, low + 0.02, Math.min(o1 - 0.16, Math.max(0.16, i * d)), s1 - s0, 0.2, 0.24, 'tew')
      m.look({ col: 0xfff0cc, glow: 1, age: 0 }); for (let i = 0; i < n; i++) for (let j = 1; j < k; j += 2) { const x = s0 + (i + 0.5) * w, z = (j + 0.5) * d; m.quad([x - 0.14, low + 0.2, z - 0.14], [x + 0.14, low + 0.2, z - 0.14], [x + 0.14, low + 0.2, z + 0.14], [x - 0.14, low + 0.2, z + 0.14]) } }
    else shelf(m, s0, s1, low, 0, o1, false)
    render(); for (const s of COLS) { const g = gso(ctx, s, COL_O); m.bar([s, g - 0.4, COL_O], [s, low + 0.05, COL_O], 0.6, 0.6, near ? 18 : 7); if (near) { m.look({ tex: TEX.granite_clad, col: 0x5b5148, rough: 0.35, age: 0.3 }); m.bar([s, g - 0.4, COL_O], [s, g + 0.7, COL_O], 0.66, 0.66, 18, true); render() } }
  })
}
/** Capitals as on the fascia and the board: the first letter of each word is a fifth taller. Centred on x, `w` wide; look must be set. */
export function name(m: Mesher, x: number, y: number, z: number, w: number, depth: number) {
  const P = [['T', 1.2], ['HE', 1], ['', 0], ['W', 1.2], ['ESTIN', 1]] as const, gap = 0.2, wt = 0.2, width = (h: number) => P.reduce((t, [s, k]) => t + (s ? textWidth(s, h * k, gap) + gap * 0.68 * h : 0.32 * h), 0) - gap * 0.68 * h, h = w / width(1); let c = x - w / 2
  for (const [s, k] of P) { if (!s) { c += 0.32 * h; continue } const l = textWidth(s, h * k, gap); letters(m, s, c + l / 2, y, z, h * k, depth, wt / k, gap); c += l + gap * 0.68 * h }
  return h
}
export function sign(m: Mesher) { hotel(m, () => { m.look({ col: 0xb4b8bb, rough: 0.4, metal: 0.5, glow: 0.75, age: 0.1 }); name(m, 28, low + 0.62, o1 + 0.05, 7.8, 0.14); m.look({ col: 0x7c7f82, rough: 0.5, metal: 0.5 }); m.box(28, low + 0.75, o1 + 0.02, 7.6, 0.06, 0.05, 'n').box(28, low + 1.25, o1 + 0.02, 7.6, 0.06, 0.05, 'n') }) }
/** Paving under the slab, planter between the two drives, rope posts, desk of the doorman. guess: planters, desk and trolley; the upper drive is 9.4 to 13.2 m out, the lower one from 18 m. */
export function arrival(m: Mesher, ctx: Ctx) {
  hotel(m, () => {
    const g = (s: number, o: number) => gso(ctx, s, o) + 0.02, n = 13, a = 14.6, b = 41.4, w = (b - a) / n; m.look({ tex: TEX.granite_clad, col: 0xa79b88, rough: 0.5, age: 0.4 })
    for (let i = 0; i < n; i++) for (const [p, q] of [[0, 4.6], [4.6, 9.2]] as const) { const x = a + i * w, y = x + w; m.quad([x, g(x, q), q], [y, g(y, q), q], [y, g(y, p), p], [x, g(x, p), p], x, 0, y, q - p) }
    for (const [p, q] of [[17.95, 24.1], [25.4, 31.6], [32.85, 38.1]] as const) { const y = Math.min(g(p, 14.9), g(q, 14.9)) - 0.3, h = Math.max(g(p, 14.9), g(q, 14.9)) + 0.62 - y; m.look({ tex: TEX.plaster_clean, col: COL.render, rough: 0.9, age: 0.5 }).box((p + q) / 2, y, 14.75, q - p, h, 1, 'b'); m.look({ tex: TEX.soil_red, rough: 1 }).box((p + q) / 2, y + h, 14.75, q - p - 0.24, 0.02, 0.76, 'b') }
    const d = g(20.6, 3.2); m.look({ col: 0x4a3728, rough: 0.45, age: 0.2 }).box(20.6, d - 0.1, 3.2, 1.3, 1.15, 0.6, 'b'); m.look({ col: 0x8c7450, rough: 0.3, metal: 0.7 }).box(20.6, d + 1.05, 3.2, 1.45, 0.06, 0.75, '')
    m.look({ col: 0xb08d4a, rough: 0.25, metal: 0.9, age: 0.1 }); for (const s of [23.4, 32.6]) for (const o of [2.2, 4.6]) { const y = g(s, o); m.bar([s, y, o], [s, y + 0.95, o], 0.025, 0.025, 6).bar([s, y, o], [s, y + 0.03, o], 0.16, 0.16, 10, true) }
    { const s = 35.4, o = 5.6, y = g(s, o); m.look({ col: 0x6a2f2a, rough: 0.9 }).box(s, y + 0.2, o, 1.05, 0.1, 0.6, ''); m.look({ col: 0xb08d4a, rough: 0.25, metal: 0.9, age: 0.1 }); for (const x of [-0.48, 0.48]) for (const z of [-0.26, 0.26]) m.bar([s + x, y + 0.05, o + z], [s + x, y + 1.6, o + z], 0.022, 0.022, 5); m.bar([s - 0.48, y + 1.6, o - 0.26], [s + 0.48, y + 1.6, o + 0.26], 0.022, 0.022, 5).bar([s - 0.48, y + 1.6, o + 0.26], [s + 0.48, y + 1.6, o - 0.26], 0.022, 0.022, 5) }
  })
}
/** Three flags behind the hedge at the E side of the porch, one of them the Indian one (panorama 2013). guess: the other two in plain colours. */
export const FLAGS: readonly (readonly [s: number, o: number, stripes: readonly number[]])[] = [[45.6, 26.6, [0xe9e8e2, 0xe9e8e2, 0xe9e8e2]], [48, 26.3, [0xe8862a, 0xf2f1ea, 0x2f7d3b]], [50.4, 26, [0x24344f, 0x24344f, 0x24344f]]]
export function flags(m: Mesher, ctx: Ctx) {
  hotel(m, () => { for (const [s, o, c] of FLAGS) { const g = gso(ctx, s, o), top = g + 9.4; m.look({ col: 0xc4c7c9, rough: 0.35, metal: 0.6 }).bar([s, g - 0.2, o], [s, top, o], 0.055, 0.035, 7); m.look({ tex: TEX.concrete, col: 0xa8a39a, rough: 0.9 }).box(s, g - 0.2, o, 0.5, 0.42, 0.5, 'b'); m.look({ col: 0xc9a54a, rough: 0.3, metal: 0.8 }).lathe(s, top, o, [[0.02, 0], [0.07, 0.05], [0.02, 0.12]], 6)
    const P = (k: number, h: number) => [s + 0.05 + 1.05 * Math.pow(k, 0.85), top - 0.12 - 1.1 * h * (1 - 0.12 * k) - 0.95 * Math.pow(k, 1.3), o + Math.sin(k * 10 + h + s) * 0.14 * Math.sqrt(k)] as const, K = [0, 0.18, 0.36, 0.54, 0.76, 1]
    for (let r = 0; r < 3; r++) { m.look({ col: c[r], rough: 0.85, age: 0.15 }); for (let i = 0; i < 5; i++) { const a = P(K[i], (r + 1) / 3), b = P(K[i + 1], (r + 1) / 3), d = P(K[i + 1], r / 3), e = P(K[i], r / 3); m.quad(a, b, d, e).quad(b, a, e, d) } } } })
}
