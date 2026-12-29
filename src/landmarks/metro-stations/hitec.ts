import type { Mesher } from '../../core/mesh'
import { boxSolid, column, cover, stair, stairSolid, tower, type Flight, type Tower, wallTo } from './access'
import { across, lit, names, onSide, panel, pierBoards, sign, spots, type Lines } from './boards'
import { adBoard, drum, end, endWall, neck, room, type EndHole } from './ends'
import { farArm } from './far'
import { SITES } from './line'
import { bx, ex, LOOK, p3, q4, railing, wa, wq } from './shape'
import type { Spec } from './spec'
import type { Station } from './station'
import { kiosk, planter } from './street'
import { hungName } from './small'
import { climb, farLegs, farSkywalk, legs, PLANT, platform, skySolids, tower77, truss } from './skywalk'
import { pierAt } from './under'
import { holed, typical } from './walls'
/** HITEC City: SBI name boards, dark blue pier heads, a lower floor under the last third, open stairs under stepped arched sheets at the NW end, the steel skywalk to the mall at the SE end. */
const H = 69.09, BLUE = { col: 0x1f3f94, rough: 0.5, age: 0.25 }, at = (along: number) => along - H
const HALL: [number, number] = [at(33), at(108)], LOW = { s0: at(82), s1: H, v: 13.4, soffit: -12.0, floor: -11.0, roof: -5.6 }
// NW arms: three flights, two landings (floors at y 27.2 and 25), feet 19 and 17 m beyond the end
const NE: Flight = { k: -1, v0: 13.0, v1: 16.0, way: [[at(3), 0], [at(-2.6), 0.37], [at(-5.2), 0.37], [at(-9.8), 0.65], [at(-12.4), 0.65], [at(-19), 1]], roof: 'steps' }, SW: Flight = { k: 1, v0: 13.0, v1: 16.0, way: [[at(5), 0], [at(-0.6), 0.37], [at(-3.2), 0.37], [at(-7.8), 0.65], [at(-10.4), 0.65], [at(-17), 1]], roof: 'steps' }
// Arms of the lower floor. The E one stands 4 m further back and the S one 11 m further in than measured (+-2 m), because side roads of the map run there.
const E: Flight = { k: -1, v0: 13.9, v1: 16.9, top: LOW.floor, way: [[at(101), 0], [at(92), 0.5], [at(90), 0.5], [at(80), 1]], roof: 'barrel' }, SO: Flight = { k: 1, v0: 13.6, v1: 17.0, top: LOW.floor, way: [[at(130), 0], [at(122.5), 0.42], [at(120), 0.42], [at(111), 1]], roof: 'bent' }
const ARMS = [NE, SW, E, SO], T: Tower = { k: -1, s0: at(5.4), s1: at(8.6), v0: 11.6, v1: 14.8, top: 0.5, door: 'z' }
const BOARD: Lines = { left: [['sbi_te', 0.42, -1.05], ['hitec_te', 0.445, -1.83], ['hitec_hi', 0.385, -2.58]], right: [['sbi_en', 0.55, -1.05], ['hitec_en', 0.44, -1.8], ['hitec_ur', 0.35, -2.58]], bar: [-2.75, -0.95], badge: 0.34 }
/** Outer columns of the lower floor: [side, s, v]; the one measured at 93 stands at 89, off the side road. */
const OUTER: readonly (readonly [number, number, number])[] = [[1, at(89), 13.6], [1, at(109.5), 12.9], [1, at(117), 12.6], [1, at(124), 12.6], [1, at(134), 12.9], [-1, at(84), 12.9], [-1, at(94), 12.9], [-1, at(107), 12.9], [-1, at(119), 12.9], [-1, at(132), 12.9]]
const lower = (S: Spec) => (m: Mesher) => {
  const { s0, s1, v, soffit: so, floor: f, roof: r } = LOW, L = S.wall ?? LOOK.wall; m.look(LOOK.under); ex(m, 1, [[-v, so + 0.65], [v, so + 0.65]], s0, s1); const n = Math.round((s1 - s0) / 2.5); for (let i = 0; i <= n; i++) { const s = s0 + 0.2 + (s1 - s0 - 0.9) * i / n; bx(m, 1, s - 0.2, s + 0.2, -v + 0.32, v - 0.32, so, so + 0.65, 'to') } for (const x of [-9.2, -4.6, 4.6, 9.2]) bx(m, 1, s0 + 0.05, s1 - 0.32, x - 0.3, x + 0.3, so - 0.1, so + 0.65, 'taz')
  // side walls: closed on the NE, open hall behind a railing on the SW; flat roof beside the box (guess: only seen from the end)
  for (const k of [1, -1]) { m.look(L); const doors = (k > 0 ? [[at(130), at(133.2)]] : [[at(101), at(104.2)]]) as [number, number][]; if (k < 0) holed(m, k, s0, s1, so + 0.7, r + 0.6, v, [...doors.map(d => [d[0], d[1], f, f + 2.7, 'open'] as const), ...[at(87), at(91), at(109), at(113), at(121), at(125)].map(c => [c - 0.5, c + 0.5, f + 1.5, f + 2.3, 'louvre'] as const)], L)
    else { holed(m, k, s0, s1, so + 0.7, f + 0.1, v, [], L); wq(m, k, s0, s1, r - 0.5, r + 0.6, v); ex(m, k, [[v - 0.3, r - 0.5], [v, r - 0.5]], s0, s1); wq(m, -k, s0, s1, r - 0.5, r, -(v - 0.3)); railing(m, [[s0, k * (v - 0.12), f + 0.1], [doors[0][0], k * (v - 0.12), f + 0.1]]); railing(m, [[doors[0][1], k * (v - 0.12), f + 0.1], [s1, k * (v - 0.12), f + 0.1]]); m.look(L); for (let i = 0; i < 6; i++) { const s = s0 + 0.35 + (s1 - s0 - 0.7) * i / 5; bx(m, k, s - 0.35, s + 0.35, v - 0.55, v, f, r - 0.4, 'tb') } }
    m.look({ tex: 20, col: 0x98948c, rough: 0.95, age: 0.8 }); ex(m, k, [[v, r], [9.9, r]], s0, s1); m.look(L); ex(m, k, [[v, r + 0.6], [v - 0.2, r + 0.6], [v - 0.2, r]], s0, s1); m.look(L); wq(m, k, s0, s1 - 0.5, so - 1, so + 0.7, v - 0.22); wa(m, k, s0, -1, 0, v, so + 0.7, k < 0 ? r + 0.6 : f + 0.1); if (k > 0) { wa(m, k, s0, -1, 0, v, r - 0.5, r + 0.6); m.look(LOOK.inner); wa(m, k, s0 + 0.2, -1, 0, v - 0.5, f, r - 0.4) } }
  m.look({ ...LOOK.floor, col: 0x8b8f8e }); ex(m, 1, [[v - 0.2, f], [-v + 0.2, f]], s0, s1); m.look(LOOK.inner); ex(m, 1, [[-v + 0.2, r - 0.35], [v - 0.2, r - 0.35]], s0, s1); wq(m, 1, s0, s1, f, r - 0.35, 5)
  m.look({ col: 0xfafaf2, glow: 0.95, age: 0 }); for (let i = 0; i < 11; i++) for (const x of [7.4, 11]) { const s = s0 + 3 + i * 5; m.quad(p3(s - 0.6, x - 0.09, r - 0.4), p3(s + 0.6, x - 0.09, r - 0.4), p3(s + 0.6, x + 0.09, r - 0.4), p3(s - 0.6, x + 0.09, r - 0.4)) }
  m.look({ col: 0xfff3dc, glow: 0.95, age: 0 }); for (let i = 0; i < 6; i++) for (const x of [-7, 7]) { const s = s0 + 5 + i * 9.6; m.quad(p3(s - 0.3, x - 0.14, so + 0.62), p3(s + 0.3, x - 0.14, so + 0.62), p3(s + 0.3, x + 0.14, so + 0.62), p3(s - 0.3, x + 0.14, so + 0.62)) }
}
const outer = (S: Spec) => (m: Mesher) => { for (const [k, s, v] of OUTER) { column(S, k, s, v, 1.2, 0.95, LOW.soffit + 0.65)(m); m.look(LOOK.concrete); const g = S.f.low(s, k * v); bx(m, k, s - 0.72, s + 0.72, v - 0.6, v + 0.6, g - 0.3, g + 0.35, 'b') } }
/** SE end below the platform: tiers of advertising and open floors as solved from Street View; the NE half, the levels -11.3 and -13 and the floor at -11 from photo hiteccitymetro.jpg and three photos of 2019 solved together (+-0.3 m). */
const tiers = (S: Spec) => (m: Mesher) => { const L = S.wall ?? LOOK.wall, s = H, v = LOW.v, t = -5.6, open: EndHole = [1.5, v - 0.9, LOW.floor, -8.35, 'open']; endWall(m, s, 1, 0, v, -11.3, t, [open], L); endWall(m, s, 1, -v, 0, -11.3, -6.6, [[-0.5, 0.0, -9.75, -9.25, 'louvre'], [-1.55, -1.05, -8.2, -7.6, 'louvre']], L); endWall(m, s, 1, -v, -10, -6.6, -5.0, [], L)
  // beam under the wall, a hand's breadth further in; ledge that carries the girder, stepped beam end below it
  m.look(L); wa(m, 1, s - 0.22, 1, -v, v, -13.0, -11.3); m.look(LOOK.under); m.quad(p3(s - 0.22, -v, -11.3), p3(s, -v, -11.3), p3(s, v, -11.3), p3(s - 0.22, v, -11.3)); m.look(L); bx(m, 1, s, s + 0.55, -1.6, 2.4, -4.75, -4.35, 'a'); bx(m, 1, s, s + 0.5, -1.5, 1.9, -7.7, -7.05, 'a'); bx(m, 1, s, s + 0.75, -1.9, -0.9, -7.35, -6.9, 'a')
  m.look(L); for (const k of [1, -1]) { wq(m, k, s - 0.5, s - 0.22, -13.0, -11.3, v); wq(m, k, s - 0.3, s, -11.3, -5.0, v) } wa(m, 1, s - 0.5, -1, -v, v, -13.0, -11.3); m.look(LOOK.under); m.quad(p3(s - 0.5, -v, -13.0), p3(s - 0.22, -v, -13.0), p3(s - 0.22, v, -13.0), p3(s - 0.5, v, -13.0)); m.look(BLUE); for (const h of [-5.75, -8.2, LOW.floor - 0.12]) wa(m, 1, s + 0.025, 1, 4.8, v, h - 0.14, h + 0.14); wa(m, 1, s + 0.025, 1, v - 0.3, v, -11.3, -5.6)
  across(m, s, 1, 9.2, 0, () => { panel(m, 0, -12.8, 0.04, 7.6, 2.75, 2, 0.5); sign(m, 0, -8.05, 0.1, 7.6, 2.35, [['SBI', 1.05], ['THE BANKER TO EVERY INDIAN', 0.3]], 0x1f3f94, 0xf4f6f8, 0.45); spots(m, -3.2, 3.2, -5.6, 4) }) }
