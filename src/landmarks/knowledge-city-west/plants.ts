import { foot, fr, ORWELL, rnd, sc, type P } from './frame'
import { planterAt, PLANTER } from './median'
import type { Ctx } from '../../core/types'
import { frontPlants, frontRing } from './front-rest'
import { WIDE } from './road'
import { scrub } from './rock'
import { balls, BEDS, CLOUDS, GARDEN, SHEDS, SIDE, WALL } from './site'
/**
 * Real plants of the plants system in and around the rear half. clear.mjs writes them to data/dossier/clear/knowledge-city-west.json, pipeline/scatter_plants.py --patch puts them into the world.
 * Seen in street views of April 2026 (docs/research/corridor-knowledge.md, A 1250 to 1650): clipped hedge 2.5 m high behind the railing, beds in white, orange and violet, bougainvillea on the median, hedge along
 * the lane, scrub under the rock (Knowledge_City_2.jpg, 2020). guess: spacing, order of the kinds, everything in the courts. `h` is what one sees of the plant, `lift` the soil it stands in above the baked ground; the clipped hedge is two layers of blocks.
 */
const DECK = SHEDS.find(q => q.kind === 'garden')!
export interface Tree { kind: string; x: number; z: number; h: number; heading?: number; lift?: number }
/** These two models are taller than the height the plants table gives them (told by the plants agent). */
const TALL: Record<string, number> = { hedge: 0.95 / 1.14, duranta: 0.55 / 0.85 }
const r1 = (v: number) => Math.round(v * 10) / 10, r2 = (v: number) => Math.round(v * 100) / 100
export function trees(ctx: Ctx): Tree[] {
  const o: Tree[] = [], put = (kind: string, [x, z]: P, h: number, heading?: number, lift = 0) => o.push({ kind, x: r2(x), z: r2(z), h: r2(h * (TALL[kind] ?? 1)), ...(lift ? { lift: r2(lift) } : null), ...(heading === undefined ? null : { heading: Math.round((heading + 360) % 360) }) }), j = (n: number, a: number) => (rnd(n) - 0.5) * 2 * a, ROAD = Math.atan2(0.63781, 0.77019) * 180 / Math.PI
  // median: along both walls stretches of 9 m of clipped hedge, ixora, duranta or bougainvillea, in the middle bougainvillea and now and then a small round tree (survey, "What repeats")
  for (const r of [0, 1]) for (let s = PLANTER.s0 + 1 + r * 0.5, i = 0; s < PLANTER.s1 - 0.8; i++) { const v = rnd(Math.floor((s + r * 4.3) / 9) * 3.7 + r * 31.1), k = v < 0.36 ? 'hedge' : v < 0.6 ? 'ixora' : v < 0.84 ? 'duranta' : v < 0.94 ? 'bougpink' : 'bougwhite', big = k[0] === 'b', c = planterAt(s)[r] + (r ? -1 : 1) * (WIDE ? 0.6 : big ? 1.2 : 0.95) + j(i * 2.9 + r, 0.05)
    put(k, sc(s, c), (big ? 1.05 : k === 'hedge' ? 0.85 : 0.72) + j(i * 1.3 + r, k === 'hedge' ? 0.03 : 0.09), big ? undefined : ROAD + (i % 2 ? 180 : 0) + j(i, k === 'hedge' ? 2 : 14), PLANTER.soil - 0.05); s += big ? 1.6 : 1.08 }
  if (!WIDE) for (let s = PLANTER.s0 + 1.9, i = 0; s < PLANTER.s1 - 1.2; i++) { const [a, b] = planterAt(s), c = (a + b) / 2, v = rnd(i * 3.7 + 5), k = i % 9 === 4 ? 'fig' : v < 0.52 ? 'bougpink' : v < 0.7 ? 'bougwhite' : v < 0.85 ? 'duranta' : 'ixora'; put(k, sc(s, c + (k === 'fig' ? 0 : j(i * 5.3, 0.45))), k === 'fig' ? 3 + j(i, 0.3) : k[0] === 'b' ? 1.35 + j(i * 1.9, 0.24) : 0.85, k === 'fig' || k[0] === 'b' ? undefined : ROAD + j(i, 20), PLANTER.soil - 0.05); s += k === 'fig' || k[0] === 'b' ? 1.9 : 1.2 }
  if (WIDE) frontPlants(ctx, (k, p, h, t, lift) => put(k, p, h, t === undefined ? undefined : ROAD + t, lift)); else {
  // clipped hedge behind the railing; the two short ones beside the pylons stand further back
  for (const [a, b, back] of WALL.hedge) { const n = Math.max(1, Math.round((b - a - 1.2) / 1.1)); for (let u = 0; u < 2; u++) for (let i = 0; i <= n; i++) put('hedge', sc(a + 0.6 + (b - a - 1.2) * i / n, WALL.c + 0.85 + back + j(i * 3.1 + a + u * 9, 0.03)), 1.2 + j(i * 2.7 + a + u * 5, 0.02), ROAD + (i % 2 ? 180 : 0) + j(i * 1.7 + a + u * 3, 1.2), u * 1.1) }
  // beds on the terraces: stretches of 7 m of one kind, low before the letters
  const FRONT = ['ixora', 'bougwhite', 'lantana', 'ixora', 'duranta', 'lantana', 'bougpink'], low = (s: number) => (s > 33 && s < 49) || (s > 174 && s < 189) || (s > 49 && s < 64) || (s > 217 && s < 228)
  for (const [a, b] of [...WALL.runs, ...WALL.low]) for (let r = 0; r < 3; r++) for (let s = a + 0.7 + r * 0.4, i = 0; s < b - 0.6; i++) { let k = FRONT[Math.floor(rnd(Math.floor((s + r * 2.5) / 7) * 5.7 + r * 2.1) * 7)]; if (low(s) && k[0] === 'b') k = r ? 'duranta' : 'ixora'; const h = k[0] === 'b' ? 1 : k === 'lantana' ? (low(s) ? 0.6 : 0.8) : k === 'ixora' ? 0.6 : 0.55
    if (rnd(s * 3.3 + r) > 0.03) put(k, sc(s, WALL.front + 0.9 + r * 1.2 + j(s * 4.1, 0.12)), h + j(s * 2.2 + r, 0.08), k === 'ixora' || k === 'duranta' ? ROAD + j(s, 20) : undefined, 0.42); s += k[0] === 'b' ? 1.5 : k === 'lantana' ? 1.35 : 1.05 }
  // raised garden between the blocks: clipped hedge along the edges, shrubs and small trees in its beds; flower bed at the foot of Orwell's road front (owner's picture 26). guess: kinds, spacing
  { const top = Math.min(...DECK.p.map(q => foot(ctx, q))) + DECK.h + 0.42; GARDEN.forEach(([a, b, c, d], i) => { const long = d - c > b - a, n = Math.floor((long ? d - c : b - a) / 0.95); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, p = fr(long ? (a + b) / 2 : a + (b - a) * t, long ? c + (d - c) * t : (c + d) / 2), g = ctx.ground.base(p[0], p[1]), tree = i !== 1 && k % 6 === 3; put(tree ? 'fig' : i < 2 ? 'hedge' : k % 3 ? 'duranta' : 'bougpink', p, tree ? 3.2 + j(k + i, 0.4) : i < 2 ? 0.95 : 0.7, ROAD, top - g) } }) }
  { const [A, B] = [ORWELL[3], ORWELL[4]], L = Math.hypot(B[0] - A[0], B[1] - A[1]), u: P = [(B[0] - A[0]) / L, (B[1] - A[1]) / L]; for (let x = 8.6, i = 0; x < L - 1; x += 0.92, i++) put(i % 5 === 2 ? 'lantana' : 'ixora', [A[0] + u[0] * x - u[1] * 1.25, A[1] + u[1] * x + u[0] * 1.25], 0.75 + j(i, 0.08), ROAD + j(i * 2.1, 20)) }
  // balls of the cloud-pruned trees: a wide clipped shrub with a smaller one above and below, turned by 45 degrees, so that the outline is round
  CLOUDS.forEach((_, q) => balls(q).forEach(([s, c, u, r], i) => { for (const [f, d, a] of [[0.88, -0.44, 0], [0.56, 0.12, 45], [0.5, -0.66, 45]]) put('duranta', sc(s, c), r * f, i * 77 + q * 31 + a, u + r * d) }))
  }
  // bushes on ledges and along the crest of the rock
  scrub(ctx).forEach(([x, y, z, r], i) => { const up = y - ctx.ground.base(x, z) - 0.15; put(rnd(i * 3.1) < 0.6 ? 'lantana' : rnd(i * 5.3) < 0.5 ? 'castor' : 'duranta', [x, z], r * 1.1, undefined, Math.max(0, up)) })
  // low flowers round the feet of the cloud-pruned trees
  if (!WIDE) CLOUDS.forEach(([s, c], q) => { for (let i = 0; i < 5; i++) { const a = i * 1.257 + q; put(i % 2 ? 'ixora' : 'duranta', sc(s + Math.cos(a) * 0.8, c + Math.sin(a) * 0.55), 0.6 + j(i + q * 5, 0.05), i * 70) } })
  // the violet jacaranda beside the ORWELL frame: out of flower in December, a gulmohar has the same feathered leaf
  if (!WIDE) put('gulmohar', sc(212.6, 16.8), 5.6, 40)
  // the large date palm at gate 7
  put('datepalm', [-108.6, 616.4], 6.8, 20)
  // hedge on the strip of earth between the fence and the footpath of the lane, frangipani behind the fence
  { const [A, B] = SIDE, L = Math.hypot(B[0] - A[0], B[1] - A[1]), u: P = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n: P = [-u[1], u[0]], H = Math.atan2(u[1], u[0]) * 180 / Math.PI, p = (t: number, d: number): P => [A[0] + u[0] * t + n[0] * d, A[1] + u[1] * t + n[1] * d]
    for (let t = 1.2, i = 0; t < L - 1; t += 1.18, i++) put('hedge', p(t, 2.62), 1.15 + j(i * 2.9, 0.06), H + j(i, 2)); for (let t = 12, i = 0; t < L - 6; t += 17, i++) put('frangipani', p(t + j(i, 1.5), -2.4), 3.4 + j(i * 7, 0.4)) }
  // beds in the courts: low plants in stretches, a frangipani or an areca now and then
  BEDS.forEach(([c, L, w, d], q) => { const u: P = d ? [0.762, 0.648] : [0.648, -0.762], p = (x: number, z: number): P => [c[0] + u[0] * (x - L / 2) - u[1] * z, c[1] + u[1] * (x - L / 2) + u[0] * z], H = Math.atan2(u[1], u[0]) * 180 / Math.PI
    if (w > 5) { for (let x = 4; x < L; x += 7.3) put('frangipani', p(x, j(x * 3, w * 0.28)), 3.5 + j(x, 0.4)); return }
    const rows = w > 2.2 ? [-w / 4, w / 4] : [0]; rows.forEach((z, r) => { for (let x = 0.8, i = 0; x < L - 0.6; i++) { const k = ['duranta', 'ixora', 'hedge', 'lantana'][Math.floor(rnd(Math.floor(x / 6) * 3.9 + q * 7.7 + r * 1.3) * 4)]; put(k, p(x, z + j(x * 1.7 + r, 0.08)), (k === 'hedge' ? 0.75 : k === 'lantana' ? 0.8 : 0.6) + j(x * 2.3, 0.05), k === 'lantana' ? undefined : H + j(x, 5), 0.32); x += k === 'lantana' ? 1.4 : 1.1 } })
    for (let x = 6.5 + rnd(q) * 3, i = 0; x < L - 3; x += 9.5, i++) put(rnd(q * 3 + i) < 0.6 ? 'frangipani' : 'areca', p(x, 0), 3.2 + j(x, 0.4)) })
  // scrub at the foot of the cut rock and on the lay-by behind the hoarding
  const A: P = [-144.9, 794.2], e: P = [-0.78935, -0.61394], n: P = [-0.61394, 0.78935]; for (let u = 3, i = 0; u < 224; u += 2.6 + 3 * rnd(i * 3.3), i++) { const w = -1.2 - (WIDE ? 1.8 : 2.6) * rnd(i * 5.9) ** 2, v = rnd(i * 7.7); put(v < 0.5 ? 'lantana' : v < 0.72 ? 'castor' : 'duranta', [A[0] + e[0] * u + n[0] * w, A[1] + e[1] * u + n[1] * w], v < 0.5 ? 0.8 + 0.5 * rnd(i) : v < 0.72 ? 1 + 0.9 * rnd(i) : 0.5) }
  return o
}
const strip = (s0: number, s1: number, f: (s: number) => [number, number], n = 8): P[] => { const a = Array.from({ length: n + 1 }, (_, i) => s0 + (s1 - s0) * i / n); return [...a.map(s => sc(s, f(s)[0])), ...a.reverse().map(s => sc(s, f(s)[1]))].map(([x, z]): P => [r1(x), r1(z)]) }
/** Rings in which nothing else is planted, and rings without street furniture (this folder draws the walls, railings, gates and boards there). */
export function rings() {
  const [A, B] = SIDE, L = Math.hypot(B[0] - A[0], B[1] - A[1]), u: P = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n: P = [-u[1], u[0]], side = (a: number, b: number): P[] => [[0, a], [L, a], [L, b], [0, b]].map(([t, d]): P => [r1(A[0] + u[0] * t + n[0] * d), r1(A[1] + u[1] * t + n[1] * d)])
  const beds = BEDS.map(([c, l, w, d]): P[] => { const v: P = d ? [0.762, 0.648] : [0.648, -0.762], a = l / 2, b = w / 2 + 0.4; return [[-a, -b], [a, -b], [a, b], [-a, b]].map(([x, z]): P => [r1(c[0] + v[0] * x - v[1] * z), r1(c[1] + v[1] * x + v[0] * z)]) })
  return { plants: [strip(PLANTER.s0 - 0.5, PLANTER.s1 + 0.5, s => { const [a, b] = planterAt(s); return [a - 0.3, b + 0.3] }), ...(WIDE ? [frontRing(5.7, 15).map(([x, z]): P => [r1(x), r1(z)])] : [strip(-3, 262, () => [WALL.front, WALL.c + 2.6]), strip(43, 67, () => [WALL.c + 2.5, 24], 2)]), side(-0.6, 3.2), ...beds], props: [strip(PLANTER.s0 - 0.5, PLANTER.s1 + 0.5, s => { const [a, b] = planterAt(s); return [a - 0.3, b + 0.3] }), WIDE ? frontRing(5.7, 19).map(([x, z]): P => [r1(x), r1(z)]) : strip(-8, 262, () => [WALL.front, 21]), side(-6, 2)] }
}
