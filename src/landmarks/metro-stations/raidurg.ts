import { words, wordsWidth } from '../../build/letters'
import type { Mesher } from '../../core/mesh'
import { boxSolid, bridge, column, cover, gang, stair, stairSolid, tower, type Bridge, type Flight, type Tower } from './access'
import { across, names, panel, pierBoards, sign, spots, wash, type Lines } from './boards'
import { east, eastClose, eastFar, eastSolid } from './east'
import { drum, end, generator } from './ends'
import { farArm } from './far'
import { SITES } from './line'
import { bx, face, LOOK, p3, wa, type P2 } from './shape'
import { solar } from './roof'
import type { Spec } from './spec'
import type { Station } from './station'
import { feeder, hungName } from './small'
import { pierAt } from './under'
import { typical } from './walls'
/** Raidurg, the last stop: foot bridges across the road at both ends, joined to the hall by short links; the viaduct runs on and stops at a steel frame with a hoarding. Photos 33645, 25971, 72999, 29584 (CC0). */
// `at` counts as the dossier does, from the N end of the box. Box ends, bridges and flights: Street View and photos 72999, 29584, raidurg_synchrony_metro (+-1 m).
const H = 69.51, F = -7.3, at = (along: number) => along - H, HALL: [number, number] = [at(33), at(109)]
const N0 = at(-9.2), N1 = at(-4.4), S0 = at(143.3), S1 = at(148.1)
const NB: Bridge = { s0: N0, s1: N1, v0: -23.4, v1: 21.1, roof: [[-15.9, -3.3], [4.6, 15.3]], board: [-13.2, -6.1], out: 'a', open: [['a', -23.4, -19.4], ['a', 15.9, 21.1], ['z', -6.1, -3.1], ['z', -19.8, -17]] }
const SB: Bridge = { s0: S0, s1: S1, v0: -16.8, v1: 21, roof: [[-16.0, -3.6], [3.6, 17.3]], board: [6.1, 13.2], out: 'z', open: [['a', 16.2, 20.9], ['a', -6.1, -3.1], ['z', 17.6, 20.4]] }
const DARK = { tex: LOOK.sheet.tex, col: 0x55595a, rough: 0.7, metal: 0.1, age: 0.7 }
/** Entrance C. It stands 3.5 m further out than the mirrored outline of the dossier: photo raidurg_synchrony_metro was taken from the footpath at v -17.8, 35 m before the box, beside the stair. */
const NE: Flight = { k: -1, v0: 19.4, v1: 23.4, way: [[N0, 0], [at(-14.5), 0], [at(-19.6), 0.4], [at(-21.2), 0.4], [at(-26), 0.81], [at(-38.6), 0.81], [at(-40.6), 1]], roof: 'bent', sheet: DARK, flat: true }
const NW: Flight = { k: 1, v0: 15.9, v1: 21.1, way: [[N0, 0], [at(-14), 0], [at(-19.2), 0.41], [at(-20.8), 0.41], [at(-26), 0.81], [at(-38.6), 0.81], [at(-40.6), 1]], roof: 'bent', sheet: DARK, flat: true, esc: 1.5, escFrom: 1, escTo: 4 }
/** The slope is 2.5 m longer than in the dossier (its foot is mirrored there): 34 degrees would be too steep for an escalator. */
const SW: Flight = { k: 1, v0: 16.2, v1: 20.9, way: [[S0, 0], [at(141.4), 0], [at(134.2), 0.43], [at(132.8), 0.43], [at(125.6), 0.86], [at(108.6), 0.86], [at(106.8), 1]], roof: 'bent', sheet: DARK, flat: true, esc: 1.5, escFrom: 1, escTo: 4 }
const ARMS = [NE, NW, SW]
const OFF = { ...LOOK.wall, col: 0xd9d4c9 }, TOWERS: Tower[] = [{ k: -1, s0: N1, s1: N1 + 3.2, v0: 16.6, v1: 20.1, top: 0, door: 'z', grey: F - 1.6, look: OFF, cap: 1.3 }, { k: 1, s0: S1, s1: S1 + 3.3, v0: 17.3, v1: 20.7, top: -1.6, door: 'z', grey: F - 1.6, look: OFF, cap: 1.2 }]
/** Lobby before the E lift of the N bridge: closed down to door height, open below, under a slab that juts out over the bridge. Solved from photo raidurg_synchrony_metro. */
const lobby = (S: Spec) => (m: Mesher) => { void S; m.look(OFF); bx(m, -1, N0 + 0.3, N1, 16.4, 20.1, -5.1, -1.3, 'zt'); bx(m, -1, N0 - 0.6, N1 + 0.4, 15.3, 20.9, -1.3, 0); m.look({ col: 0xfff3dc, glow: 0.95, age: 0 }); m.quad(p3(N0 + 1.4, -18.6, -5.12), p3(N0 + 2.6, -18.6, -5.12), p3(N0 + 2.6, -18.3, -5.12), p3(N0 + 1.4, -18.3, -5.12)) }
/** Columns of the bridges: [side, s, v]. Outer ones about as in the dossier, twin columns in the median from the photos. */
const COLS: readonly (readonly [number, number, number])[] = [[1, N0 + 0.8, 17.6], [1, N1 - 0.8, 17.6], [1, at(-13), 18.5], [1, S0 + 0.8, 16.6], [1, S1 - 0.8, 16.6], [-1, S0 + 0.8, 16.8], [-1, S1 - 0.8, 16.8], [1, S0 + 0.85, 0], [1, S1 - 0.85, 0], [-1, N0 + 0.8, 16.8], [-1, N1 - 0.8, 16.8], [-1, N0 + 0.9, 22.6], [1, N0 + 0.85, 0], [1, N1 - 0.85, 0]]
const columns = (S: Spec) => (m: Mesher) => { for (const [k, s, v] of COLS) { column(S, k, s, v, v ? 1.0 : 1.35, v ? 0.9 : 1.2, F - 1.6)(m) } m.look(LOOK.grey); for (const [a, b, l] of [[S0 + 0.1, S1 - 0.1, 1.7], [N0 + 0.1, N1 - 0.1, 1.7]] as const) bx(m, 1, a, b, -l / 2, l / 2, F - 2.4, F - 1.55, '')
  for (const [k, s0, s1, v] of [[1, N0 + 0.1, N1 - 0.1, 17.6], [1, S0 + 0.1, S1 - 0.1, 16.6], [-1, S0 + 0.1, S1 - 0.1, 16.8], [-1, N0 + 0.1, N1 - 0.1, 16.8]] as const) bx(m, k, s0, s1, v - 0.6, v + 0.6, F - 2.2, F - 1.55, '') }
