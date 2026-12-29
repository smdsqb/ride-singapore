// Building 11: white walls with small square windows, a blue glass end with white upright lines and a grey AMD band, a round white crown reading THOMSON REUTERS.
// measured on photo 31437 with the solved camera (it puts the AMD band at 62.3 to 64.35 and the glass top at 76.45): edge of the W wall y 84.6, window heads 80.5 and
// one every 4.07 m below, windows 1.36 m high, so the 86 m read on the aerial was 1.4 m too high. The height raster says 98, which would make storeys of 5 m.
// W end solved from photo 31437: glass top 76.6, AMD band 62.5 to 64.5, crown 78.5 to 82 and the W end no higher than that, slab at 64. S front: dossier text only, so bay places are a guess.
import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { letters, textWidth } from '../../build/letters'
import type { Ctx } from '../../core/types'
import { curtain, face, louvres, on, plant, plinth, punched, roof, shelf, sides, spot, type P, type Side } from '../mindspace/kit'
import { B11, G, type Draw } from './site'
import { boxOn, plain, railing, sign, volume, type Look } from './own'
const BACK = -14, TOP = 84.6, FH = 4.07, Y0 = 80.5 - 2.55 - 13 * FH, GT = 76.6, BLUE = 0x0b5a99, WH = 0xd3d6da
const wh = (near: boolean): Look => ({ tex: near ? TEX.acp_panel : 0, col: WH, rough: 0.5, metal: 0.08, age: 0.4 }), stucco = (near: boolean): Look => ({ tex: near ? TEX.plaster_clean : 0, col: 0xd6d7d6, rough: 0.9, age: 0.35 })
const set = (ctx: Ctx) => ({ g: G(ctx), S: sides(B11), low: Math.min(...B11.map(p => ctx.ground.base(p[0], p[1]))) - 1.5 })
const win = (m: Mesher, near: boolean, s: Side, at: readonly number[], a: number, b: number, low: number, seed: number, w = 1.05, h = 1.4, tex: number = TEX.plaster_clean, hi = TOP, n = 14) => punched(m, near, s, Y0, n, { fh: FH, at, w, h, sill: 1.15, deep: 0.3, col: WH, tex: near ? tex : 0, glass: 0x1f4f80, mirror: 0.6, rough: 0.8, metal: 0.03, age: 0.35, from: low, to: hi, seed }, a, b)
/** Blue glass with white upright lines, one pane high per half storey, a grey band at the fifth storey from the top. */
const lined = (m: Mesher, near: boolean, s: Side, a: number, b: number, z: number, seed: number, n: number) => { const lo = GT - 24 * 2.05; for (const [y0, y1] of [[lo, 62.5], [64.5, GT]] as const) { const k = Math.round((y1 - y0) / 2.05); m.push().move(Math.min(0, a), 0, 0); curtain(m, near, { ...s, L: s.L + 1 }, y0, k, (y1 - y0) / k, { tint: BLUE, mirror: 0.42, lit: 0.35, seed, bay: 1.05, joints: 1, spandrel: 0.02, z }, a - Math.min(0, a), b - Math.min(0, a)); m.pop() }
  m.look({ tex: near ? TEX.acp_panel : 0, col: 0x474f58, rough: 0.5, metal: 0.25 }); face(m, a, b, 62.5, 64.5, z + 0.05); if (near) { m.look({ col: 0xd4d9de, rough: 0.4, metal: 0.4, age: 0.15 }); for (let i = 1; i < n; i++) for (const [y0, y1] of [[lo, 62.4], [64.6, GT - 0.1]] as const) m.box(a + (b - a) * i / n, y0, z + 0.08, 0.13, y1 - y0, 0.16, 'nbt'); m.look({ col: 0x565b62, rough: 0.5, metal: 0.3 }).box((a + b) / 2, GT, z - 0.1, b - a + 0.5, 0.35, 0.7, 'n') } }
