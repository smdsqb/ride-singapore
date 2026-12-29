// Tools for the plain city buildings round Allwyn X Roads: walls with real openings, roofs with a parapet, sheet roofs, signs.
// Everything here is drawn in world metres (x east, y up, z south); `place` turns that into the local frame of a landmark.
import { BUCKET, PATTERN, ROOMS, type GlassOpt, type Look, type Mesher } from '../../../../core/mesh.ts'
import type { Ground } from '../../../../core/ground.ts'
import type { Part } from '../../../../landmarks/index.ts'
import { TEX } from '../../../../core/texindex.ts'
import { drape } from '../../../../landmarks/mindspace-south/lifts.ts'
import { ring, type Point } from '../../geometry.ts'
export type { Point }

/** Draws in world coordinates. `far` is the massing seen from a distance. */
export type Draw = (m: Mesher, g: Ground, far: boolean) => void
export const place = (at: Point, draw: Draw, far = false): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); draw(m, ctx.ground, far); m.pop() }
/** Lowest ground under an outline, a little lower still, so that no wall ends above the earth. */
export const foot = (g: Ground, r: Point[]) => Math.min(...r.map(p => g.base(...p))) - .35

/** Along a wall from p to q, left to right seen from outside: x from the left end, y as in the world, +z towards the street. */
export function on(m: Mesher, p: Point, q: Point, draw: (w: number) => void) {
  m.push().move(p[0], 0, p[1]).turn(Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI); draw(Math.hypot(q[0] - p[0], q[1] - p[1])); m.pop()
}

export const plaster = (col: number, age = .45): Look => ({ tex: TEX.plaster_stained, col, rough: .88, bump: .4, age })
export const panel = (col: number, age = .25): Look => ({ tex: TEX.acp_panel, col, rough: .42, metal: .1, bump: .3, age })
/** Dark cladding that hardly mirrors the sky. */
export const matt = (col: number, age = .3): Look => ({ tex: TEX.acp_panel, col, rough: .8, bump: .3, age })
/** Solar panels: nearly black, as in every picture. */
export const solar: Look = { col: 0x10151b, rough: .62, age: .2 }
export const paint = (col: number, age = .3): Look => ({ col, rough: .72, age })
export const sheet = (col: number, age = .3): Look => ({ tex: TEX.corrugated, col, rough: .78, metal: .04, bump: .8, age })
export const concrete: Look = { tex: TEX.concrete, col: 0xa7a49b, rough: .93, bump: .6, age: .75 }
export const slabs: Look = { tex: TEX.concrete, col: 0x9d988c, rough: .95, bump: .6, age: .9 }
export const dark: Look = { col: 0x1d1f21, rough: .6, age: .3 }
export const steel: Look = { col: 0x7e8286, rough: .5, metal: .5, age: .5 }
export const white: Look = { col: 0xeceae2, rough: .7, age: .3 }
export const lit = (col: number, glow = .35): Look => ({ col, rough: .6, age: .15, glow })

/** An opening: left edge and sill measured from the left end of the wall and in world y. `n` panes, `hood` a sunshade. */
export interface Hole { x: number; y: number; w: number; h: number; n?: number; hood?: boolean; open?: boolean }
export interface Panes { tint: number; mirror: number; lit: number; rooms?: number; seed?: number; depth?: number; frame?: Look; opt?: GlassOpt; hood?: Look; inside?: Look }
export const flat: Panes = { tint: 0x272b2d, mirror: .26, lit: .3, rooms: ROOMS.flat, seed: 7, depth: .16 }

/** The same opening again and again: left edges xs, sills ys. */
export const grid = (xs: number[], ys: number[], w: number, h: number, o: Partial<Hole> = {}): Hole[] => ys.flatMap(y => xs.map(x => ({ x, y, w, h, ...o })))

export function rect(m: Mesher, x0: number, y0: number, x1: number, y1: number, z = 0) { m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], x0, y0, x1, y1) }
/** Glass whose rooms are counted: n panes wide, `floors` high. */
export function pane(m: Mesher, k: Panes, x0: number, y0: number, x1: number, y1: number, z: number, n = 1, floors = 1, at = 0) {
  m.glass(k.tint, k.mirror, k.lit, k.seed ?? 3, { rooms: k.rooms ?? ROOMS.flat, spandrel: 0, joints: 1, ...k.opt }); m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], at, 0, at + n, floors)
}