const LINK_N = [[-H, -4.6, F], [-H - 2.2, -4.6, F], [N1 + 0.2, -4.6, F]] as const, LINK_S = [[H, -4.6, F], [H + 2, -4.6, F], [S0 + 0.2, -4.6, F]] as const, BLUE = { col: 0x5fa3c4, rough: 0.5, age: 0.45 }
const links = (S: Spec) => (m: Mesher) => { const L = S.wall ?? LOOK.wall; gang(LINK_N, 1.35, L, 0.85)(m); gang(LINK_S, 1.3, BLUE, 0.7)(m); m.look(LOOK.under); bx(m, -1, -H - 2.7, -H - 2.2, 0, 6.0, F - 1.45, F - 0.85, '')
  // braces of the blue link
  m.look(BLUE); for (const v of [-5.7, -3.5]) m.bar(p3(H + 0.3, v, F - 2.2), p3(S0 - 0.1, v, F - 0.75), 0.09, 0.09, 6) }
const BOARD: Lines = { left: [['raidurg_te', 0.5, -0.92], ['raidurg_hi', 0.4, -1.42]], right: [['raidurg_en', 0.54, -0.92], ['raidurg_ur', 0.33, -1.42]], bar: [-1.5, -0.42], badge: 0.55 }
const nameAt = (part: 'front' | 'sides') => (S: Spec) => (m: Mesher) => { for (const [s, d] of [[N0 - 0.02, -1], [S1 + 0.02, 1]] as const) across(m, s, d, d * 9.5, F, () => { names(m, BOARD, part); if (part === 'front') { spots(m, -2.6, 2.6, 0.98, 4); wash(m, S.wall ?? LOOK.wall, -3.6, 3.6, -1.52, 0.95, 1, 1.6) } }) }
/** Sponsor in plain letters beside the door, its blue board over the door. Widths and places measured in photo 72999 against the wall, which is 4.0 m from corner to door. */
const sponsor = (part: 'big' | 'small') => (S: Spec) => (m: Mesher) => { void S; const say = (v: number, h: number, t: string, wide: number, d: number, col: number) => across(m, -H, -1, v, 0, () => { m.look({ col, rough: 0.45, age: 0.15 }); words(m, t, 0, h, 0, wide / wordsWidth(t, 1, 0.14), { w: 0.14, d, mid: true }) })
  if (part === 'big') { say(-7.74, -5.65, 'synchrony', 2.62, 0.05, 0x2d3350); return } say(-8.05, -6.25, "CHANGING WHAT'S POSSIBLE", 3.07, 0.025, 0x3a3d45); across(m, -H, -1, -4.7, 0, () => sign(m, 0, -4.95, 0.06, 2.4, 0.42, [['PLATFORM   TICKETS', 0.15]])) }
