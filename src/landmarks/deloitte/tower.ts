import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { words } from '../../build/letters'
import { arc, face, FH, type Frame, inFrame, ledge, ledgeOn, low as lowest, near, on, type P, type Piece, push, rnd, T1, T2, Y1, Y2, YR, YT } from './frame'
/**
 * Deloitte tower 1 and 2 (Meenakshi Tech Park), one design turned by half a turn. Local metres: z = 0 is the glazed face of the dark box, z = 192 the round end, +x the court.
 * Counted: 16 glazed storeys over a foot of two, three white level fins a storey, three white box frames on each long side.
 * Measured in four aerial pictures: box 49.5 m long and 34.5 m wide, round block from 69 to 192 m and 45 m wide, frames from 118.8 to 132.6 m.
 */
export const BL = 49.5, BW = 17.25, RW = 22.5, R0 = 69, R1 = 192, CR = 8.5, F0 = 118.8, F1 = 132.6, VIS = 0.45
const TEAL = 0x2a6e6d, FIN = 0xdfe4e3, SLATE = 0x575b60, STONE = 0xc9c5bb, WHITE = 0xe9eae6, DARK = 0x2a2e33, TOP = Y2 + VIS * FH
interface Tower { f: Frame; name: string; well: boolean; seed: number }
export const ONE: Tower = { f: T1, name: 'Deloitte', well: false, seed: 11 }, TWO: Tower = { f: T2, name: '', well: true, seed: 47 }
/** Round block, front to the right of travel: the half with the free end and the half next to the box, between them the strips with the frames. */
export const FREE: readonly P[] = [[-RW, F1], ...arc(-RW + CR, R1 - CR, CR, 180, 90, 4), ...arc(RW - CR, R1 - CR, CR, 90, 0, 4), [RW, F1]]
export const HEAD: readonly P[] = [[RW, F0], ...arc(RW - CR, R0 + CR, CR, 0, -90, 4), ...arc(-RW + CR, R0 + CR, CR, -90, -180, 4), [-RW, F0]]
/** The foot of the box: a curved stone apron that starts on the court side, runs round the face and ends on the far side. */
export const APRON: readonly P[] = [[BW, 37.5], [21.6, 37], [23.4, 31], [24.1, 20], [23.9, 8], [22.6, -1.6], [19.6, -6.4], [13.6, -8.4], [6.5, -8.2], [-1, -6.4], [-8.5, -3.9], [-15, -1.7], [-18.6, -0.4], [-20.4, 3], [-20.8, 11], [-20.4, 19], [-BW, 21]]
/** Side frames, lower and upper edge; on the storey lines nearest to the readings (61.3 to 76, 78 to 92, 94.2 to 107.6). */
const FRAMES = [[63.1, 76.6], [78.7, 92.2], [94.3, 107.8]] as const, SKIN = [[Y2, 63.1], [76.6, 78.7], [92.2, 94.3], [107.8, YT]] as const
/** For the massing: every second point of the round corners. */
const plain = (p: readonly P[]) => near() ? p : p.filter((_, i) => i !== 2 && i !== 4 && i !== 7 && i !== 9)
const glass = (m: Mesher, seed: number, lit = 0.55) => m.glass(TEAL, 0.55, lit, seed, { spandrel: VIS, joints: near() ? 1 : 3 })
const fin = (m: Mesher) => m.look({ col: FIN, rough: 0.45, metal: 0.25, age: 0.15 })
/** The three level fins of a storey: at its floor, 0.17 and 0.45 of the storey above it. */
const FINS = [[0, 0.24, 0.42], [0.17, 0.12, 0.26], [0.45, 0.12, 0.26]] as const
const each = (f: (y: number, h: number, d: number) => void) => { for (let k = 0; k < 16; k++) for (const [s, h, d] of FINS) f(Y2 + (k + s) * FH, h, d) }
/** Tower 2 stands higher than tower 1: the solved aerial cameras put its roof at 119.1 +- 0.8 against 117.4. The whole tower is lifted, its foot still runs down to the ground. */
const RISE = 1.7
const low = (ctx: Ctx, f: Frame, pts: readonly P[]) => lowest(ctx, f, pts) - (f === T2 ? RISE : 0)
const part = (t: Tower, draw: (m: Mesher, ctx: Ctx, t: Tower) => void): Piece => (m, ctx) => inFrame(m, t.f, () => { m.push().move(0, t === TWO ? RISE : 0, 0); draw(m, ctx, t); m.pop() })

