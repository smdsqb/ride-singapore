// Inorbit Mall Cyberabad, opposite the start of the ride. Built as it stood from November 2025 (south) and January 2025 to August 2026 (lake side).
// Dossier: docs/research/landmarks/inorbit.md
import type { Mesher } from '../../core/mesh'
import type { Landmark, Part } from '..'
import { CONVEX, CORNER, CYL, FRONT, NE, NW, SE, WEST, WING, AT, levels, office, type Lv, type P2 } from './site'
import { EAST, eastFar, eastFine } from './east'
import { SOUTH, south, southFine } from './south'
import { lane, west } from './west'
import { OFF, north, offices } from './north'
import { roofPlant, roofs } from './roof'
import { COURT, courtSolids, hedgeBed } from './court'
import { lampsOn, pictures } from './art'
/** Pieces in building order, all into one Mesher: the ride builds them over several frames. */
const piece = (f: (m: Mesher, L: Lv) => void): Part => (m, ctx, y) => f(m, levels(ctx, y))
const PIECES = [...EAST, ...SOUTH.map(f => (m: Mesher, L: Lv) => f(m, L, true)), ...[0, 1, 2].map(k => (m: Mesher, L: Lv) => west(m, L, true, k, k + 1)), (m: Mesher, L: Lv) => offices(m, L, true), (m: Mesher, L: Lv) => north(m, L, true), (m: Mesher, L: Lv) => roofs(m, L, true), southFine, eastFine, roofPlant, hedgeBed].map(piece), CLOSE = [...COURT, lane].map(piece)
const l: Landmark = {
  id: 'inorbit', name: 'Inorbit Mall', at: [AT[0], AT[1]], r: 162, reach: 540, closeReach: 100,
  far(m, ctx, y) { const L = levels(ctx, y); eastFar(m, L); south(m, L, false); west(m, L, false); offices(m, L, false); north(m, L, false); roofs(m, L, false) },
  near: PIECES[0], parts: PIECES.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), extra: (ctx, y) => pictures(ctx, y), update: (_, ctx) => lampsOn(ctx.env.night > 0.03),
  solids(s, ctx, y) {
    const L = levels(ctx, y), run = (p: readonly P2[], hi = L.R) => { for (let i = 0; i + 1 < p.length; i++) s.addWall(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], Math.min(L.g(...p[i]), L.g(...p[i + 1])) - 1, hi) }
    // Lane side: the two-wheeler park, the way into the car park and the dock are open, up to their back walls, the platform and the teal store.
    const S: [number, number, number][] = [[0, 70.2, 0], [0, 70.2, -1.2], [0, 71.1, -1.2], [0, 71.1, -7.6], [0, 77.8, -7.6], [0, 77.8, -1.2], [0, 79.5, -1.2], [0, 79.5, -7.6], [0, 85.2, -7.6], [0, 85.2, -1.2], [0, 85.4, -1.2], [1, 0, 0], [1, 39.4, 0], [1, 39.4, -8.9], [1, 45, -8.9], [1, 45, 0], [2, 0, 0], [2, 0.5, 0], [2, 0.5, -8.7], [2, 9.7, -8.7], [2, 9.7, -7.4], [2, 17, -7.4], [2, 17, -8.7], [2, 25.9, -8.7], [2, 25.9, -4], [2, 26.4, -4], [2, 26.4, -2.1], [2, 30.5, -2.1], [2, 30.5, 0]], side = S.map(([k, x, o]): P2 => { const a = WEST[k], b = WEST[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; return [a[0] + dx * x - dz * o, a[1] + dz * x + dx * o] })
    for (const [x, o] of [[4.6, 0.08], [11.1, 0.08], [17.9, 0.08], [1.2, -4.6], [9.5, -4.6], [17.8, -4.6]]) { const a = WEST[2], b = WEST[3], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, px = a[0] + dx * x - dz * o, pz = a[1] + dz * x + dx * o; s.addCircle(px, pz, 0.45, L.g(px, pz) - 1, L.R) }
    { const a = WEST[1], b = WEST[2], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, at = (x: number): P2 => [a[0] + dx * x + dz * 2.4, a[1] + dz * x - dx * 2.4], p = at(39.6), q = at(42.8); s.addWall(...p, ...q, L.g(...p) - 0.5, L.g(...p) + 0.8) } // red barriers in the way into the car park
    run([WEST[0], ...side, WEST[3], ...CORNER.slice(1, -1), ...CONVEX, FRONT[0], FRONT[1], WING[0]]); run(WING); const cut: P2 = [NE[0] - 0.13, NE[1] + 0.48], nw: P2 = [NE[0] - 0.48, NE[1] - 0.14]; run([SE, cut, nw]); /* corner cut by 0.5 m: the lane runs 0.75 m into it */ s.addCircle(CYL.x, CYL.z, CYL.r + 0.6, L.g(CYL.x, CYL.z) - 1, L.R)
    const n = (x: number, d: number): P2 => [NE[0] + (NW[0] - NE[0]) * x / 79.8 - 0.2845 * d, NE[1] + (NW[1] - NE[1]) * x / 79.8 + 0.9587 * d]; run([nw, n(30.5, 0), n(30.5, 2.2), n(54, 2.2), n(54, 0), NW]) // recess open up to the lobby glass
    run([office(0.6, OFF.s0), office(OFF.e1, OFF.s0), office(OFF.e1, OFF.s1), office(0.6, OFF.s1), office(0.6, OFF.s0)], L.O); courtSolids(s, L)
  },
}
export default l
