import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { words } from '../../build/letters'
import { face, type Frame, gnd, inFrame, near, on, type P, type Piece, push, sheet, T1, T2 } from './frame'
/**
 * Court between the towers and the two gates, in local metres of tower 1 (x to the court, z from its glazed face to the south).
 * Read in the owner's aerial picture, good to about 3 m: five small white tents, the oval canopies, the white gate beam, the flat white roofs between the lanes of both gates.
 * The architect's page names lawns, brick paths in triangles, zigzag benches in black and white granite, dark sloped triangles. guess: the course of the single path, bench and wedge, the lettering on the beam, height of everything here.
 * North of both towers the forecourt is open: the two blocks of 41 m that the height raster saw there do not exist (ids.ts).
 */
const X0 = 33, X1 = 71, XM = 52, Z0 = 18, Z1 = 154, ZIG: readonly P[] = [[X0, 18], [X1, 52], [X0, 86], [X1, 120], [X0, 154]]
/** Cuts a convex shape along the line x = v. */
const half = (q: readonly P[], v: number, s: 1 | -1): P[] => { const o: P[] = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], da = (a[0] - v) * s, db = (b[0] - v) * s; if (da >= 0) o.push(a); if (da * db < 0) { const t = da / (da - db); o.push([v, a[1] + (b[1] - a[1]) * t]) } } return o }
const TRI: readonly (readonly P[])[] = [[[X0, Z0], [X1, Z0], [X1, 52]], [[X0, Z0], [X1, 52], [X0, 86]], [[X1, 52], [X1, 120], [X0, 86]], [[X0, 86], [X1, 120], [X0, Z1]], [[X1, 120], [X1, Z1], [X0, Z1]]]
/** Lawns with the path round each: outer edge, inner edge, point by point. */
export const BEDS: readonly { out: P[]; inn: P[] }[] = TRI.flatMap(t => [half(t, XM, 1), half(t, XM, -1)]).filter(q => q.length > 2).map(out => { let a = 0; for (let i = 0, j = out.length - 1; i < out.length; j = i++) a += out[j][0] * out[i][1] - out[i][0] * out[j][1]; return { out, inn: push(out, a > 0 ? 1.1 : -1.1, true) } })
/** Benches: along the four slanting paths, on the north side of each, with a gap at the middle path. */
export const BENCH: readonly (readonly [P, P])[] = ZIG.slice(1).flatMap((b, i) => { const a = ZIG[i], at = (t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 2.1]; return [[at(0.2), at(0.42)], [at(0.58), at(0.8)]] as [P, P][] })
/** Dark sloped triangles, the last corner stands up. */
export const WEDGE: readonly (readonly [P, P, P])[] = [[[60, 78], [68, 84], [68, 70]], [[45, 48], [36, 40], [36, 56]], [[45, 111], [36, 104], [36, 118]]]
export const TENTS: readonly P[] = [[36.6, 144.5], [64.8, 144.7], [62.9, 94.5], [37, 95.5], [35.9, 35.1]]
export const BEAM = { x0: 32, x1: 68, z: -21, posts: [35, 45.4, 55.8, 66.4] } as const
/** Flat white roofs with a glazed cabin below, between the lanes in and out: x0, x1, z0, z1 of the roof, then of the cabin. */
export const LODGE = [[44.5, 52.4, -20, 3, 45, 52, -12.9, -6.2], [46.5, 54.5, 165.3, 181.4, 47.4, 53.6, 168, 176]] as const
/** Planted walls along the north road; the gaps are the lanes of the gate. */
export const FRONT: readonly (readonly P[])[] = [[[-17, -17.6], [0, -25.6], [20, -33.2], [36, -40.4]], [[65, -48.6], [100, -51.6]]]
/** Island before the gate with a figure on a plinth. */
export const STATUE: P = [47.7, -39]
const OVALS: readonly (readonly [Frame, P])[] = [[T1, [22.6, -14]], [T2, [-32.7, 22]]]
export const LAMPS: readonly P[] = [[XM + 1.6, 33.5], [XM + 1.6, 71], [XM + 1.6, 101], [XM + 1.6, 139], [34, 52], [70, 86], [34, 120], [70, 26]]
const t1 = (f: (m: Mesher, ctx: Ctx) => void): Piece => (m, ctx) => inFrame(m, T1, () => f(m, ctx)), WHITE = 0xecece8

