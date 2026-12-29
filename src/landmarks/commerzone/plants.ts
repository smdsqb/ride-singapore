// Real plants of this landmark, for data/dossier/clear/commerzone.json (written by clear.mjs). `lift`: metres over the ground, on the garden deck and in planters.
// After the owner's aerial picture 15: dense small trees at the east end of the deck, tree belts beside the restaurant lane and the outer lane. guess: every single place and kind.
import type { Ctx } from '../../core/types'
import { along, DECK, E, I, type P, rnd } from './frame'
import { LAWNS, P5, P6, P7, D2, P3 } from './podium'
import { scrub } from './cliff'
export interface Plant { kind: string; x: number; z: number; h: number; lift?: number }
const inside = (p: P, r: readonly P[]) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c }
/** Belts of trees on the ground: outline, distance between trees, height. */
const BELTS: readonly { r: readonly P[]; d: number; h: number }[] = [{ r: [[-177, 940], [-160, 948], [-178, 975], [-197, 992], [-205, 980], [-196, 968]], d: 5, h: 8 }, { r: [[-173, 886], [-190, 866], [-203, 882], [-186, 899]], d: 5, h: 7 }, { r: [[-158, 899], [-150, 905], [-163, 925], [-172, 914]], d: 5, h: 7 }, { r: [[-206, 968], [-214, 962], [-222, 974], [-212, 978]], d: 4.6, h: 6 }, { r: [[-246, 1000], [-238, 1004], [-228, 994], [-226, 1000]], d: 4.6, h: 6 }]
export function plantList(ctx: Ctx): Plant[] {
  const o: Plant[] = [], g = (p: P) => ctx.ground.base(p[0], p[1]), up = (p: P, y: number) => Math.round((y - g(p)) * 100) / 100, r2 = (v: number) => Math.round(v * 100) / 100, put = (kind: string, p: P, h: number, y?: number) => { const q: Plant = { kind, x: r2(p[0]), z: r2(p[1]), h: r2(h) }; if (y !== undefined) q.lift = up(p, y); o.push(q) }
  const deck = (x: number, z: number) => along(I, E, x, z), top = DECK + 0.3
  LAWNS.forEach((l, k) => { const X = l.map(p => p[0]), Z = l.map(p => p[1]), d = k > 4 ? 4.4 : 7; for (let x = Math.min(...X) + 1; x < Math.max(...X); x += d) for (let z = Math.min(...Z) + 1; z < Math.max(...Z); z += d) { const s = x * 3.7 + z * 1.3 + k, q: P = [x + (rnd(s) - 0.3) * d * 0.6, z + (rnd(s + 1) - 0.3) * d * 0.6]; if (!inside(q, l)) continue; if (k > 4) put(rnd(s + 2) > 0.45 ? 'any-small' : rnd(s + 3) > 0.5 ? 'pongamia' : 'frangipani', deck(...q as [number, number]), 3.6 + 2.6 * rnd(s + 4), top); else if (rnd(s + 5) > 0.4) put(rnd(s + 2) > 0.5 ? 'ixora' : 'duranta', deck(...q as [number, number]), 0.8 + 0.5 * rnd(s + 4), top) } })
  for (const [A, B] of [[P6, P5], [P7, P6]] as const) { const L = Math.hypot(B[0] - A[0], B[1] - A[1]); for (let x = 0.6; x < L; x += 1.3) put('duranta', along(A, B, x, -0.8), 0.8, DECK) } // green edge over the lane
  for (const [a, b] of [[3, 13.5], [17.5, 28]]) for (let x = a + 0.5; x < b; x += 0.95) { const p = along(P3, D2, x, 8.1); o.push({ kind: Math.floor(x) % 5 ? 'duranta' : 'bougpink', x: r2(p[0]), z: r2(p[1]), h: 0.9, lift: 0.5 }) }
  for (const [x, z] of [[-206.8, 882.2], [-208.6, 881.4], [-209.6, 883.6]] as const) o.push({ kind: 'bougpink', x, z, h: 2.2, lift: 1.4 })
  for (const b of BELTS) { const X = b.r.map(p => p[0]), Z = b.r.map(p => p[1]); for (let x = Math.min(...X); x < Math.max(...X); x += b.d) for (let z = Math.min(...Z); z < Math.max(...Z); z += b.d) { const s = x * 1.7 + z * 2.3, q: P = [x + (rnd(s) - 0.5) * 2.4, z + (rnd(s + 1) - 0.5) * 2.4]; if (!inside(q, b.r)) continue; const e = ctx.roads.nearest(q[0], q[1], 14); if (e && Math.abs(e.side) < ctx.roads.edges[e.edge].w / 2 + 1.8) continue; put(['any-dense', 'any-round-dark', 'neem', 'copperpod'][Math.floor(rnd(s + 2) * 4)], q, b.h * (0.8 + 0.45 * rnd(s + 3))) } }
  scrub(ctx).forEach(([x, z, l, h], i) => o.push({ kind: ['lantana', 'castor', 'lantana', 'prosopis'][i % 4], x: r2(x), z: r2(z), h: r2(i % 4 === 3 ? h * 1.6 : h), lift: r2(l) })); return o
}
