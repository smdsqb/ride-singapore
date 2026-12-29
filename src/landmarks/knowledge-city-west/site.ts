import type { Mesher, V3 } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS, type Look } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { pylon } from '../knowledge-city/pylon'
import type { Piece } from './blocks'
import { lattices, roofs } from './canopy'
import { campus, small } from './front'
import { median, medianStones } from './median'
import { WIDE } from './road'
import { text, width } from './type'
import { fr, foot, gsc, on, rnd, road, sc, type P } from './frame'

/**
 * Small buildings between the blocks. Their outlines and heights come from the height raster of 2023 (Google Open Buildings 2.5D, CC BY 4.0);
 * no photo shows them, so what each one is and looks like is a guess. Two more blobs of the raster, in the courts of Orwell and Argus, are the folded roofs in canopy.ts.
 */
export type Kind = 'garden' | 'service' | 'pavilion' | 'walk' | 'ramp' | 'shaft' | 'atrium'
export interface Shed { id: string; kind: Kind; h: number; p: readonly P[] }
/** Beds of the raised garden in the front frame, s and d from, to. */
export const GARDEN: readonly (readonly [number, number, number, number])[] = [[114, 115.5, 25, 56.5], [99, 113, 24.3, 25.6], [98.6, 99.8, 27, 36], [109, 113, 45, 53], [111, 113, 29, 34]]
export const SHEDS: readonly Shed[] = [
  { id: 'v3daa8e0233', kind: 'ramp', h: 5.2, p: [[-240.3, 546.1], [-221.4, 524.4], [-227.1, 518.5], [-246.1, 540.4]] },
  { id: 'v4ee0d596d1', kind: 'service', h: 9.8, p: [[-255.9, 572.6], [-245, 559], [-254.6, 551.3], [-265.5, 564.8]] },
  { id: 'v37678d09fd', kind: 'service', h: 8.2, p: [[-217.9, 395.8], [-212.7, 389.6], [-236.2, 370], [-241.4, 376.3]] },
  { id: 'v6832878938', kind: 'walk', h: 6.3, p: [[-214.3, 388.2], [-201.2, 372.4], [-204.9, 369.3], [-218.1, 385.1]] },
  { id: 'vd01e76e715', kind: 'pavilion', h: 7.1, p: [[-237.9, 316.8], [-220.1, 297.2], [-229.1, 290.4], [-245, 311.4]] },
  { id: 've5278898f8', kind: 'service', h: 7.9, p: [[-201.4, 409.5], [-196.3, 403.3], [-209.3, 392.5], [-214.4, 398.7]] },
  { id: 'vf740baca0f', kind: 'walk', h: 6.3, p: [[-193.6, 400], [-188.3, 393.7], [-193.1, 389.8], [-198.4, 396.1]] },
  { id: 'g-274_576', kind: 'garden', h: 5.6, p: [[-276.6, 602.5], [-254.7, 576.5], [-268.4, 564.9], [-290.3, 590.8]] }, // the raster's two blobs here (11.9 and 11.5 m) are the trees of a raised garden: owner's picture 26, +-1.5 m
]
const glow = { col: 0xfff0d2, glow: 0.8, rough: 0.5, age: 0 }
function shed(m: Mesher, ctx: Ctx, near: boolean, s: Shed) {
  const g = s.p.map(q => foot(ctx, q)), lo = Math.min(...g), hi = Math.max(...g), top = lo + s.h, seed = Math.round(-s.p[0][0]); const side = (f: (L: number, i: number) => void) => s.p.forEach((A, i) => on(m, A, s.p[(i + 1) % s.p.length], L => f(L, i)))
    if (s.kind === 'garden') { // raised garden between Argus and Orwell: white wall to the road, dark louvres towards Argus, paved circles and beds on top (plants.ts plants them). guess: what is inside, the beds' places
      m.look({ tex: TEX.concrete, col: 0xbab6ab, rough: 0.9, age: 0.3 }).cap(s.p, top); side((L, i) => { m.look(i === 2 ? { col: near ? 0x2f3335 : 0x5c6163, rough: 0.85 } : { tex: TEX.plaster_clean, col: 0xe2e0d8, rough: 0.8, age: 0.4 }).quad([0, lo - 1.5, 0], [L, lo - 1.5, 0], [L, top, 0], [0, top, 0]); if (!near) return
        m.look({ tex: TEX.plaster_clean, col: 0xe6e4dc, rough: 0.8, age: 0.35 }).box(L / 2, top - 0.25, 0, L + 0.36, 0.95, 0.36, i === 2 ? '' : 'b'); m.look({ col: 0x9da2a3, rough: 0.5, metal: 0.4 }); m.bar([0, top + 1.05, 0], [L, top + 1.05, 0], 0.035, 0.035, 4); for (let x = 0.2; x < L; x += 2.2) m.bar([x, top + 0.7, 0], [x, top + 1.05, 0], 0.03, 0.03, 4)
        if (i !== 2) { m.look({ col: 0xa9a69c, rough: 0.8, age: 0 }); for (let x = 3.6; x < L - 1; x += 3.6) m.quad([x, lo - 1, 0.012], [x + 0.03, lo - 1, 0.012], [x + 0.03, top - 0.25, 0.012], [x, top - 0.25, 0.012]); return }
        m.look({ tex: PATTERN.bars, pitch: 0.26, fill: 0.62, col: 0x8b9092, rough: 0.55 }, BUCKET.CUT).quad([0.4, lo - 1, 0.16], [L - 0.4, lo - 1, 0.16], [L - 0.4, top - 0.3, 0.16], [0.4, top - 0.3, 0.16]); m.look({ col: 0x6d7274, rough: 0.6 }); for (let x = 0; x <= L + 0.01; x += L / 8) m.box(x, lo - 1, 0.1, 0.2, top - lo + 0.75, 0.24, 'ntb') })
      if (!near) return; const ringAt = (a: number, b: number, r: number): P[] => Array.from({ length: 14 }, (_, i) => fr(a + Math.cos(i * Math.PI / 7) * r, b - Math.sin(i * Math.PI / 7) * r))
      for (const [a, b, r] of [[106, 36.5, 4.4], [102.2, 44, 3.2]] as const) { m.look({ tex: TEX.concrete, col: 0x4f4c46, rough: 0.9 }).cap(ringAt(a, b, r), top + 0.012); m.look({ tex: TEX.concrete, col: 0xc6c1b4, rough: 0.9 }).cap(ringAt(a, b, r - 0.3), top + 0.024); m.look({ tex: TEX.concrete, col: 0x8b877d, rough: 0.9 }).cap(ringAt(a, b, r * 0.4), top + 0.036) }
      for (const [a, b, c, d] of GARDEN) { const q = [fr(a, c), fr(b, c), fr(b, d), fr(a, d)]; m.look({ tex: TEX.plaster_clean, col: 0xcfccc2, rough: 0.8 }).prism(q[1][0] ? [q[1], q[2], q[3], q[0]] : q, top - 0.1, top + 0.42, false); m.look({ tex: TEX.leaf_litter, col: 0x4d4a2c, rough: 0.95 }).cap([q[1], q[2], q[3], q[0]], top + 0.42) }
      return }
    if (s.kind === 'pavilion' || s.kind === 'atrium') { const n = Math.max(1, Math.round((top - lo - 1.2) / 4)), y0 = Math.min(hi, lo + 1)
      side(L => { m.glass(0x4a6a78, 0.45, 0.8, seed, { rooms: ROOMS.lobby, joints: 2, spandrel: 0.2 }).quad([0.6, y0, -0.6], [L - 0.6, y0, -0.6], [L - 0.6, top - 0.45, -0.6], [0.6, top - 0.45, -0.6], 0, 0, Math.round(L / 1.6), n); if (near) m.look({ tex: TEX.granite_clad, col: 0x8b8a86, rough: 0.4 }).box(L / 2, lo - 1.5, -0.4, L - 0.3, y0 - lo + 1.9, 0.5, 'bn')
        if (near) { m.look({ col: 0xe0e1dc, rough: 0.5, age: 0.3 }); for (let k = 1; k < n; k++) m.box(L / 2, y0 + (top - 0.6 - y0) * k / n - 0.35, -0.5, L, 0.35, 0.4, 'n'); m.look({ col: 0xd3d5d3, rough: 0.5 }); const c = Math.max(1, Math.round(L / 6)); for (let i = 0; i <= c; i++) m.bar([0.3 + (L - 0.6) * i / c, lo - 1, 0.3], [0.3 + (L - 0.6) * i / c, top - 0.5, 0.3], 0.14, 0.14, 6); m.look(glow); for (let x = 1.5; x < L; x += 3) m.box(x, top - 0.55, 0.2, 0.7, 0.05, 0.14, 't') } })
      m.look({ col: 0xe0e1dc, rough: 0.5, age: 0.35 }); side(L => m.box(L / 2, top - 0.5, 0.1, L + 1.6, 0.5, 1.6, 'n')); m.look(s.kind === 'atrium' ? { tex: TEX.lawn, col: 0x4c6636 } : { tex: TEX.concrete, col: 0xaaa69c, rough: 0.9 }).cap(s.p, top - 0.1)
    } else if (s.kind === 'service' || s.kind === 'shaft') { const shaft = s.kind === 'shaft'
      m.look(shaft && s.h > 20 ? { tex: TEX.acp_panel, col: 0xa3a7a8, rough: 0.5, age: 0.3 } : { tex: TEX.plaster_stained, col: 0xc9c5ba, rough: 0.85, age: 0.5 }).prism(s.p, lo - 1.5, top, false); m.look({ tex: TEX.concrete, col: 0x9c988f }).cap(s.p, top - (near ? 0.7 : 0)); if (!near) return
      side((L, i) => { m.look({ col: 0xb9b6ac, rough: 0.8 }).box(L / 2, top - 0.02, -0.1, L, 0.14, 0.34, ''); m.quad([L, top - 0.7, -0.2], [0, top - 0.7, -0.2], [0, top, -0.2], [L, top, -0.2]); const n = Math.max(1, Math.round((top - lo) / 4)), c = Math.max(1, Math.floor(L / 3.4))
        for (let k = 0; k < n; k++) for (let j = 0; j < c; j++) { const x = (j + 0.5) * L / c, y = hi + 0.5 + k * (top - hi - 0.8) / n, w = Math.min(2.2, L / c - 0.8), door = !shaft && k === 0 && (j + i) % 3 === 0; if (w < 0.6) continue
          if (door) { m.look({ tex: TEX.shutter, col: 0x7d8890, rough: 0.5, metal: 0.3 }).box(x, lo - 0.1, 0.02, w, 2.9 + hi - lo, 0.06, 'nb'); continue } m.look({ col: 0x2a3036, rough: 0.7, age: 0 }).quad([x - w / 2, y, 0.04], [x + w / 2, y, 0.04], [x + w / 2, y + 1.9, 0.04], [x - w / 2, y + 1.9, 0.04]); m.look({ tex: PATTERN.slats, pitch: 0.16, fill: 0.55, col: 0x8d969c, rough: 0.5 }, BUCKET.CUT).quad([x - w / 2, y, 0.09], [x + w / 2, y, 0.09], [x + w / 2, y + 1.9, 0.09], [x - w / 2, y + 1.9, 0.09]) } })
      if (!shaft) { const c = s.p.reduce((q, r) => [q[0] + r[0] / 4, q[1] + r[1] / 4], [0, 0]); m.look({ col: 0x1d1f22, rough: 0.6 }); for (const d of [-2, 1]) m.lathe(c[0] + d, top - 0.6, c[1] + d * 0.6, [[1, 0], [1, 1.5], [0.35, 1.8], [0.01, 1.82]], 8) }
    } else if (s.kind === 'walk') { m.look({ col: 0xe0e1dc, rough: 0.5, age: 0.3 }).cap(s.p, hi + 5).cap(s.p, hi + 4.75, false); side(L => { m.look({ col: 0xe0e1dc, rough: 0.5 }).quad([0, hi + 4.75, 0], [L, hi + 4.75, 0], [L, hi + 5, 0], [0, hi + 5, 0]); if (!near) return; m.look({ col: 0x8f979c, rough: 0.4, metal: 0.4 }); if (L > 8) for (let x = 1; x < L; x += 4.8) m.bar([x, lo - 0.5, -0.4], [x, hi + 4.75, -0.4], 0.09, 0.09, 6) })
    } else { // ramp to the basements: parapet walls, steel hoops with clear sheet, dark mouth, height bar
      const [A, B, , D] = s.p, w = Math.hypot(D[0] - A[0], D[1] - A[1]); on(m, A, B, L => { const y = (t: number) => foot(ctx, [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]), N = near ? 8 : 4, arc = (i: number): [number, number] => { const t = Math.PI * i / N; return [-w / 2 + Math.cos(t) * w / 2, 1 + Math.sin(t) * 3.2] }, y0 = Math.min(y(0), y(1))
        m.look({ tex: TEX.concrete, col: 0xa9a59b, rough: 0.85, age: 0.6 }); for (const z of [-0.12, -w + 0.12]) m.box(L / 2, y0 - 1.5, z, L, 2.6 + Math.abs(y(0) - y(1)), 0.24); m.look({ col: 0xd8e2e2, rough: 0.35, age: 0.5 }); for (let i = 0; i < N; i++) { const a = arc(i), b = arc(i + 1); m.quad([0, y0 + a[1], a[0]], [L, y0 + a[1], a[0]], [L, y0 + b[1], b[0]], [0, y0 + b[1], b[0]]); if (near) m.quad([L, y0 + a[1] - 0.02, a[0]], [0, y0 + a[1] - 0.02, a[0]], [0, y0 + b[1] - 0.02, b[0]], [L, y0 + b[1] - 0.02, b[0]]) }
        m.look({ col: 0x0d0f12, rough: 0.9, age: 0 }); for (const [x, f] of [[1.2, -1], [L - 1.2, 1]] as const) { m.push().move(x, 0, -w / 2).turn(f * -90); let l: [number, number] = [w / 2 - 0.15, y0 - 0.5]; for (let i = 0; i <= N + 1; i++) { const t = Math.PI * i / N, r: [number, number] = i > N ? [0.15 - w / 2, y0 - 0.5] : [Math.cos(t) * (w / 2 - 0.12), y0 + 0.95 + Math.sin(t) * 3.12], a = m.v(0, y0 - 0.5, 0, 0, 0, 1, 0, 0), b = m.v(l[0], l[1], 0, 0, 0, 1, 0, 0), c = m.v(r[0], r[1], 0, 0, 0, 1, 0, 0); m.tri(a, b, c); l = r } m.pop() } if (!near) return
        m.look({ col: 0x6d757b, rough: 0.5, metal: 0.4 }); for (let x = 0; x <= L + 0.01; x += L / 9) for (let i = 0; i < N; i++) { const a = arc(i), b = arc(i + 1); m.bar([x, y0 + a[1] + 0.05, a[0]], [x, y0 + b[1] + 0.05, b[0]], 0.05, 0.05, 4) }
        for (const x of [-0.05, L + 0.05]) for (let i = 0; i < 10; i++) m.look({ col: i % 2 ? 0x1c1c1c : 0xe8b21c, rough: 0.6, age: 0.3 }).box(x, y0 + 2.5, -0.4 - (w - 0.8) * (i + 0.5) / 10, 0.1, 0.2, (w - 0.8) / 10, '') }) }
}
export const sheds: Piece[] = [...SHEDS.map((s): Piece => (m, ctx, near) => shed(m, ctx, near, s)), ...roofs]
/**
 * Knowledge City Road side, s along the road, c into the campus: kerb at 3.6, grey footpath to 6.9 (ground bake), then planted terraces from `front` on, railing at `c`, clipped hedge behind it (real plants, plants.ts). The gaps are the gates.
 * guess: the distances from the kerb. `low`: terrace without railing before the ARGUS pavilion and the ORWELL frame. hedge: from, to, metres further back.
 */
