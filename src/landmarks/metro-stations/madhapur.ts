import type { Mesher } from '../../core/mesh'
import { apron, boxSolid, even } from './access'
import { across, lit, names, pierBoards, sign, type Lines } from './boards'
import { adBoard, end, generator, room } from './ends'
import { farArm } from './far'
import { SITES } from './line'
import { bx, LOOK, wa } from './shape'
import type { Spec } from './spec'
import type { Station } from './station'
import { arm, armSolid, door, entrance, planter, type Arm } from './street'
import { hungName } from './small'
import { pierAt } from './under'
import { typical } from './walls'
/** Madhapur: bright blue frame round the end walls, bright blue pier heads with white plates, four arms beside the box. Levels and places from the dossier (Street View of Oct 2026, looked at only). */
const H = 68.96, at = (along: number) => along - H, HALL: [number, number] = [at(33), at(106)], WORDS = 'MADHAPUR METRO STATION', BRIGHT = { col: 0x1f7fe0, rough: 0.45, age: 0.2 }
const LIGHT = { tex: LOOK.sheet.tex, col: 0xc9cdcb, rough: 0.6, metal: 0.2, age: 0.45 }, WHITE = { tex: LOOK.sheet.tex, col: 0xe2e4e2, rough: 0.65, metal: 0.05, age: 0.4 }
const NE: Arm = { board: WORDS, F: { k: -1, v0: 13.8, v1: 17.9, way: [[at(20.5), 0], [at(6.5), 0.84], [at(-3.5), 0.84], [at(-5.6), 1]], roof: 'bent', sheet: LIGHT, flat: true, esc: 1.45, escTo: 1 } }
const NW: Arm = { board: WORDS, F: { k: 1, v0: 13.05, v1: 16.65, way: even(at(20.5), at(-9.5), 3, 2), roof: 'barrel', sheet: WHITE } }
const SW: Arm = { board: WORDS, F: { k: 1, v0: 13.3, v1: 17.1, way: [[at(110.5), 0], [at(126.5), 0.87], [at(134.5), 0.87], [at(136.1), 1]], roof: 'bent', sheet: LIGHT, flat: true } }
/** guess: mirrored from SW and 3.4 m further S, because a mapped house (v3fa58b9a9a) ends at 113.9; seen was only its railing. */
const SE: Arm = { board: WORDS, post: 14.5, F: { k: -1, v0: 13.05, v1: 16.85, way: [[at(113.9), 0], [at(129.9), 0.87], [at(137.9), 0.87], [at(139.5), 1]], roof: 'bent', sheet: LIGHT, flat: true } }
const ARMS = [NE, NW, SW, SE]
const BOARD: Lines = { left: [['madhapur_te', 0.4, -1.23], ['madhapur_hi', 0.42, -2.1]], right: [['indian_en', 0.13, -0.95], ['madhapur_en', 0.39, -1.58], ['madhapur_ur', 0.46, -2.35]], bar: [-2.6, -0.75], badge: 0.3 }
const nameAt = (part: 'front' | 'sides') => (S: Spec) => (m: Mesher) => { for (const d of [-1, 1] as const) { across(m, d * S.f.L / 2, d, d * 7.32, -0.35, () => names(m, BOARD, part)); if (part === 'front') across(m, d * S.f.L / 2, d, d * 7.35, 0, () => lit(m, S, 0.4)) } }
const plates = (S: Spec) => (m: Mesher) => { for (const s of pierAt(S)) for (const d of [-1, 1] as const) across(m, s + d * 1.45, d, 0, 0, () => sign(m, 0, -11.09, 0, 1.7, 0.54, [['INDIAN', 0.15], ['IMMUNOLOGICALS', 0.13]], 0xf2f4f5, 0x1f5fae, 0.2, false)) }
const GEN = [[at(113.4), at(118.7)], [at(122.6), at(130.2)]] as const, ENC = [at(143), at(154)] as const, GREY = { tex: LOOK.concrete.tex, col: 0x5a5b5c, rough: 0.95, age: 0.6 }
export const madhapur: Station = {
  site: SITES.madhapur, ways: ARMS.map(a => a.F), drains: [[at(16), at(52)], [at(16), at(88)]],
  spec: f => ({ f, bays: 24, hall: HALL, head: () => BRIGHT, sides: [typical(f.L / 2, HALL, [door(NE), door(SE)], [[at(46), at(52)]]), typical(f.L / 2, HALL, [door(NW), door(SW)], [[at(80), at(86)]])] }),
  near: [
    S => end(S, { dir: -1, left: [[2.2, 5.45, -5.55, -3.85, 'open'], [5.7, 9.6, -5.55, -3.85, 'open']], right: [[3.72, 4.28, -5.3, -4.7, 'louvre'], [6.92, 7.48, -5.3, -4.7, 'louvre'], [8.9, 9.5, -3.4, -3.0, 'louvre']], trim: BRIGHT, stripe: 0.4, middle: [['INDIAN IMMUNOLOGICALS LIMITED', 0.5]], middleCol: 0x1f7fe0 }),
    S => end(S, { dir: 1, left: [[2.2, 5.45, -5.55, -3.85, 'open'], [5.7, 9.6, -5.55, -3.85, 'open']], right: [[2.7, 6.05, -6.45, -3.66, 'open'], [6.25, 9.55, -6.45, -3.66, 'shutter']], trim: BRIGHT, stripe: 0.4, middle: [['INDIAN IMMUNOLOGICALS LIMITED', 0.5]], middleCol: 0x1f7fe0 }),
    S => adBoard(S, -1, -7.2, 4.6, -7.45, -5.75, 3), S => adBoard(S, 1, 7.2, 4.6, -7.45, -5.75, 7), nameAt('front'), S => pierBoards(S, pierAt(S), 1695, -1, 'field'),
    ...ARMS.flatMap(arm), S => apron(S, NE.F, at(19.8), at(-3.2)), S => m => { for (const g of GEN) generator(S, g[0], g[1])(m) }, S => room(S, ENC[0], ENC[1], 1.35, 5.4, GREY, 3),
  ],
  close: [nameAt('sides'), hungName(['madhapur_te', 'madhapur_hi', 'madhapur_en', 'madhapur_ur']), S => pierBoards(S, pierAt(S), 1695, -1, 'words'), plates, ...ARMS.map(entrance), S => m => { const P = pierAt(S); for (const i of [0, 1]) planter(S, P[i] + 1.9, P[i + 1] - 1.9, i)(m) }],
  far: [S => m => { for (const A of ARMS) { farArm(S, A.F)(m); const [a, b] = door(A); m.look(S.wall ?? LOOK.wall); bx(m, A.F.k, a, b, 9.9, A.F.v1, -8.2, -6.35, 'i') } m.look(BRIGHT); for (const d of [-1, 1] as const) { const s = d * (H + 0.04); for (const k of [1, -1]) { wa(m, k, s, d, 9.6, 10.03, -7.5, 0.03); wa(m, k, s, d, 4.62, 9.6, -0.4, 0.03) } wa(m, 1, s, d, d * 1.05 - 3.15, d * 1.05 + 3.15, -7.3, -4.1) } }],
  solids(S, s) { for (const A of ARMS) armSolid(S, s, A); for (const [a, b] of GEN) boxSolid(S, s, 1, a, b, -1.2, 1.2, S.f.ground0(a, 0) + 3); boxSolid(S, s, 1, ENC[0], ENC[1], -1.35, 1.35, S.f.ground0(ENC[0], 0) + 5.4); const P = pierAt(S); for (const i of [0, 1]) boxSolid(S, s, 1, P[i] + 1.9, P[i + 1] - 1.9, -0.8, 0.8, S.f.ground0(P[i], 0) + 0.72) },
}
