import type { Mesher, V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { hull } from './boats'
import { skin, band, bench, coast, ease, type Edge, type Gr, grid, hedge, level, mast, mix, noise, off, on, type P, pitching, rnd, rubble, shoreBand, stone, walk } from './kit'
/**
 * West bank south of the bridge: stone pitching with dark ribs every 10 m (triangulated from the two aerials: the ribs stand 10.0 to 10.4 m apart), clipped hedge,
 * earth promenade, flood mast at (591, 812), white cabin at (582, 795), pale stone slope under the bridge ramp, and the island with the red roof and its causeway.
 */
const ROUGH: P[] = [[531, 838], [545, 841], [560, 843], [571, 840], [582, 833], [592, 820], [602, 807], [611, 790], [619, 773], [624, 764]]
export const line = (g: Gr) => coast(g, ROUGH, 1.5)
/** Metres inland of the water line where things lie; the stone is `wide` and the way behind it follows the live ground. */
const WIDE = 9.5, WAY: P = [11.6, 16.8]
const part = (C: Edge[], a: number, b: number) => C.slice(Math.floor(a * (C.length - 1)), Math.ceil(b * (C.length - 1)) + 1)
// ribs of two pale strips with a dark groove between: seen in the owner's picture 30 on the same bank north of the bridge
export const stoneA = (m: Mesher, g: Gr) => pitching(m, g, part(line(g), 0, 0.5), { wide: WIDE, rib: 10.2, ribW: 0.55, ribCol: 0x9b9486, col: 0xc6c1b2, cells: 6 })
export const stoneB = (m: Mesher, g: Gr) => pitching(m, g, part(line(g), 0.5, 1), { wide: WIDE, rib: 10.2, ribW: 0.55, ribCol: 0x9b9486, col: 0xc6c1b2, cells: 6 })
export function foot(m: Mesher, g: Gr) { // ragged foot at the water: loose stones; the weeds between them are planted
  const C = line(g), p = C.map(e => off(e, -0.25)); rubble(m, g, p, { every: 0.5, wide: 2.3, r: 0.32, seed: 3, col: 0xa8a08d })}
export function way(m: Mesher, g: Gr) {
  const A = line(g), C = A.filter((_, i) => i % 2 === 0 || i === A.length - 1); m.look({ tex: TEX.soil_red, col: 0xc29a6b, rough: 0.98, age: 0.5 }); shoreBand(m, g, C, [WAY[1] + 0.5, WAY[1], 14.2, WAY[0], WAY[0] - 0.4], [-0.06, 0, 0.004, 0, -0.06]); m.look({ tex: TEX.dust_gravel, col: 0xcdb48c, rough: 0.98 }); shoreBand(m, g, C, [15.6, 14.2, 12.8], 0.012)
  m.look({ tex: TEX.concrete, col: 0xbdb8aa }); for (const o of [WAY[0] - 0.4, WAY[1] + 0.4]) m.sweep(C.map((e): V3 => { const p = off(e, o); return [p[0], g.base(...p), p[1]] }), [[-0.08, -0.1], [-0.08, 0.16], [0.08, 0.16], [0.08, -0.1]], false)
}
export const hedges = (g: Gr) => { const C = line(g), L = C[C.length - 1].d, at = (o: number) => C.map(e => off(e, o)); return [{ p: at(10.4), h: 0.8, w: 1.25, col: 0x9b9e33, blocks: [[4, L * 0.24], [L * 0.26, L * 0.5], [L * 0.53, L * 0.82], [L * 0.85, L * 0.99]] as P[], seed: 5 }, { p: at(18.4), h: 0.7, w: 0.75, col: 0x4f6a2c, blocks: [[L * 0.3, L * 0.55], [L * 0.6, L * 0.72], [L * 0.76, L * 0.98]] as P[], seed: 9 }] }
export function green(m: Mesher, g: Gr) {
  const C = line(g); for (const h of hedges(g)) hedge(m, g, h.p, { ...h, step: 4.4, lean: true })
  for (const k of [0.22, 0.45, 0.66, 0.88]) { const e = C[Math.round(k * (C.length - 1))], p = off(e, 17.4); bench(m, p[0], g.base(...p), p[1], Math.atan2(-e.nx, e.nz) * 180 / Math.PI) }
}
export const MAST: P = [589, 810], CABIN: P = [578, 792]
export function works(m: Mesher, g: Gr) {
  mast(m, MAST[0], g.base(...MAST), MAST[1], 17, 8, 110); const [x, z] = CABIN, y = g.base(x, z)
  on(m, x, y, z, 120, () => { m.look({ tex: TEX.plaster_clean, col: 0xe6e5de, age: 0.7 }).box(0, -0.4, 0, 2.4, 2.75, 2, 'bt'); m.look({ tex: TEX.corrugated, col: 0x9aa2a4 }).box(0, 2.35, 0, 2.8, 0.09, 2.5, ''); m.look({ col: 0x3b4246, rough: 0.3 }).box(0, 1, -1.01, 1.1, 0.85, 0.04).box(1.21, 1, 0, 0.04, 0.85, 0.9); m.look({ col: 0x6b7f8c, rough: 0.6 }).box(-1.21, 0, 0, 0.04, 2, 0.8) })
  // old push cart with a red cover beside the way, as both aerials show a red thing 3 m long here. guess: what it is
  const q: P = [585.5, 801]; on(m, q[0], g.base(...q), q[1], 35, () => { m.look({ tex: TEX.plywood, col: 0x6e5a45 }).box(0, 0.72, 0, 1.15, 0.12, 2.3, ''); m.look({ tex: TEX.tarpaulin, col: 0xb0322c }).box(0, 0.84, 0, 1.05, 0.55, 2.1); m.look({ col: 0x2a2a2a, rough: 0.8 }); for (const X of [-0.6, 0.6]) for (const Z of [-0.75, 0.75]) { m.push().move(X, 0.36, Z).roll(90); m.lathe(0, -0.03, 0, [[0.3, 0], [0.36, 0], [0.36, 0.06], [0.3, 0.06]], 12); m.pop() } })
}
/** Pale rubble slope between the way and the ramp of the bridge, with bushes growing through it. */
export function upper(m: Mesher, g: Gr) {
  const p: P[] = [[589, 791], [593.5, 775], [597, 763], [603, 753], [610, 744], [618, 737]], W = walk(p, 1.6), n = 6; const R = W.map(([x, z, dx, dz], i) => Array.from({ length: n + 1 }, (_, j): V3 => { const o = -4.2 + 8.4 * j / n * (0.7 + 0.3 * Math.sin(i / (W.length - 1) * 3.14)), X = x - dz * o, Z = z + dx * o; return [X, skin(g, X, Z) + (j % n && i % (W.length - 1) ? 0.012 * rnd(i * 9 + j) : -0.06), Z] }))
  grid(m, R, { look: (i, j) => { const q = rnd(i * 5 + j * 11); m.look({ tex: TEX.stone_rubble, col: mix(0xcac3b2, q > 0.5 ? 0xdcd5c4 : 0x9a9283, Math.abs(q - 0.5)), rough: 0.95, bump: 1 }) }, uv: (i, j) => [j * 1.1, i * 1.28] }); rubble(m, g, p, { every: 1.25, wide: 8.5, r: 0.38, seed: 17, col: 0xbdb6a6 })
}
/**
 * The island lies in open water on the mapped shore line, so it brings its own ground: a steep hump with a stone edge. Outline, heights and pavilion are triangulated from the aerials (three pairs of pictures; 1 to 2 m):
 * the tip of the roof stands 9.7 to 11.3 m above the lake, the hump under it 4.6 m, a red path runs along the south side 2.8 m above the water.
 */
export const ISLE = { x: 651, z: 750.5, a: 18.5, b: 8.2, h: 60 }, GAZEBO: P = [654.4, 746.1], HUMP = 4.6
const [AX, AZ] = [Math.sin(ISLE.h * Math.PI / 180), Math.cos(ISLE.h * Math.PI / 180)]
const isle = (u: number, v: number): P => [ISLE.x + AX * u * ISLE.a + AZ * v * ISLE.b, ISLE.z - AZ * u * ISLE.a + AX * v * ISLE.b]
export const RIM = Array.from({ length: 33 }, (_, i): P => { const t = i / 32 * Math.PI * 2, k = 1 + 0.1 * Math.sin(t * 3 + 1) + 0.07 * Math.sin(t * 5) + 0.28 * Math.exp(-(((t - 2.32) / 0.34) ** 2)); return isle(Math.cos(t) * k, Math.sin(t) * k) }) // the last term: the south-west corner reaches 3 m further out
/** Height over the water by metres inland of the rim, on the south side and on the others. */
const SOUTH: P[] = [[0, 0.1], [1.4, 1.3], [2.8, 2.55], [4.4, 2.8], [6, 3.5], [7.5, 4.2], [9, 4.4]], NORTH: P[] = [[0, 0.1], [1.5, 1.9], [3, 3.4], [4.5, 4], [6, 4.4], [9, 4.5]]
const slope = (l: P[], d: number) => { let i = 1; while (i < l.length - 1 && l[i][0] < d) i++; const a = l[i - 1], b = l[i]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (d - a[0]) / (b[0] - a[0]))) }
const inland = (x: number, z: number) => { let d = 1e9; for (let i = 1; i < RIM.length; i++) { const [ax, az] = RIM[i - 1], bx = RIM[i][0] - ax, bz = RIM[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz))); d = Math.min(d, Math.hypot(x - ax - bx * t, z - az - bz * t)) } return d }
/** 1 on the south side of the island, 0 on the north side. */
const sunny = (x: number, z: number) => ease(-0.3, 0.45, ((x - ISLE.x) * AZ + (z - ISLE.z) * AX) / ISLE.b)
/** Height of the island over the water at a point inside its rim; where the causeway lands it is a level shoulder. */
export const rise = (x: number, z: number) => { const d = inland(x, z), s = sunny(x, z), q = slope(SOUTH, d) * s + slope(NORTH, d) * (1 - s), h = q + Math.max(0, SLAB.over - 0.06 - q) * (1 - ease(1.2, 3.6, Math.hypot(x - SLAB.b[0], z - SLAB.b[1]))); return h + (HUMP - h) * (1 - ease(2.5, 5, Math.hypot(x - GAZEBO[0], z - GAZEBO[1]))) }
/** Stones round the island: one of every five is seen from far. */
const rim = (m: Mesher, g: Gr, k0: number, k1: number) => { const Y = level(g); RIM.forEach((p, i) => { for (let k = k0; k < k1; k++) { if (!k && (i % 2 === 1) === (k1 < 2)) continue; // of the big ones every second is seen from far, the others come with the small ones
    const s = i * 7 + k * 3.3, f = 0.9 + 0.14 * rnd(s), x = ISLE.x + (p[0] - ISLE.x) * f + (rnd(s + 1) - 0.5) * 1.2, z = ISLE.z + (p[1] - ISLE.z) * f + (rnd(s + 2) - 0.5) * 1.2; if (Math.hypot(x - SLAB.b[0] + 1, z - SLAB.b[1] + 0.7) < 2.4) continue; stone(m, x, Y + 0.02 + (f < 1 ? rise(x, z) * 0.92 : 0), z, k ? [0.18, 0.28, 0.4, 0.55][Math.floor(4 * rnd(s + 4) ** 1.3)] : 0.5 + 0.35 * rnd(s + 4), s, 0xb0a896, Y + 0.13) } }) }