export const WALL = { front: 6.95, c: 11.35, runs: [[3.2, 48], [64.5, 71.6], [124.8, 217.4], [227.8, 231.6]] as [number, number][], low: [[48, 64.5], [217.4, 227.8]] as [number, number][], hedge: [[3.2, 48, 0], [64.5, 71.6, 0.75], [124.8, 217.4, 0], [227.8, 231.6, 0.75]] as [number, number, number][] }
/** Depth of the letters: just before the hedge, above the railing. */
const LETTERS = -11.2
/** The same wall up the side road, from the corner at (-180, 712) to the front half's bounds. */
export const SIDE: [P, P] = [WIDE ? [-169.4, 698.1] : [-180.6, 711.4], [-122.5, 642.5]] // on the wide road it begins behind the island of gate 8
/**
 * Gates on Knowledge City Road, street view of April 2026 (dossier 7b). s: middle of the lane, w: free width, cab: cabin. The first one, on the mapped lane west of Argus,
 * was not described: guess. No cabin and no barrier were seen at gate 9.
 */
export const GATES = [{ s: 0.25, w: 8.8, cab: -4.6 }, { s: 85.75, w: 18.8, cab: 85.75 }, { s: 118.8, w: 9.4, cab: NaN }, { s: 247, w: 12.4, cab: 254.9 }]
const board = (m: Mesher, x: number, y: number, z: number, w: number, h: number, bg: number, lines: [string, number, number][], g = 0.1) => { m.look({ col: bg, rough: 0.5, glow: g, age: 0.25 }).box(x, y, z, w, h, 0.05, ''); const n = lines.length, gap = (h - lines.reduce((q, l) => q + l[1], 0)) / (n + 1); let t = y + h; for (const [s, lh, col] of lines) { t -= gap + lh; m.look({ col, rough: 0.5, glow: g * 2, age: 0 }); text(m, s, x, t, z + 0.025, Math.min(lh, w * 0.88 / width(s, 1)), 0.012) } }
export { board }
/** Along the lane: rubble stone 0.75 m high, on it a fence of flat grey steel fins, stepped with the slope (survey, "What repeats"); drawn along x at depth z. */
function fence(m: Mesher, a: number, b: number, z: number, g: (x: number) => number) {
  const n = Math.max(1, Math.round((b - a) / 9.6)), d = (b - a) / n
  for (let i = 0; i < n; i++) { const s0 = a + i * d, s1 = s0 + d, y = Math.max(g(s0), g(s1)) + 0.75, lo = Math.min(g(s0), g(s1)) - 1, x = (s0 + s1) / 2
    m.look({ tex: TEX.stone_rubble, col: 0x8d8a83, rough: 0.95, age: 0.5 }).box(x, lo, z, d, y - lo, 0.42); m.look({ tex: TEX.granite_clad, col: 0x9d9a93, rough: 0.6 }).box(x, y, z, d, 0.07, 0.5, ''); m.look({ tex: PATTERN.bars, pitch: 0.16, fill: 0.38, col: 0x8b9094, rough: 0.5 }, BUCKET.CUT).quad([s0, y + 0.07, z], [s1, y + 0.07, z], [s1, y + 1.45, z], [s0, y + 1.45, z])
    m.look({ col: 0x777c80, rough: 0.5, metal: 0.4 }); for (let k = 0; k < 4; k++) m.box(s0 + d * k / 4, y + 0.07, z, 0.07, 1.48, 0.07, 'b'); m.box(x, y + 1.4, z, d, 0.05, 0.06, '').box(x, y + 0.16, z, d, 0.05, 0.06, '') }
}
const roadside = (f: (m: Mesher, ctx: Ctx, g: (s: number, c: number) => number) => void): Piece => (m, ctx) => road(m, () => f(m, ctx, (s, c) => gsc(ctx, s, c)))
/** Guard cabin and red and white booms of one gate. */
const gate = (G: (typeof GATES)[number]) => roadside((m, _, g) => {
  const y = g(G.s, 13), c = G.cab, b = c === c ? g(c, 14) : 0, wide = G.w > 13; if (c === c) { m.look({ tex: TEX.acp_panel, col: 0x8a7d70, rough: 0.6 }).box(c, b - 1, -14.4, 2.4, 2, 2.6)
  m.glass(0x46555a, 0.3, 1, 31, { rooms: ROOMS.shop, spandrel: 0.08, joints: 2 }); for (const [q, W, t] of [[0, 1.15, 1.25], [90, 1.25, 1.15], [180, 1.15, 1.25], [270, 1.25, 1.15]]) { m.push().move(c, b + 1, -14.4).turn(q); m.quad([-W, 0, t], [W, 0, t], [W, 1.6, t], [-W, 1.6, t], 0, 0, 2, 1); m.pop() }
  m.look({ col: 0xe6e3da, rough: 0.6, age: 0.45 }).box(c, b + 2.6, -14.4, 3.8, 0.2, 4, '') }
  // booms stand open: yellow housing, red and white arm on a hinge, short tail with its weight. At the wide gate both hang on the middle island, elsewhere one on each side
  if (c === c) for (const q of [-1, 1]) { const s = wide ? G.s + q * 1.9 : G.s + q * (G.w / 2 - 0.75), dir = wide ? q : -q, len = Math.min(4.6, wide ? 4.6 : G.w / 2 - 1.2), v = g(s, 13.4); m.look({ col: 0xe8a11d, rough: 0.5, age: 0.3 }).box(s, v - 0.2, -13.4, 0.34, 1.22, 0.34); m.look({ col: 0x2b2d30, rough: 0.6 }).box(s, v + 1.02, -13.4, 0.36, 0.05, 0.36, '').box(s, v - 0.2, -13.4, 0.42, 0.24, 0.42)
    m.push().move(s, v + 0.9, -13.17).roll(dir * 76); m.look({ col: 0x6a6e72, rough: 0.5, metal: 0.5 }).box(0, -0.09, 0, 0.2, 0.18, 0.12, '').box(-dir * 0.42, -0.1, 0, 0.22, 0.2, 0.1, ''); for (let i = 0; i < 10; i++) m.look({ col: i % 2 ? 0xc8262b : 0xf1efe8, rough: 0.5, age: 0.2 }).box(dir * (len * (i + 0.5) / 10 - 0.3), -0.045, 0, len / 10, 0.09, 0.045, ''); m.pop() }
})
const TAUPE = { tex: TEX.acp_panel, col: 0x86786a, rough: 0.5, metal: 0.25, age: 0.25 }
/** Long flat portal over a gate: roof plate from s0 to s1, clear height h, end walls, square posts at `posts`, light strips under it. */
function portal(m: Mesher, g: (s: number, c: number) => number, s0: number, s1: number, c: number, d: number, h: number, t: number, ends: number, posts: number[], stone: boolean, roof: Look = TAUPE) {
  const y = Math.max(g(s0, c), g((s0 + s1) / 2, c), g(s1, c)), z = -c; m.look(roof).box((s0 + s1) / 2, y + h, z, s1 - s0, t, d, ''); m.look({ col: 0x4a433c, rough: 0.6, age: 0.1 }); for (let s = s0 + 1.5; s < s1; s += 1.5) m.box(s, y + h, z + d / 2 + 0.01, 0.03, t, 0.02, 'n')
  if (ends) for (const s of [s0, s1]) { const b = g(s, c) - 1; m.look(stone ? { tex: TEX.stone_rubble, col: 0xa1978a, rough: 0.95, age: 0.4 } : TAUPE).box(s, b, z, ends, y + h + t - b + (stone ? 1.6 : 0), d + 1.2) }
  for (const s of posts) for (const q of [-1, 1]) m.look({ col: 0x5d5349, rough: 0.5, metal: 0.3 }).box(s, g(s, c) - 0.6, z + q * (d / 2 - 0.5), 0.45, y + h - g(s, c) + 0.6, 0.45, 'tb')
  m.look(glow); for (let s = s0 + 2.5; s < s1 - 1; s += 3) m.box(s, y + h - 0.03, z, 1.4, 0.04, 0.1, 't')
}
/** Free-standing letters on thin posts, or on a frame. x is the middle, y the ground. */
const words = (m: Mesher, name: string, s: number, y: number, z: number, h: number, up: number, col: number, posts = true) => { m.look({ col, rough: 0.5, glow: 0.7, age: 0.05 }); text(m, name, s, y + up, z, h, 0.12, true); if (!posts) return; const w = width(name, h) / 2; m.look({ col: 0x8c9195, rough: 0.5, metal: 0.4 }); m.box(s, y + up - 0.07, z + 0.02, w * 2, 0.06, 0.06, ''); for (let q = -w + 0.2; q < w; q += 1.6) m.bar([s + q, y - 0.3, z], [s + q, y + up, z], 0.03, 0.03, 4) }
/** The two long portals on the road: from s0 to s1, middle line c, clear height h. */
export const PORTALS = { argus: { s0: 72.6, s1: 95.4, c: 16.4, h: 4.6 }, eight: { s0: 232.4, s1: 261.6, c: 17.6, h: 5.2 } }
/** Argus: flat portal over both lanes with taupe end walls, orange pylon 11 and green pylon 10; west of it the glass pavilion with its coloured bars, the letters, and the stepped water wall behind a white lattice. Order from the corridor survey, sizes from the dossier. */
const argus: Piece[] = [roadside((m, _, g) => { portal(m, g, PORTALS.argus.s0, PORTALS.argus.s1, PORTALS.argus.c, 5, PORTALS.argus.h, 0.7, 1.2, [85.75], false); pylon(m, 68.6, g(68.6, 11), -11, 0, 0xe07a1f, '11'); pylon(m, 97.6, g(97.6, 11), -11, 0, 0x3f8f4a, '10') }), roadside((m, _, g) => {
  const s = 56.5, y = Math.max(g(s - 6, 17), g(s + 6, 17)) + 0.25; m.look({ tex: TEX.granite_clad, col: 0x8b8a86, rough: 0.45 }).box(s, y - 2.25, -17.5, 13, 2.25, 6, 'b'); m.glass(0x1f4a41, 0.5, 0.9, 33, { rooms: ROOMS.lobby, spandrel: 0.03, joints: 2 }); for (const [q, W, t] of [[0, 6, 2.5], [90, 2.5, 6], [180, 6, 2.5], [270, 2.5, 6]]) { m.push().move(s, y, -17.5).turn(q); m.quad([-W, 0, t], [W, 0, t], [W, 3.6, t], [-W, 3.6, t], 0, 0, Math.round(W * 1.3), 1); m.pop() }
  m.look({ col: 0x33383b, rough: 0.5 }).box(s, y + 3.6, -17.5, 12.8, 0.35, 5.8, ''); [0x3f9a4c, 0xc8322b, 0x2b63b8, 0xe08a26].forEach((c, i) => m.look({ col: c, rough: 0.45, glow: 0.4, age: 0 }).box(s - 5.2 + i * 0.75, y + 0.1, -14.9, 0.34, 3.4, 0.1)); m.look({ col: 0xf4f4f0, rough: 0.5, glow: 0.8, age: 0 }); text(m, 'ARGUS', s + 2.2, y + 2.45, -14.98, 0.8, 0.08)
}), roadside((m, _, g) => { // stepped wall of black and grey granite, 12 m wide, water running over it
  for (let i = 0; i < 5; i++) for (let k = 0; k < 6; k++) { const s = 101.2 + k * 1.75, y = g(s, 15) - 0.4; m.look({ tex: TEX.granite_clad, col: (i + k) % 3 ? 0x24272b : 0x787b7e, rough: 0.15 }).box(s, y, -14.2 - i * 0.55, 1.75, 0.95 + i * 0.5 + (k % 2) * 0.12, 0.55, 'bn') }
  const y = g(105.6, 18); m.look({ col: 0xecece6, rough: 0.5, age: 0.2 }); for (let k = 0; k <= 8; k++) m.bar([100.4 + k * 1.3, y - 0.4, -17.4], [100.4 + k * 1.3, y + 4.4, -17.4], 0.05, 0.05, 4); for (let k = 0; k < 8; k++) for (const q of [0, 1]) m.bar([100.4 + k * 1.3, y + (q ? 0.8 : 4.2), -17.4], [101.7 + k * 1.3, y + (q ? 4.2 : 0.8), -17.4], 0.03, 0.03, 4)
})]
/** Gate 9: way out of the basements in a concrete frame, blue pylon. */
const nine = roadside((m, _, g) => { const y = g(118.8, 14.5); m.look({ tex: TEX.concrete, col: 0xaba79d, rough: 0.8, age: 0.5 }).box(118.8, y + 4.3, -15, 11.4, 1, 3.2, '').box(113.4, y - 1, -15, 0.7, 5.3, 3.2, 'tb').box(124.2, y - 1, -15, 0.7, 5.3, 3.2, 'tb'); board(m, 118.8, y + 4.42, -13.36, 4.4, 0.75, 0x1f4f9f, [['EXIT ONLY', 0.42, 0xf6f6f4]], 0.6); m.look(glow); for (const s of [116, 121.6]) m.box(s, y + 4.27, -15, 1.2, 0.04, 0.14, 't'); pylon(m, 111.6, g(111.6, 11), -11, 0, 0x2a62b4, '9') })
/** Gate 8 at the corner: portal of taupe and bronze panels about 30 m long between stone end walls, cabin, red pylon; ORWELL on a white slatted frame before it. The white canopy of the photo of 2020 stood here. */
const eight: Piece[] = [roadside((m, _, g) => { portal(m, g, PORTALS.eight.s0, PORTALS.eight.s1, PORTALS.eight.c, 6, PORTALS.eight.h, 1.4, 1.1, [237.6, 256.4], true); pylon(m, 230, g(230, 11), -11, 0, 0xc3322c, '8') }), roadside((m, _, g) => {
  const s = 222.7, y = g(s, 16.4); m.look({ col: 0xeeeee9, rough: 0.5, age: 0.15 }); for (let i = 0; i < 12; i++) m.box(s, y + 0.5 + i * 0.26, -16.4, 9, 0.14, 0.1); for (const q of [-4.4, 0, 4.4]) m.box(s + q, y - 0.4, -16.5, 0.14, 4.1, 0.14, 'b'); m.look({ col: 0x1f4a9a, rough: 0.45, glow: 0.7, age: 0 }); text(m, 'ORWELL', s, y + 1.25, -16.32, 1.5, 0.12, true) })]
