import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { words } from '../../build/letters'
import { A3, face, FH, G3, HA3, HD3, ledge, low, near, on, type P, type Piece, w3, Y3, YC } from './frame'
/**
 * Deloitte tower 3 (Meenakshi Pride Rock, phase III), the white-framed block. G + 14. Plan in slanted metres (a east, d south), see frame.ts: a court in the south side, a notch with a glass roof in the north side.
 * A crown of white square panels runs round the roof. It is deep at one corner of each wing and tapers to nothing at the other, because the glass below stands at an angle to it.
 * Seen in the owner's aerial picture: crown, court, fins, balcony frame, roof. Below about the 8th storey only the developer's drawing shows it: ground floor, stepped white foot of the east side.
 */
const GREEN = 0x2f7d6c, WHITE = 0xe4e4df, GREY = 0x55565a, roofTop = Y3 + 0.4
/** Glass line, front to the right of travel: south side west to east, east side south to north and so on. */
type S = readonly [P, P]
const SW_: S = [w3(-HA3 + 1, 25), w3(-17, 34)], CW: S = [w3(-17, 34), w3(-17, 17)], CN: S = [w3(-17, 17), w3(12, 17)], CE: S = [w3(12, 17), w3(12, 25)], SE_: S = [w3(12, 25), w3(HA3 - 0.4, HD3 - 0.6)]
const E_: S = [w3(HA3 - 0.4, HD3 - 0.6), w3(HA3 - 1, -25)], NE_: S = [w3(HA3 - 1, -25), w3(14, -34)], NC: S = [w3(14, -34), w3(14, -22)], NN: S = [w3(14, -22), w3(-13, -22)], NW_: S = [w3(-13, -22), w3(-13, -26)], NX: S = [w3(-13, -26), w3(-HA3 + 0.4, -HD3 + 0.6)], W_: S = [w3(-HA3 + 0.4, -HD3 + 0.6), w3(-HA3 + 1, 25)]
export const BODY: readonly P[] = [SW_, CW, CN, CE, SE_, E_, NE_, NC, NN, NW_, NX, W_].map(s => s[0])
/** Crown: outer and inner edge, point by point. */
export const OUT: readonly P[] = [w3(-HA3, HD3), w3(-16.5, HD3), w3(-16.5, 16.5), w3(11.5, 16.5), w3(11.5, HD3), w3(HA3, HD3), w3(HA3, -HD3), w3(13.5, -HD3), w3(13.5, -22.5), w3(-14, -22.5), w3(-14, -HD3), w3(-HA3, -HD3)]
const INN: readonly P[] = [w3(-55, 23), w3(-21, 31), w3(-21, 12.5), w3(17, 12.5), w3(17, 22), w3(55, 31), w3(55, -23), w3(19, -31), w3(19, -17.5), w3(-18, -17.5), w3(-18, -23), w3(-55, -31)]
const seg = (m: Mesher, s: S, f: (L: number) => void) => on(m, s[0], s[1], f)
const pane = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z = 0, seed = 61) => { m.glass(GREEN, 0.5, 0.6, seed, { spandrel: 0.3, joints: near() ? 1 : 3 }); face(m, x0, x1, y0, y1, z, x0 / 1.5, (y0 - G3) / FH, x1 / 1.5, (y1 - G3) / FH) }
const fin = (m: Mesher) => m.look({ col: 0xe7eae7, rough: 0.45, metal: 0.2, age: 0.15 }), white = (m: Mesher) => m.look({ tex: TEX.acp_panel, col: WHITE, rough: 0.5, age: 0.3, bump: 0.6 })
/** Dark frame with a white louvred screen at its open end, three storeys high, that hangs before each south wing: deep at the white wall, shallow at the screen. */
function balcony(m: Mesher, x0: number, x1: number, yb: number, yt: number) {
  const o = 5.2, w = 1; m.look({ col: GREY, rough: 0.6, metal: 0.15, age: 0.2 })
  for (const [y, e] of [[yt - w, 0.9], [yb, -0.9]] as const) { m.quad([x0, y, o], [x1, y + e, 2.4], [x1, y + w + e, 2.4], [x0, y + w, o]); m.quad([x0, y, 0], [x1, y, 0], [x1, y + e, 2.4], [x0, y, o]); m.quad([x0, y + w, o], [x1, y + w + e, 2.4], [x1, y + w, 0], [x0, y + w, 0]) }
  m.box(x1 - 0.4, yb - 0.9, 1.3, 0.8, yt - yb + 1.8, 2.6, 'n'); m.look({ tex: near() ? PATTERN.slats : 0, pitch: 0.42, fill: 0.62, col: 0xf0f0ec, rough: 0.5 }, near() ? BUCKET.CUT : BUCKET.SOLID); face(m, x1 - 4.4, x1 - 0.6, yb + w - 0.5, yt - w + 0.6, 2.66)
  if (!near()) return
  m.glass(0x9fc8c2, 0.25, 0, 3, { spandrel: 0, rooms: ROOMS.dark, joints: 0 }); m.quad([x0, yb + w, o - 0.3], [x1 - 4.4, yb + w - 0.8, 2.6], [x1 - 4.4, yb + w + 0.5, 2.6], [x0, yb + w + 1.2, o - 0.3], 0, 0, 8, 1); m.look({ col: 0xd9dbd8, rough: 0.6 }).box(x0 + 5, yb + w, 2, 1.1, yt - yb - 2 * w, 1.1, 'bt')
}
/** South wing: seven upright fins, level fins that wrap the free corner in every storey, balcony frame. */
const wing = (s: S) => (m: Mesher) => seg(m, s, L => {
  const b0 = 70.2, b1 = 83.2, cut = L * 0.68; pane(m, 0, L, G3, Y3); fin(m)
  if (near()) { for (let i = 1; i <= 7; i++) { const x = 2 + i * (cut - 1) / 7.4; m.box(x, b1 + 0.8, 0.22, 0.2, Y3 - b1 - 0.8, 0.44, 'nbt').box(x, G3, 0.22, 0.2, b0 - G3 - 0.8, 0.44, 'nbt') } for (let k = 1; k <= 14; k++) ledge(m, L * 0.76, L, G3 + k * FH - 0.35, 0.3, 0, 0.5) } else for (let k = 1; k < 14; k += 2) face(m, L * 0.76, L, G3 + k * FH, G3 + k * FH + 0.5, 0.2)
  balcony(m, 0.4, L * 0.71, b0, b1)
})
const plain = (m: Mesher, s: S, from = 0, seed = 63) => seg(m, s, L => { pane(m, 0, L, G3, Y3, 0, seed); if (!near()) return; fin(m); for (let k = 1; k <= 14; k++) face(m, from * L, L, G3 + k * FH - 0.35, G3 + k * FH - 0.08, 0.14) })
/** White walls that stand out at the west end of the south wings and, turned by half a turn, at the east end of the north wings (guess: the north ones are seen from above only). */
const blades = (m: Mesher, ctx: Ctx) => {
  const g = low(ctx, null, BODY) - 0.6
  for (const [a, d0, d1] of [[-HA3 + 0.5, 24, HD3], [12, 16.6, HD3], [HA3 - 0.5, -24, -HD3], [13.8, -21, -HD3]] as const) { const w = 0.55 * Math.sign(d1), A = w3(a - w, d0), B = w3(a - w, d1), C = w3(a + w, d1), D = w3(a + w, d0); white(m); for (const [p, q] of [[A, B], [B, C], [C, D]] as const) on(m, p, q, L => face(m, 0, L, g, YC - 0.6)) }
}
/** East side: a big dark C that frames white stepped storeys, below it a white foot in steps. */
const east = (m: Mesher, ctx: Ctx) => { seg(m, E_, L => {
  pane(m, 0, L, G3, Y3, 0, 65); const o = 4.4, y0 = 62.6, y1 = 95.2, x0 = 5, x1 = L - 3, w = 1.1; m.look({ col: GREY, rough: 0.6, metal: 0.15, age: 0.2 })
  m.box((x0 + x1) / 2, y1 - w, o / 2, x1 - x0, w, o, 'n').box((x0 + x1) / 2, y0, o / 2, x1 - x0, w, o, 'n').box(x0 + 7, y0 + w, o / 2, 14, y1 - y0 - 2 * w, o, 'nbt').box(x1 - 2.5, y0 + w, o / 2, 5, y1 - y0 - 2 * w, o, 'nbt')
  white(m); for (let k = 0; k < 7; k++) m.box((x0 + 14 + x1 - 5) / 2, 64.5 + k * FH, 1.3, x1 - x0 - 19, 1.3, 2.6, near() ? 'n' : 'nt')
  for (let k = 0; k < 4; k++) { const y = G3 + k * FH, d = 5.6 - k * 1.1; m.box((4 + 2 * k + L) / 2, y - 0.3, d / 2, L - 4 - 2 * k, 1.5, d, 'n'); m.glass(0x5fa593, 0.4, 0.6, 66 + k, { spandrel: 0, joints: 2 }); face(m, 4 + 2 * k, L, y + 1.2, y + FH - 0.3, d - 1.2, 0, 0, L / 1.6, 1); white(m) }
  const g = low(ctx, null, E_) - 0.6, n = 10; m.glass(0x5fa593, 0.4, 0.7, 71, { spandrel: 0.1, joints: 2, rooms: ROOMS.lobby }); face(m, 0, L, g, G3, 3.4, 0, 0, L / 2, (G3 - g) / 4.4); white(m); if (near()) for (let i = 0; i <= n; i++) m.box(4 + (L - 5) * i / n, g, 4.6, 1.5, G3 - 0.3 - g, 1.6, 'bt')
}) }
/** Ground floor in dark stone with upright windows (from the developer's drawing). Where the ground lies lower than the real deck the rows go on downwards. */
const base = (m: Mesher, ctx: Ctx) => {
  const R: readonly S[] = [[w3(-HA3 + 1, HD3 - 2), w3(-17, HD3)], [w3(-17, HD3), w3(-17, 15.6)], [w3(-17, 15.6), w3(12, 15.6)], [w3(12, 15.6), w3(12, HD3 - 2)], [w3(12, HD3 - 2), w3(HA3 - 3, HD3)], NE_, NC, NN, NW_, NX, W_], g = low(ctx, null, R.map(r => r[0])) - 0.6
  R.forEach((s, i) => seg(m, s, L => {
    if (i === 2 || i === 7) { m.glass(0x4d8f85, 0.35, 0.95, 73, { spandrel: 0.08, joints: 2, rooms: ROOMS.lobby }); face(m, 0, L, g, G3 + 0.4, 0.05, 0, 0, L / 2, (G3 - g) / 4.6); return }
    m.look({ tex: TEX.granite_clad, col: 0x3f3f42, rough: 0.6, age: 0.25 }); face(m, 0, L, g, G3 + 0.6, 0.02); if (L < 25) return
    m.glass(0x5c988c, 0.45, 0.6, 75 + i, { spandrel: 0, joints: 2 }); const n = Math.floor(L / 5); for (let y = 41.4; y > (near() ? g + 0.6 : 38); y -= 4.3) for (let k = 0; k < n; k++) { const x = (k + 0.5) * L / n; if (near()) face(m, x - 1.5, x + 1.5, y, y + 2.9, 0.07, 0, 0, 2, 2); else if (k === 0) face(m, 2, L - 2, y, y + 2.9, 0.07, 0, 0, L / 1.6, 1) }
  }))
}
/** Crown of white panels: top, outer edge, soffit. */
const crown = (m: Mesher) => {
  white(m); const n = OUT.length, y0 = YC - 1.7
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = OUT[i], b = OUT[j], c = INN[j], d = INN[i]; m.quad([a[0], YC, a[1]], [b[0], YC, b[1]], [c[0], YC, c[1]], [d[0], YC, d[1]]); if (near()) m.quad([d[0], y0, d[1]], [c[0], y0, c[1]], [b[0], y0, b[1]], [a[0], y0, a[1]]); m.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], YC, b[1]], [a[0], YC, a[1]]); if (near()) m.quad([c[0], y0, c[1]], [d[0], y0, d[1]], [d[0], YC, d[1]], [c[0], YC, c[1]]) }
  m.look({ tex: TEX.concrete, col: 0xa3a29d, rough: 0.9, age: 0.6 }).cap([...BODY], roofTop)
  if (near()) { m.look({ col: 0xc9cbc8, rough: 0.6 }); for (const [a, d] of [[-56, 20], [-56, 0], [-56, -18], [56, 24], [56, 4], [56, -18], [-40, 27], [30, 24], [-36, -27], [38, -26]]) { const p = w3(a, d); m.box(p[0], roofTop, p[1], 0.6, y0 - roofTop, 0.6, 'bt') } }
}
/** Glass roof on ribs over the notch at the north entrance: seen from above, its height is a guess. */
const notch = (m: Mesher) => { const q = (a: number, d: number, y: number) => { const p = w3(a, d); return [p[0], y, p[1]] as const }, y = 101.4; m.glass(0x9fbdb8, 0.45, 0.2, 5, { spandrel: 0, joints: 2, rooms: ROOMS.dark }); m.quad(q(-13.5, -16, y + 0.6), q(13, -16, y + 0.6), q(13, -31, y - 0.6), q(-13.5, -31, y - 0.6), 0, 0, 13, 7); m.quad(q(-13.5, -31, y - 0.7), q(13, -31, y - 0.7), q(13, -16, y + 0.5), q(-13.5, -16, y + 0.5), 0, 0, 13, 7); if (near()) { m.look({ col: 0xd5d9d8, rough: 0.4, metal: 0.4 }); for (let i = 0; i <= 6; i++) m.bar(q(-13.5 + i * 4.42, -31.4, y - 0.6), q(-13.5 + i * 4.42, -15.6, y + 0.7), 0.16, 0.16, 4) } }
const plant = (m: Mesher) => {
  const y = roofTop, put = (a: number, d: number, f: () => void) => { const p = w3(a, d); m.push().move(p[0], y, p[1]).turn(Math.atan2(A3[1], A3[0]) * 180 / Math.PI); f(); m.pop() }
  for (const [a, d] of [[-7, -7.5], [3.5, -5.5], [-7, 2], [3.5, 4]]) put(a, d, () => { m.look({ col: 0xe2e5e2, rough: 0.55, age: 0.3 }).box(0, 1, 0, 8, 3.4, 7, 'b'); m.look({ col: 0x34393a, rough: 0.8 }); for (const x of [-2, 2]) for (const z of [-1.7, 1.7]) m.lathe(x, 4.4, z, [[1.4, 0], [1.4, 0.35], [1.1, 0.35], [1, 0.1], [0.01, 0.1]], 8) })
  m.look({ col: 0x2fa08a, rough: 0.5 }); put(9.5, -4, () => m.box(0, 0.4, 0, 0.7, 1.1, 18, 'b')); put(1, -12, () => m.box(0, 0.4, 0, 18, 1.1, 0.7, 'b'))
  m.look({ col: 0xdcdeda, rough: 0.6, age: 0.5 }); for (const [a, d, r] of [[-14, 9.5, 3.2], [-5, 10, 3.2], [3, 8, 2.2], [13.5, 11, 2.8], [1, 11.6, 1.6], [6.5, 11.6, 1.8]]) put(a, d, () => m.lathe(0, 0, 0, [[r, 0], [r, 4.4], [r * 0.85, 5], [0.01, 5.3]], 12))
  m.look({ tex: TEX.plaster_clean, col: 0xb1b0a9, rough: 0.85 }); for (const [a, d, w, l, h] of [[-27, 5, 13, 8, 4.2], [22, 3, 16, 14, 4.6], [-34, 14, 6, 7, 3], [44, 18, 7, 5, 3]]) put(a, d, () => m.box(0, 0, 0, w, h, l, 'b'))
  m.look({ col: 0xd4783c, rough: 0.6 }); for (const [a, d] of [[-38, -12], [-41.5, -10.5], [-22, -5], [-43, 13], [44, 3], [43, 22], [20, 17]]) put(a, d, () => m.box(0, 0, 0, 3.2, 2.1, 2.4, 'b')); m.look({ col: 0x4a90c2, rough: 0.6 }); for (const [a, d] of [[-42, 1], [-49, 6], [-29, 0], [41, 13], [50, 9]]) put(a, d, () => m.box(0, 0, 0, 3, 1.9, 2.6, 'b'))
  // the name stands on the roof of the west wing and faces south
  on(m, w3(-43, 19), w3(-23, 22.5), L => { m.look({ col: 0xf2f4f2, rough: 0.4, glow: 0.9, age: 0 }); words(m, 'Deloitte', 0, y + 1, 0, 3.1, { d: 0.25, back: true }); m.look({ col: 0x9da2a3, rough: 0.6 }); for (let i = 0; i < 6; i++) m.bar([1 + i * (L - 2) / 5, y, -0.4], [1 + i * (L - 2) / 5, y + 4, -0.1], 0.07, 0.07, 4) })
}
export const WHITEBLOCK: readonly Piece[] = [wing(SW_), wing(SE_), m => { plain(m, CW); plain(m, CN, 0, 67); plain(m, CE) }, m => { plain(m, NE_); plain(m, NC); plain(m, NN, 0, 69); plain(m, NW_); plain(m, NX) }, m => { plain(m, W_, 0.6) }, east, blades, base, crown, notch], WHITEPLANT: readonly Piece[] = [plant]
