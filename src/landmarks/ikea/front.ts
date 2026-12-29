// The long front to the main road (faces south-east): blue half, yellow half, two bands of glass, banner, slab edge, portal.
import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { words } from '../../build/letters'
import { C, G0, PANE, S, Y, armLamp, plinth, ground, cassettes, face, look, name, on, pane, rail, rnd, sheet, type P, type Piece, local } from './frame'
/** Draw on the front wall: x = s. */
const front = (m: Mesher, y: number, f: () => void) => local(m, y, () => on(m, [0, 0], [S.end, 0], f))

/** Window band: glass set back, posts at every pane (every third one heavier), level bars at `bars`. */
export function band(m: Mesher, x0: number, x1: number, y0: number, y1: number, panes: number, o: { bars: readonly number[]; seed: number; deep?: number; lit?: number; heavy?: number; tint?: number; rooms?: number; mirror?: number; sill?: number }) {
  const d = o.deep ?? 0.12, w = (x1 - x0) / panes; m.glass(o.tint ?? C.glass, o.mirror ?? 0.5, o.lit ?? 0.9, o.seed, { rooms: o.rooms ?? ROOMS.shop, spandrel: 0, joints: 0 }); face(m, x0, x1, y0, y1, -d, 0, 0.02, panes, 0.98)
  m.look({ col: o.sill ?? C.frame, rough: 0.5, metal: 0.3, age: 0.2 }); m.quad([x0, y0, 0], [x1, y0, 0], [x1, y0, -d], [x0, y0, -d]).quad([x0, y1, -d], [x1, y1, -d], [x1, y1, 0], [x0, y1, 0]).quad([x0, y0, 0], [x0, y0, -d], [x0, y1, -d], [x0, y1, 0]).quad([x1, y0, -d], [x1, y0, 0], [x1, y1, 0], [x1, y1, -d])
  look.frame(m); for (let i = 0; i <= panes; i++) { const t = o.heavy && i % o.heavy === 0 ? 0.095 : 0.06, x = Math.min(x1 - t / 2, Math.max(x0 + t / 2, x0 + i * w)); m.box(x, y0, -d + 0.05, t, y1 - y0, 0.1, 'nbt') }
  for (const b of o.bars) m.box((x0 + x1) / 2, b - 0.03, -d + 0.03, x1 - x0, 0.06, 0.06, 'news')
  m.look({ col: C.frame, rough: 0.45, metal: 0.4 }); for (const b of o.bars) face(m, x0, x1, b - 0.03, b + 0.03, -d + 0.062)
}
/** Low strip window under a sloping awning of dark slats on brackets. */
export function strip(m: Mesher, near: boolean, x0: number, x1: number, y0: number, y1: number, panes: number, seed: number, o: { over?: readonly [number, number]; blinds?: number; /** share of panes with a pale blind over the lower part (photo 431) */ half?: number } = {}) {
  if (!near) { m.glass(C.glass, 0.5, 0.7, seed, { rooms: ROOMS.shop, spandrel: 0, joints: 1 }); face(m, x0, x1, y0, y1, 0.03, 0, 0, panes, 1); m.look({ col: C.awning, rough: 0.6 }); const a = x0 - (o.over?.[0] ?? 0.4), b = x1 + (o.over?.[1] ?? 0.4); m.quad([a, y1 + 0.08, 1.2], [b, y1 + 0.08, 1.2], [b, y1 + 0.62, 0.02], [a, y1 + 0.62, 0.02]).quad([b, y1 + 0.06, 1.2], [a, y1 + 0.06, 1.2], [a, y1 + 0.6, 0.02], [b, y1 + 0.6, 0.02]); return }
  band(m, x0, x1, y0, y1, panes, { bars: [y0 + (y1 - y0) * 0.6], seed, lit: 0.8, tint: 0x6f7c88, sill: C.blueCap }); const w = (x1 - x0) / panes
  if (o.blinds) { m.look({ col: 0xc9d6cf, rough: 0.35, glow: 0.18, age: 0 }); for (let i = 0; i < panes; i++) if (rnd(i * 4.1 + seed) < o.blinds) { const a = x0 + (i + 0.12 + 0.4 * rnd(i + seed)) * w; face(m, a, Math.min(x0 + (i + 0.95) * w, a + w * 0.55), y0 + 0.06, y1 - 0.05, -0.112) } }
  if (o.half) for (let i = 0; i < panes; i++) if (rnd(i * 4.1 + seed) < o.half) { m.look({ col: i % 3 ? 0xc3cbc4 : 0xd2d8d0, rough: 0.35, glow: 0.18, age: 0 }); face(m, x0 + (i + 0.06) * w, x0 + (i + 0.94 - 0.2 * rnd(i * 2.3)) * w, y0 + 0.05, y0 + (y1 - y0) * (0.5 + 0.22 * rnd(i * 5.9)), -0.112) }
  const a = x0 - (o.over?.[0] ?? 0.4), b = x1 + (o.over?.[1] ?? 0.4), hi = y1 + 0.62, lo = y1 + 0.08; m.look({ tex: PATTERN.slats, pitch: 0.16, fill: 0.72, col: C.awning, rough: 0.6, metal: 0.3 }, BUCKET.CUT); m.quad([a, lo, 1.2], [b, lo, 1.2], [b, hi, 0.04], [a, hi, 0.04], a, 0, b, 1.3)
  m.look({ col: C.awning, rough: 0.55, metal: 0.3 }); m.box((a + b) / 2, lo - 0.05, 1.2, b - a, 0.09, 0.07, '').box((a + b) / 2, hi - 0.03, 0.04, b - a, 0.08, 0.08, 'n'); for (let i = 0; i <= panes; i++) { const x = x0 + i * w; m.bar([x, lo - 0.02, 1.18], [x, hi - 0.03, 0.04], 0.028, 0.028, 3); if (i % 2 === 0) m.bar([x, lo - 0.02, 1.15], [x, y1 - 0.25, 0], 0.02, 0.02, 3) }
}
const upper: Piece = (m, _c, y) => front(m, y, () => { // blue sheet
  sheet(m, true, 0, S.ff0, Y.seam, 48.35); sheet(m, true, S.ff0, S.turn, Y.ff1, 48.35); sheet(m, true, 0, 4.7, Y.gf1, Y.seam); sheet(m, true, 4.7, S.ff0, Y.strip1, Y.seam); sheet(m, true, 4.7, S.ff0, Y.gf1, Y.strip0); look.blue(m); face(m, 22.9, S.ff0, Y.strip0, Y.strip1, 0, 22.9, Y.strip0, S.ff0, Y.strip1)
  sheet(m, true, S.ff0, S.turn, Y.gf1, Y.ff0); m.look({ col: C.blueCap, rough: 0.45, age: 0.3 }); rail(m, 0, S.turn, 48.35, 48.5, 0.09); rail(m, 0, S.ff0, Y.seam - 0.05, Y.seam + 0.04, 0.05); rail(m, 4.9, S.ff0 + 0.2, 39.72, 39.8, 0.06); rail(m, S.ff0 - 0.1, S.ff0, Y.ff0 - 0.1, Y.ff1 + 0.12, 0.07); rail(m, S.ff0 - 0.35, S.turn, Y.ff1 + 0.02, Y.ff1 + 0.12, 0.08); rail(m, S.ff0, S.turn, Y.ff0 - 0.1, Y.ff0, 0.08); m.box(0.02, Y.gf1, 0.03, 0.14, 48.35 - Y.gf1, 0.08, 'nbt')
  for (const x of [28.4, 39.6]) m.box(x, Y.ff1 + 0.12, 0.012, 0.09, 48.35 - Y.ff1 - 0.12, 0.03, 'nbt')
})
const cornerPiece: Piece = (m, ctx, y) => front(m, y, () => { const g = ctx.ground, lo = Math.min(g.base(-806.7, -39.2), g.base(-803, -42.6)) - 1.2; look.blue(m); face(m, 0, 2.7, lo, Y.gf1, 0, 0, lo, 2.7, Y.gf1); face(m, 2.7, G0, lo, Y.gf1, 0, 2.7, lo, G0, Y.gf1); m.look({ col: C.blueCap, rough: 0.45 }).box(1.6, lo, 0.11, 0.26, 36.1 - lo, 0.22, 'nb') })
/** Plinths of all walls that stand on the ground. guess: their height; hedges hide the foot of the walls in every photo. */
const feet: Piece = (m, ctx, y) => local(m, y, () => { const g = ground(ctx); plinth(m, g, [0, 0], [G0, 0]); plinth(m, g, [0, -9], [0, 0]); plinth(m, g, [-40, -9], [0, -9], 0, 10.8); plinth(m, g, [-40, -9], [0, -9], 15.4, 20.3); plinth(m, g, [-40, -9], [0, -9], 34.8); plinth(m, g, [-40.2, -33.9], [-40, -9]); plinth(m, g, [-56.1, -33.7], [-40.2, -33.9]); plinth(m, g, [S.end, S.inner], [S.ne, S.inner]); plinth(m, g, [S.ne, S.inner], [141.8, S.back], 0, 28); plinth(m, g, [S.ne, S.inner], [141.8, S.back], 45.8); plinth(m, g, [S.end, 0], [S.end, S.inner], 20) })
const yellow: Piece = (m, _c, y) => front(m, y, () => {
  const wash = (x: number, y: number) => (x > 88 ? 0.1 + (x - 88) * 0.012 : 0.1) * (0.4 + 0.6 * (y - 39) / 9.5); cassettes(m, S.turn, S.ff1, 44.38, 48.35, 23, 6, { wash }); cassettes(m, S.ff1, S.end, 39.02, 48.35, 6, 14, { wash }); m.look({ col: 0x4a3f1c, rough: 0.7, age: 0 }); face(m, S.turn, S.end, 48.3, 48.36, 0.03); look.yellow(m); rail(m, S.turn, S.end + 0.09, 48.36, 48.5, 0.1); m.box(S.end - 0.01, 39.02, 0.02, 0.12, 9.33, 0.06, 'nbt')
  cassettes(m, S.turn, S.p0, Y.gf1, Y.ff0, 6, 1, { joint: 0.025 }); cassettes(m, S.p0, S.ff1, 39.02, Y.ff0, 17, 2, { joint: 0.025 }); m.look({ col: 0x8d7a2e, rough: 0.6 }); rail(m, S.turn, S.ff1, Y.ff1, Y.ff1 + 0.05, 0.05); look.yellow(m); rail(m, S.turn, S.ff1, Y.ff0 - 0.06, Y.ff0, 0.07)
})
const glassUp: Piece = (m, _c, y) => front(m, y, () => { band(m, S.ff0, S.ff1, Y.ff0, Y.ff1, 34, { bars: [43.86, 40.93], seed: 11, heavy: 3 })
  // Pale green curtains tied to the posts, about every second or third pane (seen in all four frames), and what stands behind the glass.
  for (let i = 0; i < 34; i++) { const r = rnd(i * 2.7 + 1), a = S.ff0 + i * PANE; if (r < 0.42) { m.look({ col: r < 0.2 ? C.curtain : 0xb4cdc2, rough: 0.3, glow: 0.22, age: 0 }); const w = 0.45 + r; face(m, a + 0.25, a + 0.25 + w, Y.ff0 + 0.05, Y.ff1 - 0.06, -0.112) } } })