const nameAt = (part: 'front' | 'sides') => (S: Spec) => (m: Mesher) => { across(m, -S.f.L / 2, -1, -7.35, -0.7, () => names(m, BOARD, part)); across(m, S.f.L / 2, 1, 7.35, -0.7, () => names(m, BOARD, part)); if (part === 'front') { across(m, -S.f.L / 2, -1, -7.35, 0, () => lit(m, S, 0.22)); across(m, S.f.L / 2, 1, 7.35, 0, () => lit(m, S, 0.22)) } }
/** White sponsor name on the blue pier heads. */
const heads = (S: Spec) => (m: Mesher) => { for (const s of pierAt(S)) for (const d of [-1, 1] as const) across(m, s + d * 1.45, d, 0, 0, () => sign(m, 0, -11.07, 0.0, 1.5, 0.5, [['SBI', 0.32]], 0x1f3f94, 0xf4f6f8, 0.25)) }
/** Entrance boards, yellow notices, the sign over the NW feet. */
const signs = (S: Spec) => (m: Mesher) => { for (const F of [NE, SW]) { const s = F.way[5][0] + 0.6, g = S.f.low(s, F.k * 14.5); across(m, s, -1, F.k * 14.5, g, () => { sign(m, 0, 2.75, 0, 3.0, 0.55, [['HITEC CITY METRO STATION', 0.2]]) }); across(m, s + 0.2, -1, F.k * 16.9, g, () => { m.look(LOOK.rail); m.bar([-0.3, 0, 0], [-0.3, 2.1, 0], 0.03, 0.03, 6); m.bar([0.3, 0, 0], [0.3, 2.1, 0], 0.03, 0.03, 6); sign(m, 0, 1.2, 0, 0.8, 0.9, [['METRO', 0.13], ['LIFT', 0.13], ['PARKING', 0.1]], 0xf0c12e, 0x1b1d20, 0.25) }) }
  onSide(m, -1, at(20), 10.02, 0, () => { panel(m, 0, -5.9, 0, 7, 2.6, 4, 0.45); spots(m, -3, 3, -3.2, 3) }) }
