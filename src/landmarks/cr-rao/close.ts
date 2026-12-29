import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { floorOf, HOUSES } from './east'
import { along, dist, ground, on, type P, q, rnd, slab } from './frame'
import { bays, grille } from './shops'
import { ICICI, PAK, SHAH } from './street'
/** Close-up pieces of the street fronts. guess throughout: goods, awnings, balconies, coolers and wires are what such shop rows have; the pictures show only that boards, awnings and parked two-wheelers are there. */
type Kind = 'helmets' | 'tyres' | 'cloth' | 'parcels' | 'food' | 'mixed'
const steel = (m: Mesher, col = 0x767d80) => m.look({ tex: TEX.galvanised, col, rough: 0.5, metal: 0.5, age: 0.5 })
const HUES = [0xb23a2e, 0x2f5f9e, 0xd9b13b, 0x3f7d4a, 0xe2e0d8, 0x2a2c2f, 0xc96f2c, 0x7a4f86]
/** Goods in the open recess of a bay, between glass and front line; x0..x1 free of the door. */
function goods(m: Mesher, x0: number, x1: number, y: number, z: number, kind: Kind, seed: number) {
  const w = x1 - x0; if (w < 0.8) return; const hue = (i: number) => HUES[Math.floor(rnd(seed * 3.3 + i * 1.9) * 7.99)]
  if (kind === 'cloth') { steel(m, 0xb9bec0); m.bar([x0, y + 1.7, z + 0.5], [x1, y + 1.7, z + 0.5], 0.02, 0.02, 4); for (const x of [x0 + 0.05, x1 - 0.05]) m.bar([x, y, z + 0.5], [x, y + 1.7, z + 0.5], 0.02, 0.02, 4); const n = Math.min(12, Math.floor(w / 0.17)); for (let i = 0; i < n; i++) { m.look({ tex: TEX.fabric, col: hue(i), rough: 0.9 }); const x = x0 + 0.12 + i * (w - 0.24) / n; m.box(x, y + 0.75 + rnd(i) * 0.15, z + 0.5, 0.06, 0.85, 0.42, '') } return }
  if (kind === 'tyres') { const n = Math.min(4, Math.floor(w / 0.62)); for (let i = 0; i < n; i++) for (let k = 0; k < 4 + Math.floor(rnd(i + seed) * 4); k++) { m.look({ tex: TEX.fabric, col: 0x232425, rough: 0.9 }); m.lathe(x0 + 0.32 + i * 0.64, y + k * 0.13, z + 0.4, [[0.2, 0.01], [0.29, 0.01], [0.3, 0.06], [0.29, 0.12], [0.19, 0.12]], 8) } return }
  // rack with three boards
  m.look({ tex: TEX.plywood, rough: 0.7, age: 0.6 }); for (const x of [x0, x1 - 0.05]) slab(m, x, x + 0.05, y, y + 1.75, z + 0.08, z + 0.48, 'nb'); for (let k = 0; k < 3; k++) slab(m, x0 + 0.05, x1 - 0.05, y + 0.3 + k * 0.55, y + 0.33 + k * 0.55, z + 0.08, z + 0.48, 'new')
  for (let k = 0; k < 3; k++) { let x = x0 + 0.1, i = 0; while (x < x1 - 0.32) { const a = kind === 'helmets' ? 0.3 : 0.16 + rnd(seed + k * 7 + i * 2.3) * 0.26, Y = y + 0.33 + k * 0.55; m.look({ tex: kind === 'parcels' ? TEX.plywood : TEX.none, col: kind === 'parcels' ? [0xb58a58, 0xa67c4c, 0xc9a06c][i % 3] : hue(k * 9 + i), rough: kind === 'helmets' ? 0.25 : 0.6 }); if (kind === 'helmets') m.lathe(x + 0.14, Y, z + 0.28, [[0.1, 0], [0.135, 0.09], [0.11, 0.2], [0, 0.25]], 7); else slab(m, x, x + a, Y, Y + 0.14 + rnd(seed + i * 3.7 + k) * 0.26, z + 0.12, z + 0.44, 'nb'); x += a + 0.03; i++ } }
}
interface Floor { A: P; B: P; L: number; g: number; top: number; x0: number; x1: number; bay: number; seed: number; d: number }
/** One shop floor: awnings, goods, steps, lamps over the board. */
function trade(m: Mesher, f: Floor, kinds: readonly Kind[], board: number) {
  const cols = [0x2f6b4a, 0x9c2f2a, 0x2d5a8c, 0xc08a2c]
  bays(f.x0, f.x1, f.bay, f.seed).forEach((b, i) => {
    const y = f.g + 0.3, r = rnd(f.seed * 1.3 + i * 4.7)
    if (!b.shut) { const kind = kinds[i % kinds.length], left = b.c - 1.1 - (b.a + 0.32), right = b.b - 0.32 - (b.c + 1.1); if (left > right) goods(m, b.a + 0.32, Math.min(b.a + 2.3, b.c - 1.1), y, -f.d + 0.14, kind, f.seed + i); else goods(m, Math.max(b.b - 2.3, b.c + 1.1), b.b - 0.32, y, -f.d + 0.14, kind, f.seed + i); m.look({ tex: TEX.concrete, col: 0xa29d93, rough: 0.9, age: 0.8 }); slab(m, b.c - 1, b.c + 1, f.g - 0.2, f.g + 0.16, 0.4, 0.75, 'nb')
      m.look({ tex: TEX.shutter, col: 0x7f868a, rough: 0.6, metal: 0.4, age: 0.5 }); slab(m, b.a + 0.27, b.b - 0.27, f.top - 0.36, f.top - 0.03, -0.45, -0.1, 't') } // box of the rolled-up shutter
    else { steel(m, 0x54595c); slab(m, (b.a + b.b) / 2 - 0.12, (b.a + b.b) / 2 + 0.12, f.g + 0.36, f.g + 0.46, -f.d + 0.05, -f.d + 0.12, 'nb') }
    if (r > 0.45) { const a = b.a + 0.2, e = b.b - 0.2, Y = f.top - 0.1, o = 1.5; m.look({ tex: r > 0.75 ? TEX.corrugated : TEX.tarpaulin, col: r > 0.75 ? 0x8fa7b5 : cols[(i + Math.floor(f.seed)) % 4], rough: 0.7, age: 0.6 }); m.quad([a, Y - 0.6, o], [e, Y - 0.6, o], [e, Y, 0.24], [a, Y, 0.24]).quad([a, Y - 0.02, 0.24], [e, Y - 0.02, 0.24], [e, Y - 0.62, o], [a, Y - 0.62, o]); if (r < 0.75) q(m, a, e, Y - 0.82, Y - 0.6, o); steel(m); for (const x of [a + 0.05, e - 0.05]) m.bar([x, Y - 0.66, o - 0.05], [x, Y - 1.1, 0.03], 0.016, 0.016, 4) }
  })
  // lamps on arms over the name board
  if (board > 0) for (let i = 0; i < Math.round(f.L / 4); i++) { const x = (i + 0.5) * f.L / Math.round(f.L / 4); steel(m, 0x3c4144); m.bar([x, board, 0.1], [x, board + 0.18, 0.75], 0.016, 0.016, 4); m.look({ col: 0xf3efdd, rough: 0.4, glow: 1 }); m.box(x, board + 0.06, 0.8, 0.26, 0.07, 0.14, '') }
}
/** Split air conditioner on brackets with grille, pipe and drip stain. */
function cooler(m: Mesher, x: number, y: number, z: number, drop: number) {
  m.look({ tex: TEX.acp_panel, col: 0xdcddd8, rough: 0.6, age: 0.6 }); slab(m, x - 0.42, x + 0.42, y, y + 0.58, z + 0.06, z + 0.38, ''); grille(m, x - 0.36, x + 0.16, y + 0.05, y + 0.53, z + 0.385, 0x3a3e40); steel(m, 0x5b6164); for (const s of [-0.3, 0.3]) slab(m, x + s - 0.02, x + s + 0.02, y - 0.05, y, z, z + 0.4, ''); m.look({ tex: TEX.fabric, col: 0xc9c5ba, rough: 0.8 }); m.bar([x + 0.38, y + 0.2, z + 0.05], [x + 0.38, y - drop, z + 0.05], 0.022, 0.022, 4)
}
/** Balcony on the first floor: slab, rail, door, flower pots or washing. */
function balcony(m: Mesher, a: number, b: number, y: number, z: number, seed: number) {
  m.look({ tex: TEX.plaster_stained, col: 0xc9c6bc, rough: 0.9, age: 0.7 }); slab(m, a, b, y - 0.14, y, z, z + 1.05); m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.16, col: 0x3d4346, rough: 0.6 }, BUCKET.CUT); q(m, a, b, y, y + 1, z + 1); steel(m, 0x3d4346); slab(m, a, b, y + 1, y + 1.05, z + 0.97, z + 1.03, ''); for (const x of [a, b - 0.05]) { slab(m, x, x + 0.05, y, y + 1.02, z + 0.95, z + 1.02, 'b'); slab(m, x, x + 0.04, y + 0.98, y + 1.03, z, z + 0.97, 'ns') }
  m.look({ tex: TEX.plywood, col: 0x8a6a4c, rough: 0.6, age: 0.4 }); slab(m, a + 0.3, a + 1.2, y, y + 2.05, z, z + 0.05, 'nb')
  if (rnd(seed) > 0.5) for (let i = 0; i < 4; i++) { m.look({ col: 0x9a5236, rough: 0.9 }); const x = a + 1.6 + i * 0.4; if (x > b - 0.3) break; m.lathe(x, y, z + 0.8, [[0.09, 0], [0.13, 0.22]], 6); m.look({ tex: TEX.lawn, rough: 0.9 }); m.lathe(x, y + 0.2, z + 0.8, [[0.05, 0], [0.19, 0.16], [0.12, 0.36], [0, 0.42]], 6) }
  else { steel(m); m.bar([a + 0.1, y + 1.75, z + 0.8], [b - 0.1, y + 1.7, z + 0.8], 0.008, 0.008, 3); for (let i = 0; i < 5; i++) { const x = a + 1.4 + i * 0.42; if (x > b - 0.4) break; m.look({ tex: TEX.fabric, col: HUES[Math.floor(rnd(seed + i) * 7.9)], rough: 0.95 }); m.box(x + 0.16, y + 1.1, z + 0.8, 0.32, 0.62, 0.02, '') } }
}
const GOODS: Record<number, readonly Kind[]> = { 0: ['parcels', 'mixed'], 2: ['helmets'], 5: ['cloth'], 6: ['tyres', 'mixed'], 7: ['tyres'], 8: ['tyres', 'mixed'] }
export const fronts = (from: number, to: number) => (m: Mesher, ctx: Ctx) => HOUSES.slice(from, to).forEach((h, k) => {
  const i = from + k; if (h.kind === 4) return; const f = floorOf(ctx, h, i + 1); on(m, f.A, f.B, L => {
    if (h.kind === 5) { // stall: packets hanging in strips, jars, crates of bottles
      const o = Math.min(f.g + 2.6, h.top - 1.1); for (let j = 0; j < Math.floor(L / 0.45); j++) { const x = 0.3 + j * 0.45; m.look({ col: HUES[(j * 5 + i) % 8], rough: 0.4, glow: 0.1 }); q(m, x, x + 0.16, o - 0.95 + rnd(j) * 0.2, o - 0.12, 0.72); if (j % 2) { m.look({ col: [0xd8a24c, 0xa4532e, 0xe6d7a6][j % 3], rough: 0.25 }); m.lathe(x, f.g + 1, 0.42, [[0.1, 0], [0.1, 0.22], [0, 0.26]], 6) } }
      for (let j = 0; j < 4; j++) { m.look({ tex: TEX.acp_panel, col: j % 2 ? 0xb8291f : 0x2453a0, rough: 0.6 }); m.box(L - 0.5, f.g + (j % 3) * 0.29, 1.05 + Math.floor(j / 3) * 0.4, 0.44, 0.28, 0.34, j % 3 ? 'b' : 'b') } return
    }
    const y = f.top, a = y + 1.7, b = h.top - 1.2, fl = Math.max(1, Math.round((b - a) / 3.5)), fh = (b - a) / fl
    trade(m, f, GOODS[i] ?? (['mixed', 'cloth', 'parcels', 'food'] as const).slice(i % 3), h.name && !h.net ? y + 1.25 : 0)
    if (h.low || h.net) return
    if (h.kind === 1) { const c = Math.max(2, Math.round(L / 3.4)); for (let j = 0; j < c; j += 2) { const x = L * (j + 0.5) / c, w = Math.min(1.6, L / c / 2 - 0.1); balcony(m, Math.max(0.2, x - w), Math.min(L - 0.2, x + w), a + 0.21, 0.35, i * 3 + j) } }
    for (let s = 0; s < Math.min(fl, 4); s++) if ((s + i) % 2 === 0) cooler(m, 0.8 + (i % 3) * 0.5, a + s * fh + 0.4, h.kind === 1 ? 0.36 : 0.1, s ? fh - 0.6 : 0.8)
    // downpipe, meter cabinet, board of the stairs to the upper floors
    m.look({ tex: TEX.plaster_clean, col: 0xb9b6ac, rough: 0.7, age: 0.7 }); m.bar([L - 0.16, f.g - 0.1, 0.1], [L - 0.16, h.top - 0.2, 0.1], 0.055, 0.055, 6); steel(m, 0x8d9396); slab(m, 0.02, 0.34, f.g + 1.1, f.g + 1.9, 0.02, 0.2)
  })
})
export function west(m: Mesher, ctx: Ctx) {
  const at = (r: readonly P[], g0: number): P => along(r[0], r[1], g0, 1)
  on(m, SHAH[0], SHAH[1], L => { trade(m, { A: SHAH[0], B: SHAH[1], L, g: ground(ctx, at(SHAH, 28)), top: 7.6, x0: 3.4, x1: L - 3, bay: 6.4, seed: 3, d: 1.8 }, ['mixed', 'food', 'parcels'], 8.8); for (const [x, y] of [[37.2, 9], [44, 9], [51, 9]]) cooler(m, x, y + 0.1, 0.1, 0.6) })
  on(m, ICICI[0], ICICI[1], L => { trade(m, { A: ICICI[0], B: ICICI[1], L, g: ground(ctx, at(ICICI, 14)), top: 7, x0: 0.62, x1: L - 0.62, bay: 5.6, seed: 21, d: 1.8 }, ['parcels', 'mixed'], 0) })
  on(m, PAK[0], PAK[1], L => { trade(m, { A: PAK[0], B: PAK[1], L, g: ground(ctx, at(PAK, 10)), top: 6.15, x0: 0.8, x1: L - 0.6, bay: 5.5, seed: 31, d: 1.8 }, ['food', 'mixed'], 0); steel(m, 0xb2b8ba); m.bar([L - 1.1, 5, 0.4], [L - 1.1, 13.4, 0.4], 0.2, 0.2, 9); m.look({ tex: TEX.galvanised, col: 0x9aa0a2, rough: 0.5, metal: 0.6 }); m.lathe(L - 1.1, 13.4, 0.4, [[0.34, 0], [0.34, 0.08], [0, 0.4]], 9) }) // kitchen flue
}
/** Wires along the fronts: three strands that sag from bracket to bracket, with loose coils. */
export function cables(m: Mesher, ctx: Ctx) {
  const run = (a: readonly [number, number, number], b: readonly [number, number, number], sag: number, r = 0.014) => { const n = 5; let p = a as readonly [number, number, number]; for (let i = 1; i <= n; i++) { const u = i / n, e = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u] as const; m.bar(p, e, r, r, 3); p = e } }
  m.look({ col: 0x1b1c1d, rough: 0.8 }); const tie = HOUSES.map((h, i) => { const f = floorOf(ctx, h, i + 1), y = Math.min(f.g + 5.55, h.top + 0.1), at = (s: number) => { const p = along(f.A, f.B, s, h.net ? 1.05 : 0.5); return [p[0], y, p[1]] as const }; return [at(0.3), at(f.L - 0.3)] as const })
  tie.forEach(([a, b], i) => { for (let k = 0; k < 2; k++) { run([a[0], a[1] + k * 0.12, a[2]], [b[0], b[1] + k * 0.12, b[2]], 0.18 + k * 0.1); const n = tie[i - 1]; if (n && Math.hypot(b[0] - n[0][0], b[2] - n[0][2]) < 26) run([b[0], b[1] + k * 0.12, b[2]], [n[0][0], n[0][1] + k * 0.12, n[0][2]], 0.25 + k * 0.12) } })
  for (let i = 0; i < 3; i++) { const p = along(SHAH[0], SHAH[1], 3.6 + i * 24, 0.7), o = along(SHAH[0], SHAH[1], Math.min(dist(SHAH[0], SHAH[1]) - 3.2, 3.6 + (i + 1) * 24), 0.7); if (i < 2) run([p[0], 6.9, p[1]], [o[0], 6.9, o[1]], 0.4) }
}
