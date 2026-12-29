import type { Mesher } from '../../core/mesh'
import { GLASS, PATTERN, ROOMS, BUCKET } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { letters } from '../../build/letters'
import { pylon } from './pylon'
import { body, terrace } from './elixir-roof'
import { AMEN, inset, JPM, JPM_W, on, UNDERFOOT, type P, type Piece } from './frame'
/**
 * "Sattva Elixir", club and restaurants: a box of gold mirror glass with bronze ribs over an open ground floor, a blank silver body behind it (elixir-roof.ts). Not in OpenStreetMap; corners, heights
 * and looks from street views of April 2026 (dossier 6b, +-1.5 m). guess: depth of the gold box, exact run of the ribs, inside of the ground floor.
 */
const Y0 = 36.5, YS = 61, YN = 58, DEEP = 14, LEAN = 1.6
const foot = (ctx: Ctx, p: P) => ctx.ground.base(p[0], p[1]), mix = (a: P, b: P, d: number): P => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L] }
const [E, N, W, S] = AMEN, E2 = mix(E, N, DEEP), S2 = mix(S, W, DEEP)
/** For the collision walls: ground floor glass line 4.2 m behind the front, the seven free columns, the wavy wall before JPMorgan. */
export const ELX: readonly P[] = [mix(E, N, 4.2), mix(S, W, 4.2)]
const LF = Math.hypot(E[0] - S[0], E[1] - S[1]), QX: P = [(E[0] - S[0]) / LF, (E[1] - S[1]) / LF]
export const columns: readonly P[] = Array.from({ length: 7 }, (_, i): P => { const x = 1.6 + (LF - 3.2) * i / 6; return [S[0] + QX[0] * x + QX[1] * 1.5, S[1] + QX[1] * x - QX[0] * 1.5] })
const LW = Math.hypot(JPM[7][0] - JPM_W[0], JPM[7][1] - JPM_W[1]), QW: P = [(JPM[7][0] - JPM_W[0]) / LW, (JPM[7][1] - JPM_W[1]) / LW], wavy = (x: number, z = 8.5): P => [JPM_W[0] + QW[0] * x - QW[1] * z, JPM_W[1] + QW[1] * x + QW[0] * z]
export const WAVY: readonly P[] = [wavy(1), wavy(24.9)]
/** Ribs on the front, [x, y, x, y] in metres from the south corner: long rising ones, then steep ones. */
const RIBS: readonly (readonly [number, number, number, number])[] = [[0, 41, 31, 59.6], [2, Y0, 57.5, 52.6], [17, Y0, 58, 45.4], [0, 52.5, 20, 60], [5, Y0, 12.5, 60.3], [19, Y0, 15, 60.2], [27.5, Y0, 34, 59.4], [39, Y0, 35.5, 59.3], [45.5, Y0, 52.5, 58.3], [55.5, Y0, 50, 58.4]]
export function elixir(m: Mesher, ctx: Ctx, near: boolean) {
  const gold = () => m.glass(0x8f7a1c, 0.72, 0.25, 81, { spandrel: 0, joints: 1, rooms: ROOMS.dark }), g = Math.min(...AMEN.map(p => foot(ctx, p)))
  on(m, S, E, L => { // front to the lane; its top falls to the north, its north end leans out
    const T = (x: number) => YS + (YN - YS) * x / L; gold(); m.quad([0, Y0, 0], [L, Y0, 0], [L + LEAN, YN, 0], [0, YS, 0], 0, 0, Math.round(L / 1.5), 15)
   
    // both ends of the box and its roof
    gold(); m.quad([L, Y0, 0], [L, Y0, -DEEP], [L + LEAN, YN, -DEEP], [L + LEAN, YN, 0], 0, 0, 9, 14).quad([0, Y0, -DEEP], [0, Y0, 0], [0, YS, 0], [0, YS, -DEEP], 0, 0, 9, 15)
    m.look({ col: 0x4a3c2b, rough: 0.45, metal: 0.5, age: 0.1 }); const r = near ? 0.17 : 0.2; for (const [x0, y0, x1, y1] of RIBS) { const y = Math.min(y1, T(x1)); near ? m.bar([x0, y0, 0.12], [x1, y, 0.12], r, r, 4) : m.quad([x0 - r, y0, 0.1], [x0 + r, y0, 0.1], [x1 + r, y, 0.1], [x1 - r, y, 0.1]) }
    m.look({ col: 0x3d3226, rough: 0.5, metal: 0.4 }).box(L / 2, Y0 - 0.35, -0.1, L, 0.4, 0.5, ''); m.quad([0, YS - 0.3, 0.14], [L + LEAN, YN - 0.3, 0.14], [L + LEAN, YN + 0.05, 0.14], [0, YS + 0.05, 0.14]).quad([0, YS + 0.05, 0.14], [L + LEAN, YN + 0.05, 0.14], [L + LEAN, YN + 0.05, -0.3], [0, YS + 0.05, -0.3])
    m.look({ col: 0xffffff, rough: 0.4, glow: 1, age: 0 }); if (near) letters(m, 'SATTVA ELIXIR', L - 8.6, 53.6, 0.14, 1.25, 0.12, 0.2); else m.box(L - 8.6, 53.9, 0.14, 11, 0.8, 0.1, 'n')
    ;[0xd4392e, 0xe98a22, 0x46a84a, 0x2b6fc2].forEach((c, i) => m.look({ col: c, rough: 0.4, glow: 0.8, age: 0 }).box(L - 13.9 + i * 0.42, 55.3, 0.18, 0.3, 0.7 + i * 0.22, 0.1, 'n'))
    // open ground floor two storeys high: soffit, round columns, dark glass 4 m back, terrace floor with planting
    m.look({ col: 0x8f8a80, rough: 0.7, age: 0.1 }).quad([0, Y0 - 0.02, -DEEP], [L, Y0 - 0.02, -DEEP], [L, Y0 - 0.02, 0], [0, Y0 - 0.02, 0]); m.glass(0x222a2e, 0.4, 0.9, 83, { rooms: ROOMS.shop, spandrel: 0.06, joints: 2 }).quad([0.5, g, -4.2], [L - 0.5, g, -4.2], [L - 0.5, Y0, -4.2], [0.5, Y0, -4.2], 0, 0, Math.round(L / 2.4), 2)
    const G = (x: number) => foot(ctx, [S[0] + (E[0] - S[0]) * x / L, S[1] + (E[1] - S[1]) * x / L]); m.look({ tex: TEX.concrete, col: 0xc0c0bb, rough: 0.6, age: 0.15 }); for (let i = 0; i < 7; i++) { const x = 1.6 + (L - 3.2) * i / 6; m.bar([x, G(x) - 1, -1.5], [x, Y0, -1.5], 0.6, 0.6, near ? 14 : 6) }
    m.look({ col: 0x3d3226, rough: 0.5, metal: 0.4 }); for (const x of [0.38, L - 0.38]) m.box(x, g - 0.5, -4.25, 0.36, Y0 - g + 0.5, 0.36, 'tb') // corner posts: the glass of front and side meets in them
    if (!near) return
    for (let i = 0; i < 6; i++) { const x0 = 2.6 + (L - 3.2) * i / 6, x1 = x0 + (L - 3.2) / 6 - 2, x = (x0 + x1) / 2, y = Math.max(G(x0), G(x1)); m.look({ tex: TEX.granite_clad, col: 0x85827b, rough: 0.5 }).box(x, y - 1.4, -1.5, x1 - x0, 1.85, 0.8, 'b'); m.look({ tex: TEX.lawn, tri: true, col: [0x4b6b33, 0x5d7a3a, 0x3f5c2e][i % 3], rough: 0.9, age: 0 }).box(x, y + 0.45, -1.5, x1 - x0 - 0.2, 0.7, 0.6, 'b')
      m.look({ col: 0xffe2b0, glow: 1, rough: 0.5, age: 0 }); for (let q = x0; q < x1; q += 2.3) m.box(q, Y0 - 0.06, -2.6, 0.2, 0.05, 0.2, 't') }
    // deck of the ground floor, laid on the paving, so that feet stand on it
    { const U = UNDERFOOT(ctx), y = (x: number, z: number) => U(S[0] + QX[0] * x - QX[1] * z, S[1] + QX[1] * x + QX[0] * z), n = 24, Z = [-0.2, -2.2, -4.2]; m.look({ tex: TEX.plywood, col: 0x7c654c, rough: 0.7 }); for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const a = 0.5 + (L - 1) * i / n, b = 0.5 + (L - 1) * (i + 1) / n; m.quad([a, y(a, Z[k]), Z[k]], [b, y(b, Z[k]), Z[k]], [b, y(b, Z[k + 1]), Z[k + 1]], [a, y(a, Z[k + 1]), Z[k + 1]]) } }
  })
  for (const [A, B, end] of [[E, N, 0], [W, S, 1]] as const) on(m, A, B, L => { const x0 = end ? L - DEEP : 4.2, x1 = end ? L - 4.2 : DEEP; m.glass(0x222a2e, 0.4, 0.9, 85 + end, { rooms: ROOMS.shop, spandrel: 0.06, joints: 2 }).quad([x0, g - 1, -0.3], [x1, g - 1, -0.3], [x1, Y0, -0.3], [x0, Y0, -0.3], 0, 0, 4, 2); m.look({ col: 0x3d3226, rough: 0.5, metal: 0.4 }).box(end ? L - DEEP : DEEP, g - 1, -0.52, 0.3, Y0 - g + 1, 0.74, 'tb') /* where the glass steps back to the shops */ })
}
/** The body behind the gold front and its roof (elixir-roof.ts). */
export const elixirBody: Piece = body, elixirTop: Piece = (m, ctx, near) => terrace(m, ctx, near, x => YS + (YN - YS) * x / LF - 0.04)
/** Outline of an electric guitar in metres, bottom of the body at 0. The body shape is a plain one, no maker's or club's drawing. */
const GUITAR: readonly P[] = [[0, 0], [1, 0.15], [1.5, 0.7], [1.55, 1.3], [1.2, 1.95], [1.15, 2.35], [1.4, 2.95], [1.4, 3.5], [1.1, 3.7], [0.8, 3.3], [0.32, 3.15], [0.28, 7.55], [0.5, 7.85], [0.42, 8.8], [0.05, 9], [-0.4, 8.5], [-0.28, 7.55], [-0.32, 3.15], [-0.75, 3.35], [-1.1, 4], [-1.45, 3.9], [-1.5, 3.1], [-1.2, 2.35], [-1.3, 1.85], [-1.65, 1.2], [-1.5, 0.5], [-1, 0.1]]
export const GUITAR_AT: P = [-28, 528]
/** Before JPMorgan's south-west end: white wall with a scalloped top, and the big guitar leaning left, cream with black contour lines and a red rim. Size and place +-2 m. guess: it looks down the lane towards riders from the south-west, as the wall behind it does. */
export function guitar(m: Mesher, ctx: Ctx) {
  on(m, JPM_W, JPM[7], () => { const z = 8.5, p = wavy, h = (x: number) => foot(ctx, p(12)) + 3 + 0.7 * Math.abs(Math.sin(x * 0.62))
    m.look({ tex: TEX.plaster_clean, col: 0xeeece5, rough: 0.8, age: 0.3 }); for (let x = 1; x < 24.9; x += 0.5) { const e = x + 0.5, b = foot(ctx, p(x)) - 1; m.quad([x, b, z], [e, b, z], [e, h(e), z], [x, h(x), z]).quad([e, b, z - 0.35], [x, b, z - 0.35], [x, h(x), z - 0.35], [e, h(e), z - 0.35]).quad([x, h(x), z], [e, h(e), z], [e, h(e), z - 0.35], [x, h(x), z - 0.35]) } })
  const [x, z] = GUITAR_AT, y = foot(ctx, GUITAR_AT); m.push().move(x, y, z).turn(6); m.look({ tex: TEX.granite_clad, col: 0x6f6b66, rough: 0.5 }).box(0, -0.6, 0.1, 3.4, 1.2, 1.4, 'b'); m.look({ col: 0x3a3d40, rough: 0.5, metal: 0.5 }).bar([0.2, 0, -0.5], [-1.1, 6.6, -0.1], 0.14, 0.14, 8); m.move(0, 0.5, 0).roll(11)
  m.push().tilt(90); const flat = GUITAR.map((q): P => [q[0], -q[1]]), ccw = [...flat].reverse(), at = (d: number) => inset(ccw, d); m.look({ col: 0xb3261f, rough: 0.35, glow: 0.35, age: 0 }).prism(flat, 0, 0.45).cap(flat, 0, false); m.look({ col: 0xeadfc4, rough: 0.4, glow: 0.3, age: 0 }).cap(at(0.12), 0.47)
  m.look({ col: 0x17181a, rough: 0.5, age: 0 }); for (const d of [0.3, 0.55]) { const A = at(d), B = at(d + 0.06); for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; if (Math.min(A[i][1], A[j][1]) < -3.3) continue; m.quad([A[i][0], 0.48, A[i][1]], [A[j][0], 0.48, A[j][1]], [B[j][0], 0.48, B[j][1]], [B[i][0], 0.48, B[i][1]]) } } m.pop()
  m.look({ col: 0x17181a, rough: 0.5, age: 0 }).box(0, 3.1, 0.49, 0.36, 4.5, 0.03, 'n'); m.look({ col: 0xb3261f, rough: 0.4, glow: 0.7, age: 0 }); letters(m, 'HARD ROCK', 0, 1.75, 0.48, 0.42, 0.05, 0.2); letters(m, 'CAFE', 0, 1.1, 0.48, 0.42, 0.05, 0.2); m.pop()
}
export const PYLONS: readonly (readonly [P, number, number, string])[] = [[[-51.5, 309.5], -139.6, 0xc3322c, '2'], [[-53.5, 562.5], -47.7, 0x3f8f4a, '6']], CANOPY: P = [-59, 556.5]
/** Gates 2 (way out of Octave) and 6 (Elixir): the pylons, and Elixir's thin flat canopy with its hanging board. Gate 6 was surveyed at (-52,570), which is carriageway in our ground: it stands on the planted triangle 8 m further on. */
export function gates(m: Mesher, ctx: Ctx) {
  for (const [p, t, c, no] of PYLONS) pylon(m, p[0], foot(ctx, p), p[1], t, c, no)
  const y = foot(ctx, CANOPY); m.push().move(CANOPY[0], y, CANOPY[1]).turn(-47.7); m.look({ col: 0x4b4640, rough: 0.5, metal: 0.4 }); for (const x of [-2.6, 2.6]) m.box(x, -0.4, 0, 0.2, 4.7, 0.2, 'tb'); m.look({ col: 0xe3e3de, rough: 0.5, age: 0.2 }).box(0, 4.3, 0, 8, 0.18, 3.4, '')
  m.look({ col: 0x16181b, rough: 0.5 }).box(0, 3.35, 0.9, 3.2, 0.75, 0.1, ''); for (const x of [-1.4, 1.4]) m.box(x, 4.08, 0.9, 0.04, 0.24, 0.04, 'tb'); m.look({ col: 0xe9d9a4, rough: 0.5, glow: 0.9, age: 0 }); letters(m, 'ELIXIR', 0, 3.5, 0.96, 0.44, 0.04, 0.2); m.pop()
}
