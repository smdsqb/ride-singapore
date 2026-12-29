import type { Mesher } from '../../core/mesh'
import { words } from '../../build/letters'
import type { Ctx } from '../../core/types'
import { along, dist, fence, fine, ground, on, type P, plate, q, ring, rnd, slab, zig } from './frame'
import { lattice, MAROON, TERRA } from './gate'
/** Street wall of the bazaar on the plot line of the map, from the parking arch to the north corner; gate of 8 m where the street trees leave a gap. */
export const BAZAAR = { A: [-401.5, -1703] as P, B: [-497, -1830] as P, gate: [91, 99] as P }
/** Walls of the village along the road, ten metres from the middle of the west carriageway, with the lattice gate between two slabs; then back along the forecourt to the ticket huts. */
export const FRONT = { A: [-331.5, -1618.5] as P, B: [-357, -1649] as P, gate: [7, 10.6] as P }, SIDE: readonly P[] = [[-357, -1649], [-368, -1643.5], [-377.6, -1639.2]], INNER: readonly P[] = [[-386.6, -1655.4], [-389.4, -1666], [-391.6, -1677]], LANE: readonly P[] = [[-424, -1551.5], [-394, -1573.2], [-362, -1596.4], [-331.5, -1618.5]]
export const RAIL: readonly (readonly [P, P])[] = [[[-350, -1644.3], [-361.8, -1659.8]], [[-367, -1666.6], [-375.2, -1677.4]], [[-381.5, -1686], [-394.8, -1703.4]]]
const NEW = 0x833a3c, LINE = 0xece6da, M = 8.25
/** One module of the moon wall from x: big post, bay, gabled post, bay, gabled post, bay. */
function moons(m: Mesher, x: number, col: number) {
  const F = fine(), p = (c: number) => m.look({ tex: 17, col: c, rough: 0.9, age: 0.45 }); p(col)
  slab(m, x, x + 1.5, -0.7, F ? 2.75 : 2.86, -0.45, 0.05, F ? 'b' : 'nb'); if (!F) { q(m, x + 1.5, x + M, -0.7, 2.2, -0.1); return } slab(m, x - 0.05, x + 1.55, 2.75, 2.86, -0.5, 0.1, '')
  slab(m, x + 1.5, x + M, -0.7, 1.02, -0.32, -0.02, 'ewb')
  for (let i = 0; i < 3; i++) {
    const a = x + 1.5 + i * 2.55, c = a + 0.825, half = (s: number, t: number, o: number): P[] => Array.from({ length: 8 }, (_, k) => { const g = Math.PI * k / 7; return [c + Math.cos(g) * 0.72, o + s * Math.sin(g) * t] })
    p(col); plate(m, half(1, 0.7, 1.02), -0.27, -0.07, true); plate(m, [...half(-1, 0.7, 2.4), ...half(1, 0.09, 2.4).reverse().slice(1, -1)], -0.27, -0.07, true); slab(m, a, a + 1.65, 1.67, 1.75, -0.22, -0.12, 'ewtb')
    if (i < 2) { const g = a + 1.65; plate(m, [[g, 1.02], [g + 0.9, 1.02], [g + 0.9, 2.5], [g + 0.67, 2.5], [g + 0.67, 2.76], [g + 0.45, 3], [g + 0.23, 2.76], [g + 0.23, 2.5], [g, 2.5]], -0.34, 0, true) }
  }
}
/** White lines of a module: rims, knots, zigzags and the little holes. */
function lines(m: Mesher, x: number) {
  const p = () => m.look({ col: LINE, rough: 0.85, age: 0.3 }); p(); q(m, x + 1.5, x + M, 0.9, 0.93, -0.012); zig(m, x + 1.52, x + M - 0.02, 0.62, 0.14, -0.012, 0.16); zig(m, x + 0.12, x + 1.38, 2.52, 0.12, 0.06, 0.12)
  for (let i = 0; i < 3; i++) { const a = x + 1.5 + i * 2.55, c = a + 0.825; ring(m, c, 1.02, -0.062, 0.62, 0.655, 8, 0, 180); ring(m, c, 2.4, -0.062, 0.62, 0.655, 8, 180, 360); ring(m, c, 1.28, -0.062, 0.13, 0.16, 7); for (let k = 0; k < 4; k++) { const t = k * Math.PI / 4; m.quad([c - Math.cos(t) * 0.27, 1.28 - Math.sin(t) * 0.2, -0.06], [c + Math.cos(t) * 0.27, 1.28 + Math.sin(t) * 0.2, -0.06], [c + Math.cos(t) * 0.27 - 0.02, 1.3 + Math.sin(t) * 0.2, -0.06], [c - Math.cos(t) * 0.27 - 0.02, 1.3 - Math.sin(t) * 0.2, -0.06]) }
    if (i < 2) { const g = a + 1.65; for (const e of [0.05, 0.82]) q(m, g + e, g + e + 0.03, 1.06, 2.42, 0.006); zig(m, g + 0.12, g + 0.78, 1.15, 0.12, 0.006, 0.11); m.look({ col: 0x2a1413, rough: 0.95 }); for (const e of [0.28, 0.62]) m.quad([g + e - 0.09, 1.95, 0.006], [g + e + 0.09, 1.95, 0.006], [g + e, 2.15, 0.006], [g + e, 2.15, 0.006]); p() } }
  m.look({ tex: 17, col: 0x6d2a2d, rough: 0.9 }); q(m, x + 0.22, x + 1.28, 0.55, 2.35, 0.056); p(); for (const [r, y] of [[0.36, 1.75], [0.24, 1.75], [0.3, 1.02], [0.17, 1.02]]) ring(m, x + 0.75, y, 0.062, r, r + 0.03, 10); for (let k = 0; k < 4; k++) { const t = k * Math.PI / 4 + 0.39, u = Math.cos(t) * 0.36, v = Math.sin(t) * 0.36; m.quad([x + 0.75 - u, 1.74 - v, 0.064], [x + 0.75 + u, 1.74 + v, 0.064], [x + 0.75 + u, 1.77 + v, 0.064], [x + 0.75 - u, 1.77 - v, 0.064]) }
  m.look({ col: 0x241110, rough: 0.95 }); for (let i = 0; i < 5; i++) q(m, x + 1.95 + i * 1.35, x + 2.07 + i * 1.35, 0.28, 0.4, -0.012)
}
/** Runs f over the whole modules of a line from a to b metres, each standing on the higher of its two ends. */
function run(m: Mesher, ctx: Ctx, A: P, B: P, a: number, b: number, f: (x: number) => void) {
  const n = Math.floor((b - a) / M); on(m, A, B, () => { for (let i = 0; i < n; i++) { const x = a + i * M, y = Math.max(ground(ctx, along(A, B, x)), ground(ctx, along(A, B, x + M))); m.push().move(x, y, 0); f(0); m.pop() } })
}
const HALF = 5 * M
const L = dist(BAZAAR.A, BAZAAR.B)
export const bazaarWall = [(m: Mesher, c: Ctx) => run(m, c, BAZAAR.A, BAZAAR.B, 0, HALF, x => moons(m, x, NEW)), (m: Mesher, c: Ctx) => run(m, c, BAZAAR.A, BAZAAR.B, HALF, BAZAAR.gate[0], x => moons(m, x, NEW)), (m: Mesher, c: Ctx) => { run(m, c, BAZAAR.A, BAZAAR.B, BAZAAR.gate[1], L, x => moons(m, x, NEW)); const x = BAZAAR.gate[1] + 7 * M, y = ground(c, BAZAAR.B); on(m, BAZAAR.A, BAZAAR.B, () => { m.look({ tex: 17, col: NEW, rough: 0.9, age: 0.45 }); slab(m, x, L, y - 0.7, y + 2.86, -0.45, 0.05, 'b') }) }]
export const bazaarLines = [(m: Mesher, c: Ctx) => run(m, c, BAZAAR.A, BAZAAR.B, 0, HALF, x => lines(m, x)), (m: Mesher, c: Ctx) => run(m, c, BAZAAR.A, BAZAAR.B, HALF, BAZAAR.gate[0], x => lines(m, x)), (m: Mesher, c: Ctx) => run(m, c, BAZAAR.A, BAZAAR.B, BAZAAR.gate[1], L, x => lines(m, x))]
/** Bazaar gate: square posts, black lattice leaves folded in, three steps' worth of kerb left out because the ground is level there. */
export function bazaarGate(m: Mesher, ctx: Ctx) {
  const [a, b] = BAZAAR.gate, y = ground(ctx, along(BAZAAR.A, BAZAAR.B, (a + b) / 2)); on(m, BAZAAR.A, BAZAAR.B, () => {
    for (const x of [a + 0.35, b - 0.35]) { m.look({ tex: 17, col: NEW, rough: 0.9, age: 0.4 }); slab(m, x - 0.45, x + 0.45, y - 0.6, y + 2.95, -0.6, 0.2, ''); slab(m, x - 0.55, x + 0.55, y + 2.95, y + 3.08, -0.7, 0.3, '') }
    if (!fine()) return; m.push().move(a + 0.8, 0, -0.3).turn(-78); lattice(m, 0, 3, y + 0.1, y + 2.1, 0, 0x1f2023); m.pop(); m.push().move(b - 0.8, 0, -0.3).turn(78); lattice(m, -3, 0, y + 0.1, y + 2.1, 0, 0x1f2023); m.pop()
    // guess: a small plain board with the name of December 2024; no picture shows one at this gate
    m.look({ col: 0x6d2a2d, rough: 0.6, age: 0.3, glow: 0.1 }); slab(m, a - 0.1, b + 0.1, y + 3.1, y + 3.75, -0.32, -0.18, ''); m.look({ col: 0xf1ece0, rough: 0.5, glow: 0.4 }); words(m, 'INDIRA MAHILA SHAKTI BAZAAR', (a + b) / 2, y + 3.3, -0.175, 0.27, { mid: true, w: 0.18 })
  })
}
/** Plain plastered wall in steps with a maroon foot and a white zigzag, as seen south of the forecourt. */
let traced = false
function plain(m: Mesher, ctx: Ctx, A: P, B: P, a: number, b: number, h: number, scoop = false) {
  const F = fine(), n = Math.max(1, Math.round((b - a) / (F ? 5 : 16))); on(m, A, B, () => { for (let i = 0; i < n; i++) {
    const x0 = a + (b - a) * i / n, x1 = a + (b - a) * (i + 1) / n, y = Math.max(ground(ctx, along(A, B, x0)), ground(ctx, along(A, B, x1))), c = (x0 + x1) / 2, w = (x1 - x0) / 2; if (traced) { if (!scoop) trace(m, x0, x1, y, h, c, i); continue } m.look({ tex: 17, col: scoop ? 0x9a4a3b : TERRA, rough: 0.9, age: 0.55 })
    if (scoop && F) { m.push().move(0, y, 0); plate(m, [[x0, -0.6], [x1, -0.6], [x1, h], ...Array.from({ length: 7 }, (_, k) => { const g = Math.PI * (1 - k / 6); return [c - Math.cos(g) * w * 0.72, h - Math.sin(g) * 0.28] as P }), [x0, h]], -0.12, 0.12, true); m.pop() } else slab(m, x0, x1, y - 0.6, y + h, -0.12, 0.12, 'bew')
    if (!F) continue; m.look({ tex: 17, col: MAROON, rough: 0.9 }); slab(m, x0, x1, y - 0.5, y + 0.4, 0.12, 0.15, 'nbew');
  } })
}
/** White lines of a plain stretch, drawn close by only. */
function trace(m: Mesher, x0: number, x1: number, y: number, h: number, c: number, i: number) { m.look({ col: LINE, rough: 0.85, age: 0.35 }); zig(m, x0 + 0.05, x1 - 0.05, y + h - 0.3, 0.16, 0.126, 0.2); q(m, x0, x1, y + h - 0.4, y + h - 0.37, 0.126); if (rnd(i * 3.1) > 0.35) { ring(m, c, y + h * 0.55, 0.127, 0.3, 0.33, 10); ring(m, c, y + h * 0.55, 0.127, 0.14, 0.17, 8); zig(m, c - 0.9, c + 0.9, y + 0.6, 0.12, 0.127, 0.15) } }
export const villageLines = (m: Mesher, ctx: Ctx) => { traced = true; try { villageWall(m, ctx) } finally { traced = false } }
export function villageWall(m: Mesher, ctx: Ctx) {
  const { A, B, gate: [a, b] } = FRONT, T = dist(A, B); plain(m, ctx, A, B, 0, a - 1.4, 2.2); plain(m, ctx, A, B, b + 1.4, T - 8.6, 2.2)
  { const y = ground(ctx, along(A, B, T - 4.3)); on(m, A, B, () => { m.push().move(T - 8.4, y, 0); if (traced) lines(m, 0); else moons(m, 0, TERRA); m.pop() }) } for (let i = 0; i < 2; i++) plain(m, ctx, SIDE[i], SIDE[i + 1], 0, dist(SIDE[i], SIDE[i + 1]), 1.05, true); for (let i = 0; i < 2; i++) plain(m, ctx, INNER[i], INNER[i + 1], 0, dist(INNER[i], INNER[i + 1]), 2.3)
  // guess: a low rubble wall under the hedge that picture 27 shows along the hall's service road
  if (!traced) for (let i = 0; i < 3; i++) fence(m, ctx, LANE[i], LANE[i + 1], 1.1, 0.3, { step: fine() ? 9 : 40, col: 0x8d8375, tex: 16 })
}
/** Two tall slabs with a round hole and white borders, brown plank gate between them. */
export function slabGate(m: Mesher, ctx: Ctx) {
  const { A, B, gate: [a, b] } = FRONT, y = ground(ctx, along(A, B, (a + b) / 2)); on(m, A, B, () => { m.push().move(0, y, 0)
    for (const [x0, x1] of [[a - 1.5, a], [b, b + 1.5]]) { const c = (x0 + x1) / 2; m.look({ tex: 17, col: TERRA, rough: 0.9, age: 0.45 }); slab(m, x0, x1, -0.6, 2.35, -0.2, 0.2, 'bt'); slab(m, x0, x1, 3.15, 3.5, -0.2, 0.2, ''); for (const s of [-1, 1]) plate(m, [[c + s * 0.75, 2.35], [c + s * 0.75, 3.15], [c, 3.15], ...Array.from({ length: 9 }, (_, k) => { const g = Math.PI / 2 - Math.PI * k / 8; return [c + s * Math.cos(g) * 0.33, 2.75 + Math.sin(g) * 0.33] as P }), [c, 2.35]], -0.2, 0.2, true)
      if (!fine()) continue; m.look({ col: LINE, rough: 0.85, age: 0.3 }); ring(m, c, 2.75, 0.21, 0.36, 0.41, 14); for (const e of [0.08, 1.38]) q(m, x0 + e, x0 + e + 0.04, 0.3, 3.4, 0.205); zig(m, x0 + 0.15, x1 - 0.15, 1.2, 0.2, 0.206, 0.15); zig(m, x0 + 0.15, x1 - 0.15, 1.9, 0.2, 0.206, 0.15); q(m, x0 + 0.08, x1 - 0.08, 3.36, 3.4, 0.205) }
    m.look({ tex: 29, col: 0x6e4a30, rough: 0.8, age: 0.6 }); const n = fine() ? 14 : 1; for (let i = 0; i < n; i++) { const x = a + (b - a) * i / n; slab(m, x + 0.01, x + (b - a) / n - 0.01, 0.08, 2.1, -0.04, 0.04, 'b') } m.look({ col: 0x4a3020, rough: 0.7 }); for (const h of [0.4, 1.2, 1.9]) slab(m, a, b, h, h + 0.1, 0.04, 0.08, 'n')
    m.pop() })
}
/** Tube railing along the footpath, flagpoles beside the arch, potted palms' clay pots. */
export function street(m: Mesher, ctx: Ctx) {
  m.look({ col: 0x9da1a1, rough: 0.4, metal: 0.7 }); for (const [A, B] of RAIL) { const T = dist(A, B), n = Math.round(T / 2), p = (s: number, h: number) => { const w = along(A, B, s); return [w[0], ground(ctx, w) + h, w[1]] as const }; for (let i = 0; i <= n; i++) { const s = T * i / n; m.bar(p(s, -0.2), p(s, 1.02), 0.03, 0.03, 5); if (i) for (const h of [0.5, 1]) m.bar(p(s - T / n, h), p(s, h), 0.022, 0.022, 3) } }
  for (let i = 0; i < 4; i++) { const w: P = [-383.6 - i * 0.35, -1669.4 - i * 1.7], y = ground(ctx, w); m.look({ col: 0xd9dadb, rough: 0.4, metal: 0.5 }).bar([w[0], y - 0.2, w[1]], [w[0], y + 5.2, w[1]], 0.035, 0.025, 6); m.look({ tex: 31, col: [0xf0efec, 0x6c3f8e, 0xf0efec, 0xb83d7c][i], rough: 0.9, age: 0.2 }); for (const s of [1, -1]) m.push().move(w[0], y, w[1]).turn(s > 0 ? 70 : 250).quad(s > 0 ? [0.04, 2.6, 0] : [-0.85, 2.7, 0], s > 0 ? [0.85, 2.7, 0] : [-0.04, 2.6, 0], s > 0 ? [0.8, 5, 0] : [-0.04, 5.1, 0], s > 0 ? [0.04, 5.1, 0] : [-0.8, 5, 0]).pop() }
  for (const [x, z] of POTS) { const y = ground(ctx, [x, z]); m.look({ tex: 17, col: 0xa85a3c, rough: 0.9, age: 0.4 }).lathe(x, y, z, [[0.24, 0], [0.4, 0.3], [0.38, 0.55], [0.44, 0.62], [0.36, 0.63], [0, 0.55]], 8); m.look({ col: LINE, rough: 0.85 }).lathe(x, y, z, [[0.412, 0.34], [0.4, 0.42]], 8) }
}
/** guess: places of the pots; pictures show them in a loose row on both sides of the way in. */
export const POTS: readonly P[] = [[-381.8, -1645.2], [-377.6, -1646.6], [-382.2, -1656.4], [-384.6, -1661.4], [-379.2, -1641.8], [-386.2, -1666]]
