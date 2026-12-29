import { BUCKET, PATTERN, type Look, type Mesher, type V3 } from '../../core/mesh'
import { boxSolid } from './access'
import { bx, LOOK, p3, railing, wa } from './shape'
import type { Spec } from './spec'
import type { Solids } from '../../core/solids'
/**
 * Steel skywalk from the SE end of HITEC City station to the mall, opened in October 2019. Solved from three photos of August and September 2019 at once
 * (hitecmetroskywalk, hitecmetrogalleria, hiteccitymetromedicover; 17 common points, 1.4 pixels left over): stair in the median, eight-cornered platform
 * round pier C1777, level walk under the girder, braced tower, box truss over the NW-bound carriageway to the mapped front of the mall.
 * Errors: heights +-0.4 m, places along the line +-1.8 m. The tower stood 1.3 m off the middle in that solution; it is drawn on the median, where the road leaves room.
 */
const H = 69.09, STEEL: Look = { col: 0x6c7278, rough: 0.55, metal: 0.2, age: 0.4 }, DECK: Look = { ...LOOK.floor, col: 0x85898a }, SLAB: Look = { ...LOOK.concrete, age: 0.4 }, UNDER: Look = { ...LOOK.sheet, col: 0x6d7276 }
/** Middle of pier C1777: 99.9 in the photos, 101.4 where the ground's viaduct has its second pier. */
export const PIER77 = H + 32.3
const C = PIER77, W = 1.1, TW = 119.6, TV = 0.15, TS = 1.25, TT = 0.8, TOP = -6.6, RING = [-11.39, -15.56] as const, ARM = 3.4, CUT = 1.5
/** Floor of the climb: [s, h]. guess: where exactly each small landing lies; the line through them is measured. */
const CLIMB: readonly (readonly [number, number])[] = [[75.6, -11], [80.2, -9.8], [81.2, -9.8], [86, -8.6], [87.6, -8.6], [92.2, -7.2], [95.2, -7.2], [96.2, -6.85], [C - ARM, -6.85]]
/** Frame round the shaft of the pier (2.1 x 2.4 m, src/ground/deck.ts sets it 0.25 m left of the axis): half sizes and middle, room left on both sides. */
const PF = { s: 1.2, w: 1.5, v: -0.15 }
const floorAt = (s: number) => { for (let i = 0; i + 1 < CLIMB.length; i++) { const a = CLIMB[i], b = CLIMB[i + 1]; if (s <= b[0]) return a[1] + (b[1] - a[1]) * Math.max(0, s - a[0]) / (b[0] - a[0]) } return -6.85 }
/** Closed plant room in the median that the first posts stand on; dossier: top at y 23. */
export const PLANT = { s0: 69.9, s1: 93.4, half: 1.35, top: -14.6 }
/** Truss: middle line from the tower to the front of the mall, half width. */
const A0 = [TW + 0.15, -1.05] as const, A1 = [124.4, -30.9] as const, TL = Math.hypot(A1[0] - A0[0], A1[1] - A0[1]), TU = [(A1[0] - A0[0]) / TL, (A1[1] - A0[1]) / TL] as const, TN = [-TU[1], TU[0]] as const, HALF = 1.4, BAYS = 11, LEGT = 26.2
/** Point of the truss: metres along it, across it (+ is the side away from the station), level. */
const tq = (t: number, o: number, h: number): V3 => p3(A0[0] + TU[0] * t + TN[0] * o, A0[1] + TU[1] * t + TN[1] * o, h)
/** Rough course for the far view and for collision. */
export const COURSE: readonly (readonly [number, number, number])[] = [[H, 1.5, -11], [75.6, 0, -11], [92.2, 0, -7.2], [C - ARM, 0, -6.85], [A0[0], 0, TOP], [A1[0], A1[1], TOP]]
const POSTS = [77.4, 83.4, 86.9, 92.4] as const
const post = (m: Mesher, s: number, v: number, h0: number, h1: number, w = 0.1) => bx(m, 1, s - w, s + w, v - w, v + w, h0, h1, 'tb')
const rod = (m: Mesher, a: V3, b: V3, r = 0.06) => m.bar(a, b, r, r, 4)
/** Two crossed rods in the field between two upright lines. */
const cross = (m: Mesher, a: readonly [number, number], b: readonly [number, number], h0: number, h1: number, r = 0.055) => { rod(m, p3(a[0], a[1], h0), p3(b[0], b[1], h1), r); rod(m, p3(a[0], a[1], h1), p3(b[0], b[1], h0), r) }
/** Side channel of the walk between two floor points. */
const channel = (m: Mesher, a: V3, b: V3, deep = 0.34) => { const d = (q: V3, y: number): V3 => [q[0], q[1] + y, q[2]]; m.quad(d(a, -deep), d(b, -deep), d(b, 0.06), d(a, 0.06)); m.quad(d(b, -deep), d(a, -deep), d(a, 0.06), d(b, 0.06)) }