export const stones = (m: Mesher, g: Gr) => rim(m, g, 0, 5)
export function island(m: Mesher, g: Gr) {
  const Y = level(g), K = [1.08, 1, 0.9, 0.8, 0.68, 0.54, 0.36, 0.17, 0.01], R = K.map((k, i) => RIM.map((p): V3 => { const x = ISLE.x + (p[0] - ISLE.x) * k, z = ISLE.z + (p[1] - ISLE.z) * k; return [x, Y + (i === 0 ? -1.4 : i === 1 ? -0.1 : rise(x, z) + (i > 2 ? 0.14 : 0.3) * (noise(x * 0.5, z * 0.5) - 0.5)), z] }))
  grid(m, R, { ring: true, flip: true, look: (i, j) => { const q = noise(j * 0.8, i * 1.3, 2), [x, , z] = R[i][j], path = (i === 4 || i === 5) && sunny(x, z) > 0.75; m.look(i < 3 ? { tex: TEX.stone_rubble, tri: true, col: mix(0x6b6350, 0xb3ab99, i / 2), rough: 0.95 } : { tex: q > 0.5 && !path ? TEX.leaf_litter : TEX.soil_red, tri: true, col: path ? 0xa86545 : mix(0x9a7a52, 0x6b6a3c, q), rough: 0.97 }) } })
  rim(m, g, 0, 1)
}
/** The way to the island: a pale concrete slab, 3.05 m wide, that leaves the bank and lands on the island's shoulder, with raised light edges, on a bank of red earth (north) and rubble (south).
 *  Its plan is measured in aerials 03 and 04 (1 m), its height there only to 1.5 m: here it starts a step above the ground of the bank and ends on the island's path. */
