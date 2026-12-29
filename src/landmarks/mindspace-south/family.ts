// Buildings 12A, 12B, 12C: white ribbon blocks between beige slab towers, dark glass set back above them, plaster ends with vents and small windows.
// Levels solved from two phone photos (26900: 12A from the SW, 40385: 12C from the SW) and tied to the laser roofs; the aerial of 21 Aug 2026 shows 12A's E wall.
import { BUCKET, PATTERN, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { curtain, each, face, on, plant, punched, ribbons, roof, shelf, sides, spot, type P, type Ribbon, type Side } from '../mindspace/kit'
import { B12A, B12C, G, STEP, type Draw } from './site'
import { bandBlock, beige, beigeBase, boxOn, C, course, glassStrip, hungPorch, oval, plain, plaster, railing, roofRail, sign, skirt, sunk, ventPanels, vents, volume, white, boxSign } from './own'

/** Beige slab tower: front with a sunk white strip, on side `slotSide` (1 right, 3 left) an upright strip of dark glass a..b metres from its left end. */
function slab(m: Mesher, near: boolean, ring: readonly P[], lo: number, hi: number, o: { a: number; b: number; top: number; slotSide: 1 | 3; slot: [number, number]; slotTop: number; fh: number; open?: number[]; seed: number; foot?: number; bars?: number }) {
  const w = beige(near), blank = plain(m, w, lo, hi)
  volume(m, near, ring, hi, { 0: s => sunk(m, near, 0, s.L, lo, hi, o.a, o.b, o.foot ?? lo, o.top, 0.45, w, z => { m.look(white(near)); face(m, o.a, o.b, o.foot ?? lo, o.top, z, 0, 0) }),
    [o.slotSide]: (s: Side) => sunk(m, near, 0, s.L, lo, hi, o.slot[0], o.slot[1], lo, o.slotTop, o.bars ? 0.22 : 0.5, w, z => { if (!near || !o.bars) return glassStrip(m, near, o.slot[0], o.slot[1], lo, o.slotTop, z, o.fh, o.seed, o.open)
      // 12C: a beige bar at every storey, two lower panes on top (counted on photo 40385).
      const [a, b] = o.slot, n = Math.ceil((o.bars - lo) / o.fh), Y = [o.bars, o.bars + 3.2]; glassStrip(m, near, a, b, o.bars - n * o.fh, o.bars, z, o.fh, o.seed, o.open?.map(k => n - k)); face(m, a, b, o.bars, o.slotTop, z, 0, 0, 1, 1); for (let k = 1; k < n; k++) Y.push(o.bars - k * o.fh); m.look(beige(near)); for (const y of Y) m.box((a + b) / 2, y - 0.09, z + 0.12, b - a, 0.18, 0.24, 'new') }), [o.slotSide === 1 ? 3 : 1]: blank, 2: blank }, { drop: 0.9, cope: 0xbfae98 })
}
/** Grey corner tower: rough render in two greys, small windows in columns. */
export function greyTower(m: Mesher, near: boolean, ring: readonly P[], lo: number, hi: number, y0: number, n: number, fh: number, win: Record<number, readonly number[]>, seed: number, col: number = C.slate) {
  each(m, ring, s => { if (s.i === 2 && !win[2]) { m.look(plaster(near, col)); face(m, 0, s.L, lo, hi); return } punched(m, near, s, y0, n, { fh, at: win[s.i] ?? [], w: 1, h: 1.35, sill: 1.1, deep: 0.25, col, tex: TEX.plaster_stained, rough: 0.9, metal: 0, age: 0.4, seed, glass: 0x22303f, lit: 0.15, from: lo, to: hi })
    if (near) { m.look({ tex: TEX.plaster_stained, col: 0x737a83, rough: 0.9 }); for (let k = 0; k < n; k += 2) for (const c of win[s.i] ?? []) face(m, c - 1.7, c - 0.62, y0 + k * fh + 0.4, y0 + k * fh + 2.9, 0.015) } })
  roof(m, near, ring, hi, { drop: 0.3, cope: 0x7b828a }); if (near) roofRail(m, ring, hi - 0.1)
}
/** W wall of 12A and 12B, N end (left) to S end: grey tower, plaster with ribs, louvre column, ribbon block, plaster with two vent columns, beige slab. `L` its length, y0/fh the storeys. */
export function ribWall(m: Mesher, near: boolean, s: Side, y0: number, n: number, fh: number, lo: number, hi: number, r: Ribbon) {
  const k = s.L / 61.5, X = (x: number) => x * k, end = X(56.4), top = hi - 0.2
  greyTower(m, near, boxOn(s, 0, X(10.6), 0.35, -10), lo, hi + 1.8, y0, n, fh, { 0: [3, 7.4].map(X), 1: [], 3: [3, 7] }, 71)
  on(m, s.A, s.B, () => {
    m.look(plaster(near)); face(m, X(10.6), X(29.6), lo, top, 0); face(m, X(50.4), end, lo, top, 0, X(50.4))
    for (const x of [11.6, 15, 18.6]) vents(m, near, X(x), 0.75, y0 + 7 * fh, n - 7, fh, { rib: 1, sill: 0.9, h: 2.5, from: y0 + 7 * fh - 0.6, to: top })
    ventPanels(m, near, X(22.4), X(27.1), y0 + 0.7, n - 1, fh, 2.7)
    for (const x of [51.4, 54.7]) vents(m, near, X(x), 0.7, y0, n, fh, { rib: 1, sill: 1.2, h: 2.2, from: y0 - 0.6, to: top })
    if (near) { for (const y of [y0 + 4 * fh - 0.5, y0 + 10 * fh - 0.4]) { course(m, X(50.4), end, y, 0.3, 0.3); if (y > y0 + 7 * fh) course(m, X(10.6), X(22), y, 0.3, 0.3) } }
    // White service ledge with a railing, seven storeys up.
    const yl = y0 + 6.9 * fh - 0.7; m.look(plaster(near, 0xdadada)); m.box(X(20.3), yl, 0.9, X(19.4), 0.7, 1.8, 'n'); if (near) { railing(m, X(10.6), X(30), yl + 0.7, 1.72, 1, 0xe9eaea); m.push().move(X(30), 0, 0).turn(-90); railing(m, -1.75, 0, yl + 0.7, 0, 1, 0xe9eaea); m.pop() }
  })
  bandBlock(m, near, boxOn(s, X(29.5), X(50.5), 1, -0.5), y0, n, r, lo + 3, hi + 0.9, { front: [1.4, 1.9] })
  return end
}
/** E wall of 12A and 12B, S end (left) to N end, from the aerial: slot, two columns of small windows, louvres, ribbon block, blank grey, grey tower. */
function eastWall(m: Mesher, near: boolean, s: Side, x0: number, y0: number, n: number, fh: number, lo: number, hi: number, r: Ribbon) {
  const k = s.L / 61.5, X = (x: number) => x * k, top = hi - 0.2
  greyTower(m, near, boxOn(s, X(44.2), s.L, 0.35, -12), lo, hi + 4.3, y0, n + 1, fh, { 0: [3, 8.2, 13.6].map(X), 1: [3, 8], 3: [] }, 73, 0x6d747d)
  on(m, s.A, s.B, () => {
    punched(m, near, s, y0, n, { fh, at: [X(10.2), X(12)], w: 1.05, h: 1.9, sill: 0.95, deep: 0.3, col: 0xdcdedd, tex: TEX.plaster_stained, rough: 0.9, metal: 0, age: 0.4, seed: 75, glass: 0x2b3f55, from: lo, to: top }, x0, X(13))
    m.look(plaster(near, 0xdcdedd)); face(m, X(13), X(18.7), lo, top, 0); m.look(plaster(near, 0x9aa1a9)); face(m, X(36.6), X(44.2), lo, top, 0)
    ventPanels(m, near, X(13.7), X(18.1), y0 + 0.7, n, fh, 2.6); if (near) course(m, X(36.6), X(44.2), y0 + 6.8 * fh, 0.2, 0.25)
  })
  bandBlock(m, near, boxOn(s, X(18.6), X(36.7), 0.8, -0.5), y0, n, r, lo + 3, hi + 0.5, { front: [1.6, 1.4] })
}
interface Twin { name: string; ring: readonly P[]; /** soffit of the S block, its floor below it */ lo: number; y0: number; /** ribbon rows */ rows: number; low: number; hi: number; seed: number; names: boolean; n: number; floor: number }
const FH = 4.11 // solved: ribbon rows 4.11 m apart on 12A, S front and W wall alike
/** 12A and its twin 12B. measured: roof y 85.0 (12A) and 84.6 (12B, laser of 2019; the raster's 51 m is wrong), crown 89.3 at the NE corner. */
const twin = (t: Twin): [string, Draw][] => {
  const at = (m: Mesher, ctx: Ctx, near: boolean) => { const g = G(ctx), S = sides(t.ring), s = S[0], L = s.L, e = L - 15.7, w = 14, E = S[1], W = S[S.length - 1], r: Ribbon = { fh: FH, sill: 0.95, head: 3.1, deep: 0.3, bay: 1.5, seed: t.seed, glass: C.glass, mirror: 0.45, lit: 0.4, band: C.white }, foot = (q: Side) => Math.min(g(q.A[0], q.A[1]), g(q.B[0], q.B[1]), g((q.A[0] + q.B[0]) / 2, (q.A[1] + q.B[1]) / 2)) - 1.5
  const G0 = (x: number) => { const p = spot(s.A, s.B, x, 1); return g(p[0], p[1]) }, main: P[] = [spot(s.A, s.B, 0, -9), spot(s.A, s.B, L, -9), ...t.ring.slice(2)], hf = t.hi - 4.6, lo = Math.min(...S.map(foot)); return { m, near, g, S, s, L, e, w, E, W, r, G0, main, hf, lo } }
  const body: Draw = (M, ctx, N) => { const { m, near, g, s, L, e, w, r, main, hf, lo } = at(M, ctx, N)
  // Main body. Above the ribbon blocks its front is dark glass, 3.4 m behind the mapped line, with a beige band on top; the highest storey stands further back.
  volume(m, near, boxOn(s, w - 0.5, e + 0.5, -3.4, -9.1), hf, { 0: q => { curtain(m, near, q, hf - 29.6, 7, 27 / 7, { tint: C.deep, mirror: 0.45, lit: 0.35, seed: t.seed + 1, bay: 1.5, spandrel: 0.12, joints: 1 }); m.look(beige(near)); face(m, 0, q.L, hf - 2.6, hf, 0.25); if (near) shelf(m, [0, q.L], [0, q.L], hf - 2.6, 0.25, 0, false) } }, { cope: 0xbfae98 })
  each(m, main, q => { if (q.i === 0) { m.look(white(near)); face(m, 0, q.L, hf - 1, t.hi); return } if (q.i === 1 || q.i === main.length - 1) return
    ribbons(m, near, q, t.floor, t.n, { ...r, from: lo, to: t.hi, seed: t.seed + 2, glass: C.deep, band: 0xcfd4d8 }) }) // guess: N side, never photographed
  }
  const top: Draw = (M, ctx, N) => { const { m, near, g, s, L, w, main } = at(M, ctx, N)
  roof(m, near, main, t.hi, { cope: 0xbfae98 })
  if (near) for (const q of sides(t.ring)) skirt(m, g, q, q.i ? [[0, q.L]] : [[0, w], [L - 21.2, L]], 0.7, 0.1)
  // Roof plant. seen on the aerial: a long white row of cooling towers and a low room.
  const c = spot(s.A, s.B, L / 2, -30), h = s.face; plant(m, near, c[0], c[1], h, 26, 11, t.hi - (near ? 1.1 : 0), 3.8, t.seed) }
  const south: Draw = (M, ctx, N) => { const { m, near, s, L, e, w, r, G0 } = at(M, ctx, N)
  // Slab towers.
  slab(m, near, boxOn(s, 0, w, 0.9, -5.2), Math.min(G0(0), G0(w)) - 1.5, t.hi + 4.3, { a: 3.4, b: 10, top: t.hi - 2.2, slotSide: 3, slot: [2.1, 3.9], slotTop: t.hi + 2.2, fh: 4.2, open: [2, 5, 7], seed: t.seed + 3 })
  slab(m, near, boxOn(s, e, L, -3.1, -9.2), Math.min(G0(e), G0(L)) - 1.5, t.hi - 1.6, { a: 4.7, b: 10.7, top: t.hi - 7.5, slotSide: 1, slot: [1.4, 3.1], slotTop: t.hi - 4, fh: 4.2, seed: t.seed + 4 })
  }
  const blocks: Draw = (M, ctx, N) => { const { m, near, s, L, w, r, G0 } = at(M, ctx, N)
  // Wall between the low block and the E tower, under the dark glass: seen only slantwise. guess: plain white panels
  on(m, s.A, s.B, () => { m.look(white(near)); face(m, L - 21.2 - 0.3, L, Math.min(G0(L - 21), G0(L)) - 1.5, t.hi - 34.2, -3.45) })
  // Ribbon blocks: the tall one, and the low one whose storeys are lower and which hides the foot of the E tower.
  const xs = 52.2 - 92.4 + L, xe = xs + 19, y1 = t.y0 + t.rows * FH + 0.9; bandBlock(m, near, boxOn(s, 11.6, xs, 2.2, -3.5), t.y0, t.rows, r, t.lo, y1, { front: [2.5, 0.02] }); const y2 = t.y0 + 3.1 + (t.low - 1) * 3.55 + 1.9; bandBlock(m, near, boxOn(s, xs, xe, 1.9, -3.5), t.y0, t.low, { ...r, fh: 3.55, seed: t.seed + 5 }, t.lo, y2, { front: [0, 2.4] })
  if (near) on(m, s.A, s.B, () => { m.look(white(near)); m.box((xs + xe) / 2, y2 - 0.02, 1.4, xe - xs, 0.25, 1.4, 'nb') })
  on(m, s.A, s.B, () => { beigeBase(m, near, w, xe, G0, t.lo, -0.6, 1.8, [[30, 38]]); m.look(beige(near)); const y = G0(xe) - 2; m.quad([xe, y, -0.6], [xe, y, -3.46], [xe, t.lo, -3.46], [xe, t.lo, -0.6]) })
  if (t.names) on(m, s.A, s.B, () => { sign(m, near, 'PEGA', 6.9, t.hi - 0.9, 0.92, 1.7, 0x1c2f63, { weight: 0.2 }); boxSign(m, near, 'Cognizant', 19.1, t.y0 + 7 * FH + 3.35, 2.22, 1.3, 0xdfe6f0, 0x2b3c58) }) }
  const west: Draw = (M, ctx, N) => { const { m, near, W, r, lo } = at(M, ctx, N); ribWall(m, near, W, t.floor, t.n, FH, lo, t.hi, { ...r, seed: t.seed + 6 }); m.look(plaster(near)); on(m, W.A, W.B, l => { face(m, l * 0.917, l - 5.2, lo, t.hi, 0.01) }) }
  const east: Draw = (M, ctx, N) => { const { m, near, E, r, lo } = at(M, ctx, N); eastWall(m, near, E, 9.2, t.floor, t.n, FH, lo, t.hi, { ...r, seed: t.seed + 7 }) }
  return [[t.name + ' body', body], [t.name + ' roof', top], [t.name + ' towers', south], [t.name + ' ribbon blocks', blocks], [t.name + ' west', west], [t.name + ' east', east]]
}
export const b12a = twin({ name: '12A', ring: B12A, lo: 28.7, y0: 30.2, rows: 10, low: 6, hi: 85, seed: 120, names: true, n: 13, floor: 30.2 })
const CF = 3.8 // 13 counted rows. photo 40385 alone gives 3.45 to 3.7 m (weak: it hangs on three map corners and the lens), the owner's aerial 3.9 m when 12B and 12D beside it are set to their laser heights
/** Shared numbers of 12C: W tower y 83.7, main parapet 79.9, ribbon blocks 66.9, soffit 29.8 (+-1.5 m); counted: 13 rows on the W wall, 9 ribbons on the S front. */
const cset = (ctx: Ctx) => {
  const g = G(ctx), S = sides(B12C), s = S[0], e2 = S[2], E = S[3], N = S[4], W = S[5], hi = 79.9, y0 = 30.05, soff = 29.8, G0 = (q: Side) => (x: number) => { const p = spot(q.A, q.B, x, 1); return g(p[0], p[1]) }, lo = Math.min(...B12C.map(p => g(p[0], p[1]))) - 1.5
  const r: Ribbon = { fh: CF, sill: 1, head: 3, deep: 0.3, bay: 1.5, seed: 160, glass: C.glass, mirror: 0.45, lit: 0.42, band: C.white }, y1 = 66.9, inner = spot(e2.A, e2.B, 0, -7.7)
  return { g, s, e2, E, N, W, hi, y0, soff, G0, lo, r, y1, inner }
}
const cFront: Draw = (m, ctx, near) => {
  const { g, s, e2, hi, y0, soff, G0, r, y1, inner } = cset(ctx)
  const main: P[] = [spot(s.A, s.B, 0, -0.8), spot(s.A, s.B, s.L, -0.8), inner, spot(e2.A, e2.B, e2.L, -7.7), B12C[4], B12C[5]]
  each(m, main, q => { if (q.i === 0) { const a = 13.2, n = 4, h = hi - 3 - (y1 - 1.5); curtain(m, near, q, y1 - 1.5, n, h / n, { tint: C.deep, mirror: 0.45, lit: 0.35, seed: 161, bay: 1.5, joints: 1, spandrel: 0.15 }, a, q.L); m.look(beige(near)); face(m, a, q.L, hi - 3, hi, 0.35); if (near) { shelf(m, [a, q.L], [a, q.L], hi - 3, 0.35, 0, false); m.look({ col: 0x14202f, rough: 0.6, metal: 0.3 }); for (let k = 1; k < n; k++) m.box((a + q.L) / 2, y1 - 1.5 + k * h / n - 0.12, 0.08, q.L - a, 0.24, 0.16, 'n') } return }
    if (q.i === 1 || q.i === 2) { curtain(m, near, q, y1 - 1.5, 4, (hi - y1 - 1.2) / 4, { tint: C.deep, mirror: 0.45, seed: 162, bay: 1.5, joints: 1 }); m.look(beige(near)); face(m, 0, q.L, hi - 3, hi, 0.2) } })
  roof(m, near, main, hi, { cope: 0xbfae98 })
  slab(m, near, boxOn(s, 0, 13.2, 0, -4.9), Math.min(g(...B12C[0]), 23) - 1.5, 83.7, { a: 3.6, b: 9.8, top: 77.2, slotSide: 3, slot: [1.3, 3.2], slotTop: 81.4, fh: CF, open: [6], seed: 163, bars: 75.6 })
  slab(m, near, boxOn(e2, e2.L - 12.8, e2.L, 0, -4.9), Math.min(G0(e2)(28), G0(e2)(41)) - 1.5, 84.8, { a: 3.6, b: 9.4, top: 78.2, slotSide: 1, slot: [1.3, 3.2], slotTop: 82.2, fh: CF, seed: 164, bars: 76.3 })
}
const cBlocks: Draw = (m, ctx, near) => {
  const { s, e2, y0, soff, G0, r, y1 } = cset(ctx)
  // White block in two halves, the E half 6.9 m further out; the ribbons run round the step.
  bandBlock(m, near, boxOn(s, 10.9, s.L - STEP + 0.5, 1, -0.9), y0, 9, r, soff + 0.015, y1, { front: [2.7, 0.02] }); bandBlock(m, near, boxOn(e2, -STEP, e2.L - 10.9, 1, -9), y0, 9, { ...r, seed: 165 }, soff, y1, { front: [0, 0.02], left: true })
  on(m, s.A, s.B, () => beigeBase(m, near, 13.2, s.L - STEP, G0(s), soff, -0.66, 0.8, [[31.8, 40.2]])); on(m, e2.A, e2.B, () => { beigeBase(m, near, -STEP, e2.L - 12.8, G0(e2), soff, -1.6, 0.8, [[-3.6, 7.4]]); m.look(beige(near)); const y = G0(e2)(0) - 2, x = -STEP; m.quad([x, y, -8], [x, y, -1.6], [x, soff, -1.6], [x, soff, -8]) })
}
const cSigns: Draw = (m, ctx, near) => {
  const { s, e2, y0, G0 } = cset(ctx)
  // Porch: hangs from the wall at the inner corner, 23 m wide, 13.6 m out. measured: W edge 31.4, y 29.5 to 30.5 (photo 40385), the rest from the owner's aerial (+-1 m)
  on(m, s.A, s.B, () => hungPorch(m, near, 31.5, 54.5, 29.5, 0.9, 13.6, [[32.5, 1], [42.4, 7.9], [52.6, 7.9]]))
  on(m, s.A, s.B, () => { if (near) for (const [x, y, rr, col] of [[2.75, 80.5, 45, 0x2f8fd8], [3.3, 79.1, -38, 0xf2f3f4], [4.15, 79.75, 82, 0xf2f3f4]] as const) { m.push().move(x, y, 0.12).roll(rr); m.look({ col, rough: 0.4, glow: 0.3 }).box(0, 0, 0, 0.46, 1.95, 0.2, ''); m.pop() } sign(m, near, 'Arcesium', 8.7, 78.9, 0.02, 1.52, 0x1f7ad0, { weight: 0.25, gap: 0.12, wide: 6.05 })
    if (near) oval(m, 16.3, y0 + 7.9 * CF + 0.38, 1.02, 4.8, 2.1, 0x1747a6); sign(m, near, 'Carrier', 16.3, y0 + 7.9 * CF - 0.05, 1.2, 1.02, 0xffffff, { depth: 0, fit: 3.6 }); boxSign(m, near, 'NCR VOYIX', 18.6, y0 + 6.98 * CF - 0.24, 1.02, 1.2, 0xf4f5f6, 0x3a3f48) })
  on(m, e2.A, e2.B, () => { if (near) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; m.push().move(30.6 + Math.cos(a) * 0.75, 81.1 + Math.sin(a) * 0.75, 0.1).roll(a * 57.3); m.look({ col: [0x2f7fd6, 0x2f7fd6, 0x2f7fd6, 0xe2453a, 0xe2453a, 0x5fb646][i >> 1], rough: 0.4, glow: 0.3 }).box(0, -0.22, 0, 0.3, 0.44, 0.18, ''); m.pop() } sign(m, near, 'highradius', 36.2, 80.5, 0.02, 1.5, 0x2f3338, { fit: 9.2 }) })
}
const cRest: Draw = (m, ctx, near) => {
  const { g, N, W, hi, y0, lo, r } = cset(ctx)
  // W wall, N to S: grey tower, white framed ribbons cut by a ledge with a railing, louvres, three columns of small windows, slab.
  on(m, W.A, W.B, () => {
    const end = W.L - 4.9, a = 30.2, n = 13, h0 = 29.5, top = 82.2, step = 39.3
    punched(m, near, W, h0, n, { fh: CF, at: [38.2, 45], w: 0.95, h: 2, sill: 1.4, deep: 0.4, col: C.plaster, tex: TEX.plaster_stained, rough: 0.9, metal: 0, age: 0.4, seed: 166, glass: 0x27405c, from: lo, to: hi - 0.2 }, 36.8, end)
    m.look(plaster(near)); face(m, a, 36.8, lo, hi - 0.2, 0, a); face(m, step, end, hi - 0.2, top, 0, step); if (near) { m.look(plaster(near)); m.quad([step, hi - 0.2, -6], [step, hi - 0.2, 0], [step, top, 0], [step, top, -6]); m.look({ tex: TEX.concrete, col: 0xa9a59b }).quad([step, top, 0], [end, top, 0], [end, top, -6], [step, top, -6]) }
    vents(m, near, 41.2, 0.95, h0, n, CF, { sill: 1.5, h: 1.9 })
    ventPanels(m, near, 31.3, 35.5, h0 + 0.75, n - 1, CF, 2.35, true)
    if (near) for (const k of [4, 10]) course(m, a, end, h0 + k * CF + 0.45, 0.22, 0.28)
  })
  bandBlock(m, near, boxOn(W, 8, 30.2, 0.9, -0.5), 58.2, 5, { ...r, seed: 167 }, 57.4, hi - 0.8, { front: [1.7, 2.2] }); bandBlock(m, near, boxOn(W, 8, 30.2, 0.25, -0.5), y0 - CF, 7, { ...r, seed: 168 }, lo + 1.5, 55.6, { front: [1.7, 2.2], soffit: false })
  on(m, W.A, W.B, () => { m.look(plaster(near, 0xdadada)); m.box(15.6, 55.6, 0.95, 29, 0.8, 2.6, 'n'); if (near) { railing(m, 1.3, 30.1, 56.4, 2.15, 1, 0xe9eaea); m.look(white(near)); m.box(29.4, lo, 0.6, 1.6, 57.8 - lo, 0.9, 'nb') } })
  greyTower(m, near, boxOn(W, 0, 8, 0.3, -9), lo, 82.6, y0, 13, CF, { 0: [2.6, 5.8], 1: [], 3: [3, 6.5] }, 169, 0x7b8189)
  // E wall from the owner's aerial, S end (left) to N end: grey strip, white pilaster over the full height, framed ribbons, grey pier, three columns of small windows with a service ledge half way up, higher corner tower.
  const E = sides(B12C)[3], top = hi - 0.1; bandBlock(m, near, boxOn(E, 11.2, 29, 0.6, -0.5), y0 - CF, 14, { ...r, seed: 170, band: 0xb9bec3, glass: C.deep }, lo + 2, hi + 0.3, { front: [0.9, 1.5], soffit: false }); greyTower(m, near, boxOn(E, 41, E.L, 0.3, -11), lo, 83.6, y0 - CF, 14, CF, { 0: [4, 10.3], 1: [3, 7.5], 3: [] }, 172, 0x9aa0a6)
  on(m, E.A, E.B, () => punched(m, near, E, y0 - CF, 14, { fh: CF, at: [38.3], w: 1, h: 1.35, sill: 1.2, deep: 0.25, col: 0x9aa0a6, tex: TEX.plaster_stained, rough: 0.9, metal: 0, age: 0.4, seed: 173, glass: 0x22303f, from: lo, to: top }, 32.4, 41))
  on(m, E.A, E.B, () => { m.look(plaster(near, 0x8d9399)); face(m, 4.9, 6.6, lo, top, 0); face(m, 29, 32.4, lo, top, 0); m.look(plaster(near, 0xd3d5d6)); m.box(8.9, lo, 0.1, 4.6, hi + 0.7 - lo, 1.4, near ? 'b' : 'bt'); m.box(45, 55.6, 1, 24.4, 0.7, 2.2, 'n'); if (near) railing(m, 32.9, 57.1, 56.3, 2.05, 1, 0xe9eaea) })
  each(m, B12C, q => { if (q.i === 4) ribbons(m, near, q, 22.4, 15, { ...r, from: lo, to: hi, seed: 171, glass: C.deep }, 0, q.L - 9) }) // guess: N wall, never seen
  if (near) for (const q of sides(B12C)) skirt(m, g, q, q.i === 0 ? [[0, 12.6]] : q.i === 2 ? [[q.L - 12, q.L]] : [[0, q.L]], 0.7, 0.1)
  // On the roof: a beige hall with dark openings under a grey metal roof, a green sports court behind nets. owner's aerial, facts only
  const s = sides(B12C)[0]; on(m, s.A, s.B, () => { const y = hi - 1.1, h = 6.4; m.look(beige(near)); m.box(32.5, y, -25, 43, h, 25.6, near ? 'bt' : 'bt'); m.look({ col: 0x9a9c9b, rough: 0.6, metal: 0.4 }); m.quad([10.6, y + h, -12], [54.4, y + h, -12], [54.4, y + h + 0.7, -38.2], [10.6, y + h + 0.7, -38.2]); if (!near) return
    m.look({ col: 0x25282b, rough: 0.9 }); for (const x of [25, 34, 43.2]) face(m, x, x + 7.8, y, y + 3.2, -12.15); m.look({ col: 0x2f7d6c, rough: 0.9 }).quad([57, y + 0.06, -14], [74, y + 0.06, -14], [74, y + 0.06, -40], [57, y + 0.06, -40]); m.look({ tex: PATTERN.mesh, pitch: 0.12, fill: 0.2, col: 0x2d5a41, rough: 0.9 }, BUCKET.CUT); face(m, 57, 74, y, y + 4.6, -14); m.push().move(74, 0, -14).turn(-90); face(m, 0, 26, y, y + 4.6, 0); m.pop() })
}
export const b12c: [string, Draw][] = [['12C front', cFront], ['12C ribbon blocks', cBlocks], ['12C porch and names', cSigns], ['12C west and back', cRest]]
