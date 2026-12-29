import { GLASS, ROOMS, type Mesher } from '../../core/mesh'
import { BAND, type D, DECK, EE, EN, FLOOR, LEN, MN, MS, ROOF, SE, UE, UW, WE, WIN, WN, WS, at, beg, cheek, dirOf, end, fin, frame, knots, plaster, plasterIn, pos, railPane, rnd, roomGlass, sill, slab, steel, strip, teal } from './frame'
import { TEX } from '../../core/texindex'
import { serif } from './serif'
/**
 * The bedroom slab: ribbons of windows behind upright brown fins, and between them box frames that stand out of the wall with a balcony in each.
 * Which bay of which storey has a box was read storey by storey: SE face and W arm from data/raw/apple/05, middle of the S side from 03, back from 06 and the
 * photo of 14 October 2018, NE end from the same photo. Letters: B box, w window between piers, r ribbon (joins its neighbours), k dark slats, D double box
 * (its lower storey), 0 taken by the box below, F flush double frame, t teal glass, x dark opening.
 */
const PROUD = 1.12
let far = false
export interface Op { a: D; b: D; y0: number; y1: number; k: string; /** no reveal at this end: the ribbon goes on round the corner */ l?: boolean; r?: boolean; p?: number; sl?: boolean; sr?: boolean }

