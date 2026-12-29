import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { letters } from '../../build/letters'
import { along, fine, on, type P, parapet, q, rnd, slab } from './frame'
/** The buildings of the TG Transco grid station. Outlines from the map or, where that is only a height raster, measured in the aerial view; every height here is from that view (docs/research/landmarks/orbit.md). */
const WHITE = 0xd9dad6, RIB = 0xe4e5e1, RED = 0x8f4034, OCHRE = 0xa5926f, GREY = 0xb0b0ac
export const CON: readonly P[] = [[-869.8, 318.4], [-854.4, 316.9], [-858.8, 271.8], [-854.4, 271.4], [-856.7, 250.8], [-876.2, 252.7]], CT = 31.2
export const GIS: readonly P[] = [[-797.5, 295.7], [-758.2, 290.1], [-760.4, 274.9], [-799.7, 280.5]], GT = 37.6
export const PUMP: readonly P[] = [[-807, 270.2], [-791.9, 268.5], [-795.8, 246.3], [-810, 248.2]], PT = 25.6
export const STO: readonly P[] = [[-736.9, 333.6], [-721.3, 331.3], [-725.2, 304.6], [-740.8, 306.9]], ST = 35.4
const look = (m: Mesher, col: number, tex = 18) => m.look({ tex, col, rough: 0.88, age: 0.65 })
/** Window of w x h metres with its sill at y: white frame, dark panes, sunshade. */
function win(m: Mesher, x: number, y: number, w: number, h: number, z: number, n = 2, o: { hood?: boolean; ac?: boolean; frame?: number; lit?: number; seed?: number } = {}) {
  m.glass(0x33434a, 0.45, o.lit ?? 0.3, (o.seed ?? 0) + x * 7 + y * 3, { spandrel: 0, joints: 0 }); q(m, x - w / 2, x + w / 2, y, y + h, z + 0.02, 0, 0, w / 1.4, 0.95); if (!fine()) return
  m.look({ col: o.frame ?? 0xeceeec, rough: 0.6 }); const f = 0.07; slab(m, x - w / 2 - f, x + w / 2 + f, y + h, y + h + f, z, z + 0.09, 'n'); slab(m, x - w / 2 - f, x + w / 2 + f, y - f, y, z, z + 0.12, 'n'); for (let i = 0; i <= n; i++) q(m, x - w / 2 + w * i / n - f / 2, x - w / 2 + w * i / n + f / 2, y, y + h, z + 0.07)
  if (o.hood) slab(m, x - w / 2 - 0.25, x + w / 2 + 0.25, y + h + 0.12, y + h + 0.22, z, z + 0.55, 'n'); if (o.ac) { m.look({ col: 0xd9dad5, rough: 0.6, age: 0.6 }); slab(m, x + w / 2 - 0.2, x + w / 2 + 0.6, y - 0.85, y - 0.25, z + 0.05, z + 0.4, 'n'); m.look({ col: 0x43484a }); q(m, x + w / 2 - 0.1, x + w / 2 + 0.35, y - 0.78, y - 0.33, z + 0.41) }
}
const wallAt = (m: Mesher, ring: readonly P[], i: number, f: (L: number) => void) => on(m, ring[i], ring[(i + 1) % ring.length], f)
/** Long hall with ten bays towards the yard, red and ochre by turns; offices four floors high at its north end. */
export function control(m: Mesher) {
  look(m, WHITE).wall(CON, 11.5, CT, true); parapet(m, CON, CT - 0.9, CT, 0.25, WHITE, 0xb4b1a8, RIB)
  wallAt(m, CON, 1, L => { const n = 10, w = L / n, y0 = 19.6, y1 = CT - 1.3
    for (let i = 0; i < n; i++) { const a = i * w + 0.35, b = (i + 1) * w - 0.35; if (i % 2) { look(m, RED, 17); q(m, a, b, y0, y1, 0.04) } else { look(m, OCHRE, 17); q(m, a, b, y1 - 4, y1, 0.04) } win(m, (a + b) / 2, y1 - 1.15, w * 0.62, 0.75, 0.05, 4, { lit: 0.2 }) }
    look(m, RIB, 17); for (let i = 0; i <= n; i++) { const x = Math.min(L - 0.35, Math.max(0.35, i * w)); slab(m, x - 0.35, x + 0.35, 13.5, CT - 0.9, 0, 0.55, 'nbt') } slab(m, 0, L, CT - 1.3, CT, 0, 0.62, 'n') })
  wallAt(m, CON, 3, L => floors(m, L, 3, 17.2, 4, 3.45, [RED, OCHRE], 1))
  // west front to the main road, from the photos of January 2022: stair tower with a flying roof, screen of pierced blocks, then ten bays
  wallAt(m, CON, 5, L => {
    look(m, RED, 17); q(m, 1, 6.6, 22.6, CT - 0.4, 0.06); m.look({ col: 0x2b2c2f, rough: 0.7 }); q(m, 5.1, 6.6, 15, 22.6, 0.07); for (const y of [16.6, 20, 23.6, 27.2]) win(m, 3.1, y, 1.7, 1.7, 0.08, 2, { hood: true }); look(m, RIB, 17); slab(m, 0, 1, 14, CT + 1.6, 0, 0.7, 'nb'); slab(m, 6.6, 7.4, 14, CT + 1.6, 0, 0.7, 'nb'); slab(m, -1.6, 8, CT + 1.6, CT + 1.95, -6, 2.2, '')
    look(m, WHITE); m.box(3.8, CT, -3, 7.4, 1.6, 6, 'b'); m.look({ col: 0xc9c1ad, rough: 0.9, age: 0.6 }); q(m, 7.9, 11.4, 14.6, CT - 1.6, 0.05); if (fine()) { m.look({ col: 0x8d8676, rough: 0.9 }); for (let y = 15; y < CT - 2; y += 0.62) q(m, 8, 11.3, y, y + 0.2, 0.09); m.look({ col: 0xd8d1be, rough: 0.9 }); for (const x of [9, 10.2]) slab(m, x - 0.09, x + 0.09, 14.6, CT - 1.6, 0.05, 0.16, 'nbt') }
    const n = 10, x0 = 11.8, w = (L - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + i * w + 0.45, b = x0 + (i + 1) * w - 0.45, c = (a + b) / 2, k = i % 3 === 1; if (k) { look(m, RED, 17); q(m, a, b, 20.4, CT - 1.4, 0.04); win(m, c, CT - 2.7, w * 0.5, 1.1, 0.05, 3); win(m, c, 16.4, w * 0.45, 1.5, 0.05, 3) } else for (let f = 0; f < 4; f++) { const y = 14.8 + f * 4; if ((f + i) % 2 === 0) { look(m, OCHRE, 17); q(m, a, b, y - 0.9, y + 2.4, 0.04) } win(m, c, y, w * 0.45, 1.5, 0.05, 3, { hood: true, ac: (i * 3 + f) % 5 === 0 }) } }
    look(m, RIB, 17); for (let i = 0; i <= n; i++) { const x = Math.min(L - 0.45, x0 + i * w); slab(m, x - 0.45, x + 0.45, 12, CT - 0.9, 0, 0.6, 'nbt') } slab(m, x0 - 0.4, L, CT - 1.3, CT, 0, 0.68, 'n')
  })
  wallAt(m, CON, 0, L => { look(m, OCHRE, 17); q(m, 0.6, L - 0.6, CT - 4.9, CT - 1.2, 0.05); q(m, 0.6, L - 0.6, 14, 19.6, 0.05); for (const t of [0.2, 0.5, 0.8]) win(m, L * t, CT - 2.3, 3, 0.8, 0.06, 4); look(m, RIB, 17); slab(m, 0, L, CT - 1.2, CT, 0, 0.5, 'n'); if (fine()) { m.look({ col: 0x9aa7ad, rough: 0.6 }); slab(m, 5.4, 9.6, 13.6, 17.6, 0, 0.12, 'nb') } })
  wallAt(m, CON, 4, L => { floors(m, L, 3, 17.2, 4, 3.45, [OCHRE, RED], 2); look(m, GREY, 20); slab(m, 5, 14, 20.4, 20.7, 0, 3, 'n') })
}
/** Office front: bays between ribs, a window to each floor over a coloured panel. */
function floors(m: Mesher, L: number, n: number, y0: number, nf: number, h: number, cols: readonly number[], seed: number) {
  const w = L / n; for (let i = 0; i < n; i++) for (let f = 0; f < nf; f++) { const a = i * w + 0.4, b = (i + 1) * w - 0.4, y = y0 + f * h; if (f || i !== 1) { look(m, cols[(i + f) % 2], 17); q(m, a, b, y + 0.1, y + 1.2, 0.05) } else { m.look({ col: 0x5d6f86, rough: 0.6 }); q(m, a + 0.6, b - 0.6, y, y + 2.6, 0.06); continue } win(m, (a + b) / 2, y + 1.35, w * 0.5, 1.15, 0.04, 4, { hood: true, ac: rnd(i * 3 + f + seed) > 0.7, seed }) }
  look(m, RIB, 17); for (let i = 0; i <= n; i++) { const x = Math.min(L - 0.4, Math.max(0.4, i * w)); slab(m, x - 0.4, x + 0.4, y0 - 2, CT - 0.9, 0, 0.55, 'nbt') } slab(m, 0, L, CT - 1.3, CT, 0, 0.62, 'n')
}
/** Low wing along the yard with its own ribs, stair head and water tank on the main roof. */
export function wing(m: Mesher) {
  const A: P = [-850.1, 316.4], B: P = [-854.6, 271.9], r: P[] = [[-854.6, 316.9], A, B, [-858.6, 271.8]]; look(m, WHITE).wall(r, 12.5, 19.6, true); parapet(m, r, 19, 19.6, 0.2, WHITE, 0xaeaba3, RIB)
  on(m, A, B, L => { const n = 10, w = L / n; for (let i = 0; i < n; i++) { const c = (i + 0.5) * w; look(m, i % 2 ? RED : OCHRE, 17); if (i % 2) q(m, c - w * 0.4, c + w * 0.4, 14.6, 15.6, 0.04); else q(m, c - w * 0.4, c + w * 0.4, 17.8, 18.7, 0.04); win(m, c, 15.8, 1.6, 1.7, 0.05, 4, { ac: i % 3 === 0 }) } look(m, RIB, 17); for (let i = 0; i <= n; i++) { const x = Math.min(L - 0.3, Math.max(0.3, i * w)); slab(m, x - 0.3, x + 0.3, 12.5, 19.2, 0, 0.4, 'nbt') } })
  look(m, WHITE).box(-865, CT - 0.9, 256.5, 6.5, 4.4, 6, 'b'); look(m, GREY, 20).box(-865, CT + 3.5, 256.5, 7.3, 0.25, 6.8, ''); if (!fine()) return; m.look({ col: 0x2f3436 }).box(-861.7, CT - 0.8, 256.5, 0.1, 2.1, 1); m.look({ col: 0x1d2023, rough: 0.5 }).lathe(-866, CT + 3.75, 255, [[0.65, 0], [0.65, 1.2], [0.3, 1.5], [0, 1.5]], 10)
  look(m, RIB, 17); for (let i = 1; i < 10; i++) for (const o of [0.2, 0.2]) { const p = along(CON[5], CON[0], i * 6.4, -o); m.box(p[0], CT, p[1], 0.35, 0.5, 0.35) }
}
/** Hall of the 220 kV switchgear: white ribs, blue shutter to the yard road, stair tower with the name. */
export function hall(m: Mesher) {
  look(m, WHITE).wall(GIS, 15.5, GT, true); parapet(m, GIS, GT - 0.7, GT, 0.25, WHITE, 0xb4b1a8, RIB)
  for (const i of [0, 2]) wallAt(m, GIS, i, L => { const n = 8, w = L / n; for (let k = 0; k < n; k++) { look(m, GREY, 17); q(m, k * w + 0.45, (k + 1) * w - 0.45, 17, GT - 1.6, 0.03); win(m, (k + 0.5) * w, GT - 3, w * 0.55, 0.9, 0.04, 4, { lit: 0.1 }); if (i === 0 && k % 2) win(m, (k + 0.5) * w, 21, 1.4, 1.6, 0.04, 2, { lit: 0.1 }) } look(m, RIB, 17); for (let k = 0; k <= n; k++) { const x = Math.min(L - 0.4, Math.max(0.4, k * w)); slab(m, x - 0.4, x + 0.4, 15.5, GT - 0.7, 0, 0.6, 'nbt') } slab(m, 0, L, GT - 1.3, GT, 0, 0.66, 'n') })
  wallAt(m, GIS, 1, L => { look(m, GREY, 17); q(m, 0.7, 7.2, 25.6, GT - 1.6, 0.04); q(m, 8.2, L - 0.6, 19.5, GT - 1.6, 0.04); look(m, RIB, 17); for (const x of [0.35, 7.7, L - 0.35]) slab(m, x - 0.35, x + 0.35, 17.5, GT - 0.7, 0, 0.6, 'nbt'); slab(m, 0, L, GT - 1.3, GT, 0, 0.66, 'n'); slab(m, 1, 7, 25.1, 25.4, 0, 1.2, 'n'); m.look({ tex: 26, col: 0x2f6f9e, rough: 0.55, age: 0.4 }); q(m, 1.5, 6.4, 19.35, 24.9, 0.08); if (!fine()) return; m.look({ col: 0xc4c6c4, rough: 0.6 }); slab(m, 9.6, 12.2, 20.1, 22.4, 0, 0.12, 'nb'); m.look({ col: 0x7c2f2a }); slab(m, 13, 13.7, 20.7, 21.6, 0, 0.3, 'n') })
  wallAt(m, GIS, 3, L => { look(m, GREY, 17); q(m, 0.8, L - 0.8, 17, GT - 1.6, 0.04); look(m, RIB, 17); slab(m, 0, L, GT - 1.3, GT, 0, 0.6, 'n') })
  const t: P[] = [[-764.3, 276.4], [-758.7, 275.6], [-759.5, 270.2], [-765.1, 271]]; look(m, WHITE).wall(t, 18.5, 34.4, true); parapet(m, t, 33.8, 34.4, 0.2, WHITE, 0xb4b1a8, RIB); on(m, t[1], t[2], L => { look(m, 0xbcbdbb, 17); q(m, 0.5, L - 0.5, 20.4, 33.2, 0.04); m.look({ col: 0x7a2a22, rough: 0.6 }); letters(m, '220 KV GIS', L / 2, 28.6, 0.05, 0.5, 0.05, 0.18, 0.42) }); if (fine()) on(m, t[2], t[3], L => { for (const y of [22, 26, 30]) win(m, L / 2, y, 1.2, 1.4, 0.03, 2) })
}
/** Pump house with a porch, brown band and its name. */
export function pump(m: Mesher) {
  look(m, WHITE).wall(PUMP, 16.5, PT, true); parapet(m, PUMP, PT - 0.6, PT, 0.25, WHITE, 0xb4b1a8, RIB); wallAt(m, PUMP, 1, L => { m.look({ col: 0x6d5138, rough: 0.7 }); q(m, 0, L, PT - 1.75, PT - 1.45, 0.05); look(m, RIB, 17); for (const x of [0.3, 7.4, 14.8, L - 0.3]) slab(m, x - 0.3, x + 0.3, 18, PT - 0.6, 0, 0.45, 'nbt'); for (const x of [4, 9.6, 12.6]) win(m, x, 20.8, 1.9, 1.2, 0.04, 4); m.look({ col: 0x3b4246 }); q(m, 16.4, 19.2, 19.4, 22, 0.05); look(m, GREY, 20); slab(m, 15.6, 20, 22.3, 22.5, 0, 2, 'n'); m.look({ col: 0x7a2a22, rough: 0.6 }); letters(m, 'PUMP HOUSE', 11, PT - 1.25, 0.05, 0.5, 0.05, 0.18, 0.42) })
  wallAt(m, PUMP, 0, L => { for (const t of [0.25, 0.7]) win(m, L * t, 20.4, 2, 1.2, 0.04, 4) }); wallAt(m, PUMP, 2, L => { m.look({ col: 0x6d5138, rough: 0.7 }); q(m, 0, L, PT - 1.75, PT - 1.45, 0.05); for (const t of [0.3, 0.7]) win(m, L * t, 21, 2, 1.2, 0.04, 4) }); look(m, WHITE).box(-804, PT - 0.6, 251.5, 4.6, 3.2, 5.4, 'b'); m.look({ tex: 25, col: 0x8fb6c8, rough: 0.5 }).box(-804, PT + 2.6, 251.5, 5, 0.12, 5.8, '')
}
/** Grey block of four floors with dark brown ribs behind the lane wall: the label "Storable" stands beside it on the map (see the dossier). Five bays long. */
export function block(m: Mesher) {
  const P0 = 0xa9a39c, BR = 0x4d3c34, y0 = 17.6, h = 4.2; look(m, P0).wall(STO, 15.8, ST, true); parapet(m, STO, ST - 0.8, ST, 0.25, BR, 0xb0ada5, BR)
  for (const i of [1, 3]) wallAt(m, STO, i, L => { const n = 5, w = L / n; for (let k = 0; k < n; k++) for (let f = 0; f < 4; f++) { const c = (k + 0.5) * w, y = y0 + f * h; look(m, 0xd8d5ce, 17); q(m, k * w + 0.35, (k + 1) * w - 0.35, y + 3.5, y + 4.05, 0.05); win(m, c, y + 1.35, 1.9, 1.45, 0.03, 3, { hood: true, ac: rnd(k * 5 + f * 3 + i) > 0.62, seed: i * 9 }) } m.look({ col: BR, rough: 0.7, age: 0.4 }); for (let k = 0; k <= n; k++) { const x = Math.min(L - 0.35, Math.max(0.35, k * w)); slab(m, x - 0.35, x + 0.35, 15.8, ST - 0.8, 0, 0.45, 'nbt') } slab(m, 0, L, ST - 1, ST, 0, 0.5, 'n') })
  for (const i of [0, 2]) wallAt(m, STO, i, L => { look(m, 0xbfb3a8, 17); q(m, 0, L, 16, ST - 1, 0.03); for (let f = 0; f < 4; f++) for (const t of [0.22, 0.42, 0.66, 0.84]) win(m, L * t, y0 + f * h + 1.3, t > 0.6 ? 0.8 : 1.5, t > 0.6 ? 0.8 : 1.5, 0.04, 2, { seed: i * 3 }); m.look({ col: BR, rough: 0.7 }); slab(m, 0, L, ST - 1, ST, 0, 0.5, 'n'); if (fine()) { m.look({ col: 0x6b6763 }); for (const t of [0.55, 0.75, 0.93]) m.bar([L * t, 16, 0.12], [L * t, ST - 1, 0.12], 0.06, 0.06, 5) } })
  m.look({ col: 0x9a9089, rough: 0.8, age: 0.5 }).box(-734.5, ST - 0.8, 311, 6.4, 4, 6, 'b'); m.look({ tex: 25, col: 0x3f86b4, rough: 0.5, age: 0.4 }).box(-729.5, ST + 1.9, 324, 10.5, 0.15, 11, ''); if (!fine()) return; m.look({ col: 0x7d8588, rough: 0.6 }); for (const x of [-734, -725]) for (const z of [319, 324, 329]) m.bar([x, ST - 0.8, z], [x, ST + 1.9, z], 0.06, 0.06, 5); m.look({ col: 0x1d2023, rough: 0.5 }); for (const z of [309.5, 312]) m.lathe(-736, ST + 3.2, z, [[0.6, 0], [0.6, 1.1], [0.3, 1.4], [0, 1.4]], 10)
}
/** Prefabricated offices of two floors before its south half, with an outside stair, and the glazed stair tower at its north end. */
export function annex(m: Mesher) {
  const r: P[] = [[-720.9, 332], [-712, 330.7], [-713.7, 318.9], [-722.6, 320.2]]; look(m, 0xc9ccca, 25).wall(r, 16.2, 24.1, true); m.look({ col: 0x9fa5a6, rough: 0.6 }).cap(r, 24.1); on(m, r[1], r[2], L => { for (const y of [18.5, 21.8]) for (const x of [2, 5, 10.4]) win(m, x, y, 1.6, 1.1, 0.03, 2); m.look({ col: 0x2d6ea5, rough: 0.5 }); q(m, 7, 8.1, 17.5, 19.6, 0.05); q(m, 7, 8.1, 20.9, 23, 0.05); m.look({ col: 0x7b8386, rough: 0.6, metal: 0.4 }); slab(m, 0.6, 9.2, 20.7, 20.8, 0, 1.1, 'n'); if (fine()) for (let i = 0; i < 12; i++) slab(m, 9.2 + i * 0.22, 9.44 + i * 0.22, 20.45 - i * 0.26, 20.5 - i * 0.26, 0.05, 1.05, ''); void L })
  const t: P[] = [[-731.5, 305.4], [-727.3, 304.8], [-727.9, 300.9], [-732.1, 301.5]]; m.glass(0x5d7f8a, 0.55, 0.5, 4, { spandrel: 0.2, joints: 2, rooms: ROOMS.empty }).wall(t, 18, ST - 0.6, true, 0.7, 0.25); m.look({ col: 0x6f7679, rough: 0.6 }).cap(t, ST - 0.6)
}
/** The board on the roof, red letters on a white frame, towards the main road and towards the yard. */
export function boards(m: Mesher) {
  for (const [A, B, x, z] of [[CON[5], CON[0], 24, -2], [CON[1], CON[2], 28, -2]] as const) on(m, A, B, () => { m.look({ col: 0xb3211e, rough: 0.5, glow: 0.8 }); letters(m, 'TG TRANSCO', x, CT + 1.15, z, 1.7, 0.12, 0.2, 0.42); m.look({ col: 0xd9dcdc, rough: 0.6 }); for (const y of [CT + 0.95, CT + 3]) slab(m, x - 8, x + 8, y, y + 0.07, z - 0.15, z - 0.08, ''); for (let i = 0; i <= 6; i++) slab(m, x - 8 + i * 2.66, x - 7.93 + i * 2.66, CT - 0.7, CT + 3, z - 0.15, z - 0.08, 'b') })
}
/**
 * far() only: the halls as plain blocks with their coloured bays, and the machines of the yard as low grey blocks where the height raster saw them (transformers, pipe racks, cable ends; heights a little under the raster's).
 * They also let the plain houses that the raster made of those machines go (ids.ts).
 */
