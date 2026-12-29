import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { type Gr, level, mix, noise, rnd } from './kit'
/**
 * Water hyacinth: closed bright green beds that lie on the water along the west shore, in the bay between the west pylon and the island, and at the foot of the pitched bank. Each bed is a row of round lobes laid along
 * our own shore line. By eye from the owner's pictures 03, 04 and 30: the bed at the spit is a good 30 m wide at its broadest, its outer edge bulges in lobes of 20 to 30 m with sharp notches between them and a frayed
 * rim; it begins some 15 m east of the corner of the pitched bank, whose water stays open. The beds drift, so places are good to 5 m at best.
 * guess: how high they stand (5 to 30 cm), and the single lobes.
 */
type Lobe = readonly [x: number, z: number, r: number]
export const BEDS: Record<'NORTH' | 'SPIT' | 'BAY' | 'FOOT', readonly Lobe[]> = {
  NORTH: [[619, 284, 9], [633, 291, 11], [624, 303, 9], [648, 301, 13], [641, 314, 9], [664, 315, 10]], // the inlet north of the sand spit, and its lee
  SPIT: [[627, 562, 7.5], [640, 561, 10], [655, 551, 13], [664, 534, 14], [669, 514, 12], [672, 494, 14], [668, 474, 12], [674, 455, 13], [680, 437, 11], [650, 508, 10], [655, 486, 10]], // round the east and south side of the spit
  BAY: [[664, 711, 6], [667, 722, 7.5], [664, 733, 7], [655, 736, 6], [648, 743, 4.5], [642, 747, 3.5]], // between the platform of the west pylon and the island, and out past the island's tip
  FOOT: [[622, 783, 5.5], [621, 792, 5.5], [615, 803, 6.5], [611, 815, 6], [607, 825, 5]], // the strip at the foot of the pitched bank
}
/** Metres from the edge of a bed, positive inside, with a frayed edge. */
export const depth = (B: readonly Lobe[], x: number, z: number) => B.reduce((d, [a, b, r]) => Math.max(d, r - Math.hypot(x - a, z - b)), -1e9) + 2 * (noise(x * 0.31, z * 0.31, 4) - 0.5) + 1.4 * (noise(x * 0.9, z * 0.9, 9) - 0.5)
/** One mat: cells of `c` metres, cut along the edge, low at the rim and uneven inside. `half` 0 or 1 takes only the northern or southern half, undefined all of it. */
export function mat(m: Mesher, g: Gr, R: readonly Lobe[], c: number, half?: 0 | 1) {
  const Y = level(g), z0 = Math.min(...R.map(p => p[1] - p[2])) - 2, z1 = Math.max(...R.map(p => p[1] + p[2])) + 2, mid = z0 + Math.round((z1 - z0) / 2 / c) * c, x0 = Math.min(...R.map(p => p[0] - p[2])) - 2, x1 = Math.max(...R.map(p => p[0] + p[2])) + 2, a = half === 1 ? mid : z0, e = half === 0 ? mid : z1
  type Q = [number, number, number]; const node = new Map<string, Q>(), id = new Map<string, number>()
  const at = (i: number, j: number): Q => { const k = i + ',' + j; let q = node.get(k); if (!q) { const s = i * 31 + j * 17, x = x0 + (i + 0.5 * (rnd(s) - 0.5)) * c, z = a + (j + (j ? 0.5 * (rnd(s + 5) - 0.5) : 0)) * c; node.set(k, q = [x, z, depth(R, x, z)]) } return q }
  const put = (x: number, z: number, d: number) => { const k = x.toFixed(2) + ',' + z.toFixed(2); let v = id.get(k); if (v !== undefined) return v; const n = noise(x * 0.55, z * 0.55, 2), h = d < 0.02 ? -0.03 : 0.04 + 0.26 * Math.min(1, d / 2.5) * (0.3 + 0.7 * n), tx = 0.5 * (rnd(x * 3.1 + z) - 0.5), tz = 0.5 * (rnd(x + z * 2.7) - 0.5), l = Math.hypot(tx, 1, tz); m.look({ tex: TEX.lawn, tri: true, col: d < 0.02 ? 0x56652a : mix(0x3f6a26, n > 0.62 ? 0x6c8b38 : 0x4d7a2b, Math.abs(n - 0.5) * 2), rough: 0.8, bump: 1 }); id.set(k, v = m.v(x, Y + h, z, tx / l, 1 / l, tz / l, x * 0.5, z * 0.5)); return v }
  for (let i = 0; x0 + i * c < x1; i++) for (let j = 0; a + j * c < e - 0.01; j++) {
    const q = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)]; if (q.every(p => p[2] <= 0) || q.every(p => g.base(p[0], p[1]) > Y + 0.4)) continue
    const o: number[] = []; for (let k = 0; k < 4; k++) { const A = q[k], B = q[(k + 1) % 4]; if (A[2] > 0) o.push(put(...A)); if (A[2] > 0 !== B[2] > 0) { const t = A[2] / (A[2] - B[2]); o.push(put(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, 0)) } }
    for (let k = 1; k + 1 < o.length; k++) if (o[0] !== o[k] && o[k] !== o[k + 1] && o[0] !== o[k + 1]) m.tri(o[0], o[k], o[k + 1])
  }
}
