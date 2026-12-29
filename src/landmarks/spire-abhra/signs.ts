import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { words, wordsWidth } from '../../build/letters'
import { SIDES, FL } from './abhra'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { BAND, DECK, face, FOOT, len, on, type P, pt, T100, T110, top } from './frame'
import { BOXES, FRONT, SE100, SE110 } from './spire'
import { tufts } from './garden'
/** Names in plain letters, no trade marks: what stood on the building in August 2026. x is the middle, w the width of the real sign; the letters are narrowed to it. */
function name(m: Mesher, s: string, x: number, y: number, z: number, h: number, w: number, col: number, glow = 0.8, weight = 0.17) {
  const W = wordsWidth(s, h, weight, 0.2), sx = Math.min(1.25, w / W), at = (p: readonly number[]) => [x + p[0] * sx, p[1], p[2]] as [number, number, number], pen = { quad: (a: readonly number[], b: readonly number[], c: readonly number[], d: readonly number[]) => m.quad(at(a), at(b), at(c), at(d)) } as unknown as Mesher
  m.look({ col, rough: 0.45, glow }); words(pen, s, 0, y, z, h, { w: weight, d: 0.14, mid: true, gap: 0.2 })
}
export function names(m: Mesher) {
  const L = len(SE100.a, SE100.b), t = T100.roof - 2.35, K = len(SE110.a, SE110.b), q = T110.roof - 2.35
  on(m, SE100.a, SE100.b, () => {
    name(m, 'wework', 0.12 * L, t, 0.6, 2.35, 11, 0xf6f6f4); name(m, 'sanofi', 0.306 * L, t, 0.6, 2.35, 9.6, 0xf6f6f4); name(m, 'HSBC', 0.527 * L, t + 0.2, 0.6, 1.7, 6, 0xf6f6f4)
    m.look({ col: 0x2e2a29, rough: 0.6 }); m.box(0.915 * L, t - 2.2, 0.5, 4.3, 4.4, 0.14, 'n'); name(m, 'R', 0.915 * L, t - 1.7, 0.58, 3.3, 2.1, 0xc08a63, 0.6, 0.14)
  })
  on(m, SE110.a, SE110.b, () => { name(m, 'Omnicom', 0.13 * K, q, 0.6, 1.9, 9.6, 0xf6f6f4); name(m, 'AMGEN', 0.396 * K, q, 0.6, 2.1, 8, 0xf6f6f4); name(m, 'RMZ', 0.9 * K, q - 2, 0.6, 2.3, 6, 0xc9703f) })
  on(m, T110.w as P, T110.s as P, () => name(m, 'RMZ', 0.17 * len(T110.w, T110.s), q - 1.6, 0.2, 2.3, 6, 0xc9703f))
  // Two boards on the pale panel over the entrance.
  const F = len(T100.e, T100.n), xs = FRONT.split * F, x0 = xs + (F - xs) * 0.53
  on(m, T100.e, T100.n, () => { m.look({ col: 0x101c3a, rough: 0.4, glow: 0.25 }); m.box(x0 + 3.4, FOOT + 2.6, 0.86, 3.6, 2.6, 0.12, 'n'); name(m, 'Flutter', x0 + 3.4, FOOT + 3.55, 0.92, 0.75, 2.8, 0xf4f5f7); m.look({ col: 0x8d9194, rough: 0.4, glow: 0.2 }); m.box(x0 + 7.8, FOOT + 2.6, 0.86, 3.9, 2.6, 0.12, 'n'); name(m, 'sanofi', x0 + 7.8, FOOT + 3.5, 0.92, 0.85, 3, 0xf7f7f6) })
  const s = SIDES[0]; on(m, s.a, s.b, () => { const x = s.stair!, y = FL(3) + 1; name(m, 'MY HOME', x + 0.4, y + 1.35, 0.6, 0.72, 3.4, 0x33363a, 0.1); name(m, 'GROUP', x + 0.4, y + 0.42, 0.6, 0.62, 2.6, 0x33363a, 0.1) })
}
/** Rails, planting and gold edge of the open terraces; plants on the parapets of the decks, hanging over here and there. */
export function terraces(m: Mesher) {
  for (const f of [SE100, SE110]) { const L = len(f.a, f.b); on(m, f.a, f.b, () => { for (const z of f.open) { const a = z.a * L, b = z.b * L; m.look({ tex: PATTERN.bars, pitch: 0.11, fill: 0.14, col: 0xb9bec0 }, BUCKET.CUT); face(m, a, b, z.y0 + 0.02, z.y0 + 1.05, 0.74); m.look({ col: 0xc6cacc, metal: 0.4, rough: 0.4 }); face(m, a, b, z.y0 + 1.03, z.y0 + 1.09, 0.76); tufts(m, a + 1, b - 1, z.y0 + 0.02, 0.35, 0.95, Math.round(z.y0), 1.5) } }) }
}
export const hanging = (m: Mesher) => {
  const F = len(T100.e, T100.n), xs = FRONT.split * F
  on(m, T100.e, T100.n, () => { for (let k = 0; k < 3; k++) tufts(m, xs + 0.6, xs + (F - xs) * 0.52, FOOT + k * DECK + 0.98, 0.2, 0.55, k * 13 + 3, 0.85, 0.7) })
  on(m, T100.s, T100.w, () => tufts(m, 1, len(T100.s, T100.w) - 1, BAND - 0.05, 1.5, 1.1, 91, 2.6))
}
/** Plants in the planter boxes of the car decks. */
export const planted = (m: Mesher) => { for (const [A, B, turn] of [[T110.s, T100.e, true], [T100.n, T110.w, false]] as const) { const L = len(A, B); on(m, A, B, () => { BOXES.forEach(([p, q], i) => { for (let k = 0; k < 3; k++) tufts(m, (turn ? L - q : p) + 0.7, (turn ? L - p : q) - 0.5, FOOT + k * DECK + 0.84, 0.8, 0.6, i * 7 + k * 31 + 5, 1.9, 0.4) }) }) } }
/** Bed with the letters T100 before the middle doorway on the lane (view 31, +-2 m). guess: its colours and the 1.3 m letters. */
export const LETTERS = { x: 29.2, w: 9.5, z0: 0.35, z1: 1.35 }
export const letters = (m: Mesher, ctx: Ctx) => { const L = len(T110.s, T100.e), x = L - LETTERS.x, w = LETTERS.w, p = pt(T110.s, T100.e, x, 0.85), y = ctx.ground.base(p[0], p[1]); on(m, T110.s, T100.e, () => {
  m.look({ tex: TEX.granite_clad, col: 0x8a5a41, rough: 0.7 }); m.box(x, y - 0.3, 0.85, w, 0.75, 1, 'bt'); m.look({ tex: TEX.soil_red, col: 0x5c4030 }); top(m, x - w / 2, x + w / 2, 0.35, 1.35, y + 0.44); name(m, 'T100', x, y + 0.5, 0.85, 1.3, 4.2, 0xcfc4a6, 0.3); tufts(m, x - w / 2 + 0.6, x - 2.4, y + 0.42, 0.85, 0.5, 5, 0.8); tufts(m, x + 2.8, x + w / 2 - 0.3, y + 0.42, 0.85, 0.5, 9, 0.8) }) }