/** Wall of a face from a to b and y0 to y1 with everything in `ops` cut out of it and drawn. */
export function zone(m: Mesher, f: number, a: D, b: D, y0: number, y1: number, ops: Op[]) {
  if (far) { plaster(m); strip(m, f, a, b, 0, y0, 0, y1); for (const o of ops) draw(m, f, o); return }
  const ys = [...new Set([y0, y1, ...ops.flatMap(o => [o.y0, o.y1])])].filter(y => y >= y0 && y <= y1).sort((p, q) => p - q)
  for (let i = 0; i + 1 < ys.length; i++) {
    const lo = ys[i], hi = ys[i + 1], mid = (lo + hi) / 2, cut = ops.filter(o => o.y0 < mid && o.y1 > mid).sort((p, q) => at(f, p.a, mid) - at(f, q.a, mid)); let from: D = a
    for (const o of cut) { if (at(f, o.a, mid) > at(f, from, mid) + 0.02) { plaster(m); strip(m, f, from, o.a, 0, lo, 0, hi) } from = o.b } if (at(f, b, mid) > at(f, from, mid) + 0.02) { plaster(m); strip(m, f, from, b, 0, lo, 0, hi) }
  }
  for (const o of ops) draw(m, f, o)
}
/** Reveals of an opening: sill, soffit and cheeks, `deep` metres into the wall. */
function reveal(m: Mesher, f: number, o: Op, deep: number) { plasterIn(m); strip(m, f, o.a, o.b, 0, o.y0, -deep, o.y0); strip(m, f, o.a, o.b, -deep, o.y1, 0, o.y1); if (!o.l) cheek(m, f, o.a, -deep, 0, o.y0, o.y1, true); if (!o.r) cheek(m, f, o.b, -deep, 0, o.y0, o.y1, false) }
function draw(m: Mesher, f: number, o: Op) {
  if (o.k === '-') return
  const y = (o.y0 + o.y1) / 2, a = at(f, o.a, y), b = at(f, o.b, y), seed = Math.round(o.y0 * 7 + f * 31) % 250, h = o.y1 - o.y0, v1 = Math.min(1, h / FLOOR)
  if ('BDFTU'.includes(o.k)) return box(m, f, a, b, o.y0, o.y1, o.p ?? (o.k === 'F' ? 0.16 : PROUD * (0.88 + 0.24 * rnd(a * 3 + o.y0))), seed, !o.sl, !o.sr, o.k)
  if (o.k === 'x') { m.look({ col: 0x141718, rough: 0.95 }); strip(m, f, o.a, o.b, far ? 0.05 : -0.5, o.y0, far ? 0.05 : -0.5, o.y1); if (!far) reveal(m, f, o, 0.5); return }
  const deep = far ? -0.12 : o.k === 's' ? 0.34 : 0.42
  if (o.k === 't') teal(m, seed, 0.6); else if (o.k === 's') m.glass(0x86a39a, 0.4, 0.3, seed, { rooms: ROOMS.flat, spandrel: 0, joints: 0 }); else if (o.k === 'k') m.glass(0x5d6a68, 0.35, 0.5, seed, { rooms: ROOMS.lobby, spandrel: 0.1, joints: 0 }); else if (o.k === 'G') m.glass(0x55656b, 0.4, 0.5, seed, { rooms: ROOMS.lobby, spandrel: 0.05, joints: far ? 2 : 0 }); else roomGlass(m, seed)
  strip(m, f, o.a, o.b, -deep, o.y0, -deep, o.y1, { bay: o.k === 's' ? 1 : 3.02, v0: 0, v1: o.k === 'G' ? h / FLOOR : v1 }); if (far) return
  reveal(m, f, o, deep); if (o.k === 's' || h < 1) return
  if (o.k === 'G') { frame(m); const n = Math.round((b - a) / 1.05), l = Math.round(h / 2.3); for (let i = 1; i < n; i++) { const d = a + (b - a) * i / n; slab(m, f, d - 0.04, d + 0.04, -deep, -deep + 0.16, o.y0, o.y1, 'lr') } for (let i = 1; i < l; i++) { const q = o.y0 + h * i / l; slab(m, f, a, b, -deep, -deep + 0.1, q - 0.04, q + 0.04, 'tb') } return }
  if (o.k === 't') { fin(m); for (let d = a + 1.9; d < b - 0.4; d += 1.9) slab(m, f, d - 0.06, d + 0.06, -deep, -0.05, o.y0, o.y1, 'lr'); return }
  // upright fins, at uneven steps as in the pictures
  fin(m); let i = 0; for (let d = a + (o.l ? 0.1 : 0.34); d < b - (o.r ? 0.05 : 0.22); i++) { const w = 0.045 + 0.02 * rnd(d + o.y0); slab(m, f, d - w, d + w, -0.3, -0.04, o.y0, o.y1, 'lr'); d += o.k === 'k' ? 0.42 : 0.5 + 0.62 * rnd(d * 1.7 + o.y0 * 3.1) }
}
/** Box frame with a balcony: front ring, outer and inner faces, glass wall with a door 0.5 m behind the wall line, glass rail in front. */
function box(m: Mesher, f: number, a: number, b: number, y0: number, y1: number, p: number, seed: number, left: boolean, right: boolean, k: string) {
  const t = 0.3, a0 = a + 0.02, b0 = b - 0.02, lo = y0 - 0.55, hi = y1 + 0.48, ia = a0 + t + 0.04, ib = b0 - t - 0.04, il = y0 - 0.14, ih = y1 + 0.08, back = k === 'F' ? -0.42 : k === 'T' || k === 'U' ? -1.1 : -0.55
  const door = () => k === 'D' ? m.glass(0x8fb9ad, 0.35, 0.5, seed, { rooms: ROOMS.lobby, spandrel: 0.05, joints: 0 }) : m.glass(0x46544f, 0.32, 0.45, seed, { rooms: ROOMS.flat, spandrel: 0.18, joints: 0 })
  if (far) { plaster(m); strip(m, f, a0, b0, p, lo, p, hi); if (left) cheek(m, f, a0, 0, p, lo, hi, false); if (right) cheek(m, f, b0, 0, p, lo, hi, true); m.look({ col: 0x4c5250, rough: 0.7 }); m.glass(GLASS.black[0], 0.15, 0.4, seed, { rooms: ROOMS.flat, spandrel: 0.1, joints: 0 }); strip(m, f, ia, ib, p + 0.02, il + 0.1, p + 0.02, ih, { bay: 6, v0: 0, v1: 0.8 }); return }
  plaster(m); strip(m, f, a0, b0, p, ih, p, hi); strip(m, f, a0, b0, p, lo, p, il); strip(m, f, a0, ia, p, il, p, ih); strip(m, f, ib, b0, p, il, p, ih)
  if (left) cheek(m, f, a0, 0, p, lo, hi, false); if (right) cheek(m, f, b0, 0, p, lo, hi, true); strip(m, f, a0, b0, p, hi, 0, hi); strip(m, f, a0, b0, 0, lo, p, lo)
  plasterIn(m); strip(m, f, ia, ib, back, ih, p, ih); strip(m, f, ia, ib, p, il, back, il); cheek(m, f, ia, back, p, il, ih, true); cheek(m, f, ib, back, p, il, ih, false)
  door(); strip(m, f, ia, ib, back, il, back, ih, { bay: 6.05, v0: 0, v1: (ih - il) / FLOOR })
  // door posts and head
  frame(m); const w = ib - ia; for (const q of k === 'F' ? [0.5] : w > 8 ? [0.12, 0.25, 0.38, 0.5, 0.63, 0.76, 0.88] : [0.3, 0.62]) slab(m, f, ia + w * q - 0.04, ia + w * q + 0.04, back, back + 0.07, il, ih, 'lr')
  if (k === 'F') return
  steel(m); slab(m, f, ia, ib, p - 0.12, p - 0.06, il + 1.03, il + 1.08, 't'); railPane(m); strip(m, f, ia, ib, p - 0.09, il + 0.04, p - 0.09, il + 1.03)
}

