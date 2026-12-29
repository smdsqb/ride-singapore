import type { Mesher, V3 } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import type { Piece } from './blocks'
import { foot, type P } from './frame'
/**
 * Folded roofs over the courts of Argus and Orwell: one free-form sheet of light grey triangles each, dented like a mattress, 9.5 m over the paving, on steel trumpets. The street survey of April 2026 saw the trumpets from below (Argus' of
 * black steel, Orwell's white), the owner's aerial pictures 01 and 02 show the roof from above (looked at for facts only): it lies in front of Argus' court, not in it, and winds in three widths through Orwell's.
 * Outlines by eye against the corners of the blocks, +-2 m; the inner end in Orwell's court is pulled in, because the rear wing stands 10 m nearer here than in reality. Points run clockwise seen from above.
 */
interface Roof { out: readonly P[]; stems: readonly P[]; /** triangles left open to the sky, by a point in them */ open: readonly P[]; dark?: true }
export const ROOFS: readonly Roof[] = [
  { dark: true, open: [], stems: [[-358.5, 536], [-344.5, 529.5], [-331.5, 534.5], [-331, 558.5]],
    out: [[-357.5, 530.5], [-354, 525.8], [-350.5, 521.5], [-345.5, 523], [-340.5, 522.3], [-335.5, 522.5], [-332.5, 527], [-331, 533], [-329.5, 540], [-328, 546.5], [-326.5, 552.5], [-325.5, 557.5], [-325, 562], [-328.5, 565], [-333, 564.8], [-334.5, 560], [-339, 558], [-342, 554], [-339.5, 549.8], [-335, 547.5], [-333, 543], [-333.5, 538.5], [-337.5, 535], [-343, 534.8], [-348, 537], [-350.5, 542], [-354.5, 545], [-358.5, 542.5], [-360, 538.5], [-364.5, 537.3], [-366.5, 533.8], [-363.5, 530]] },
  { open: [[-207.5, 640.5], [-180.5, 662.5]], stems: [[-204.5, 648], [-203.5, 660], [-189, 662], [-181.5, 672], [-196.5, 636.5]],
    out: [[-189, 624], [-193.5, 626.5], [-198, 629.3], [-203, 633.3], [-208, 637.8], [-211.8, 643], [-210.3, 648], [-210, 654], [-210, 660], [-207, 665.5], [-202, 667.5], [-196.5, 669.5], [-190, 674], [-186, 676.8], [-181.5, 678.8], [-177.5, 677], [-175, 672.3], [-176, 666], [-177.3, 660], [-181.5, 656.3], [-187, 652.2], [-191.5, 646.5], [-191.3, 641], [-188.5, 636], [-184.8, 631.5]] },
  { open: [], stems: [[-199, 602.5], [-187.5, 602.5], [-190.5, 613]],
    out: [[-199, 617], [-196, 619], [-192.5, 621.5], [-188.5, 620.5], [-184.3, 616.8], [-180, 611.8], [-175.8, 606.8], [-171.5, 601.8], [-175, 597.5], [-179.5, 593.5], [-183.5, 596.2], [-187.5, 594.8], [-191.5, 592], [-196.5, 589], [-201.5, 589.8], [-205.5, 594], [-202.8, 599.5], [-201.3, 605.5], [-202, 611.5]] },
]
const inside = (p: readonly P[], x: number, z: number) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c }
const gap = (p: readonly P[], x: number, z: number) => { let d = 99; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = [p[j], p[i]], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(x - a[0] - u * t, z - a[1] - v * t)) } return d }
/** Points and triangles of a roof: rim, then a net of 5.6 m triangles with every third point low; joined after Delaunay. [x, height, z] about the roof's own level. */
function sheet(r: Roof): { p: V3[]; t: [number, number, number][] } {
  const p: V3[] = r.out.map(q => [q[0], 0, q[1]]), S = 5.6, H = S * Math.sqrt(3) / 2, [x0, z0] = r.stems[0]
  for (const [x, z] of r.stems) p.push([x, -1.35, z])
  for (let b = -12; b <= 12; b++) for (let a = -14; a <= 14; a++) { const x = x0 + (a + b / 2) * S, z = z0 + b * H; if (inside(r.out, x, z) && gap(r.out, x, z) > 2.1 && r.stems.every(q => Math.hypot(q[0] - x, q[1] - z) > 3.6)) p.push([x, ((a - b) % 3 + 3) % 3 ? 0.35 : -0.75, z]) }
  // Bowyer-Watson; a big triangle holds everything
  const n = p.length, Q: V3[] = [...p, [x0 - 900, 0, z0 - 500], [x0 + 900, 0, z0 - 500], [x0, 0, z0 + 900]], hit = ([a, b, c]: number[], x: number, z: number) => { const A = Q[a], B = Q[b], C = Q[c], ax = A[0] - x, az = A[2] - z, bx = B[0] - x, bz = B[2] - z, cx = C[0] - x, cz = C[2] - z, d = (ax * ax + az * az) * (bx * cz - cx * bz) - (bx * bx + bz * bz) * (ax * cz - cx * az) + (cx * cx + cz * cz) * (ax * bz - bx * az); return ((B[0] - A[0]) * (C[2] - A[2]) - (C[0] - A[0]) * (B[2] - A[2]) > 0 ? d : -d) > 1e-6 }
  let t: [number, number, number][] = [[n, n + 1, n + 2]]
  for (let i = 0; i < n; i++) { const bad = t.filter(q => hit(q, Q[i][0], Q[i][2])), e = new Map<string, [number, number]>(); for (const [a, b, c] of bad) for (const [u, v] of [[a, b], [b, c], [c, a]] as [number, number][]) { const k = u < v ? u + '_' + v : v + '_' + u; if (e.has(k)) e.delete(k); else e.set(k, [u, v]) } t = t.filter(q => !bad.includes(q)); for (const [u, v] of e.values()) t.push([u, v, i]) }
  t = t.filter(q => q.every(i => i < n) && inside(r.out, (Q[q[0]][0] + Q[q[1]][0] + Q[q[2]][0]) / 3, (Q[q[0]][2] + Q[q[1]][2] + Q[q[2]][2]) / 3) && !r.open.some(o => inside(q.map(i => [Q[i][0], Q[i][2]] as P), o[0], o[1])))
  return { p, t: t.map(([a, b, c]) => (p[b][0] - p[a][0]) * (p[c][2] - p[a][2]) - (p[c][0] - p[a][0]) * (p[b][2] - p[a][2]) < 0 ? [a, b, c] : [a, c, b]) }
}
const face = (m: Mesher, a: V3, b: V3, c: V3) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], V = (q: V3) => m.v(q[0], q[1], q[2], n[0], n[1], n[2], q[0], q[2]); m.tri(V(a), V(b), V(c)) }
/** Level of a roof: 9.6 m over the paving at its middle. */
const level = (ctx: Ctx, r: Roof) => r.stems.reduce((s, q) => s + foot(ctx, q), 0) / r.stems.length + 9.6
const roof = (r: Roof): Piece => (m, ctx, near) => { const y = level(ctx, r), k = r.out.length
  if (!near) { m.look({ col: 0xb9bdbb, rough: 0.45, metal: 0.3 }).cap(r.out, y); return }
  const { p, t } = sheet(r), up = (i: number): V3 => [p[i][0], y + p[i][1], p[i][2]], lo = (i: number): V3 => [p[i][0], y + p[i][1] - 0.34, p[i][2]]
  t.forEach(([a, b, c], i) => { m.look({ col: [0xbfc3c1, 0xb7bbba, 0xc5c8c6][i % 3], rough: 0.4, metal: 0.35, age: 0.25 }); face(m, up(a), up(b), up(c)); m.look({ col: r.dark ? 0x8f9593 : 0xd9dbd6, rough: 0.6, age: 0.1, glow: 0.06 }); face(m, lo(c), lo(b), lo(a)) })
  // seams of the folds on the underside, which riders look at
  { m.look({ col: r.dark ? 0x5c6361 : 0x9fa6a4, rough: 0.5, metal: 0.4 }); const seen = new Set<number>(); for (const q of t) for (let i = 0; i < 3; i++) { const a = Math.min(q[i], q[(i + 1) % 3]), b = Math.max(q[i], q[(i + 1) % 3]); if (b < k || seen.has(a * 999 + b)) continue; seen.add(a * 999 + b); const A = lo(a), B = lo(b), l = Math.hypot(B[0] - A[0], B[2] - A[2]), u = -(B[2] - A[2]) / l * 0.05, v = (B[0] - A[0]) / l * 0.05, e = 0.015
      m.quad([A[0] - u, A[1] - e, A[2] - v], [B[0] - u, B[1] - e, B[2] - v], [B[0] + u, B[1] - e, B[2] + v], [A[0] + u, A[1] - e, A[2] + v]) } }
  m.look({ col: 0xa9aeac, rough: 0.4, metal: 0.4, age: 0.25 }); for (let i = 0; i < k; i++) { const a = r.out[(i + 1) % k], b = r.out[i]; m.quad([a[0], y - 0.36, a[1]], [b[0], y - 0.36, b[1]], [b[0], y + 0.03, b[1]], [a[0], y + 0.03, a[1]]) }
  for (const o of r.open) { const q = nearOpen(r, o, p); for (let i = 0; i < 3; i++) { const a = q[i], b = q[(i + 1) % 3]; m.quad([a[0], y + a[1] - 0.34, a[2]], [b[0], y + b[1] - 0.34, b[2]], [b[0], y + b[1], b[2]], [a[0], y + a[1], a[2]]) } } }