/** Food stall under the upper flight at the N corner: a restaurant and an egg stall were seen there. It stands beside the drive that passes under the stair. guess: its size, place and the word on it. */
const STALL = [at(-8), 17.5] as const
const door: [number, number][] = [[at(3), at(6.2)]], doorS: [number, number][] = [[at(5), at(8.2)]]
export const hitec: Station = {
  site: SITES.hitec, ways: ARMS, drains: [[at(16), at(52)], [at(16), at(52)]],
  spec: f => ({ f, bays: 24, hall: HALL, ribTo: at(82), sides: [typical(f.L / 2, HALL, door, [[at(58), at(64)]]), typical(f.L / 2, HALL, doorS, [[at(46), at(53)]])], head: () => BLUE }),
  near: [
    S => end(S, { dir: -1, left: [[4.95, 7.15, -5.6, -4.0, 'open'], [7.6, 9.75, -5.6, -4.0, 'open']], right: [[2.42, 2.98, -5.3, -4.7, 'louvre'], [3.72, 4.28, -5.3, -4.7, 'louvre'], [4.92, 5.48, -5.3, -4.7, 'louvre'], [6.92, 7.48, -5.3, -4.7, 'louvre'], [8.22, 8.78, -5.3, -4.7, 'louvre'], [8.9, 9.5, -3.4, -3.0, 'louvre']], trim: BLUE, stripe: 0.22, middle: [['SBI', 1.1]] }),
    S => end(S, { dir: 1, left: [[2.2, 5.45, -5.55, -3.85, 'open'], [5.7, 9.65, -5.55, -3.85, 'open']], right: [[2.7, 6.05, -6.45, -3.66, 'open'], [6.25, 9.75, -6.45, -3.66, 'open']], foot: [-5.6, -6.6], trim: BLUE, stripe: 0.22 }),
    S => adBoard(S, -1, -7.35, 5.0, -7.45, -5.75, 5), lower, outer, tiers, nameAt('front'), S => pierBoards(S, pierAt(S), 1787, -1, 'field'),
    S => stair(S, NE), S => cover(S, NE), S => stair(S, SW), S => cover(S, SW), S => stair(S, E), S => cover(S, E), S => stair(S, SO), S => cover(S, SO),
    S => m => { neck(S, { k: -1, s0: at(3), s1: at(6.2), v1: 16.0, open: 'a', from: 13.0 })(m); neck(S, { k: 1, s0: at(5), s1: at(8.2), v1: 16.0, open: 'a', from: 13.0 })(m); neck(S, { k: -1, s0: at(101), s1: at(104.2), v1: 16.9, open: 'a', from: 13.9, level: LOW.floor, col: false })(m); neck(S, { k: 1, s0: at(130), s1: at(133.2), v1: 17.0, open: 'a', from: 13.6, level: LOW.floor })(m) },
    S => tower(S, T), S => drum(S, -1, at(7), 13.2, 0.6), climb, legs, platform, tower77, truss, S => room(S, PLANT.s0, PLANT.s1, PLANT.half, PLANT.top - Math.min(S.f.low(PLANT.s0, 0), S.f.low(PLANT.s1, 0)), { tex: LOOK.wallOld.tex, col: 0xc9a79a, rough: 0.95, age: 0.6 }),
  ],
  close: [nameAt('sides'), hungName(['hitec_te', 'hitec_hi', 'hitec_en', 'hitec_ur']), S => pierBoards(S, pierAt(S), 1787, -1, 'words'), signs, heads, S => kiosk(S, -1, STALL[0], STALL[1], 'TIFFINS', 1), S => m => { const P = pierAt(S); for (let i = 0; i + 1 < P.length - 3; i++) planter(S, P[i] + 1.9, P[i + 1] - 1.9, i)(m) }],
  far: [S => m => { for (const F of ARMS) farArm(S, F)(m); const { s0, s1, v, soffit, roof } = LOW; m.look(S.wall ?? LOOK.wall); bx(m, 1, s0, s1, -v, v, soffit, roof + 0.6, 't'); m.look(LOOK.grey); for (const [k, s, x] of OUTER) bx(m, k, s - 0.6, s + 0.6, x - 0.47, x + 0.47, S.f.low(s, k * x) - 0.5, soffit, 'tb'); m.look(BLUE); wa(m, 1, H + 0.05, 1, 5.4, 13, -8.05, -5.7); wa(m, 1, -H - 0.05, -1, -4.2, 2.1, -7.3, -4.1); farSkywalk(m); farLegs(S)(m) }],
  solids(S, s) { for (const F of ARMS) stairSolid(S, s, F); boxSolid(S, s, -1, STALL[0] - 1.2, STALL[0] + 1.2, STALL[1] - 0.9, STALL[1] + 1.1, S.f.ground0(STALL[0], -STALL[1]) + 2.5); for (const [k, q, v] of OUTER) boxSolid(S, s, k, q - 0.72, q + 0.72, v - 0.6, v + 0.6, S.f.y(q, -12)); boxSolid(S, s, T.k, T.s0, T.s1, T.v0, T.v1, S.f.y(T.s0, 0.5)); skySolids(S, s)
    for (const [k, q, v] of [[-1, at(4.6), 15.4], [1, at(6.6), 15.4], [1, at(131.6), 16.4]] as const) boxSolid(S, s, k, q - 0.45, q + 0.45, v - 0.4, v + 0.45, S.f.y(q, -8)); const P = pierAt(S); for (let i = 0; i + 1 < P.length - 3; i++) boxSolid(S, s, 1, P[i] + 1.9, P[i + 1] - 1.9, -0.8, 0.8, S.f.ground0(P[i], 0) + 0.72); void wallTo },
}
