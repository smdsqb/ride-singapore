// What stands between the service road and the fronts: compound walls, open gates, guard cabins, the tenants' totem, lamps, planters. Heights follow the ground.
// Seen in the service-road frames kv3095906_0014 to _0036 (October 2020) and in April 2026 (corridor file); exact places between two gates are read to about 1 m.
import type { Mesher } from '../../core/mesh'
import { PATTERN } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { letters, words } from '../../build/letters'
import { base, BLACKRAIL, block, cut, DARK, face, full, LAMP, office, on, paint, pane, plain, rnd, row, span, STEEL, TEX, top } from './frame'
const GRANITE = paint(TEX.granite, 0x8d8983, { rough: 0.55, age: 0.5 }), BEIGE = paint(TEX.plaster, 0xc9b691, { age: 0.6 }), BLOCKS = paint(TEX.rubble, 0x9a8f80, { age: 0.6 }), BROWN = paint(TEX.granite, 0x6d4a3a, { rough: 0.5, age: 0.4 }), WHITE = paint(TEX.plaster, 0xe9e6dc, { age: 0.45 }), DSTONE = paint(TEX.granite, 0x45413e, { rough: 0.45, age: 0.4 })
/** Wall along the road in steps of about 3 m that follow the ground: top h over the ground. */
const wall = (m: Mesher, ctx: Ctx, x0: number, x1: number, z: number, h: number, t: number, p: (m: Mesher) => void, coping = true) => { const n = Math.max(1, Math.round((x1 - x0) / (full ? 3 : 12))); for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n, ya = base(ctx, a, z), yb = base(ctx, b, z); p(m); m.quad([a, ya - 0.4, z + t / 2], [b, yb - 0.4, z + t / 2], [b, yb + h, z + t / 2], [a, ya + h, z + t / 2], a, 0, b, h + 0.4).quad([b, yb - 0.4, z - t / 2], [a, ya - 0.4, z - t / 2], [a, ya + h, z - t / 2], [b, yb + h, z - t / 2], a, 0, b, h + 0.4); const c = coping ? 0.05 : 0; m.quad([a, ya + h, z + t / 2 + c], [b, yb + h, z + t / 2 + c], [b, yb + h, z - t / 2 - c], [a, ya + h, z - t / 2 - c]) } for (const [x, s] of [[x0, -1], [x1, 1]]) { const y = base(ctx, x, z); p(m); m.box(x + s * 0.01, y - 0.4, z, 0.02, h + 0.4, t, 'b') } }
const pillar = (m: Mesher, ctx: Ctx, x: number, z: number, h: number, w: number, p: (m: Mesher) => void, lamp = 0) => { const y = base(ctx, x, z); p(m); m.box(x, y - 0.4, z, w, h + 0.4, w); if (full) m.box(x, y + h, z, w + 0.12, 0.08, w + 0.12, ''); if (lamp && full) { LAMP(1)(m); m.lathe(x, y + h + 0.1, z, [[0.07, 0], [0.17, 0.1], [0.19, 0.24], [0.1, 0.36], [0, 0.38]], 10) } }
/** Railing of upright bars between two heights over the ground. */
const rail = (m: Mesher, ctx: Ctx, x0: number, x1: number, z: number, lo: number, hi: number, step = 3) => { const n = Math.max(1, Math.round((x1 - x0) / (full ? step : 20))); for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n, ya = base(ctx, a, z), yb = base(ctx, b, z); cut(m, PATTERN.bars, 0.13, 0.17, 0x1a1c1d); m.quad([a, ya + lo, z], [b, yb + lo, z], [b, yb + hi, z], [a, ya + hi, z], a, 0, b, hi - lo); if (full) { BLACKRAIL(m); for (const h of [lo + 0.08, hi - 0.14]) m.bar([a, ya + h, z], [b, yb + h, z], 0.022, 0.022, 4) } } }
/** Leaf of a bar gate that stands open, folded back along the drive. */
const leaf = (m: Mesher, ctx: Ctx, x: number, z0: number, z1: number, h: number) => { const y = Math.max(base(ctx, x, z0), base(ctx, x, z1)) + 0.08; on(m, [x, z0], [x, z1], L => { cut(m, PATTERN.bars, 0.13, 0.2, 0x1c1e20); face(m, 0, L, y, y + h); if (full) { BLACKRAIL(m); for (const v of [y + 0.05, y + h * 0.45, y + h - 0.05]) block(m, 0, L, v - 0.03, v + 0.03, -0.025, 0.025, ''); for (const u of [0.03, L - 0.03]) block(m, u - 0.03, u + 0.03, y, y + h, -0.025, 0.025, '') } }) }
/** Guard cabin with windows on three sides and a flat roof that hangs over. */
const cabin = (m: Mesher, ctx: Ctx, x: number, z: number, w: number, d: number, p: (m: Mesher) => void, trim: number) => {
  const y = base(ctx, x, z); p(m); m.box(x, y - 0.4, z, w, 3, d, 'bt'); plain(0xe4e1d6, 0.6)(m); m.box(x, y + 2.6, z, w + 0.7, 0.28, d + 0.7, ''); plain(trim, 0.6)(m); m.box(x, y + 2.62, z, w + 0.74, 0.1, d + 0.74, 'tb')
  if (!full) return; pane('clear', 77 + Math.round(x), 1, { ...office, rooms: 5 })(m); face(m, x - w / 2 + 0.25, x + w / 2 - 0.95, y + 1.05, y + 2, z + d / 2 + 0.012); plain(0xcfc9b8, 0.6)(m); for (const h of [1, 2]) block(m, x - w / 2 + 0.2, x + w / 2 - 0.9, y + h, y + h + 0.06, z + d / 2, z + d / 2 + 0.05, 'n'); plain(0x7a5a40, 0.6)(m); face(m, x + w / 2 - 0.8, x + w / 2 - 0.12, y + 0.1, y + 2.1, z + d / 2 + 0.015)
  on(m, [x - w / 2, z - d / 2], [x - w / 2, z + d / 2], L => { pane('clear', 78 + Math.round(x), 1, { ...office, rooms: 5 })(m); face(m, 0.3, L - 0.3, y + 1.05, y + 2, 0.012); m.look({ col: 0xd9d7cf, rough: 0.6 }); m.box(L / 2, y + 2.05, 0.2, 0.8, 0.5, 0.32, '') }); LAMP(0.9)(m); m.box(x, y + 2.57, z + d / 2 + 0.2, 0.5, 0.03, 0.12, 't')
}
/** Raised boom barrier: the lane stays open. */
const boom = (m: Mesher, ctx: Ctx, x: number, z: number, s: 1 | -1) => { const y = base(ctx, x, z); plain(0xd9a21f, 0.5)(m); m.box(x, y - 0.1, z, 0.35, 1.15, 0.35); const k = full ? 7 : 1, L = 3.6, a = 78 * Math.PI / 180; for (let i = 0; i < k; i++) { plain(i % 2 ? 0xc33127 : 0xf0efe9, 0.5)(m); const p = (t: number) => [x + s * Math.cos(a) * t, y + 0.95 + Math.sin(a) * t, z] as const; m.bar(p(L * i / k), p(L * (i + 1) / k), 0.045, 0.045, 5) } }
/** Mushroom lamp for a wall top or a lawn. */
const mushroom = (m: Mesher, x: number, y: number, z: number, h = 0.9) => { plain(0x4c4742, 0.6)(m); m.bar([x, y, z], [x, y + h, z], 0.06, 0.05, 6); m.lathe(x, y + h, z, [[0.34, 0], [0.3, 0.1], [0, 0.24]], 10); LAMP(1)(m); m.lathe(x, y + h - 0.13, z, [[0.09, 0], [0.11, 0.07], [0.09, 0.13]], 8) }

