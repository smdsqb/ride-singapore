import { BUCKET, type Mesher, PATTERN, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { type P, along, dist, fine, ground, on, rnd, slab } from '../kc-around/frame'
import { type Face, FACES, FENCE, ROCK_BARE, ROCK_NET, dug, onPath, pathLength } from './levels'
const { sin, min, max, round, floor } = Math
/** Smooth noise, about -1..1. */
export const wob = (x: number, z: number) => sin(x * 0.31 + sin(z * 0.23) * 1.7) * 0.5 + sin(z * 0.43 - x * 0.17 + 2) * 0.3 + sin(x * 0.9 + z * 0.77) * 0.2
const shade = (c: number, d: number) => { const e = (s: number) => max(0, min(255, (c >> s & 255) + d | 0)); return e(16) << 16 | e(8) << 8 | e(0) }
/** Ribbed sheets on posts, a few newer or bent ones, over a rough concrete foot. Travel along FENCE has the site on its right. */
export function fence(m: Mesher, ctx: Ctx, r: number, from = 0, to = 99) {
  const { p, tall, out } = FENCE[r]; for (let i = from; i < min(to, p.length - 1); i++) { const a = p[i], b = p[i + 1], L = dist(a, b), n = max(1, round(L / (fine() ? 3.05 : 30))); on(m, a, b, () => { for (let k = 0; k < n; k++) {
    const x0 = L * k / n, x1 = L * (k + 1) / n, G = (x: number) => ground(ctx, along(a, b, x)), g = max(G(x0), G(x1)), lo = min(G(x0), G(x1)), v = rnd(i * 31 + k), t = g + tall + (fine() ? (v - 0.5) * 0.14 : 0), y = g + 0.35, d = v > 0.93 ? 22 : v < 0.08 ? -26 : (v - 0.5) * 12
    m.look({ tex: TEX.corrugated, col: shade(out, d), rough: 0.55, metal: 0.35, age: 0.75 }).quad([x1, y, -0.03], [x0, y, -0.03], [x0, t, -0.03], [x1, t, -0.03]); m.look({ tex: TEX.corrugated, col: shade(0x8f999e, d), rough: 0.55, metal: 0.45, age: 0.95 }).quad([x0, y, 0.03], [x1, y, 0.03], [x1, t, 0.03], [x0, t, 0.03])
    m.look({ tex: TEX.concrete, col: 0x9b968d, rough: 0.95, age: 1 }); slab(m, x0, x1, lo - 0.6, y + 0.02, -0.18, 0.18, 'bew'); if (!fine()) continue
    m.look({ col: 0x6b6a66, rough: 0.6, metal: 0.4, age: 0.9 }); slab(m, x0 - 0.05, x0 + 0.05, y, t + 0.12, -0.16, -0.04, 'sbt'); slab(m, x0 - 0.05, x0 + 0.05, y, t + 0.12, 0.04, 0.16, 'nbt')
  } }) }
}
const COL: Record<Face, number[]> = { hewn: [0xc3b79f, 0xb7ab93, 0xcfc4ae, 0xa99d88], rock: [0xd2c9b8, 0xc2b8a4, 0xb0a48f, 0xded7c9], earth: [0xa9835f, 0x9a7450, 0xb8946d, 0x8d7a66], cast: [0x97948c, 0x8d8a83, 0xa09d95, 0x86837c], plot: [0xa19e96, 0x9a978f, 0xa8a59d, 0x918e87] }
/** A sheer face from the edge down to the floor: hewn rock in rough facets, or cast concrete with rubble under it. Heights come from the ground on both sides; where there is no step nothing is drawn. `side` 1: the deep side is on the right of travel, -1: on the left. */
export function face(m: Mesher, ctx: Ctx, p: readonly P[], kind: Face, seed: number, side: 1 | -1, s0 = 0, s1 = 1e9) {
  const near = fine(), cast = kind === 'cast' || kind === 'plot', L = min(s1, pathLength(p)), step = near ? cast ? 6 : 4.2 : 18, n = max(1, round((L - s0) / step)), rows = near ? cast ? 3 : 5 : 2
  const g = (s: number, i: number) => ground(ctx, onPath(p, s, i * side)), top = (s: number) => max(g(s, -2), g(s, -4)) + 0.1, foot = (s: number) => min(g(s, 6), g(s, 9)) - 0.3, H = (s: number) => top(s) - foot(s)
  const pt = (s: number, k: number, o = 0): V3 => { const t = k / rows, y1 = top(s), y = y1 + (foot(s) - y1) * t, rough = cast ? 0 : near ? 0.9 * wob(s * 1.7 + seed * 9, y * 1.9) + 0.5 * (rnd(floor(s) * 7 + k * 3 + seed) - 0.5) : 0, bank = kind === 'plot' && t > 0.66 ? (t - 0.66) * 9 + wob(s, y) * 0.6 : 0, q = onPath(p, max(0, min(L, s)), side * (0.3 + t * (cast ? 0.4 : 2.6) + (k ? rough : 0) + bank + o)); return [q[0], y, q[1]] }
  const quad = (a: number, b: number, k: number, j: number, o = 0, a2 = a, b2 = b) => { const A = pt(a, k, o), B = pt(b, k, o), C = pt(b2, j, o), D = pt(a2, j, o); if (side > 0) m.quad(D, C, B, A, a, D[1], b, A[1]); else m.quad(C, D, A, B, a, D[1], b, A[1]) }
  for (let i = 0; i < n; i++) { const a = s0 + (L - s0) * i / n, b = s0 + (L - s0) * (i + 1) / n; if (H(a) < 2 && H(b) < 2) continue
    for (let k = 0; k < rows; k++) { const c = COL[kind][floor(rnd(i * 13 + k * 5 + seed) * 4)], low = kind === 'plot' && k === rows - 1
      if (cast && !low) m.look({ tex: TEX.concrete, col: COL[kind][(i + seed) % 4], rough: 0.92, age: 0.95 }); else m.look({ tex: kind === 'earth' ? TEX.dust_gravel : low ? TEX.stone_rubble : TEX.granite_rock, col: low ? 0xa3978a : c, rough: 0.95, tri: true, age: 0.6 }); quad(a, b, k, k + 1)
      // drill lines of the hewn face: rows of half holes, each on a part of the height only
      if (near && kind === 'hewn' && k < 4 && rnd(i * 5 + k * 11 + seed) < 0.62) { m.look({ tex: PATTERN.bars, col: 0x6f6452, pitch: 0.62, fill: 0.09, rough: 0.95 }, BUCKET.CUT); quad(a, b, k, k + 1, 0.07) } }
    if (near && cast) { m.look({ tex: TEX.concrete, col: 0x7f7c75, rough: 0.95, age: 1 }); quad(a, a + 0.35, 0, 2, 0.06) }
    // seepage: dark wet streaks from a joint down to the floor
    if (near && rnd(i * 3.3 + seed) < (cast ? 0.4 : 0.3)) { const w = 0.6 + rnd(i + seed) * 1.5, u = (q: number) => a + 1 + w * (0.3 + 0.7 * q / rows); m.look({ tex: TEX.plaster_old, col: cast ? 0x55524b : 0x5d5346, rough: 0.35, age: 0.9 }); for (let k = rnd(i * 7 + seed) < 0.5 ? 0 : 1; k < rows - (kind === 'plot' ? 1 : 0); k++) quad(a + 1, u(k), k, k + 1, 0.09, a + 1, u(k + 1)) }
  }
}
export const pitFaces = (list: readonly number[], a = 0, b = 1e9) => (m: Mesher, ctx: Ctx) => { if (dug(ctx)) for (const i of list) face(m, ctx, FACES[i].p, FACES[i].kind, i + 1, -1, a, b) }
export const rockEdge = (m: Mesher, ctx: Ctx) => { if (dug(ctx)) { face(m, ctx, ROCK_NET, 'rock', 21, 1); face(m, ctx, ROCK_BARE, 'rock', 22, 1) } }
/** Blue net over the edge of the rock, held by a row of posts. */
export function blueNet(m: Mesher, ctx: Ctx) {
  const s0 = 20, L = pathLength(ROCK_NET), n = fine() ? 34 : 8, deep = dug(ctx) ? 6 : 0.5, y = (s: number) => ground(ctx, onPath(ROCK_NET, s, -3))
  for (let i = 0; i < n; i++) { const a = s0 + (L - s0) * i / n, b = s0 + (L - s0) * (i + 1) / n, P = (s: number, inn: number, h: number): V3 => { const q = onPath(ROCK_NET, s, inn + wob(s * 2, h) * 0.5); return [q[0], y(s) + h, q[1]] }, da = deep * (0.5 + rnd(i) * 0.6), db = deep * (0.5 + rnd(i + 1) * 0.6)
    m.look({ tex: TEX.tarpaulin, col: i % 4 ? 0x2b7f9c : 0x3b93ad, rough: 0.75, age: 0.8 }); m.quad(P(a, 1.1, 0.5), P(b, 1.1, 0.5), P(b, -1.6, 1.3), P(a, -1.6, 1.3)); m.quad(P(a, 3.4, -da), P(b, 3.4, -db), P(b, 1.1, 0.5), P(a, 1.1, 0.5)); m.quad(P(b, -1.65, 0), P(a, -1.65, 0), P(a, -1.65, 1.3), P(b, -1.65, 1.3))
    if (fine()) { const q = P(a, -1.6, 0); m.look({ col: 0x6d665c, rough: 0.7, metal: 0.3 }).bar(q, [q[0], q[1] + 1.6, q[2]], 0.04, 0.04, 4) } }
}