const glassDown: Piece = (m, _c, y) => front(m, y, () => { band(m, G0, S.p0, Y.gf0, Y.gf1, 26, { bars: [39.15, 38.25], seed: 23, heavy: 3, lit: 0.75 })
  for (let i = 0; i < 26; i++) { const r = rnd(i * 3.3 + 7), a = pane(i); if (i === 1 || i === 2 || i === 14) { m.look({ col: C.blind, rough: 0.5, glow: 0.2, age: 0 }); face(m, a + 0.06, a + PANE - 0.06, Y.gf0 + 0.04, 38.2, -0.112) } else if (r < 0.36) { m.look({ col: C.curtain, rough: 0.3, glow: 0.2, age: 0 }); face(m, a + 0.3, a + 0.95 + r, Y.gf0 + 0.04, Y.gf1 - 0.05, -0.112) } } })
const slabEdge: Piece = (m, _c, y) => front(m, y, () => { cassettes(m, G0, S.p0, Y.slab, Y.gf0 - 0.02, 26, 2, { z: 0.09, joint: 0.022, back: 0x5a5e60, bend: 0.01, paint: k => m.look({ col: [0x86898a, 0x8b8e8f, 0x818586, 0x898b8a][k], rough: 0.5, metal: 0.1, age: 0.35 }) }); m.look({ col: 0x77797a, rough: 0.6 }); m.quad([G0, Y.gf0 - 0.02, 0.1], [S.p0, Y.gf0 - 0.02, 0.1], [S.p0, Y.gf0, -0.05], [G0, Y.gf0, -0.05]); m.box(G0 + 0.02, Y.slab - 0.35, 0.05, 0.5, 1.28, 0.12, 'n') })
const stripPiece: Piece = (m, _c, y) => front(m, y, () => strip(m, true, 4.7, 22.9, Y.strip0, Y.strip1, 10, 31, { over: [0.3, 1.1], blinds: 0.25 }))
/** Banner: size, place and lamps as seen in 2022; red with white writing as in the aerial pictures 08, 19 and 20. The words are ours, the picture does not show them clearly. */
const banner: Piece = (m, _c, y) => front(m, y, () => {
  const a = 5, b = 17.1, p = 42.85, q = 48.33, z = 0.16; m.look({ col: 0xb83a4c, rough: 0.6, age: 0.2, glow: 0.1 }).box((a + b) / 2, p, z / 2, b - a, q - p, z, 'n')
  m.look({ col: 0xf4f4ee, rough: 0.6, age: 0, glow: 0.1 }); words(m, 'Hello', (a + b) / 2, 45.35, z + 0.012, 1.9, { w: 0.14, mid: true, gap: 0.3 }); words(m, 'new home', (a + b) / 2, 43.75, z + 0.012, 0.85, { w: 0.13, mid: true, gap: 0.26 })
  for (const x of [6.1, 11, 15.9]) armLamp(m, x, 48.4)
})
const hours: Piece = (m, _c, y) => front(m, y, () => { m.look({ col: C.white, rough: 0.5, glow: 0.7, age: 0 }); words(m, 'Every day 10-21', 41.1, 47.4, 0.02, 0.5, { w: 0.18, d: 0.05, mid: true }) })
/** Dark grey portal, one metre proud of the wall. */
const portal: Piece = (m, ctx, y) => front(m, y, () => { const lo = ctx.ground.base(-764, -77.6) - 1; m.look({ col: C.portal, rough: 0.55, age: 0.35 }); m.box((S.p0 + S.p1) / 2, lo, 0.5, S.p1 - S.p0, 40.2 - lo, 1.05, 'nb'); m.look({ col: 0x4b4a47, rough: 0.6 }); rail(m, S.p0 - 0.03, S.p1 + 0.03, 40.18, 40.26, 1.08); for (const v of [36.7, 38.4]) face(m, S.p0, S.p1, v, v + 0.03, 1.03); face(m, (S.p0 + S.p1) / 2 - 0.015, (S.p0 + S.p1) / 2 + 0.015, lo, 40.18, 1.031) })
/** Behind the canopy: way out, grey panels, the low yellow volume with level lines, corner. */
const underCanopy: Piece = (m, ctx, y) => front(m, y, () => {
  const lo = ctx.ground.base(-745, -95) - 1, dark: P = [S.p1, 75.2]; m.look({ col: 0x6a6c6c, rough: 0.6, age: 0.3 }); face(m, dark[0], S.end, 38.35, 39.05, 0); face(m, 72.3, 75.2, lo, 38.35, 0); face(m, 75.2, 98.6, 37.9, 38.35, 0)
  m.glass(0x8a979c, 0.35, 1, 5, { rooms: ROOMS.lobby, spandrel: 0, joints: 0 }); face(m, S.p1, 72.3, 35.0, 38.35, -0.1, 0, 0, 6, 1); look.frame(m); for (let i = 0; i <= 8; i++) m.box(S.p1 + 0.04 + i * 1.49, 34.6, -0.05, i % 2 ? 0.05 : 0.1, 3.75, 0.1, 'nbt'); m.box(66.3, 37.35, -0.03, 11.9, 0.12, 0.14, 'new')
  cassettes(m, 75.2, 98.6, 35.2, 37.9, 12, 4, { z: 2.6, joint: 0.04 }); look.yellow(m, 1); m.quad([75.2, 37.9, 2.6], [98.6, 37.9, 2.6], [98.6, 37.9, 0], [75.2, 37.9, 0]); face(m, 75.2, 98.6, lo, 35.2, 2.6); for (const [x, e] of [[75.2, 1], [98.6, -1]] as const) m.quad(e > 0 ? [x, lo, 0] : [x, lo, 2.6], e > 0 ? [x, lo, 2.6] : [x, lo, 0], e > 0 ? [x, 37.9, 2.6] : [x, 37.9, 0], e > 0 ? [x, 37.9, 0] : [x, 37.9, 2.6])
  look.yellow(m); face(m, 98.6, S.end, lo, 38.35, 0)
})
export const FRONT: Piece[] = [upper, cornerPiece, feet, yellow, glassUp, glassDown, slabEdge, stripPiece, banner, hours, portal, underCanopy]

