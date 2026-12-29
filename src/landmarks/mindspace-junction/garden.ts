import { type Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { bigLeaf, bush, tuft } from './leaves'
import { COL, disc, ground, onRing, rnd, S, world, type P, type Part } from './site'
/**
 * Raised garden under the platform at Building 6: rough coursed stone walls with a pale granite coping, a notch with creepers, a round planter of beige granite at the corner, a steel hand rail
 * (photo 94522: wall line and height solved, +-0.7 m; how far the bed goes back is a guess, held 2 m clear of the drive of Building 6).
 */
export const BED: readonly P[] = [[-392.2, -276.6], [-392.6, -282], [-389.2, -287.6], [-383.2, -289.4], [-379.6, -285.2], [-383, -280.4]]
export const BED_TOP = 28.45
const RAIL = [[-390.7, -276.2], [-391.5, -275.4], [-391.85, -274.75], [-392.35, -274.05]] as const, NOTCH = [0.167, 0.32] as const, POT: P = [-391.6, -276.15]
/** Coursed blocks of pale rough granite, 0.3 to 0.5 m long and 0.22 m high, each its own tone: counted on photo 94522. */
let fine = false
const courses = (m: Mesher, a: V3, b: V3, L: number, H: number, seed: number) => {
  const dx = (b[0] - a[0]) / L, dz = (b[2] - a[2]) / L, nx = -dz, nz = dx, at = (s: number, h: number, o: number): V3 => [a[0] + dx * s + nx * o, a[1] + h, a[2] + dz * s + nz * o]; if (!fine) { m.look({ tex: TEX.concrete, col: 0xa89a87, rough: 0.95, age: 0.5 }).quad(at(0, 0, 0), at(L, 0, 0), at(L, H, 0), at(0, H, 0), 0, 0, L, H); return }
  const rows = Math.ceil(H / 0.22); for (let r = 0; r < rows; r++) for (let s = -0.25 * (r % 2), k = 0; s < L; k++) { const w = 0.34 + 0.22 * rnd(seed + r * 17 + k * 5), q = rnd(seed + r * 7 + k * 31), s0 = Math.max(0, s + 0.012), s1 = Math.min(L, s + w - 0.012), h0 = H - (r + 1) * 0.22 + 0.012, h1 = H - r * 0.22 - 0.012; s += w; if (s1 - s0 < 0.05 || h1 < 0.1) continue; m.look({ tex: TEX.concrete, col: [0xc9b79d, 0xb5a48f, 0xd3c4ad, 0xa89a89, 0xc0a98a][Math.floor(q * 5)], rough: 0.95, age: 0.5 }).quad(at(s0, Math.max(0, h0), 0.03), at(s1, Math.max(0, h0), 0.03), at(s1, h1, 0.03), at(s0, h1, 0.03), s0, h0, s1, h1) }
}
const walls = (m: Mesher, g: (x: number, z: number) => number) => { const n = BED.length, k = 0.45
  for (let i = 0; i < n; i++) { const p = BED[(i + 1) % n], q = BED[i], L = Math.hypot(p[0] - q[0], p[1] - q[1]), at = (t: number): P => [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t]
    // outside is on the left of the ring's direction, so faces run from i+1 back to i
    const wall = (t0: number, t1: number, top: number, inset = 0) => { if (fine && i > 1 && i !== 5) return; const dx = (p[0] - q[0]) / L, dz = (p[1] - q[1]) / L, A = at(t1), B = at(t0), ox = -dz * -inset, oz = dx * -inset, lo = Math.min(g(...A), g(...B)) - 0.3; courses(m, [A[0] + ox, lo, A[1] + oz], [B[0] + ox, lo, B[1] + oz], (t1 - t0) * L, top - lo, i * 40 + t0 * 9) }
    const cope = (t0: number, t1: number, top: number) => { if (fine) return; const A = at(t0), B = at(t1), a = Math.atan2(B[0] - A[0], A[1] - B[1]) * 180 / Math.PI, l = Math.hypot(B[0] - A[0], B[1] - A[1]); m.look({ tex: TEX.granite_clad, col: 0xb4ada2, rough: 0.6 }).push().move((A[0] + B[0]) / 2, 0, (A[1] + B[1]) / 2).turn(a).box(0.12, top, 0, k, 0.1, l + 0.1, '').pop() }
    if (i === 0) { wall(0, NOTCH[0], BED_TOP); wall(NOTCH[0], NOTCH[1], 27.3); wall(NOTCH[1], 1, BED_TOP); cope(0, NOTCH[0], BED_TOP); cope(NOTCH[1], 1, BED_TOP); cope(NOTCH[0], NOTCH[1], 27.3); if (fine) continue; const A = at(NOTCH[0]), B = at(NOTCH[1]); const t = BED_TOP - 0.05, q = (a: V3, b: V3, c: V3, d: V3) => m.quad(b, a, d, c); m.look({ tex: TEX.concrete, col: 0x8f8373, rough: 0.95, age: 0.6 }); q([A[0] + 0.7, 27.2, A[1]], [B[0] + 0.7, 27.2, B[1]], [B[0] + 0.7, t, B[1]], [A[0] + 0.7, t, A[1]]); q([A[0], 27.2, A[1]], [A[0] + 0.7, 27.2, A[1]], [A[0] + 0.7, t, A[1]], [A[0], t, A[1]]); q([B[0] + 0.7, 27.2, B[1]], [B[0], 27.2, B[1]], [B[0], t, B[1]], [B[0] + 0.7, t, B[1]]); m.look({ tex: TEX.soil_red, col: 0x5d4636, rough: 1 }); m.quad([A[0], 27.26, A[1]], [A[0] + 0.7, 27.26, A[1]], [B[0] + 0.7, 27.26, B[1]], [B[0], 27.26, B[1]]); } else { wall(0, 1, BED_TOP); cope(0, 1, BED_TOP) }
  }
}
/** Corners of the notch in the outline of the soil, in the order of the ring. */
const notch = (): P[] => { const [q, p] = BED, at = (t: number, o: number): P => [q[0] + (p[0] - q[0]) * t + o, q[1] + (p[1] - q[1]) * t]; return [at(NOTCH[0], 0), at(NOTCH[0], 0.7), at(NOTCH[1], 0.7), at(NOTCH[1], 0)] }
/** The single stones of the two walls that face the road, only near the S circle. */
export const stones: Part = (m, ctx, y) => { world(m, y); fine = true; try { walls(m, ground(ctx)) } finally { fine = false; m.pop() } }
export const garden: Part = (m, ctx, y) => {
  world(m, y); const g = ground(ctx)
  walls(m, g)
  m.look({ tex: TEX.soil_red, col: 0x5d4636, rough: 1 }).cap([BED[0], ...notch(), ...BED.slice(1)], BED_TOP - 0.12)
  // round planter with yellow croton
  const y0 = g(...POT); m.look({ tex: TEX.granite_clad, col: COL.beige, rough: 0.6 }).lathe(POT[0], y0 - 0.2, POT[1], [[0.62, 0], [0.62, 0.68], [0.5, 0.68], [0.5, 0.58]], 11); m.look({ tex: TEX.soil_red, col: 0x5d4636 }).lathe(POT[0], y0 + 0.36, POT[1], [[0.5, 0], [0, 0.02]], 8)
  // stainless hand rail in front of the pair of trees: feet back-projected from 94522
  m.look({ col: 0xb9bcbd, rough: 0.28, metal: 0.8 }); RAIL.forEach((p, i) => { const h = g(p[0], p[1]); m.bar([p[0], h, p[1]], [p[0], h + 1, p[1]], 0.025, 0.025, 6); const q = RAIL[i + 1]; if (q) for (const [t, r] of [[1, 0.028], [0.72, 0.012], [0.46, 0.012], [0.2, 0.012]]) m.bar([p[0], h + t, p[1]], [q[0], g(q[0], q[1]) + t, q[1]], r, r, t === 1 ? 6 : 3) })
  // bed with big leaves round the tree at 90 degrees, before the white fence
  for (const [x, z] of bed90()) { const h = g(x, z); m.look({ tex: TEX.stone_rubble, col: 0x8c8378, rough: 0.9 }).lathe(x, h - 0.2, z, [[1.5, 0], [1.5, 0.55], [1.3, 0.55], [1.3, 0.4]], 10); m.look({ tex: TEX.soil_red, col: 0x5d4636, rough: 1 }).cap(disc(x, z, 1.32, 12), h + 0.27) }
  m.pop()
}
/** Middle points of the round beds along the wall at 90 degrees. */
const bed90 = (): readonly P[] => [84.5, 88, 92, 96].map(a => onRing(S, a, 0.3))
/** What grows in the raised garden, its notch, the round pot and the beds at 90 degrees. guess: kinds beyond the big leaves and the yellow croton that photo 94522 shows. */
export const gardenPlants: Part = (m, ctx, y) => {
  world(m, y); const g = ground(ctx)
  for (let i = 0; i < 9; i++) { const x = -391 + (i % 3) * 2.9 + rnd(i) * 1.1, z = -279.2 - Math.floor(i / 3) * 2.6 - rnd(i + 9) * 0.8 - (i % 3) * 0.9; if (i % 2) bigLeaf(m, x, BED_TOP - 0.15, z, 1.5, 7, 0x426a35); else bush(m, x, BED_TOP - 0.15, z, 0.65, 0.9, i % 4 ? 0x46702c : 0x9aa03a) }
  { const [p, q] = [BED[1], BED[0]]; for (let j = 0; j < 3; j++) { const t = NOTCH[0] + (NOTCH[1] - NOTCH[0]) * (0.2 + 0.3 * j); bush(m, q[0] + (p[0] - q[0]) * t + 0.35, 27.25, q[1] + (p[1] - q[1]) * t, 0.32, 0.55, 0x3f6a2c, 7) } }
  const y0 = g(...POT); bigLeaf(m, POT[0], y0 + 0.3, POT[1], 0.95, 11, 0xc3b62c); bigLeaf(m, POT[0] + 0.15, y0 + 0.3, POT[1] - 0.1, 0.7, 9, 0xa9a832)
  bed90().forEach(([x, z], i) => { const h = g(x, z) + 0.25; bigLeaf(m, x + 0.3, h, z, 1.7, 9, i % 2 ? 0x5c8a3a : 0x47732f); bigLeaf(m, x - 0.5, h, z + 0.5, 1.3, 6, 0x527f36); tuft(m, x - 0.8, h, z - 0.5, 0.55, 0.5, 0xa9ad38); tuft(m, x + 0.7, h, z + 0.7, 0.45, 0.45, 0x7d9440) })
  m.pop()
}
export const gardenSolids = (s: Solids, ctx: Ctx) => { const g = ground(ctx); BED.forEach((p, i) => { const q = BED[(i + 1) % BED.length]; s.addWall(p[0], p[1], q[0], q[1], Math.min(g(...p), g(...q)) - 1, BED_TOP + 0.1) }); RAIL.forEach((p, i) => { const q = RAIL[i + 1]; if (q) s.addWall(p[0], p[1], q[0], q[1], g(p[0], p[1]) - 1, g(p[0], p[1]) + 1) }); s.addCircle(POT[0], POT[1], 0.6, g(...POT) - 1, g(...POT) + 0.6); for (const a of [84.5, 88, 92, 96]) { const [x, z] = onRing(S, a, 0.3); s.addCircle(x, z, 1.5, g(x, z) - 1, g(x, z) + 0.4) } }