// ---- patterns ----
const line = (o: number, n: number, w: number) => Array.from({ length: n }, (_, i) => o + w * i)
/** Openings of one storey from its letters; `l` and `r` are the ribbons that go on to the left and right of the bays. */
function row(k: number, s: string, x: readonly number[], l?: D | null, r?: D | null, lj = false, rj = false): Op[] {
  const y0 = sill(k), y1 = y0 + WIN, o: Op[] = [], g = 0.16, B = 'BDX'; let i = 0, open: D | null = l ?? null, join = lj
  const shut = (q: number) => { if (open !== null) { o.push({ a: open, b: q - g, y0, y1, k: 'w', l: join }); open = null; join = false } }
  for (; i < s.length; i++) { const c = s[i]
    if (c === 'r') { if (open === null) open = x[i] + g; if ((s[i + 1] !== 'r') && !(i === s.length - 1 && r != null)) shut(x[i + 1]); continue }
    shut(x[i]); if (c === '0' || c === 'X') continue
    if (c === 'w' || c === 'k' || c === 't') { let j = i; while (c !== 'w' && s[j + 1] === c) j++; o.push({ a: x[i] + g, b: x[j + 1] - g, y0, y1, k: c }); i = j; continue }
    if (c === 'D') { const two = s[i + 1] === 'D'; o.push({ a: x[i], b: x[two ? i + 2 : i + 1], y0, y1: y1 + FLOOR, k: 'D' }); if (two) i++; continue }
    if (c === 'F' && s[i + 1] === 'F') { o.push({ a: x[i], b: x[i + 2], y0, y1, k: 'F' }); i++; continue }
    o.push({ a: x[i], b: x[i + 1], y0, y1, k: c, sl: B.includes(s[i - 1] ?? ' '), sr: B.includes(s[i + 1] ?? ' ') })
  }
  if (r != null) o.push({ a: open ?? x[s.length] + g, b: r, y0, y1, k: 'w', l: join, r: rj }); return o
}
/** The curved ribbons at both bends of the E arm: ten storeys, a slit and a tall row on top. */
const bend = (a: D, b: D, l: boolean, r: boolean): Op[] => [...line(1, 10, 1).map(k => ({ a, b, y0: sill(k), y1: sill(k) + WIN, k: 'w', l, r })), { a, b, y0: 76.1, y1: 76.85, k: 'w', l, r }, { a, b, y0: 77.85, y1: 81.75, k: 'w', l, r }]