/** The same front in a few flat quads, for far(). */
export const farFront = (m: Mesher, y: number) => front(m, y, () => {
  look.blue(m, false); face(m, 0, S.turn, Y.ff1, 48.5); face(m, 0, G0, 31, Y.ff1); face(m, G0, S.ff0, Y.gf1, Y.ff1); face(m, S.ff0, S.turn, Y.gf1, Y.ff0); look.yellow(m); face(m, S.turn, S.ff1, Y.ff1, 48.5); face(m, S.ff1, S.end, 35, 48.5); face(m, S.turn, S.ff1, 39, Y.ff0)
  m.glass(C.glass, 0.5, 0.9, 11, { rooms: ROOMS.shop, spandrel: 0, joints: 1 }); face(m, S.ff0, S.ff1, Y.ff0, Y.ff1, -0.02, 0, 0, 34, 1); face(m, G0, S.p0, Y.gf0, Y.gf1, -0.02, 0, 0, 26, 1); strip(m, false, 4.7, 22.9, Y.strip0, Y.strip1, 10, 31)
  m.look({ col: 0x85898b, rough: 0.6 }); face(m, G0, S.p0, Y.slab, Y.gf0, 0.05); m.look({ col: C.dark, rough: 0.9 }); face(m, G0, S.p0, 31, Y.slab, -1); face(m, S.p1, S.ff1, 34, 39, -0.05); m.look({ col: C.portal, rough: 0.6 }); face(m, S.p0, S.p1, 33, 40.2, 0.9); m.look({ col: 0xf4f4ee, rough: 0.6 }); face(m, 5, 17.1, 42.85, 48.33, 0.12); m.look({ col: C.yellow, rough: 0.55 }); m.tri(m.v(5, 43.15, 0.2, 0, 0, 1, 0, 0), m.v(17.1, 48.33, 0.2, 0, 0, 1, 0, 0), m.v(5, 48.33, 0.2, 0, 0, 1, 0, 0))
})
