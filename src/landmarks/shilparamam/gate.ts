import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { words } from '../../build/letters'
import { fine, ground, hip, on, type P, plate, q, ring, slab, zig } from './frame'
import { script, TELUGU, URDU } from './script'
/** The village gate faces east across the forecourt; A is its left end seen from the road. Sizes measured on Commons pictures of 2023 (dossier). */
export const GATE = { A: [-386, -1640.85] as P, B: [-386, -1655.15] as P, w: 14.3, d: 2.4, y: 23.05 }
/** Parking arch over the sett-paved ramp. */
export const PARK = { A: [-392, -1678.05] as P, B: [-392, -1685.95] as P, w: 7.9, d: 0.95, y: 21.87 }
export const TERRA = 0xa8623f, MAROON = 0x74393a, TILE = 0x7d4433, PINK = 0x94686a, WHITE = 0xe9e2d4, GOLD = 0xc79a3a
const plaster = (m: Mesher, col: number, age = 0.45) => m.look({ tex: 17, col, rough: 0.9, age }), tiles = (m: Mesher, col = TILE) => m.look({ tex: 25, col, rough: 0.85, age: 0.7 }), line = (m: Mesher) => m.look({ col: WHITE, rough: 0.85, age: 0.3 })
const mirror = (p: readonly P[], c: number, s: number): P[] => p.map(([x, y]) => [c + s * x, y])
/** Steps of a corbel from (x0,y0) to (x1,y1), n treads, each rising first. */
const steps = (x0: number, y0: number, x1: number, y1: number, n: number): P[] => Array.from({ length: n }, (_, i) => [[x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * (i + 1) / n], [x0 + (x1 - x0) * (i + 1) / n, y0 + (y1 - y0) * (i + 1) / n]] as P[]).flat()
const arc = (x: number, y: number, r: number, a: number, b: number, n: number): P[] => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [x + Math.cos(t) * r, y + Math.sin(t) * r] })
/** Upper body with three round-arched openings that stand on y0: a comb with three notches. */
function comb(c: number, hw: number, y0: number, y1: number, gap: number, w: number, h: number, n: number): P[] {
  const p: P[] = [[c + hw, y0], [c + hw, y1], [c - hw, y1], [c - hw, y0]]; for (const k of [-1, 0, 1]) { const x = c + k * gap; p.push([x - w / 2, y0], ...arc(x, y0 + h - w / 2, w / 2, 180, 0, n), [x + w / 2, y0]) } return p
}
export function gate(m: Mesher, _ctx: Ctx) {
  const { A, B, w, d, y } = GATE, c = w / 2, F = fine(), n = F ? 6 : 2; on(m, A, B, () => { m.push().move(0, y, 0); plaster(m, TERRA)
    for (const s of [-1, 1]) plate(m, mirror([[7.15, -0.6], [7.15, 5.6], ...arc(4.075, 5.6, 1.2, 0, -90, F ? 7 : 2), [4.075, 4.8], ...steps(3.65, 3.5, 2.25, 4.8, F ? 6 : 2).reverse().slice(1), [3.65, 3.5], [3.65, -0.6]] as P[], c, s), -d, 0, true)
    slab(m, c - 4.075, c + 4.075, 4.8, 5.1, -d, 0, ''); plate(m, comb(c, 4.075, 5.1, 6.9, 1.77, 0.86, 1.05, n), -d, 0, true)
    m.look({ col: GOLD, rough: 0.6, metal: 0.2, age: 0.5 }); slab(m, c - 3, c + 3, 5.1, 5.65, -d / 2 - 0.1, -d / 2, ''); plaster(m, 0xd8b893); slab(m, c - 4.12, c + 4.12, 6.42, 6.86, -d - 0.04, 0.04, 't')
    tiles(m); hip(m, c - 4.9, c + 4.9, -d / 2 - 1.7, -d / 2 + 1.7, 6.9, 8, 1.7); m.look({ tex: 24, col: 0x6e2f24, rough: 0.8, age: 0.6 }); m.bar([c - 3.3, 8.02, -d / 2], [c + 3.3, 8.02, -d / 2], 0.13, 0.13, F ? 6 : 3)
    plaster(m, MAROON); for (const s of [-1, 1]) { const x = c + s * 5.4; slab(m, x - 1.77, x + 1.77, -0.6, 0.6, 0, 0.09, 'nb'); if (!F) continue; slab(m, x - 1.77, x + 1.77, -0.6, 0.6, -d - 0.09, -d, 'sb') }
    if (F) { board(m, c); flank(m, c); leaves(m, c) } m.pop()
  })
}
/** Name board, gold band and bells under the lintel. */
function board(m: Mesher, c: number) {
  m.look({ col: 0x7c3536, rough: 0.55, age: 0.35, glow: 0.12 }); slab(m, c - 2.45, c + 2.45, 3.72, 4.72, 0.02, 0.14, ''); const z = 0.15; m.look({ col: 0xd9ab2f, rough: 0.5, glow: 0.35 }); script(m, TELUGU, c, 3.93, z, 0.36, 2.25)
  m.look({ col: 0xf3efe6, rough: 0.5, glow: 0.35 }); words(m, 'Shilparamam', c - 2.28, 4.0, z, 0.115, { w: 0.2 }); script(m, URDU, c + 1.95, 3.96, z, 0.28, 0.6);
  m.look({ col: 0x2b8584, rough: 0.55 }); q(m, c - 2.45, c - 1.85, 4.44, 4.68, z); q(m, c + 1.85, c + 2.45, 4.44, 4.68, z); ring(m, c, 4.2, z, 0.3, 0.42, 7, 35, 145)
}
/** White zigzags, the small line of the board and the string of clay bells: only close by. */
export function bells(m: Mesher, _ctx: Ctx) {
  const c = GATE.w / 2; on(m, GATE.A, GATE.B, () => { m.push().move(0, GATE.y, 0); muggu(m, c); m.look({ col: 0xf3efe6, rough: 0.5, glow: 0.35 }); words(m, 'One stop shop for arts, crafts & much more', c, 3.79, 0.15, 0.07, { mid: true, w: 0.16 })
  m.look({ tex: 17, col: 0xa8623c, rough: 0.9 }); for (let i = 0; i < 13; i++) { const x = c - 2.3 + i * 0.383, l = 0.14 + 0.14 * Math.abs(Math.sin(i * 1.3)); m.bar([x, 3.72, 0.05], [x, 3.72 - l, 0.05], 0.008, 0.008, 3); m.lathe(x, 3.72 - l - 0.13, 0.05, [[0.065, 0], [0.045, 0.06], [0.012, 0.13]], 6) } m.pop() })
}
/** White zigzags of the gate, drawn close by only. */
const muggu = (m: Mesher, c: number) => { line(m); for (const s of [-1, 1]) { const x = c + s * 5.4; zig(m, x - 1.7, x + 1.7, 0.64, 0.1, 0.012, 0.12); zig(m, x - 1.7, x + 1.7, 2.06, 0.1, 0.012, 0.12) } zig(m, c - 3.9, c + 3.9, 4.87, 0.13, 0.012, 0.13); zig(m, c - 4, c + 4, 6.56, 0.16, 0.05, 0.16) }
/** Flanks: round window with a grid, niches below, white muggu lines. */
function flank(m: Mesher, c: number) {
  for (const s of [-1, 1]) {
    const x = c + s * 5.4, z = 0.012; m.look({ col: 0x2a1c17, rough: 0.9 }); ring(m, x, 3, z, 0, 0.6, 14); m.look({ tex: 17, col: 0x8d3b32, rough: 0.8 }); ring(m, x, 3, 0.05, 0.6, 0.76, 18); line(m); ring(m, x, 3, 0.055, 0.655, 0.7, 18)
    for (let k = -2; k <= 2; k++) { const r = Math.sqrt(0.36 - (k * 0.2) ** 2); slab(m, x + k * 0.2 - 0.018, x + k * 0.2 + 0.018, 3 - r, 3 + r, 0.01, 0.04, 'ntb'); slab(m, x - r, x + r, 3 + k * 0.2 - 0.018, 3 + k * 0.2 + 0.018, 0.01, 0.036, 'new') }
    plaster(m, 0x6e322b); q(m, x - 1.2, x + 1.2, 0.85, 1.95, z); m.look({ col: 0x2b1512, rough: 0.95 }); for (let r = 0; r < 3; r++) { const n = r === 1 ? 3 : 4; for (let i = 0; i < n; i++) { const a = x + (i - (n - 1) / 2) * 0.55, b = 0.95 + r * 0.33; m.quad([a - 0.13, b, z + 0.006], [a + 0.13, b, z + 0.006], [a, b + 0.23, z + 0.006], [a, b + 0.23, z + 0.006]) } }
    line(m); for (const b of [0.79, 1.97]) q(m, x - 1.25, x + 1.25, b, b + 0.035, z + 0.004); for (const e of [-1.23, 1.2]) q(m, x + e, x + e + 0.035, 0.79, 2, z + 0.004)
    ring(m, c + s * 4.075, 5.6, 0.02, 1.24, 1.29, 6, s > 0 ? -85 : 180, s > 0 ? 0 : 265); plaster(m, 0x7d3730); ring(m, c + s * 4.075, 5.6, 0.018, 1.2, 1.36, 7, s > 0 ? -90 : 180, s > 0 ? 0 : 270)
    line(m); const e = c + s * 7.07; q(m, e - 0.02, e + 0.02, 0.75, 5.5, z); q(m, Math.min(c + s * 5.5, c + s * 7.1), Math.max(c + s * 5.5, c + s * 7.1), 5.46, 5.5, z); for (let i = 0; i < 6; i++) { const a = c + s * (3.65 - 0.2333 * i), b = 3.5 + (i + 1) * 0.2167; q(m, Math.min(a, a - s * 0.2333), Math.max(a, a - s * 0.2333), b + 0.05, b + 0.09, z) }
  }
  for (const k of [-1, 0, 1]) { const x = c + k * 1.77; plaster(m, 0x7d3730); ring(m, x, 5.72, 0.02, 0.43, 0.56, 8, 0, 180); for (const s of [-1, 1]) q(m, x + s * 0.495 - 0.065, x + s * 0.495 + 0.065, 5.1, 5.72, 0.02); line(m); ring(m, x, 5.72, 0.024, 0.58, 0.61, 8, 0, 180) }
}
/** Gate leaves of upright planks, higher towards the middle, folded open inwards so that the way in stays free; blue posts with gilt birds. */
function leaves(m: Mesher, c: number) {
  for (const s of [-1, 1]) {
    m.push().move(c + s * 3.5, 0, -d0).turn(s * 82); m.look({ tex: 29, col: 0xa8622f, rough: 0.75, age: 0.5 }); for (let i = 0; i < 12; i++) { const x = s * -(0.14 + i * 0.27), h = 1.9 + (i / 11) * 0.75; slab(m, x - 0.09, x + 0.09, 0.08, h, -0.03, 0.03, 'b') } m.look({ col: 0x5b2f1c, rough: 0.6 }); for (const y of [0.3, 1.15, 1.8]) slab(m, Math.min(0, -s * 3.2), Math.max(0, -s * 3.2), y, y + 0.09, -0.05, 0.05, ''); m.look({ col: GOLD, rough: 0.4, metal: 0.4 }); ring(m, -s * 2.4, 1.5, 0.06, 0, 0.26, 10); m.pop()
    m.look({ col: 0x24365e, rough: 0.5 }).box(c + s * 3.45, -0.3, 0.55, 0.2, 2.5, 0.2, 'b'); m.look({ col: GOLD, rough: 0.4, metal: 0.4 }); m.lathe(c + s * 3.45, 2.2, 0.55, [[0.13, 0], [0.16, 0.05], [0.05, 0.12], [0.11, 0.24], [0.09, 0.36], [0, 0.5]], 7)
  }
}
const d0 = 1.6
/** Tile ends along the eaves, clay pots of the ridge: only close by. */
export function eaves(m: Mesher, _ctx: Ctx) {
  for (const [g, hw, y, dz, st] of [[GATE, 4.9, 6.9, 1.7, 0.24], [PARK, 2.5, 5.5, 0.7, 0.2]] as const) on(m, g.A, g.B, () => { m.push().move(g.w / 2, g.y, -g.d / 2); m.look({ tex: 24, col: 0x9a4a35, rough: 0.8, age: 0.6 }); const n = Math.round(2 * hw / st), rise = dz === 1.7 ? 1.1 : 0.7; for (const s of [-1, 1]) for (let i = 0; i <= n; i++) { const x = -hw + i * 2 * hw / n, f = Math.min(1, (hw - Math.abs(x)) / dz); if (f < 0.12) continue; m.bar([x, y + 0.02, s * (dz + 0.03)], [x, y + 0.05 + rise * f, s * dz * (1 - f)], 0.06, 0.05, 4) } m.pop() })
}
/** Terracotta horse with a crowned rider on a round brick pedestal; local +x is ahead. */
function horse(m: Mesher, x: number, z: number, y: number, turn: number) {
  m.push().move(x, y, z).turn(turn); const F = fine(), n = F ? 8 : 4, clay = () => m.look({ tex: 17, col: 0xb0683f, rough: 0.85, age: 0.4 }), gilt = () => m.look({ col: 0xc9a044, rough: 0.5, metal: 0.25, age: 0.4 })
  if (!F) { m.look({ tex: 21, col: 0x9d4a35 }); m.box(0, -0.5, 0, 2.7, 1.1, 2.7, 'b'); clay(); for (const a of [0.75, -0.78]) m.box(a, 0.6, 0, 0.26, 1.6, 0.8, 'tb'); m.box(0, 2.1, 0, 2.3, 0.95, 0.95, ''); m.bar([0.8, 2.55, 0], [1.35, 3.8, 0], 0.4, 0.2, 4); m.bar([0, 3, 0], [0, 5.2, 0], 0.36, 0.05, 4); m.pop(); return }
  m.look({ tex: 21, col: 0x9d4a35, rough: 0.9, age: 0.5 }); m.lathe(0, -0.5, 0, [[1.55, 0], [1.55, 1]], n * 2 - 2); m.look({ tex: 17, col: 0x8a4032 }); m.lathe(0, 0.5, 0, [[1.62, 0], [1.62, 0.1], [0, 0.1]], n * 2 - 2)
  clay(); for (const [a, b] of [[0.72, 0.27], [0.72, -0.27], [-0.78, 0.27], [-0.78, -0.27]]) { m.bar([a, 0.58, b], [a + 0.05, 1.3, b], 0.13, 0.12, n - 3); m.bar([a + 0.05, 1.28, b], [a * 0.95, 2.15, b * 0.85], 0.12, 0.25, n - 3); if (F) { gilt(); m.lathe(a, 0.6, b, [[0.17, 0], [0.18, 0.12], [0.13, 0.2]], 5); clay() } }
  m.push().move(-1.15, 2.4, 0).roll(-90); m.lathe(0, 0, 0, [[0, 0], [0.36, 0.1], [0.5, 0.4], [0.46, 1.05], [0.53, 1.75], [0.4, 2.15], [0, 2.32]], n); m.pop()
  m.bar([0.8, 2.55, 0], [1.28, 3.5, 0], 0.4, 0.24, n); m.push().move(1.05, 3.72, 0).roll(-112); m.lathe(0, 0, 0, [[0, 0], [0.24, 0.08], [0.25, 0.3], [0.15, 0.72], [0.14, 0.86], [0, 0.92]], n - 2); m.pop()
  m.bar([-1.1, 2.7, 0], [-1.5, 1.4, 0], 0.14, 0.05, 5); if (F) { for (const s of [-1, 1]) m.bar([1.16, 3.86, s * 0.12], [1.13, 4.12, s * 0.16], 0.07, 0.01, 4); m.look({ tex: 17, col: 0x7c4028 }); for (let i = 0; i < 7; i++) m.box(0.58 + i * 0.085, 2.95 + i * 0.13, 0, 0.16, 0.2, 0.08, ''); gilt(); for (const [a, r] of [[0.86, 0.43], [1.02, 0.37], [1.18, 0.31]]) m.bar([a, 2.67 + (a - 0.86) * 2, 0], [a + 0.05, 2.77 + (a - 0.86) * 2, 0], r, r, n); m.bar([1.38, 3.55, 0], [1.42, 3.47, 0], 0.235, 0.225, 8) }
  m.look({ tex: 31, col: 0x7e3a2c, rough: 0.9 }); m.push().move(-0.45, 2.4, 0).roll(-90); m.lathe(0, 0, 0, [[0.5, 0], [0.55, 0.02], [0.56, 0.86], [0.5, 0.88]], n); m.pop(); if (F) { gilt(); m.push().move(-0.45, 2.4, 0).roll(-90); for (const h of [0.02, 0.8]) m.lathe(0, h, 0, [[0.575, 0], [0.575, 0.07]], n); m.pop() }
  clay(); m.lathe(-0.02, 2.88, 0, [[0.3, 0], [0.24, 0.3], [0.34, 0.85], [0.3, 1.02], [0.11, 1.1], [0.1, 1.2]], n - 2); for (const s of [-1, 1]) { m.bar([0, 3.05, s * 0.25], [0.35, 2.5, s * 0.56], 0.16, 0.12, 6); m.bar([0.35, 2.5, s * 0.56], [0.2, 1.95, s * 0.6], 0.11, 0.08, 6); m.bar([-0.02, 3.82, s * 0.32], [0.1, 3.35, s * 0.46], 0.1, 0.085, 6); m.bar([0.1, 3.35, s * 0.46], [0.55, 3.3, s * 0.2], 0.08, 0.065, 5) }
  m.lathe(0, 4.02, 0, [[0.09, 0], [0.19, 0.12], [0.2, 0.28], [0.12, 0.42]], n - 2); gilt(); m.lathe(0, 4.38, 0, [[0.2, 0], [0.22, 0.08], [0.16, 0.22], [0.17, 0.3], [0.07, 0.5], [0.05, 0.62], [0, 0.78]], n - 2); if (F) m.lathe(-0.02, 3.62, 0, [[0.355, 0], [0.355, 0.05], [0.3, 0.12]], 8); m.pop()
}
/** Both stand in front of the flanks and face each other. */
export const HORSES: readonly (readonly [number, number, number])[] = [[-383.2, -1642.6, 0], [-383.2, -1653.4, 180]]
export function horses(m: Mesher, ctx: Ctx) { for (const [x, z, t] of HORSES) horse(m, x, z, ground(ctx, [x, z]), t - 90) }
/** Arch over the way down to the car park: piers with capitals, corbels to both sides, wings with a half-moon cut, three small arches, tiled roof. */
export function parking(m: Mesher, ctx: Ctx) {
  const { A, B, w, d, y } = PARK, c = w / 2, F = fine(); on(m, A, B, () => { m.push().move(0, y, 0); plaster(m, PINK, 0.6)
    for (const s of [-1, 1]) plate(m, mirror([[3.23, -0.6], [3.23, 2.84], ...steps(3.23, 2.84, 3.95, 3.5, F ? 5 : 2), [3.95, 4.45], ...arc(2.95, 4.45, 0.75, 0, -180, F ? 8 : 3), [1.95, 4.45], [0, 4.45], [0, 3.7], ...steps(2.45, 2.84, 1.55, 3.7, F ? 5 : 2).reverse(), [2.45, 2.84], [2.45, -0.6]] as P[], c, s), -d, 0, true)
    plate(m, comb(c, 1.95, 4.45, 5.5, 1.07, 0.66, 0.8, F ? 6 : 2), -d, 0, true); tiles(m, 0x74382c); hip(m, c - 2.5, c + 2.5, -d / 2 - 0.7, -d / 2 + 0.7, 5.5, 6.2, 0.7); m.bar([c - 1.85, 6.22, -d / 2], [c + 1.85, 6.22, -d / 2], 0.09, 0.09, F ? 6 : 3)
    m.look({ col: 0xb08a4a, rough: 0.7, age: 0.6 }); slab(m, c - 1.7, c + 1.7, 4.45, 4.75, -d / 2 - 0.05, -d / 2 + 0.05, ''); if (F) {
      plaster(m, 0xcbb3a4); slab(m, c - 1.98, c + 1.98, 5.29, 5.48, -d - 0.03, 0.03, 't'); plaster(m, 0x7c4a48); for (const s of [-1, 1]) { ring(m, c + s * 2.95, 4.45, 0.015, 0.75, 0.87, 9, 180, 360); for (const [a, h] of [[2.6, 0.12], [2.78, 0.1]]) slab(m, c + s * 2.84 - 0.46, c + s * 2.84 + 0.46, a, a + h, -d - 0.07, 0.07, ''); slab(m, c + s * 2.84 - 0.45, c + s * 2.84 + 0.45, -0.6, 0.45, -d - 0.06, 0.06, 'b') }
      line(m); zig(m, c - 3.7, c - 2.1, 3.58, 0.1, 0.014, 0.11); zig(m, c + 2.1, c + 3.7, 3.58, 0.1, 0.014, 0.11); zig(m, c - 1.5, c + 1.5, 3.95, 0.16, 0.014, 0.13); for (const s of [-1, 1]) for (const e of [-0.33, 0.33]) q(m, c + s * 2.84 + e - 0.015, c + s * 2.84 + e + 0.015, 0.55, 2.5, 0.012)
    }
    for (const s of [-1, 1]) { const x = c + s * 5; plaster(m, PINK, 0.6); slab(m, x - 0.45, x + 0.45, -0.6, 2.9, -0.92, 0, ''); if (F) { plaster(m, 0x7c4a48); slab(m, x - 0.52, x + 0.52, 2.9, 3.02, -0.99, 0.07, ''); line(m); zig(m, x - 0.34, x + 0.34, 2.55, 0.12, 0.012, 0.1) } }
    m.pop() })
  if (!F) return; on(m, A, B, () => { for (const s of [-1, 1]) { const a = c + s * 3.3, b = c + s * 4.5, y0 = ground(ctx, [A[0], A[1] - a]); lattice(m, Math.min(a, b), Math.max(a, b), y0 + 0.12, y0 + 2.3, -0.45, 0x5e2222) } })
}
/** Steel lattice as at the arch and at the bazaar gate: square bays, each with a cross. */
export function lattice(m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, col: number) {
  const n = Math.max(1, Math.round((x1 - x0) / 0.62)), k = Math.max(1, Math.round((y1 - y0) / 0.62)), t = 0.022; m.look({ col, rough: 0.5, metal: 0.4, age: 0.4 })
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; slab(m, x - t, x + t, y0, y1, z - t, z + t, 'tb') } for (let j = 0; j <= k; j++) { const y = y0 + (y1 - y0) * j / k; slab(m, x0, x1, y - t, y + t, z - t, z + t, 'ew') }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n, c = y0 + (y1 - y0) * j / k, d = y0 + (y1 - y0) * (j + 1) / k; for (const [p, r] of [[c, d], [d, c]]) { m.quad([a, p - t, z], [b, r - t, z], [b, r + t, z], [a, p + t, z]); m.quad([b, r - t, z - 0.004], [a, p - t, z - 0.004], [a, p + t, z - 0.004], [b, r + t, z - 0.004]) } }
}
