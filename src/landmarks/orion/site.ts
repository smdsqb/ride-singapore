import type { Mesher } from '../../core/mesh'
import { words } from '../../build/letters'
import { type Draw, down, grid, ledge, near, on, type P, paint, pane, pier, RINGS, ring, sheet, top, wallOf } from './frame'
/**
 * What stands at the main road: the arched gate in two spans, the portal before Tower 4's north corner, the flat roof beside its foot; the dark box of G Square (Anvita, Flechazo) with the unfinished
 * red-brown frame beside it; the ring of the National Council for Cement building. Gate, box and frame: feet and tops solved on the owner's aerial of 25 December 2026, about 2 m.
 */
/** Front edge from left to right for somebody on the road, top height, depth to the back, thickness at the crown. */
export const ARCHES = [{ a: [-460, 1461] as P, b: [-489.6, 1425.8] as P, y: 6.9, d: 9.5, w: 1.6 }, { a: [-490.6, 1424.6] as P, b: [-509, 1407] as P, y: 7.7, d: 5.5, w: 1.4 }, { a: [-549, 1381] as P, b: [-563, 1367.5] as P, y: 10, d: 8, w: 1.6 }] as const
/** Brick piers with the name under the big arch, metres along it; the lanes pass between them. */
export const PIERS = [14.6, 21.6] as const
/** Red-brown wall that runs from the first pier into the campus. */
export const WALL: readonly [P, P] = [[-466.4, 1469.2], [-481, 1484.6]]
export const gate: Draw = m => {
  for (const { a, b, y, d, w } of ARCHES) on(m, a, b, L => {
    const n = near() ? 12 : 3, at = (x: number) => { const t = 2 * x / L - 1; return y - 0.75 - 1.7 * t * t * t * t - 0.5 * t * t }; paint.white(m)
    for (let i = 0; i < n; i++) { const p = w + (L - 2 * w) * i / n, q = w + (L - 2 * w) * (i + 1) / n, u = at(p), v = at(q); m.quad([p, u, 0], [q, v, 0], [q, y, 0], [p, y, 0]).quad([q, v, -d], [p, u, -d], [p, y, -d], [q, y, -d]).quad([p, u, -d], [q, v, -d], [q, v, 0], [p, u, 0]) }
    m.quad([w, y, 0], [L - w, y, 0], [L - w, y, -d], [w, y, -d]); for (const x of [w / 2, L - w / 2]) m.box(x, -3, -d / 2, w, y + 3, d)
  })
  const { a, b, y } = ARCHES[0]; on(m, a, b, L => { if (!near()) return; paint.brick(m); for (const x of PIERS) m.box(x, -3, -4.6, 2.4, y + 1.9, 3.6); m.look({ col: 0xb3202c, rough: 0.5, glow: 0.7 }); words(m, 'WELLS FARGO', L / 2, y - 0.62, 0.05, 0.42, { mid: true, d: 0.05 }); m.look({ col: 0x6a3f8f, rough: 0.5, glow: 0.6 }); words(m, 'ORION', 18.1, 2.6, -2.6, 0.9, { mid: true, d: 0.06 }); paint.brick(m); m.box(18.1, 2.2, -2.9, 4.6, 1.7, 0.4, '') })
  { const [p, q] = WALL; paint.brick(m); on(m, p, q, L => m.box(L / 2, -2, -0.2, L, 5.2, 0.4)) }
  // flat roof beside Tower 4, way/356275112; all.json has 25 m for it, the shadow of the tower in the height raster
  const F = ring('w356275112'); paint.roof(m); m.cap(F, 5.6); m.cap(F, 5.1, false); paint.metal(m); m.wall(F, 5.1, 5.6, true); F.forEach((p, i) => { const q = F[(i + 1) % 4], k = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 7)); if (near()) for (let j = 0; j < k; j++) { const t = (j + 0.03) / k; m.box(p[0] + (q[0] - p[0]) * t, -0.5, p[1] + (q[1] - p[1]) * t, 0.35, 5.6, 0.35, 'tb') } })
}
/** National Council for Cement and Building Materials, relation/5317949: a flat ring of three floors round a court on the slope, upright fins. Height estimated from its floors. */
const N = ring('r5317949'), nT = 34.4, court: P[] = [[-768.7, 1450.1], [-762.9, 1447.8], [-759.2, 1452], [-761.4, 1456.7], [-765.5, 1460.4], [-772, 1453.1]]
export const cement: Draw = m => {
  N.forEach((_, i) => on(m, ...wallOf(N, i), L => { grid(m, 0, L, 20.6, nT, [], down(nT - 2, 3.7, 3, 2.1), () => { paint.concrete(m) }, () => { m.glass(0x3a423e, 0.46, 0.2, 121, { joints: 1 }) }, 1.4, 3.7); if (near()) { paint.concrete(m); for (let x = 1.4; x < L - 0.6; x += 2.8) pier(m, x - 0.14, x + 0.14, 20.6, nT - 0.8, 0.45, 0) } }))
  top(m, N, nT, () => { paint.concrete(m) }, 0.6); paint.dark(m); m.cap(court, nT - (near() ? 0.57 : -0.03)); if (near()) { paint.concrete(m); m.wall(court, nT - 0.57, nT + 0.3, true); m.wall([...court].reverse(), nT - 0.57, nT + 0.3, true) }
}
/** G Square, way/1461906011: ground floor of shops, six floors of dark glass over it, sheet roof. Names of the tenants from OpenStreetMap and the owner's aerial, plain letters. */
export const BOX = RINGS.w1461906011.p, SQ = ring('w1461906011'), gT = 25.8, FRAME: P[] = [[-340, 1555], [-364, 1532], [-385.5, 1555.5], [-361.6, 1578.6]], fT = 6.9
export const square: Draw = m => {
  const seen = SQ.findIndex(p => p[0] === -291.6 && p[1] === 1604.4); SQ.forEach((_, i) => on(m, ...wallOf(SQ, i), L => {
    const front = i === seen, end = L < 40; paint.base(m); sheet(m, 0, L, -4.2, front ? -2 : 1.6); if (front) { m.glass(0x2c3a40, 0.35, 0.8, 131, { rooms: 2, joints: 1, spandrel: 0.05 }); pane(m, 0, L, -2, 2.2, near() ? -0.5 : 0, 3, -2, 4.2); if (near()) { paint.base(m); for (let x = 0; x <= L; x += L / 9) pier(m, Math.max(0, x - 0.3), Math.min(L, x + 0.3), -2, 2.2, 0, -0.5); m.quad([0, 2.2, -0.5], [L, 2.2, -0.5], [L, 2.2, 0], [0, 2.2, 0]) } }
    const x0 = front ? 9 : 0, y0 = front ? 2.2 : 1.6; m.glass(0x1c3733, 0.46, 0.45, 133, { joints: 1, spandrel: 0.1 }); pane(m, x0, end ? L * 0.6 : L, y0, gT - 1.6, 0, 1.5, 2.2, 3.7); if (front || end) { paint.base(m); if (front) { grid(m, 0, 9, 2.2, gT - 1.6, [], down(21, 3.7, 5, 2.2), () => { paint.base(m) }, () => { m.glass(0x2c3a40, 0.46, 0.4, 135, { joints: 1 }) }) } else grid(m, L * 0.6, L, y0, gT - 1.6, near() ? [[L * 0.68, L * 0.75], [L * 0.86, L * 0.93]] : [], down(21, 3.7, 5, 1.6), () => { paint.base(m) }, () => { paint.dark(m) }) }
    paint.grey(m); ledge(m, 0, L, gT - 1.6, gT, 0.5, 0, true); if (!front || !near()) return
    const say = (s: string, x: number, y: number, h: number, col: number, board = 0) => { if (board) { m.look({ col: board, rough: 0.5, glow: 0.35 }); m.box(x, y - 0.35, 0.1, h * s.length * 0.86 + 1, h + 0.7, 0.2, '') } m.look({ col, rough: 0.5, glow: 0.9 }); words(m, s, x, y, 0.22, h, { mid: true, d: 0.05 }) }
    say('ANVITA', 4.5, 22.6, 0.8, 0xf4f2ea); say('HDFC BANK', 17, 3, 0.8, 0xf4f2ea, 0x1f3f7a); say('VOLKSWAGEN', 31, 3, 0.8, 0x24406e, 0xe9e9e6); say('BYD', 43, 3, 0.8, 0xf4f2ea, 0x33383d); say('FLECHAZO', 53, 7, 0.9, 0xf0c060)
  })); top(m, SQ, gT, () => { paint.grey(m) }, 0.9)
  if (near()) { const [a, b] = wallOf(SQ, seen); on(m, a, b, L => { paint.plant(m); m.box(4.5, gT - 0.9, -7, 7, 4.2, 6); paint.metal(m); for (let i = 0; i < 12; i++) m.box(8 + (i % 6) * 9, gT - 0.9, i < 6 ? -8 : -19, 0.3, 1.5, 0.3, 'b'); paint.plant(m); for (let i = 0; i < 10; i++) m.box(8 + i * 4.6, gT - 0.9, -28.4, 3.6, 1.7, 1.6); void L }) }
}
/** Two storeys of bare concrete beside it, red-brown floor above with its starter bars. */
export const frame: Draw = m => {
  FRAME.forEach((a, i) => { const b = FRAME[(i + 1) % 4]; on(m, a, b, L => { paint.dark(m); sheet(m, near() ? 4 : 0, near() ? L - 4 : L, -4, fT - 0.4, near() ? -4 : 0); paint.concrete(m); for (const y of [2.1, fT]) ledge(m, 0, L, y - 0.55, y, 0, -4); const n = 4; for (let k = 0; k <= n; k++) m.box(0.3 + (L - 0.6) * k / n, -4, -0.24, 0.6, fT + 3.5, 0.6, 'tb') }) })
  paint.brick(m); m.cap(FRAME, fT + 0.02); if (near()) on(m, FRAME[0], FRAME[1], L => { m.look({ col: 0x7a4a30, rough: 0.9 }); for (let i = 1; i < 8; i++) for (let j = 1; j < 8; j++) m.box(L * i / 8, fT, -32 * j / 8, 0.12, 0.9, 0.12, 'b') })
}