const lawns = (k: number) => t1((m, ctx) => BEDS.forEach((b, i) => {
  if (i % 2 !== k) return; m.look({ tex: TEX.paver_zigzag, col: 0xffffff, rough: 0.9 }); b.out.forEach((p, j) => { const n = (j + 1) % b.out.length; sheet(m, ctx, T1, [p, b.out[n], b.inn[n], b.inn[j]], 3, 0.012) })
  m.look({ tex: TEX.lawn, col: 0xffffff, rough: 0.95 }); sheet(m, ctx, T1, b.inn, 3, 0.018)
}))
const stones = t1((m, ctx) => {
  for (const [a, b] of BENCH) on(m, a, b, L => { const n = Math.floor(L / 2.4); for (let i = 0; i < n; i++) { const x = (i + 0.5) * L / n, g = gnd(ctx, T1, a[0] + (b[0] - a[0]) * x / L, a[1] + (b[1] - a[1]) * x / L); m.look({ tex: TEX.granite_clad, col: i & 1 ? 0x2c2d30 : 0xe3e1da, rough: 0.45 }); m.push().move(x, 0, 0).turn(i & 1 ? 14 : -14); m.box(0, g - 0.3, 0, L / n + 0.12, 0.75, 0.55, 'b'); m.pop() } })
  for (const [a, b, c] of WEDGE) { const y = [a, b, c].map(p => gnd(ctx, T1, p[0], p[1])), lo = Math.min(...y) - 0.3, q = [[a[0], y[0] + 0.12, a[1]], [b[0], y[1] + 0.5, b[1]], [c[0], y[2] + 1.7, c[1]]] as const; m.look({ tex: TEX.granite_clad, col: 0x35373b, rough: 0.5 }); const cw = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0, o = cw ? [q[0], q[2], q[1]] : q; const v = o.map(p => p as [number, number, number]), e = [v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], f = [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]], nx = e[1] * f[2] - e[2] * f[1], ny = e[2] * f[0] - e[0] * f[2], nz = e[0] * f[1] - e[1] * f[0], l = Math.hypot(nx, ny, nz) || 1, ids = v.map(p => m.v(p[0], p[1], p[2], nx / l, ny / l, nz / l, p[0], p[2])); m.tri(ids[0], ids[1], ids[2]); for (let i = 0; i < 3; i++) { const p = v[i], r = v[(i + 1) % 3]; m.quad([p[0], lo, p[2]], [r[0], lo, r[2]], [r[0], r[1], r[2]], [p[0], p[1], p[2]]) } }
  // tents: four posts, a membrane drawn up to a point in the middle, seen from both sides
  for (const [x, z] of TENTS) { const g = gnd(ctx, T1, x, z), R = 2.4, C: P[] = [[-R, -R], [R, -R], [R, R], [-R, R]]; m.look({ col: 0x9aa0a2, rough: 0.4, metal: 0.6 }); for (const c of C) m.box(x + c[0], g - 0.2, z + c[1], 0.08, 2.8, 0.08, 'bt'); m.look({ tex: TEX.fabric, col: 0xf2f1ec, rough: 0.8 })
    for (let i = 0; i < 4; i++) { const a = C[i], b = C[(i + 1) % 4], A = [x + a[0], g + 2.6, z + a[1]] as const, B = [x + b[0], g + 2.6, z + b[1]] as const, D = [x + b[0] * 0.3, g + 3.2, z + b[1] * 0.3] as const, E = [x + a[0] * 0.3, g + 3.2, z + a[1] * 0.3] as const, T = [x, g + 4.3, z] as const; m.quad(B, A, E, D).quad(A, B, D, E).quad(D, E, T, T).quad(E, D, T, T) } }
})
/** Flat white roof on posts with a cabin of glass; in the massing the roof alone. */
const lodge = (m: Mesher, ctx: Ctx, q: typeof LODGE[number]) => {
  const [x0, x1, z0, z1, a, b, c, d] = q, g = gnd(ctx, T1, (x0 + x1) / 2, (c + d) / 2), y = Math.max(g, gnd(ctx, T1, x0, z0), gnd(ctx, T1, x0, z1)) + 3.6
  m.look({ tex: near() ? TEX.acp_panel : 0, col: WHITE, rough: 0.5, age: 0.3 }).box((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, 0.55, z1 - z0, near() ? '' : 'b'); if (!near()) return
  m.look({ col: 0xb9bdbe, rough: 0.4, metal: 0.5 }); for (const x of [x0 + 0.5, x1 - 0.5]) for (const z of [z0 + 0.8, (z0 + z1) / 2, z1 - 0.8]) { const h = gnd(ctx, T1, x, z) - 0.4; m.box(x, h, z, 0.24, y - h, 0.24, 'bt') }
  const w: P[] = [[a, c], [b, c], [b, d], [a, d]]; for (let i = 0; i < 4; i++) on(m, w[(i + 1) % 4], w[i], L => { m.look({ tex: TEX.granite_clad, col: 0x8d8f90, rough: 0.6 }); face(m, 0, L, g - 0.8, g + 0.9); m.glass(0x6fa3a2, 0.3, 0.95, 31 + i, { spandrel: 0, joints: 2, rooms: ROOMS.lobby }); face(m, 0, L, g + 0.9, y, 0, 0, 0, Math.round(L / 1.5), 0.98) })
  m.look({ col: 0xfff1d2, glow: 0.9, age: 0 }); for (const z of [z0 + 2.5, z1 - 2.5]) m.box((x0 + x1) / 2, y - 0.06, z, 1.2, 0.05, 0.3, 't')
}
const lodges = t1((m, ctx) => { for (const q of LODGE) lodge(m, ctx, q) })
const gates = t1((m, ctx) => {
  const { x0, x1, z, posts } = BEAM, y = Math.max(...posts.map(x => gnd(ctx, T1, x, z))) + 5.4; m.look({ tex: TEX.acp_panel, col: WHITE, rough: 0.5, age: 0.3 }).box((x0 + x1) / 2, y, z, x1 - x0, 1.3, 1.6); for (const x of posts) { const g = gnd(ctx, T1, x, z) - 0.5; m.box(x, g, z, 0.7, y - g, 0.9, 'bt') }
  m.look({ col: 0x34383c, rough: 0.4, metal: 0.4 }); on(m, [x1, z - 0.8], [x0, z - 0.8], L => { words(m, 'Meenakshi Tech Park', L / 2 - 9, y + 0.35, 0.02, 0.8, { d: 0.08 }) })
  // barriers stand open; yellow and black blocks beside the lanes
  for (const [x, w, s] of [[44, -9, 1], [57.6, -9, -1], [45, 170, 1], [56, 170, -1]] as const) { const g = gnd(ctx, T1, x, w); m.look({ col: 0xe0a51f, rough: 0.5 }).box(x, g - 0.2, w, 0.35, 1.25, 0.35, 'b'); for (let i = 0; i < 6; i++) { m.look({ col: i & 1 ? 0xc9282a : 0xf0f0ec, rough: 0.5 }); m.bar([x - s * (0.1 + i * 0.09), g + 1 + i * 0.6, w], [x - s * (0.1 + (i + 1) * 0.09), g + 1 + (i + 1) * 0.6, w], 0.09, 0.05, 4) } }
  for (const x of [43.6, 58.2]) for (let i = 0; i < 24; i++) { const w = -20 + i; m.look({ tex: TEX.kerb_paint, col: i & 1 ? 0x1f1f1f : 0xe2b01e, rough: 0.8 }).box(x, gnd(ctx, T1, x, w) - 0.2, w, 0.22, 0.38, 1, i === 0 ? 'bs' : i === 23 ? 'bn' : 'bns') }
  // island with a figure
  const [a, b] = STATUE, g = gnd(ctx, T1, a, b); m.look({ tex: TEX.granite_clad, col: 0xb9b5ab, rough: 0.7 }).lathe(a, g - 0.4, b, [[3, 0], [3, 0.75], [2.7, 0.75], [2.7, 0.6]], 16); m.look({ tex: TEX.lawn, col: 0xffffff, rough: 0.95 }).lathe(a, g + 0.2, b, [[2.7, 0], [1, 0.12]], 16); m.look({ tex: TEX.granite_clad, col: 0x4a4b4e, rough: 0.5 }).box(a, g, b, 1.3, 1.7, 1.3, 'b')
  m.look({ col: 0x6d5a3a, rough: 0.45, metal: 0.7 }).lathe(a, g + 1.7, b, [[0.42, 0], [0.34, 0.5], [0.3, 1], [0.38, 1.4], [0.3, 1.65], [0.1, 1.72], [0.17, 1.86], [0.16, 2.05], [0.02, 2.15]], 10); m.bar([a - 0.3, g + 3, b], [a - 0.75, g + 2.5, b - 0.3], 0.09, 0.07, 6); m.bar([a + 0.3, g + 3, b], [a + 0.65, g + 3.5, b - 0.25], 0.09, 0.07, 6)
})
const edges: Piece = (m, ctx) => {
  inFrame(m, T1, () => {
    for (const l of FRONT) for (let i = 0; i + 1 < l.length; i++) on(m, l[i], l[i + 1], L => {
      const n = Math.ceil(L / 4); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, p: P = [l[i][0] + (l[i + 1][0] - l[i][0]) * t, l[i][1] + (l[i + 1][1] - l[i][1]) * t], g = gnd(ctx, T1, p[0], p[1]), x = t * L, w = L / n + 0.02; m.look({ tex: TEX.granite_clad, col: 0xc9c5bb, rough: 0.7, age: 0.3 }).box(x, g - 0.6, 0, w, 1.5, 0.35, 'b').box(x, g - 0.6, 2, w, 1.2, 0.3, 'b'); m.look({ tex: TEX.soil_red, col: 0xffffff, rough: 0.95 }).box(x, g, 1, w, 0.5, 1.7, 'bnsew') }
    })
    for (const [x, z] of LAMPS) { const g = gnd(ctx, T1, x, z); m.look({ col: 0x2d3134, rough: 0.5, metal: 0.5 }).bar([x, g - 0.2, z], [x, g + 3.7, z], 0.07, 0.05, 6).box(x, g + 3.95, z, 0.5, 0.07, 0.5); m.look({ col: 0xfff1d2, glow: 1, age: 0 }).box(x, g + 3.7, z, 0.34, 0.25, 0.34, 'bt') }
  })
  // oval white canopies on two posts
  for (const [f, [x, z]] of OVALS) inFrame(m, f, () => { const g = gnd(ctx, f, x, z), n = 20, e = (k: number): P[] => Array.from({ length: n }, (_, i) => { const a = -i / n * Math.PI * 2; return [x + Math.cos(a) * 2.9 * k, z + Math.sin(a) * 5.2 * k] as P }), o = e(1), c = [...o, o[0]]; m.look({ col: WHITE, rough: 0.45, age: 0.25 }).cap(e(1), g + 4.1); m.cap(e(1), g + 3.7, false); m.wall(c, g + 3.7, g + 4.1); m.look({ col: 0xb9bdbe, rough: 0.4, metal: 0.5 }); for (const d of [-2.4, 2.4]) { const h = gnd(ctx, f, x, z + d) - 0.4; m.box(x, h, z + d, 0.4, g + 3.7 - h, 0.4, 'bt') } })
}
/** Louvred screens and slate strips along the drive at the foot of tower 1. */
const drive = t1((m, ctx) => { m.look({ tex: TEX.granite_clad, col: 0x39434e, rough: 0.6 }); for (let i = 0; i < 9; i++) sheet(m, ctx, T1, [[30.4, 24 + i * 14], [32.4, 24 + i * 14], [32.4, 31 + i * 14], [30.4, 31 + i * 14]], 6, 0.02); m.look({ tex: PATTERN.slats, pitch: 0.18, fill: 0.55, col: 0x6b7074, rough: 0.6 }, BUCKET.CUT); for (const q of LODGE) { const g = gnd(ctx, T1, q[4], q[7]), z = q[7] + 1.6; for (const s of [1, -1]) on(m, s > 0 ? [q[4], z] : [q[5], z], s > 0 ? [q[5], z] : [q[4], z], L => face(m, 0, L, g, g + 1.9)) } })
/** The oval canopies in world metres, for the walls. */
export const OVALPOSTS = OVALS.flatMap(([f, [x, z]]) => [-2.4, 2.4].map(d => [f, [x, z + d]] as const))
export const SITE: readonly Piece[] = [lodges, gates, lawns(0), lawns(1), stones, edges, drive], SITEFAR: readonly Piece[] = [lodges]