/** Gate 7 on the lane between Orwell and Elixir: flat bronze-grey portal about 25 m long on two pairs of square posts, cabin, orange pylon. */
export const SEVEN = { at: [-98, 612] as P, u: [0.66, -0.7513] as P, len: 25, posts: [5.4, 19.6] }
const seven: Piece = (m, ctx) => { const { at: [x, z], u, len } = SEVEN, A: P = [x - u[0] * len / 2, z - u[1] * len / 2], g = (s: number) => foot(ctx, [A[0] + u[0] * s, A[1] + u[1] * s]); on(m, A, [A[0] + u[0] * len, A[1] + u[1] * len], () => { portal(m, g, 0, len, 0, 4.6, 4.8, 0.8, 0, SEVEN.posts, false, { tex: TEX.acp_panel, col: 0x77706a, rough: 0.45, metal: 0.35 }); pylon(m, -2, g(-2), 1.8, 0, 0xe07a1f, '7') }) }
/**
 * Between the gates there is no high wall (street view, April 2026): green and white kerb, planted terrace behind a low plaster wall, light grey railing with three rails, clipped hedge
 * 2.5 m high. guess: the distances from the kerb. The wall up the side road, not seen, stays a stone foot with a railing.
 */
const steps = (a: number, b: number, d: number, f: (s0: number, s1: number, i: number) => void) => { const n = Math.max(1, Math.round((b - a) / d)); for (let i = 0; i < n; i++) f(a + (b - a) * i / n, a + (b - a) * (i + 1) / n, i) }
/** Ground of the upper terrace, following the slope. */
const ledgeY = (g: (s: number, c: number) => number, s: number) => Math.max(g(s, WALL.front) + 0.42, g(s, WALL.c))
const terrace = ([a, b]: readonly [number, number], rail: boolean) => roadside((m, _, g) => {
  const next = [...WALL.runs, ...WALL.low].some(q => q[0] === b), F = WALL.front, B = WALL.c, zF = -F - 0.12, zR = -B; steps(a, b, 6, (s, e) => { const y = Math.max(g(s, F), g(e, F)) + 0.62, lo = Math.min(g(s, F), g(e, F)) - 0.8, q = Math.max(g(s, B), g(e, B), y - 0.2), w = e - s, x = (s + e) / 2
    m.look({ tex: TEX.plaster_old, col: 0xcfc9bd, rough: 0.85, age: 0.55 }).box(x, lo, zF, w, y - lo, 0.24, 'bt'); m.look({ tex: TEX.granite_clad, col: 0x9d9a93, rough: 0.5 }).box(x, y, zF, w, 0.05, 0.32, ''); m.look({ tex: TEX.soil_red, rough: 0.95 }).quad([s, y - 0.14, zF - 0.1], [e, y - 0.14, zF - 0.1], [e, q, zR], [s, q, zR]).quad([s, q, zR], [e, q, zR], [e, q - 0.7, zR - 0.9], [s, q - 0.7, zR - 0.9])
    const T = Math.max(y, q) + 0.01, zc = (zF + zR) / 2, zd = zF - zR - 0.04; for (const x of e > b - 0.01 && !next ? [s + 0.08, e - 0.08] : [s + 0.08]) { m.look({ tex: TEX.plaster_old, col: 0xcfc9bd, rough: 0.85, age: 0.55 }).box(x, lo, zc, 0.16, T - lo, zd, 'bst'); m.look({ tex: TEX.granite_clad, col: 0x9d9a93, rough: 0.5 }).box(x + (x < s + 0.1 ? 0.03 : -0.03), T, zc, 0.22, 0.05, zd, 'bs') }
    if (!rail) return; const p = ledgeY(g, s), r = ledgeY(g, e); m.look({ col: 0xb9bdbe, rough: 0.5, metal: 0.3 }); for (const h of [0.34, 0.68, 1.02]) m.bar([s, p + h, zR], [e, r + h, zR], 0.03, 0.03, 6); for (let k = 0; k < 3; k++) { const y1 = p + (r - p) * k / 3; m.box(s + w * k / 3, y1 - 0.3, zR, 0.06, 1.36, 0.06, 'b') } })
})
/** Free-standing letters before the hedge, bins and flags. */
const signs: Piece[] = [roadside((m, _, g) => { // two blue bins and blue flags on the terrace before Argus' court
  for (const s of [26, 26.8]) { const y = g(s, 6.5) + 0.13, z = -6.5; m.look({ col: 0x2457a6, rough: 0.5, age: 0.45 }).box(s, y + 0.05, z, 0.5, 0.5, 0.52, 'b').box(s, y + 0.55, z, 0.56, 0.42, 0.6, '').box(s, y + 0.97, z + 0.02, 0.6, 0.06, 0.68, '').box(s, y + 1.03, z, 0.5, 0.03, 0.56, 'b').box(s, y + 0.93, z - 0.36, 0.44, 0.04, 0.05, ''); m.look({ col: 0x1c1e20, rough: 0.8 }); for (const e of [-0.24, 0.24]) m.bar([s + e - 0.03, y + 0.1, z - 0.24], [s + e + 0.03, y + 0.1, z - 0.24], 0.1, 0.1, 8); m.look({ col: 0xe9e9e4, rough: 0.6, age: 0.4 }).box(s, y + 0.62, z + 0.302, 0.24, 0.24, 0.006, '') } for (const s of [16, 20, 24]) { const y = g(s, 10); m.look({ col: 0xb9bdbe, rough: 0.4, metal: 0.4 }).bar([s, y, -10], [s, y + 5.2, -10], 0.04, 0.03, 5); m.look({ col: 0x2b5fb4, rough: 0.8, age: 0.1 }).quad([s + 0.05, y + 3.2, -10], [s + 0.75, y + 3.1, -9.9], [s + 0.75, y + 5, -9.9], [s + 0.05, y + 5.1, -10]).quad([s + 0.75, y + 3.1, -9.92], [s + 0.05, y + 3.2, -10.02], [s + 0.05, y + 5.1, -10.02], [s + 0.75, y + 5, -9.92]) } }), roadside((m, _, g) => { words(m, 'SATTVA', 38.2, ledgeY(g, 38.2), LETTERS, 0.5, 2.42, 0xf4f4f0, false); words(m, 'KNOWLEDGE CITY', 41, ledgeY(g, 41), LETTERS, 0.95, 1.25, 0xf4f4f0); words(m, 'KNOWLEDGE CITY', 181, ledgeY(g, 181), LETTERS, 1.05, 1.25, 0xf4f4f0, false) })]
