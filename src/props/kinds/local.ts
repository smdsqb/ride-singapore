// Things copied from photographs of these very streets (data/raw/photos/street; Commons and KartaView, looked at, not copied from):
// arched median railing in tan and black, long bus shelter with adverts on the roof, precast compound wall, TGIIC way sign, power pylon
// on a painted block in the median, the traffic police umbrella.
import type { Shape, Kit } from '../kit'
import { SLOT } from '../kit'
import { meta } from '../meta'
import { COL, G, umbrella } from './parts'
type P3 = [number, number, number]
const arch = (k: Kit, n: number, sides: number) => { const W = 2.4, top = (x: number) => 0.62 + 0.42 * Math.sqrt(Math.max(0, 1 - (x / (W / 2 + 0.05)) ** 2)); k.slot = SLOT.TINT; k.c(0xffffff, 0.55, 0.25, { tex: G.worn, bump: 0.2 }); const m = n > 8 ? 10 : 5; for (let i = 0; i < m; i++) { const a = -W / 2 + W * i / m, b = a + W / m; k.bar([a, top(a), 0], [b, top(b), 0], 0.022, 0.022, sides) } k.box(0, 0.12, 0, W, 0.045, 0.02, ''); for (let i = 0; i < n; i++) { const x = -W / 2 + 0.03 + i * (W - 0.06) / (n - 1); k.box(x, 0.0, 0, 0.032, top(x), 0.01, 'tb') } k.slot = 0 }
/** 9 m shelter: white perforated back, tin roof falling to the road, adverts along the roof edge, bench of flat bars. Back at -z. */
const shelter = (k: Kit, lv: number) => {
  const W = 9, D = 2.1, H = 2.5, z0 = -D / 2; k.c(0xa39c90, 0.9, 0, { tex: G.concrete }).box(0, -0.25, 0, W + 0.3, 0.3, D + 0.2); k.push().move(0, 0.05, 0); k.c(0x8c9295, 0.4, 0.7); for (let i = 0; i < 4; i++) { const x = -W / 2 + 0.15 + i * (W - 0.3) / 3; k.bar([x, 0, z0 + 0.15], [x, H + 0.3, z0 + 0.15], 0.045, 0.045, lv ? 3 : 8); if (!lv) k.bar([x, H + 0.1, z0 + 0.15], [x, H - 0.02, D / 2 + 0.25], 0.035, 0.035, 6).bar([x, H - 0.5, z0 + 0.15], [x, H + 0.02, z0 + 0.8], 0.02, 0.02, 5) }
  // roof: ribbed sheet, lower at the kerb
  const n = lv ? 1 : 15, y = (z: number) => H + 0.14 - (z - z0) / (D + 0.5) * 0.24; for (let i = 0; i < n; i++) { const a = -W / 2 + W * i / n, b = a + W / n, m = (a + b) / 2, h = lv ? 0 : 0.035; k.c(0xb9bdbb, 0.5, 0.5, { tex: G.worn }).quad([a, y(D / 2 + 0.3), D / 2 + 0.3], [m, y(D / 2 + 0.3) + h, D / 2 + 0.3], [m, y(z0) + h, z0 - 0.1], [a, y(z0), z0 - 0.1]).quad([m, y(D / 2 + 0.3) + h, D / 2 + 0.3], [b, y(D / 2 + 0.3), D / 2 + 0.3], [b, y(z0), z0 - 0.1], [m, y(z0) + h, z0 - 0.1]) } k.c(0x9c9788, 0.8).quad([-W / 2, y(z0) - 0.02, z0 - 0.1], [W / 2, y(z0) - 0.02, z0 - 0.1], [W / 2, y(D / 2 + 0.3) - 0.02, D / 2 + 0.3], [-W / 2, y(D / 2 + 0.3) - 0.02, D / 2 + 0.3])
  // name strip and adverts above it, leaning back a little
  const e = D / 2 + 0.33; k.c(0x2a86c4, 0.4).box(0, H - 0.18, e, W, 0.42, 0.05, ''); k.sign('shelter_te', 0, H - 0.16, e + 0.035, 1.6, 0.383, { glow: 0.5 }); k.c(0x4a4f52, 0.6, 0.4).box(0, H + 0.26, e - 0.06, W, 1.14, 0.1, ''); for (let i = 0; i < 4; i++) k.anySign(-W / 2 + (i + 0.5) * W / 4, H + 0.28, e + 0.0, W / 4 - 0.03, 1.1, { rough: 0.5, glow: 0.55 })
  if (!lv) for (let i = 0; i < 5; i++) { const x = -W / 2 + 0.6 + i * (W - 1.2) / 4; k.c(0x4a4f52, 0.6, 0.4).bar([x, H + 1.4, e], [x, H + 1.62, e + 0.5], 0.012, 0.012, 3); k.c(0xf5f3e6, 0.3, 0, { glow: 1 }).box(x, H + 1.56, e + 0.52, 0.28, 0.06, 0.12, '') }
  // perforated white back panel, open strip under it with uprights
  k.c(0xe6e7e4, 0.5, 0.2).box(0, 0.85, z0 + 0.15, W - 0.3, 1.0, 0.02, ''); if (!lv) { const [a, b] = [-W / 2 + 0.15, W / 2 - 0.15]; for (let i = 0; i < 6; i++) { const x0 = a + (b - a) * i / 6, x1 = a + (b - a) * (i + 1) / 6; k.art('perf', [x0, 0.85, z0 + 0.163], [x1, 0.85, z0 + 0.163], [x1, 1.85, z0 + 0.163], [x0, 1.85, z0 + 0.163], { rough: 0.5 }) } k.c(0xd8dad8, 0.5, 0.3); for (let i = 0; i <= 22; i++) k.box(a + (b - a) * i / 22, 0.05, z0 + 0.15, 0.03, 0.78, 0.02, 'tb'); k.box(0, 0.1, z0 + 0.15, W - 0.3, 0.035, 0.025, '') }
  k.c(0xb9bec0, 0.35, 0.85); if (lv) k.box(-0.4, 0.42, z0 + 0.62, 6.4, 0.03, 0.42, ''); else { for (let i = 0; i < 5; i++) k.box(-0.4, 0.42, z0 + 0.45 + i * 0.085, 6.4, 0.02, 0.05, ''); for (const x of [-3.4, -1.4, 0.6, 2.6]) k.bar([x, 0, z0 + 0.62], [x, 0.42, z0 + 0.62], 0.025, 0.025, 5).box(x, 0.39, z0 + 0.62, 0.04, 0.03, 0.4, '') } k.c(0xf6f8ff, 0.3, 0, { glow: 1 }).box(-1.8, H - 0.05, 0, 1.2, 0.03, 0.07, '').box(1.8, H - 0.05, 0, 1.2, 0.03, 0.07, ''); if (!lv) k.sign('busmap', 3.7, 0.75, z0 + 0.18, 0.8, 1.08); k.pop()
}
/** Lattice power pylon, 24 m, three pairs of cross arms, on a yellow and black block. */
const pylon = (k: Kit, lv: number) => {
  const H = 24, w = (y: number) => y < 17 ? 1.15 - 0.72 * y / 17 : 0.43 - 0.2 * (y - 17) / 7, s = lv === 2 ? 3 : 3; k.c(COL.concrete, 0.95, 0, { tex: G.concrete }).box(0, -0.4, 0, 3.1, 1.1, 3.1); if (lv < 2) { k.c(COL.yellow, 0.75, 0, { tex: G.worn }); const n = 8; for (let f = 0; f < 4; f++) { k.push().turn(f * 90); for (let i = 0; i < n; i += 1) { k.c(i % 2 ? COL.yellow : COL.black, 0.75, 0, { tex: G.worn, bump: 0.2 }); const a = -1.55 + 3.1 * i / n; k.quad([a, 0, 1.556], [a + 3.1 / n, 0, 1.556], [a + 3.1 / n, 0.7, 1.556], [a, 0.7, 1.556]) } k.pop() } }
  k.c(0x8f9496, 0.5, 0.6); const L = lv ? 2 : 4, C: [number, number][] = [[1, 1], [1, -1], [-1, -1], [-1, 1]]; for (const [a, b] of C) for (let i = 0; i < L; i++) { const y0 = 0.6 + (H - 0.6) * i / L, y1 = 0.6 + (H - 0.6) * (i + 1) / L; k.bar([a * w(y0), y0, b * w(y0)], [a * w(y1), y1, b * w(y1)], 0.055, 0.055, s) }
  if (lv < 2) { let y = 0.7, step = lv ? 4.2 : 2.1, i = 0; while (y < H - 1) { const y1 = Math.min(H - 0.3, y + step); for (let f = 0; f < 4; f++) { const p = C[f], q = C[(f + 1) % 4]; const [u, v] = i % 2 ? [p, q] : [q, p]; k.bar([u[0] * w(y), y, u[1] * w(y)], [v[0] * w(y1), y1, v[1] * w(y1)], 0.028, 0.028, 3); if (!lv) k.bar([v[0] * w(y), y, v[1] * w(y)], [u[0] * w(y1), y1, u[1] * w(y1)], 0.028, 0.028, 3) } y = y1; step *= 0.92; i++ } }
  for (const [y, r] of [[17.2, 2.6], [19.8, 2.3], [22.4, 2.0]]) for (const x of [-1, 1]) { k.c(0x8f9496, 0.5, 0.6).bar([x * 0.3, y, 0.25], [x * r, y + 0.1, 0], 0.04, 0.035, 3).bar([x * 0.3, y, -0.25], [x * r, y + 0.1, 0], 0.04, 0.035, 3).bar([x * 0.25, y + 0.9, 0], [x * r, y + 0.1, 0], 0.035, 0.03, 3); if (lv < 2) k.c(0x6b3a24, 0.3).bar([x * r, y + 0.08, 0], [x * r, y - 1.0, 0], 0.075, 0.075, lv ? 3 : 7) }
}
const leaf = (k: Kit, a: P3, b: P3, c: P3) => k.quad(a, b, c, c).quad(a, c, b, b)
/**
 * Tea kiosk under the north stair of the blue tube bridge (frames kv1453318_438 and kv3322917_127): 5.4 x 2.4 m, maroon tiles, glazed corner on the left, counter in the middle, yellow bay with a low window on the right
 * where the tube comes down. Front at z = 0.85, so that customers and seller stand where they do at any other stall.
 */
