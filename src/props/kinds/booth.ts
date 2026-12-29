// The traffic police booth as it stands at Mindspace junction (Commons, "Hyderabad Traffic Police booth"): a round black drum with red and
// yellow bands on a painted plinth, open sides, black canopy with the lettering in yellow borders.
import type { Kit, Shape } from '../kit'
import { COL, G } from './parts'
const ring = (k: Kit, r: number, y: number, h: number, n: number, col: number, r1 = r) => { k.c(col, 0.35, 0.1).lathe(0, y, 0, [[r, 0], [r1, h]], n) }
const booth = (k: Kit, lv: number) => {
  const n = lv ? 10 : 24; for (let i = 0; i < (lv ? 8 : 16); i++) { const m = lv ? 8 : 16, a = -i / m * 6.28318, b = -(i + 1) / m * 6.28318; k.c(i % 2 ? 0xe9e8e2 : 0x1f6b3e, 0.7, 0, { tex: G.worn, bump: 0.2 }).quad([Math.cos(a) * 1.0, -0.2, Math.sin(a) * 1.0], [Math.cos(b) * 1.0, -0.2, Math.sin(b) * 1.0], [Math.cos(b) * 0.95, 0.4, Math.sin(b) * 0.95], [Math.cos(a) * 0.95, 0.4, Math.sin(a) * 0.95]) } k.c(COL.concrete, 0.95, 0, { tex: G.concrete }).disc(0, 0.4, 0, 0.95, 0.02, 'y', n)
  k.push().move(0, 0.4, 0); ring(k, 0.76, 0, 1.12, n, 0x15171a); for (const [y, h, c] of [[0.02, 0.05, 0xc4161c], [0.36, 0.03, 0xf2c012], [0.7, 0.03, 0xf2c012], [0.94, 0.05, 0xc4161c], [1.07, 0.05, 0xc4161c]]) ring(k, 0.772, y, h, n, c); k.c(0x22262a, 0.4).lathe(0, 1.12, 0, [[0.78, 0], [0.78, 0.03], [0.62, 0.035], [0.62, -0.4]], n)
  for (const r of lv ? [0, 180] : [0, 120, 240]) { k.push().turn(r); k.sign('police', 0, 0.4, 0.78, 0.95, 0.26); k.pop() }
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { k.c(0x15171a, 0.4, 0.2).box(x * 0.5, 1.0, z * 0.5, 0.07, 1.5, 0.07); if (!lv) k.c(0xc4161c, 0.4).box(x * 0.5, 1.5, z * 0.5, 0.074, 0.12, 0.074).box(x * 0.5, 2.1, z * 0.5, 0.074, 0.12, 0.074) }
  k.c(0x15171a, 0.45).box(0, 2.5, 0, 1.75, 0.1, 1.75, ''); k.c(0xc4161c, 0.4).box(0, 2.46, 0, 1.79, 0.05, 1.79, ''); k.c(0x15171a, 0.45).box(0, 2.6, 0, 1.6, 0.42, 1.6); for (const r of [0, 90, 180, 270]) { k.push().turn(r); k.sign('police', 0, 2.6, 0.815, 1.58, 0.4, { glow: 0.9 }); k.pop() } k.c(0xfff4dc, 0.3, 0, { glow: 1 }).disc(0, 2.44, 0, 0.16, 0.02, 'y', 10)
  if (!lv) { k.c(0x2a2d30, 0.6).box(0.1, 0.5, -0.2, 0.42, 0.05, 0.42, '').box(0.1, 0.5, -0.4, 0.42, 0.5, 0.05); k.c(0xf1f1ec, 0.5).box(-0.3, 1.0, 0.35, 0.25, 0.03, 0.18, '') } k.pop()
}
export const boothKind: Record<string, Shape> = { police_booth: { near: k => booth(k, 0), mid: k => booth(k, 1), far: k => { k.c(0x15171a, 0.5).box(0, 0.4, 0, 1.4, 1.1, 1.4).box(0, 2.9, 0, 1.75, 0.5, 1.75); k.c(COL.concrete, 0.9).box(0, 0, 0, 1.8, 0.4, 1.8) } } }