/** Corners of an open triangle, so that its edges show the thickness of the roof. */
function nearOpen(r: Roof, o: P, p: V3[]): V3[] { const all = sheet({ ...r, open: [] }).t.find(q => inside(q.map(i => [p[i][0], p[i][2]] as P), o[0], o[1])); return all ? all.map(i => p[i]) : [] }
const PROFILE = (h: number): [number, number][] => [[0.42, 0], [0.46, h * 0.34], [0.86, h * 0.6], [1.7, h * 0.82], [2.9, h * 0.985]]
const RIBS = 12
/** Trumpet under every low point: pale skin, a thin steel leg on each side. */
const stem = (r: Roof, q: P): Piece => (m, ctx, near) => { if (!near) return; const g = foot(ctx, q) - 0.2, h = level(ctx, r) - 1.35 - 0.34 - g + 0.55; m.look({ col: r.dark ? 0xb4bab8 : 0xe9ebe6, rough: 0.5, age: 0.15, glow: 0.1 }).lathe(q[0], g, q[1], PROFILE(h), RIBS); m.look({ col: r.dark ? 0x202428 : 0xdfe2df, rough: 0.55, metal: 0.3 })
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const a = i * 2.094 + s * 0.12, b = i * 2.094 + s * 0.62; m.bar([q[0] + Math.cos(a) * 1.05, g, q[1] + Math.sin(a) * 1.05], [q[0] + Math.cos(b) * 1.75, g + h * 0.8, q[1] + Math.sin(b) * 1.75], 0.07, 0.07, 4) } }
export const roofs: Piece[] = ROOFS.flatMap(r => [roof(r), ...r.stems.map(q => stem(r, q))])
/** Close by: steel ribs from foot to roof and a ring at every bend, flat on the skin. */
const lattice = (r: Roof, [x, z]: P): Piece => (m, ctx) => { const g = foot(ctx, [x, z]) - 0.2, h = level(ctx, r) - 1.35 - 0.34 - g + 0.55, p = PROFILE(h).map(([a, b]): [number, number] => [a + 0.045, b]), w = r.dark ? 0.075 : 0.05; m.look({ col: r.dark ? 0x202428 : 0xb4babc, rough: 0.5, metal: 0.3 })
  const V = (n: number, q: number, v: number, o = 0): V3 => { const a = -n / RIBS * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [x + c * q - s * o, g + v, z + s * q + c * o] }
  for (let n = 0; n < RIBS; n++) for (let k = 0; k + 1 < p.length; k++) { const [q, i] = p[k], [e, j] = p[k + 1], a = Math.min(w, q * 0.11), b = Math.min(w, e * 0.11); m.quad(V(n, q, i, a), V(n, q, i, -a), V(n, e, j, -b), V(n, e, j, b)) }
  for (let k = 1; k + 1 < p.length; k++) { const [q, i] = p[k], [e, j] = p[k + 1], [d, l] = p[k - 1], u = 0.07 / Math.hypot(e - q, j - i), t = 0.07 / Math.hypot(q - d, i - l), o = 0.012, A: [number, number] = [q - (q - d) * t + o, i - (i - l) * t], B: [number, number] = [q + (e - q) * u + o, i + (j - i) * u]; for (let n = 0; n < RIBS; n++) m.quad(V(n, ...A), V(n + 1, ...A), V(n + 1, ...B), V(n, ...B)) } }
export const lattices: Piece[] = ROOFS.flatMap(r => r.stems.map(q => lattice(r, q)))
export const STEMS: readonly P[] = ROOFS.flatMap(r => r.stems)