const beside: Piece = (m, ctx) => on(m, SIDE[0], SIDE[1], L => fence(m, 0, L, 0, x => foot(ctx, [SIDE[0][0] + (SIDE[1][0] - SIDE[0][0]) * x / L, SIDE[0][1] + (SIDE[1][1] - SIDE[0][1]) * x / L])))
const walls: Piece[] = [...WALL.runs.map(q => terrace(q, q[1] - q[0] > 8)), ...WALL.low.map(q => terrace(q, false)), beside]
/** Grey tube railing along the footpath near the corner, two rows (photo). */
const tubes: Piece[] = [roadside((m, _, g) => { m.look({ col: 0x9a9da0, rough: 0.5, metal: 0.4 }); for (const [a, b, c] of [[222, 239, 6.3], [254, 260, 6.3]]) for (let s = a; s < b - 0.1; s += 2.4) { const e = Math.min(b, s + 2.4), p = g(s, c), q = g(e, c); m.bar([s, p - 0.3, -c], [s, p + 1.1, -c], 0.035, 0.035, 5); for (const h of [0.3, 0.57, 0.84, 1.1]) m.bar([s, p + h, -c], [e, q + h, -c], 0.028, 0.028, 4) } })]
/** Grey picket hoarding, 2.5 m, before the north half of the cream wall (survey A 1700): from the end of the fence to gate 7. guess: depth and joints. */
export const PICKET: [P, P] = [SIDE[1], [-107.4, 622.8]]
const picket: Piece = (m, ctx) => on(m, PICKET[0], PICKET[1], L => { const n = Math.round(L / 2.4), d = L / n, g = (x: number) => foot(ctx, [PICKET[0][0] + (PICKET[1][0] - PICKET[0][0]) * x / L, PICKET[0][1] + (PICKET[1][1] - PICKET[0][1]) * x / L])
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * d, y = Math.max(g(x - d / 2), g(x + d / 2)) + 0.05, h = 2.45 - 0.05 * rnd(i * 3.3); m.look({ col: 0x5f6467, rough: 0.7, metal: 0.3, age: 0.5 }).box(x, y - 0.4, 0, d - 0.04, h + 0.36, 0.03); m.look({ col: 0x44494c, rough: 0.6, metal: 0.4 }).box(i * d, y - 0.5, -0.06, 0.07, h + 0.55, 0.07, 'b')
    m.look({ tex: PATTERN.bars, pitch: 0.2, fill: 0.82, col: [0x9a9fa2, 0x92979a, 0xa1a5a7][i % 3], rough: 0.6, metal: 0.2, age: 0.6 }, BUCKET.CUT).quad([x - d / 2 + 0.03, y - 0.3, 0.03], [x + d / 2 - 0.03, y - 0.3, 0.03], [x + d / 2 - 0.03, y + h, 0.03], [x - d / 2 + 0.03, y + h, 0.03]).quad([x + d / 2 - 0.03, y - 0.3, -0.03], [x - d / 2 + 0.03, y - 0.3, -0.03], [x - d / 2 + 0.03, y + h, -0.03], [x + d / 2 - 0.03, y + h, -0.03]) } })
