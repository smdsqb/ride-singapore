import { Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { skin, mix, on, band, bench, coast, type Edge, gardenLamp, type Gr, grid, hedge, level, off, type P, pitching, rnd, rubble, shoreBand } from './kit'
/**
 * North shore: even stone pitching with pale ribs every 13 m (jetty photo solved against the houseboat: ribs at x 807, 822, 834, 848 ... 904), clipped yellow
 * hedge in blocks, earth walk, slim white lamps, the stepped landing with the two white hearts at x 857 and the mouth of the drain from the north at x 803 to 807.
 */
const ROUGH: P[] = [[615, 303], [616, 286], [618, 271], [628, 261], [640, 251], [647, 239], [650, 227], [659, 218], [680, 218], [708, 222], [747, 228], [787, 233], [814, 238], [826, 239.5], [847, 235], [885, 227], [903, 224.5], [912, 227], [917, 234], [918, 262], [917, 300], [916, 330], [915, 358]]
let kept: { g: Gr; C: Edge[] } | null = null
export const line = (g: Gr) => (kept?.g === g ? kept : kept = { g, C: coast(g, ROUGH, 1.4, 12) }).C
const cut = (C: Edge[], f: (e: Edge) => boolean) => C.filter(f)
const NW = (e: Edge) => e.x < 662 && e.z < 312, MAIN = (e: Edge) => e.x > 657 && e.z < 246 && e.x < 912.5, SIDE = (e: Edge) => e.x > 908 && e.z > 229
export const DRAIN: P = [805, 237], ARCH = 857
const gap = (e: Edge) => MAIN(e) && Math.abs(e.x - DRAIN[0]) > 3.1 && Math.abs(e.x - ARCH) > 3
const piece = (m: Mesher, g: Gr, f: (e: Edge) => boolean, wide: number, cells: number) => { const C = cut(line(g), f); if (C.length > 2) pitching(m, g, C, { wide, rib: 13, ribCol: 0xd9d4c6, col: 0xbdb6a6, cells, ribW: 0.45 }) }
export const nw = (m: Mesher, g: Gr) => piece(m, g, NW, 5.6, 4)
/** Parts of the long side between x0 and x1. */
export const main = (m: Mesher, g: Gr, x0: number, x1: number) => { for (const [a, b] of [[Math.max(x0, 657), Math.min(x1, DRAIN[0] - 3.1)], [Math.max(x0, DRAIN[0] + 3.1), Math.min(x1, ARCH - 3)], [Math.max(x0, ARCH + 3), Math.min(x1, 912.5)]]) if (b - a > 3) piece(m, g, e => gap(e) && e.x >= a - 0.8 && e.x <= b + 0.8, 3.6, 4) }
export const side = (m: Mesher, g: Gr) => piece(m, g, SIDE, 3.2, 3)
export function toe(m: Mesher, g: Gr) { rubble(m, g, cut(line(g), e => !(Math.abs(e.x - ARCH) < 3 && MAIN(e))).map(e => off(e, -0.05)), { every: 1.8, wide: 1, r: 0.32, seed: 51, col: 0xa69e8d }) }
export function walkway(m: Mesher, g: Gr, a: number, b: number) {
  const C = line(g), D = C.slice(Math.floor(a * (C.length - 1)), Math.ceil(b * (C.length - 1)) + 1), in0 = (e: Edge) => NW(e) ? 8.6 : 6; m.look({ tex: TEX.dust_gravel, col: 0xc6ab84, rough: 0.98 }); grid(m, D.map(e => [3.3, 3, 1.5, 0, -0.3].map((o, j): V3 => { const p = off(e, in0(e) + o); return [p[0], skin(g, ...p) + (j % 4 ? 0 : -0.06), p[1]] })), { uv: (i, j) => [j, D[i].d] })
  m.look({ tex: TEX.concrete, col: 0xc9c4b6 }); for (const o of [0, 3.1]) { let p = D.map(e => off(e, in0(e) + o)); for (let k = 0; k < 5; k++) p = p.map((q, i): P => i && i < p.length - 1 ? [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4] : q); m.sweep(p.filter((_, i) => i % 2 === 0 || i === p.length - 1).map((q): V3 => [q[0], g.base(...q), q[1]]), [[-0.07, -0.1], [-0.07, 0.15], [0.07, 0.15], [0.07, -0.1]], false) }
}
/** Clipped hedge in blocks of 8 to 16 m with short gaps, as in the jetty photo. */
export function hedges(m: Mesher, g: Gr, a: number, b: number) {
  const C = line(g), i0 = Math.floor(a * (C.length - 1)), i1 = Math.ceil(b * (C.length - 1)), D = C.slice(i0, i1 + 1), d0 = D[0].d, blocks: P[] = []; let d = d0 + 1; for (let k = i0; d < D[D.length - 1].d - 4; k++) { const l = 8 + 9 * rnd(k * 3 + i0), e = Math.min(D[D.length - 1].d - 0.5, d + l); blocks.push([d - d0, e - d0]); d = e + 1.2 + 1.8 * rnd(k * 5 + 2) }
  const free = (e: Edge) => !MAIN(e) || (Math.abs(e.x - ARCH) > 5 && Math.abs(e.x - DRAIN[0]) > 4), P0 = D.map(e => off(e, (NW(e) ? 6.9 : 4.7))), S = walkLen(P0), L = S[S.length - 1], k = L / (D[D.length - 1].d - d0)
  const ok = blocks.map(([p, q]): P => [p * k, q * k]).filter(([p, q]) => { const at = (t: number) => D[Math.min(D.length - 1, Math.round(t / L * (D.length - 1)))]; return free(at(p)) && free(at(q)) && free(at((p + q) / 2)) }); hedge(m, g, P0, { h: 1.1, w: 1.3, col: 0xb3ab2f, blocks: ok, seed: i0 + 3, step: 3.4, lean: true }); return [P0, ok] as const
}
const walkLen = (p: readonly P[]) => { const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return s }
/** Lamps behind the hedge: every second rib on the long side, every third round the corners. */
export const lampSpots = (g: Gr): P[] => { const C = line(g), o: P[] = []; let last = -99; for (const e of C) { if (e.d - last < (MAIN(e) ? 26 : 33)) continue; if (MAIN(e) && Math.abs(e.x - ARCH) < 4) continue; last = e.d; o.push(off(e, NW(e) ? 12.4 : 9.6)) } return o }
export function lampsOf(m: Mesher, g: Gr) { for (const p of lampSpots(g)) gardenLamp(m, p[0], g.base(...p), p[1], 4.5) }
export function benches(m: Mesher, g: Gr) { const C = line(g); for (let i = 18; i < C.length - 10; i += 27) { const e = C[i], p = off(e, NW(e) ? 12.2 : 9.7); if (MAIN(e) && Math.abs(e.x - ARCH) < 6) continue; bench(m, p[0], g.base(...p), p[1], Math.atan2(-e.nx, e.nz) * 180 / Math.PI) } }
/** Stepped landing between two cheek walls and the double heart of white tube behind it. */
export function landing(m: Mesher, g: Gr) {
  const C = line(g), e = C.filter(MAIN).reduce((a, b) => Math.abs(b.x - ARCH) < Math.abs(a.x - ARCH) ? b : a), Y = level(g), top = off(e, 4.4), y1 = g.base(...top) + 0.12, n = 9, tx = -e.nz, tz = e.nx, at = (u: number, o: number, y: number): V3 => [e.x + e.nx * o - tx * u, y, e.z + e.nz * o - tz * u]
  const up = (i: number): number => { if (i < 0) return Y - 0.5; let h = Y - 0.35 + (y1 - Y + 0.35) * (i + 1) / n; for (let k = 0; k <= i; k++) for (const u of [-2.5, 0, 2.5]) for (const f of [0, 1]) { const q = at(u, -0.7 + 5.1 * (k + f) / n, 0); h = Math.max(h, g.base(q[0], q[2]) + 0.05) } return h } // never under the ground
  // u runs along the shore, o inland; seen from the lake the steps climb away
  m.look({ tex: TEX.concrete, col: 0xc4bfb1, age: 0.8 }); for (let i = 0; i < n; i++) { const o0 = -0.7 + 5.1 * i / n, o1 = -0.7 + 5.1 * (i + 1) / n, a = up(i - 1), b = up(i); m.quad(at(2.6, o0, a), at(-2.6, o0, a), at(-2.6, o0, b), at(2.6, o0, b)).quad(at(2.6, o0, b), at(-2.6, o0, b), at(-2.6, o1, b), at(2.6, o1, b)) }
  m.look({ tex: TEX.concrete, col: 0xd3cec0 }); for (const s of [1, -1]) { const u = s * 2.8, w = 0.2, P: [number, number][] = [[-0.8, up(0) + 0.12], [4.4, up(n - 1) + 0.2]]; const [o0, a] = P[0], [o1, b] = P[1]; m.quad(at(u + w, o0, a), at(u - w, o0, a), at(u - w, o1, b), at(u + w, o1, b)).quad(at(u + w, o0, Y - 1), at(u - w, o0, Y - 1), at(u - w, o0, a), at(u + w, o0, a)).quad(at(u - w, o0, Y - 1), at(u - w, o1, Y - 1), at(u - w, o1, b), at(u - w, o0, a)).quad(at(u + w, o1, Y - 1), at(u + w, o0, Y - 1), at(u + w, o0, a), at(u + w, o1, b)) }
  m.look({ col: 0xf3f3ee, rough: 0.4, glow: 0.35 }); for (const c of [-1.85, 1.85]) { let p: V3 | null = null; for (let k = 0; k <= 22; k++) { const t = k / 22 * Math.PI, u = c + 1.75 * Math.cos(t) * -1, h = 2.15 * Math.sin(t) ** 0.75 + (Math.abs(k - 11) < 5 ? -0.24 * (1 - Math.abs(k - 11) / 5) : 0), q = at(u, 5.6, y1 + h); if (p) m.bar(p, q, 0.045, 0.045, 6); p = q } m.bar(at(c, 5.6, y1), at(c, 5.6, y1 + 1.9), 0.03, 0.03, 5) }
  m.look({ tex: TEX.concrete, col: 0xbdb7a8 }); for (const u of [-3.6, 0, 3.6]) { const q = at(u, 5.6, y1); m.box(q[0], y1 - 0.4, q[2], 0.4, 0.52, 0.4) }
}
/** Mouth of the drain that comes from the north (mapped as a stream at x 807 to 812): headwall with two openings, coping of the side walls, dark bottom. */
export function drain(m: Mesher, g: Gr) {
  const Y = level(g), C = line(g).filter(MAIN).reduce((a, b) => Math.abs(b.x - DRAIN[0]) < Math.abs(a.x - DRAIN[0]) ? b : a), z0 = C.z - 0.4, x = DRAIN[0], top = 0.75; m.look({ tex: TEX.concrete, col: 0xa9a598, age: 0.95 }); m.box(x, Y - 1, z0 - 0.3, 6.6, top - Y + 1, 0.6)
  for (const s of [-1, 1]) { m.look({ col: 0x15171a, rough: 0.9 }).quad([x + s * 1.45 - 1.15, Y - 0.2, z0 + 0.012], [x + s * 1.45 + 1.15, Y - 0.2, z0 + 0.012], [x + s * 1.45 + 1.15, Y + 1.25, z0 + 0.012], [x + s * 1.45 - 1.15, Y + 1.25, z0 + 0.012]); m.look({ tex: TEX.plaster_stained, col: 0x5c5a4c, age: 1 }).quad([x + s * 1.45 - 0.9, Y - 0.3, z0 + 0.02], [x + s * 1.45 + 0.9, Y - 0.3, z0 + 0.02], [x + s * 1.45 + 0.8, Y + 0.12, z0 + 0.02], [x + s * 1.45 - 0.8, Y + 0.12, z0 + 0.02])
    m.look({ tex: TEX.concrete, col: 0xb3aea1, age: 0.9 }); m.push().move(x + s * 3.3, 0, z0).turn(s * -24); m.box(0, Y - 1, 1.9, 0.35, 1.9, 4); m.pop() }
  const N: P[] = [[805.5, z0 - 1], [806.5, 215], [807.5, 195], [808.2, 176]]; for (const s of [-1, 1]) { m.look({ tex: TEX.concrete, col: 0xcfcabd, age: 0.7 }); m.sweep(N.map((p): V3 => [p[0] + s * 2.6, g.base(p[0], p[1]), p[1]]), [[-0.18, -0.3], [-0.18, 0.55], [0.18, 0.55], [0.18, -0.3]], false) } m.look({ tex: TEX.leaf_litter, col: 0x3c3d2e, rough: 0.35 }); band(m, g, N, [-2.45, 0, 2.45], 0, 2)
}
/** From across the lake: grey stone with pale ribs, hedge in blocks with gaps, yellow above and green below as in the jetty photo. */
export function far(m: Mesher, g: Gr) {
  const C = line(g), D = C.filter((e, i) => i % 6 === 0 || i === C.length - 1), low = level(g); m.look({ tex: TEX.stone_rubble, col: 0x9f9889, rough: 0.95 }); grid(m, D.map(e => [NW(e) ? 5.6 : 3.6, 1.6, -0.2, -1.6].map((o, j): V3 => { const p = off(e, o); return [p[0], Math.max(g.base(...p) + [0.1, 0.35, 0.3, 0][j], j < 3 ? low + [0.9, 0.35, -0.1][j] : -9), p[1]] })))
  m.look({ col: 0xd9d4c6, rough: 0.9 }); let last = -99; for (const e of C) { if (e.d - last < 13) continue; last = e.d; const w = 0.22, a = off(e, NW(e) ? 5.7 : 3.7), b = off(e, 0), y0 = Math.max(g.base(...a) + 0.25, low + 1.1), y1 = low + 0.2, X = -e.nz * w, Z = e.nx * w; m.quad([a[0] + X, y0, a[1] + Z], [a[0] - X, y0, a[1] - Z], [b[0] - X, y1, b[1] - Z], [b[0] + X, y1, b[1] + Z]) }
  for (let i = 0, k = 0; i + 6 < C.length; k++) { const n = 6 + Math.floor(6 * rnd(k * 3)), e = C[i], f = C[Math.min(C.length - 1, i + n)], o = (q: Edge) => off(q, NW(q) ? 6.9 : 4.7), p = o(e), q = o(f), x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2, L = Math.hypot(q[0] - p[0], q[1] - p[1]), y = Math.min(g.base(...p), g.base(...q)); on(m, x, y, z, Math.atan2(q[0] - p[0], -(q[1] - p[1])) * 180 / Math.PI, () => { m.look({ tex: TEX.lawn, tri: true, col: 0x4d5f2c }).box(0, -0.2, 0, 1.1, 0.75, L, 'bt'); m.look({ tex: TEX.lawn, tri: true, col: mix(0xa8a238, 0x7f8a3a, rnd(k * 7)) }).box(0, 0.55, 0, 1.15, 0.55, L, 'b') }); i += n + 1 + (rnd(k) > 0.5 ? 1 : 0) }
}