export const yardNW = (m: Mesher, ctx: Ctx) => row(m, () => {
  // Intellect: low granite wall with brown pillars, entrance in the middle
  for (const [a, b] of [[-316, -300], [-293, -262.5]]) { wall(m, ctx, a, b, 9, 1.1, 0.3, GRANITE); rail(m, ctx, a, b, 9, 1.1, 1.9) } for (const x of [-316, -300, -293, -278, -262.5]) pillar(m, ctx, x, 9, 2.2, 0.6, BROWN, 1)
  cabin(m, ctx, -303, 5.4, 2.2, 2.2, WHITE, 0x5b5148); boom(m, ctx, -299.4, 6.6, 1)
  // Cyient box: rough granite blocks between brown pillars
  wall(m, ctx, -233, -194.2, 9, 1.75, 0.4, BLOCKS); for (const x of [-233, -225.3, -217.5, -209.8, -202, -194.2]) pillar(m, ctx, x, 9, 2.05, 0.55, BROWN); leaf(m, ctx, -193.6, 1.8, 6.6, 1.9); leaf(m, ctx, -187.6, 3.2, 8, 1.9); pillar(m, ctx, -187.4, 9, 2.3, 0.6, WHITE, 1)
  if (full) for (const x of [-229, -213.6, -198]) { const y = base(ctx, x, 9) + 1.8; STEEL(m); m.bar([x, y, 9], [x, y + 1.3, 9], 0.03, 0.03, 5); LAMP(1)(m); m.lathe(x, y + 1.3, 9, [[0.05, 0], [0.15, 0.12], [0.1, 0.26], [0, 0.28]], 9) }
})
export const yardNeo = (m: Mesher, ctx: Ctx) => row(m, () => {
  for (const [a, b] of [[-186.9, -164.2], [-159.6, -139.8]]) { wall(m, ctx, a, b, 9, 0.7, 0.3, WHITE); rail(m, ctx, a, b, 9, 0.7, 1.9, 3.3); const n = Math.round((b - a) / 3.3); for (let i = 0; i <= n; i++) pillar(m, ctx, a + (b - a) * i / n, 9, 2.1, 0.5, WHITE, i % 2 ? 0 : 1) }
  leaf(m, ctx, -164.2, 6.2, 8.7, 1.9); leaf(m, ctx, -159.6, 6.2, 8.7, 1.9)
  if (full) { plain(0xd9d4c6, 0.6)(m); for (const x of [-166.2, -157.6]) { const y = base(ctx, x, 7.6); m.lathe(x, y, 7.6, [[0.25, 0], [0.4, 0.25], [0.5, 0.55], [0.42, 0.6], [0, 0.5]], 12) } }
})
export const yardNH = (m: Mesher, ctx: Ctx) => row(m, () => {
  // N Heights: beige plinth wall with a black railing, broken by the ATM lodge; the tenants' totem at the gate
  for (const [a, b] of [[-134, -122], [-112.4, -89.2]]) { wall(m, ctx, a, b, 9, 0.95, 0.35, BEIGE); rail(m, ctx, a, b, 9, 0.95, 1.85); for (const x of span(a, b, Math.round((b - a) / 5.8))) pillar(m, ctx, x, 9, 1.95, 0.45, BEIGE) }
  const y = base(ctx, -88.4, 8.6); plain(0x15171a, 0.35)(m); m.box(-88.4, y - 0.3, 8.6, 0.42, 6.6, 1.5); if (full) for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { plain(0xeceae3, 0.5, 0, 0.6)(m); on(m, s < 0 ? [-88.62, 7.95] : [-88.18, 9.25], s < 0 ? [-88.62, 9.25] : [-88.18, 7.95], () => { block(m, 0.05, 1.25, y + 1.3 + i * 0.55, y + 1.75 + i * 0.55, 0, 0.03, 'n') }) }
  if (full) { plain(0x3c8f3f, 0.5, 0, 0.6)(m); on(m, [-88.62, 7.85], [-88.62, 9.35], () => { letters(m, 'N', 0.25, y + 5.85, 0.01, 0.34, 0.03, 0.06); plain(0xe8e6de, 0.5, 0, 0.6)(m); words(m, 'HEIGHTS', 0.52, y + 5.87, 0.01, 0.22, { w: 0.04, d: 0.03 }) }) }
  leaf(m, ctx, -88, 1.2, 6.2, 1.9); boom(m, ctx, -82.4, 7, -1)
  // dish on a stand beside the ATM lodge
  if (full) { const q = base(ctx, -110.6, 6.4); STEEL(m); m.bar([-110.6, q, 6.4], [-110.6, q + 1.5, 6.4], 0.05, 0.05, 6); m.push().move(-110.6, q + 1.75, 6.4).turn(-60).tilt(50); plain(0xc9cac6, 0.5)(m); m.lathe(0, 0, 0, [[0, 0], [0.45, 0.07], [0.75, 0.22]], 14).lathe(0, 0, 0, [[0.75, 0.22], [0.45, 0.06], [0, -0.01]], 14); m.pop() }
})
export const yardCE = (m: Mesher, ctx: Ctx) => row(m, () => {
  // dark shed with a cream frame beside the gate, planters with pale stone lines, the white cabin at the lane
  const y = base(ctx, -80, 2); plain(0xe8dfc6, 0.6)(m); block(m, -82.5, -77.3, y + 2.75, y + 3.1, -1, 4.6, ''); for (const x of [-82.4, -77.4]) for (const z of [-0.9, 4.5]) block(m, x - 0.12, x + 0.12, y - 0.3, y + 2.75, z - 0.12, z + 0.12); DARK(m); on(m, [-82.4, -0.9], [-82.4, 4.5], L => face(m, 0, L, y, y + 2.75)); m.quad([-77.4, y, -0.9], [-82.4, y, -0.9], [-82.4, y + 2.75, -0.9], [-77.4, y + 2.75, -0.9]).quad([-82.4, y, -0.88], [-77.4, y, -0.88], [-77.4, y + 2.75, -0.88], [-82.4, y + 2.75, -0.88])
  const box = (a: number, b: number, h: number) => { wall(m, ctx, a, b, 9.1, h, 0.25, paint(TEX.concrete, 0x8f8c86, { age: 0.5 })); wall(m, ctx, a, b, 7.5, h, 0.25, paint(TEX.concrete, 0x8f8c86, { age: 0.5 })); const n = full ? Math.round((b - a) / 3) : 1; paint(0, 0x5b4533, { rough: 0.95 })(m); for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; m.quad([p, base(ctx, p, 9.1) + h - 0.12, 9], [q, base(ctx, q, 9.1) + h - 0.12, 9], [q, base(ctx, q, 9.1) + h - 0.12, 7.6], [p, base(ctx, p, 9.1) + h - 0.12, 7.6]) } if (full) { plain(0xe7e3d8, 0.6)(m); for (const x of span(a + 0.4, b - 0.4, Math.round((b - a) / 1.4))) { const q = base(ctx, x, 9.1); m.box(x, q + 0.12, 9.24, 0.1, h - 0.3, 0.04, 'nb') } } }
  box(-82.2, -77.6, 0.9); box(-71.6, -48.6, 1); box(-44.4, -36.6, 1); cabin(m, ctx, -34.6, 6.8, 2.3, 2.4, WHITE, 0x7a6048); leaf(m, ctx, -33.2, 0.4, 5.2, 1.9); pillar(m, ctx, -71.9, 9.1, 2, 0.45, GRANITE, 1); pillar(m, ctx, -77.3, 9.1, 2, 0.45, GRANITE, 1)
  if (full) { plain(0x1b1c1e, 0.6)(m); m.bar([-43.5, base(ctx, -40, 10) + 0.22, 10], [-37, base(ctx, -40, 10) + 0.2, 10], 0.2, 0.2, 10, true) } // black pipe left lying at the wall
  // lane to the open ground beside Solitaire
  wall(m, ctx, -26, -8.2, 9, 1.5, 0.25, paint(TEX.old, 0xb3ada0, { age: 0.9 })); pillar(m, ctx, -26.2, 9, 1.8, 0.45, GRANITE); if (full) for (const x of span(-25.5, -8.6, 9)) { STEEL(m); m.bar([x, base(ctx, x, 9) + 1.5, 9], [x, base(ctx, x, 9) + 2.1, 9.15], 0.02, 0.02, 4) }
})
export const yardSO = (m: Mesher, ctx: Ctx) => row(m, () => {
  // Solitaire: grey granite wall in panels, spiked gate leaves, a lamp on every second pillar, strip of flower beds behind it
  wall(m, ctx, -1.6, 61.4, 8.8, 1.35, 0.3, GRANITE); const n = 14; for (let i = 0; i <= n; i++) pillar(m, ctx, -1.6 + 63 * i / n, 8.8, 1.65, 0.5, GRANITE, i % 2 ? 0 : 1)
  if (full) { plain(0x6f6b66, 0.5)(m); for (let i = 0; i < n; i++) for (const s of [1.1, 3.4]) { const x = -1.6 + 63 * i / n + s, y = base(ctx, x, 8.8); block(m, x - 0.9, x + 0.9, y + 0.35, y + 1.1, 8.94, 8.975, 'nb') } }
  leaf(m, ctx, -7.5, 4, 8.6, 2.1); leaf(m, ctx, -2.1, 6, 8.6, 2.1); pillar(m, ctx, -7.6, 8.8, 2.4, 0.7, GRANITE, 1); pillar(m, ctx, 61.6, 8.8, 2.4, 0.7, GRANITE, 1); pillar(m, ctx, 67, 8.8, 2.4, 0.7, GRANITE, 1); cabin(m, ctx, 68.6, 6, 2.1, 2.3, paint(TEX.acp, 0xc9ccca, { metal: 0.2 }), 0x54707c); boom(m, ctx, 61.8, 6.8, 1); boom(m, ctx, -2.2, 5.6, -1)
  // name stone behind the wall
  const y = base(ctx, 20, 7.4); GRANITE(m); block(m, 14, 25.5, y - 0.2, y + 2, 7.1, 7.5); if (full) { plain(0xdfe2e2, 0.35, 0.6, 0.7)(m); words(m, 'DivyaSree Solitaire', 14.7, y + 1.05, 7.51, 0.72, { w: 0.12, d: 0.05 }) }
})
export const yardCT = (m: Mesher, ctx: Ctx) => row(m, () => {
  // CtrlS: dark stone wall 3 m high with a stone pillar at the gate, lawn with mushroom lamps before it
  wall(m, ctx, 75.4, 84, 6.6, 2.9, 0.4, DSTONE); wall(m, ctx, 97, 113.6, 6.6, 2.9, 0.4, DSTONE); wall(m, ctx, 84, 97, 6.6, 0.8, 0.35, DSTONE); rail(m, ctx, 84, 97, 6.6, 0.8, 2.6); pillar(m, ctx, 75.2, 6.8, 4.2, 1, paint(TEX.granite, 0xa09a90, { age: 0.4 }), 0); pillar(m, ctx, 114, 6.8, 4.2, 1, paint(TEX.granite, 0xa09a90, { age: 0.4 }), 0); leaf(m, ctx, 113.9, 0.6, 6, 2.2); boom(m, ctx, 119.8, 5, -1)
  if (full) { plain(0xe9eaea, 0.4, 0.4, 0.9)(m); const y = base(ctx, 104, 6.8); words(m, 'CtrlS', 101, y + 1.4, 6.81, 0.95, { w: 0.17, d: 0.08 }); words(m, 'Datacenters', 101, y + 0.75, 6.81, 0.38, { w: 0.07, d: 0.05 }); for (const x of [77.5, 82, 87.5, 93, 98.5, 104, 109.5]) mushroom(m, x, base(ctx, x, 9.2) - 0.02, 9.2) }
  cabin(m, ctx, 111.6, 4.3, 2.1, 2.2, paint(TEX.acp, 0x6d7476, { metal: 0.3 }), 0x2f3a40)
  // generator yard on the south-east side: three containers with exhausts and louvres, day tank. guess: place and number
  for (let i = 0; i < 3; i++) { const z = -8 - i * 9, x = 119.8, y = base(ctx, x + 1.5, z - 3); paint(TEX.sheet, 0xd8d9d3, { rough: 0.55, age: 0.4 })(m); block(m, x, x + 2.9, y, y + 3, z - 7, z); DARK(m); block(m, x + 0.3, x + 2.6, y + 0.5, y + 2.6, z, z + 0.03, 'nb'); STEEL(m); m.bar([x + 1.45, y + 3, z - 6], [x + 1.45, y + 5.4, z - 6], 0.17, 0.17, full ? 9 : 5, true); if (full) { m.look({ tex: PATTERN.slats, pitch: 0.14, fill: 0.55, col: 0x8b8f8e }, 2); face(m, x + 0.3, x + 2.6, y + 0.5, y + 2.6, z + 0.05); on(m, [x, z - 7], [x, z], L => { m.look({ tex: PATTERN.slats, pitch: 0.14, fill: 0.55, col: 0x8b8f8e }, 2); face(m, 0.8, 3, y + 0.5, y + 2.5, 0.02); plain(0x8c8f8c, 0.6)(m); block(m, 4, 5, y + 0.1, y + 2.2, 0, 0.04, 'nb') }) } }
})
/** Small things for the last hundred metres: spear tips on the rails, meter boxes, cameras, bins, bollards, gate rails, notices. */
const tips = (x0: number, x1: number, h: number) => (m: Mesher, ctx: Ctx) => row(m, () => { BLACKRAIL(m); for (let x = x0 + 0.065; x < x1; x += 0.26) { const y = base(ctx, x, 9) + h; const a = m.v(x - 0.035, y, 9, 0, 0, 1, 0, 0), b = m.v(x + 0.035, y, 9, 0, 0, 1, 1, 0), c = m.v(x, y + 0.13, 9, 0, 0, 1, 0, 1), d = m.v(x + 0.035, y, 9, 0, 0, -1, 0, 0), e = m.v(x - 0.035, y, 9, 0, 0, -1, 1, 0), f = m.v(x, y + 0.13, 9, 0, 0, -1, 0, 1); m.tri(a, b, c).tri(d, e, f) } })
const camera = (m: Mesher, x: number, y: number, z: number) => { plain(0xe6e6e2, 0.5)(m); m.bar([x, y, z], [x, y + 0.25, z], 0.02, 0.02, 4); m.box(x, y + 0.25, z + 0.08, 0.09, 0.1, 0.28, '') }
const bin = (m: Mesher, ctx: Ctx, x: number, z: number, col: number) => { const y = base(ctx, x, z); plain(col, 0.6)(m); m.lathe(x, y, z, [[0.2, 0], [0.26, 0.75], [0.28, 0.78], [0.28, 0.84], [0, 0.95]], 10) }
const meter = (m: Mesher, ctx: Ctx, x: number, z: number) => { const y = base(ctx, x, z); plain(0x8f948f, 0.6, 0.2)(m); m.box(x, y - 0.05, z, 0.9, 1.5, 0.42); DARK(m); m.box(x - 0.2, y + 0.9, z + 0.215, 0.2, 0.12, 0.02, 'n'); plain(0xc9a21f, 0.6)(m); m.box(x + 0.2, y + 1, z + 0.215, 0.16, 0.16, 0.01, 'n') }
export const smallNW = (m: Mesher, ctx: Ctx) => row(m, () => {
  meter(m, ctx, -260.6, 9); meter(m, ctx, -234.6, 9); bin(m, ctx, -305.6, 7.2, 0x2f6b46); bin(m, ctx, -304.9, 7.2, 0x2c5e94); camera(m, -300, base(ctx, -300, 9) + 2.7, 9); camera(m, -194.2, base(ctx, -194.2, 9) + 2.1, 9); camera(m, -187.4, base(ctx, -187.4, 9) + 2.8, 9)
  // board at Cyient's gate, bollards at the entrance of the box
  const y = base(ctx, -198, 9.3); plain(0xe9eae6, 0.5, 0, 0.4)(m); block(m, -200.4, -196.2, y + 0.45, y + 1.45, 9.2, 9.26, 'n'); plain(0x1f5a68, 0.5)(m); words(m, 'CYIENT', -199.9, y + 0.72, 9.27, 0.46, { w: 0.08, d: 0.01 })
  for (let i = 0; i < 6; i++) { const x = -200.2 + i * 1.2, q = base(ctx, x, 5.6); plain(0xd9b02a, 0.5)(m); m.bar([x, q, 5.6], [x, q + 0.8, 5.6], 0.05, 0.05, 8, true); plain(0x222222, 0.5)(m); m.bar([x, q + 0.5, 5.6], [x, q + 0.62, 5.6], 0.053, 0.053, 8) }
})
export const smallNH = (m: Mesher, ctx: Ctx) => row(m, () => {
  meter(m, ctx, -136, 9.4); bin(m, ctx, -111.8, 9.9, 0x2f6b46); camera(m, -89.2, base(ctx, -89.2, 9) + 2, 9); const y = base(ctx, -117, 6) + 0.6
  // inside the ATM lobby and before it: machine fronts, notice, dust bin, mat; signs at the fence
  for (const x of [-120.4, -118.6]) { plain(0xd9dbdb, 0.5)(m); block(m, x - 0.36, x + 0.36, y + 0.02, y + 1.55, 8.215, 8.23, 'nb'); plain(0x24405e, 0.3, 0, 0.9)(m); block(m, x - 0.17, x + 0.17, y + 0.98, y + 1.24, 8.23, 8.236, 'n') }
  plain(0xf2efe4, 0.6, 0, 0.3)(m); block(m, -113.3, -112.95, y + 1.3, y + 1.9, 8.42, 8.44, 'n'); plain(0x8a1538, 0.6)(m); block(m, -113.27, -112.98, y + 1.72, y + 1.86, 8.44, 8.445, 'n'); paint(TEX.zinc, 0x9da2a2)(m); for (const x of [-126.5, -100, -94]) { const q = base(ctx, x, 9.25); block(m, x - 0.4, x + 0.4, q + 1.15, q + 1.7, 9.06, 9.08, 'nb'); }
  plain(0xc0342b, 0.6)(m); words(m, 'NO PARKING', -100.36, base(ctx, -100, 9.2) + 1.38, 9.08, 0.11, { w: 0.02, d: 0.004 }); words(m, 'NO PARKING', -94.36, base(ctx, -94, 9.2) + 1.38, 9.08, 0.11, { w: 0.02, d: 0.004 })
})
export const smallSE = (m: Mesher, ctx: Ctx) => row(m, () => {
  meter(m, ctx, -36.2, 9.7); meter(m, ctx, 70.6, 8.6); bin(m, ctx, 26.4, 6.4, 0x6d7274); bin(m, ctx, 51.6, 6.4, 0x6d7274); camera(m, -7.6, base(ctx, -7.6, 8.8) + 2.9, 8.8); camera(m, 67, base(ctx, 67, 8.8) + 2.9, 8.8); camera(m, 114, base(ctx, 114, 6.8) + 4.3, 6.8)
  // speed breaker strips, bollards and planters before Solitaire's lobby
  for (let i = 0; i < 9; i++) { const x = 32.6 + i * 2.2, q = top(ctx, x, 0.7); STEEL(m); m.bar([x, q, 0.75], [x, q + 0.85, 0.75], 0.05, 0.05, 8, true) } for (const x of [25.2, 30, 51.4, 55, 58.6]) { const q = base(ctx, x, 0.75); plain(0x6b5b4d, 0.7)(m); m.lathe(x, q, 0.75, [[0.24, 0], [0.4, 0.5], [0.42, 0.62], [0.36, 0.62], [0.3, 0.5], [0, 0.5]], 12) }
  for (const x of [-6.8, 66.6]) { const q = base(ctx, x, 9.3); plain(0xe9eae6, 0.5, 0, 0.4)(m); block(m, x - 0.3, x + 0.3, q + 1.3, q + 2, 9.16, 9.18, 'n'); plain(0x224a86, 0.5)(m); words(m, 'ENTRY', x - 0.24, q + 1.58, 9.18, 0.14, { w: 0.028, d: 0.004 }) }
  for (let i = 0; i < 12; i++) { const x = 76.5 + i * 3.1, q = base(ctx, x, 9.9); plain(0xb7b1a5, 0.8)(m); m.box(x, q - 0.05, 9.95, 1.4 + rnd(i) * 0.6, 0.13, 0.12) }
})
export const tipParts = [tips(-316, -300, 1.86), tips(-293, -262.5, 1.86), tips(-186.9, -164.2, 1.86), tips(-159.6, -139.8, 1.86), tips(-134, -122, 1.81), tips(-112.4, -89.2, 1.81)]