/** Front on Knowledge City Road: front.ts for the wide road, the pieces above for the old one (road.ts). */
export const edge: Piece[] = WIDE ? [...campus, beside, ...median, seven, picket] : [...walls, ...GATES.map(gate), ...median, ...argus, nine, ...eight, seven, picket]
/** Cloud-pruned trees before the water wall (survey A 1450): leaning stem, flat balls of small leaves. guess: three, 2.4 to 3 m high. */
export const CLOUDS: P[] = [[102.4, 13.1], [105.6, 12.7], [109, 13.2]]
/** Balls of tree q: [s, c, height above ground, radius]. Leaves are real plants (plants.ts), the wood is drawn here. */
export const balls = (q: number): [number, number, number, number][] => { const [s, c] = CLOUDS[q], h = 2.4 + 0.3 * q; return Array.from({ length: 5 }, (_, i) => { const t = 0.3 + i * 0.165, d = i % 2 ? 1 : -1; return [s + d * (0.32 - i * 0.05), c + (rnd(q * 9 + i) - 0.5) * 0.45, h * t, (0.52 - i * 0.055) * (0.9 + 0.2 * rnd(q * 7 + i))] }) }
const clouds = roadside((m, _, g) => CLOUDS.forEach(([s, c], q) => { const y = g(s, c) - 0.1, h = 2.4 + 0.3 * q, B = balls(q); m.look({ tex: TEX.bark_neem, rough: 0.9 }); const P = (t: number): [number, number, number] => [s + 0.12 * t + 0.05 * Math.sin(t * 6 + q), y + h * t, -c + 0.05 * Math.sin(t * 4 + q)]; for (let i = 0; i < 4; i++) m.bar(P(i ? i * 0.24 : -0.1), P((i + 1) * 0.24), 0.095 - i * 0.014, 0.081 - i * 0.014, 8); for (const [a, b, u] of B) m.bar(P(u / h - 0.08), [a, y + u + 0.12, -b], 0.04, 0.022, 6) }))
/** Cones and a red and white chain on the edge of the footpath before Argus, where nobody may stop, and the red board of the restaurant (survey A 1350). guess: exact places; the restaurant's name is not known. */
const kerbside = roadside((m, _, g) => {
  const C = Array.from({ length: 9 }, (_, i) => 9 + i * 4.4), z = -4.15, y = (s: number) => g(s, 4.15) + 0.14; for (const s of C) { m.look({ col: 0xe0521f, rough: 0.6, age: 0.5 }).lathe(s, y(s), z, [[0.19, 0], [0.19, 0.04], [0.13, 0.05], [0.03, 0.72]], 8); m.look({ col: 0xf1efe8, rough: 0.6, age: 0.5 }).lathe(s, y(s) + 0.36, z, [[0.1, 0], [0.075, 0.16]], 8) }
  for (let i = 0; i + 1 < C.length; i++) for (let k = 0; k < 10; k++) { const P = (t: number): [number, number, number] => { const s = C[i] + (C[i + 1] - C[i]) * t; return [s, y(C[i]) * (1 - t) + y(C[i + 1]) * t + 0.68 - 1.6 * t * (1 - t), z] }; m.look({ col: k % 2 ? 0xc8262b : 0xf1efe8, rough: 0.6, age: 0.4 }).bar(P(k / 10), P((k + 1) / 10), 0.014, 0.014, 4) }
  const b = g(30, 9.4) + 0.3; m.look({ col: 0x34373a, rough: 0.5, metal: 0.5 }); for (const s of [29.1, 30.9]) m.box(s, b, -9.4, 0.07, 2.5, 0.07, 'b'); board(m, 30, b + 1, -9.33, 1.9, 1.35, 0xb3201f, [['RESTAURANT', 0.26, 0xf6f1e4], ['LUNCH  DINNER', 0.13, 0xf3c74a], ['THIS WAY', 0.11, 0xf6f1e4]], 0.35)
})
/** Close by: boards on the gate piers, cones and a chair in the gate mouths. */
const mouth = (G: (typeof GATES)[number]) => roadside((m, _, g) => {
  if (G.cab === G.cab) { const s = G.cab, b = g(s, 14); board(m, s, b + 1.95, -13.02, 1.5, 0.5, 0xf0efe8, [['SECURITY', 0.15, 0x1d2f5b], ['ID MUST', 0.1, 0xb02a24]]) }
  for (let i = 0; i < 4; i++) { const s = G.s + (i < 2 ? -1 : 1) * (G.w / 2 - 0.9 - (i % 2) * 0.8), y = g(s, 9), z = -9.4 - (i % 2) * 1.6; m.look({ col: 0xe0521f, rough: 0.6, age: 0.4 }).lathe(s, y, z, [[0.19, 0], [0.19, 0.04], [0.13, 0.05], [0.03, 0.72]], 8); m.look({ col: 0xf1efe8, rough: 0.6 }).lathe(s, y + 0.36, z, [[0.1, 0], [0.075, 0.16]], 8) }
  const c = (G.cab === G.cab ? G.cab : G.s + 4) + 1.9, y = g(c, 13.2); m.look({ col: 0x2e4f8c, rough: 0.6, age: 0.5 }).box(c, y + 0.42, -13.2, 0.44, 0.04, 0.42, '').box(c, y + 0.44, -13.42, 0.44, 0.42, 0.04, ''); for (const p of [-0.19, 0.19]) for (const q of [-0.18, 0.18]) m.box(c + p, y, -13.2 + q, 0.04, 0.42, 0.04, 'tb')
})
export const gates: Piece[] = WIDE ? [...small, ...lattices, ...medianStones] : [...GATES.map(mouth), kerbside, ...signs, ...tubes, ...lattices, clouds, ...medianStones]
/** guess: beds with a stone rim, planted with real plants (plants.ts), benches and lamps on the paved ground between the blocks. [middle, metres along the wall direction, width, 1 = along NW-SE] */
export const BEDS: readonly [P, number, number, 0 | 1][] = [[[-282.2, 452.1], 44, 2.6, 1], [[-289, 473.8], 40, 1.6, 1], [[-318, 450], 14, 1.6, 1], [[-200, 440], 30, 9, 0], [[-226.2, 353.6], 16, 2, 1], [[-176, 542.4], 24, 2.4, 1], [[-151.7, 562.4], 24, 2.4, 1], [[-127.4, 582.4], 22, 2.4, 1], [[-338.6, 532], 9, 2, 0]]
export const garden: Piece[] = BEDS.map(([c, L, w, dir]): Piece => (m, ctx) => {
  const u: P = dir ? [0.762, 0.648] : [0.648, -0.762], A: P = [c[0] - u[0] * L / 2, c[1] - u[1] * L / 2], g = (x: number) => foot(ctx, [A[0] + u[0] * x, A[1] + u[1] * x]); on(m, A, [c[0] + u[0] * L / 2, c[1] + u[1] * L / 2], () => {
    const n = Math.ceil(L / 8), d = L / n; for (let i = 0; i < n; i++) { const x = (i + 0.5) * d, y = Math.max(g(i * d), g((i + 1) * d)) + 0.42, lo = Math.min(g(i * d), g((i + 1) * d)) - 0.5; m.look({ tex: TEX.granite_clad, col: 0x9d9a93, rough: 0.5, age: 0.4 }).box(x, lo, 0, d, y - lo, w, 'bt'); m.look({ tex: TEX.soil_red }).quad([i * d, y - 0.05, w / 2], [(i + 1) * d, y - 0.05, w / 2], [(i + 1) * d, y - 0.05, -w / 2], [i * d, y - 0.05, -w / 2]); m.look({ tex: TEX.granite_clad, col: 0xb1aea6, rough: 0.5 }); for (const z of [w / 2 - 0.12, -w / 2 + 0.12]) m.box(x, y - 0.02, z, d, 0.06, 0.3, '')
      if (w > 5) { const a = i ? 0 : 0.31, b = i === n - 1 ? 0.31 : 0; m.look({ tex: TEX.lawn, col: 0x5f7a38 }).box(x + (a - b) / 2, y - 0.05, 0, d - a - b - 0.02, 0.1, w - 0.62, 'b') }
      m.look({ tex: TEX.granite_clad, col: 0xb1aea6, rough: 0.5 }); if (!i) m.box(0.12, y - 0.02, 0, 0.3, 0.06, w - 0.54, 'ns'); if (i === n - 1) m.box(L - 0.12, y - 0.02, 0, 0.3, 0.06, w - 0.54, 'ns')
    }
    for (let x = 3; x < L; x += 22) { const y = g(x), z = w / 2 + 0.55; m.look({ col: 0x43484c, rough: 0.5, metal: 0.4 }).bar([x, y - 0.2, z], [x, y + 4.6, z], 0.05, 0.04, 6); m.box(x, y + 4.6, z + 0.25, 0.16, 0.07, 0.8, ''); m.look({ col: 0xfff1d6, glow: 1, rough: 0.5 }).box(x, y + 4.57, z + 0.35, 0.12, 0.03, 0.45, 't') }
    for (let x = 9; x < L - 3; x += 22) { const y = g(x), z = w / 2 + 0.75; m.look({ tex: TEX.concrete, col: 0xb7b2a7 }); for (const q of [-0.7, 0.7]) m.box(x + q, y - 0.1, z, 0.12, 0.5, 0.42); m.look({ tex: TEX.plywood, col: 0x7a5534, rough: 0.7 }).box(x, y + 0.4, z, 1.7, 0.06, 0.45, '') }
  })
})