export const SLAB = { a: [622.5, 742.45] as P, b: [637.6, 752.8] as P, half: 1.525, over: 3.05, post: 0.4 }
const SL = Math.hypot(SLAB.b[0] - SLAB.a[0], SLAB.b[1] - SLAB.a[1]), SX = (SLAB.b[0] - SLAB.a[0]) / SL, SZ = (SLAB.b[1] - SLAB.a[1]) / SL
/** A point of the slab: metres from the bank and metres to the right (south) of its middle. */
export const onSlab = (t: number, o: number): P => [SLAB.a[0] + SX * t - SZ * o, SLAB.a[1] + SZ * t + SX * o]
/** Height of its top. */
export const slabY = (g: Gr, t: number) => { const y = Math.max(g.base(...onSlab(0, -1.5)), g.base(...onSlab(0, 0)), g.base(...onSlab(0, 1.5))) + 0.2, k = Math.min(1, t / SL); return y + (level(g) + SLAB.over - y) * k }
/** How far from the middle the earth under it runs out, on the side `s`. */
export const footOf = (g: Gr, t: number, s: 1 | -1) => { let o = SLAB.half; for (let i = 0; i < 4; i++) o = SLAB.half + 1.15 * Math.max(0.15, slabY(g, t) - 0.3 - Math.max(g.base(...onSlab(t, o * s)), level(g) - 0.4)); return o }
export const SLABS = 5
export function causeway(m: Mesher, g: Gr) {
  const beam = (t0: number, t1: number, o0: number, o1: number, lo: number, hi: number, skip = '') => { const v = (t: number, o: number, h: number): V3 => { const p = onSlab(t, o); return [p[0], slabY(g, t) + h, p[1]] }; m.quad(v(t0, o1, hi), v(t1, o1, hi), v(t1, o0, hi), v(t0, o0, hi)); if (!skip.includes('s')) m.quad(v(t0, o1, lo), v(t1, o1, lo), v(t1, o1, hi), v(t0, o1, hi)); if (!skip.includes('n')) m.quad(v(t1, o0, lo), v(t0, o0, lo), v(t0, o0, hi), v(t1, o0, hi)); if (!skip.includes('e')) m.quad(v(t1, o1, lo), v(t1, o0, lo), v(t1, o0, hi), v(t1, o1, hi)); m.quad(v(t0, o0, lo), v(t0, o1, lo), v(t0, o1, hi), v(t0, o0, hi)) }
  const H = SLAB.half, n = SLABS; for (let i = 0; i < n; i++) { const a = SL * i / n + (i ? 0.025 : 0), b = SL * (i + 1) / n; m.look({ tex: TEX.concrete, col: mix(0xc3bfb3, 0xb4afa2, rnd(i * 3.7)), rough: 0.85, age: 0.4 }); beam(a, b, -H, H, -0.3, 0, 'e'); m.look({ tex: TEX.concrete, col: 0xdad7cc, rough: 0.8, age: 0.3 }); for (const s of [-1, 1]) beam(a, b, s < 0 ? -H : H - 0.2, s < 0 ? -H + 0.2 : H, -0.02, 0.2) }
  const N = 7, R = Array.from({ length: N + 1 }, (_, i) => { const t = SL * i / N, y = slabY(g, t) - 0.26, f = [-1, 1].map(s => footOf(g, t, s as 1 | -1)); return [-f[0], -(f[0] + H) / 2, -H + 0.12, H - 0.12, (f[1] + H) / 2, f[1]].map((o, j): V3 => { const p = onSlab(t, o), low = Math.max(g.base(...p) - 0.12, level(g) - 0.5); return [p[0], j === 0 || j === 5 ? low : j === 1 || j === 4 ? (low + y) / 2 + 0.25 * (rnd(i * 5 + j) - 0.35) : y, p[1]] }) })
  R.push([-4, -2.6, -1.4, 1.4, 2.8, 4.6].map((o, j): V3 => { const p = onSlab(SL + 2.4, o); return [p[0], level(g) + (j === 2 || j === 3 ? 1 : -0.4), p[1]] })) // it ends inside the island
  grid(m, R, { holes: (_, j) => j === 2, look: (i, j) => m.look(j < 3 ? { tex: TEX.soil_red, tri: true, col: mix(0x9c6f4c, 0x86603f, rnd(i * 5 + j)), rough: 0.97 } : { tex: TEX.stone_rubble, tri: true, col: mix(0x9a9080, 0x7d7462, rnd(i * 5 + j)), rough: 0.95 }) })
}
/** The mound on which the west pylon's pier stands: red earth, a rubble rim towards the water. Foot of the pier 1.6 to 2.0 m up and the eastern rim triangulated from aerials 03 and 04 (1 to 2 m); guess: the side under the bridge and towards the road. */
export const MOUND = { x: 632.3, z: 724.1, top: 1.9, flat: 4.3 }
const REACH = [9.6, 10.2, 10.7, 10.3, 10, 9.4, 9, 9.4, 9.8, 9, 8.4, 8.2, 8.6, 9.2] // every 360/14 degrees, clockwise from east
export const mound = (g: Gr, i: number, k: number): V3 => { const n = REACH.length, a = i / n * Math.PI * 2, R = REACH[(i % n + n) % n], r = R * k, x = MOUND.x + Math.cos(a) * r, z = MOUND.z + Math.sin(a) * r, d = ease(R + 0.3, MOUND.flat, r); return [x, g.base(x, z) * (1 - d) + Math.max(g.base(x, z), MOUND.top) * d - (k >= 1 ? 0.12 : 0), z] }
export function pierMound(m: Mesher, g: Gr) {
  const n = REACH.length, K = [1, 0.84, 0.66, 0.45, 0.02]; grid(m, K.map((k, j) => Array.from({ length: n + 1 }, (_, i): V3 => { const p = mound(g, i, k); return [p[0], p[1] + (j && j < 4 ? 0.3 * (rnd(i % n * 3 + j) - 0.5) : 0), p[2]] })), { ring: true, flip: true, look: (j, i) => m.look(j < 2 ? { tex: TEX.stone_rubble, tri: true, col: mix(0xb0a48e, 0x8c7c66, rnd(i * 3 + j)), rough: 0.95 } : { tex: TEX.soil_red, tri: true, col: mix(0xb07a55, 0x9a6242, rnd(i * 5 + j)), rough: 0.97 }) })
}
export function moundStones(m: Mesher, g: Gr) { for (let i = 0; i < 70; i++) { const t = rnd(i * 1.7) * REACH.length, a = Math.floor(t), k = 0.7 + 0.33 * rnd(i + 40), u = mound(g, a, k), v = mound(g, a + 1, k), f = t - a, r = [0.16, 0.24, 0.34, 0.5][Math.floor(4 * rnd(i + 9) ** 1.6)]; if (a > 5 && a < 10) continue; stone(m, u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f + 0.02, u[2] + (v[2] - u[2]) * f, r, i * 3.1, 0xb4a994) } }
/** Three posts with a sagging chain at the bank end. guess: that the way is closed like this; the aerials only show that nothing drives on it. The ground under the slab is lake bed, so nobody may ride out on it. */
export function chain(m: Mesher, g: Gr) {
  const v = (o: number, h: number): V3 => { const p = onSlab(SLAB.post, o); return [p[0], slabY(g, SLAB.post) + h, p[1]] }, O = [-1.2, 0, 1.2]; for (const o of O) { m.look({ col: 0xd8d5ca, rough: 0.55, metal: 0.2, age: 0.6 }).bar(v(o, -0.05), v(o, 0.95), 0.05, 0.05, 8, true); m.look({ col: 0xb8322a, rough: 0.5 }).bar(v(o, 0.68), v(o, 0.8), 0.053, 0.053, 8) }
  m.look({ col: 0x8b8e8f, rough: 0.5, metal: 0.6 }); for (const h of [0.86, 0.5]) for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) { const q = (e: number): V3 => { const t = e / 6; return v(O[k] + 1.2 * t, h - 0.56 * t * (1 - t)) }; m.bar(q(i), q(i + 1), 0.014, 0.014, 4) }
}
/** Open pavilion with a red tiled pyramid roof of 4.2 m on a tall plinth. */
export function gazebo(m: Mesher, g: Gr) {
  const Y = level(g) + rise(...GAZEBO), F = 1.32, C = 1.5, T = 4.15; on(m, GAZEBO[0], Y, GAZEBO[1], ISLE.h, () => {
    m.look({ tex: TEX.stone_rubble, col: 0xb7ae9c }).box(0, -1.3, 0, 3.9, F + 1.18, 3.9, 'bt'); m.look({ tex: TEX.granite_clad, col: 0xa9a194, rough: 0.7 }).box(0, F - 0.12, 0, 4.1, 0.12, 4.1, ''); for (let i = 0; i < 6; i++) m.look({ tex: TEX.granite_clad, col: 0x9d9588 }).box(0, -0.3 + i * 0.22, 3.6 - i * 0.3, 1.4, 0.4, 0.32, 'bn')
    for (const x of [-C, C]) for (const z of [-C, C]) { m.look({ tex: TEX.plaster_clean, col: 0xd9cfbb, age: 0.7 }).box(x, F, z, 0.34, 0.45, 0.34).box(x, F + 0.45, z, 0.24, T - F - 0.45, 0.24, 'bt').box(x, T, z, 0.36, 0.12, 0.36, '') }
    m.look({ tex: TEX.plaster_clean, col: 0xcfc5b0, age: 0.7 }); for (const s of [-C, C]) m.box(s, T + 0.12, 0, 0.22, 0.26, 3.3, 'b').box(0, T + 0.12, s, 3.3, 0.26, 0.22, 'b'); m.look({ tex: TEX.plywood, col: 0x8a6a4a }).quad([-1.98, T + 0.33, -1.98], [1.98, T + 0.33, -1.98], [1.98, T + 0.33, 1.98], [-1.98, T + 0.33, 1.98])
    const E = 2.1, y0 = T + 0.3, y1 = y0 + 1.45; for (let s = 0; s < 4; s++) { m.push().turn(s * 90); const rows = 5; for (let i = 0; i < rows; i++) { const t = i / rows, u = (i + 1) / rows, w = E * (1 - t), v = E * (1 - u), a = y0 + (y1 - y0) * t, b = y0 + (y1 - y0) * u; m.look({ tex: TEX.ceramic_tile, col: mix(0xdc6844, 0xc4532f, rnd(i * 3 + s)), rough: 0.7, bump: 0.8 }); m.quad([-w, a + 0.05, w], [w, a + 0.05, w], [v, b + 0.02, v], [-v, b + 0.02, v]).quad([-w, a - 0.03, w], [w, a - 0.03, w], [w, a + 0.05, w], [-w, a + 0.05, w]) } m.look({ tex: TEX.ceramic_tile, col: 0xc0512f }).bar([E, y0 + 0.06, E], [0.05, y1 + 0.05, 0.05], 0.08, 0.07, 6); m.pop() }
    m.look({ col: 0xc4532f, rough: 0.6 }).lathe(0, y1 - 0.02, 0, [[0.14, 0], [0.18, 0.12], [0.06, 0.24], [0.1, 0.36], [0.01, 0.52]], 6) })
}
/** Benches of the pavilion and the small red landing with its rail and white pole at the tip of the island. */
export function landing(m: Mesher, g: Gr) {
  on(m, GAZEBO[0], level(g) + rise(...GAZEBO) + 1.32, GAZEBO[1], ISLE.h, () => { m.look({ tex: TEX.granite_clad, col: 0x8f877a }); for (const s of [-1, 1]) m.box(0, 0.41, s * 1.25, 2.4, 0.08, 0.4, '').box(-0.9, 0, s * 1.25, 0.14, 0.41, 0.34).box(0.9, 0, s * 1.25, 0.14, 0.41, 0.34) })
  const q = isle(1.05, 0.1), L = level(g); on(m, q[0], L, q[1], ISLE.h, () => {
    m.look({ tex: TEX.concrete, col: 0xa8503c }).box(0, 0.35, 0, 3.2, 0.2, 3.6, ''); for (const x of [-1.4, 1.4]) for (const z of [-1.5, 1.5]) m.look({ tex: TEX.concrete, col: 0x8d8a80 }).bar([x, -1.6, z], [x, 0.4, z], 0.12, 0.12, 6); m.look({ col: 0xb23a2c, rough: 0.55, metal: 0.2 }); for (const h of [0.95, 1.3, 1.62]) m.bar([-1.5, h, -1.7], [1.5, h, -1.7], 0.03, 0.03, 5).bar([-1.5, h, -1.7], [-1.5, h, 1.7], 0.03, 0.03, 5).bar([1.5, h, -1.7], [1.5, h, 1.7], 0.03, 0.03, 5); for (const x of [-1.5, -0.5, 0.5, 1.5]) m.bar([x, 0.5, -1.7], [x, 1.62, -1.7], 0.03, 0.03, 5); for (const x of [-1.5, 1.5]) for (const z of [-0.6, 0.6, 1.7]) m.bar([x, 0.5, z], [x, 1.62, z], 0.03, 0.03, 5)
    m.look({ col: 0xe7e7e1, rough: 0.5 }).bar([1.2, 0.5, 1.2], [1.2, 4.1, 1.2], 0.05, 0.04, 6); m.look({ col: 0xfff0d0, glow: 1, rough: 0.3 }).lathe(1.2, 4.05, 1.2, [[0.02, 0], [0.13, 0.08], [0.13, 0.2], [0.02, 0.28]], 8) })
}
/** Dead wood in the shallow water south-east of the island, and two white boats that lie there. */
export function drift(m: Mesher, g: Gr) {
  const Y = level(g); for (let k = 0; k < 11; k++) { const x = 661 + 13 * (rnd(k * 3) - 0.5), z = 760.5 + 6 * (rnd(k * 5 + 1) - 0.5); let h = rnd(k) * 6.28; m.look({ tex: TEX.bark_neem, col: mix(0x6b5c4a, 0x8d7f6c, rnd(k + 9)), rough: 0.95 })
    const twig = (p: V3, d: V3, r: number, l: number, n: number, s: number): void => { const q: V3 = [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l]; m.bar(p, q, r, r * 0.65, n > 1 ? 5 : 3); if (!n) return; for (let i = 0; i < 2 + (n > 1 ? 1 : 0); i++) { const e = (c: number) => (rnd(s * 7 + i * 3 + c) - 0.5) * 1.5; const v: V3 = [d[0] + e(1), d[1] * 0.7 + 0.25 + e(2) * 0.5, d[2] + e(3)], L = Math.hypot(...v); twig(q, [v[0] / L, v[1] / L, v[2] / L], r * 0.62, l * 0.68, n - 1, s * 3 + i + 1) } }
    h += k; twig([x, Y - 0.5, z], [Math.cos(h) * 0.6, 0.62, Math.sin(h) * 0.6], 0.07, 1.25, 3, k + 1) }
  for (const [x, z, h] of [[671, 762, 62], [609.6 + 9, 800, 15]] as const) on(m, x, Y, z, h, () => { hull(m, 3.6, 1.35, 0.38, 0.14, { out: 0xe9e8e1, rise: 0.12, full: 0.5, stern: 0.85, n: 6 }); m.look({ tex: TEX.plywood, col: 0x9a8a72 }).box(0, 0.24, 0.5, 1.1, 0.05, 0.28, '').box(0, 0.26, -0.6, 0.95, 0.05, 0.26, '') })
}
export function far(m: Mesher, g: Gr) {
  const C = line(g).filter((_, i, a) => i % 7 === 0 || i === a.length - 1); m.look({ tex: TEX.stone_rubble, col: 0xc6c1b2, rough: 0.95 }); shoreBand(m, g, C, [WIDE, 5, 0, -1.7], [0.1, 0.25, 0.2, 0.05]); m.look({ tex: TEX.soil_red, col: 0xc29a6b }); shoreBand(m, g, C, [WAY[1], WAY[0]], 0.25)
  m.look({ tex: TEX.galvanised, col: 0xb4b8ba }).bar([MAST[0], g.base(...MAST), MAST[1]], [MAST[0], g.base(...MAST) + 17, MAST[1]], 0.16, 0.08, 4)
}
export function farIsle(m: Mesher, g: Gr) {
  const Y = level(g), r = RIM.filter((_, i) => i % 3 === 0).slice(0, -1); m.look({ tex: TEX.stone_rubble, tri: true, col: 0xa1967f }); grid(m, [1.06, 0.78, 0.45, 0.01].map((k, i) => [...r, r[0]].map((p): V3 => { const x = ISLE.x + (p[0] - ISLE.x) * k, z = ISLE.z + (p[1] - ISLE.z) * k; return [x, Y + (i ? rise(x, z) : -0.6), z] })), { ring: true, flip: true, look: i => m.look(i < 2 ? { tex: TEX.stone_rubble, tri: true, col: 0xa1967f } : { tex: TEX.soil_red, tri: true, col: 0x84714a }) })
  on(m, GAZEBO[0], Y + HUMP, GAZEBO[1], ISLE.h, () => { m.look({ tex: TEX.ceramic_tile, col: 0xd05e3a }); const E = 2.1; for (let s = 0; s < 4; s++) { m.push().turn(s * 90); m.quad([-E, 4.45, E], [E, 4.45, E], [0, 5.9, 0], [0, 5.9, 0]); m.pop() } m.look({ col: 0xcfc5b0 }); for (const x of [-1.5, 1.5]) for (const z of [-1.5, 1.5]) m.box(x, 1.3, z, 0.26, 3.15, 0.26, 'bt'); m.look({ col: 0xada492, rough: 0.9 }).box(0, -0.4, 0, 3.9, 1.72, 3.9, 'b') })
  const p = [[0, -1.5], [SL, -1.5], [SL, 1.5], [0, 1.5]].map(([t, o]): V3 => { const q = onSlab(t, o); return [q[0], slabY(g, t), q[1]] }), d = (v: V3): V3 => [v[0], v[1] - 1.6, v[2]]; m.look({ tex: TEX.concrete, col: 0xbdb9ad, rough: 0.85 }); m.quad(p[3], p[2], p[1], p[0]).quad(d(p[3]), d(p[2]), p[2], p[3]).quad(d(p[1]), d(p[0]), p[0], p[1])
}
export { band }
