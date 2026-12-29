import type { Mesher, V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { band, clamp, coast, ease, type Edge, type Gr, grid, hedge, level, mix, off, on, type P, pitching, rnd, rubble, shoreBand, skin } from './kit'
import { HALF, WALK } from './west'
/**
 * South of the spit the red walk goes on between Inorbit Mall Road and the lake, down to the cable bridge, above a stone-pitched bank with ribs every 10 m and one concrete outlet.
 * Seen in the owner's pictures 04 and 30: single red path, low clipped hedge on the lake side with slim column trees in it, small trees on the road side; north of the outlet only the lower half of the bank is stone, bare earth above.
 * Places follow our own water line and the crest of our own bank. The real path is about 4 m wide; between our road and our crest there is room for 1.9 to 3 m only, and it ends where the bench runs out.
 */
const ROUGH: P[] = [[640, 668], [639, 656], [638, 644], [635.2, 632], [634, 620], [630, 608], [622.5, 596], [615, 584], [610.5, 574]]
let kept: { g: Gr; C: Edge[]; W: number[] } | null = null
/** The water line from south to north, and metres from it up to the crest of the bank. */
export function bank(g: Gr) {
  if (kept?.g === g) return kept; const C = coast(g, ROUGH, 2); let W = C.map(e => { let o = 2.5; while (o < 13) { const a = off(e, o - 0.5), b = off(e, o + 0.5); if (g.base(...a) > level(g) + 1.6 && g.base(...b) - g.base(...a) < 0.12) break; o += 0.25 } return o })
  for (let k = 0; k < 12; k++) W = W.map((v, i) => (W[Math.max(0, i - 1)] + 2 * v + W[Math.min(W.length - 1, i + 1)]) / 4); return kept = { g, C, W }
}
const wide = (g: Gr) => { const { C, W } = bank(g); return (e: Edge) => W[Math.max(0, C.indexOf(e))] }
/** Width of the red path by z: what fits between the pavement of our road and the hedge. */
const room = (z: number) => 1.9 + 1.1 * (1 - ease(580, 594, z)) + 0.4 * ease(626, 604, z) * ease(590, 604, z)
/** Stations of the path from the end of the wide walk southwards: middle, direction across (towards the road) and half its width. */
export function path(g: Gr): { x: number; z: number; ax: number; az: number; h: number }[] {
  const { C, W } = bank(g), [q, e] = [WALK[WALK.length - 2], WALK[WALK.length - 1]], l = Math.hypot(e[0] - q[0], e[1] - q[1]), out = [{ x: e[0], z: e[1], ax: -(e[1] - q[1]) / l, az: (e[0] - q[0]) / l, h: HALF }]
  for (let i = C.length - 1; i >= 0; i--) { const [, z] = off(C[i], W[i]); if (z < 579 || z > 659) continue; const h = room(z) / 2, p = off(C[i], W[i] + 0.95 + h); out.push({ x: p[0], z: p[1], ax: C[i].nx, az: C[i].nz, h }) } return out
}
const sheet = (m: Mesher, g: Gr, S: ReturnType<typeof path>, k: readonly number[], lift: readonly number[]) => grid(m, S.map(s => k.map((t, j): V3 => { const w = t * s.h + Math.sign(t) * (Math.abs(t) > 1 ? 0.12 : 0), x = s.x + s.ax * w, z = s.z + s.az * w; return [x, skin(g, x, z) + lift[j], z] })), { flip: true, uv: (i, j) => [k[j] * S[i].h, i * 1.5] })
export function way(m: Mesher, g: Gr) { m.look({ tex: TEX.soil_red, col: 0xc98f55, rough: 0.98 }); sheet(m, g, path(g), [1.01, 1, 0, -1, -1.01], [-0.08, 0, 0.004, 0, -0.08]) }
/** Middle of the hedge on the crest, from north to south. */
export const edge = (g: Gr): P[] => { const { C, W } = bank(g); return C.map((e, i) => off(e, W[i] + 0.45)).filter(p => p[1] > 577 && p[1] < 661).reverse() }
const len = (p: P[]) => p.reduce((s, q, i) => s + (i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0)
export const hedges = (g: Gr) => { const p = edge(g), L = len(p); return [{ p, h: 0.6, w: 0.7, col: 0x6f8434, blocks: [[0.5, L * 0.3], [L * 0.32, L * 0.64], [L * 0.66, L - 0.5]] as P[], seed: 21 }] }
export function green(m: Mesher, g: Gr) { for (const h of hedges(g)) hedge(m, g, h.p, { ...h, step: 4, lean: true }) }
const OUT = 599
export const stone = (a: number, b: number) => (m: Mesher, g: Gr) => { const { C } = bank(g), n = C.length - 1; pitching(m, g, C.slice(Math.floor(a * n), Math.ceil(b * n) + 1), { wide: wide(g), earth: e => { const w = wide(g)(e); return w * (e.z > OUT ? 0.93 : 0.52) }, rows: w => [w + 0.25, w - 0.8, w - 1.9, w - 3.1, w * 0.48, w * 0.22, -1.7], rib: 10.3, ribW: 0.55, ribCol: 0xb4aea0, col: 0xc2bdaf, cells: 6 }) }
/** Kerb of pale stone along the path, loose stones at the foot, bits of rubble on the bare earth. */
export function trim(m: Mesher, g: Gr) {
  const S = path(g); m.look({ tex: TEX.concrete, col: 0xc6c0b2 }); for (const s of [1, -1]) m.sweep(S.map((q): V3 => { const w = s * (q.h + 0.07), x = q.x + q.ax * w, z = q.z + q.az * w; return [x, g.base(x, z), z] }), [[-0.07, -0.1], [-0.07, 0.12], [0.07, 0.12], [0.07, -0.1]], false)
  const { C, W } = bank(g); rubble(m, g, C.map(e => off(e, -0.2)), { every: 0.6, wide: 2, r: 0.3, seed: 31, col: 0xa8a08d }); rubble(m, g, C.map((e, i) => off(e, W[i] * 0.72)).filter(p => p[1] < OUT + 4), { every: 0.9, wide: 3.4, r: 0.22, seed: 37, col: 0xb7ae9b })
}
/** Where the outlet stands: the edge of the water line, and its heading so that -z looks at the lake. */
export const outlet = (g: Gr) => { const { C } = bank(g), e = C.reduce((a, b) => Math.abs(b.z - OUT) < Math.abs(a.z - OUT) ? b : a), [x, z] = off(e, 1.6); return { x, z, h: Math.atan2(-e.nx, e.nz) * 180 / Math.PI } }
/** Concrete outlet of a storm drain at the foot of the bank: two wing walls, a lid and the dark mouth. About 4 m wide in picture 30. guess: depth, thickness and the height of the mouth. */
export function drain(m: Mesher, g: Gr) {
  const { x, z, h } = outlet(g), Y = level(g); on(m, x, Y, z, h, () => {
    m.look({ tex: TEX.concrete, col: 0xa9a69c, age: 0.9, rough: 0.92 }); for (const s of [-1, 1]) m.box(s * 1.95, -1.2, 0, 0.3, 2.75, 4.2, 'b'); m.box(0, 1.25, 0.7, 3.6, 0.3, 2.8, 'lr'); m.box(0, 1.55, 1.95, 4.2, 0.45, 0.3, 'b'); m.box(0, -1.2, -0.45, 3.6, 1.35, 3.3, 'blr')
    m.look({ col: 0x191a17, rough: 1 }).quad([1.8, 0.15, 0.2], [-1.8, 0.15, 0.2], [-1.8, 1.25, 0.2], [1.8, 1.25, 0.2]); m.look({ tex: TEX.concrete, col: 0x55564c, age: 1, rough: 0.6 }).box(0, 0.15, -0.95, 1.1, 0.03, 2.2, 'b') })
}
/** Trees the plants' pack sets here: a slim column in the hedge every 6.5 m and small trees along the road side of the path every 6 m (picture 30), and two broad ones on the bank near the bridge. */
export function trees(g: Gr) {
  const out: [kind: string, x: number, z: number, h: number][] = [], E = edge(g); let d = 0, next = 3; for (let i = 1; i < E.length; i++) { d += Math.hypot(E[i][0] - E[i - 1][0], E[i][1] - E[i - 1][1]); if (d >= next) { next += 6.5; out.push(['ashoka', E[i][0], E[i][1], 2.8 + 0.7 * rnd(i)]) } }
  const S = path(g); d = 0; next = 4; for (let i = 1; i < S.length; i++) { const s = S[i]; d += Math.hypot(s.x - S[i - 1].x, s.z - S[i - 1].z); if (d >= next) { next += 6; const w = s.h + 0.35; out.push([rnd(i) > 0.35 ? 'pongamia' : 'tecoma', s.x + s.ax * w, s.z + s.az * w, 3 + 1.3 * rnd(i + 3)]) } }
  const { C, W } = bank(g); for (const [z, h] of [[651, 5.2], [657, 6]]) { const i = C.reduce((a, e, k) => Math.abs(e.z - z) < Math.abs(C[a].z - z) ? k : a, 0), p = off(C[i], W[i] * 0.72); out.push(['any-round-dark', p[0], p[1], h]) } return out
}
export function far(m: Mesher, g: Gr) {
  const { C, W } = bank(g), at = C.filter((_, i) => i % 5 === 0 || i === C.length - 1), w = (e: Edge) => W[C.indexOf(e)]; m.look({ tex: TEX.stone_rubble, col: mix(0xc2bdaf, 0x928c7f, 0.3), rough: 0.95 }); grid(m, at.map(e => [w(e), w(e) * 0.5, -1.2].map((o): V3 => { const p = off(e, o); return [p[0], g.base(...p) + 0.1, p[1]] })), {})
  const S = path(g).filter((_, i) => i % 5 === 0); m.look({ tex: TEX.soil_red, col: 0xc98f55, rough: 0.98 }); sheet(m, g, S, [1, -1], [0.1, 0.1]); m.look({ tex: TEX.lawn, tri: true, col: 0x5f7430 }); const E = edge(g).filter((_, i) => i % 5 === 0); for (let i = 1; i < E.length; i++) { const [a, b] = [E[i - 1], E[i]], p = (q: P, h: number): V3 => [q[0], g.base(...q) + h, q[1]]; m.quad(p(b, 0), p(a, 0), p(a, 0.6), p(b, 0.6)) }
}
