import { CANOPY, CLUB } from './club'
import { out, type P } from './frame'
/**
 * The plot line and what stands on it, without geometry: edge.ts draws it, walls.ts makes it solid, clear.mjs plants it. The line is OpenStreetMap way 513239611. Walls and planters follow the
 * inner edge of our footpath instead (photos of July 2024: planter straight behind the footpath, wall behind the planter), read from the ground raster every
 * 15 to 30 m; at 256 m on the east side they give way to a planted island of the map.
 */
const CORNER: P[] = [[-750.6, 501], [-554.2, 473.4], [-510.4, 838], [-698.4, 868]]
/** Distance of the footpath's inner edge outside the plot line, at s metres along the side. South and west have no photo: guess, wall on the plot line, 1.2 m inside it beside the lane. */
const FOOT: [number, number][][] = [[[0, 7.9], [17, 7.7], [66, 6.4], [116, 5], [165, 4], [198, 3.5]], [[0, -0.6], [31, 0.4], [61, 1.6], [92, 2.4], [122, 3.2], [153, 4.4], [184, 5.2], [214, 4.3], [256, 1.6], [300, 6.5], [337, 9.7], [368, 10.4]], [[0, -0.3], [190, -0.3]], [[0, -1.2], [371, -1.2]]]
export const N = 0, E = 1, S = 2, W = 3
/** Point at s along a side (north side from the west, then clockwise), k metres inside the footpath's edge. */
export function at(i: number, s: number, k: number): P {
  const a = CORNER[i], b = CORNER[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, F = FOOT[i]; let j = 0; while (j + 2 < F.length && F[j + 1][0] < s) j++
  const q = F[j][1] + (F[j + 1][1] - F[j][1]) * (s - F[j][0]) / (F[j + 1][0] - F[j][0]) - k; return [a[0] + dx * s + dz * q, a[1] + dz * s - dx * q]
}
const line = (i: number, a: number, b: number, k: number, step = 15) => { const n = Math.max(1, Math.round((b - a) / step)); return Array.from({ length: n + 1 }, (_, j) => at(i, a + (b - a) * j / n, k)) }
/**
 * Gateways on Dallas Centre Road, on the drives that OpenStreetMap maps with their gates. Size from the owner's aerial 09, scaled with the storeys and bays of the tower behind: 9.4 x 4.8 m, 11.5 m
 * high, opening 6.5 m (+- 1 m). `o` lies 1 m outside the mapped gate of the first, so that its piers clear the ring road (the aerial puts its front there too, +- 3 m).
 */
export const GATE = { L: 9.4, D: 4.8, pier: 1.45, deep: 1.3 }, GATES: readonly { o: P; f: P; s: number }[] = [{ o: [-559.4, 510.4], f: [0.9927, -0.1208], s: 37 }, { o: [-546.4, 607.6], f: [0.9882, -0.1526], s: 135 }]
/** A point of a gateway: x to the right seen from the road (north), z towards the road. */
export const gate = (g: { o: P; f: P }, x: number, z: number): P => [g.o[0] + g.f[1] * x + g.f[0] * z, g.o[1] - g.f[0] * x + g.f[1] * z]
/** Club forecourt: planter between two closed gates, all counted or scaled on the front photo of July 2024 (+- 1 m). `c` is the middle of the canopy along the north side. */
export const mid = out(CLUB as unknown as Parameters<typeof out>[0], CANOPY.u, -CLUB.h - CANOPY.d)
export const YARD = { c: 93.2, half: 9.1, gate: 4.4, k: 2.6 }
const Y0 = YARD.c - YARD.half, Y1 = YARD.c + YARD.half, side = GATE.L / 2
/** The wall, clockwise, height above the ground and whether it was seen. */
export const WALLS: readonly { p: P[]; h: number }[] = [
  { p: [...line(N, Y1 + YARD.gate + 0.4, 184, YARD.k), ...line(E, 13, 28, 2.4), gate(GATES[0], side, 1.7)], h: 2.2 },
  { p: [gate(GATES[0], -side, 1.7), ...line(E, 46, 126, 2.4), gate(GATES[1], side, 1.7)], h: 1.9 },
  { p: [gate(GATES[1], -side, 1.7), ...line(E, 144, 354, 2.4)], h: 1.9 },
  { p: [at(E, 354, 2.4), ...line(S, 14, 182, 0), ...line(W, 8, 356, 0), at(N, 10, YARD.k)], h: 2.3 },
  { p: line(N, 10, Y0 - YARD.gate - 0.4, YARD.k), h: 2.6 },
]
/** Planters straight behind the footpath: front edge and the wall behind, in step. `rubble` is the grey stone one on Dallas Centre Road, seen near the junction; guess: it goes on to the south end. */
export const BEDS: readonly { f: P[]; b: P[]; h: number; rubble: boolean }[] = ([[N, 12, Y0 - YARD.gate - 0.6, 0.48, false], [N, Y0 + 0.2, Y1 - 0.2, 0.48, false], [N, Y1 + YARD.gate + 0.6, 180, 0.48, false], [E, 15, 27, 0.8, true], [E, 47, 125, 0.8, true], [E, 145, 350, 0.8, true]] as const).map(([i, a, b, h, rubble]) => ({ f: line(i, a, b, 0.35, 5), b: line(i, a, b, i === N ? 2.4 : 2.25, 5), h, rubble }))
/** The two leaves of each club gate: outer post, inner post. */
export const LEAVES: readonly [P, P][] = [[at(N, Y0 - YARD.gate, YARD.k), at(N, Y0, YARD.k)], [at(N, Y1, YARD.k), at(N, Y1 + YARD.gate, YARD.k)]]
/** Brown name boards beside the gates, in the planters. */
export const BOARDS: readonly { p: P; q: P; text: [string, string] }[] = [{ p: at(N, Y0 - YARD.gate - 1.3, 1.3), q: at(N, Y0 - YARD.gate - 3.1, 1.3), text: ['Bhooja', 'GATE NO. 06'] }, { p: at(N, Y1 + YARD.gate + 3.1, 1.3), q: at(N, Y1 + YARD.gate + 1.3, 1.3), text: ['Club Luxe', ''] }]
/** Splits a path into panels of about `step` metres. */
export function panels(p: readonly P[], step: number, f: (a: P, b: P) => void) { for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)), q = (k: number): P => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]; for (let k = 0; k < n; k++) f(q(k), q(k + 1)) } }