/** The police's lamp board on the N bridge. */
const led = (S: Spec) => (m: Mesher) => { void S; across(m, N0, -1, -0.5, 0, () => { m.look(LOOK.dark); m.box(0, F - 2.5, 0.2, 3.9, 2.35, 0.36, ''); m.look({ col: 0xff4a36, glow: 1, rough: 0.6, age: 0 }); ['PLEASE', 'FOLLOW', 'TRAFFIC', 'RULES'].forEach((t, i) => words(m, t, 0, F - 0.65 - i * 0.5, 0.385, 0.33, { w: 0.13, mid: true })) }) }
/** End of the viaduct. The ground ends it 32 m behind the box, where the map does; an aerial picture of 2026 has it at 40 to 41 m, on piers 19.5 and 40 m behind the box (+-1.5). Frame, end wall and buffer stops go along with the ground. */
const tail = (S: Spec) => S.f.tail || H + 40.9
/** Where the line stops: steel frame on the last pier with a hoarding that looks S, lamps on long arms. */
const stop = (S: Spec) => (m: Mesher) => { const s = tail(S) + 0.35, h0 = -4.6, h1 = 0.4, W = 4.6, D = 1.5; m.look(LOOK.steelDark); for (const a of [s, s + D]) for (let i = 0; i <= 4; i++) { const v = -W + 2 * W * i / 4; bx(m, 1, a - 0.06, a + 0.06, v - 0.06, v + 0.06, h0 + (a > s ? 0 : 0.6), h1, 'tb') }
  for (const h of [h0 + 0.7, (h0 + h1) / 2, h1 - 0.05]) { for (const a of [s, s + D]) bx(m, 1, a - 0.05, a + 0.05, -W, W, h - 0.05, h + 0.05, ''); for (let i = 0; i <= 4; i++) { const v = -W + 2 * W * i / 4; m.bar(p3(s, v, h), p3(s + D, v, h), 0.045, 0.045, 4) } } for (const k of [1, -1]) for (let j = 0; j < 4; j++) { const y = h0 + 0.7 + (h1 - h0 - 0.8) * j / 4, z = y + (h1 - h0 - 0.8) / 4; m.bar(p3(s, k * W, j % 2 ? y : z), p3(s + D, k * W, j % 2 ? z : y), 0.04, 0.04, 4) }
  for (let i = 0; i < 4; i++) { const v = -W + 2 * W * i / 4; m.bar(p3(s, v, i % 2 ? h0 + 0.7 : h1), p3(s, v + W / 2, i % 2 ? h1 : h0 + 0.7), 0.04, 0.04, 4) } m.look(LOOK.steelDark); wa(m, 1, s + D + 0.05, -1, -W, W, h0, h1); across(m, s + D + 0.05, 1, 0, 0, () => { panel(m, 0, h0, 0.02, 9.2, h1 - h0, 0, 0.6); spots(m, -4.2, 4.2, h1 + 0.02, 6) }) }
/** The open end of the viaduct behind that frame: end face of the girder, a wall across the trough, a buffer stop on each track. The deck itself comes from src/ground/deck.ts and stops at x -616.05, z -365.05.
 *  guess: wall and buffer stops; from the road the photo shows the girder's end and the frame only. */
