// People who sit on, in and behind things: riders, pillions, auto drivers, passengers. Made here from lofted limbs, because the crowd's
// bodies only stand and walk. Seat contact is the origin, forward is -z. Clothes, skin and headgear are coloured per person on the GPU
// through the zones in KIND. Pure.
import { KIND, join, type Geo } from './glb.ts'

type V3 = [number, number, number]
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
/** Rings [centre, half width, half depth] joined to a tube; ends are closed with a point. `side` is the direction the half width runs in. */
function tube(rings: [V3, number, number][], n: number, kind: number, side: V3 = [1, 0, 0], col: V3 = [1, 1, 1], rough = 0.85, ao = 0.95): Geo {
  const pos: number[] = [], nrm: number[] = [], idx: number[] = [], R = rings.length
  rings.forEach(([c, a, b], k) => {
    const t = norm(sub(rings[Math.min(R - 1, k + 1)][0], rings[Math.max(0, k - 1)][0])), s = norm(sub(side, mul(t, dot(side, t)))), f = cross(t, s)
    const slope = k > 0 && k < R - 1 ? (rings[k + 1][1] + rings[k + 1][2] - rings[k - 1][1] - rings[k - 1][2]) / 2 / (Math.hypot(...sub(rings[k + 1][0], rings[k - 1][0])) || 1) : k === 0 ? 0.6 : -0.6
    for (let i = 0; i < n; i++) { const q = i / n * Math.PI * 2, x = Math.cos(q), y = Math.sin(q), d = norm(add(mul(s, x / Math.max(a, 0.01)), mul(f, y / Math.max(b, 0.01)))), m = norm(sub(d, mul(t, slope))); pos.push(...add(c, add(mul(s, x * a), mul(f, y * b)))); nrm.push(...m) }
  })
  for (let k = 0; k + 1 < R; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n, c = a + n, d = b + n; idx.push(a, c, b, b, c, d) }
  for (const [k, w] of [[0, 1], [R - 1, 0]] as const) { const v = pos.length / 3, t = norm(sub(rings[w ? 0 : R - 1][0], rings[w ? 1 : R - 2][0])); pos.push(...rings[k][0]); nrm.push(...t); for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; if (w) idx.push(v, a, b); else idx.push(v, b, a) } }
  return geo(pos, nrm, idx, kind, col, rough, ao)
}
function geo(pos: number[], nrm: number[], idx: number[], kind: number, col: V3, rough: number, ao: number): Geo {
  const n = pos.length / 3, g: Geo = { pos: Float32Array.from(pos), nrm: Int8Array.from(nrm.map(v => Math.round(Math.max(-1, Math.min(1, v)) * 127))), col: new Uint8Array(n * 4), look: new Uint8Array(n * 4), idx: Uint32Array.from(idx) }
  for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) g.col[i * 4 + c] = Math.round(Math.sqrt(col[c]) * 255); g.col[i * 4 + 3] = Math.round(ao * 255); g.look[i * 4 + 1] = kind; g.look[i * 4 + 2] = Math.round(rough * 255) } return g
}
/** An egg: centre, radii, with an optional cut below `from` (0 bottom, 1 top). */
function egg(c: V3, r: V3, n: number, m: number, kind: number, tilt = 0, from = 0, col: V3 = [1, 1, 1], rough = 0.8, ao = 1): Geo {
  const pos: number[] = [], nrm: number[] = [], idx: number[] = [], ct = Math.cos(tilt), st = Math.sin(tilt), turn = (p: V3): V3 => [p[0], p[1] * ct - p[2] * st, p[1] * st + p[2] * ct]
  for (let j = 0; j <= m; j++) { const v = -Math.PI / 2 + Math.PI * (from + (1 - from) * j / m); for (let i = 0; i < n; i++) { const u = i / n * Math.PI * 2, d: V3 = [Math.cos(v) * Math.cos(u), Math.sin(v), Math.cos(v) * Math.sin(u)]; pos.push(...add(c, turn([d[0] * r[0], d[1] * r[1], d[2] * r[2]]))); nrm.push(...turn(norm([d[0] / r[0], d[1] / r[1], d[2] / r[2]]))) } }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; idx.push(a, a + n, b, b, a + n, b + n) } return geo(pos, nrm, idx, kind, col, rough, ao)
}
const slab = (c: V3, h: V3, kind: number, col: V3 = [1, 1, 1], rough = 0.8): Geo => { const pos: number[] = [], nrm: number[] = [], idx: number[] = []; for (let a = 0; a < 3; a++) for (const s of [-1, 1]) { const u = (a + 1) % 3, w = (a + 2) % 3, v = pos.length / 3; for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const P: V3 = [0, 0, 0]; P[a] = s * h[a]; P[u] = p * h[u]; P[w] = q * h[w]; pos.push(...add(c, P)); const N: V3 = [0, 0, 0]; N[a] = s; nrm.push(...N) } if (s > 0) idx.push(v, v + 1, v + 2, v, v + 2, v + 3); else idx.push(v, v + 2, v + 1, v, v + 3, v + 2) } return geo(pos, nrm, idx, kind, col, rough, 0.95) }