const westEnd: Draw = (m, ctx, near) => {
  const { S, low } = set(ctx), W = S[0], F = S[1], B = S[23], L = S[21], e = W.L - IN, foot = GT - 24 * 2.05
  // Glass end: 6.2 m on the W, 8 m round the corner on the road side, 1.8 m behind the mapped corner; then the front steps out again.
  on(m, W.A, W.B, () => { lined(m, near, W, 0.1, e + 0.35, 0.35, 271, 6); m.look(wh(near)); face(m, 0, e + 0.2, low, foot, 0.2); sign(m, near, 'AMD', 2.35, 62.85, 0.42, 1.3, 0x23282e, { depth: 0.12, weight: 0.17, gap: 0.6 }); if (near) { const x = 5.2, q = (a: number, b: number, c: number, d: number) => m.box(a, b, 0.5, c, d, 0.16, 'n'); m.look({ col: 0x23282e, rough: 0.45 }); q(x + 0.15, 63.95, 1.3, 0.25); q(x + 0.68, 62.75, 0.25, 1.45); q(x - 0.45, 62.75, 0.25, 0.75); q(x - 0.1, 62.75, 0.8, 0.25) } })
  on(m, F.A, F.B, l => { lined(m, near, F, -0.35, 8, 0.35 - IN, 272, 8); m.look(wh(near)); face(m, 0, 8, low, foot, 0.2 - IN); m.quad([8, low, 0.35 - IN], [8, low, 0], [8, 73.2, 0], [8, 73.2, 0.35 - IN]); m.look(wh(near)); face(m, 8, 9.3, 73.2, 82, -1); face(m, 8, 9.3, low, 73.2, 0); if (near) m.box(8.5, low, 0.05, 1, 73.2 - low, 0.3, 'nb')
    win(m, near, F, [11.6, 14.4], 9.3, CUT, low, 283, 1.2, 1.4, TEX.acp_panel, 82, 13); win(m, near, F, [19, 22], CUT, l, low, 273, 1.2, 1.4, TEX.acp_panel) })
  // Stair bay beside the glass and the white W wall, windows in one column next to it. The bay stood under white cloth in Nov 2025, whose edge was at y 82 to 83: its own top and its glass strip are a guess.
  volume(m, near, boxOn(B, 0.9, B.L - 0.6, 0.9, -5), BAY, { 0: s => { m.look(wh(near)); face(m, 0, s.L, low, BAY); m.glass(BLUE, 0.42, 0.4, 274, { joints: 1 }); face(m, 2.4, 3.9, Y0, 80.5, 0.03, 0, 0, 1, 13.4) }, 1: plain(m, wh(near), low, BAY), 2: plain(m, wh(near), TOP - 8, BAY), 3: plain(m, wh(near), low, BAY) })
  on(m, L.A, L.B, l => win(m, near, L, [3.5, 8.6, 13.7, 18.8, l - 1.6], 0, l, low, 275, 0.95)); for (const i of [19, 20, 22]) on(m, S[i].A, S[i].B, l => { m.look(stucco(near)); face(m, 0, l, low, i === 22 ? 82 : TOP) })
}
/**
 * The W end stops at 82 m, 2.6 m below the roof. Its edge is the crown: a white band bent on a radius of 23.5 m, its foot open over blue glass, letters along it.
 * Solved from photo 31437: eleven points of the upper edge lie on one circle within 0.1 m, joints every 1.15 m; the band ends 9.3 m along the road front.
 */