const lineEnd = (S: Spec) => (m: Mesher) => { const e = tail(S), t = -1.32, G: P2[] = [[-4.5, t - 0.5], [-2.34, t - 0.78], [-1.62, t - 2.12], [1.62, t - 2.12], [2.34, t - 0.78], [4.5, t - 0.5], [4.5, t + 1.05], [-4.5, t + 1.05]]
  m.look(LOOK.concrete); face(m, 1, [G[1], G[2], G[3], G[4]], e + 0.3, 1); bx(m, 1, e, e + 0.3, -4.5, 4.5, t - 0.52, t + 1.08, 'b'); m.look(LOOK.under); m.quad(p3(e, -4.5, t - 0.52), p3(e, 4.5, t - 0.52), p3(e + 0.3, 4.5, t - 0.52), p3(e + 0.3, -4.5, t - 0.52))
  for (const c of [-1.9, 1.9]) { const s = e - 4.35, r = t + 0.34; m.look({ col: 0x8c2f26, rough: 0.6, age: 0.5 }); for (const x of [-0.75, 0.75]) { bx(m, 1, s - 0.08, s + 0.08, c + x - 0.06, c + x + 0.06, r - 0.02, r + 1.0, 'b'); m.bar(p3(s, c + x, r + 0.9), p3(s + 1.9, c + x, r + 0.02), 0.06, 0.06, 4); bx(m, 1, s - 0.5, s + 2.0, c + x - 0.06, c + x + 0.06, r, r + 0.08, 'b') }
    bx(m, 1, s - 0.16, s - 0.04, c - 1.05, c + 1.05, r + 0.62, r + 0.98, ''); for (let i = 0; i < 6; i++) { m.look({ col: i % 2 ? 0xe9e7e0 : 0xc0322a, rough: 0.5, age: 0.2 }); wa(m, 1, s - 0.165, -1, c - 1.05 + i * 0.35, c - 0.7 + i * 0.35, r + 0.62, r + 0.98) } m.look({ col: 0xff3a2c, glow: 1, rough: 0.4, age: 0 }); wa(m, 1, s - 0.17, -1, c - 0.09, c + 0.09, r + 0.74, r + 0.9) }
  // iron ladder from the track to the lamps, at the E side of the frame
  m.look(LOOK.steelDark); for (const v of [-4.9, -5.3]) m.bar(p3(e + 0.65, v, -4.4), p3(e + 0.65, v, 1.1), 0.025, 0.025, 4); for (let h = -4.2; h < 1; h += 0.32) m.bar(p3(e + 0.65, -4.9, h), p3(e + 0.65, -5.3, h), 0.012, 0.012, 3); for (const h of [-3.9, 0.2]) m.bar(p3(e + 0.35, -4.6, h), p3(e + 0.65, -4.9, h), 0.025, 0.025, 4) }
const tall = (S: Spec) => (m: Mesher) => { const [, T] = TOWERS, g = S.f.low(T.s1, 19); across(m, T.s1 + 0.05, 1, 19, 0, () => panel(m, 0, g + 2.6, 0.1, 2.2, 8.6, 2, 0.5)) }
/** Steel arms that carry the big drain pipe under the N end wall, and the thinner pipe on hangers below it (photo 72999). */
const hung = (S: Spec) => (m: Mesher) => { void S; const z = -H - 0.24, h = -8.32; m.look(LOOK.steelDark); for (const v of [9.3, 8.2, 7.1, 6.4]) { m.bar(p3(-H + 0.05, -v, -7.62), p3(-H - 0.42, -v, -8.02), 0.028, 0.028, 4); m.bar(p3(z, -v, -7.98), p3(z, -v, h + 0.05), 0.016, 0.016, 4) }
  m.look(LOOK.pvc); const P = [[-H + 0.5, 10.1, -8.2], [z, 10.05, -8.26], [z, 9.75, h], [z, 5.9, h - 0.05], [-H + 0.7, 5.6, h - 0.05]] as const; for (let i = 0; i + 1 < P.length; i++) m.bar(p3(P[i][0], -P[i][1], P[i][2]), p3(P[i + 1][0], -P[i + 1][1], P[i + 1][2]), 0.075, 0.075, 6)
  for (const v of [9.1, 7.9, 6.7]) m.bar(p3(-H - 0.2, -v - 0.05, -7.75 - (9.65 - v) * 0.04), p3(-H - 0.2, -v + 0.05, -7.75 - (9.65 - v) * 0.04), 0.155, 0.155, 8, true) }