/** One wall with its openings, in the frame of `on`. From afar the panes lie on the wall; near by they sit in it. */
export function pierced(m: Mesher, w: number, y0: number, y1: number, look: Look, holes: Hole[], k: Panes, far: boolean) {
  const d = k.depth ?? .16
  if (far) { m.look(look); rect(m, 0, y0, w, y1); holes.forEach((h, i) => { if (h.open) { m.look(k.inside ?? dark); rect(m, h.x, h.y, h.x + h.w, h.y + h.h, .07) } else pane(m, k, h.x, h.y, h.x + h.w, h.y + h.h, .07, h.n ?? 1, 1, i * 3) }); return }
  m.look(look)
  const ys = [...new Set([y0, y1, ...holes.flatMap(h => [h.y, h.y + h.h])])].filter(y => y >= y0 && y <= y1).sort((a, b) => a - b)
  for (let i = 0; i + 1 < ys.length; i++) {
    const a = ys[i], b = ys[i + 1]; if (b - a < .005) continue
    const cut = holes.filter(h => h.y < b - .002 && h.y + h.h > a + .002).sort((p, q) => p.x - q.x); let x = 0
    for (const h of cut) { if (h.x > x + .005) rect(m, x, a, h.x, b); x = Math.max(x, h.x + h.w) }
    if (x < w - .005) rect(m, x, a, w, b)
  }
  for (const h of holes) {
    const a = h.x, b = h.x + h.w, c = h.y, e = h.y + h.h, z = h.open ? -1.15 : -d
    m.quad([a, c, 0], [a, c, z], [a, e, z], [a, e, 0]).quad([b, c, z], [b, c, 0], [b, e, 0], [b, e, z]).quad([a, c, 0], [b, c, 0], [b, c, z], [a, c, z]).quad([a, e, z], [b, e, z], [b, e, 0], [a, e, 0])
    if (h.open) { m.look(k.inside ?? dark); rect(m, a, c, b, e, z); m.look(look) }
  }
  holes.forEach((h, i) => { if (!h.open) pane(m, k, h.x, h.y, h.x + h.w, h.y + h.h, -d, h.n ?? 1, 1, i * 3) })
  if (k.hood) { m.look(k.hood); for (const h of holes) if (h.hood) m.box(h.x + h.w / 2, h.y + h.h + .06, .26, h.w + .34, .08, .52, 'n') }
}

/** The four sides of a recess d metres deep, so that nobody looks past the edge of the glass that stands back in it. */
export function reveal(m: Mesher, look: Look, x0: number, x1: number, y0: number, y1: number, d: number) {
  m.look(look).quad([x0, y0, 0], [x0, y0, -d], [x0, y1, -d], [x0, y1, 0]).quad([x1, y0, -d], [x1, y0, 0], [x1, y1, 0], [x1, y1, -d]).quad([x0, y0, 0], [x1, y0, 0], [x1, y0, -d], [x0, y0, -d]).quad([x0, y1, -d], [x1, y1, -d], [x1, y1, 0], [x0, y1, 0])
}

/** Frames, a middle bar and a sill for the openings of `pierced`: only for the rider who stands close. */
export function frames(m: Mesher, holes: Hole[], k: Panes, bars = false) {
  const z = -(k.depth ?? .16) + .035, t = .065, f = k.frame ?? white; m.look(f)
  for (const h of holes) {
    if (h.open) continue; const a = h.x, b = h.x + h.w, c = h.y, e = h.y + h.h, n = Math.max(2, h.n ?? 2)
    rect(m, a, c, b, c + t, z); rect(m, a, e - t, b, e, z); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; rect(m, Math.max(a, x - t / 2), c + t, Math.min(b, x + t / 2), e - t, z) }
    m.box((a + b) / 2, c - .07, .05, b - a + .16, .07, .14, 'n')
  }
  if (bars) { m.look({ tex: PATTERN.bars, pitch: .13, fill: .16, col: 0x5b5c5a, rough: .6, metal: .3 }, BUCKET.CUT); for (const h of holes) if (!h.open) m.quad([h.x, h.y, -.03], [h.x + h.w, h.y, -.03], [h.x + h.w, h.y + h.h, -.03], [h.x, h.y + h.h, -.03]) }
}

