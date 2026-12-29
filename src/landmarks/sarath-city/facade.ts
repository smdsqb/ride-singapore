// South and east fronts. Every length and height was measured in the owner's pictures 40 (east) and 37 (south) with the cameras solved, to about half a metre: sarath-city.md.
import { ROOMS, type Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { HA, LE, LEDGE, LS, NE, PW, RE, RS, SE, STOREY, SW, arch, on, ground, along, q, reach, slab, topE, topS, type P } from './frame'
import { NX, TILE, tile, TONES } from './pixels'
export type Box = readonly [x0: number, x1: number, y0: number, y1: number]
export const E = { frame: [46.1, 109, 46.8, 67] as Box, door: [67.6, 86.7, 36, 50.5] as Box, white: [129.4, LE, 0, 64.9] as Box }
export const S = { park: [0, 39, 53.9, 67.1] as Box, frame: [42.4, 82, 43.9, 67.6] as Box, door: [52.6, 71, 35, 43.7] as Box }
/** Posters: place on the front, how far they stand out, name of the picture (art.ts). */
export const PE: { id: string; b: Box; z: number }[] = [
  { id: 'jacket', b: [7.2, 21.1, 44.4, 55.7], z: 0.35 }, { id: 'homes', b: [46.6, 55.9, 47.5, 66.8], z: 1.5 }, { id: 'villa', b: [65.2, 89.8, 54.3, 66.2], z: 1.5 }, { id: 'cream', b: [98.9, 108.4, 47.2, 66], z: 1.5 }, { id: 'shades', b: [112.2, 126, 61.2, 67.5], z: 0.3 },
  ...['film', 'lounge', 'watch', 'cake', 'shoe', 'phone', 'pan', 'ring'].map((id, i) => { const x = i % 2 ? 119.9 : 112.4, y = [54.8, 49.4, 43.8, 39.3][i >> 1]; return { id, b: [x, x + 5.8, y, y + [4.3, 3.6, 3.6, 2.9][i >> 1]] as Box, z: 0.25 } })]
export const PS: { id: string; b: Box; z: number }[] = [
  { id: 'denim', b: [42.7, 47.6, 44.2, 67.4], z: 1.5 }, { id: 'cool', b: [54.2, 70, 60.5, 67.2], z: 1.5 }, { id: 'sofa', b: [54.2, 70, 47.9, 55.1], z: 1.5 }, { id: 'food', b: [76.2, 81.7, 44.4, 67.5], z: 1.5 },
  { id: 'phone', b: [86.3, 92, 56, 64.2], z: 0.35 }, { id: 'lounge', b: [95.5, 101.2, 56.1, 64.4], z: 0.35 }, { id: 'hub', b: [105.2, 111, 56.3, 64.5], z: 0.35 }, { id: 'saree', b: [LS - 22.3, LS - 7.5, 44.9, 56.2], z: 0.35 }]
/** Parts of the fronts that carry the pattern: from s0 to s1, foot and top. art.ts lays the picture on them, relief() lifts the rings near the ground. */
export const FIELDS: { south: boolean; s0: number; s1: number; lo: (s: number) => number; hi: (s: number) => number }[] = [
  { south: false, s0: 0, s1: RE, lo: s => arch(s, RE), hi: topE }, { south: false, s0: RE, s1: 46.1, lo: () => LEDGE, hi: topE }, { south: false, s0: 46.1, s1: 67.6, lo: () => LEDGE, hi: () => 46.8 }, { south: false, s0: 86.7, s1: 109, lo: () => LEDGE, hi: () => 46.8 },
  { south: false, s0: 109, s1: 129.4, lo: () => 38.4, hi: topE }, { south: false, s0: 129.4, s1: 150.5, lo: () => 64.9, hi: s => Math.max(64.95, topE(s)) },
  { south: true, s0: 0, s1: 39, lo: () => LEDGE, hi: () => 53.9 }, { south: true, s0: 15, s1: 39, lo: () => 67.1, hi: topS }, { south: true, s0: 39, s1: 42.4, lo: () => LEDGE, hi: topS }, { south: true, s0: 42.4, s1: 52.6, lo: () => LEDGE, hi: () => 43.9 }, { south: true, s0: 71, s1: 82, lo: () => LEDGE, hi: () => 43.9 },
  { south: true, s0: 82, s1: LS - RS, lo: () => LEDGE, hi: topS }, { south: true, s0: LS - RS, s1: LS, lo: s => arch(LS - s, RS), hi: topS }]
const front = (m: Mesher, south: boolean, f: () => void) => south ? on(m, SW, SE, f) : on(m, SE, NE, f)
const STEEL = { tex: TEX.acp_panel, col: 0xb7b3aa, rough: 0.28, metal: 0.75, age: 0.3 }, BACK = { tex: TEX.plaster_clean, col: 0x959c9c, rough: 0.3, age: 0.3 }, SHELF = { col: 0xc2c7c6, rough: 0.35, age: 0.35 }
/** Round corner: pale wall behind a hung glass skin, a white shelf at every storey, the steel tube of the arch and the steel lip at its foot. c counts from the corner. */
export function corner(m: Mesher, south: boolean, near: boolean) {
  const R = south ? RS : RE, X = (c: number) => south ? LS - c : c, n = near ? 26 : 10
  front(m, south, () => {
    const at = (i: number) => R * Math.sin(i / n * Math.PI / 2), wide = (a: number, b: number) => [Math.min(X(a), X(b)), Math.max(X(a), X(b))] as const
    m.look(BACK); for (let i = 0; i < n; i++) { const a = Math.max(1, at(i)), b = at(i + 1); if (b <= a) continue; const [x0, x1] = wide(a, b), h0 = arch(south ? b : a, R), h1 = arch(south ? a : b, R); m.quad([x0, LEDGE, -1], [x1, LEDGE, -1], [x1, h1, -1], [x0, h0, -1], x0, LEDGE, x1, h1) }
    for (let y = LEDGE + STOREY; y < LEDGE + HA - 0.6; y += STOREY) { const c = reach(y + 0.25, R) - 0.2, [x0, x1] = wide(0.06, c); m.look(SHELF); slab(m, x0, x1, y, y + 0.24, -1, -0.1); if (near) { m.look({ col: 0x6f7a7c, rough: 0.5, age: 0.2 }); slab(m, x0, x1, y - 0.9, y - 0.82, -1, -0.93) } }
    { const y = LEDGE + STOREY * 5 + 0.3, c = reach(y + 3, R) - 1, [x0, x1] = wide(1.2, c); m.glass(0x2a3236, 0.4, 0.35, south ? 3 : 7, { rooms: ROOMS.lobby, joints: 1 }); q(m, x0, x1, y, y + 2.7, -0.96, 0, 0, Math.round((x1 - x0) / 2.4), 1) } // open top storey: dark windows behind the skin
    if (near) { m.look({ col: 0xdfe5e4, rough: 0.15, metal: 0.2, age: 0.1 }); for (let c = 2.4; c < R - 0.6; c += 2.4) slab(m, X(c) - 0.02, X(c) + 0.02, LEDGE + 0.5, arch(c, R) - 0.3, -0.03, 0.01) }
    m.look(STEEL); const pt = (i: number): [number, number, number] => { const a = i / n * Math.PI / 2; return [X(R * Math.sin(a) ** (2 / PW)), LEDGE + HA * Math.max(0, Math.cos(a)) ** (2 / PW), 0.05] }
    for (let i = 0; i < n; i++) m.bar(pt(i), pt(i + 1), 0.42, 0.42, near ? 8 : 4)
    { const [x0, x1] = wide(-0.9, R + 0.3); m.look({ ...STEEL, col: 0xc4c1b8 }); slab(m, x0, x1, LEDGE - 0.35, LEDGE + 0.3, -1, 0.9, ''); if (near) { m.look({ col: 0x8d8a82, rough: 0.4, metal: 0.5 }); slab(m, x0, x1, LEDGE - 0.6, LEDGE - 0.35, -1, 0.5, '') } }
    // lid behind the arch, so that nobody looks into the wall from the flyover
    m.look({ tex: TEX.concrete, col: 0xc9c7c0, age: 0.6 }); for (let i = 0; i < n; i++) { const a = pt(i), b = pt(i + 1), [p, r] = a[0] < b[0] ? [a, b] : [b, a]; m.quad([p[0], p[1], 0], [r[0], r[1], 0], [r[0], r[1], -1.05], [p[0], p[1], -1.05]); m.quad([p[0], p[1] - 0.05, -1.05], [r[0], r[1] - 0.05, -1.05], [r[0], r[1] - 0.05, 0], [p[0], p[1] - 0.05, 0]) }
  })
}
/** Field of glass shelves that stands 1.2 m before the pattern, between posters, under a leaning white roof edge. */
export function shelves(m: Mesher, south: boolean, near: boolean) {
  const [x0, x1, y0, y1] = south ? S.frame : E.frame, top = (s: number) => (south ? topS : topE)(s) + 0.06, D = 1.2
  front(m, south, () => {
    m.look(BACK); q(m, x0, x1, y0, y1, 0.35, x0, y0); m.look({ ...STEEL, col: 0x9da0a1 }); slab(m, x0 - 0.15, x0 + 0.25, y0, y1, 0, D + 0.15); slab(m, x1 - 0.25, x1 + 0.15, y0, y1, 0, D + 0.15)
    m.look({ col: 0x24282c, rough: 0.4, metal: 0.3 }); slab(m, x0 - 0.2, x1 + 0.2, y0 - 0.35, y0 + 0.12, 0, D + 0.3, '')
    for (let y = y0 + 2.3; y < y1 - 1; y += near ? STOREY / 1.5 : STOREY) { m.look(SHELF); slab(m, x0 + 0.25, x1 - 0.25, y, y + 0.2, 0.35, D); if (near) { m.look({ col: 0x687175, rough: 0.5 }); q(m, x0 + 0.25, x1 - 0.25, y - 0.55, y - 0.04, 0.36) } }
    if (near) { m.look({ col: 0xdfe5e4, rough: 0.15, metal: 0.2, age: 0.1 }); for (let x = x0 + 2.4; x < x1 - 1; x += 2.4) slab(m, x - 0.02, x + 0.02, y0 + 0.2, y1 - 0.2, D, D + 0.04) }
    m.look({ col: 0x2b3346, rough: 0.5 }); slab(m, x0, x1, y1 - 0.1, y1 + 0.35, 0, D)
    m.look({ tex: TEX.plaster_clean, col: 0xe3e3df, rough: 0.6, age: 0.45 }); const n = near ? 6 : 2; for (let i = 0; i < n; i++) { const a = x0 - 0.3 + (x1 - x0 + 0.6) * i / n, b = x0 - 0.3 + (x1 - x0 + 0.6) * (i + 1) / n, h0 = top(a), h1 = top(b)
      m.quad([a, y1 + 0.35, D], [b, y1 + 0.35, D], [b, h1 - 0.3, D + 1.7], [a, h0 - 0.3, D + 1.7], a, 0).quad([a, h0 - 0.3, D + 1.7], [b, h1 - 0.3, D + 1.7], [b, h1, D + 1.7], [a, h0, D + 1.7], a, 0).quad([a, h0, D + 1.7], [b, h1, D + 1.7], [b, h1, -1], [a, h0, -1], a, 0) }
    m.quad([x0 - 0.3, y1 + 0.35, -1], [x0 - 0.3, y1 + 0.35, D], [x0 - 0.3, top(x0) - 0.3, D + 1.7], [x0 - 0.3, top(x0), -1]).quad([x1 + 0.3, y1 + 0.35, D], [x1 + 0.3, y1 + 0.35, -1], [x1 + 0.3, top(x1), -1], [x1 + 0.3, top(x1) - 0.3, D + 1.7])
  })
}
/** Steel frames of the posters with the printed face left to art.ts; far away a plain coloured board. */
export function frames(m: Mesher, south: boolean, near: boolean) {
  front(m, south, () => { for (const { b: [x0, x1, y0, y1], z, id } of south ? PS : PE) { m.look({ col: near ? 0x8f9497 : FARCOL[id] ?? 0x77736c, rough: 0.35, metal: near ? 0.6 : 0, age: 0.2 }); if (!near) { if (x1 - x0 > 6 || y1 - y0 > 9) q(m, x0, x1, y0, y1, z + 0.02); continue } slab(m, x0 - 0.22, x1 + 0.22, y0 - 0.22, y1 + 0.22, Math.max(0, z - 0.4), z) } })
}
export const FARCOL: Record<string, number> = { jacket: 0x6d93b5, homes: 0xcfd6d2, villa: 0x7d9a35, cream: 0x15171c, shades: 0x6d6a2c, denim: 0x3c4f66, cool: 0xd07a3a, sofa: 0xb7683a, food: 0x1f1c1c, phone: 0xd9dde0, lounge: 0x1c2a4a, hub: 0x1b1c22, saree: 0x9a4a26 }
/** Dark ground storey set back under the overhang, with shop windows, round posts and a lit soffit. */
export function foot(m: Mesher, ctx: Ctx, south: boolean, near: boolean) {
  const L = south ? LS : LE, door = south ? S.door : E.door, A: P = south ? SW : SE, B: P = south ? SE : NE, D = -2.6
  front(m, south, () => {
    m.look({ col: 0x34373a, rough: 0.7, age: 0.4 }); m.quad([0, LEDGE - 0.05, D], [L, LEDGE - 0.05, D], [L, LEDGE - 0.05, 0], [0, LEDGE - 0.05, 0])
    const n = Math.round(L / 7.5); for (let i = 0; i < n; i++) { const a = L * i / n, b = L * (i + 1) / n, g = Math.min(ground(ctx, along(A, B, a, D)), ground(ctx, along(A, B, b, D))) - 0.4, hall = b > door[0] - 1 && a < door[1] + 1
      const bright = !hall && near && ((i * 7 + (south ? 3 : 0)) % 5 < (south ? 2 : 3)) && (south || b < 130) // guess: which bays are shop windows
      m.look({ tex: TEX.granite_clad, col: 0x25282b, rough: 0.5, age: 0.4 }); if (!bright) { if (!hall) q(m, a, b, g, LEDGE, D, a, g) } else { slab(m, a, a + 0.5, g, LEDGE, D - 0.2, D + 0.1); q(m, a, b, g, g + 0.8, D, a, g); q(m, a, b, LEDGE - 0.5, LEDGE, D, a, 0); m.glass(0x39444a, 0.3, 0.95, 20 + i, { rooms: ROOMS.shop, joints: 1, spandrel: 0 }); q(m, a + 0.5, b, g + 0.8, LEDGE - 0.5, D - 0.02, 0, 0, 3, 1) }
      if (hall) q(m, a, b, g, LEDGE, D, a, g)
      if (near && !hall) { m.look({ tex: TEX.concrete, col: 0x55585a, age: 0.4 }); const c = along(A, B, a + 0.3, -0.6), gy = ground(ctx, c) - 0.3; m.bar([a + 0.3, gy, -0.6], [a + 0.3, LEDGE, -0.6], 0.38, 0.38, 8); m.look({ col: 0xfff0d2, rough: 0.5, glow: 0.8 }); m.quad([a + 2, LEDGE - 0.07, -1.5], [a + 5, LEDGE - 0.07, -1.5], [a + 5, LEDGE - 0.07, -1.3], [a + 2, LEDGE - 0.07, -1.3]) } }
    m.look({ col: 0x1f2224, rough: 0.5, metal: 0.2 }); slab(m, 0, L, LEDGE - 0.1, LEDGE + 0.02, -0.4, 0.12, '')
  })
}
/** Way in: polished steel surround that leans out, glazed hall in two storeys behind, doors, steel and glass canopy. */
export function entrance(m: Mesher, ctx: Ctx, south: boolean, near: boolean) {
  const [x0, x1, , y1] = south ? S.door : E.door, A: P = south ? SW : SE, B: P = south ? SE : NE, g = Math.min(ground(ctx, along(A, B, x0, 2)), ground(ctx, along(A, B, x1, 2))), D = south ? 1.4 : 3.2, w = south ? 1.6 : 2.4, can = south ? 39.4 : 39.8
  front(m, south, () => {
    const a = x0 + w, b = x1 - w, lint = south ? 42.2 : 48.2, bays = 6
    m.look({ ...STEEL, col: 0x8f8d88, rough: 0.22, age: 0.15 })
    m.quad([x0, g - 0.5, D], [a, g - 0.5, 0], [a, lint, 0], [x0, y1, D]).quad([b, g - 0.5, 0], [x1, g - 0.5, D], [x1, y1, D], [b, lint, 0]).quad([a, lint, 0], [b, lint, 0], [x1, y1, D], [x0, y1, D])
    slab(m, x0 - 0.12, x0, g - 0.5, y1, 0, D, ''); slab(m, x1, x1 + 0.12, g - 0.5, y1, 0, D, ''); slab(m, x0, x1, y1, y1 + 0.12, 0, D, '')
    if (!south) { m.glass(0x20292e, 0.4, 0.8, 11, { rooms: ROOMS.lobby }); q(m, x0 + 1, x1 - 1, y1 + 0.2, 54.1, 1.29, 0, 0, 8, 1) }
    m.look({ col: 0x2c3032, rough: 0.5 }); slab(m, a, b, can, can + 0.2, -2.7, -0.3, '')
    m.glass(0x26302f, 0.32, 1, south ? 40 : 41, { rooms: ROOMS.lobby, joints: 0, spandrel: 0.06 }); q(m, a, b, can + 0.2, lint, -0.4, 0, 0, bays, south ? 1 : 2); m.glass(0x4a5552, 0.18, 1, south ? 42 : 43, { rooms: ROOMS.lobby, joints: 0, spandrel: 0.04 }); q(m, a, b, g + 0.05, can, -2.55, 0, 0, bays, 1)
    if (near) { m.look({ col: 0x3b3f42, rough: 0.35, metal: 0.6 }); for (let i = 0; i <= bays; i++) { const x = a + (b - a) * i / bays; slab(m, x - 0.06, x + 0.06, can, lint, -0.4, -0.2); slab(m, x - 0.07, x + 0.07, g, can, -2.55, -2.35) } for (const y of south ? [lint - 0.15, can + 0.2] : [44.2, lint - 0.15, can + 0.2]) slab(m, a, b, y, y + 0.14, -0.4, -0.18); slab(m, a, b, g + 2.5, g + 2.62, -2.55, -2.35); m.look({ col: 0xd4d6d4, rough: 0.25, metal: 0.8 }); for (let i = 0; i < bays; i++) { const x = a + (b - a) * (i + 0.5) / bays; for (const s of [-0.12, 0.12]) m.bar([x + s, g + 0.8, -2.3], [x + s, g + 1.7, -2.3], 0.025, 0.025, 5) } }
    const O = south ? 4.6 : 7.2, c0 = a - 0.8, c1 = b + 0.8; m.look({ tex: TEX.acp_panel, col: 0xa9aba8, rough: 0.35, metal: 0.4, age: 0.4 }); slab(m, c0, c1, can - 0.25, can, O - 0.3, O, ''); slab(m, c0, c0 + 0.25, can - 0.25, can, 0, O, ''); slab(m, c1 - 0.25, c1, can - 0.25, can, 0, O, '')
    m.look({ col: 0x9fb1ae, rough: 0.12, metal: 0.1, age: 0.5 }); slab(m, c0 + 0.25, c1 - 0.25, can - 0.1, can - 0.06, 0, O - 0.3, '')
    if (near) { m.look({ col: 0x6c7072, rough: 0.4, metal: 0.5 }); for (let i = 1; i < 6; i++) { const x = c0 + (c1 - c0) * i / 6; slab(m, x - 0.05, x + 0.05, can - 0.25, can - 0.1, 0, O - 0.3, '') } for (const x of [c0 + 0.8, c1 - 0.8]) { const p = along(A, B, x, O - 0.8); m.bar([x, ground(ctx, p) - 0.3, O - 0.8], [x, can - 0.2, O - 0.8], 0.14, 0.14, 10); m.bar([x, can + 2.2, 0], [x, can, O - 0.8], 0.05, 0.05, 6) } m.look({ col: 0xffefcf, rough: 0.5, glow: 0.9 }); for (let i = 0; i < 6; i++) for (const z of [1.6, O - 1.6]) { const x = c0 + (c1 - c0) * (i + 0.5) / 6; m.box(x, can - 0.3, z, 0.5, 0.05, 0.5, '') } }
  })
}
/** Open parking storeys above the pattern at the west end: white parapets, dark decks behind, posts. */
export function parking(m: Mesher, near: boolean) {
  const [x0, x1, , y1] = S.park, B: [number, number][] = [[53.9, 56.3], [58.2, 60.3], [62.1, 64.1], [65.3, 67.1]], white = { tex: TEX.plaster_clean, col: 0xe6e7e4, rough: 0.7, age: 0.55 }
  on(m, SW, SE, () => {
    m.look({ tex: TEX.concrete, col: 0x47494a, age: 0.6 }); q(m, x0, x1, 53.9, y1, -5, x0, 53.9); m.look({ tex: TEX.concrete, col: 0x8d8c87, age: 0.6 }); for (const [a] of B) slab(m, x0, x1, a - 0.25, a, -5, -0.06, '')
    m.look(white); for (const [a, b] of B) { slab(m, x0, x1, a, b, -0.25, 0.25, ''); if (near) slab(m, x0, x1, b, b + 0.08, -0.3, 0.32, '') }
    if (near) { m.look({ tex: TEX.concrete, col: 0x9b9a95, age: 0.6 }); for (let x = 3.5; x < x1; x += 7.6) slab(m, x - 0.35, x + 0.35, 53.9, y1, -1.2, -0.5, ''); m.look({ col: 0xf4efdf, rough: 0.6, glow: 0.7 }); for (const y of [58, 61.9, 65.1]) for (let x = 6; x < x1; x += 7.6) m.box(x, y - 0.3, -3, 1.4, 0.05, 0.14, '') }
    m.look(white); slab(m, x1 - 0.3, x1 + 0.1, 53.9, 67.1, -5, 0.2, ''); slab(m, 0, 15, 67.1, 68.2, -0.25, 0.1, '')
  })
}
/** White end of the east front: rows of four square windows, one large opening of two storeys (picture 40). The two lowest rows stand behind houses there. */
export function whiteEnd(m: Mesher, ctx: Ctx, near: boolean) {
  const [x0, , , y1] = E.white, X = [131.8, 136.4, 141, 145.6], W = 2.9, R: [number, number][] = [[61.3, 63.4], [58.3, 60.5], [46.6, 49], [42.2, 44.4]] // guess: the lowest row; hidden in the picture
  const g = ground(ctx, NE) - 0.5, z = 0.3, holes: Box[] = [...R.flatMap(([a, b]) => X.map(x => [x, x + W, a, b] as Box)), [134.8, 145.4, 50.2, 56.8]]
  on(m, SE, NE, () => {
    m.look({ tex: TEX.plaster_clean, col: 0xdfe0dd, rough: 0.75, age: 0.5 }); wallHoles(m, [x0, LE, g + 5.4, y1], near ? holes : [], z); slab(m, x0 - 0.05, x0, g + 5.4, y1, 0, z)
    m.look({ tex: TEX.plaster_stained, col: 0xa9a8a3, age: 0.7 }); q(m, x0, LE, g, g + 5.4, z - 0.2, 0, 0); m.look({ col: 0xd0d1cd }); slab(m, x0, LE, g + 5.2, g + 5.5, 0, z + 0.4)
    for (const [i, [a, b, c, d]] of holes.entries()) { const big = b - a > 5; m.glass(0x39474d, 0.45, 0.4, 60 + i, { rooms: ROOMS.office, joints: 2, spandrel: 0.05 }); q(m, a, b, c, d, near ? z - 0.35 : z + 0.02, 0, 0, big ? 5 : 2, big ? 2 : 1); if (near) { m.look({ tex: TEX.plaster_clean, col: 0xc9cac6, age: 0.5 }); jamb(m, a, b, c, d, z, 0.35); if (big) { m.look({ col: 0xe6e8e6 }); slab(m, a, b, (c + d) / 2 - 0.08, (c + d) / 2 + 0.08, z - 0.35, z - 0.1) } } }
    m.look({ tex: TEX.plaster_clean, col: 0xd5d6d2, age: 0.6 }); slab(m, 150.3, LE, 64.9, 65.9, -0.3, z, '')
  })
}
/** The four sides of an opening, d metres deep. */
export function jamb(m: Mesher, a: number, b: number, c: number, e: number, z: number, d: number) { const i = z - d; m.quad([a, c, z], [a, c, i], [a, e, i], [a, e, z]).quad([b, c, i], [b, c, z], [b, e, z], [b, e, i]).quad([a, c, z], [b, c, z], [b, c, i], [a, c, i]).quad([a, e, i], [b, e, i], [b, e, z], [a, e, z]) }
/** Wall with rectangular openings: the wall is cut into rows at every edge of an opening. */
export function wallHoles(m: Mesher, [x0, x1, y0, y1]: Box, holes: readonly Box[], z: number) {
  const ys = [...new Set([y0, y1, ...holes.flatMap(h => [h[2], h[3]])])].filter(y => y >= y0 && y <= y1).sort((a, b) => a - b)
  for (let i = 0; i + 1 < ys.length; i++) { const a = ys[i], b = ys[i + 1], c = (a + b) / 2, row = holes.filter(h => h[2] < c && h[3] > c).sort((p, r) => p[0] - r[0]); let x = x0; for (const h of row) { if (h[0] > x) q(m, x, h[0], a, b, z, x, a); x = h[1] } if (x < x1) q(m, x, x1, a, b, z, x, a) }
}
/** Far away the pattern is a wall of large soft patches, as a picture of it looks at that distance. */
export function patches(m: Mesher) {
  for (const f of FIELDS) front(m, f.south, () => { const w = f.s1 - f.s0, n = Math.max(1, Math.round(w / 4)); for (let i = 0; i < n; i++) { const a = f.s0 + w * i / n, b = f.s0 + w * (i + 1) / n, lo0 = f.lo(a), lo1 = f.lo(b), h0 = f.hi(a), h1 = f.hi(b), k = Math.max(1, Math.round((Math.max(h0, h1) - Math.min(lo0, lo1)) / 7)); for (let j = 0; j < k; j++) { const y = (l: number, h: number, t: number) => l + (h - l) * t / k, up = ((lo0 + (h0 - lo0) * (j + 0.5) / k) - LEDGE) / 32, v = Math.round(108 + 62 * up + 34 * (((i * 5 + j * 3) % 7) / 7 - 0.5)); m.look({ col: v << 16 | v + 2 << 8 | Math.min(255, v + 9), rough: 0.6, age: 0.3 }).quad([a, y(lo0, h0, j), 0], [b, y(lo1, h1, j), 0], [b, y(lo1, h1, j + 1), 0], [a, y(lo0, h0, j + 1), 0]) } } })
}
/** Real relief for a rider at the foot: the white rings of the lowest six metres stand 6 cm out, over the same squares of the picture. */
export function relief(m: Mesher, south: boolean, rows = 16) {
  front(m, south, () => { for (const f of FIELDS) if (f.south === south) for (let i = Math.ceil(f.s0 / TILE); (i + 1) * TILE <= f.s1; i++) for (let j = 0; j < rows; j++) { const x = i * TILE, y = LEDGE + j * TILE; if (y < Math.max(f.lo(x), f.lo(x + TILE)) || y + TILE > Math.min(f.hi(x), f.hi(x + TILE)) || !tile(i % NX, j).ring) continue; m.look({ tex: TEX.ceramic_tile, col: parseInt(TONES[3].slice(1), 16), rough: 0.35, age: 0.3 }); slab(m, x + 0.012, x + TILE - 0.012, y + 0.012, y + TILE - 0.012, 0, 0.06, 'nt') } })
}