const CUT = 17, IN = 1.55, BAY = 82.3, ARC = { x: -115, z: -43, r: 23.5, a: 257, b: 222.4 }
const crown: Draw = (m, ctx, near) => {
  const { S } = set(ctx), W = S[0], F = S[1], n = near ? 12 : 4, p = (t: number, R: number = ARC.r): P => { const a = (ARC.a + (ARC.b - ARC.a) * t) * Math.PI / 180; return [ARC.x + Math.sin(a) * R, ARC.z - Math.cos(a) * R] }
  for (let i = 0; i < n; i++) on(m, p(i / n), p((i + 1) / n), l => { m.look(wh(near)); face(m, 0, l, 78.5, near ? 81.6 : 82, 0, i * l); m.glass(BLUE, 0.42, 0.4, 276, { joints: 1 }); face(m, 0, l, GT, 78.5, near ? -0.5 : 0, i, 0, i + 1, 1); if (near) { m.look(wh(near)); m.quad([0, 78.5, -0.5], [l, 78.5, -0.5], [l, 78.5, 0], [0, 78.5, 0]); m.look({ ...wh(near), col: 0xeceded }).box(l / 2, 81.6, -0.1, l + 0.04, 0.4, 0.44, '') } })
  const T1 = spot(F.A, F.B, 9.3, 0), T2 = spot(F.A, F.B, CUT, 0), T3 = spot(F.A, F.B, CUT, BACK), end = p(1), mid = spot(W.A, W.B, W.L - IN, 0), low = spot(F.A, F.B, 9.3, -IN)
  m.look({ tex: near ? TEX.concrete : 0, col: 0xbdbcb8, rough: 0.9 }).cap([...Array.from({ length: n + 1 }, (_, i) => p(i / n, ARC.r - 0.3)), T1, T2, T3, S[22].A, S[22].B, W.A], 81.3).cap([W.A, mid, low, p(0.75, ARC.r - 0.6), p(0.4, ARC.r - 0.6)], GT)
  m.look(wh(near)); on(m, end, T1, l => face(m, 0, l, GT - 4, 82)); on(m, S[22].A, T3, l => face(m, 0, l, 81, TOP)); /* photo 31437: nothing stands above the stair bay, so the high part begins behind it */ on(m, T3, T2, l => face(m, 0, l, 81, TOP)); if (!near) return
  // The last S stands 8.5 m from the stair bay; heights of the letters 0.78 m, feet at 79.9.
  const t = 'THOMSON REUTERS', h = 0.78, deg = 180 / Math.PI / ARC.r, w = (ch: string) => ch === ' ' ? h * 0.62 : textWidth(ch, h) + h * 0.2, all = [...t].reduce((a, ch) => a + w(ch), 0); let x = 0
  m.look({ col: 0xb4b8bc, rough: 0.4, metal: 0.3, age: 0.15, glow: 0.35 }); for (const ch of t) { const f = 229.6 + (all - x - w(ch) / 2) * deg; if (ch !== ' ') { m.push().move(ARC.x + Math.sin(f / 180 * Math.PI) * ARC.r, 0, ARC.z - Math.cos(f / 180 * Math.PI) * ARC.r).turn(f - 180); letters(m, ch, 0, 79.9, 0.08, h, 0.1, 0.17); m.pop() } x += w(ch) }
}
const south: Draw = (m, ctx, near) => {
  const { S, low } = set(ctx), A = S[1], C = S[3], D = S[5]
  for (const i of [2, 4, 6]) on(m, S[i].A, S[i].B, l => { m.look(wh(near)); face(m, 0, l, low, TOP) })
  // Middle part, 2.9 m further out: blue glass with white lines in a white frame. Bay places: guess
  on(m, C.A, C.B, l => { win(m, near, C, [2.4, 5], 0, 7.4, low, 277, 1.2, 1.4, TEX.acp_panel); win(m, near, C, [l - 5, l - 2.4], l - 7.4, l, low, 278, 1.2, 1.4, TEX.acp_panel); m.look(wh(near)); face(m, 7.4, l - 7.4, TOP - 5, TOP); face(m, 7.4, l - 7.4, low, 31); curtain(m, near, C, 31, 24, (TOP - 5 - 31) / 24, { tint: BLUE, mirror: 0.42, lit: 0.4, seed: 279, bay: 1.05, joints: 1, spandrel: 0.02, z: -0.3 }, 7.4, l - 7.4); if (near) { m.look({ col: 0xd4d9de, rough: 0.4, metal: 0.4, age: 0.15 }); for (let i = 1; i < 14; i++) m.box(7.4 + (l - 14.8) * i / 14, 31, -0.2, 0.13, TOP - 36, 0.18, 'nbt') } })
  // E part: five columns of small windows, then a grey louvre strip. aerial + dossier
  on(m, D.A, D.B, l => { win(m, near, D, [2.6, 6.3, 10, 13.7, 17.4], 0, l - 4.6, low, 280); m.look(wh(near)); face(m, l - 4.6, l, low, TOP); if (near) louvres(m, near, l - 4.2, l - 0.7, Y0 + 1, TOP - 1.2, { col: 0x8d9298, dark: 0x25282d, pitch: 0.4, fh: FH, z: 0.05 }); else { m.look({ col: 0x767b81, rough: 0.7 }); face(m, l - 4.2, l - 0.7, Y0 + 1, TOP - 1.2, 0.05) } })
  // Stepped white overhangs with rails: thick at the wall, thin at the edge. photo 31437 shows the one at y 69.4 (solved); the others follow the dossier, heights guess.
  for (const [s, a, b, y, o] of [[A, 12, A.L, 69.4, 2.6], [C, -0.3, 11, 59.8, 2.4], [C, -0.3, 7, 55.7, 1.6], [D, 12, D.L + 0.3, 64, 2.6]] as const) on(m, s.A, s.B, () => { m.look({ ...wh(near), col: 0xe9e6e0 }); m.quad([a, y - 1.1, o], [b, y - 1.1, o], [b, y, o], [a, y, o]).quad([a, y, o], [b, y, o], [b, y, 0], [a, y, 0]).quad([a, y - 4.6, 0], [b, y - 4.6, 0], [b, y - 1.1, o], [a, y - 1.1, o]); if (near) { m.quad([a, y - 4.6, 0], [a, y - 1.1, o], [a, y, o], [a, y, 0]).quad([b, y - 1.1, o], [b, y - 4.6, 0], [b, y, 0], [b, y, o]); railing(m, a, b, y, o - 0.25, 1.05, 0xa9adb0) } })
}
const back: Draw = (m, ctx, near) => {
  const { S, low } = set(ctx), E = S[9]
  // Cut SE corner and E wall: a tall cream frame round a dark glass recess whose head falls to the N. seen on the aerial; hidden parts guess
  const cream: Look = { tex: near ? TEX.acp_panel : 0, col: 0xd8cdb9, rough: 0.6, metal: 0.05, age: 0.35 }; for (const i of [7, 8]) on(m, S[i].A, S[i].B, l => { m.look(cream); face(m, 0, l, low, TOP + 1) })
  on(m, E.A, E.B, l => { m.look(cream); face(m, 0, 4.5, low, TOP + 1); face(m, l - 4, l, low, TOP + 1); m.quad([4.5, TOP - 1.6, 0], [l - 8.5, TOP - 5, 0], [l - 8.5, TOP + 1, 0], [4.5, TOP + 1, 0]); m.look({ ...cream, col: 0x6c6a68 }); face(m, l - 8.5, l - 4, low, TOP + 1); curtain(m, near, E, 28, 14, (TOP - 1.6 - 28) / 14, { tint: 0x26384a, mirror: 0.45, lit: 0.4, seed: 281, bay: 1.4, joints: 1, spandrel: 0.15, z: near ? -1.5 : -0.05 }, 4.5, l - 8.5); m.look(cream); face(m, 4.5, l - 8.5, low, 28); if (near) { m.quad([4.5, 28, 0], [4.5, 28, -1.5], [4.5, TOP - 1.6, -1.5], [4.5, TOP - 1.6, 0]).quad([l - 8.5, 28, -1.5], [l - 8.5, 28, 0], [l - 8.5, TOP - 1.6, 0], [l - 8.5, TOP - 1.6, -1.5]); shelf(m, [4.5, l - 8.5], [4.5, l - 8.5], 28, 0, -1.5, true) } })
  // N side: guess, white plaster with the same windows.
  for (const i of [10, 11, 12, 13, 14, 15, 16, 17, 18]) { const s = S[i]; on(m, s.A, s.B, l => { if (l > 15) win(m, near, s, Array.from({ length: Math.floor(l / 4.6) }, (_, k) => 2.6 + k * 4.6), 0, l, low, 282 + i); else { m.look(stucco(near)); face(m, 0, l, low, TOP) } }) }
  roof(m, near, B11.filter(q => q !== B11[0] && q !== B11[23]).flatMap(q => Math.hypot(q[0] - S[1].A[0], q[1] - S[1].A[1]) < 0.01 ? [spot(S[1].A, S[1].B, CUT, BACK), spot(S[1].A, S[1].B, CUT, 0)] : [q]), TOP, { cope: 0xd9d9d6 }); if (near) plinth(m, B11, G(ctx), { h: 0.6, out: 0.08 }); const c = spot(E.A, E.B, 16, -30); plant(m, false, c[0], c[1], S[1].face, 26, 14, TOP - (near ? 1.1 : 0), 3.8, 51)
}
/** Porch at the front door: two shallow white barrel vaults on slim posts, lobby glass behind. dossier: curved canopies; sizes guess */
const porch: Draw = (m, ctx, near) => {
  const { S, g } = set(ctx), D = S[5]; on(m, D.A, D.B, () => { const y = g(...spot(D.A, D.B, 8, 3)); m.glass(0x2b3b44, 0.35, 0.95, 291, { rooms: ROOMS.lobby, joints: 2 }); face(m, 1.5, 18, y - 0.4, y + 4.4, 0.06, 0, 0, 12, 1); if (!near) return
    for (const x0 of [1.5, 10]) { const w = 8, k = 9, q = (i: number): [number, number] => { const a = Math.PI * i / k; return [x0 + w / 2 - Math.cos(a) * w / 2, y + 3.7 + Math.sin(a) * 1.5] }; m.look({ col: 0xecebe6, rough: 0.45, metal: 0.1, age: 0.3 }); for (let i = 0; i < k; i++) { const A = q(i), B = q(i + 1); m.quad([A[0], A[1], 3.4], [B[0], B[1], 3.4], [B[0], B[1], 0], [A[0], A[1], 0]).quad([B[0], B[1] - 0.12, 3.4], [A[0], A[1] - 0.12, 3.4], [A[0], A[1] - 0.12, 0], [B[0], B[1] - 0.12, 0]).quad([A[0], A[1] - 0.12, 3.4], [B[0], B[1] - 0.12, 3.4], [B[0], B[1], 3.4], [A[0], A[1], 3.4]) } m.look({ col: 0xc3c7ca, rough: 0.35, metal: 0.7 }); for (const x of [x0 + 0.1, x0 + w - 0.1]) m.bar([x, y - 0.5, 3.1], [x, y + 3.75, 3.1], 0.2, 0.2, 8) } })
}
export const b11: [string, Draw][] = [['11 west end', westEnd], ['11 crown', crown], ['11 south', south], ['11 back', back], ['11 porch', porch]]
void BUCKET; void PATTERN; void volume
