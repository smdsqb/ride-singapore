// Building 14: blue glass with small dark windows, a banded glass corner under a free roof frame, a silver wall with OPENTEXT, and on the road side a
// lattice box between two grey towers over a wedge-shaped canopy. Solved from photo 65773: turn and pitch of the camera from 12 level and 8 upright edges (pitch 17.5, within 1 px), its place
// from three mapped corners, its eye 2.4 m above the road by people, cones and the gate house, so all heights +-0.7 m: glass y 34.7 to 59.3, storeys 3.66 m, parapet 61.8, frame 64.7, silver wall 67.1,
// towers 68.5 to 69.4. That leaves 6 m of stone foot for the ground floor of G+2P+8 (REIT report). Counted: 8 window rows on the silver wall, 7 on the blue one.
import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { curtain, face, louvres, on, punched, roof, shelf, sides, spot, type P } from '../mindspace/kit'
import { B14, G, type Draw } from './site'
import { boxOn, plain, railing, sign, skirt, tilted, volume, type Look } from './own'
const FH = 3.66, G0 = 34.7, G1 = 59.3, PAR = 61.8, TOWER = 69.4, BLUE = 0x27609b, LINE = 0xc9d2da
const grey = (near: boolean, col = 0x4d525c): Look => ({ tex: near ? TEX.acp_panel : 0, col, rough: 0.5, metal: 0.12, age: 0.25 })
const set = (ctx: Ctx) => { const S = sides(B14), F = S[6], Lb = F.L; return { g: G(ctx), S, W: S[0], N: S[8], F, Lb, ring: RING14, low: Math.min(...B14.map(p => ctx.ground.base(p[0], p[1]))) - 1.5 } }
/** Outline as built: the map's, but with the E wing set back 4 m from 28.4 m on, as photo 65773 shows. */
export const RING14: P[] = (() => { const F = sides(B14)[6]; return [...B14.slice(0, 5), spot(F.A, F.B, F.L - 28.4, -4), spot(F.A, F.B, F.L - 28.4, 0), B14[7], B14[8]] })()
/** Small dark windows on a wall: one quad each and a sliver of the reveal. `xs` middles, `top` head of the highest row. */
function dots(m: Mesher, near: boolean, xs: readonly number[], top: number, n: number, w = 1, h = 1.4, z = 0.02, seed = 0, rim = true) {
  if (!near) { m.look({ col: 0x1a2430, rough: 0.6 }); for (let k = 0; k < n; k++) face(m, xs[0] - w / 2, xs[xs.length - 1] + w / 2, top - k * FH - h * 0.85, top - k * FH - h * 0.15, z); return }
  m.glass(0x0b0f14, 0.1, 0.35, 240 + seed, { rooms: ROOMS.office, joints: 0 }); for (let k = 0; k < n; k++) for (const x of xs) { const y = top - k * FH; face(m, x - w / 2, x + w / 2, y - h, y, z, 0, 0, 1, 1) } if (!rim) return
  m.look({ col: 0x3b4149, rough: 0.6, age: 0.1 }); for (let k = 0; k < n; k++) for (const x of xs) { const y = top - k * FH; m.box(x, y, z + 0.03, w + 0.12, 0.06, 0.08, 'nsb'); m.quad([x - w / 2 - 0.06, y - h, z + 0.05], [x - w / 2, y - h, z + 0.05], [x - w / 2, y, z + 0.05], [x - w / 2 - 0.06, y, z + 0.05]) }
}
const stone = (near: boolean): Look => ({ tex: near ? TEX.granite_clad : 0, col: 0x7b7a7f, rough: 0.7, age: 0.35 })
/** Stone foot with dark upright slots, from the ground to the first glass. */
const foot = (m: Mesher, near: boolean, a: number, b: number, low: number, z = 0) => { m.look(stone(near)); face(m, a, b, low, G0, z); if (!near) return; m.look({ col: 0x2b2d31, rough: 0.9 }); for (let x = a + 1.4; x < b - 0.6; x += 2.3) face(m, x, x + 0.45, low + 2, G0 - 0.35, z + 0.02) }
const wide = (m: Mesher, near: boolean, s: Parameters<typeof curtain>[2], a: number, b: number, seed: number, top = 61.9, z = 0, caps?: number) => { /* the E wing is longer than its mapped wall; curtain() stops at s.L */ curtain(m, near, b > s.L ? { ...s, L: b } : s, G0, 7, (top - G0) / 7, { tint: BLUE, mirror: 0.5, lit: 0.3, seed, bay: 1.35, joints: 1, spandrel: 0.02, z, caps }, a, b) }
/** Glass corner with six white lines, silver parapet and the free frame above. */
const corner: Draw = (m, ctx, near) => {
  const { W, N, low } = set(ctx), L = N.L, z = 0.25, one = (s: typeof N, a: number, b: number) => { curtain(m, near, s, 35.15, 6, FH, { tint: BLUE, mirror: 0.5, lit: 0.35, seed: 231, bay: 1.1, caps: LINE, joints: 1, spandrel: 0.02, z }, a, b)
    // Three panes a storey, 1.29, 1.46 and 0.9 m high, and two slim panes on the N face: photo 79133.
    if (near) { m.look({ col: 0x182a40, rough: 0.6 }); for (let k = 0; k < 7; k++) for (const d of [1.29, 2.75]) { const y = 35.15 + (k + 1) * FH - d; if (k < 6 || d > 2) face(m, a, b, y - 0.025, y + 0.025, z + 0.02) } if (s === N) for (const d of [1.4, 3.6]) face(m, b - d - 0.02, b - d + 0.02, 35.15, G1, z + 0.02) }
    m.glass(BLUE, 0.5, 0.3, 232, { joints: 1 }); const u = Math.round((b - a) / 1.1); face(m, a, b, 57.11, G1, z, 0, 0, u, 0.5); face(m, a, b, G0, 35.15, z, 0, 0, u, 0.15); foot(m, near, a, b, low, z)
    m.look(grey(near, 0x8a919b)); const e = 0.15, p = s === N ? b - 2.6 : a - e, q = s === N ? b + e : b; face(m, p, q, G1, PAR, z + e); if (near) shelf(m, [p, q], [p, q], G1, z + e, z, false); if (s === N) { m.look({ tex: near ? TEX.plaster_stained : 0, col: 0x77756f, rough: 0.95, age: 0.9 }); face(m, a, p, G1, PAR - 0.5, z); if (near) { m.look(grey(near, 0x6a707a)); m.quad([p, G1, z], [p, G1, z + e], [p, PAR, z + e], [p, PAR, z]); railing(m, a, p, PAR - 0.5, 0, 1, 0x6b7076) } } }
  on(m, N.A, N.B, () => { one(N, L - 9.5, L + z); m.look({ col: 0x363a41, rough: 0.6 }); face(m, L - 10.3, L - 9.4, low, G1 + 1, z - 0.02); m.look(grey(near)); face(m, L - 10.4, L - 9.3, G1, 64.7, z + 0.3) }); on(m, W.A, W.B, () => { one(W, -z, 8.6); m.look({ col: 0x363a41, rough: 0.6 }); face(m, 8.6, 9, low, G1, z) })
  // Free frame of deep grey beams on posts, 1.6 m high, over the N wing and the first bays of the W wall.
  const beam = (a: P, b: P, skip = '') => on(m, a, b, l => { m.look(grey(near)); m.box(l / 2, 63.2, -0.45, l, 1.5, 0.9, skip) }), nw = B14[0], e = spot(N.A, N.B, L - 30.2, 0.2), w = spot(W.A, W.B, 9, 0.2); beam(e, nw); beam(nw, w); m.look(grey(near)); for (const p of [spot(N.A, N.B, L - 0.6, -0.4), spot(N.A, N.B, L - 9.9, -0.4), spot(N.A, N.B, L - 20, -0.4), spot(W.A, W.B, 8.4, -0.4)]) { m.push().move(p[0], 60.8, p[1]).turn(-N.face + 180); m.box(0, 0, 0, 1.1, 2.4, 0.85, 'tb'); m.pop() }
}
const north: Draw = (m, ctx, near) => {
  const { N, S, F, Lb, low } = set(ctx), L = N.L, X = (s: number) => L - s
  on(m, N.A, N.B, () => { wide(m, near, N, X(30.3), X(10.2), 233); foot(m, near, X(30.3), X(10.2), low); dots(m, near, [28, 25.8, 23.7, 21.7, 18.7, 16.6, 14.5, 12.4].map(X), 59.9, 7, 0.95, 1.4)
    if (near) for (const [x, k] of [[16.6, 0], [23.7, 0], [25.8, 3]] as const) tilted(m, X(x), 58.5 - k * FH, 0.02, 0.9, 1.4) })
  // Stair block with the dark slot, behind the grey tower.
  volume(m, near, boxOn(N, X(33.2), X(30.3), 0.05, -11), TOWER, { 0: s => { m.look(grey(near, 0x5f646d)); face(m, 0, s.L, low, TOWER); m.glass(0x151b23, 0.5, 0.3, 236, { joints: 1 }); face(m, s.L - 1.35, s.L - 0.15, G0, 67.4, 0.03, 0, 0, 1, 16); if (near) for (const k of [1, 3, 5, 7]) tilted(m, s.L - 0.75, 64 - k * 2.6, 0.03, 1, 1.5, 0x151b23) }, 1: plain(m, grey(near, 0x6a707a), 59, TOWER), 2: plain(m, grey(near), 59, TOWER), 3: plain(m, grey(near), 59, TOWER) })
  // E wing, set back 4 m, three windows a row. photo 65773.
  const E = S[4], k = Lb - 28.4, a = spot(F.A, F.B, k, -4); on(m, E.A, a, l => { wide(m, near, E, 0, l, 234, 62.5); foot(m, near, 0, l, low); dots(m, near, [l - 17, l - 14.5, l - 12, 4, 6.4, 8.8].sort((p, q) => p - q), 60.6, 7, 0.95, 1.4); m.look(grey(near)); m.box(l / 2, 63.8, -0.45, l, 1.6, 0.9, ''); for (const x of [0.6, l * 0.36, l * 0.7]) m.box(x, 61.8, -0.4, 1.1, 2, 0.85, 'tb') })
}
/** Lattice box, its two towers, the wedge canopy and the curved glass of the lobby below. t runs from the box's W end to the E. */
const box: Draw = (m, ctx, near) => {
  const { F, Lb, g } = set(ctx), T = (t: number) => Lb - t, gy = (t: number, z: number) => { const p = spot(F.A, F.B, T(t), z); return g(p[0], p[1]) }, low = Math.min(gy(-5, 1), gy(28, 1), gy(12, 1)) - 1, dk = grey(near), all = (hi: number, from = low) => ({ 0: plain(m, dk, from, hi), 1: plain(m, grey(near, 0x727883), from, hi), 2: plain(m, dk, 59, hi), 3: plain(m, dk, from, hi) })
  volume(m, near, boxOn(F, T(0), T(-5.5), 0, -9), 68.5, all(68.5)); volume(m, near, boxOn(F, T(28.4), T(23.4), 0, -9), 69, all(69))
  on(m, F.A, F.B, () => { const a = T(23.4), b = T(0), y0 = 50.3, y1 = 63; m.look(dk); face(m, a, b, y1, 64.8, 0); m.look({ col: 0x2c2020, rough: 0.95, age: 0 }); face(m, a, b, y0, y1, near ? -1.4 : -0.02); m.look({ ...grey(near), col: 0x666c76 }); if (near) m.box((a + b) / 2, 64.7, -4, b - a, 0.12, 8, 's')
    m.look({ col: 0x8f949d, rough: 0.5, metal: 0.2 }); for (const t of [5.8, 15.8]) if (near) m.box(T(t), y0, -0.7, 0.75, y1 - y0, 1, 'tbn'); else face(m, T(t) - 0.4, T(t) + 0.4, y0, y1, 0.02)
    if (near) { m.look({ col: 0x5c4a46, rough: 0.55, metal: 0.4, age: 0.3 }); for (let y = y0 + 1.35; y < y1 - 0.5; y += 1.35) m.box((a + b) / 2, y, -0.42, b - a, 0.09, 0.07, 'btn'); m.look({ tex: PATTERN.bars, pitch: 0.62, fill: 0.13, col: 0x66524d, rough: 0.55, metal: 0.4 }, BUCKET.CUT); face(m, a, b, y0, y1, -0.36); m.look(dk); const e = b - 0.03, w = a + 0.03; m.quad([w, y0, 0], [w, y0, -1.4], [w, y1, -1.4], [w, y1, 0]).quad([e, y0, -1.4], [e, y0, 0], [e, y1, 0], [e, y1, -1.4]); m.look({ col: 0x3a3d43, rough: 0.8 }); shelf(m, [a, b], [a, b], y1, 0, -1.4, false); railing(m, a, b, 64.8, -0.6, 1, 0x8a8f96) }
    // Lobby glass, bent like a shallow bow, 3 to 5 m behind the front.
    if (near) { m.look({ tex: TEX.acp_panel, col: 0x6d7077, rough: 0.6 }); shelf(m, [a, b], [a, b], 49.4, 0.1, -5.3, false) } const n = near ? 9 : 1; for (let i = 0; i < n; i++) { const u = (q: number): [number, number] => [a + (b - a) * q / n, -5.2 + 1.9 * Math.sin(Math.PI * q / n)], p = u(i), q = u(i + 1); m.glass(0x23506f, 0.6, 0.85, 237, { rooms: ROOMS.lobby, joints: 2, spandrel: 0.12 }); m.quad([p[0], low, p[1]], [q[0], low, q[1]], [q[0], 49.4, q[1]], [p[0], 49.4, p[1]], i * 2, 0, (i + 1) * 2, 5) }
    if (near) { m.look({ col: 0x2a2c31, rough: 0.8 }); const e = b - 0.03, w = a + 0.03; m.quad([e, low, -5.2], [e, low, 0.01], [e, 49.4, 0.01], [e, 49.4, -5.2]).quad([w, low, 0.01], [w, low, -5.2], [w, 49.4, -5.2], [w, 49.4, 0.01]); m.look(grey(near, 0x727883)); for (const t of [4.2, 19]) { const y = gy(t, 1.4); m.box(T(t), y - 0.8, 1, 0.95, 49.7 - y + 0.8, 0.95, 'tb') } } })
  // Wedge: solved front corners 3 m and 2.1 m out of the box front, W end cut slantwise; underside rises to a thin edge.
  const A = spot(F.A, F.B, T(34), 2.1), B = spot(F.A, F.B, T(2.6), 3.1), D = spot(F.A, F.B, T(-0.1), 0), E = spot(F.A, F.B, T(34), -4), r = [A, B, D, E]; m.look(grey(near, 0x575c66)); on(m, A, B, l => face(m, 0, l, 49.3, 50.9, 0)); on(m, B, D, l => face(m, 0, l, 49.1, 50.9, 0)); on(m, E, A, l => face(m, 0, l, 49.1, 50.9, 0)); m.look({ col: 0x575c66, rough: 0.6 }).cap(r, 50.9); m.look({ tex: near ? TEX.acp_panel : 0, col: 0x4b4b50, rough: 0.7, glow: 0.02 }).cap(r, 49.2, false)
}
/** Rows on the W wall: silver part 3.72 m apart, recess and dark tower 3.8 m; top of the silver wall. */
const FW = 3.72, FD = 3.8, SIL = 67.1
const west: Draw = (m, ctx, near) => {
  const { W, low } = set(ctx); on(m, W.A, W.B, () => { const L = W.L
    punched(m, near, W, 63.7 - 1.4 - 7 * FW, 8, { fh: FW, at: [12.7, 14.6, 16.5, 18.4], w: 1, h: 1.4, sill: 0, deep: 0.35, col: 0x7f8896, tex: near ? TEX.acp_panel : 0, glass: 0x141a22, rough: 0.45, metal: 0.25, age: 0.25, from: low, to: SIL, seed: 238 } as Parameters<typeof punched>[5], 9, 21.7)
    m.look(grey(near)); m.quad([9, PAR - 2, -7], [9, PAR - 2, 0], [9, SIL, 0], [9, SIL, -7]).quad([21.7, 59, 0], [21.7, 59, -7], [21.7, SIL, -7], [21.7, SIL, 0]).quad([21.7, 59, -7], [9, 59, -7], [9, SIL, -7], [21.7, SIL, -7]); if (near) { m.look(grey(near, 0x7f8896)).box(15.35, SIL - 0.2, -3.5, 12.64, 0.2, 6.94, 'b'); m.look({ tex: TEX.plaster_stained, col: 0x5d6169, rough: 0.95 }); m.quad([25.07, low, -0.9], [25.07, low, 0], [25.07, 67.4, 0], [25.07, 67.4, -0.9]) } sign(m, near, 'opentext', 15.55, 64.9, 0.02, 1.45, 0x33373d, { depth: 0.22, weight: 0.24, gap: 0.12, wide: 6.8 })
    // Recess with louvred windows between the silver wall and the rough dark tower.
    m.look({ col: 0x8b8f96, rough: 0.8 }); face(m, 21.7, 25.1, low, 66.5, near ? -0.8 : 0); if (near) { m.look(grey(near, 0x727883)); m.quad([21.7, low, 0], [21.7, low, -0.8], [21.7, 59, -0.8], [21.7, 59, 0]); m.look({ col: 0x20242a, rough: 0.8 }); for (let k = 0; k < 8; k++) face(m, 22, 24.8, 62.2 - k * FD, 64.6 - k * FD, -0.77); m.look({ tex: PATTERN.slats, pitch: 0.2, fill: 0.35, col: 0x7f858c, rough: 0.6 }, BUCKET.CUT); for (let k = 0; k < 8; k++) face(m, 22, 24.8, 62.2 - k * FD, 64.6 - k * FD, -0.7) }
    punched(m, near, W, 61.6 - 7 * FD, 8, { fh: FD, at: [28.7, 32.3, 35.9], w: 0.7, h: 2.7, sill: 0.4, deep: 0.3, col: 0x5d6169, tex: near ? TEX.plaster_stained : 0, glass: 0x10141a, rough: 0.95, age: 0.4, from: low, to: 67.4, seed: 239 }, 25.1, L) })
  volume(m, near, boxOn(W, 25.1, W.L, -0.01, -7), 67.4, { 1: plain(m, { tex: near ? TEX.plaster_stained : 0, col: 0x5d6169, rough: 0.95, age: 0.4 }, 59, 67.4), 2: plain(m, { col: 0x5d6169, rough: 0.95 }, 59, 67.4), 3: plain(m, { col: 0x5d6169, rough: 0.95 }, 59, 67.4) })
}
/** SW and S walls white, E wall grey, rows of small dark windows in pairs, a blue-grey stair block on the S side, louvres; dark hall and two green coolers on the roof. owner's picture 07 (facts only): counts +-1, places along the walls +-2 m. */
const back: Draw = (m, ctx, near) => {
  const { S, ring, low, F, Lb } = set(ctx); for (const i of [1, 2, 3]) { const s = S[i]; on(m, s.A, s.B, l => { m.look({ tex: near ? TEX.acp_panel : 0, col: i === 3 ? 0xa6aaa8 : 0xd3dae2, rough: 0.55, metal: 0.1, age: 0.35 }); face(m, 0, l, G0, 62, 0); foot(m, near, 0, l, low); const n = Math.floor((l - 8) / 11); dots(m, near, Array.from({ length: n * 4 }, (_, j) => 5 + Math.floor(j / 4) * 11 + (j % 4 < 2 ? 0 : 2.6) + (j % 4) * 2.1).filter(x => i !== 2 || x > 9 && (x < 20.4 || x > 25)), 59.9, 7, 0.95, 1.4, 0.02, i, false) }) }
  if (near) { const s = S[2]; on(m, s.A, s.B, () => louvres(m, near, 21, 24.4, G0 + 1, 60.6, { fh: FH, pitch: 0.4, col: 0xc9cfd6 })); const blue: Look = { tex: near ? TEX.acp_panel : 0, col: 0x7c8fa3, rough: 0.55, age: 0.3 }; volume(m, near, boxOn(s, 0.8, 8.4, 1.2, -5), 64.2, { 0: q => { plain(m, blue, low, 64.2)(q); dots(m, near, [2.4, 5.2], 61, 7, 1.1, 1.5, 0.02, 9, false) }, 1: plain(m, blue, low, 64.2), 2: plain(m, blue, 61, 64.2), 3: plain(m, blue, low, 64.2) }) }
  roof(m, near, ring, 62, { cope: 0x9aa0a8 }); if (near) for (const q of sides(ring)) skirt(m, G(ctx), q, Math.abs(q.L - 28.4) < 0.3 && q.i > 3 ? [[0, 5]] : [[0, q.L]], 0.5, 0.08); const c = spot(F.A, F.B, Lb / 2, -32); m.push().move(c[0], 62 - (near ? 1.1 : 0), c[1]).turn(F.face); m.look({ tex: near ? TEX.corrugated : 0, col: 0x505256, rough: 0.7, age: 0.4 }).box(0, 0, 0, 27, 4.6, 9, 'b'); if (near) { m.look({ col: 0x72b48c, rough: 0.5, age: 0.4 }); for (const x of [17, 23.5]) m.box(x, 0.4, 0, 5, 2.8, 3.4, 'b') } m.pop()
}
export const b14: [string, Draw][] = [['14 corner', corner], ['14 north', north], ['14 lattice box', box], ['14 west', west], ['14 back', back]]
