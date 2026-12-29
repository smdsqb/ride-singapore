import { type Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { blooms, bush, tuft } from './leaves'
import { PYLONS } from './pylons'
import { COL, ground, N, rnd, S, world, type Part } from './site'
/**
 * Outer face of the granite wall. S: the ground draws the island with its edge at 10.3 to 10.4 (measured by the ground's builder 10.5 +-1; earlier reading of mindspace_hyderabad_b 9.6; wall in photo 30932 through its solved camera 8.8 to 10.8).
 * The wall stands on that edge, because the real one has no painted kerb before it. N: inside the painted kerb.
 */
export const RS = 10.42, RN = 10.3
/** Middle of the N island as the ground draws it (edge fitted, +-0.3 m). */
const NC = { x: -281.4, z: -429.15 } as const
/** Squat bollards outside the S wall, compass angles from its middle. Seen: photos 30932 and 28923 (13 of them, +-2 degrees; no bollard stands between 104 and 137). guess: the others, spacing as seen (1.6 m), some missing. */
const SEEN = [24, 1.9, 353, 344.5, 299.3, 293.6, 288, 282, 138.5, 103, 75.7, 62.6], GUESSED = [13, 336, 328, 310, 273, 264, 255, 238, 229, 220, 203, 194, 185, 159, 147, 50]
const BOLLARDS = [...SEEN, ...GUESSED], BR = 10.53
const W = 0.4
const polar = (c: { x: number; z: number }, a: number, r: number, y: number): V3 => [c.x + r * Math.sin(a * Math.PI / 180), y, c.z - r * Math.cos(a * Math.PI / 180)]
/** Part of a ring between two angles, cross-section as [radius, height] pairs from the outside in; faces look outwards and up. */
const arc = (m: Mesher, c: { x: number; z: number }, a0: number, a1: number, prof: readonly (readonly [number, number])[], y0: number, n: number, taper = 0) => {
  for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, u = a0 + (a1 - a0) * t0, v = a0 + (a1 - a0) * t1, h = (t: number) => 1 - taper * (2 * t - 1) ** 4; for (let k = 0; k + 1 < prof.length; k++) { const [r0, h0] = prof[k], [r1, h1] = prof[k + 1]; m.quad(polar(c, v, r0, y0 + h0 * h(t1)), polar(c, u, r0, y0 + h0 * h(t0)), polar(c, u, r1, y0 + h1 * h(t0)), polar(c, v, r1, y0 + h1 * h(t1))) } }
}
/** Raised bed between two angles whose cross-section changes along its length; `at` gives [radius, height] from the outside in for 0..1. Closed at both ends. */
const bed = (m: Mesher, a0: number, a1: number, n: number, y0: number, at: (t: number) => (readonly [number, number])[]) => {
  const q = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return at(t).map(([r, h]) => polar(S, a0 + (a1 - a0) * t, r, y0 + h)) })
  for (let i = 0; i < n; i++) for (let k = 0; k + 1 < q[0].length; k++) m.quad(q[i + 1][k], q[i][k], q[i][k + 1], q[i + 1][k + 1])
  for (const [l, up] of [[q[0], false], [q[n], true]] as const) for (let k = 0; k + 1 < l.length; k++) { const f = (p: V3): V3 => [p[0], y0 + 0.4, p[2]]; if (up) m.quad(f(l[k + 1]), f(l[k]), l[k], l[k + 1]); else m.quad(f(l[k]), f(l[k + 1]), l[k + 1], l[k]) }
}
const wall = (m: Mesher, c: { x: number; z: number }, r: number, h: number, y0: number, n: number) => { m.look({ tex: TEX.granite_clad, col: 0x33312e, rough: 0.35, age: 0.35 }); arc(m, c, 0, 360, [[r, -0.3], [r, h], [r - W, h], [r - W, 0]], y0, n) }
export const southIsland: Part = (m, ctx, y) => {
  world(m, y); const y0 = ground(ctx)(S.x, S.z) + 0.05, hedge = { tex: TEX.lawn, tri: true, rough: 0.95, age: 0 }; wall(m, S, RS, 0.5, y0, 32)
  m.look({ tex: TEX.soil_red, col: 0x4c3a2c, rough: 1 }); arc(m, S, 0, 360, [[9.3, 0.46], [1.4, 0.5]], y0, 18); m.look({ ...hedge, col: 0x4a3a3e }); arc(m, S, 0, 360, [[RS - W, 0.4], [9.3, 0.46]], y0, 18); m.look({ tex: TEX.granite_clad, col: 0x8f8b83, rough: 0.7 }); arc(m, S, 0, 360, [[2.2, 0.55], [0, 0.55]], y0, 12)
  PYLONS.forEach((p, i) => { const q = PYLONS[(i + 1) % 4], a = p.az + 10, b = (i === 3 ? q.az + 360 : q.az) - 10
    // two dark strips with steps of planting between them run out from each plinth
    m.look({ tex: TEX.granite_clad, col: 0x56534d, rough: 0.5 }); for (const s of [-5.6, 5.6]) arc(m, S, p.az + s - 1.3, p.az + s + 1.3, [[RS - W, 0.5], [4.5, 0.98]], y0, 1); m.look({ ...hedge, col: 0x4d7a2c }); arc(m, S, p.az - 4.1, p.az + 4.1, [[RS - W, 0.44], [4.5, 0.92]], y0, 1)
    // clipped lens outside, looser golden shrubs behind it and round its ends: photos 30932, 28923 and mindspace_hyderabad_b; both about 1.5 m above the road
    m.look({ ...hedge, col: COL.hedge }); bed(m, a + 5, b - 5, 7, y0, t => { const e = (2 * t - 1) ** 2, o = 9.45 - 1.25 * e * e, n = 7.5 + 0.35 * e; return [[o, 0.3], [o - 0.06, 1.2 - 0.12 * e], [o - 0.3, 1.38 - 0.16 * e], [n, 1.4 - 0.16 * e]] })
    m.look({ ...hedge, col: 0x64792f }); bed(m, a, b, 8, y0, t => { const e = (2 * t - 1) ** 6, o = 7.95 + 1.05 * e; return [[o, 0.45], [o - 0.25, 1.42 - 0.25 * e], [6, 1.62 - 0.3 * e], [4.4, 1.2 - 0.3 * e]] })
  }); m.pop()
}
/** Loose planting of the S island, close up: golden shrubs, spider plants beside the paths, a few red flowers. */
export const southPlants = (from: number, to: number): Part => (m, ctx, y) => {
  world(m, y); const y0 = ground(ctx)(S.x, S.z) + 0.05
  PYLONS.forEach((p, i) => { if (i < from || i >= to) return; const q = PYLONS[(i + 1) % 4], a = p.az + 10, b = (i === 3 ? q.az + 360 : q.az) - 10
    for (let k = 0; k < 5; k++) { const t = a + 4 + (b - a - 8) * (k + 0.6 * rnd(k + i * 9)) / 5, r = 5.4 + 1.5 * rnd(k * 3 + i), v = polar(S, t, r, y0 + 1.22); bush(m, v[0], v[1], v[2], 0.62, 0.52, [0x8a9836, 0x6f8a34, 0x55752f][k % 3], 7); if (k % 3 === 1) blooms(m, v[0], v[1], v[2], 0.5, 0.52, 0xc23a2c, 12) }
    for (const [t, r] of [[a - 1.5, 9.35], [b + 1.5, 9.35], [a + 3, 9.5], [b - 3, 9.5]]) { const v = polar(S, t, r, y0 + 0.42); tuft(m, v[0], v[1], v[2], 0.6, 0.66, 0xa9b552, 7) }
    }); m.pop()
}
/** Squat grey bollards with worn bands, about half a metre high, on the asphalt before the S wall. Far ones are plain. */
export const bollards = (close: boolean): Part => (m, ctx, y) => {
  world(m, y); const g = ground(ctx); for (const [i, t] of BOLLARDS.entries()) { const [x, , z] = polar(S, t, BR, 0), h = g(x, z)
    if (!close) { m.look({ col: 0x9b8f86, rough: 0.6, age: 0.4 }).lathe(x, h, z, [[0.08, 0], [0.078, 0.42], [0, 0.49]], 4); continue }
    m.look({ col: 0xa7a49d, rough: 0.55, age: 0.5 }).lathe(x, h, z, [[0.095, 0], [0.095, 0.42], [0.06, 0.49], [0, 0.505]], 6); for (const b of i % 3 ? [0.31] : [0.31, 0.12]) m.look({ col: i % 4 ? 0xb5453a : 0xc9c2b4, rough: 0.6, age: 0.5 }).lathe(x, h + b, z, [[0.099, 0], [0.099, 0.08]], 6) }
  m.pop()
}
/** N island: a cone of lawn wedges between sloping pinkish stone paths, six of each; dossier section 8. guess: number of paths (one to each feather) and the profile. */
export const northIsland: Part = (m, ctx, y) => {
  world(m, y); const y0 = ground(ctx)(N.x, N.z) + 0.05, C = NC; wall(m, C, RN, 0.6, y0, 30)
  for (let i = 0; i < 6; i++) { const a = i * 60 + 15; m.look({ tex: TEX.granite_clad, col: 0xb79a8c, rough: 0.7, age: 0.4 }); arc(m, C, a - 8, a + 8, [[RN - W, 0.4], [8.6, 0.72], [6, 1.25], [3.2, 1.72], [3, 1.9]], y0, 1); m.look({ tex: TEX.lawn, col: 0x5b7a2c, rough: 0.95 }); arc(m, C, a + 8, a + 52, [[RN - W, 0.4], [8.6, 0.72], [6, 1.25], [3.2, 1.72], [3, 1.9]], y0, 4) }
  m.look({ tex: TEX.granite_clad, col: 0xa8988b, rough: 0.7 }); arc(m, C, 0, 360, [[3, 1.9], [0, 1.95]], y0, 12)
  m.pop()
}
/** Planting of the N island: spider plants inside the rim, low shrubs with red flowers round the feet of the feathers (dossier section 8). */
export const northPlants: Part = (m, ctx, y) => {
  world(m, y); const y0 = ground(ctx)(N.x, N.z) + 0.05, C = NC
  for (let i = 0; i < 6; i++) { const a = i * 60 + 15
    for (let k = 0; k < 3; k++) { const v = polar(C, a + 14 + k * 16, 9.3, y0 + 0.45); tuft(m, v[0], v[1], v[2], 0.5, 0.5, 0x8fa04a, 15) }
    for (let k = 0; k < 3; k++) { const r = 4 + 0.7 * rnd(k + i), v = polar(C, a + 15 + k * 15, r, y0 + 1.56 - (r - 4) * 0.17); bush(m, v[0], v[1] - 0.06, v[2], 0.42 + 0.08 * rnd(k * 3 + i), 0.44, k % 2 ? 0x5d7a33 : 0x4d6d2a, 5); if (k % 2) blooms(m, v[0], v[1] - 0.06, v[2], 0.34, 0.42, 0xc4342b, 18) } }
  m.pop()
}
/** The guard's white parasol on the W side of the N island, with cones: dossier section 8. */
export const guard: Part = (m, ctx, y) => {
  world(m, y); const g = ground(ctx), [x, z] = GUARD, h = g(x, z); m.look({ col: 0xc9cbcb, rough: 0.5, metal: 0.4 }).bar([x, h, z], [x, h + 2.5, z], 0.025, 0.025, 6); m.look({ tex: TEX.fabric, col: 0xe9e7e0, rough: 0.9 }).lathe(x, h + 2.05, z, [[1.25, 0], [0.7, 0.34], [0, 0.5]], 10); m.look({ col: 0xc9c7c0 }); const id = Array.from({ length: 10 }, (_, i) => m.v(x + 1.25 * Math.cos(i * Math.PI / 5), h + 2.05, z + 1.25 * Math.sin(i * Math.PI / 5), 0, -1, 0, 0, 0)); for (let i = 1; i < 9; i++) m.tri(id[0], id[i], id[i + 1])
  m.look({ tex: TEX.concrete, col: 0x9a958c }).lathe(x, h, z, [[0.28, 0], [0.28, 0.12], [0.05, 0.14]], 8); m.look({ col: 0x2b4a78, rough: 0.6 }).box(x + 0.5, h, z + 0.6, 0.45, 0.42, 0.45, 'b').box(x + 0.7, h + 0.42, z + 0.6, 0.05, 0.4, 0.45, 'b')
  for (const [a, b] of [[-292.8, -427], [-292.6, -431.4], [-292, -424]]) { const q = g(a, b); m.look({ col: 0xe2541b, rough: 0.6 }).lathe(a, q + 0.03, b, [[0.14, 0], [0.09, 0.3], [0.03, 0.7]], 7); m.look({ col: 0xf1efe8, rough: 0.5 }).lathe(a, q + 0.3, b, [[0.105, 0], [0.08, 0.16]], 7); m.look({ col: 0x2c2c2c }).box(a, q, b, 0.36, 0.04, 0.36, 'b') } m.pop()
}
const GUARD = [-303.2, -422.4] as const
export const farIslands = (m: Mesher, ctx: Ctx, y: number) => { world(m, y); const g = ground(ctx); m.look({ col: 0x5f7a30, rough: 1 }); arc(m, S, 0, 360, [[RS, 0], [RS, 0.5], [9.2, 1.4], [0, 1.4]], g(S.x, S.z), 8); arc(m, NC, 0, 360, [[RN, 0], [RN, 0.6], [3, 2]], g(N.x, N.z), 10); m.pop() }
/** The S wall's ring stands 6 cm back, so that it keeps to the nominal road edge; a bike's axis (half width 0.29 m and more) then stays outside the bollards, which need no solids of their own. */
export const circleSolids = (s: Solids, ctx: Ctx) => { const g = ground(ctx); for (const [x, z, r, h] of [[S.x, S.z, RS - 0.06, 0.5], [NC.x, NC.z, RN, 0.6]] as const) { const y0 = g(x, z), n = 24; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; s.addWall(x + r * Math.sin(a), z - r * Math.cos(a), x + r * Math.sin(b), z - r * Math.cos(b), y0 - 1, y0 + h) } } s.addCircle(GUARD[0], GUARD[1], 0.2, g(...GUARD) - 1, g(...GUARD) + 2.1) }
