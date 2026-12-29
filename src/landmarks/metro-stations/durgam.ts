import type { Mesher } from '../../core/mesh'
import { apron, boxSolid, even, tower, type Tower } from './access'
import { across, lit, names, pierBoards, sign, type Lines } from './boards'
import { adBoard, end, generator, room, type EndHole } from './ends'
import { farArm } from './far'
import { SITES } from './line'
import { bx, LOOK, wa } from './shape'
import type { Spec } from './spec'
import type { Station } from './station'
import { arm, armSolid, door, entrance, kiosk, type Arm } from './street'
import { hungName, noBills } from './small'
import { pierAt } from './under'
import { typical } from './walls'
/** Durgam Cheruvu: every pier head in another colour, three arms beside the box, none at the NE corner. Levels and places from the dossier (Street View of Nov 2026, looked at only). */
const H = 69.65, at = (along: number) => along - H, HALL: [number, number] = [at(33), at(107)], WORDS = 'DURGAM CHERUVU METRO STATION'
const DARK = { tex: LOOK.sheet.tex, col: 0x4b5053, rough: 0.7, metal: 0.1, age: 0.6 }, SMOOTH = { col: 0xa3a8a9, rough: 0.55, metal: 0.25, age: 0.5 }
// Kerbs of the ground bake: 13.0 to 13.3 m at the N end, 12.5 m at the S end. The arms stand right behind them, as seen.
const NW: Arm = { board: WORDS, F: { k: 1, v0: 13.35, v1: 16.75, way: [[at(23.5), 0], [at(6.5), 0.83], [at(0), 0.83], [at(-2.8), 1]], roof: 'bent', sheet: DARK, flat: true, esc: 1.35, escTo: 1 } }
const SW: Arm = { board: WORDS, F: { k: 1, v0: 13.05, v1: 16.25, way: even(at(112), at(139), 4, 1.7), roof: 'barrel', sheet: SMOOTH } }
const SE: Arm = { board: WORDS, F: { k: -1, v0: 12.95, v1: 15.75, way: [[at(116.5), 0], [at(125.2), 0.46], [at(127.2), 0.46], [at(135.2), 0.91], [at(138.3), 0.91], [at(139.8), 1]], roof: 'bent', sheet: { ...LOOK.sheet, col: 0xb9bcba }, flat: true } }
const ARMS = [NW, SW, SE], T: Tower = { k: 1, s0: at(105.2), s1: at(108.3), v0: 13.15, v1: 16.25, top: -3.0, door: 'a', cap: 0.9 }
/** Colours of the pier heads from the S: light blue, yellow-green and yellow as seen; the fourth is a guess, the row then repeats, which puts yellow-green on C1755 as seen. */
const HEADS = [0x7fc4e8, 0xa8cc2c, 0xe3c21c, 0xe58a2b], head = (i: number) => ({ col: HEADS[(9 - i) % 4], rough: 0.55, age: 0.35 })
const BOARD: Lines = { left: [['sattva_te', 0.32, -0.95], ['durgam_te', 0.42, -1.75], ['durgam_hi', 0.44, -2.55]], right: [['sattva_en', 0.215, -0.95], ['durgam_en', 0.295, -1.7], ['durgam_ur', 0.4, -2.5]], bar: [-2.75, -0.75], badge: 0.3 }
const nameAt = (part: 'front' | 'sides') => (S: Spec) => (m: Mesher) => { for (const d of [-1, 1] as const) { across(m, d * S.f.L / 2, d, d * 7.32, -0.2, () => names(m, BOARD, part)); if (part === 'front') across(m, d * S.f.L / 2, d, d * 7.35, 0, () => lit(m, S)) } }
/** Small dark plate of the sponsor on each pier head. */
const plates = (S: Spec) => (m: Mesher) => { for (const s of pierAt(S)) for (const d of [-1, 1] as const) across(m, s + d * 1.45, d, 0, 0, () => sign(m, 0, -11.05, 0, 1.35, 0.48, [['SATTVA', 0.2]], 0x2a2d33, 0xe8e4da, 0.15)) }
const small = (S: Spec) => (m: Mesher) => across(m, -S.f.L / 2, -1, 7.3, 0, () => sign(m, 0, -1.6, 0.05, 3.4, 0.55, [['KNOWLEDGE CITY', 0.26]], 0x2a2d33, 0xe8e4da, 0.3))
export const RIGHT5: EndHole[] = [[2.42, 2.98, -5.3, -4.7, 'louvre'], [3.72, 4.28, -5.3, -4.7, 'louvre'], [4.92, 5.48, -5.3, -4.7, 'louvre'], [6.92, 7.48, -5.3, -4.7, 'louvre'], [8.22, 8.78, -5.3, -4.7, 'louvre'], [8.9, 9.5, -3.4, -3.0, 'louvre']]
const ENC = [at(-17), at(-0.4)] as const, GEN = [at(112.6), at(119.8)] as const, GREY = { tex: LOOK.concrete.tex, col: 0x5a5b5c, rough: 0.95, age: 0.6 }, CAFE = at(121.5)
export const durgam: Station = {
  site: SITES.durgam, ways: ARMS.map(a => a.F), drains: [[at(16), at(52)], [at(16), at(88)]],
  spec: f => ({ f, bays: 24, hall: HALL, head, sides: [typical(f.L / 2, HALL, [door(SE)], [[at(58), at(64)]]), typical(f.L / 2, HALL, [door(NW), door(SW)], [[at(70), at(77)]])] }),
  near: [
    S => end(S, { dir: -1, left: [[2.2, 5.45, -5.55, -3.85, 'open'], [5.7, 9.65, -5.55, -3.85, 'open']], right: RIGHT5, middle: [['SATTVA', 0.8], ['KNOWLEDGE CITY', 0.42]], middleCol: 0x2a2d33 }),
    S => end(S, { dir: 1, left: [[2.2, 5.45, -5.55, -3.85, 'open'], [5.7, 9.65, -5.55, -3.85, 'open']], right: [[2.7, 6.05, -6.45, -3.66, 'open'], [6.25, 9.75, -6.45, -3.66, 'open']], middle: [['SATTVA', 0.8], ['KNOWLEDGE CITY', 0.42]], middleCol: 0x2a2d33 }),
    S => adBoard(S, -1, -7.35, 5.0, -7.45, -5.75, 2), S => adBoard(S, 1, 7.35, 5.0, -7.45, -5.75, 4), nameAt('front'), S => pierBoards(S, pierAt(S), 1755, -1, 'field'),
    ...ARMS.flatMap(arm), S => tower(S, T), S => apron(S, NW.F, at(22.8), at(0.4)), S => room(S, ENC[0], ENC[1], 1.35, 5.4, GREY, 3), S => generator(S, GEN[0], GEN[1]),
  ],
  close: [nameAt('sides'), hungName(['durgam_te', 'durgam_hi', 'durgam_en', 'durgam_ur']), S => pierBoards(S, pierAt(S), 1755, -1, 'words'), plates, small, S => noBills(S, (ENC[0] + ENC[1]) / 2, 1.355), ...ARMS.map(entrance), S => kiosk(S, 1, CAFE, 19.2, 'CAFE', 1)],
  far: [S => m => { for (const A of ARMS) farArm(S, A.F)(m); m.look(S.wall ?? LOOK.wall); bx(m, T.k, T.s0, T.s1, T.v0, T.v1, S.f.low(T.s0, T.v0) - 0.5, T.top ?? 0, 'b'); for (const A of ARMS) { const [a, b] = door(A); bx(m, A.F.k, a, b, 9.9, A.F.v1, -8.2, -6.35, 'i') } m.look({ col: 0x2a2d33, rough: 0.5 }); for (const d of [-1, 1] as const) wa(m, 1, d * (H + 0.05), d, d * 1.05 - 3.15, d * 1.05 + 3.15, -7.3, -4.1) }],
  solids(S, s) { for (const A of ARMS) armSolid(S, s, A); boxSolid(S, s, T.k, T.s0, T.s1, T.v0, T.v1, S.f.y(T.s0, T.top ?? 0)); boxSolid(S, s, 1, ENC[0], ENC[1], -1.35, 1.35, S.f.ground0(ENC[1], 0) + 5.4); boxSolid(S, s, 1, GEN[0], GEN[1], -1.2, 1.2, S.f.ground0(GEN[0], 0) + 3); boxSolid(S, s, 1, CAFE - 1.2, CAFE + 1.2, 18.3, 20.3, S.f.ground0(CAFE, 19) + 2.5) },
}