/** One half of the round block: glass and fins. */
const half = (all: readonly P[]) => (m: Mesher, _: Ctx, t: Tower) => {
  const path = plain(all)
  glass(m, t.seed).wall(path, TOP, YT + 0.9, false, 1 / 1.5, 1 / FH); m.look({ col: 0x1c4a4d, rough: 0.35, age: 0.1 }).wall(path, Y2, TOP); fin(m)
  if (!near()) { const o = push(path, 0.3); for (let k = 0; k < 17; k++) m.wall(o, Y2 + k * FH, Y2 + k * FH + 0.55); return }
  const deep = push(path, FINS[0][2]), flat = push(path, FINS[1][2]); each((y, h, d) => ledgeOn(m, path, d > 0.3 ? deep : flat, y, h)); ledgeOn(m, path, deep, YT + 0.62, 0.3, true)
}
/** Strips between the halves with the three white frames; each frames a terrace three storeys high. */
const strips = (m: Mesher, _: Ctx, t: Tower) => { for (const s of [-1, 1]) on(m, [s * RW, s < 0 ? F0 : F1], [s * RW, s < 0 ? F1 : F0], L => {
  for (const [a, b] of SKIN) { const c = Math.max(a, TOP), e = b === YT ? YT + 0.9 : b; glass(m, t.seed + 3); face(m, 0, L, c, e, 0, 0, (c - TOP) / FH, L / 1.5, (e - TOP) / FH) }
  m.look({ col: 0x1c4a4d, rough: 0.35, age: 0.1 }); face(m, 0, L, Y2, TOP); fin(m)
  if (near()) { each((y, h, d) => { if (SKIN.some(q => y >= q[0] - 0.01 && y + h <= q[1] + 0.05)) ledge(m, 0, L, y, h, 0, d) }); ledge(m, 0, L, YT + 0.62, 0.3, 0, FINS[0][2], true) } else for (let k = 0; k < 17; k++) { const y = Y2 + k * FH; if (SKIN.some(q => y >= q[0] - 0.01 && y < q[1] - 0.3)) face(m, 0, L, y, y + 0.55, 0.3) }
  for (const [a, b] of FRAMES) {
    if (!near()) { m.look({ col: WHITE, rough: 0.5, age: 0.2 }).box(L / 2, a, 0.5, L, b - a, 1, 'n').glass(0x24585c, 0.4, 0.5, t.seed + 5, { spandrel: 0.12, joints: 2 }); face(m, 0.95, L - 0.95, a + 0.95, b - 0.95, 1.05, 0, 0, 5, 3); continue }
    const w = 0.95, o = 1.1, d = 4.2; m.look({ col: WHITE, rough: 0.5, age: 0.2 }); m.box(L / 2, b - w, (o - d) / 2, L, w, o + d, 'n').box(L / 2, a, (o - d) / 2, L, w, o + d, 'n'); for (const x of [w / 2, L - w / 2]) m.box(x, a + w, (o - d) / 2, w, b - a - 2 * w, o + d, 'nbt')
    m.glass(0x24585c, 0.4, 0.5, t.seed + 5, { spandrel: 0.12, joints: 2 }); face(m, w, L - w, a + w, b - w, -d + 0.02, 0, 0, 5, 3)
    if (near()) { m.look({ col: 0x9da2a3, rough: 0.6 }); for (const x of [L / 3, L * 2 / 3]) m.box(x, a + w, -d + 0.4, 0.5, b - a - 2 * w, 0.5, 'nbt'); m.glass(0x9fc3c0, 0.3, 0, 2, { spandrel: 0, rooms: ROOMS.dark, joints: 0 }); face(m, w, L - w, a + w, a + w + 1.15, o - 0.35, 0, 0, 1, 1); face(m, w, L - w, a + w, a + w + 1.15, o - 0.35, 0, 0, 1, 1) }
  }
}) }
/** Face of the dark box: storeys of clear glass behind three fins, between the two dark walls; on top an open plant storey with a beam. */
const front = (m: Mesher, ctx: Ctx, t: Tower) => {
  on(m, [BW, 1], [-BW, 1], L => {
    const a = 1.1, b = L - 1.1; glass(m, t.seed + 7, 0.7); face(m, a, b, TOP, YT, 0, a / 1.5, 0, b / 1.5, (YT - TOP) / FH); m.look({ col: 0x1c4a4d, rough: 0.35, age: 0.1 }); face(m, a, b, Y2, TOP); fin(m)
    if (near()) { each((y, h, d) => ledge(m, a, b, y, h, 0, d + 0.1)); ledge(m, a, b, YT, 0.3, 0, 0.5, true) } else for (let k = 0; k < 17; k++) face(m, a, b, Y2 + k * FH, Y2 + k * FH + 0.55, 0.35)
    m.look({ col: SLATE, rough: 0.55, metal: 0.2, age: 0.2 }); for (const x of [0.55, L - 0.55]) { face(m, x - 0.55, x + 0.55, Y2 - 1, YR, 1); m.quad([x + (x < 5 ? 0.55 : -0.55), Y2 - 1, x < 5 ? 1 : 0], [x + (x < 5 ? 0.55 : -0.55), Y2 - 1, x < 5 ? 0 : 1], [x + (x < 5 ? 0.55 : -0.55), YR, x < 5 ? 0 : 1], [x + (x < 5 ? 0.55 : -0.55), YR, x < 5 ? 1 : 0]) }
    m.look({ col: 0x8d9296, rough: 0.55, metal: 0.2 }).box(L / 2, YR - 1.1, 0.4, L - 2.2, 1.1, 1.2, near() ? '' : 'nt'); if (near()) { for (let i = 1; i < 4; i++) m.box(L * i / 4, YT, 0.3, 0.7, YR - YT - 1.1, 0.7, 'bt'); m.look({ tex: PATTERN.slats, pitch: 0.3, fill: 0.55, col: 0x6d7276, rough: 0.6 }, BUCKET.CUT); face(m, a, b, YT + 0.3, YR - 1.1, -1.2) }
  })
}
/** Dark side walls with small windows scattered in rows: three or four to a storey, one or two panes wide. guess: the place of each one; rows, number and widths are counted. */
const side = (s: -1 | 1) => (m: Mesher, ctx: Ctx, t: Tower) => on(m, [s * BW, s > 0 ? BL : 0], [s * BW, s > 0 ? 0 : BL], L => {
  const g = low(ctx, t.f, [[s * BW, 0], [s * BW, BL]]) - 0.6, slate = () => m.look({ tex: near() ? TEX.acp_panel : 0, col: SLATE, rough: 0.55, metal: 0.2, age: 0.25, bump: 0.5 })
  const X = (z: number) => s > 0 ? BL - z : z
  if (!near()) { slate(); face(m, 0, L, g, YR); m.look({ col: 0x8fa9ad, rough: 0.3 }); for (let k = 1; k < 14; k += 2) for (let i = 0; i < 2; i++) { const x = X(12 + i * 12 + rnd(k + i * 7) * 5); face(m, x - 1, x + 1, Y2 + k * FH + 1.3, Y2 + k * FH + 2.5, 0.06) } }
  else {
    slate(); let y = g; const wins: [number, number, number][] = []
    for (let k = 0; k < 14; k++) {
      const a = Y2 + k * FH + 1.35, b = a + 1.25, cols = [9.5, 15.2, 20.9, 26.6, 32.3].filter((_, i) => rnd(k * 5.1 + i * 2.3 + t.seed + s) > 0.28).map((z, i) => { const w = rnd(k * 3.3 + i * 9.1 + s) > 0.45 ? 2.5 : 1.25, x = X(z + (k & 1 ? 2.4 : 0) + rnd(i + k) * 1.2); return [x - w / 2, x + w / 2] as const }).sort((p, q) => p[0] - q[0])
      slate(); face(m, 0, L, y, a, 0, 0, y - g); let x = 0; for (const [p, q] of cols) { face(m, x, p, a, b, 0, x, a - g); x = q; wins.push([p, q, a]) } face(m, x, L, a, b, 0, x, a - g); y = b
    }
    slate(); face(m, 0, L, y, YR, 0, 0, y - g); const d = -0.3
    m.look({ col: 0x9aa0a3, rough: 0.5, metal: 0.3 }); for (const [p, q, a] of wins) { const b = a + 1.25; m.quad([p, a, 0], [q, a, 0], [q, a, d], [p, a, d]).quad([p, a, 0], [p, a, d], [p, b, d], [p, b, 0]).quad([q, a, d], [q, a, 0], [q, b, 0], [q, b, d]) }
    m.glass(0x5f979b, 0.45, 0.45, t.seed + 21, { spandrel: 0, joints: 1 }); for (const [p, q, a] of wins) face(m, p, q, a, a + 1.25, d, Math.round(p), Math.round(a / FH), Math.round(p) + (q - p) / 1.25, Math.round(a / FH) + 0.95)
  }
  if (t.name) { m.look({ col: 0xf4f6f4, rough: 0.4, glow: 0.95, age: 0 }); const h = 4.7, x = X(s > 0 ? 37.5 : 7); if (near()) words(m, t.name, x, 108.3, 0.03, h, { d: 0.22 }); else face(m, x, x + 27, 108.7, 111.6, 0.1) }
})
/** The gap between box and round block: a glazed stair next to the box and a round glass lift shaft over the whole height, on both sides, and a sloping roof over the drop-off. */
const gap = (m: Mesher, ctx: Ctx, t: Tower) => { for (const s of [-1, 1] as const) {
  const g = low(ctx, t.f, [[s * 14, BL], [s * 14, R0]]) - 0.5, wall = (x: number, z0: number, z1: number, f: (L: number) => void) => on(m, [s * x, s > 0 ? z1 : z0], [s * x, s > 0 ? z0 : z1], f)
  m.look({ col: 0x5b6166, rough: 0.6, metal: 0.2 }); on(m, s > 0 ? [BW, BL] : [-12, BL], s > 0 ? [12, BL] : [-BW, BL], () => 0); on(m, s > 0 ? [12, BL] : [-BW, BL], s > 0 ? [BW, BL] : [-12, BL], L => face(m, 0, L, g, YR))
  m.glass(0x3f8c8f, 0.4, 0.95, t.seed + 31, { spandrel: 0.3, joints: 2, rooms: ROOMS.lobby }); wall(14, BL, 57, L => face(m, 0, L, g, YT + 3, 0, 0, 0, 5, (YT + 3 - g) / FH * 2)); m.look({ col: 0x3b4247, rough: 0.6 }); wall(10, 56, R0 + 2, L => face(m, 0, L, g, YT + 3))
  const n = near() ? 10 : 5, c = arc(s * 10.4, 63, 6.3, s > 0 ? 100 : 280, s > 0 ? -100 : 80, n); m.glass(0x4f9a9b, 0.35, 0.95, t.seed + 33, { spandrel: 0.1, joints: 2, rooms: ROOMS.lobby }).wall(c, g, YT + 1.5, false, 0.8, 1 / FH)
  if (near()) { m.look({ col: 0xe6d6ae, rough: 0.5, glow: 0.7, age: 0 }); const o = push(c, 0.12); for (let k = 0; k < 17; k++) m.wall(o, Y2 + k * FH, Y2 + k * FH + 0.22); m.look({ col: 0xb9bdbd, rough: 0.6 }).cap([...c], YT + 1.5) }
  // canopy
  const x0 = 8, x1 = 25; m.look({ col: 0x79868c, rough: 0.4, metal: 0.45, age: 0.2 }); const q = (x: number, z: number, y: number) => [s * x, y, z] as const, hi = 51.6, lo = 49, a = q(x0, BL + 0.2, hi), b = q(x1, BL + 0.2, lo), d = q(x1, R0 - 1.5, lo), e = q(x0, R0 - 1.5, hi)
  if (s > 0) { m.quad(e, d, b, a); m.look({ col: 0xd8d2c2, rough: 0.7, glow: 0.35 }).quad([a[0], a[1] - 0.4, a[2]], [b[0], b[1] - 0.4, b[2]], [d[0], d[1] - 0.4, d[2]], [e[0], e[1] - 0.4, e[2]]) } else { m.quad(a, b, d, e); m.look({ col: 0xd8d2c2, rough: 0.7, glow: 0.35 }).quad([e[0], e[1] - 0.4, e[2]], [d[0], d[1] - 0.4, d[2]], [b[0], b[1] - 0.4, b[2]], [a[0], a[1] - 0.4, a[2]]) }
  m.look({ col: 0x4d555a, rough: 0.5, metal: 0.4 }); wall(x1, BL + 0.2, R0 - 1.5, L => { face(m, 0, L, lo - 0.45, lo + 0.05); if (near()) for (const x of [1.2, L / 2, L - 1.2]) m.box(x, g, -0.7, 0.45, lo - 0.4 - g, 0.45, 'bt') })
  if (near()) for (let i = 0; i < 6; i++) { const z = BL + 1.6 + i * 3; m.bar([s * x0, hi + 0.08, z], [s * x1, lo + 0.08, z], 0.09, 0.09, 4) }
} }
/** Stone foot of the round block, set back under the glass: two rows of ribbon windows; where the ground lies lower than the real deck the rows go on downwards. */
const foot = (m: Mesher, ctx: Ctx, t: Tower) => {
  const X = 20.9, E = 160, g = low(ctx, t.f, [[-X, R0 + 1], [X, R0 + 1], [X, E], [-X, E]]) - 0.6, rows: [number, number][] = [[46.5, 48.4], [42.4, 44.3]]; if (near()) for (let y = 42.4 - FH; y > g + 0.9; y -= FH) rows.push([y, y + 1.9])
  if (near()) m.look({ col: 0x8f9494, rough: 0.7 }).cap([...HEAD, ...FREE], Y2, false)
  const ribbon = (L: number, dark: readonly [number, number] | null) => {
    let y = Y2; for (const [a, b] of rows) { m.look({ tex: TEX.granite_clad, col: STONE, rough: 0.7, age: 0.35 }); face(m, 0, L, b, y, 0, 0, b - g); y = a; if (near()) { m.quad([0, a, 0], [L, a, 0], [L, a, -0.35], [0, a, -0.35]); for (let x = 9.4; x < L - 3; x += 9.4) face(m, x - 0.6, x + 0.6, a, b, -0.02, x, a - g) }
      m.glass(0x3c6f74, 0.5, 0.6, t.seed + 41, { spandrel: 0, joints: 1 }); face(m, 0, L, a, b, near() ? -0.35 : 0, 0, 0, L / 1.6, 0.98) }
    m.look({ tex: TEX.granite_clad, col: STONE, rough: 0.7, age: 0.4 }); face(m, 0, L, g, y, 0, 0, 0)
    if (dark) { m.look({ tex: TEX.granite_clad, col: 0x34363a, rough: 0.5, age: 0.2 }); m.box((dark[0] + dark[1]) / 2, g, 0.1, dark[1] - dark[0], Y2 - g, 0.7, 'nbt') }
  }
  on(m, [X, E], [X, R0 + 1.5], L => ribbon(L, [16, 56])); on(m, [-X, R0 + 1.5], [-X, E], L => ribbon(L, null)); on(m, [X, R0 + 1.5], [-X, R0 + 1.5], L => ribbon(L, null))
  // free end: the glass block stands on pillars over a glazed hall
  const x = 14.5, z = 183; m.glass(0x4c8b8c, 0.35, 0.95, t.seed + 43, { spandrel: 0.06, joints: 2, rooms: ROOMS.lobby }).wall([[-X, E], [-x, E], [-x, z - 4], [-x + 4, z], [x - 4, z], [x, z - 4], [x, E], [X, E]], g, Y2, false, 0.4, 1 / 4.4)
  if (near()) m.look({ tex: TEX.granite_clad, col: 0xb7b3a9, rough: 0.7, age: 0.3 }); if (near()) for (const [a, b] of [[-19.3, 168], [-19.3, 178.5], [-13.5, 187.2], [13.5, 187.2], [19.3, 178.5], [19.3, 168]] as const) m.box(a, g, b, 2.2, Y2 - g, 2.2, 'bt')
}
/** Curved pale stone apron with a white coping and two ribbons of windows along the court and most of the face. */
const apron = (m: Mesher, ctx: Ctx, t: Tower) => {
  const g = low(ctx, t.f, APRON) - 0.6, W = APRON.slice(0, 11), B = APRON.slice(10), rows: [number, number][] = [[46.4, 48], [42.5, 44.2]], stone = () => m.look({ tex: TEX.granite_clad, col: 0xd3d2cc, rough: 0.7, age: 0.35 }), c = Y2 + 0.9; if (near()) for (let y = 42.5 - FH; y > g + 1; y -= FH) rows.push([y, y + 1.7])
  stone().wall(B, g, c); let y = c; const inn = push(W, -0.35); for (const [a, b] of rows) { stone().wall(W, b, y); if (near()) for (let i = 0; i + 1 < W.length; i++) m.quad([W[i][0], a, W[i][1]], [W[i + 1][0], a, W[i + 1][1]], [inn[i + 1][0], a, inn[i + 1][1]], [inn[i][0], a, inn[i][1]]); m.glass(0x33585d, 0.55, 0.5, t.seed + 51, { spandrel: 0, joints: 1 }).wall(near() ? inn : W, a, b, false, 1 / 1.6, 0.55); y = a } stone().wall(W, g, y)
  m.look({ col: 0x9b9d9a, rough: 0.85 }).cap([...APRON], Y2 + 0.05); if (!near()) return
  const o = push(APRON, 0.25), k = push(APRON, -0.4); m.look({ col: 0xeeeeea, rough: 0.5, age: 0.25 }).wall(o, c - 0.35, c); for (let i = 0; i + 1 < o.length; i++) m.quad([o[i][0], c, o[i][1]], [o[i + 1][0], c, o[i + 1][1]], [k[i + 1][0], c, k[i + 1][1]], [k[i][0], c, k[i][1]])
}
/** Roof: terrace round the block, plant storey under a concrete slab that also covers the box, plant of the box open to the sky, the dark upright at the free end with the owner's name. */
const roof = (m: Mesher, ctx: Ctx, t: Tower) => {
  const N = near(), S1 = 161, H = BW; m.look({ tex: TEX.concrete, col: 0xb9bab6, rough: 0.9 }).cap([...plain(HEAD), ...plain(FREE)], YT); m.look({ col: 0x7d8182, rough: 0.85 }).cap([[-H, 1], [H, 1], [H, BL], [-H, BL]], YT + 0.8)
  const slab = (x0: number, x1: number, z0: number, z1: number) => { m.look({ tex: TEX.concrete, col: 0xaeada8, rough: 0.9, age: 0.7 }).box((x0 + x1) / 2, YR - 0.8, (z0 + z1) / 2, x1 - x0 + 0.1, 0.8, z1 - z0, N ? '' : 'b') }
  if (t.well) { slab(-H, H, 43.5, 74); slab(-H, -10.5, 74, S1); slab(10.5, H, 74, S1); slab(-10.5, H - 6.75, 140, S1) } else slab(-H, H, 47, S1)
  m.look({ col: 0x8b9092, rough: 0.7 }); for (const s of [-1, 1]) on(m, [s * 13.8, s < 0 ? BL : S1 - 4], [s * 13.8, s < 0 ? S1 - 4 : BL], L => face(m, 0, L, YT, YR - 0.8)); on(m, [-14, S1 - 4], [14, S1 - 4], L => face(m, 0, L, YT, YR - 0.8))
  const C = t.well ? 43.5 : 47 // where the slab begins
  // inner sides of the two dark walls and the parapet between box and slab
  m.look({ col: 0x6d7175, rough: 0.6 }); for (const s of [-1, 1]) on(m, [s * (H - 0.6), s > 0 ? 1 : BL], [s * (H - 0.6), s > 0 ? BL : 1], L => face(m, 0, L, YT + 0.8, YR)); for (const s of [-1, 1]) m.quad([s * H - (s > 0 ? 0.6 : 0), YR, C], [s * H + (s > 0 ? 0 : 0.6), YR, C], [s * H + (s > 0 ? 0 : 0.6), YR, 0], [s * H - (s > 0 ? 0.6 : 0), YR, 0])
  // the dark upright: up the round end and over the terrace
  const g = low(ctx, t.f, [[-3, R1 - 2], [3, R1 - 2]]) - 0.6; m.look({ tex: N ? TEX.acp_panel : 0, col: 0x3c4045, rough: 0.55, metal: 0.2, age: 0.2 }).box(0, g, R1 - 1, 5.4, 119.6 - g, 4.2, 'b').box(0, YT, 180.5, 5.4, 7.9, 19, 'bs')
  if (!N) return
  m.look({ col: 0xc8242b, rough: 0.45, glow: 0.8, age: 0 }); on(m, [2.7, 189.5], [2.7, 171], () => words(m, 'Meenakshi', 1.6, 114.6, 0.04, 2.7, { d: 0.14 })); on(m, [-2.7, 171], [-2.7, 189.5], () => words(m, 'Meenakshi', 1.6, 114.6, 0.04, 2.7, { d: 0.14 }))
  m.look({ col: 0xd5d6d2, rough: 0.7 }); for (const s of [-1, 1]) for (let z = 82; z < 158; z += 15) { m.quad([s * RW - s * 1.2, YT, z - 0.35], [s * RW - s * 1.2, YT, z + 0.35], [s * H, YR - 0.8, z + 0.35], [s * H, YR - 0.8, z - 0.35]); m.quad([s * RW - s * 1.2, YT, z + 0.35], [s * RW - s * 1.2, YT, z - 0.35], [s * H, YR - 0.8, z - 0.35], [s * H, YR - 0.8, z + 0.35]); for (const q of [z - 0.35, z + 0.35]) { m.quad([s * H, YT, q], [s * (RW - 1.2), YT, q], [s * H, YR - 0.8, q], [s * H, YR - 0.8, q]); m.quad([s * (RW - 1.2), YT, q], [s * H, YT, q], [s * H, YR - 0.8, q], [s * H, YR - 0.8, q]) } }
}
/** Coolers, pipes, tanks, boxes on the roofs: number and place as seen in the aerial pictures. */
const plant = (m: Mesher, _: Ctx, t: Tower) => {
  const y = YT + 0.8; for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const x = -10.4 + j * 10.4, z = 9.5 + i * 11.5; m.look({ col: 0xc9d2cb, rough: 0.6, metal: 0.15, age: 0.4 }).box(x, y + 0.9, z, 7.6, 3.3, 8.6, 'b'); m.look({ col: 0x2f3a38, rough: 0.8 }); for (const a of [-1.8, 1.8]) for (const b of [-2.1, 2.1]) m.lathe(x + a, y + 4.2, z + b, [[1.45, 0], [1.45, 0.35], [1.15, 0.35], [1.05, 0.1], [0.01, 0.1]], 8); m.look({ col: 0x2fa08a, rough: 0.5 }).box(x + 4.4, y + 1, z, 0.7, 1.4, 8.6, 'b') }
  m.look({ col: 0xb9bec0, rough: 0.45, metal: 0.4 }); for (let i = 0; i < 5; i++) m.bar([-11 + i * 0.9, y + 1.6, 28.5], [-11 + i * 0.9, y + 1.6, 44], 0.32, 0.32, 6); m.look({ col: 0xc9552e, rough: 0.6 }).box(4, y, 33, 3.4, 2.4, 2.6).box(9.5, y, 38, 2.6, 2.2, 3); m.look({ col: 0x3f84b8, rough: 0.6 }).box(11.5, y, 31, 3.6, 1.7, 2.2).box(-2.2, y, 39.5, 3, 1.6, 2)
  if (t.well) { m.look({ col: 0xdadcd8, rough: 0.6, age: 0.5 }); for (let i = 0; i < 3; i++) for (const x of [-6, 1.6]) m.lathe(x, YT, 105 + i * 7, [[3, 0], [3, 5.2], [2.6, 5.8], [0.01, 6.1]], 12); m.look({ tex: TEX.plaster_clean, col: 0xb8b7b0, rough: 0.8 }).box(3, YT, 90, 13, 5.6, 9, 'b').box(-4, YT, 130, 9, 4.4, 7, 'b'); m.look({ col: 0x3f84b8, rough: 0.6 }).box(-6, YT, 84, 3, 2.2, 3, 'b').box(7, YT, 97, 2.4, 1.8, 3.6, 'b') }
  else { m.look({ col: 0x8d9293, rough: 0.6 }).box(20, YT, 126, 1.8, 1.6, 7, 'b') }
  m.look({ col: 0xd0683a, rough: 0.6 }).box(6.5, YT, 176, 3, 2.3, 3.4, 'b').box(9, YT, 169, 2.4, 2, 3, 'b'); m.look({ col: 0x2d3236, rough: 0.6 }).box(6.4, YT, 184, 4.6, 2.6, 2.4, 'b'); m.look({ col: 0xb5babc, rough: 0.5, metal: 0.4 }); for (const s of [-1, 1]) m.bar([s * 13, YT, 172], [s * 13, YT + 6.5, 172], 0.09, 0.06, 5)
  // red lamps that warn aircraft
  m.look({ col: 0xff3020, glow: 1, age: 0 }); for (const [x, z] of [[-16.9, 0.4], [16.9, 0.4]]) m.box(x, YR, z, 0.35, 0.45, 0.35, 'b')
}
const list = (t: Tower) => [half(FREE), half(HEAD), strips, front, side(1), side(-1), gap, foot, apron, roof].map(f => part(t, f))
export const TOWERS: readonly Piece[] = [...list(ONE), ...list(TWO)], PLANT: readonly Piece[] = [part(ONE, plant), part(TWO, plant)]
export { DARK, STONE, WHITE, Y1 }