/** SE face of the E arm, the one with the letters. */
const XSE = [5.7, 11.7, 17.6, 23.7, 29.8, 35.9, 42]
const PSE: [string, number][] = [['BwBrrB', 53.6], ['BBwBrr', 53.6], ['BwBwBr', 55.6], ['BBwBwB', 52.7], ['DwBrrB', 55.6], ['0BBwBr', 53.6], ['BBrrBr', 55.7], ['BBrrXX', 56.7], ['BwBw00', 57.7]]
export const seBays = (m: Mesher) => zone(m, SE, 5.5, 42.1, UE, 71.6, [...PSE.flatMap(([s], i) => row(i + 1, s, XSE).map(o => o.b === 42 - 0.16 ? { ...o, b: 42.1, r: true } : o)), { a: 29.8, b: 42, y0: 65.2, y1: 70.9, k: 'D', p: 1.25 }])
export function seEnd(m: Mesher) {
  zone(m, SE, 42.1, end(), UE, 71.6, PSE.map(([s, e], i) => ({ a: 'r'.includes(s[5]) ? 42.1 : 42.35, b: e, y0: sill(i + 1), y1: sill(i + 1) + WIN, k: 'w', l: s[5] === 'r' })))
  zone(m, SE, 42.5, end(), 71.6, BAND, [{ a: 42.9, b: 58.7, y0: 72.6, y1: 76.4, k: 'G' }, { a: 43.3, b: 48, y0: 77.8, y1: 81.5, k: 'L' }, { a: 49, b: 54.2, y0: 77.8, y1: 81.5, k: 'G' }, { a: 55, b: 58.6, y0: 77.8, y1: 81.5, k: 'L' }].map(o => o.k === 'L' ? { ...o, k: 'T', p: 0.05 } : o))
}
export function seTop(m: Mesher) {
  zone(m, SE, 5.5, 42.5, 71.6, BAND, [{ a: 7, b: 17.5, y0: 72.6, y1: 81.7, k: 'G' }, { a: 17.8, b: 42.3, y0: 71.95, y1: 81.9, k: '-' }])
  terrace(m, SE, 17.8, 42.3, [[72.05, 76.2], [77.1, 81.95]], 1.3, 4)
}
/** Big frame with open terraces one above the other, glass wall with pale posts 1.6 m behind the line. */
function terrace(m: Mesher, f: number, a: number, b: number, rows: [number, number][], p: number, bays: number) {
  const t = 0.4, lo = rows[0][0] - 0.55, hi = rows[rows.length - 1][1] + 0.55, back = -1.5, ia = a + t, ib = b - t
  plaster(m); strip(m, f, a, ia, p, lo, p, hi); strip(m, f, ib, b, p, lo, p, hi); cheek(m, f, a, 0, p, lo, hi, false); cheek(m, f, b, 0, p, lo, hi, true); strip(m, f, a, b, p, hi, 0, hi); strip(m, f, a, b, 0, lo, p, lo)
  let q = lo; for (const [y0, y1] of rows) {
    plaster(m); strip(m, f, ia, ib, p, q, p, y0); q = y1; if (far) { m.glass(GLASS.black[0], 0.2, 0.6, 7, { rooms: ROOMS.lobby, spandrel: 0.1, joints: 2 }); strip(m, f, ia, ib, p - 0.3, y0, p - 0.3, y1, { bay: 1.5, v0: 0, v1: 1 }); continue }
    plasterIn(m); strip(m, f, ia, ib, p, y0, back, y0); strip(m, f, ia, ib, back, y1, p, y1); cheek(m, f, ia, back, p, y0, y1, true); cheek(m, f, ib, back, p, y0, y1, false)
    m.glass(0x2b3435, 0.3, 0.75, Math.round(y0), { rooms: ROOMS.lobby, spandrel: 0.05, joints: 1 }); strip(m, f, ia, ib, back, y0, back, y1, { bay: 1.2, v0: 0, v1: 1 })
    m.glass(0x6f9790, 0.25, 0.9, 3, { rooms: ROOMS.empty, spandrel: 0, joints: 0 }); const w = (ib - ia) / bays; for (let i = 1; i < bays; i++) strip(m, f, ia + w * i - 0.35, ia + w * i + 0.35, back + 0.03, y0, back + 0.03, y1, { bay: 0.7, v0: 0, v1: 1 })
    m.look({ col: 0xf6e3bd, glow: 0.5, rough: 0.6 }); for (let i = 0; i < bays * 2; i++) strip(m, f, ia + w * (i + 0.5) / 2 - 0.12, ia + w * (i + 0.5) / 2 + 0.12, -0.4, y1 - 0.02, -0.16, y1 - 0.02)
    steel(m); slab(m, f, ia, ib, p - 0.12, p - 0.06, y0 + 1.06, y0 + 1.11, 'tb'); for (let d = ia + 1.5; d < ib - 0.5; d += 1.5) slab(m, f, d - 0.02, d + 0.02, p - 0.11, p - 0.07, y0, y0 + 1.06, 'lr'); railPane(m); strip(m, f, ia, ib, p - 0.09, y0 + 0.04, p - 0.09, y0 + 1.06)
  } plaster(m); strip(m, f, ia, ib, p, q, p, hi)
}
/** The curved ribbons where the E arm turns into the middle, S side, with the brown post at their W end. */
export function bendS(m: Mesher) {
  zone(m, SE, beg(), 5.5, UE, BAND, bend(beg(), 5.35, true, false)); zone(m, MS, 37.7, end(), UE, BAND, bend(38.5, end(), false, true))
  m.look({ col: 0xa87459, rough: 0.6, age: 0.25 }); for (let k = 2; k <= 10; k++) slab(m, MS, 37.8, 38.42, 0, 0.03, sill(k), sill(k) + WIN, 'lr'); slab(m, MS, 37.8, 38.42, 0, 0.03, 79.4, 81.8, 'lr')
}
const XMS = line(2.6, 7, 5.85)
const PMS = ['kkkkrr', 'rrrrrr', 'rrrBBw', 'rBBBwB', 'rrrBBw', 'rBBDDB', 'BwB00w', 'rrTTTB', 'rBBBBw', 'BBwBBB', 'rrBBrr']
/** Middle of the S side, W of the post: boxes two and three wide, a double-height one, a long open terrace. */
export function midS(m: Mesher, part = -1) {
  const lo = part === 1 ? 6 : 0, hi = part === 0 ? 6 : 11
  zone(m, MS, beg(), 37.7, part === 1 ? sill(8) - 0.6 : UW, part === 0 ? sill(8) - 0.6 : BAND, PMS.slice(lo, hi).flatMap((s, i) => { const k = i + lo + 2, first = s[0]; return row(k, s.replace('TTT', '000'), XMS, 'r'.includes(first) ? beg() : null, null, true).concat('r'.includes(first) ? [] : [{ a: beg(), b: XMS[0] - 0.16, y0: sill(k), y1: sill(k) + WIN, k: 'w', l: true }], s.includes('TTT') ? [{ a: XMS[2], b: XMS[5], y0: sill(k), y1: sill(k) + WIN, k: 'T', p: 0.5, sr: true }] : []) }))
}
/** W arm, S side: a to f are counted from the bend, the face runs the other way. */
const LW = LEN[WS], XWS = [39.5, 33.2, 27.1, 21, 15.1, 9.2, 3.3].map(t => LW - t)
const PWS: [string, number][] = [['tttttt', 47.7], ['BrrBwB', 45.2], ['BBBBrr', 45.2], ['BBFFrr', 46.8], ['rBwBwB', 46.8], ['rBBrrr', 44.7], ['BBBrrr', 47.7], ['BBwBBr', 46.5], ['BBBBwB', 51.1], ['BBwBrr', 46.5], ['BBBBrr', 51.1]]
export function armS(m: Mesher, part = -1) {
  const lo = part === 1 ? 6 : 0, hi = part === 0 ? 6 : 11
  zone(m, WS, beg(), end(), part === 1 ? sill(8) - 0.6 : UW, part === 0 ? sill(8) - 0.6 : BAND, PWS.slice(lo, hi).flatMap(([s, e], i) => { const k = i + lo + 2, q = [...s].reverse().join('')
    if (s[0] === 't') return [{ a: LW - e, b: end(), y0: sill(k), y1: sill(k) + WIN, k: 't', r: true }] as Op[]
    const o = row(k, q, XWS, q[0] === 'r' ? LW - e : null, q[5] === 'r' ? end() : null, false, true); if (q[0] !== 'r') o.push({ a: LW - e, b: XWS[0] - 0.16, y0: sill(k), y1: sill(k) + WIN, k: 'w' })
    if (q[5] !== 'r') o.push({ a: XWS[6] + 0.3, b: end(), y0: sill(k), y1: sill(k) + WIN, k: 'w', r: true }); return o }))
}
/** Back of the E arm: from the N corner to the bend. s in the dossier is measured from the bend, here d = 36 - s. */
const XEN = [5.8, 12, 18.4, 24.9, 31.4]
const PEN: [string, number][] = [['BwwB', 35], ['wwBw', 33], ['wBwB', 35], ['wwBw', 32.5], ['wBww', 34], ['wwwB', 35], ['wwBw', 35.2], ['wwwB', 33.5], ['rrww', 38.4]]
export function backE(m: Mesher) {
  const L = LEN[EN]
  zone(m, EN, beg(), 31.4, UE, 71.4, PEN.flatMap(([s, e], i) => row(i + 1, s, XEN).concat({ a: L - e, b: s[0] === 'r' ? XEN[0] + 0.17 : XEN[0] - 0.16, y0: sill(i + 1), y1: sill(i + 1) + WIN, k: 'w', r: s[0] === 'r' })))
  zone(m, EN, beg(), 31.4, 71.4, BAND, [{ a: L - 32.9, b: L - 4.6, y0: 71.95, y1: 75.7, k: '-' }, { a: L - 27.8, b: L - 5, y0: 77, y1: 81.6, k: '-' }, { a: L - 34.8, b: L - 28.6, y0: 77.8, y1: 81.4, k: 'G' }])
  terrace(m, EN, L - 32.9, L - 4.6, [[72, 75.6]], 0.9, 5); terrace(m, EN, L - 27.8, L - 5, [[77.05, 81.45]], 2.2, 4)
}
export function bendN(m: Mesher) { zone(m, EN, 31.4, end(), UE, BAND, bend(31.6, end(), false, true)); zone(m, MN, beg(), 12.1, 34.5, BAND, bend(beg(), 11.9, true, false)) }
const XMN = line(12.1, 7, 5.7), PMN = ['kkkkkr', 'rrrrrr', 'wBwBBB', 'BwBBrr', 'wBBBBB', 'BBrrBr', 'wBBBBB', 'BBwBrr', 'rrBBBB', 'BBwBBr', 'wBwBwB']
export function midN(m: Mesher, part = -1) {
  const lo = part === 1 ? 6 : 0, hi = part === 0 ? 6 : 11
  zone(m, MN, 12.1, end(), part === 1 ? sill(8) - 0.6 : UW, part === 0 ? sill(8) - 0.6 : BAND, PMN.slice(lo, hi).flatMap((s, i) => { const k = i + lo + 2, o = row(k, s, XMN, null, s[5] === 'r' ? end() : null, false, true); if (s[5] !== 'r') o.push({ a: XMN[6] + 0.16, b: end(), y0: sill(k), y1: sill(k) + WIN, k: 'w', r: true }); return o }))
}
/** Back of the W arm. guess: only the ribbons at both ends and the height of the boxes are seen in picture 06, the choice of bays is ours in the manner of the S side. */
const XWN = line(13.2, 6, 5.35), PWN = ['rrrrr', 'BwBrB', 'wBrBB', 'BBwBr', 'rBBwB', 'BrBBr', 'BBwBB', 'wBBrB', 'BwBBr', 'rBBwB', 'BBrBr']
export function armN(m: Mesher) {
  zone(m, WN, beg(), end(), UW, BAND, PWN.flatMap((s, i) => { const k = i + 2, y0 = sill(k), y1 = y0 + WIN; return row(k, s, XWN).concat({ a: beg(), b: 10, y0, y1, k: 'w', l: true }, { a: XWN[5] + 0.2, b: 46 + 4 * rnd(k * 5), y0, y1, k: 'w' }) }))
}
/** NE end: sandstone wall with slits, three or four to a storey, and an open corner loggia at the top. photo of 14 October 2018 */
const SLIT = [[4.7, 8.4, 11.9], [3.7, 5.8, 8.6, 12.2], [4.6, 7.5, 11.3], [3.8, 5.7, 12.7], [3.5, 5.4, 11.2], [3.8, 5.8, 8.1, 11.9], [4, 6, 11], [3.5, 5.9, 8.3, 11.7], [3.7, 8.5, 11.8], [4, 6, 8.5, 12.1]]
export function endE(m: Mesher) {
  zone(m, EE, beg(), end(), UE, BAND, [...SLIT.flatMap((r, i) => r.map(d => ({ a: d - 0.48, b: d + 0.48, y0: sill(i + 1), y1: sill(i + 1) + 2.55, k: 's' }))), { a: 2.7, b: 12.6, y0: 77.9, y1: 81.85, k: '-' }])
  if (far) { m.look({ col: 0x4d4a45, rough: 0.9 }); strip(m, EE, 2.7, 12.6, 0.12, 77.9, 0.12, 81.85); return }
  const o: Op = { a: 2.7, b: 12.6, y0: 77.9, y1: 81.85, k: '' }; reveal(m, EE, o, 2.4); m.glass(0x5f716f, 0.35, 0.8, 9, { rooms: ROOMS.lobby, spandrel: 0.05, joints: 1 }); strip(m, EE, 2.7, 12.6, -2.4, 77.9, -2.4, 81.85, { bay: 1.4, v0: 0, v1: 1 })
  plaster(m); slab(m, EE, 9.2, 9.95, -0.7, -0.1, 77.9, 81.85, 'lr'); steel(m); slab(m, EE, 2.7, 12.6, -0.14, -0.08, 78.98, 79.03, 'tb'); for (let d = 4.2; d < 12.4; d += 1.6) slab(m, EE, d - 0.02, d + 0.02, -0.13, -0.09, 77.9, 79, 'lr'); railPane(m); strip(m, EE, 2.7, 12.6, -0.11, 77.95, -0.11, 78.98)
}
/** SW end: three close columns of slits at the N corner and scattered ones beside them (data/raw/apple/01; the scattered places are read roughly). */
const SCAT = [[9.5, 14, 19], [8.6, 16, 17.8], [11, 13.6, 20], [9, 15, 18.2], [12, 14.4], [8.8, 17, 19.6], [10.4, 13.2, 16], [9.2, 12, 18.6], [11.4, 15.4], [9.8, 13.4, 17.2], [12.4]]
export function endW(m: Mesher) { zone(m, WE, beg(), end(), UW, BAND, SCAT.flatMap((r, i) => [2.6, 4.3, 6, ...r].map(d => ({ a: d - 0.42, b: d + 0.42, y0: sill(i + 2), y1: sill(i + 2) + 2.3, k: 's' })))) }