export const climb = (S: Spec) => (m: Mesher) => {
  void S; const l0 = CLIMB[0], F = -11
  // landing in front of the open floor, wide at the wall, narrow at the first step
  m.look(DECK); m.quad(p3(H, 4.2, F), p3(l0[0], W, F), p3(l0[0], -W, F), p3(H, -W, F)); m.look(UNDER); m.quad(p3(H, -W, F - 0.16), p3(l0[0], -W, F - 0.16), p3(l0[0], W, F - 0.16), p3(H, 4.2, F - 0.16)); m.look(STEEL); channel(m, p3(H, 4.2, F), p3(l0[0], W, F)); channel(m, p3(H, -W, F), p3(l0[0], -W, F))
  for (let i = 0; i + 1 < CLIMB.length; i++) { const [s0, h0] = CLIMB[i], [s1, h1] = CLIMB[i + 1], n = Math.round((h1 - h0) / 0.15)
    m.look(DECK); if (n) for (let j = 0; j < n; j++) { const a = s0 + (s1 - s0) * j / n, b = s0 + (s1 - s0) * (j + 1) / n, h = h0 + (h1 - h0) * (j + 1) / n; m.quad(p3(a, W, h), p3(b, W, h), p3(b, -W, h), p3(a, -W, h)); wa(m, 1, a, -1, -W, W, h - (h1 - h0) / n, h) } else m.quad(p3(s0, W, h0), p3(s1, W, h0), p3(s1, -W, h0), p3(s0, -W, h0))
    m.look(UNDER); m.quad(p3(s0, -W, h0 - 0.16), p3(s1, -W, h1 - 0.16), p3(s1, W, h1 - 0.16), p3(s0, W, h0 - 0.16)); m.look(STEEL); for (const k of [1, -1]) channel(m, p3(s0, k * W, h0), p3(s1, k * W, h1)) }
  for (const k of [1, -1]) railing(m, [[H + 0.05, k > 0 ? 4.15 : -W + 0.04, F], ...CLIMB.map(([s, h]) => [s, k * (W - 0.04), h] as const)], 1.1, 2.0)
}
/** Posts of the stair on the plant room, frame round the pier. */
export const legs = (S: Spec) => (m: Mesher) => {
  m.look(STEEL); const V = W - 0.1; POSTS.forEach((s, i) => { const top = floorAt(s) - 0.3, mid = (top + PLANT.top) / 2; for (const k of [1, -1]) post(m, s, k * V, PLANT.top, top); bx(m, 1, s - 0.08, s + 0.08, -V, V, top - 0.02, top + 0.16, 'azt'); if (i) { rod(m, p3(s, -V, mid), p3(s, V, mid)); cross(m, [s, -V], [s, V], mid, top); if (i > 1) cross(m, [s, -V], [s, V], PLANT.top, mid) }
    if (i > 1) { const q = POSTS[i - 1], t0 = floorAt(q) - 0.4; for (const k of [1, -1]) { rod(m, p3(q, k * V, t0), p3(s, k * V, mid - 0.4)); rod(m, p3(q, k * V, PLANT.top + 0.3), p3(s, k * V, mid + 0.6)) } } })
  // four legs at the corners of the pier, tied together, each with two arms out to the edge of the platform
  const g = S.f.low(C, 0) - 0.4, at = [[C - PF.s, PF.v - PF.w], [C + PF.s, PF.v - PF.w], [C + PF.s, PF.v + PF.w], [C - PF.s, PF.v + PF.w]] as const; at.forEach((a, i) => { const b = at[(i + 1) % 4], ks = Math.sign(a[0] - C), kv = Math.sign(a[1]); post(m, a[0], a[1], g, -7.2, 0.11); for (const h of RING) rod(m, p3(a[0], a[1], h), p3(b[0], b[1], h), 0.07); cross(m, a, b, RING[1], RING[0]); rod(m, p3(a[0], a[1], -9.8), p3(a[0], kv * (ARM - 0.25), -7.3), 0.08); rod(m, p3(a[0], a[1], -11.2), p3(C + ks * (ARM - 0.25), a[1], -7.3), 0.08) })
}
/** Platform with eight corners round the pier. */
export const platform = (S: Spec) => (m: Mesher) => {
  void S; const oct = (a: number, c: number) => ([[c, a], [a, c], [a, -c], [c, -a], [-c, -a], [-a, -c], [-a, c], [-c, a]] as const).map(([s, v]) => [v, -(C + s)] as const), F = -6.85
  m.look(DECK).cap(oct(ARM, CUT), F); m.look(SLAB).prism(oct(ARM, CUT), F - 0.16, F, false); m.look(STEEL).prism(oct(ARM - 0.06, CUT - 0.03), F - 0.46, F - 0.16, false); m.look(UNDER).cap(oct(ARM, CUT), F - 0.17, false)
  m.look(STEEL); for (const k of [1, -1]) { bx(m, 1, C - ARM + 0.1, C + ARM - 0.1, k * 1.3 - 0.07, k * 1.3 + 0.07, F - 0.42, F - 0.17, 't'); bx(m, 1, C + k * 1.3 - 0.07, C + k * 1.3 + 0.07, -ARM + 0.1, ARM - 0.1, F - 0.42, F - 0.17, 't') }
  const e = ARM - 0.06; for (const k of [1, -1]) railing(m, [[C - e, k * W, F], [C - e, k * CUT, F], [C - CUT, k * e, F], [C + CUT, k * e, F], [C + e, k * CUT, F], [C + e, k * W, F]], 1.1, 1.8)
}
/** Level walk under the girder to the tower, and the tower. */
export const tower77 = (S: Spec) => (m: Mesher) => {
  const s0 = C + ARM - 0.05, s1 = TW + 1.7, f = (s: number) => -6.85 + (TOP + 6.85) * (s - s0) / (s1 - s0), g = S.f.low(TW, TV) - 0.4
  m.look(DECK); m.quad(p3(s0, W, f(s0)), p3(s1, W, TOP), p3(s1, -W, TOP), p3(s0, -W, f(s0))); m.look(UNDER); m.quad(p3(s0, -W, f(s0) - 0.17), p3(s1, -W, TOP - 0.17), p3(s1, W, TOP - 0.17), p3(s0, W, f(s0) - 0.17)); m.look(STEEL); for (const k of [1, -1]) channel(m, p3(s0, k * W, f(s0)), p3(s1, k * W, TOP), 0.45); wa(m, 1, s1, 1, -W, W, TOP - 0.45, TOP + 0.06); for (let i = 1; i < 6; i++) { const s = s0 + (s1 - s0) * i / 6; bx(m, 1, s - 0.05, s + 0.05, -W, W, f(s) - 0.36, f(s) - 0.17, 'azt') }
  railing(m, [[s0, W - 0.04, f(s0)], [s1, W - 0.04, TOP], [s1, -W + 0.04, TOP]], 1.1, 2.0); railing(m, [[s0, -W + 0.04, f(s0)], [TW - 1.3, -W + 0.04, TOP]], 1.1, 2.0)
  m.look(STEEL); const at = [[TW - TS, TV - TT], [TW + TS, TV - TT], [TW + TS, TV + TT], [TW - TS, TV + TT]] as const, lv = [TOP - 0.45, ...RING, g + 0.8]
  at.forEach((a, i) => { const b = at[(i + 1) % 4]; post(m, a[0], a[1], g, TOP - 0.17, 0.14); for (let j = 0; j < 3; j++) { cross(m, a, b, lv[j + 1], lv[j], 0.08); if (j < 2) rod(m, p3(a[0], a[1], lv[j + 1]), p3(b[0], b[1], lv[j + 1]), 0.09) } })
  for (const k of [1, -1]) { const v = TV + k * TT; rod(m, p3(TW - TS, v, RING[0]), p3(TW - TS - 3.2, k * (W - 0.1), -7.15), 0.11); rod(m, p3(TW - TS - 1.75, (v + k * (W - 0.1)) / 2, -9.05), p3(TW - TS, v, TOP - 0.5), 0.045) }
  m.look(LOOK.concrete); bx(m, 1, TW - TS - 0.35, TW + TS + 0.35, TV - TT - 0.35, TV + TT + 0.35, g, g + 0.75, 'b')
}
/** Box truss over the carriageway: sloping first and last field, clear panels between the posts, curved sheet over it. */
export const truss = (S: Spec) => (m: Mesher) => {
  const low = TOP - 0.1, up = (i: number) => i === 0 || i === BAYS ? low + 1.2 : low + 2.5, t = (i: number) => TL * i / BAYS, F = TOP
  m.look(DECK); m.quad(tq(0, HALF, F), tq(TL, HALF, F), tq(TL, -HALF, F), tq(0, -HALF, F)); m.look(UNDER); m.quad(tq(0, -HALF, F - 0.2), tq(TL, -HALF, F - 0.2), tq(TL, HALF, F - 0.2), tq(0, HALF, F - 0.2))
  for (const o of [HALF, -HALF]) { m.look(STEEL); m.quad(tq(0, o, low - 0.25), tq(TL, o, low - 0.25), tq(TL, o, low + 0.14), tq(0, o, low + 0.14)); m.quad(tq(TL, o, low - 0.25), tq(0, o, low - 0.25), tq(0, o, low + 0.14), tq(TL, o, low + 0.14))
    for (let i = 0; i <= BAYS; i++) { m.bar(tq(t(i), o, low), tq(t(i), o, up(i)), i % BAYS ? 0.09 : 0.13, i % BAYS ? 0.09 : 0.13, 4); if (i === BAYS) continue; m.bar(tq(t(i), o, up(i)), tq(t(i + 1), o, up(i + 1)), 0.11, 0.11, 4); m.bar(tq(t(i), o, i % 2 ? low : up(i)), tq(t(i + 1), o, i % 2 ? up(i + 1) : low), 0.065, 0.065, 4) }
    m.look(LOOK.rail); const p = o * 0.95; for (const h of [0.62, 1.14]) m.bar(tq(0.1, p, F + h), tq(TL - 0.1, p, F + h), 0.025, 0.025, 4); m.look({ tex: PATTERN.net, pitch: 0.012, fill: 0.55, col: 0xdbe3e6, rough: 0.2, age: 0.2 }, BUCKET.CUT); m.quad(tq(0.1, p, F + 0.1), tq(TL - 0.1, p, F + 0.1), tq(TL - 0.1, p, F + 1.12), tq(0.1, p, F + 1.12), 0, 0, TL, 1) }
  m.look(STEEL); for (let i = 0; i <= BAYS * 2; i++) m.bar(tq(t(i / 2), -HALF, F - 0.27), tq(t(i / 2), HALF, F - 0.27), 0.05, 0.05, 4)
  const N = 6, R = (i: number): [number, number] => { const a = -1 + 2 * i / N; return [a * 1.75, low + 2.72 + 0.75 * (1 - a * a)] }, ta = -0.6, tb = TL + 0.1
  for (let i = 0; i < N; i++) { const a = R(i), b = R(i + 1); m.look({ ...LOOK.sheet, col: 0x8d9396 }); m.quad(tq(ta, b[0], b[1]), tq(tb, b[0], b[1]), tq(tb, a[0], a[1]), tq(ta, a[0], a[1])); m.look(LOOK.lining); m.quad(tq(ta, a[0], a[1] - 0.03), tq(tb, a[0], a[1] - 0.03), tq(tb, b[0], b[1] - 0.03), tq(ta, b[0], b[1] - 0.03)) }
  m.look(STEEL); for (let i = 1; i < BAYS; i += 2) for (let j = 0; j < N; j++) { const a = R(j), b = R(j + 1); m.bar(tq(t(i), a[0], a[1] - 0.09), tq(t(i), b[0], b[1] - 0.09), 0.045, 0.045, 4) } for (let i = 1; i < BAYS; i++) for (const k of [1, -1]) m.bar(tq(t(i), k * HALF, up(i)), tq(t(i), k * 1.7, low + 2.76), 0.05, 0.05, 4)
  // guess: tubes under the sheet, one in every second field
  m.look({ col: 0xfafaf2, glow: 0.95, age: 0 }); for (let i = 1; i < BAYS; i += 2) m.bar(tq(t(i) + 0.8, 0, low + 3.3), tq(t(i) + 2.0, 0, low + 3.3), 0.035, 0.035, 4)
  // two posts before the front of the mall
  m.look(STEEL); const a = [A0[0] + TU[0] * LEGT, A0[1] + TU[1] * LEGT], L = [1, -1].map(k => [a[0] + TN[0] * k * 1.25, a[1] + TN[1] * k * 1.25] as const), g = S.f.low(a[0], a[1]) - 0.4; for (const q of L) post(m, q[0], q[1], g, low - 0.2, 0.13); for (const h of [-11.2, -15.4]) rod(m, p3(L[0][0], L[0][1], h), p3(L[1][0], L[1][1], h), 0.07); cross(m, L[0], L[1], -11.2, low - 0.3); cross(m, L[0], L[1], -15.4, -11.2)
}
/** From afar: floors with their railing as one band, open field and roof over the truss, legs without the thin rods. */
export const farSkywalk = (m: Mesher) => {
  m.look({ ...STEEL, col: 0x8b9195 })
  for (let i = 0; i + 1 < COURSE.length; i++) { const a = COURSE[i], b = COURSE[i + 1], o = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / o * 1.2, (b[0] - a[0]) / o * 1.2], p = (q: readonly number[], k: number, y: number) => p3(q[0] + n[0] * k, q[1] + n[1] * k, q[2] + y); m.quad(p(a, -1, -0.4), p(b, -1, -0.4), p(b, 1, -0.4), p(a, 1, -0.4)); m.quad(p(a, 1, 0), p(b, 1, 0), p(b, -1, 0), p(a, -1, 0)); for (const k of [1, -1]) { m.quad(p(a, k, -0.4), p(b, k, -0.4), p(b, k, 0.75), p(a, k, 0.75)); m.quad(p(b, k, -0.4), p(a, k, -0.4), p(a, k, 0.75), p(b, k, 0.75)) } }
  m.box(0, -7.3, -C, ARM * 2, 1.2, ARM * 2); m.look({ ...LOOK.sheet, col: 0x8d9396 }); const R = [[-1.75, 2.6], [0, 3.4], [1.75, 2.6]] as const; for (let i = 0; i < 2; i++) { const a = R[i], b = R[i + 1], y = TOP; m.quad(tq(-0.6, b[0], y + b[1]), tq(TL, b[0], y + b[1]), tq(TL, a[0], y + a[1]), tq(-0.6, a[0], y + a[1])); m.quad(tq(-0.6, a[0], y + a[1] - 0.1), tq(TL, a[0], y + a[1] - 0.1), tq(TL, b[0], y + b[1] - 0.1), tq(-0.6, b[0], y + b[1] - 0.1)) }
  m.look(STEEL); for (const k of [1, -1]) for (let i = 1; i < BAYS; i += 2) m.bar(tq(TL * i / BAYS, k * HALF, TOP), tq(TL * i / BAYS, k * HALF, TOP + 2.7), 0.13, 0.13, 3)
}
export const farLegs = (S: Spec) => (m: Mesher) => {
  m.look({ col: 0xc9a79a, rough: 0.95, age: 0.6 }); bx(m, 1, PLANT.s0, PLANT.s1, -PLANT.half, PLANT.half, Math.min(S.f.low(PLANT.s0, 0), S.f.low(PLANT.s1, 0)) - 0.4, PLANT.top, 'b')
  m.look(STEEL); const leg = (s: number, v: number, w: number, top: number, foot = S.f.low(s, v) - 0.4) => bx(m, 1, s - w, s + w, v - w, v + w, foot, top, 'tb'); for (const a of [1, -1]) for (const b of [1, -1]) { leg(TW + a * TS, TV + b * TT, 0.18, TOP - 0.4); leg(C + a * PF.s, PF.v + b * PF.w, 0.14, -7.2) } for (const s of POSTS) for (const k of [1, -1]) leg(s, k * (W - 0.1), 0.12, floorAt(s) - 0.3, PLANT.top)
  const g = S.f.low(TW, 0), lv = [TOP - 0.4, ...RING, g]; for (const k of [1, -1]) for (let j = 0; j < 3; j++) { const v = TV + k * TT, d = j % 2 ? -1 : 1; m.bar(p3(TW - TS * d, v, lv[j]), p3(TW + TS * d, v, lv[j + 1]), 0.13, 0.13, 3) }
  for (const k of [1, -1]) leg(A0[0] + TU[0] * LEGT + TN[0] * k * 1.25, A0[1] + TU[1] * LEGT + TN[1] * k * 1.25, 0.16, TOP - 0.3)
}
export const skySolids = (S: Spec, s: Solids) => {
  boxSolid(S, s, 1, PLANT.s0, PLANT.s1, -PLANT.half, PLANT.half, S.f.y(80, PLANT.top)); boxSolid(S, s, 1, C - PF.s - 0.12, C + PF.s + 0.12, PF.v - PF.w - 0.12, PF.v + PF.w + 0.12, S.f.y(C, -7.3)); boxSolid(S, s, 1, TW - TS - 0.35, TW + TS + 0.35, TV - TT - 0.35, TV + TT + 0.35, S.f.y(TW, TOP - 0.3))
  const a = [A0[0] + TU[0] * LEGT, A0[1] + TU[1] * LEGT]; for (const k of [1, -1]) { const q = [a[0] + TN[0] * k * 1.25, a[1] + TN[1] * k * 1.25]; boxSolid(S, s, 1, q[0] - 0.13, q[0] + 0.13, q[1] - 0.13, q[1] + 0.13, S.f.y(q[0], TOP - 0.3)) }
}