const kiosk = (k: Kit, lv: number) => {
  const F = 0.85, B = -1.55, D = F - B, zc = (F + B) / 2, MAR = 0x6a2f27, tile = { tex: G.brick, bump: 0.3 }
  k.c(0x9a9084, 0.9, 0, { tex: G.concrete }).box(0, -0.35, zc, 5.6, 0.47, D + 0.2)                                    // plinth
  k.c(MAR, 0.45, 0, tile).box(0, 0.12, B + 0.05, 5.4, 2.1, 0.1).box(-2.65, 0.12, zc, 0.1, 0.85, D).box(2.65, 0.12, zc, 0.1, 1.85, D)
  k.c(MAR, 0.45, 0, tile); for (const x of [-2.6, -1.25]) k.box(x, 0.12, F - 0.1, 0.2, 2.1, 0.2); k.box(0.92, 0.12, F - 0.08, 0.16, 2.1, 0.16)
  k.box(-1.92, 0.12, F - 0.06, 1.16, 0.75, 0.1).c(0x96502f, 0.5, 0, tile).box(-0.17, 0.12, F - 0.06, 2.0, 0.85, 0.1)             // left corner low wall, orange-brown counter front
  k.c(0x5b2a24, 0.5).box(-0.85, 2.22, zc + 0.05, 3.8, 0.1, D + 0.3).c(0x7d2f25, 0.5).box(1.85, 1.98, zc + 0.02, 1.75, 0.09, D + 0.2)   // roof, lower on the right
  k.c(0xe0b23a, 0.6).box(1.8, 0.95, F - 0.05, 1.6, 0.28, 0.08).box(1.8, 1.78, F - 0.05, 1.6, 0.2, 0.08).box(1.12, 1.23, F - 0.05, 0.24, 0.55, 0.08).box(2.48, 1.23, F - 0.05, 0.24, 0.55, 0.08).c(0xa8502c, 0.55).box(1.8, 0.12, F - 0.05, 1.6, 0.83, 0.08)
  k.c(0x1c1a19, 0.8).box(1.8, 1.23, F - 0.35, 1.12, 0.55, 0.02, '')
  k.sign('chai_panel', -0.17, 1.62, F + 0.02, 1.96, 0.56, { glow: 0.25 }); k.c(0xe9e2cf, 0.6).box(-0.17, 1.6, F - 0.02, 2.0, 0.6, 0.05)
  for (const x of [-1.95, 0.05]) k.c(0x3a3f42, 0.5, 0.5).bar([x, 2.3, F + 0.1], [x, 2.5, F + 0.1], 0.03, 0.03, 4); k.c(0x3a1c25, 0.6).box(-0.95, 2.36, F + 0.1, 2.5, 0.74, 0.08); k.sign('chai_sign', -0.95, 2.38, F + 0.145, 2.44, 0.7, { glow: 0.55 })
  const n = lv ? 1 : 9, x0 = -1.2, W = 2.05; for (let i = 0; i < n; i++) { const a = x0 + W * i / n, b = a + W / n; k.c(n > 1 && i % 2 ? 0xe8e4d6 : 0x1f7f86, 0.8, 0, { tex: G.cloth }).quad([a, 2.0, F + 0.85], [b, 2.0, F + 0.85], [b, 2.24, F], [a, 2.24, F]).quad([a, 2.23, F], [b, 2.23, F], [b, 1.99, F + 0.85], [a, 1.99, F + 0.85]) } // awning, seen from both sides
  k.c(0x1b1714, 0.9).box(-0.17, 0.95, B + 0.12, 2.0, 1.2, 0.02, ''); k.c(0xdfe3e4, 0.3, 0.6).box(-0.17, 0.97, F - 0.2, 2.0, 0.03, 0.5)
  k.c(0xb9bec0, 0.28, 0.85).lathe(-3.0, 0, 0.55, lv ? [[0.24, 0], [0.24, 0.85], [0, 0.86]] : [[0.24, 0], [0.24, 0.8], [0.25, 0.82], [0.24, 0.86], [0.17, 0.87], [0.15, 0.78], [0, 0.78]], lv ? 7 : 16)     // steel bin
  if (lv > 1) return
  k.c(0xfff3d8, 0.3, 0, { glow: 0.9 }).box(-0.17, 2.14, 0.2, 1.7, 0.04, 0.06, ''); k.c(0x3a2a22, 0.7).box(-1.92, 1.25, 0.2, 1.1, 0.03, 0.35).box(-1.92, 1.6, 0.2, 1.1, 0.03, 0.35); k.c(0x2e2a28, 0.5, 0.4); for (const x of [-2.44, -1.4]) k.bar([x, 0.97, 0.05], [x, 2.2, 0.05], 0.012, 0.012, 4).bar([x, 0.97, 0.35], [x, 2.2, 0.35], 0.012, 0.012, 4); k.box(-1.92, 0.97, F - 0.06, 1.16, 0.04, 0.12).box(-1.92, 2.16, F - 0.06, 1.16, 0.05, 0.05).box(-2.65, 0.97, zc, 0.12, 0.04, D).box(-2.65, 1.55, zc, 0.04, 0.03, D)
  for (const x of [1.35, 1.95, 2.5]) { k.c(0x8f4d2f, 0.85).lathe(x, 0.12, F + 0.35, [[0.1, 0], [0.15, 0.26], [0.13, 0.27], [0, 0.24]], lv ? 6 : 10)
    // croton and dracaena: narrow leaves that rise and hang over, each folded once
    const m = lv ? 5 : 18; for (let i = 0; i < m; i++) { const a = i * 2.4 + x * 3, r = (lv ? 0.22 : 0.12) + 0.13 * ((i * 7) % 5) / 5, w = lv ? 0.05 : 0.026, h = 0.58 + ((i * 5) % 7) * 0.045, c = Math.cos(a), s = Math.sin(a), q = (d: number, y: number, e: number): P3 => [x + c * d - s * e, y, F + 0.35 + s * d + c * e]
      k.c([0x3c6e33, 0x55823a, 0x2f5a30, 0x7a7a35][(i + Math.round(x * 2)) % 4], 0.6); for (const t of [1, -1]) k.quad(q(0.02, 0.36, -w * 0.4 * t), q(0.02, 0.36, w * 0.4 * t), q(r * 0.7, h, w * t), q(r * 0.7, h, -w * t)); leaf(k, q(r * 0.7, h, -w), q(r * 0.7, h, w), q(r * 1.5, h - 0.02 - 0.05 * (i % 3), 0)) } }
  if (lv) return
  for (const x of [-2.35, -1.95, -1.5]) for (const y of [1.28, 1.63]) k.c([0xc99a3f, 0xb87a45, 0xe2c188, 0x8a4b22, 0xd9d9d2, 0x7a2a12][Math.round(x * 4 + y * 9 + 60) % 6], 0.35).lathe(x, y, 0.2, [[0.07, 0], [0.075, 0.18], [0.05, 0.22], [0, 0.22]], 9)
  k.c(0xc9cdcf, 0.25, 0.85).lathe(-0.75, 1.0, 0.55, [[0.15, 0], [0.16, 0.3], [0.1, 0.36], [0.03, 0.42], [0, 0.42]], 14).lathe(-0.35, 1.0, 0.5, [[0.12, 0], [0.13, 0.2], [0, 0.21]], 12); k.c(0x7a4326, 0.3).disc(-0.35, 1.2, 0.5, 0.115, 0.004, 'y', 12)
  for (let i = 0; i < 12; i++) k.c(0xb06a35, 0.12).lathe(0.05 + (i % 6) * 0.075, 1.0, 0.5 + (i > 5 ? 0.1 : 0), [[0.024, 0], [0.03, 0.08], [0, 0.07]], 7); for (let i = 0; i < 3; i++) k.c([0xd9a45b, 0xc58a45, 0xe2c188][i], 0.3).lathe(0.6 + i * 0.05, 1.0, 0.68 - i * 0.16, [[0.06, 0], [0.065, 0.2], [0.05, 0.23], [0, 0.23]], 9)
  k.sign('menu_tea', -1.92, 1.0, F - 0.02, 0.42, 0.5)
}
/** Two grey bins back to back as before building 12A of Mindspace (photo Mindspace_Madhapur_road_(98175)): steel hood open to the front, brown door with a mark under it. */
const binTwin = (k: Kit, lv: number) => { for (const s of [1, -1]) { k.push().turn(s > 0 ? 0 : 180).move(0, 0, 0.14); const g = 0x67696c, W = 0.55, H = 1.02, D = 0.27; k.c(g, 0.45, 0.35).box(-W / 2 + 0.015, 0, 0, 0.03, H, D).box(W / 2 - 0.015, 0, 0, 0.03, H, D).box(0, H - 0.05, 0, W, 0.05, D).box(0, 0, 0, W - 0.04, 0.06, D - 0.03); k.c(0x5b4238, 0.6).box(0, 0.06, D / 2 - 0.03, W - 0.07, 0.66, 0.03); if (!lv) { k.c(0x1d1816, 0.9).box(0, 0.7, -D / 2 + 0.04, W - 0.07, 0.26, 0.02, ''); k.c(0x4a3730, 0.7).box(0, 0.71, 0, W - 0.07, 0.015, D - 0.06, ''); leaf(k.c(0xe9e6df, 0.5), [-0.055, 0.46, D / 2 + 0.002], [0.055, 0.46, D / 2 + 0.002], [0, 0.56, D / 2 + 0.002]) } k.pop() } }
const totem = (k: Kit) => { k.c(0x8b8f91, 0.4, 0.5).box(0, -0.1, 0, 1.3, 2.75, 0.16); k.sign('totem', 0, 0.02, 0.083, 1.24, 2.6, { rough: 0.4 }); k.push().turn(180); k.sign('totem', 0, 0.02, 0.083, 1.24, 2.6, { rough: 0.4 }); k.pop() }
export const local: Record<string, Shape> = {
  rail_arch: { near: k => arch(k, 15, 4), mid: k => arch(k, 9, 3), far: k => { k.slot = SLOT.TINT; const [a, b] = [-1.2, 1.2]; k.artLook({ cut: true, rough: 0.6 }); k.art('bars', [a, 0.05, 0], [b, 0.05, 0], [b, 0.95, 0], [a, 0.95, 0], { cut: true, col: 0xffffff }); k.slot = 0 } },
  bus_shelter_long: { near: k => shelter(k, 0), mid: k => shelter(k, 1), far: k => { k.c(0xb9bdbb, 0.6).box(0, 2.4, 0.1, 9, 0.12, 2.5, ''); k.anySign(0, 2.8, 1.4, 9, 1.1, { glow: 0.5 }); k.c(0xe6e7e4, 0.5).box(0, 0.9, -0.9, 8.7, 1, 0.03, '') } },
  // precast planks slotted between posts: one bay, stretched to about 2 m
  wall_precast: { near: k => { for (let i = 0; i < 5; i++) { k.slot = SLOT.TINT; k.c([0xffffff, 0xf0efec, 0xe4e2dd, 0xf6f4f0, 0xe9e7e2][i], 0.95, 0, { tex: G.concrete }).box(0, -0.3 + i * 0.41, i % 2 ? 0.004 : 0, 1, 0.4, 0.05, 'ew'); k.slot = 0 } k.slot = SLOT.TINT; k.c(0xd8d5cf, 0.95, 0, { tex: G.concrete }).box(-0.5, -0.3, 0, 0.09, 2.15, 0.16); k.slot = 0 }, mid: k => { k.slot = SLOT.TINT; k.c(0xeeece7, 0.95, 0, { tex: G.concrete }).box(0, -0.3, 0, 1, 2.05, 0.05, 'ew').box(-0.5, -0.3, 0, 0.09, 2.15, 0.16); k.slot = 0 } },
  // hand-painted advert on a wall: 3.6 m wide coat of paint, worn
  wall_paint: { near: k => { k.anySign(0, 0, 0.004, 3.6, 0.86, { rough: 0.9 }) } },
  tea_kiosk: { near: k => kiosk(k, 0), mid: k => kiosk(k, 1), far: k => kiosk(k, 2) }, bin_twin: { near: k => binTwin(k, 0), mid: k => binTwin(k, 1) },
  totem: { near: totem }, pylon: { near: k => pylon(k, 0), mid: k => pylon(k, 1), far: k => pylon(k, 2) },
  // platform with the yellow umbrella from which an officer directs traffic
  police_umbrella: { near: k => { for (let i = 0; i < 12; i++) { const a = -i / 12 * 6.28318, b = -(i + 1) / 12 * 6.28318; k.c(i % 2 ? COL.yellow : COL.black, 0.7).quad([Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7], [Math.cos(b) * 0.7, 0, Math.sin(b) * 0.7], [Math.cos(b) * 0.66, 0.32, Math.sin(b) * 0.66], [Math.cos(a) * 0.66, 0.32, Math.sin(a) * 0.66]) } k.c(COL.concrete, 0.9, 0, { tex: G.concrete }).disc(0, 0.32, 0, 0.66, 0.02, 'y', 12); umbrella(k, 0.35, 0, 2.75, 1.25, 0xe8b21a, 0xe8b21a, 8, 0.3) }, mid: k => { k.c(COL.concrete, 0.9).box(0, 0, 0, 1.3, 0.34, 1.3); umbrella(k, 0.35, 0, 2.75, 1.25, 0xe8b21a, 0xe8b21a, 5, 0.3) } },
}
const seg = (h: number): readonly (readonly number[])[] => [[-1.2, 0, 1.2, 0, h]]
meta({
  tea_kiosk: { solid: [[-2.7, 0.85, 2.7, 0.85, 2.3], [2.7, 0.85, 2.7, -1.55, 2.3], [2.7, -1.55, -2.7, -1.55, 2.3], [-2.7, -1.55, -2.7, 0.85, 2.3], [-3.0, 0.55, 0.24, 0.86]], hours: [6, 23.5], range: [40, 130, 420], lamp: { h: 2.4, p: 0.6, c: [1, 0.93, 0.8], at: [[-0.2, 1.4]] } }, bin_twin: { solid: [[-0.27, 0, 0.27, 0, 1.0]], range: [30, 130, 131] },
  rail_arch: { solid: seg(1.0), range: [26, 80, 210], tints: [0xa58350, 0x1d1e20] },
  bus_shelter_long: { solid: [[-4.35, -0.9, 4.35, -0.9, 2.6]], range: [30, 110, 300], pics: ['ad0', 'ad1', 'ad2', 'ad3', 'ad4', 'ad6', 'ad8', 'ad9', 'ad10', 'ad11'], lamp: { h: 2.5, p: 0.5, c: [0.95, 0.98, 1], at: [[-2, 0], [2, 0]] } },
  wall_precast: { range: [60, 260, 261], tints: [0xb3afa6, 0xa39f97, 0xc2beb4] }, wall_paint: { flat: true, range: [120, 121, 122], pics: ['wallad0', 'wallad1', 'wallad2'] }, totem: { solid: [[-0.65, 0, 0.65, 0, 2.65]], range: [120, 121, 122] },
  pylon: { solid: [[-1.55, 1.55, 1.55, 1.55, 0.8], [1.55, 1.55, 1.55, -1.55, 0.8], [1.55, -1.55, -1.55, -1.55, 0.8], [-1.55, -1.55, -1.55, 1.55, 0.8]], range: [50, 190, 1500] }, police_umbrella: { solid: [[0, 0, 0.7, 0.4]], range: [30, 220, 221] },
})
void 0 as unknown as P3