const MACHINES: readonly (readonly [x0: number, x1: number, z0: number, z1: number, y: number])[] = [[-846, -831.5, 250, 326, 18.2], [-836, -820, 312, 355, 21.7], [-820, -804.5, 326, 356, 19.6], [-832, -812, 277, 300, 19.3], [-795, -778, 315, 346, 20.3], [-868, -847, 330, 362, 17.9]]
export function masses(m: Mesher) {
  for (const [r, y0, y1, col] of [[CON, 11.5, CT, WHITE], [GIS, 15.5, GT, WHITE], [PUMP, 16.5, PT, WHITE], [STO, 15.8, ST, 0x8f8780]] as const) { look(m, col).wall(r, y0, y1, true); m.look({ tex: 20, col: 0xb2afa7, rough: 0.9, age: 0.7 }).cap(r, y1) }
  look(m, RED, 17); for (const [i, x0, n] of [[1, 0, 5], [5, 11.8, 4]] as const) wallAt(m, CON, i, L => { const w = (L - x0) / n; for (let k = 0; k < n; k++) q(m, x0 + (k + 0.55) * w, x0 + (k + 0.95) * w, 19.6, CT - 1.4, 0.05) })
  /* 3 m wider than the house, to where the raster has it */ look(m, 0xd6d5cd, 17).box(-844.2, 16.4, 253.2, 8.6, 7.6, 6.4, 'b'); look(m, 0x8b9290, 20); for (const [x0, x1, z0, z1, y] of MACHINES) m.box((x0 + x1) / 2, 12.5, (z0 + z1) / 2, x1 - x0, y - 12.5, z1 - z0, 'b')
}