/** Solar modules on the roof, [from, to, row]; row 1 lies further out. Aerial picture of 2026; between 47 and 82 a label of the map hides the W half and between 46 and 68 the E half: guess, carried on in the same rhythm. */
const SUN_W = [[7.2, 21.2, 1], [26.1, 42.5, 1], [42.9, 66.6, 1], [67, 90.7, 1], [91.3, 108.1, 1], [109.2, 113.6, 1], [116.4, 124.5, 1], [124.8, 132.8, 1], [7.8, 21.2, 0], [26.4, 42.5, 0], [42.9, 66.6, 0], [67, 90.7, 0], [91.2, 107.3, 0], [107.8, 113.7, 0], [116.4, 127.9, 0], [130.3, 132.6, 0]] as const
const SUN_E = [[7.9, 23.1, 1], [27.2, 45, 1], [45.4, 67.6, 1], [68, 89.8, 1], [90.1, 112.3, 1], [115.7, 132, 1], [7.5, 21.7, 0], [29.4, 45, 0], [45.4, 67.6, 0], [68, 89.8, 0], [90.1, 112.4, 0], [117.5, 132.3, 0]] as const
export const raidurg: Station = {
  site: SITES.raidurg, ways: ARMS, drains: [[-H + 16, H - 34], [-H + 16, H - 37]],
  spec: f => ({ f, sheet: { tex: LOOK.sheet.tex, col: 0xc6c9c8, rough: 0.55, metal: 0.15, age: 0.5 }, bays: 24, piers: 11, pierIn: 1.5, hall: HALL, sides: [typical(f.L / 2, HALL, [], [[-6, 0]]), typical(f.L / 2, HALL, [], [[6, 12]])] }),
  near: [
    S => end(S, { dir: -1, left: [[3.45, 6.0, -7.28, -5.15, 'door']], right: [[2.42, 2.98, -5.3, -4.7, 'louvre'], [3.72, 4.28, -5.3, -4.7, 'louvre'], [6.92, 7.48, -5.3, -4.7, 'louvre'], [8.9, 9.5, -3.4, -3.0, 'louvre']] }),
    S => end(S, { dir: 1, left: [[2.2, 5.45, -5.55, -3.85, 'open'], [5.7, 9.65, -5.55, -3.85, 'open']], right: [[3.3, 5.8, -7.28, -5.0, 'door'], [6.15, 6.6, -6.1, -5.65, 'louvre'], [7.1, 7.55, -6.1, -5.65, 'louvre'], [8.05, 8.5, -6.1, -5.65, 'louvre'], [9.0, 9.45, -6.1, -5.65, 'louvre'], [7.0, 7.45, -1.25, -0.8, 'louvre'], [8.5, 8.95, -1.25, -0.8, 'louvre'], [8.75, 9.2, -4.1, -3.65, 'louvre']] }),
    sponsor('big'), ...east, S => solar(S, SUN_W, 1), S => solar(S, SUN_E, -1), S => bridge(S, NB), S => bridge(S, SB), columns, links, lobby, nameAt('front'), led, stop, lineEnd, tall, S => pierBoards(S, pierAt(S), 0, 1, 'field'),
    S => stair(S, NE), S => cover(S, NE), S => stair(S, NW), S => cover(S, NW), S => stair(S, SW), S => cover(S, SW), S => m => { for (const T of TOWERS) tower(S, T)(m); drum(S, -1, N1 + 1.6, 18.5, 0.0)(m) }, S => m => { generator(S, -H + 4.9, -H + 13.2)(m); generator(S, -H + 18.3, -H + 24.5)(m) }, 
  ],
  close: [nameAt('sides'), hung, S => pierBoards(S, pierAt(S), 0, 1, 'words'), sponsor('small'), ...eastClose, hungName(['raidurg_te', 'raidurg_hi', 'raidurg_en', 'raidurg_ur']), feeder(at(146))],
  far: [S => m => { for (const A of ARMS) farArm(S, A)(m); m.look(S.wall ?? LOOK.wall); for (const B of [NB, SB]) { bx(m, 1, B.s0, B.s1, B.v0, B.v1, F - 1.6, F + 0.6, ''); m.look({ ...LOOK.sheet, col: 0xb5b4ae }); bx(m, 1, B.s0 - 0.6, B.s1 + 0.6, B.v0, B.v1, F + 3.5, F + 3.8, ''); m.look(S.wall ?? LOOK.wall) } for (const T of TOWERS) bx(m, T.k, T.s0, T.s1, T.v0, T.v1, S.f.low(T.s0, T.k * T.v0) - 0.5, T.top ?? 0, 'b'); m.look(LOOK.grey); for (const [k, s, v] of COLS) bx(m, k, s - 0.5, s + 0.5, v - 0.45, v + 0.45, S.f.low(s, k * v) - 0.5, F - 1.5, 'tb'); m.look(LOOK.steelDark); bx(m, 1, tail(S) + 0.35, tail(S) + 1.85, -4.6, 4.6, -4.6, 0.4, '') }, eastFar],
  solids(S, s) { for (const A of ARMS) stairSolid(S, s, A); for (const T of TOWERS) boxSolid(S, s, T.k, T.s0, T.s1, T.v0, T.v1, S.f.y(T.s0, T.top ?? 0)); for (const [k, q, v] of COLS) boxSolid(S, s, k, q - (v ? 0.5 : 0.68), q + (v ? 0.5 : 0.68), v - (v ? 0.45 : 0.6), v + (v ? 0.45 : 0.6), S.f.y(q, F - 1.6)); eastSolid(S, s)
    for (const [a, b] of [[4.9, 13.2], [18.3, 24.5]] as const) boxSolid(S, s, 1, a - H, b - H, -1.2, 1.2, S.f.ground0(a - H, 0) + 3) },
}
