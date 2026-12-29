import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { words } from '../../build/letters'
import type { Ctx } from '../../core/types'
import { fine, ground, inset, on, orient, type P, parapet, q, rnd, slab } from './frame'
import { cooler, room } from './kit'
/**
 * The three black towers of Phoenix Avance. Plans, roof height (y 123.8 +-1.5 m) and deck height (y 50) from the owner's pictures 42, 43 and 44: cameras solved on the mapped corners of H02, H04, Quest and Tech Mahindra;
 * their outlines are in no open map. Storeys: 20 of 3.7 m (counted 19 to 21).
 */
export const TOP = 123.8, DECK = 50, FH = 3.69
interface Face { /** white ledges from..to, share of the wall */ ledge?: P; /** light strip */ strip?: P; /** scattered lighter panes */ some?: P; /** thin light line: share of the wall, share of the height */ line?: readonly P[] }
export interface Tower { ring: readonly P[]; seed: number; y0: number; faces: readonly Face[] }
// Faces in the order of the ring: south, east, north, west. What the pictures do not show (north sides) is a guess.
const curve = (x: number, x1: number, y1: number): P[] => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [x + (x1 - x) * t * t, 1 - (1 - y1) * Math.sin(t * Math.PI / 2)] as P })
export const SOUTH: Tower = { ring: orient([[-1115.5, -859.9], [-1050.2, -827.4], [-1028.7, -873.3], [-1095.5, -906.3]]), seed: 31, y0: DECK, faces: [{ some: [0.22, 0.62], ledge: [0.9, 1] }, { ledge: [0, 0.3], strip: [0.45, 0.62] }, { some: [0.3, 0.7] }, { ledge: [0.52, 1], strip: [0.34, 0.47] }] }
export const EAST: Tower = { ring: orient([[-1087.6, -913.8], [-1010.8, -883], [-986.7, -937.3], [-1066, -966.6]]), seed: 47, y0: DECK, faces: [{ ledge: [0.84, 1], line: curve(0.78, 0.62, 0.35) }, { ledge: [0, 0.32], line: curve(0.5, 0.72, 0.12) }, { some: [0.3, 0.6] }, { ledge: [0.35, 0.9], line: curve(0.16, 0.3, 0.04) }] }
export const WEST: Tower = { ring: orient([[-1139.4, -963.9], [-1091, -944.5], [-1078.6, -970.6], [-1129, -990]]), seed: 61, y0: 46.2, faces: [{ ledge: [0.4, 0.75], line: curve(0.06, 0.34, 0.05) }, { ledge: [0, 0.45] }, { some: [0.35, 0.65] }, { line: curve(0.52, 0.62, 0.02) }] }
const WHITE = 0xe2e3e1
export function shaft(m: Mesher, t: Tower, i: number) {
  on(m, t.ring[i], t.ring[(i + 1) % 4], L => {
    const f = t.faces[i], bays = Math.round(L / 1.5), n = Math.round((TOP - t.y0) / FH), h = (TOP - 1 - t.y0) / n, w = L / bays, Y = (k: number) => t.y0 + k * h
    m.glass(...PANE.nearBlack, 0.42, t.seed + i, { spandrel: 0.24, joints: 1 }); q(m, 0, L, Y(1), Y(n), 0, 0, 1, bays, n)
    // ground storey behind the line of the wall, lobby glass between dark stone piers
    m.glass(0x20292d, 0.4, 0.85, t.seed + i, { spandrel: 0, rooms: ROOMS.lobby, joints: 2 }); q(m, 0, L, t.y0, Y(1), -0.6, 0, 0, Math.round(L / 2.4), 1); m.look({ tex: 22, col: 0x3b3d3f, rough: 0.3, age: 0.4 }); m.quad([0, Y(1), -0.6], [L, Y(1), -0.6], [L, Y(1), 0], [0, Y(1), 0])
    const c = Math.round(L / (fine() ? 9 : 30)); for (let k = 0; k <= c; k++) { const x = Math.min(L - 0.5, Math.max(0.5, L * k / c)); slab(m, x - 0.5, x + 0.5, t.y0 - 0.4, Y(1), -0.6, 0.06, 'nbt') }
    // white band at the top, the parapet
    m.look({ tex: 23, col: WHITE, rough: 0.5, age: 0.5 }); slab(m, 0, L, TOP - 1, TOP, 0, 0.12, 'n')
    if (f.strip) { m.glass(0x59646a, 0.42, 0.45, t.seed + 9, { spandrel: 0.3, joints: 1 }); q(m, L * f.strip[0], L * f.strip[1], Y(1), Y(n) - 0.05, 0.05, 0, 1, Math.round(L * (f.strip[1] - f.strip[0]) / 1.5), n) }
    if (f.some) for (let k = 2; k < n - 1; k += fine() ? 1 : 4) for (let b = Math.round(bays * f.some[0]); b < bays * f.some[1]; b += 2) { if (rnd(k * 31 + b * 7 + t.seed) < 0.42) continue; m.glass(0x7c888d, 0.4, 0.5, t.seed + b % 5, { spandrel: 0.1, joints: 0 }); q(m, b * w + 0.12, (b + 1) * w - 0.12, Y(k) + 0.95, Y(k + (fine() ? 1 : 4)) - 0.15, 0.05, b + 0.1, k + 0.2, b + 0.9, k + 0.95) }
    if (f.ledge) for (const s of [0.13, 0.31, 0.49, 0.67, 0.85]) { const k = Math.round(n * s), a = L * f.ledge[0], b = L * f.ledge[1], z = 1.5, end = f.ledge[1] === 1, beg = f.ledge[0] === 0; m.look({ tex: 23, col: WHITE, rough: 0.5, age: 0.45 }); slab(m, a - (beg ? z : 0), b + (end ? z : 0), Y(k) - 0.25, Y(k) + 0.3, 0, z, 'n')
      if (fine()) { m.look({ col: 0x5d6365, rough: 0.4, metal: 0.4 }); for (const y of [0.75, 1.3]) m.bar([a, Y(k) + y, z - 0.1], [b, Y(k) + y, z - 0.1], 0.025, 0.025, 4); m.look({ col: 0x0f1315, rough: 0.4 }); q(m, a, b, Y(k) + 0.3, Y(k + 1) - 0.3, 0.03) } }
    if (f.line) { m.look({ col: 0xc9ced0, rough: 0.35, metal: 0.3, glow: 0.35 }); const p = f.line, H = Y(n) - t.y0, lo = (Y(1) - t.y0) / H, cut = (a: P, b: P): P => a[1] >= lo ? a : [a[0] + (b[0] - a[0]) * (lo - a[1]) / (b[1] - a[1]), lo] /* ends where the glass front ends: the ground storey lies further back, before it the line hung in the air */; for (let k = 0; k + 1 < p.length; k++) { if (Math.max(p[k][1], p[k + 1][1]) <= lo) continue; const a = cut(p[k], p[k + 1]), b = cut(p[k + 1], p[k]); m.bar([a[0] * L, t.y0 + a[1] * H, 0.06], [b[0] * L, t.y0 + b[1] * H, 0.06], 0.12, 0.12, 4) } }
    if (!fine()) return
    // slim caps on the grid: every second bay upright, every floor level
    m.look({ col: 0x23282b, rough: 0.35, metal: 0.5 }); for (let b = 0; b <= bays; b += 2) slab(m, b * w - 0.035, b * w + 0.035, Y(1), Y(n), 0, 0.13, 'nbt'); for (let k = 1; k < n; k++) slab(m, 0, L, Y(k) - 0.04, Y(k) + 0.04, 0, 0.09, 'new')
  })
}
export function crown(m: Mesher, t: Tower) {
  parapet(m, t.ring, TOP - 1.2, TOP, 0.4, WHITE, 0xcfcfca, 0xeceded); const y = TOP - 1.2, [A, B] = t.ring, L = Math.hypot(B[0] - A[0], B[1] - A[1]), D = Math.hypot(t.ring[2][0] - B[0], t.ring[2][1] - B[1])
  on(m, A, B, () => { m.push().move(0, y, 0)
    // lift rooms on a raised slab, stairs, rows of cooling units (places read off picture 44, sizes +-2 m)
    for (const [x, z, w, h, d] of [[0.3, 0.36, 0.24, 3.4, 0.3], [0.62, 0.42, 0.2, 4.2, 0.26], [0.42, 0.75, 0.3, 2.4, 0.16], [0.84, 0.24, 0.1, 2.8, 0.14]]) room(m, L * x, 0, -D * z, L * w, h, D * d, 0xdcdcd8)
    m.look({ tex: 20, col: 0xc9c8c3, rough: 0.85, age: 0.5 }).box(L * 0.5, 0, -D * 0.55, L * 0.7, 0.35, 1.2, 'b').box(L * 0.55, 0, -D * 0.5, 1.2, 0.35, D * 0.7, 'b')
    if (fine()) for (let k = 0; k < 6; k++) { m.push().move(L * (0.14 + k * 0.045), 0, -D * 0.86); cooler(m, 2.6, 2, 2, 1, 0xd5d8d5); m.pop() }
    m.pop() })
}
/** Plain raised letters on the band at the top of the south tower (picture 43 shows the name there; size and exact place are a guess). */
export function sign(m: Mesher) { if (fine()) on(m, SOUTH.ring[0], SOUTH.ring[1], () => { m.look({ col: 0xe9ebea, rough: 0.4, glow: 0.8 }); words(m, 'PHOENIX', 5, TOP - 4.6, 0.18, 2.4) }) }
/** Car park under the south and east towers: four open decks of raw concrete along the cleared plot, shallow at the road. */
export const POD: readonly P[] = orient([[-1139.8, -851.8], [-1009.4, -792], [-985, -800], [-955, -896], [-966, -925], [-982, -940], [-1068, -971], [-1093, -911], [-1118, -905]])
const LV = [39.5, 43, 46.5, DECK], RAW = 0x9d978d
export function podium(m: Mesher, ctx: Ctx, from = 0, to = POD.length) {
  for (let i = from; i < Math.min(to, POD.length); i++) { const A = POD[i], B = POD[(i + 1) % POD.length], g = Math.min(ground(ctx, A), ground(ctx, B)); on(m, A, B, L => {
    const lo = Math.min(g, LV[0]) - 1.5, high = Math.min(ground(ctx, A), ground(ctx, B)) > 42.4, n = Math.max(1, Math.round(L / (fine() ? 8.2 : 16.4)))
    if (high) { m.look({ tex: 22, col: 0x6b6964, rough: 0.5, age: 0.6 }); q(m, 0, L, lo, DECK, 0); m.look({ tex: 18, col: 0xc9c6bd, rough: 0.85, age: 0.7 }); slab(m, 0, L, DECK, DECK + 1, -0.25, 0.1, 'b'); return }
    // back wall in the shade, decks, columns, parapets
    m.look({ tex: 20, col: 0x5b5751, rough: 0.95, age: 0.8 }); q(m, 0, L, lo, DECK - 0.3, -9)
    for (const y of LV) { m.look({ tex: 20, col: RAW, rough: 0.92, age: 0.9 }); slab(m, 0, L, y - 0.6, y + (y === DECK ? 1.05 : 0.95), -0.22, 0.05, fine() ? '' : 'nbew'); if (y !== DECK) { m.look({ tex: 20, col: 0x837d74, rough: 0.95, age: 0.8 }); m.quad([0, y, -0.2], [L, y, -0.2], [L, y, -9], [0, y, -9]) } m.look({ tex: 20, col: 0x77726a, rough: 0.95, age: 0.9 }); m.quad([0, y - 0.3, -9], [L, y - 0.3, -9], [L, y - 0.3, 0], [0, y - 0.3, 0]) }
    m.look({ tex: 20, col: 0xa8a297, rough: 0.92, age: 0.9 }); for (let k = 0; k <= n; k++) { const x = Math.min(L - 0.35, Math.max(0.35, L * k / n)); slab(m, x - 0.35, x + 0.35, lo, DECK - 0.3, -0.7, 0.22, 'bt'); if (fine()) slab(m, x - 0.3, x + 0.3, DECK, DECK + 1.5, -0.5, 0.1, 'b') }
  }) }
}
export function deck(m: Mesher) {
  m.look({ tex: 20, col: 0xa39c91, rough: 0.92, age: 0.9 }).cap(POD, DECK); if (!fine()) return
  // formwork tables, sheets and pallets on the unfinished part of the deck (guess: exact places)
  on(m, [-1139.8, -851.8], [-1009.4, -792], L => { for (let i = 0; i < 9; i++) { const x = L * 0.42 + i * 7.4, z = -4 - (i % 3) * 3.2; m.look(i % 3 === 1 ? { tex: 29, col: 0xd0b04c, rough: 0.8 } : { tex: 29, rough: 0.85, age: 0.8 }); m.box(x, DECK + 0.02, z, 5.2, 0.12 + (i % 2) * 0.5, 2.6, 'b') } m.look({ tex: 10, rough: 0.95 }); m.quad([4, DECK + 0.02, -3], [26, DECK + 0.02, -3], [24, DECK + 0.02, -15], [6, DECK + 0.02, -13]) })
  // paved court between the towers and the wavy house
  m.look({ tex: 22, col: 0x5d5a55, rough: 0.6, age: 0.5 }).cap([[-1024, -871], [-1004, -868], [-1001, -880], [-1010, -882]], DECK + 0.03); const [a] = inset(POD, 3); m.look({ tex: 18, col: 0xd9d7d0, rough: 0.85, age: 0.6 }).box(a[0] + 6, DECK, a[1] - 14, 7, 3, 6, 'b')
  m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.16, col: 0x4a4e50 }, BUCKET.CUT); on(m, [-985, -800], [-955, -896], L => q(m, 0, L, DECK + 1, DECK + 1.9, -0.1))
}
