import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { NOVA, sc, type P } from './frame'
import { frontLamps } from './front-rest'
import { WIDE } from './road'
import { BEDS, PORTALS, SEVEN, SHEDS } from './site'
/**
 * Lamps of the rear half for the shared lamp map (src/props/landmark-lamps.ts), so that ground, plants and people are lit at night. Every one hangs where the model draws a lamp, and the
 * places come from the same constants. The street lamps of Knowledge City Road belong to the props and are left out, and so are lit windows, letters and the lamps in Orwell's roof canopy, 57 m up.
 * guess: how bright all of them are; no photo shows this side at night. guess: the garden lamps and the pavilions' eaves themselves (places of the model, not of a survey).
 */
export function lamps(g: Ground): Lamp[] {
  const out: Lamp[] = [], W = [1, 0.9, 0.72] as const, at = (p: P, h: number, p0: number, d: P = [1, 0], long = 1) => { out.push({ x: p[0], z: p[1], y: g.base(p[0], p[1]) + h, h, p: p0, rgb: W, along: Math.atan2(d[0], -d[1]), long }) }
  const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], len = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]), dir = (a: P, b: P): P => { const l = len(a, b); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
  // light strips 1.4 m long every 3 m under the flat portals of the Argus gate, gate 8 and gate 7; two strips under gate 9's frame. One lamp stands for two strips.
  const strips = (A: P, B: P, h: number) => { const L = len(A, B), n = Math.max(1, Math.round((L - 3.5) / 6)); for (let i = 0; i < n; i++) at(mix(A, B, (2.5 + (L - 3.5) * (i + 0.5) / n) / L), h, 0.45, dir(A, B), 1.5) }
  if (WIDE) frontLamps(g, at); else for (const { s0, s1, c, h } of Object.values(PORTALS)) strips(sc(s0, c), sc(s1, c), h)
  { const { at: [x, z], u, len: L } = SEVEN; strips([x - u[0] * L / 2, z - u[1] * L / 2], [x + u[0] * L / 2, z + u[1] * L / 2], 4.8) }
  if (!WIDE) for (const s of [116, 121.6]) at(sc(s, 15), 4.27, 0.4, [0.77, 0.638], 1.2)
  // garden lamps, 4.6 m high, beside the beds between the blocks: every 22 m, the head reaches 0.35 m past the post
  for (const [c, L, w, d] of BEDS) { const u: P = d ? [0.762, 0.648] : [0.648, -0.762], o = w / 2 + 0.9; for (let x = 3; x < L; x += 22) at([c[0] + u[0] * (x - L / 2) - u[1] * o, c[1] + u[1] * (x - L / 2) + u[0] * o], 4.57, 0.7) }
  // downlights in the soffit over Novartis' open ground floor, both ends on Inorbit Mall Road, 1.9 m behind the edge
  for (const i of [1, 5]) { const A = NOVA[i], B = NOVA[i + 1], u = dir(A, B); for (const t of [0.2, 0.5, 0.8]) { const q = mix(A, B, t), p: P = [q[0] + u[1] * 1.9, q[1] - u[0] * 1.9]; at(p, Math.max(3, 36.4 - g.base(p[0], p[1])), 0.4, u, 1.5) } }
  // lamps under the eaves of the glass pavilions, every 3 m; one lamp stands for a side
  for (const s of SHEDS) if (s.kind === 'pavilion') { const lo = Math.min(...s.p.map(q => g.base(q[0], q[1]))); s.p.forEach((A, i) => { const B = s.p[(i + 1) % s.p.length], u = dir(A, B), q = mix(A, B, 0.5), p: P = [q[0] - u[1] * 0.2, q[1] + u[0] * 0.2]; at(p, Math.max(2, lo + s.h - 0.55 - g.base(p[0], p[1])), 0.35, u, 1.6) }) }
  return out
}
