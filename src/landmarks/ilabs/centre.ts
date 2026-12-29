import type { Mesher, V3 } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { words, wordsWidth } from '../../build/letters'
import { along, BAY, dist, EAST_M, EAST_N, EAST_NM, face, FLANK_M, FLANK_N, FLANK_NM, FLANK_S, ground, length, mix, NOTCH, on, type P, PROW, RING_M, RING_N, RING_NM, RING_S, rnd, ROOF, shift, STEP_M, STEP_N, STEP_NM, T, UNDER, VIS, WEDGE } from './frame'
import { isNear, plain, ribbon, roof, white } from './ribbon'
/**
 * iLabs Centre: white bands and strip windows, twelve rows at the round north end, ten, eight and six going south, every step with a terrace; round south end
 * under a pale sail. Levels and plan: two aerials of 21 August 2026 and a third camera, docs/research/landmarks/ilabs.md, section 3.
 */
const PALE = 0xd6d5cf, SAND = 0xb9ab97, DARK = 0x26292b
export const flankN = (m: Mesher, c: Ctx) => { ribbon(m, c, FLANK_N, { T, vis: VIS, top: 12, y1: ROOF.nTop, seed: 11, every: 2 }) }
export const flankNM = (m: Mesher, c: Ctx) => { ribbon(m, c, FLANK_NM, { T, vis: VIS, top: 10, y1: ROOF.nmTop, seed: 23, every: 2 }) }
export const flankM = (m: Mesher, c: Ctx) => { ribbon(m, c, FLANK_M, { T, vis: VIS, top: 8, y1: ROOF.mTop, seed: 31, every: 2 }); ribbon(m, c, FLANK_S, { T, vis: VIS, top: 6, y1: 48, seed: 37, every: 2 }) }
/** First row over the open undercroft, lower edge of its band. */
const LOW = 1, SOFFIT = 22.3
export const prow = (m: Mesher, c: Ctx) => { ribbon(m, c, PROW, { T, vis: VIS, top: 6, y1: ROOF.sTop, low: LOW, foot: SOFFIT, seed: 41, every: 2 }) }
export const eastM = (m: Mesher, c: Ctx) => { ribbon(m, c, EAST_M, { T, vis: VIS, top: 8, y1: ROOF.mTop, low: LOW, foot: SOFFIT, seed: 53, every: 2 }) }
export const eastN = (m: Mesher, c: Ctx) => { ribbon(m, c, EAST_NM, { T, vis: VIS, top: 10, y1: ROOF.nmTop, seed: 61, every: 2 }); ribbon(m, c, EAST_N.slice(0, 3), { T, vis: VIS, top: 12, y1: ROOF.nTop, seed: 67, every: 2 }) }
export const northEnd = (m: Mesher, c: Ctx) => { ribbon(m, c, EAST_N.slice(2), { T, vis: VIS, top: 12, y1: ROOF.nTop, seed: 71, every: 2 }) }
/** The bay on the east side, walls of the stair notch, and the faces of the steps. */
export function steps(m: Mesher, c: Ctx) {
  const o = { T, vis: VIS }
  ribbon(m, c, BAY.slice(0, 2), { ...o, top: 8, y1: ROOF.mTop, low: 2, seed: 81 }); ribbon(m, c, BAY.slice(1, 3), { ...o, top: 8, y1: ROOF.mTop, low: 2, foot: 24.6, seed: 83 }); ribbon(m, c, BAY.slice(2, 4), { ...o, top: 10, y1: ROOF.nmTop, low: 2, foot: 24.6, seed: 85 }); ribbon(m, c, BAY.slice(3), { ...o, top: 10, y1: ROOF.nmTop, low: 2, seed: 87 })
  ribbon(m, c, STEP_N, { ...o, top: 12, y1: ROOF.nTop, low: 11, y0: ROOF.nm, seed: 91, every: 2 }); ribbon(m, c, STEP_NM, { ...o, top: 10, y1: ROOF.nmTop, low: 9, y0: ROOF.m, seed: 93, every: 2 })
  // south face of the middle block: over the terrace two rows, the free corner behind the round end all eight
  ribbon(m, c, [STEP_M[1], STEP_M[2], WEDGE], { ...o, top: 8, y1: ROOF.mTop, low: 7, y0: ROOF.s, seed: 95, every: 2 }); ribbon(m, c, [WEDGE, STEP_M[3]], { ...o, top: 8, y1: ROOF.mTop, low: LOW, foot: SOFFIT, seed: 97, every: 2 })
  const end = PROW[PROW.length - 1]; white(m, 0.5); m.wall([end, WEDGE], SOFFIT, ROOF.sTop); m.wall([end, STEP_M[3]], SOFFIT, SOFFIT + 0.5); m.look({ col: 0xa9a69e, rough: 0.9, age: 0.6 }).cap([end, STEP_M[3], WEDGE], SOFFIT + 0.5)
  if (isNear()) { const a = mix(end, STEP_M[3], 0.55), k = mix(end, WEDGE, 0.3), y = 40.2; white(m, 0.5); m.prism([end, a, mix(WEDGE, a, 0.6), k], y - 0.18, y); m.look({ col: 0xc9cdcc, rough: 0.45, metal: 0.4, age: 0.3 }); for (let i = 0; i <= 5; i++) { const p = mix(end, a, i / 5), q = mix(k, mix(WEDGE, a, 0.6), i / 5); m.bar([p[0], y + 1.05, p[1]], [q[0], y + 1.35, q[1]], 0.04, 0.04, 4); if (i % 5 === 0) m.bar([p[0], y, p[1]], [p[0], y + 1.05, p[1]], 0.04, 0.04, 4) } m.bar([end[0], y + 1.05, end[1]], [a[0], y + 1.05, a[1]], 0.05, 0.05, 4) }
  // blank white walls: plant room over the terrace, both cheeks and the back of the stair notch
  white(m, 0.55); m.wall(STEP_M.slice(0, 2), ROOF.s, ROOF.mTop); on(m, STEP_M[0], STEP_M[1], w => { m.glass(0x26383b, 0.4, 0.4, 5, { spandrel: 0, joints: 1 }).quad([w * 0.62, 48.6, 0.03], [w * 0.62 + 1.7, 48.6, 0.03], [w * 0.62 + 1.7, 50.6, 0.03], [w * 0.62, 50.6, 0.03], 0, 0, 1, 1); white(m, 0.55) })
  for (const [i, top] of [[0, ROOF.nmTop], [1, ROOF.mTop], [2, ROOF.mTop]] as const) m.wall([NOTCH[i], NOTCH[i + 1]], Math.min(ground(c, NOTCH[i]), ground(c, NOTCH[i + 1])) - 0.5, top)
}
/** Open lower floor under the round south end and along the east side: round columns, beams, dark back wall with garage openings. */
export function undercroft(m: Mesher, c: Ctx) {
  const path = [...UNDER], back = shift(path, -4.2), low = (p: P) => ground(c, p) - 0.4
  plain(m, 0xb9b8b2, 0.9, 0.6); for (let i = 0; i + 1 < path.length; i++) m.quad([back[i][0], SOFFIT, back[i][1]], [back[i + 1][0], SOFFIT, back[i + 1][1]], [path[i + 1][0], SOFFIT, path[i + 1][1]], [path[i][0], SOFFIT, path[i][1]])
  for (let i = 0; i + 1 < path.length; i++) m.quad([back[i][0], low(back[i]), back[i][1]], [back[i + 1][0], low(back[i + 1]), back[i + 1][1]], [back[i + 1][0], SOFFIT, back[i + 1][1]], [back[i][0], SOFFIT, back[i][1]])
  // closing walls at both ends
  m.wall([path[path.length - 1], back[back.length - 1]], low(path[path.length - 1]), SOFFIT); m.wall([back[0], path[0]], low(path[0]), SOFFIT); if (!isNear()) return
  const line = shift(path, -0.75); m.look({ col: 0xdcdcd8, rough: 0.8, age: 0.6, tex: TEX.plaster_stained })
  for (const { p, n } of along(line, 6.4)) { const g = ground(c, p) - 0.3; m.bar([p[0], g, p[1]], [p[0], SOFFIT, p[1]], 0.34, 0.34, 10); face(m, [p[0] - n[0] * 1.9, p[1] - n[1] * 1.9], n, () => m.box(0, SOFFIT - 0.5, 0, 0.35, 0.5, 3.4, 't')) }
  // garage openings between the beams: black behind a grille of flat bars, a lit door every third one (guess: nobody has photographed this wall)
  let i = 0; for (const { p, n } of along(back, 6.4, 6.4)) { const g = ground(c, p) + 0.05; face(m, p, n, () => { if (i++ % 3 === 2) { m.glass(0x3a4a4c, 0.4, 0.9, i * 7, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }).quad([-1.8, g, 0.03], [1.8, g, 0.03], [1.8, g + 2.6, 0.03], [-1.8, g + 2.6, 0.03], 0, 0, 3, 1) } else { plain(m, 0x15181a).quad([-2.4, g + 0.9, 0.03], [2.4, g + 0.9, 0.03], [2.4, g + 2.5, 0.03], [-2.4, g + 2.5, 0.03]); m.look({ tex: PATTERN.bars, pitch: 0.16, fill: 0.2, col: 0x5b6163 }, BUCKET.CUT).quad([-2.4, g + 0.9, 0.08], [2.4, g + 0.9, 0.08], [2.4, g + 2.5, 0.08], [-2.4, g + 2.5, 0.08]) } }) }
  m.look({ col: 0xfff3dc, rough: 0.5, glow: 0.85 }); for (const { p, n } of along(shift(path, -2.4), 6.4, 6.4)) face(m, p, n, () => m.quad([-0.6, SOFFIT - 0.02, -0.08], [0.6, SOFFIT - 0.02, -0.08], [0.6, SOFFIT - 0.02, 0.08], [-0.6, SOFFIT - 0.02, 0.08]))
}
/** Glazed hall at the bottom of the bay with a flat canopy: here the covered foot bridge arrives. guess: that this is the main door; the bay, the bridge and the walk between them are seen. */
export function hall(m: Mesher, c: Ctx) {
  for (const [a, b] of [[BAY[1], BAY[2]], [BAY[2], BAY[3]]] as const) on(m, a, b, w => { const g = Math.min(ground(c, a), ground(c, b)) - 0.1; m.glass(0x5b7f80, 0.35, 0.95, 5, { rooms: ROOMS.lobby, spandrel: 0.12, joints: 2 }).quad([0, g, -0.1], [w, g, -0.1], [w, 24.6, -0.1], [0, 24.6, -0.1], 0, 0, Math.round(w / 1.4), 1); if (!isNear()) return
    const y = g + 3.1; plain(m, 0xe4e4e0, 0.5, 0.3).box(w / 2, y, 1.4, w + (a === BAY[1] ? 0 : -0.4), 0.3, 3, ''); m.look({ col: 0xfff0d6, rough: 0.5, glow: 0.9 }); for (const u of [0.25, 0.75]) m.quad([w * u - 0.5, y - 0.01, 1.3], [w * u + 0.5, y - 0.01, 1.3], [w * u + 0.5, y - 0.01, 1.5], [w * u - 0.5, y - 0.01, 1.5])
    m.look({ col: 0xb4babb, rough: 0.35, metal: 0.7, age: 0.1 }); for (const u of [0.3, 0.5, 0.7]) m.box(w * u, g, 0, 0.07, 2.5, 0.1); m.box(w / 2, g + 2.5, 0, w * 0.42, 0.09, 0.1, '') })
  if (!isNear()) return // outlines of the canopy stand on two thin posts
  const o = shift(BAY.slice(1, 4), 2.6); m.look({ col: 0xb4babb, rough: 0.35, metal: 0.7, age: 0.1 }); for (const p of o) { const g = ground(c, p); m.bar([p[0], g - 0.2, p[1]], [p[0], g + 3, p[1]], 0.07, 0.07, 8) }
}
/** Sheets over the terraces: pale skin on posts, a sand-coloured strip along the open edges. */
function sail(m: Mesher, ring: readonly P[], strip: readonly number[], pale: number, y: number, crown: number, w: number, floor: number, posts: readonly P[]) {
  const n = ring.length, cx = ring.reduce((s, p) => s + p[0], 0) / n, cz = ring.reduce((s, p) => s + p[1], 0) / n, inn = shift(ring, -w, true), has = (i: number) => strip.includes(i), edge = ring.map((p, i) => has(i) || has((i + n - 1) % n) ? inn[i] : p), at = (p: P, h: number): V3 => [p[0], h, p[1]]
  m.look({ col: PALE, tex: isNear() ? TEX.corrugated : 0, rough: 0.7, age: 0.5, bump: 0.3 }); for (let i = 0; i < n; i++) { const a = edge[i], b = edge[(i + 1) % n], c: P = [cx, cz], p = mix(c, a, 0.5), q = mix(c, b, 0.5), e = y + (crown - y) * 0.75; m.quad(at(a, y + 0.5), at(b, y + 0.5), at(q, e), at(p, e)); m.quad(at(p, e), at(q, e), at(c, crown), at(c, crown)) }
  // edge of the main sheet, a hand's breadth over the strip: reads as a dark line from the air
  if (isNear()) plain(m, 0x5c5b57, 0.9); for (let i = 0; i < n; i++) { if (!isNear() && has(i)) continue; const a = edge[i], b = edge[(i + 1) % n]; m.quad(at(a, y - (has(i) ? 0 : 0.5)), at(b, y - (has(i) ? 0 : 0.5)), at(b, y + 0.5), at(a, y + 0.5)) }
  for (let i = 0; i < n; i++) if (has(i)) { plain(m, i <= pale ? 0xc9c7c0 : SAND, 0.8, 0.5); const j = (i + 1) % n; m.quad(at(ring[i], y - 0.25), at(ring[j], y - 0.25), at(edge[j], y + 0.12), at(edge[i], y + 0.12)); m.quad(at(ring[i], y - 0.5), at(ring[j], y - 0.5), at(ring[j], y - 0.25), at(ring[i], y - 0.25)) }
  plain(m, 0x8c8a84, 0.9); m.cap(ring, y - 0.5, false); if (!isNear()) return
  m.look({ col: 0xcfd2d2, rough: 0.45, metal: 0.3, age: 0.4 }); for (const p of posts) m.bar([p[0], floor, p[1]], [p[0], y - 0.3, p[1]], 0.09, 0.09, 6)
}
const SAIL_S: readonly P[] = [[489.8, 662.2], [498.9, 665.2], [506.5, 665.4], [510.4, 662.2], [512.2, 658.6], [512.3, 652.6], [510.4, 646.6], [506, 639.8], [500.4, 633.3], [494.6, 627.4], [489.3, 622.6], [484.2, 624.4], [472.6, 630.2], [479, 638.9], [474.6, 651.6]]
const SAIL_NM: readonly P[] = [[410.2, 607.2], [432.3, 622.3], [436.2, 623.9], [444.6, 611.8], [452.4, 600.6], [449.8, 593.8], [427, 581.4], [420.2, 580.2]]
export function sails(m: Mesher) {
  sail(m, SAIL_S, [1, 2, 3, 4, 5, 6, 7, 8, 9], 4, 47.2, 48.7, 2.4, ROOF.s, [...along(shift(PROW, -0.6), 5.2).map(q => q.p)])
  sail(m, SAIL_NM, [1, 2, 3, 4, 5], 0, 61.3, 62.1, 1.6, ROOF.nm, [[432, 621.2], [437.5, 616.4], [443, 609.2], [448.6, 601.8], [447.4, 595], [438, 589.4], [429, 584.6], [420, 612.4]])
}
/** Low rooms along the west edge of the south terrace, behind the raised band. */
export function rooms(m: Mesher) {
  const o = FLANK_S, inn: P[] = [[492.4, 655.6], [476.6, 648.3]]; white(m, 0.55); m.wall([o[3], inn[0], inn[1]], ROOF.s, 48); m.look({ col: 0xa9a69e, tex: isNear() ? TEX.concrete : 0, rough: 0.9, age: 0.7 }).cap([...o, ...inn], 47.9); if (!isNear()) return
  on(m, o[1], o[3], w => { for (let i = 0; i < 4; i++) { const x = w * (0.42 + i * 0.13); m.glass(0x39484c, 0.4, 0.5, i * 9, { spandrel: 0, joints: 0 }).quad([x, 46.1, 0.16], [x + 0.8, 46.1, 0.16], [x + 0.8, 46.9, 0.16], [x, 46.9, 0.16], 0, 0, 1, 1); plain(m, 0xd9dad8, 0.6).box(x + 0.4, 46.9, 0.2, 1, 0.1, 0.4, '') } })
}
const SHED: readonly P[] = [[438.8, 624.6], [455.6, 643.2], [465.9, 624.2], [447.9, 611.5]]
export function roofs(m: Mesher) {
  roof(m, RING_N, ROOF.n, ROOF.nTop, 0xbab6ac); roof(m, RING_NM, ROOF.nm, ROOF.nmTop, 0xa7a39a, [RING_NM.length - 1]); roof(m, RING_M, ROOF.m, ROOF.mTop, 0x9b988f, [RING_M.length - 3]); roof(m, RING_S, ROOF.s, ROOF.sTop, 0xb3a897, [0, 1, 2, RING_S.length - 1, RING_S.length - 2, RING_S.length - 3])
  // the black shed over the middle block: solar sheets on white walls, open on the lake side
  const y = [56.7, 56.1, 56.1, 56.7], c = SHED.map((p, i) => [p[0], y[i], p[1]] as V3); m.look({ col: 0x34383c, tex: isNear() ? TEX.corrugated : 0, rough: 0.6, age: 0.6 }).quad(c[0], c[1], c[2], c[3]); plain(m, 0x74736e, 0.9).quad(c[3], c[2], c[1], c[0]); white(m, 0.65); const w = shift(SHED, -0.7, true); m.wall([w[3], w[0], w[1]], ROOF.m, 56)
  if (isNear()) { on(m, w[2], w[3], l => { for (const u of [0.2, 0.42, 0.62, 0.84]) { m.glass(0x2a3a3d, 0.4, 0.4, u * 50, { spandrel: 0, joints: 0 }).quad([l * u, 53, 0.03], [l * u + 1.1, 53, 0.03], [l * u + 1.1, 54.6, 0.03], [l * u, 54.6, 0.03], 0, 0, 1, 1); plain(m, 0xd9dad8, 0.6).box(l * u + 0.55, 52.85, 0.05, 1.4, 0.12, 0.14, '') } }); white(m, 0.65)
    m.wall([mix(w[1], w[2], 0.55), w[2], w[3]], ROOF.m, 56); m.look({ col: 0x8d9294, rough: 0.5, metal: 0.3 }); for (const t of [0.12, 0.32]) { const p = mix(w[1], w[2], t); m.box(p[0], ROOF.m, p[1], 0.2, 5, 0.2) } }
}
/** Stair and lift head on the north block, tanks, chillers, dishes, solar sheets, masts, tarpaulins. */
export function plant(m: Mesher) {
  const head: P[] = [[386.6, 591.4], [400.8, 602], [404.6, 596.8], [390.4, 586.2]]; white(m, 0.6); m.prism(head, ROOF.n, 69.7); if (!isNear()) return
  on(m, head[0], head[1], w => { for (const [a, b] of [[0.12, 0.44], [0.54, 0.86]]) m.glass(0x33474c, 0.45, 0.4, 3, { spandrel: 0 }).quad([w * a, 67.7, 0.03], [w * b, 67.7, 0.03], [w * b, 68.9, 0.03], [w * a, 68.9, 0.03], 0, 0, 3, 1) })
  // solar sheets on the north roof, six rows leaning south
  for (let i = 0; i < 6; i++) { const a: P = [381.5 + i * 3.6, 569.4 + i * 0.75], b: P = [a[0] - 4.6 * 0.42 + (i > 3 ? 1.4 : 0), a[1] + 9.6]; m.look({ col: 0x1d2836, rough: 0.2, metal: 0.4, age: 0.3 }); const d: P = [1.75, 0.55]; m.quad([a[0], 66.1, a[1]], [b[0], 66.1, b[1]], [b[0] + d[0], 66.8, b[1] + d[1]], [a[0] + d[0], 66.8, a[1] + d[1]]); plain(m, 0x9aa0a2).quad([a[0] + d[0], 66.76, a[1] + d[1]], [b[0] + d[0], 66.76, b[1] + d[1]], [b[0], 66.06, b[1]], [a[0], 66.06, a[1]]) }
  const box = (x: number, z: number, y: number, w: number, h: number, d: number, col: number, turn = 32) => { m.push().move(x, y, z).turn(turn); plain(m, col, 0.7, 0.6).box(0, 0, 0, w, h, d); m.pop() }
  // middle roof: water tanks, white boxes, two dishes; the terrace south of the shed with its blue sheets
  for (const [x, z, w, h, d, col] of [[462, 612, 2.6, 1.9, 2.2, 0x2a2d30], [466.5, 615, 2.6, 1.9, 2.2, 0x2a2d30], [470.2, 621.4, 3.4, 2.2, 2.2, 0xe2e2de], [474.6, 626, 2.4, 1.6, 2.4, 0xc7cac9], [460.4, 644.9, 3, 1.8, 2, 0xe2e2de], [468, 645.5, 2.2, 2.4, 2.2, 0xd6d5cf]] as const) box(x, z, ROOF.m, w, h, d, col)
  // white stair tower at the corner over the terrace, two small windows towards the lake (both aerials)
  m.push().move(473.9, ROOF.m, 638.6).turn(-65); white(m, 0.6).box(0, 0, 0, 5.8, 4.9, 3.8); for (const x of [-1.2, 1.2]) m.glass(0x26383b, 0.4, 0.4, 9, { spandrel: 0, joints: 0 }).quad([x - 0.55, 3.1, 1.93], [x + 0.55, 3.1, 1.93], [x + 0.55, 3.8, 1.93], [x - 0.55, 3.8, 1.93], 0, 0, 1, 1); m.pop()
  m.look({ col: 0x2f6fb4, tex: TEX.tarpaulin, rough: 0.6, age: 0.6 }); for (const [x, z, w] of [[463.6, 641.2, 3.4], [466.8, 637.6, 2.8]] as const) m.push().move(x, ROOF.m + 2.1, z).turn(32).quad([-w / 2, 0, 1.2], [w / 2, 0.1, 1.2], [w / 2, 0.5, -1.2], [-w / 2, 0.35, -1.2]).pop()
  for (const [x, z, r, h] of [[457.8, 606.6, 1.1, 40], [477, 621, 0.9, 25]] as const) { m.push().move(x, ROOF.m, z).turn(h); m.look({ col: 0x8a9092, rough: 0.5, metal: 0.4 }).bar([0, 0, 0], [0, 1.5, 0], 0.06, 0.06, 6); m.move(0, 1.7, 0).tilt(-48); m.look({ col: 0xe9eae8, rough: 0.5 }); m.lathe(0, 0, 0, [[r, 0.32], [r * 0.7, 0.13], [r * 0.35, 0.03], [0.01, 0]], 12); m.lathe(0, 0, 0, [[0.01, 0.02], [r * 0.35, 0.05], [r * 0.7, 0.15], [r, 0.33]], 12); m.pop() }
  // one dark box on the terrace between the north blocks, vents, masts with a red lamp
  box(420.5, 616.8, ROOF.nm, 2.6, 2.4, 2.2, 0x55595a, 35); for (let i = 0; i < 5; i++) box(398 + i * 4.1, 576 + i * 2.3, ROOF.n, 1.6, 1.1, 1.3, i % 2 ? 0xd6d8d6 : 0xaeb3b3, 30)
  m.look({ col: 0xb9bdbd, rough: 0.5, metal: 0.4 }); for (const [x, z, h] of [[392, 588.6, 6.5], [402.6, 597.4, 5], [397, 591, 4]] as const) { m.bar([x, 69.7, z], [x, 69.7 + h, z], 0.06, 0.03, 5); m.bar([x - 0.6, 69 + h * 0.8, z], [x + 0.6, 69 + h * 0.8, z], 0.025, 0.025, 4) }
}
/** Open steel stair in the notch: eight storeys of zigzag flights between lattice sides. */
export function stair(m: Mesher, c: Ctx) {
  const A = NOTCH[0], B = NOTCH[3], w = dist(A, B), D = 4.2, g = Math.min(ground(c, A), ground(c, B)), top = ROOF.nm, steel = () => m.look({ col: 0x8f979a, rough: 0.55, metal: 0.45, age: 0.6 })
  on(m, A, B, () => {
    m.push().move(0, 0, -0.3); steel(); const X = [0.35, w / 2, w - 0.35], n = Math.round((top - g) / 3.6), h = (top - g) / n
    if (!isNear()) { m.look({ col: 0x7d8588, rough: 0.7, age: 0.6 }); for (let i = 1; i <= n; i++) m.box(w / 2, g + i * h - 0.15, -D / 2, w - 0.4, 0.3, D, 'nt'); m.pop(); return }
    for (const x of X) for (const z of [0, -D]) m.box(x, g - 0.4, z, 0.2, top - g + 1.5, 0.2)
    for (let i = 0; i < n; i++) {
      const y = g + i * h, mid = y + h / 2, l = 1.7
      m.look({ col: 0x787f81, rough: 0.7, metal: 0.3, age: 0.7 }); m.box(l / 2 + 0.1, y + h - 0.12, -D / 2, l, 0.12, D, ''); m.box(w - l / 2 - 0.1, mid - 0.06, -D / 2, l, 0.12, D, '')
      for (const [y0, y1, z, s] of [[y, mid, -D * 0.76, 1], [mid, y + h, -D * 0.24, -1]] as const) { const x0 = s > 0 ? l : w - l, x1 = s > 0 ? w - l : l, d = 0.75, p = (x: number, q: number, zz: number): V3 => [x, q, zz], z0 = z - d, z1 = z + d; if (s > 0) { m.quad(p(x0, y0, z1), p(x1, y1, z1), p(x1, y1, z0), p(x0, y0, z0)); m.quad(p(x0, y0 - 0.2, z0), p(x1, y1 - 0.2, z0), p(x1, y1 - 0.2, z1), p(x0, y0 - 0.2, z1)) } else { m.quad(p(x1, y1, z1), p(x0, y0, z1), p(x0, y0, z0), p(x1, y1, z0)); m.quad(p(x1, y1 - 0.2, z0), p(x0, y0 - 0.2, z0), p(x0, y0 - 0.2, z1), p(x1, y1 - 0.2, z1)) }
        for (const e of [z0, z1]) m.bar([x0, y0 + 1, e], [x1, y1 + 1, e], 0.03, 0.03, 4) }
      steel(); for (const [a, b] of [[X[0], X[1]], [X[1], X[2]]]) { m.bar([a, y, 0], [b, y + h, 0], 0.045, 0.045, 4); m.bar([b, y, 0], [a, y + h, 0], 0.045, 0.045, 4); m.bar([a, y + h, 0], [b, y + h, 0], 0.06, 0.06, 4) } m.bar([X[0], y + h, 0], [X[0], y + h, -D], 0.05, 0.05, 4); m.bar([X[2], y + h, 0], [X[2], y + h, -D], 0.05, 0.05, 4)
    } m.pop()
  })
}
/** Name boards. What hangs where: dossier, section 6. Plain letters, no logo copied. */
export function signs(m: Mesher) {
  const say = (s: string, x: number, y: number, h: number, w = 0.17, z = 0.1) => words(m, s, x, y, z, h, { w, mid: true }), lit = (col: number, glow = 0.8) => m.look({ col, rough: 0.5, glow, age: 0.1 })
  /** A board that follows the round wall from path length s0 to s1; returns a frame at its middle. */
  const board = (path: readonly P[], s0: number, s1: number, y0: number, y1: number, col: number, f: () => void) => { const out = shift(path, 0.12), a = along(out, 0.8, 0.0).filter(q => q.s >= s0 && q.s <= s1); m.look({ col, rough: 0.45, age: 0.2 }); for (let i = 0; i + 1 < a.length; i++) { const p = a[i].p, q = a[i + 1].p; m.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]) } const c = a[a.length >> 1]; face(m, c.p, c.n, f) }
  /** Letters laid one by one round the same wall. */
  const round = (path: readonly P[], s: string, at: number, y: number, h: number) => { const out = shift(path, 0.16), W = wordsWidth(s, h), L = along(out, 0.05, 0); let x = at - W / 2; for (const ch of s) { const w = wordsWidth(ch, h) || h * 0.26, q = L[Math.max(0, Math.min(L.length - 1, Math.round((x + w / 2) / 0.05)))]; face(m, q.p, q.n, () => words(m, ch, 0, y, 0.04, h, { mid: true })); x += w + h * 0.3 } }
  const end = EAST_N.slice(2), l = length(end)
  board(end, l * 0.1, l * 0.98, 64.75, 66.55, 0x1c1e21, () => { }); lit(0xf2f2ee); round(end, 'CODETANTRA', l * 0.54, 65.15, 1.05)
  const s = length(PROW) * 0.42 - 4; board(PROW, s - 5.6, s + 2.6, T(5) + 0.02, T(6) - VIS + 0.35, 0x17191d, () => { }); lit(0xe9e4d2); round(PROW, 'GUS Education', s - 1.5, T(5) + 0.72, 0.66); round(PROW, 'India', s - 1.5, T(5) + 0.24, 0.34)
  on(m, FLANK_N[4], FLANK_N[5], w => { m.look({ col: 0xb3252b, rough: 0.5, age: 0.3 }); m.box(w * 0.2, T(8) + 0.12, 0.1, 5.2, 1.6, 0.16, 'nb'); lit(0xf6f3ee); say('RED HEALTH', w * 0.2, T(8) + 0.55, 0.72, 0.18, 0.2) })
  // "iLabs" on the lake edge of the black shed, i in orange
  on(m, SHED[1], SHED[2], w => { const h = 2.3, W = wordsWidth('iLabs', h); m.look({ col: 0x6f7476, rough: 0.5, metal: 0.4 }); for (let i = 0; i <= 4; i++) m.bar([w / 2 - W / 2 + W * i / 4, 55.8, 0.1], [w / 2 - W / 2 + W * i / 4, 58.4, 0.1], 0.05, 0.05, 4); lit(0xf07b22, 0.95); words(m, 'i', w / 2 - W / 2, 56.5, 0.2, h, { d: 0.16, back: true, w: 0.2 }); lit(0xf3f3f0, 0.95); words(m, 'Labs', w / 2 - W / 2 + h * 0.42, 56.5, 0.2, h, { d: 0.16, back: true, w: 0.2 }) })
  // white rain pipe down the joint of the south block
  const j = mix(FLANK_S[2], FLANK_S[3], 0.72), q = mix(PROW[0], PROW[1], 0); white(m, 0.6); on(m, j, q, () => m.box(0, 21.4, 0.06, 0.28, 26.4, 0.2, 'nb')); void rnd
}
/** Planted islands along the west wall with kerbs, the row of chillers near the south end, split units, a blue sheet at the foot of the stair. */
export function west(m: Mesher, c: Ctx) {
  for (const [x, z, r] of ISLANDS) { const n = 14, g = c.ground.base(x, z), ring: P[] = Array.from({ length: n }, (_, i) => { const t = -i / n * Math.PI * 2, u = Math.cos(t) * r * 1.7, v = Math.sin(t) * r; return [x + u * 0.85 - v * 0.53, z + u * 0.53 + v * 0.85] as P }), y = (p: P) => c.ground.base(p[0], p[1]); m.look({ col: 0xb7b3a8, rough: 0.9, age: 0.7 }); const inn = shift(ring, -0.16, true); ring.forEach((a, i) => { const j = (i + 1) % n, b = ring[j], A = inn[i], B = inn[j]; m.quad([a[0], y(a) - 0.1, a[1]], [b[0], y(b) - 0.1, b[1]], [b[0], y(b) + 0.15, b[1]], [a[0], y(a) + 0.15, a[1]]); m.quad([a[0], y(a) + 0.15, a[1]], [b[0], y(b) + 0.15, b[1]], [B[0], y(B) + 0.15, B[1]], [A[0], y(A) + 0.15, A[1]]); m.look({ tex: TEX.lawn, rough: 0.9 }); m.quad([A[0], y(A) + 0.1, A[1]], [B[0], y(B) + 0.1, B[1]], [x, g + 0.16, z], [x, g + 0.16, z]); m.look({ col: 0xb7b3a8, rough: 0.9, age: 0.7 }) }) }
  on(m, FLANK_M[4], FLANK_S[2], w => { for (let i = 0; i < 3; i++) { const x = w * 0.2 + i * 2.7, p = mix(FLANK_M[4], FLANK_S[2], x / w), g = ground(c, [p[0] - 0.9, p[1] + 1.4]); m.look({ col: 0xb9bfc0, rough: 0.5, metal: 0.3, age: 0.5 }).box(x, g, 1.5, 2.3, 2.3, 1.5); m.look({ tex: PATTERN.slats, pitch: 0.1, fill: 0.55, col: 0x6d7476 }, BUCKET.CUT).quad([x - 1.05, g + 0.3, 2.27], [x + 1.05, g + 0.3, 2.27], [x + 1.05, g + 1.9, 2.27], [x - 1.05, g + 1.9, 2.27]); plain(m, 0x3a3f41); for (const e of [-0.55, 0.55]) m.bar([x + e, g + 2.3, 1.5], [x + e, g + 2.42, 1.5], 0.42, 0.42, 10, true) } })
  const p = mix(NOTCH[0], NOTCH[3], 0.55), g = ground(c, p) + 0.9; m.look({ col: 0x2c74c0, tex: TEX.tarpaulin, rough: 0.6, age: 0.4 }); m.push().move(p[0], g, p[1]).turn(32).quad([-2, 0, 1.6], [2.2, 0.2, 1.3], [1.8, 1.1, -1], [-1.8, 0.8, -1.2]).pop()
}
/** x, z, half width of the planted islands; the plants themselves are in data/dossier/clear/ilabs.json. */
export const ISLANDS: readonly (readonly [number, number, number])[] = [[459.5, 645.9, 0.6], [468.8, 651.4, 0.8], [485, 660.9, 1.2]]
