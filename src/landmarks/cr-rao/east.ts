import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { along, dist, fine, ground, low, on, type P, pane, parapet, plot, q, slab, walls } from './frame'
import { blind, board, grille, panel, plaster, sheet, shops, tanks, trim, windows } from './shops'
/**
 * East side of the road: rows of narrow shop houses, 8 to 11 m deep. Their blind white backs towards the waste ground are what picture 23 shows (heights, slices, small windows, roof sheds).
 * guess: the fronts, which no picture shows but at a slant (KartaView 10828969/151): shop floor, name board, glass or panels above. Names: Chetak, OLA, Bajaj from OpenStreetMap; TVS, Husle Lifestyle, Vensai Global, The Helmet Zone from the labels of the picture; other boards stay empty.
 */
interface House { /** back wall, left end seen from the waste ground */ a: P; b: P; deep: number; top: number; back: number; front: number; kind: 0 | 1 | 2 | 3 | 4 | 5; name?: string; board?: number; brown?: boolean; sheet?: number; holes?: readonly number[]; low?: boolean; /** blue scaffold net before the front */ net?: boolean }
const R0: P = [-576, 1248.9], R1: P = [-643.6, 1192.1], s = (x: number): P => along(R0, R1, x), W = 0xe3e4e1
/** House from its front line, right end first (seen from the road), and its depth. */
const at = (f0: P, f1: P, deep: number) => ({ a: along(f0, f1, 0, deep), b: along(f0, f1, dist(f0, f1), deep), deep })
export const HOUSES: readonly House[] = [
  { a: [-560.6, 1261.9], b: R0, deep: 13.4, top: 23.2, back: 0xa79c90, front: 0xe2e2dd, kind: 1, brown: true, name: 'DTDC', board: 0x1f4f8f },
  { a: s(0), b: s(8.2), deep: 9.3, top: 24, back: W, front: 0xc4c2ba, kind: 1, net: true },
  { a: s(8.2), b: s(16.6), deep: 9.3, top: 24.2, back: W, front: 0xd9d9d3, kind: 0, name: 'THE HELMET ZONE', board: 0x20262b },
  { a: s(16.6), b: s(29.4), deep: 9.3, top: 24.4, back: W, front: 0xdedfda, kind: 1, name: 'VENSAI GLOBAL', board: 0x31546b, holes: [6] },
  { a: s(29.4), b: s(46.6), deep: 9.3, top: 24.6, back: W, front: 0xcfd0cb, kind: 2, sheet: 0xeceeec },
  { a: s(46.6), b: s(64.4), deep: 9.3, top: 24.3, back: W, front: 0xe3e2dc, kind: 0, name: 'HUSLE LIFESTYLE', board: 0x1b1d20, sheet: 0xeceeec },
  { a: s(64.4), b: R1, deep: 9.3, top: 23.6, back: W, front: 0xe6e5df, kind: 1, name: 'CHETAK', board: 0x24435c, holes: [4.6] },
  { a: [-655.1, 1183.6], b: [-671.6, 1168.8], deep: 11.4, top: 7.2, back: 0x5d8fbf, front: 0x3b3f43, kind: 3, name: 'OLA   BAJAJ', board: 0x1f2a33, low: true, sheet: 0x8fbce0 },
  { a: [-671.6, 1168.8], b: [-683.8, 1156], deep: 8.4, top: 15.4, back: 0x9b9b97, front: 0xc9c7c0, kind: 2, name: 'TVS', board: 0x1d3f7d, sheet: 0x3f86c4 },
  { a: [-683.8, 1156], b: [-694.6, 1144.7], deep: 8.5, top: 14.8, back: 0xb9b4ab, front: 0x60666a, kind: 0, sheet: 0x7fb4e4 },
  { a: [-694.6, 1144.7], b: [-704.8, 1135.6], deep: 8.5, top: 12.6, back: 0xc4bfb5, front: 0xd8d3c6, kind: 1 },
  { a: [-704.8, 1135.6], b: [-722, 1117.4], deep: 9, top: 16.4, back: 0xa8a59e, front: 0x4d5054, kind: 2, sheet: 0x7f807c, holes: [5, 10, 15, 20] },
  { a: [-722, 1117.4], b: [-730.6, 1108.3], deep: 10.4, top: 15.2, back: 0xbdb6a9, front: 0x6b4b3c, kind: 1, holes: [4, 8] },
  { a: [-730.6, 1108.3], b: [-737.6, 1101.2], deep: 10.6, top: 16.2, back: 0xcbbfb0, front: 0xd9b9a4, kind: 2 },
  // south of DTDC, places from OpenStreetMap (ways 356275351, 356275384, 764584002, 764584003) and Overture, looks and storeys from pictures 33 and 34. guess: the first shed, which closes the 20 m to DTDC, and all heights (+-1.5 m)
  { ...at([-554.7, 1286.9], [-568.6, 1272.9], 8), top: 6.6, back: 0xa9a89f, front: 0xd5d7d4, kind: 4, low: true, sheet: 0xd9dcda },
  { ...at([-533.8, 1302.3], [-554.2, 1287.3], 10.2), top: 6.4, back: 0xa9a89f, front: 0x8f9896, kind: 4, low: true, sheet: 0xa9b3b1 },
  { ...at([-524.8, 1308.9], [-532.4, 1302.5], 9.6), top: 5.8, back: 0xa9a89f, front: 0x7d8785, kind: 4, low: true, sheet: 0x94a3a5 },
  { ...at([-508.4, 1323.1], [-523.4, 1310.5], 6.9), top: 13.8, back: 0xd6d6d1, front: 0x2f3236, kind: 2, name: 'SPEXEE OPTICALS', board: 0x14181c, holes: [4, 9, 14] },
  { ...at([-503.2, 1327.5], [-508.4, 1323.1], 6.9), top: 17, back: 0xdcdcd7, front: 0x3a3d41, kind: 0, name: 'ISPEXEE', board: 0x20262b, holes: [2, 4.8] },
  { ...at([-491, 1339.6], [-497.7, 1333.9], 5.9), top: 6.6, back: 0xb5b2a8, front: 0xc7c3b8, kind: 5, low: true, sheet: 0x3f86c4 },
  { ...at([-484.3, 1345.2], [-490.7, 1339.8], 5.9), top: 5.4, back: 0xb5b2a8, front: 0xb9b4a6, kind: 5, low: true, sheet: 0x4a90cf },
  { ...at([-470.4, 1356.4], [-479.7, 1348], 3.1), top: 4.2, back: 0x9fb4c4, front: 0x3f7fb0, kind: 5, low: true, name: 'CHOUDHURY PAN SHOP & COOL DRINKS', board: 0x9c1f24, sheet: 0x5b9bd3 },
]
export const ringOf = (h: House) => plot(h.a, h.b, h.deep)
function house(m: Mesher, ctx: Ctx, h: House, n: number) {
  const r = ringOf(h), lo = low(ctx, r); walls(m, r, (i, L) => {
    if (i === 0) {
      if (h.brown) { m.look({ tex: TEX.concrete, col: h.back, rough: 0.95, age: 0.8 }); q(m, 0, L, lo, h.top, 0); if (fine()) { m.look({ tex: TEX.concrete, col: 0xc2b9aa, rough: 0.9, age: 0.7 }); for (let k = 0; k <= 3; k++) slab(m, k * (L - 0.45) / 3, k * (L - 0.45) / 3 + 0.45, lo, h.top, 0, 0.12, 'nbt'); for (let y = 5; y < h.top; y += 3.6) slab(m, 0, L, y, y + 0.4, 0, 0.1) } return }
      blind(m, L, lo, h.top, h.back, n * 7); if (h.holes) windows(m, h.holes, h.top > 20 ? [6.3, 9.8, 13.4, 16.9, 20.3] : [6.8, 10.2, 13.2].filter(y => y < h.top - 1.8), 0.8, 1, n, 0xb9bab6)
    } else if (i === 2) road(m, ctx, h, L, lo, n, r); else if (h.kind >= 4) { m.look({ tex: TEX.corrugated, col: h.back, rough: 0.7, age: 0.8 }); q(m, 0, L, lo, h.top - (h.sheet ? 0.7 : 0), 0); m.quad([i === 1 ? 0 : 0, h.top - 0.7, 0], [L, h.top - 0.7, 0], [i === 1 ? L : 0, h.top, 0], [i === 1 ? L : 0, h.top, 0]) } else { plaster(m, i === 1 ? h.back : 0xd2d0c8, 0.85); q(m, 0, L, lo, h.top, 0); if (i === 3 && L > 6.5 && h.top > 16) windows(m, [L * 0.55], [h.top - 3.2, h.top - 6.6], 0.8, 1, n, 0xb9bab6) }
  })
  if (h.kind < 4) parapet(m, r, h.top - 0.9, h.top, 0.2, 0xc4c1b8, h.brown ? 0xb99a80 : 0xbcb8ae); on(m, h.a, h.b, L => { if (h.sheet) { if (h.low) sheet(m, 0.2, L - 0.2, -0.3, -h.deep + 0.3, h.top - 0.7, h.top + 0.15, h.sheet); else sheet(m, 0.3, L - 0.3, -0.4, -h.deep + 0.5, h.top + 0.7, h.top + 1.5, h.sheet, 0x8b8c88) } else if (fine()) { plaster(m, h.back); m.box(L - 2.6, h.top - 0.9, -h.deep / 2, 3, 3.1, 3.6); tanks(m, [[2.4, -3], [4.3, -3]], h.top - 0.9) } })
}
/** Front on the road; x runs from the north end. */
/** Shop floors of the houses as `shops` draws them: front line, bays, height of the ground and of the ceiling; for close-up pieces. */
export const floorOf = (ctx: Ctx, h: House, n: number) => { const r = ringOf(h), L = dist(r[2], r[3]), g = ground(ctx, along(r[2], r[3], L / 2, 0.6)); return { A: r[2], B: r[3], L, g, top: Math.min(g + 3.9, h.top - 1.6), x0: 0.35, x1: L - 0.35, bay: h.net ? 4.2 : 4.6, seed: n * 5 + 3, d: 1.5 } }
function road(m: Mesher, ctx: Ctx, h: House, L: number, lo: number, n: number, r: readonly P[]) {
  const g = ground(ctx, along(r[2], r[3], L / 2, 0.6)), y = Math.min(g + 3.9, h.top - 1.6), top = h.top; if (h.kind < 4) { plaster(m, h.front, 0.5); q(m, 0, L, y, top, 0) }
  if (h.kind === 4) { // long shed: front of ribbed sheet between posts, one bay open with goods, the others shut
    m.look({ tex: TEX.corrugated, col: h.front, rough: 0.6, metal: 0.2, age: 0.7 }); q(m, 0, L, lo, top, 0); const c = L * 0.62; m.look({ col: 0x1f2224, rough: 0.9, glow: 0.1 }); q(m, c - 2, c + 2, g + 0.1, g + 3.6, 0.02); if (!fine()) return; m.look({ tex: TEX.galvanised, col: 0x6d7375, rough: 0.6, metal: 0.4, age: 0.6 }); for (let k = 0; k <= Math.round(L / 4.4); k++) { const x = Math.min(L - 0.16, k * L / Math.round(L / 4.4)); slab(m, x, x + 0.16, lo, top, 0, 0.1, 'nb') }
    slab(m, c - 2.2, c - 2, g, g + 3.75, 0, 0.14, 'nb'); slab(m, c + 2, c + 2.2, g, g + 3.75, 0, 0.14, 'nb'); slab(m, c - 2.2, c + 2.2, g + 3.6, g + 4, 0, 0.35, 'n'); m.look({ tex: TEX.concrete, col: 0xa39f96, rough: 0.9, age: 0.8 }); slab(m, 0, L, lo, g + 0.45, 0, 0.06, 'nb'); return
  }
  if (h.kind === 5) { // stalls under blue sheet: open counter, sheet roof drawn far out
    const n = Math.max(1, Math.round(L / 3.1)), w = L / n, o = Math.min(g + 2.6, top - 1.1); m.look({ col: 0x26241f, rough: 0.9, glow: 0.25 }); q(m, 0.1, L - 0.1, g, o, 0.015); m.look({ tex: TEX.corrugated, col: h.front, rough: 0.6, metal: 0.2, age: 0.7 }); q(m, 0, L, o, top, 0); if (h.name) board(m, 0.2, L - 0.2, o, top - 0.15, h.name, h.board!, 0xfff2cf); if (!fine()) return
    if (top - o > 2) { windows(m, [L * 0.3, L * 0.7], [o + 0.8], 1.1, 0.9, n, 0x8d9ba3) }
    for (let i = 0; i < n; i++) { const a = i * w; m.look({ tex: TEX.ceramic_tile, col: [0xb7c4c9, 0xc9b28a, 0xa9b8a0][(i + n) % 3], rough: 0.4, age: 0.5 }); slab(m, a + 0.15, a + w * 0.72, g - 0.1, g + 0.95, 0.02, 0.6, 'nb'); m.look({ tex: TEX.granite_clad, col: 0x55585a, rough: 0.4 }); slab(m, a + 0.1, a + w * 0.72 + 0.05, g + 0.95, g + 1, 0.02, 0.68); m.look({ tex: TEX.galvanised, col: 0x6a7073, rough: 0.5, metal: 0.4 }); m.bar([a + 0.12, g - 0.1, 1.55], [a + 0.12, o - 0.1, 1.55], 0.04, 0.04, 5) }
    m.look({ tex: TEX.corrugated, col: h.sheet!, rough: 0.5, metal: 0.2, age: 0.6 }); m.quad([-0.1, o - 0.18, 1.8], [L + 0.1, o - 0.18, 1.8], [L + 0.1, o + 0.02, 0.22], [-0.1, o + 0.02, 0.22]).quad([-0.1, o, 0.22], [L + 0.1, o, 0.22], [L + 0.1, o - 0.2, 1.8], [-0.1, o - 0.2, 1.8]); return
  }
  if (h.net) { shops(m, 0.35, L - 0.35, lo, g, y, 4.2, n * 5 + 3, h.front, 1.5); m.look({ col: 0x2c2d2c, rough: 0.9 }); if (fine()) for (let f = 0; f < 5; f++) for (let k = 0; k < 2; k++) q(m, 0.7 + k * L / 2, k * L / 2 + L / 2 - 0.5, y + 0.8 + f * 3.6, y + 3 + f * 3.6, 0.03); if (!fine()) return; m.look({ tex: PATTERN.net, pitch: 0.12, fill: 0.62, col: 0x2f6fae, rough: 0.9 }, BUCKET.CUT); q(m, 0.1, L - 0.1, y + 0.2, top + 0.6, 0.95); m.look({ tex: TEX.galvanised, col: 0x7c8285, rough: 0.5, metal: 0.5 }); for (let k = 0; k < 4; k++) m.bar([0.3 + k * (L - 0.6) / 3, y - 3.9, 0.9], [0.3 + k * (L - 0.6) / 3, top + 1, 0.9], 0.03, 0.03, 4); for (let f = 0; f < 7; f++) slab(m, 0.1, L - 0.1, y + f * 3, y + f * 3 + 0.05, 0.86, 0.91); return }
  if (h.brown && h.kind === 3) { m.look({ col: 0x2a2826, rough: 0.95 }); if (fine()) { for (let f = 0; f < 5; f++) for (let k = 0; k < 4; k++) q(m, 0.6 + k * (L - 0.6) / 4, k * (L - 0.6) / 4 + (L - 0.6) / 4, y + 0.3 + f * 3.55, y + 2.9 + f * 3.55, 0.03) } q(m, 0, L, lo, y, 0); trim(m, 0xb1a899); if (fine()) for (let f = 0; f < 6; f++) slab(m, 0, L, y + f * 3.55 - 0.35, y + f * 3.55, 0, 0.5); return }
  shops(m, 0.35, L - 0.35, lo, g, y, 4.6, n * 5 + 3, h.front, 1.5); plaster(m, h.front, 0.5); slab(m, 0, 0.35, lo, y, -0.1, 0.02, 'nbew'); slab(m, L - 0.35, L, lo, y, -0.1, 0.02, 'nbew'); if (h.name || !h.low) board(m, 0.5, L - 0.5, y - 0.05, y + 1.25, h.name ?? '', h.board ?? [0x37506a, 0x6b2f2a, 0x3d5a45][n % 3]); if (h.low) return
  const a = y + 1.7, b = top - 1.2, fl = Math.max(1, Math.round((b - a) / 3.5)), fh = (b - a) / fl
  if (h.kind === 0) { m.glass(...PANE.petrol, 0.5, n + 90, { spandrel: 0.22, joints: 1 }); pane(m, 1, L - 1, a, b, 0.05, 1.4, a, fh); panel(m, 0xcfd2d1); slab(m, 0.6, 1, a - 0.3, b + 0.4, 0, 0.4); slab(m, L - 1, L - 0.6, a - 0.3, b + 0.4, 0, 0.4); slab(m, 1, L - 1, b, b + 0.4, 0, 0.4); if (fine()) for (let k = 1; k < fl; k++) slab(m, 1, L - 1, a + k * fh - 0.1, a + k * fh + 0.1, 0, 0.16) }
  else if (h.kind === 1) { const c = Math.max(2, Math.round(L / 3.4)); windows(m, Array.from({ length: c }, (_, k) => L * (k + 0.5) / c), Array.from({ length: fl }, (_, k) => a + k * fh + 0.7), 1.9, 1.7, n + 95); if (fine()) { panel(m, 0x8f9396); for (let k = 0; k < fl; k++) slab(m, 0.2, L - 0.2, a + k * fh - 0.15, a + k * fh + 0.2, 0, 0.35) } }
  else { m.glass(0x26343a, 0.42, 0.5, n + 99, { spandrel: 0, rooms: ROOMS.office, joints: 1 }); for (let k = 0; k < fl; k++) pane(m, 0.5, L * 0.72, a + k * fh + 0.5, a + k * fh + 2.5, 0.05, 1.3, a, fh); panel(m, 0xb8bcbb); slab(m, L * 0.76, L - 0.3, a - 0.2, top + 0.6, 0, 0.35); if (fine()) { trim(m); for (let k = 0; k < fl; k++) slab(m, 0.3, L * 0.76, a + k * fh + 2.5, a + k * fh + 2.75, 0, 0.6); for (let k = 0; k < fl; k++) grille(m, 0.5, L * 0.72, a + k * fh + 0.5, a + k * fh + 1.2, 0.3) } }
  if (fine()) { m.look({ col: 0xd9dbd8, rough: 0.6, age: 0.5 }); for (let k = 0; k < fl; k++) if ((k + n) % 2) { const x = L - 1.4 - (n % 2) * 0.5; slab(m, x - 0.45, x + 0.45, a + k * fh - 0.1 + 0.35, a + k * fh + 0.9, 0.36, 0.72, '') } }
}
export const houses = (from: number, to: number) => (m: Mesher, ctx: Ctx) => HOUSES.slice(from, to).forEach((h, i) => house(m, ctx, h, from + i + 1))
export const length = (h: House) => dist(h.a, h.b)