/** The outline moved in by d metres. Corners run anticlockwise seen from above, as in the building records. */
export function inset(r: Point[], d: number): Point[] {
  const n = r.length, line = r.map((p, i) => { const q = r[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = (q[0] - p[0]) / l, v = (q[1] - p[1]) / l; return [p[0] + v * d, p[1] - u * d, u, v] })
  return r.map((_, i) => { const a = line[(i + n - 1) % n], b = line[i], k = a[2] * b[3] - a[3] * b[2]; if (Math.abs(k) < 1e-6) return [b[0], b[1]]; const t = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / k; return [a[0] + a[2] * t, a[1] + a[3] * t] })
}

/** Flat roof with a parapet: coping at `y`, floor `down` lower. */
export function roof(m: Mesher, r: Point[], y: number, down: number, wall: Look, floor: Look = slabs, t = .2) {
  const i = inset(r, t), n = r.length; m.look(wall)
  r.forEach((p, k) => { const q = r[(k + 1) % n], a = i[k], b = i[(k + 1) % n]; m.quad([p[0], y, p[1]], [q[0], y, q[1]], [b[0], y, b[1]], [a[0], y, a[1]]) })
  m.wall([...i].reverse(), y - down, y, true); m.look(floor).cap(i, y - down)
}
export const walls = (m: Mesher, r: Point[], y0: number, y1: number, look: Look) => { m.look(look).wall(r, y0, y1, true) }

/** Box that stands turned like its house: middle, size and compass turn of its width. */
export function block(m: Mesher, at: Point, turn: number, y: number, w: number, h: number, d: number, look: Look, top?: Look) {
  m.push().move(at[0], y, at[1]).turn(turn); m.look(look).box(0, 0, 0, w, h, d, top ? 'bt' : 'b'); if (top) m.look(top).box(0, h, 0, w + .3, .14, d + .3, ''); m.pop()
}
export function tank(m: Mesher, at: Point, y: number, r: number, h: number, col = 0x1b1c1d) { m.look({ col, rough: .55, age: .5 }).lathe(at[0], y, at[1], [[r, 0], [r, h * .82], [r * .5, h * .97], [0, h]], 9) }

/** Sheet roof on four corners, each with its own height: a, b along the eave, c, d along the other edge. `t` is the thickness of the edge. */
export function slope(m: Mesher, p: [number, number, number][], look: Look, rim: Look, t = .16) {
  m.look(look).quad(p[0], p[1], p[2], p[3]); const lo = p.map(q => [q[0], q[1] - t, q[2]] as const)
  m.look({ ...look, col: 0x8d8f90 }).quad(lo[3], lo[2], lo[1], lo[0]); m.look(rim); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; m.quad(lo[i], lo[j], p[j], p[i]) }
}
/** Air conditioner, its back at z = 0 in the frame of `on`. */
export function cooler(m: Mesher, x: number, y: number, z = 0) { m.look(white).box(x, y, z + .2, .86, .62, .32, ''); m.look({ col: 0x3b3e40, rough: .7 }); rect(m, x - .34, y + .08, x + .16, y + .54, z + .365) }
/** Sign board without lettering. */
export function board(m: Mesher, x0: number, y0: number, x1: number, y1: number, z: number, look: Look, d = .16) { m.look(look).box((x0 + x1) / 2, y0, z + d / 2, x1 - x0, y1 - y0, d, 'n') }
/** Paved ground before side i of an outline, `d0` metres deep at its left end and `d1` at its right end: as far as the baked footpath. */
export function apron(m: Mesher, g: Ground, r: Point[], i: number, d0: number, d1: number, col: number) {
  const p = r[i], q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = (q[0] - p[0]) / l, v = (q[1] - p[1]) / l, P = (t: number, d: number): Point => [p[0] + u * t - v * d, p[1] + v * t + u * d]
  m.look({ tex: TEX.footpath_tile, col, rough: .88, bump: .4, age: .75 }); drape(m, (x, z) => g.base(x, z), [[[P(0, .02), P(l, .02), P(l, d1), P(0, d0)], [0, 0], [l * .4, 0], [0, -(d0 + d1) * .2]]], .05, false) // the baked ground stands up to 4 cm above the height grid here
}
/** Walls that stop the rider, along an outline. */
export const fence = (s: { addWall(x0: number, z0: number, x1: number, z1: number, lo: number, hi: number): unknown }, r: Point[], lo: number, hi: number) => ring(r, (a, b) => { s.addWall(...a, ...b, lo, hi) })
