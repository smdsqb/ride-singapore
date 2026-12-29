// DivyaSree Trinity (ways 416924285 and 357979394): white blocks with pink ends. Rows, slots and piers after the owner's aerial picture 21 (camera solved, +-3 m); roofs y 87.2 (laser) and 69.
// guess: the sides picture 21 does not show (east, north, the inner court) carry the same windows.
import type { Mesher } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import { words } from '../../build/letters'
import { plant, punched, roof, sides, type Side } from '../mindspace/kit'
import { face, G, low, mat, on, RING, shed, solar, tank, type Draw } from './site'
const TOP = 87.2, FH = 4.05, Y0 = 49.05, ROWS = 9, PINK = 0xc69a8b, WHITE = 0xe6e8ea, DARK = 0x2a2d31
const win = (seed: number, to: number) => ({ fh: FH, w: 2.9, h: 1.5, sill: 0.7, deep: 0.25, col: WHITE, tex: TEX.plaster_clean, glass: PANE.nearBlack[0], mirror: PANE.nearBlack[1], lit: 0.4, seed, to, from: Y0, age: 0.4, rough: 0.75, metal: 0, panes: 2 })
const pink = (m: Mesher, near: boolean) => m.look(mat(near, TEX.plaster_clean, PINK, { rough: 0.8, age: 0.45 }))
/** Pink pier or end that stands 0.3 m proud of the white wall. */
function pier(m: Mesher, near: boolean, a: number, b: number, lo: number, top: number, slots: readonly (readonly [number, number, number, number])[] = []) {
  pink(m, near); m.box((a + b) / 2, lo, 0, b - a, top - lo + 0.06, 0.6, 'nb'); m.look({ col: DARK, rough: 0.6, age: 0.1 }); for (const [x, w, y0, y1] of slots) { face(m, x - w / 2, x + w / 2, y0, y1, 0.32); if (near) { m.look({ col: 0xb98078, rough: 0.8 }); for (const e of [-1, 1]) m.box(x + e * (w / 2 + 0.06), y0, 0.33, 0.12, y1 - y0, 0.1, 'nb'); m.look({ col: DARK, rough: 0.6, age: 0.1 }) } }
}
/** Pink foot with bands of slots and garage mouths. */
function base(m: Mesher, near: boolean, a: number, b: number, lo: number, g: number, mouths = true) {
  pink(m, near); face(m, a, b, lo, Y0 + 0.02, 0.04); if (!near) return; m.look({ col: 0x34302f, rough: 0.9, age: 0.2 }); const n = Math.max(1, Math.round((b - a) / 7)), p = (b - a) / n
  for (let i = 0; i < n; i++) { const x = a + i * p + 0.7, e = a + (i + 1) * p - 0.7; for (const y of [Y0 - 1.5, Y0 - 2.9]) face(m, x, e, y, y + 0.75, 0.06); if (mouths) { m.look({ tex: i % 3 === 1 ? TEX.shutter : 0, col: i % 3 === 1 ? 0x8d9396 : 0x2a2a2b, rough: 0.8 }); face(m, x + 0.3, e - 0.3, g - 0.3, Math.min(Y0 - 3.4, g + 3.1), 0.07); m.look({ col: 0x34302f, rough: 0.9, age: 0.2 }) } }
}
const wall = (m: Mesher, near: boolean, s: Side, top: number, lo: number, seed: number, at: readonly number[], x0: number, x1: number) => { if (near) { punched(m, true, s, Y0, Math.round((top - 1 - Y0) / FH), { ...win(seed, top), at }, x0, x1); return } m.look({ col: WHITE, rough: 0.75 }); face(m, x0, x1, Y0, top, 0); m.glass(...PANE.nearBlack, 0.4, seed, { spandrel: 0.5, joints: 3 }); const n = Math.round((top - 1 - Y0) / FH); for (const [a, b] of [[at[0] - 1.45, at[at.length - 1] + 1.45]]) face(m, a, b, Y0 + 0.7, Y0 + (n - 1) * FH + 2.2, 0.04, 0, 0.17, at.length, n - 1 + 0.54); void lo }
const cols = (a: number, b: number, p = 5.3) => { const n = Math.max(1, Math.round((b - a) / p)); return Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n) }
const main = (list: readonly number[]): Draw => (m, ctx, near) => {
  const g = G(ctx), S = sides(RING.trinity), lo = low(RING.trinity, g); for (const i of list) { const s = S[i], L = s.L, gy = Math.max(g(...s.A), g(...s.B)); on(m, s.A, s.B, () => {
    if (i === 0) { pier(m, near, 0, 17, lo, TOP, [[7.5, 0.9, 55, 84], [10.5, 0.9, 60, 84], [13.5, 1.5, 51, 84.5]]); if (near) { m.look({ col: DARK, rough: 0.6 }); for (const y of [63, 73, 79]) face(m, 4.6, 12.4, y, y + 0.9, 0.33) } wall(m, near, s, TOP, lo, 3, [37, 42.5], 17, 45.5); m.look({ col: DARK, rough: 0.6 }); face(m, 21.2, 22.8, 50.5, 85, 0.05); if (near) for (const [a, b] of [[17, 21], [23, 33]] as const) { m.look({ col: 0xbfc3c6, rough: 0.8 }); for (let k = 1; k < ROWS; k++) face(m, a, b, Y0 + k * FH - 0.05, Y0 + k * FH, 0.02) } pier(m, near, 45.5, L, lo, TOP); base(m, near, 17, 45.5, lo, gy); return }
    if (i === 2) { pier(m, near, 0, 5.4, lo, TOP); wall(m, near, s, TOP, lo, 7, [6.95, 12.3, 17.3, 22.6], 5.4, L - 3.4); pier(m, near, L - 3.4, L, lo, TOP, [[L - 1.7, 1.5, 51.5, 84.5]]); base(m, near, 5.4, L - 3.4, lo, gy); m.look({ col: 0x1e2c55, rough: 0.4, glow: 0.25 }).box(2.7, 81.4, 0.36, 3, 3, 0.16, 'n'); if (near) { m.look({ col: 0xf2f3f5, rough: 0.5, glow: 0.8 }); words(m, 'TRINITY', 2.7, 82.6, 0.45, 0.42, { mid: true, d: 0 }); words(m, 'DIVYASREE', 2.7, 83.4, 0.45, 0.3, { mid: true, d: 0 }) } return }
    if (i === 5) { wall(m, near, s, TOP, lo, 11, [3.5, 8.8], 0, 13); pier(m, near, 13, L, lo, TOP, [[18, 1.3, 52, 84], [23.5, 1.3, 52, 84]]); base(m, near, 0, 13, lo, gy); return }
    if (L < 9) { pink(m, near); face(m, 0, L, lo, TOP, 0); return }
    const e = L > 30 ? 5 : 3.4; pier(m, near, 0, e, lo, TOP, i === 3 || i === 6 ? [[e / 2, 1.5, 51.5, 84.5]] : []); pier(m, near, L - e, L, lo, TOP); wall(m, near, s, TOP, lo, 13 + i * 4, cols(e + 0.4, L - e - 0.4), e, L - e); base(m, near, e, L - e, lo, gy, L > 25)
  }) }
}
const top: Draw = (m, _c, near) => {
  roof(m, near, RING.trinity, TOP, { col: 0xb5b2a9, cope: 0xe8e9e8 }); const y = TOP - 1.1; if (!near) { m.look({ col: 0xb9bab6, rough: 0.7 }).box(-951, TOP - 0.2, -556, 14, 3, 12, 'b').box(-909, TOP - 0.2, -590, 12, 3, 16, 'b'); return }
  shed(m, true, -953, -553, 10, 13, 10, y, 3.4, 0xb9b7ae, TEX.plaster_stained); shed(m, true, -935, -563, 10, 9, 8, y, 3.2, 0xcfd0cd); solar(m, true, -905, -604, 11, 26, 26, y); solar(m, true, -957, -571, 10, 24, 10, y); plant(m, true, -905, -573, 10, 9, 6, y, 3); for (let i = 0; i < 4; i++) tank(m, -941 + i * 2, -541 - i * 1.6, y)
}
/** Lower white block to the north-west: louvre bands on the south, blank west side with two rows of windows, pink foot. */
const lower: Draw = (m, ctx, near) => {
  const g = G(ctx), R = RING.trinityLow, T = 69, lo = low(R, g); sides(R).forEach((s, i) => on(m, s.A, s.B, () => { const y0 = Math.max(g(...s.A), g(...s.B)) + 3; m.look(mat(near, TEX.plaster_clean, WHITE, { rough: 0.75, age: 0.4 })); if (i === 1 || i === 3) { face(m, 0, s.L, y0, T, 0); for (let k = 0; k < 6; k++) { const y = y0 + 1.4 + k * 3.7; m.look({ col: 0x33383c, rough: 0.7 }); face(m, 1.2, s.L - 1.2, y, y + 1.5, 0.04); if (near) { m.look({ col: 0xd6d9da, rough: 0.6 }); for (const e of [0.35, 0.8, 1.2]) m.box(s.L / 2, y + e, 0.12, s.L - 2.4, 0.06, 0.2, 'nb'); for (let x = 1.2; x < s.L; x += (s.L - 2.4) / 5) m.box(x, y - 0.1, 0.12, 0.25, 1.7, 0.24, 'n') } } }
    else if (near) punched(m, true, s, y0, 5, { ...win(31 + i, T), fh: (T - 1 - y0) / 5, from: y0, w: 2.2, at: i === 0 ? [32, 40] : [8, 16, 24, 32, 40] }); else { face(m, 0, s.L, y0, T, 0); m.glass(...PANE.nearBlack, 0.4, 31, { spandrel: 0.5, joints: 3 }); face(m, i ? 6 : 30, 42, y0 + 0.7, T - 3, 0.04, 0, 0, i ? 6 : 2, 5) } pink(m, near); face(m, 0, s.L, lo, y0, 0.03); if (near) { m.look({ col: 0x34302f, rough: 0.9 }); for (let x = 4; x < s.L - 4; x += 8) face(m, x, x + 4.5, y0 - 3.2, y0 - 0.5, 0.06) } }))
  roof(m, near, R, T, { col: 0xc9c8c2, cope: 0xe8e9e8 }); if (!near) return; solar(m, true, -961, -629, 11, 22, 16, T - 1.1); m.look({ col: 0x9da2a4, rough: 0.7, age: 0.5 }).lathe(-980.5, T - 1.1, -643, [[2.6, 0], [2.6, 3.4], [2.2, 3.7], [0, 3.8]], 16); shed(m, true, -952, -604, 11, 9, 6, T - 1.1, 2.8, 0xd3d4d1, TEX.plaster_stained)
}
export const trinity: readonly (readonly [string, Draw])[] = [['Trinity W, S', main([0, 1, 2, 3])], ['Trinity court', main([4, 5])], ['Trinity E, N', main([6, 7, 8, 9])], ['Trinity roof', top], ['Trinity low block', lower]]