/** Parapet, blank for 5.4 m, with a rounded coping; the roof deck lies 2.2 m below its edge. */
export function crown(m: Mesher) {
  for (let f = 0; f < 8; f++) { plaster(m); strip(m, f, beg(), end(), 0, BAND, 0, ROOF - 0.28); if (far) continue; strip(m, f, beg(), end(), 0, ROOF - 0.28, -0.1, ROOF - 0.07); strip(m, f, beg(), end(), -0.1, ROOF - 0.07, -0.32, ROOF); strip(m, f, beg(), end(), -0.32, ROOF, -0.62, ROOF); m.look({ tex: TEX.plaster_stained, col: 0xb3a68f, rough: 0.92, age: 0.7 }); inner(m, f) }
}
const inner = (m: Mesher, f: number) => { const k = knots(f, beg(), end(), ROOF); for (let i = 0; i + 1 < k.length; i++) m.quad(pos(f, k[i + 1], -0.62, DECK), pos(f, k[i], -0.62, DECK), pos(f, k[i], -0.62, ROOF), pos(f, k[i + 1], -0.62, ROOF)) }
/** The lower edge is rounded and turns in under the slab. */
export function belly(m: Mesher) {
  const edge = (f: number, a: D, b: D, y: number) => { plaster(m); strip(m, f, a, b, -0.35, y - 0.42, 0, y); plasterIn(m); strip(m, f, a, b, -1.1, y - 0.62, -0.35, y - 0.42); strip(m, f, a, b, -5.5, y - 0.62, -1.1, y - 0.62) }
  edge(SE, 52.6, end(), UE); edge(EE, beg(), end(), UE); edge(EN, beg(), end(), UE); edge(MS, beg(), 32.5, UW); edge(WS, beg(), end(), UW); edge(WE, beg(), end(), UW); edge(WN, beg(), end(), UW); edge(MN, 12.1, end(), UW)
  // S side: the wall slopes down beside the post to the lower storey of the E arm
  plaster(m); m.quad(pos(MS, 32.5, 0, UW), pos(MS, 37.7, 0, UE), pos(MS, 37.7, 0, UW), pos(MS, 32.5, 0, UW + 0.01)); plasterIn(m); m.quad(pos(MS, 32.5, -4, UW), pos(MS, 37.7, -4, UE), pos(MS, 37.7, 0, UE), pos(MS, 32.5, 0, UW))
}
/** ITC KOHENUR in dark brown serif capitals, 2.2 m high, on both sides of the E arm; lit at night from the front edge. The house mark on the end wall is left out. */
export function letters(m: Mesher) {
  for (const [f, mid] of [[SE, 47.9], [EN, 36 - 27.6]] as const) { const p = pos(f, mid, 0, 83), d = dirOf(f); m.look({ col: 0x4a382c, rough: 0.5, metal: 0.2, glow: 0.16, age: 0.1 }); m.push().move(p[0], 0, p[2]).turn(Math.atan2(d[1], d[0]) * 180 / Math.PI); serif(m, 'ITC KOHENUR', 0, 82.95, far ? 0.12 : 0.02, 2.25, 0.16, 21.6, far); m.pop() }
}
export const setFar = (v: boolean) => { far = v }