export interface Pose { /** how far the chest leans forward, radians */ lean: number; /** hand and foot of the right side; the left mirrors it */ hand: V3; foot: V3; knee: V3; /** knees drawn together or apart is in knee.x */ bag?: boolean; /** both legs to the left, as many women ride pillion */ aside?: boolean; feet?: boolean }
/** Hands, knees and feet relative to the seat, measured on the vehicle models (grips and footrests). */
export const POSES: Record<string, Pose> = {
  scooter: { lean: 0.1, hand: [0.29, 0.25, -0.47], knee: [0.1, 0.1, -0.44], foot: [0.1, -0.4, -0.4] },
  bike: { lean: 0.2, hand: [0.34, 0.22, -0.5], knee: [0.2, 0.07, -0.42], foot: [0.19, -0.42, -0.14] },
  classic: { lean: 0.06, hand: [0.45, 0.26, -0.43], knee: [0.22, 0.05, -0.43], foot: [0.2, -0.42, -0.2] },
  cycle: { lean: 0.28, hand: [0.26, 0.18, -0.5], knee: [0.11, -0.12, -0.36], foot: [0.12, -0.56, -0.2] },
  pillion: { lean: 0.08, hand: [0.13, 0.12, -0.3], knee: [0.23, 0.06, -0.36], foot: [0.21, -0.36, -0.12] },
  aside: { lean: 0.03, hand: [0.16, 0.1, -0.2], knee: [0, 0, 0], foot: [0, 0, 0], aside: true },
  auto: { lean: 0.1, hand: [0.3, 0.33, -0.36], knee: [0.17, 0.12, -0.42], foot: [0.15, -0.36, -0.4] },
  car: { lean: -0.16, hand: [0.17, 0.32, -0.4], knee: [0.13, 0.16, -0.42], foot: [0.12, -0.2, -0.78] },
  sit: { lean: -0.06, hand: [0.12, 0.17, -0.28], knee: [0.12, 0.12, -0.44], foot: [0.12, -0.34, -0.42] },
}
/** A seated person, 1.68 m tall when standing. lod 0: about 1400 triangles with all headgear, 1: 550, 2: 190. */
export function person(p: Pose, lod: number, woman = false): Geo {
  const n = [10, 6, 4][lod], g: Geo[] = [], cl = Math.cos(p.lean), sl = Math.sin(p.lean), hip: V3 = [0, 0.09, 0.0], T = (x: number, y: number, z: number): V3 => [x, hip[1] + y * cl + z * sl, hip[2] - y * sl + z * cl], w = woman ? 0.9 : 1
  // trunk, from the seat to the neck
  const trunk: [number, number, number, number][] = [[-0.07, 0.165, 0.135, 0], [0.04, 0.17, 0.13, 0], [0.18, 0.145 * w, 0.105, 0.0], [0.34, 0.172 * w, 0.118, -0.012], [0.46, 0.178 * w, 0.105, -0.005], [0.535, 0.1, 0.07, 0.005], [0.57, 0.052, 0.052, 0]]
  const use = lod === 0 ? trunk : lod === 1 ? [trunk[0], trunk[1], trunk[3], trunk[4], trunk[6]] : [trunk[0], trunk[3], trunk[6]]
  g.push(tube(use.map(([y, a, b, z]) => [T(0, y, z), a, b]), lod === 0 ? 12 : n, KIND.SHIRT))
  // head, hair and helmet share a place; the shader shows one of them
  const head = T(0, 0.715, -0.03), hn = [10, 6, 4][lod], hm = [7, 3, 2][lod]
  if (lod < 2) g.push(tube([[T(0, 0.53, 0), 0.055, 0.055], [T(0, 0.64, -0.01), 0.05, 0.052]], n, KIND.SKIN))
  g.push(egg(head, [0.076, 0.115, 0.095], hn, hm, KIND.SKIN)); g.push(egg(add(head, [0, 0.018, 0.016]), [0.088, 0.118, 0.106], hn, hm, KIND.HAIR, 0.5, 0.36, [1, 1, 1], 0.6))
  if (woman && lod < 2) g.push(tube([[add(head, [0, 0.0, 0.09]), 0.045, 0.035], [add(head, [0, -0.16, 0.12]), 0.05, 0.03], [add(head, [0, -0.33, 0.1]), 0.02, 0.015]], 6, KIND.HAIR, [1, 0, 0], [1, 1, 1], 0.6))
  g.push(egg(add(head, [0, 0.02, 0.008]), [0.125, 0.14, 0.15], hn + 2, hm, KIND.HELMET, 0.28, 0.2, [1, 1, 1], 0.28)); if (lod < 2) { const vis = egg(add(head, [0, 0.0, -0.016]), [0.118, 0.075, 0.138], hn, lod ? 2 : 4, KIND.HELMET, 0, 0.1, [0.012, 0.012, 0.014], 0.12); g.push(front(vis, head[2] - 0.05)) }
  // a scarf over head and face, against dust and sun
  if (lod < 2) g.push(egg(add(head, [0, -0.005, 0.0]), [0.094, 0.135, 0.113], hn, hm, KIND.SCARF, 0, 0, [1, 1, 1], 0.9)); if (lod < 2) g.push(tube([[T(0, 0.61, 0.0), 0.07, 0.075], [T(0, 0.5, -0.01), 0.15, 0.11]], n, KIND.SCARF, [1, 0, 0], [1, 1, 1], 0.9))
  // backpack
  g.push(lod === 0 ? tube([[T(0, 0.1, 0.17), 0.12, 0.05], [T(0, 0.16, 0.2), 0.15, 0.085], [T(0, 0.36, 0.2), 0.145, 0.08], [T(0, 0.47, 0.16), 0.11, 0.045]], 8, KIND.VISOR, [1, 0, 0], [1, 1, 1], 0.7) : slab(T(0, 0.29, 0.18), [0.14, 0.19, 0.075], KIND.VISOR, [1, 1, 1], 0.7))
  for (const s of [-1, 1]) {
    const sh = T(s * 0.19 * w, 0.47, 0), hd: V3 = [p.hand[0] * s, p.hand[1], p.hand[2]], mid = mul(add(sh, hd), 0.5), reach = Math.hypot(...sub(hd, sh)), sag = Math.sqrt(Math.max(0.0004, 0.29 * 0.29 - reach * reach / 4)), el: V3 = [mid[0] + s * sag * 0.55, mid[1] - sag * 0.75, mid[2] + sag * 0.35]
    const cuff: V3 = add(el, mul(sub(hd, el), 0.35))
    if (lod < 2) { g.push(tube([[add(sh, [-s * 0.03, 0.02, 0]), 0.05, 0.05], [sh, 0.06, 0.058], [mul(add(sh, el), 0.5), 0.05, 0.05], [el, 0.043, 0.045], [cuff, 0.041, 0.041]], lod ? 5 : 8, KIND.SHIRT, [0, 0, 1])); g.push(tube([[cuff, 0.036, 0.036], [hd, 0.026, 0.026], [add(hd, mul(norm(sub(hd, el)), 0.07)), 0.034, 0.026]], lod ? 5 : 7, KIND.SKIN, [0, 0, 1])) }
    else g.push(tube([[sh, 0.055, 0.055], [el, 0.045, 0.045], [hd, 0.032, 0.032]], 4, KIND.SHIRT, [0, 0, 1]))
    // legs; side-saddle has both over the left edge
    const hj: V3 = p.aside ? [-0.06, 0.05, s * 0.09 - 0.02] : [s * 0.085, 0.05, -0.02], kn: V3 = p.aside ? [-0.42, 0.04, s * 0.085 - 0.06] : [s * p.knee[0], p.knee[1], p.knee[2]], ft: V3 = p.aside ? [-0.4, -0.4, s * 0.06 - 0.1] : [s * p.foot[0], p.foot[1], p.foot[2]], sd: V3 = p.aside ? [0, 0, 1] : [1, 0, 0]
    const an = add(ft, [0, 0.07, 0]); if (lod < 2) g.push(tube([[hj, 0.086, 0.082], [mul(add(hj, kn), 0.5), 0.076, 0.074], [kn, 0.058, 0.06], [add(kn, mul(sub(an, kn), 0.35)), 0.055, 0.058], [an, 0.042, 0.046]], lod ? 5 : 8, KIND.LEGS, sd)); else g.push(tube([[hj, 0.082, 0.08], [kn, 0.058, 0.06], [an, 0.045, 0.045]], 4, KIND.LEGS, sd))
    const to: V3 = p.aside ? [-0.13, 0, -0.05] : [s * 0.02, 0, -0.17]; if (lod < 2) g.push(tube([[add(ft, [0, 0.045, 0.05]), 0.036, 0.04], [add(ft, [0, 0.04, 0]), 0.043, 0.042], [add(ft, mul(to, 0.7)), 0.045, 0.028], [add(ft, to), 0.028, 0.018]], lod ? 5 : 7, KIND.SHOE, sd, [1, 1, 1], 0.6))
  }
  // a long kurta falls over the thighs
  if (woman && lod < 2 && !p.aside) g.push(tube([[[0, 0.1, 0.09], 0.16, 0.06], [[0, 0.13, -0.12], 0.19, 0.075], [[0, 0.12, -0.36], p.knee[0] + 0.08, 0.06]], n, KIND.SHIRT)); if (p.aside && lod < 2) g.push(tube([[[0.09, 0.09, 0], 0.15, 0.07], [[-0.18, 0.08, -0.03], 0.17, 0.09], [[-0.43, 0.02, -0.06], 0.16, 0.08], [[-0.44, -0.16, -0.08], 0.17, 0.05]], n, KIND.SHIRT, [0, 0, 1]))
  return join(g)
}
/** Keeps only the triangles in front of z (a visor is the front of an egg). */
function front(g: Geo, z: number): Geo { const idx: number[] = []; for (let t = 0; t < g.idx.length; t += 3) { const m = (g.pos[g.idx[t] * 3 + 2] + g.pos[g.idx[t + 1] * 3 + 2] + g.pos[g.idx[t + 2] * 3 + 2]) / 3; if (m < z) idx.push(g.idx[t], g.idx[t + 1], g.idx[t + 2]) } return { ...g, idx: Uint32Array.from(idx) } }
