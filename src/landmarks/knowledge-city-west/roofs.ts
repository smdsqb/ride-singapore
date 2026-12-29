import { BUCKET, PATTERN, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { NOVA, on, ORWELL, TWIN } from './frame'
/**
 * What stands on the roofs of Argus, Orwell and Nova, by eye from the owner's aerial pictures 01, 02, 25 and 26 (looked at for facts only): rows of solar
 * tables along the courts, big solar canopies, cooling towers, screened yards. Places +-2 m; guess: heights, small white boxes, what stands in the yards.
 * Frame of a wall seen from outside: x along it, `d` metres in from it.
 */
type Box = readonly [x0: number, x1: number, d0: number, d1: number]
type V = [number, number, number]
/** Panels on a sloping frame, h0 high at d0 and h1 at d1. `legs`: bays between posts, 0 for a low table with a closed back. */
function panels(m: Mesher, near: boolean, [x0, x1, d0, d1]: Box, y: number, h0: number, h1: number, col: number, legs = 0) {
  const q = (e: number): V[] => [[x0, y + h0 + e, -d0], [x1, y + h0 + e, -d0], [x1, y + h1 + e, -d1], [x0, y + h1 + e, -d1]], t = q(0)
  m.look({ col, rough: 0.3, age: 0.15 }).quad(t[0], t[1], t[2], t[3]); if (!near) return
  const g = q(0.03); m.look({ tex: PATTERN.mesh, pitch: 1.05, fill: 0.07, col: 0xa9b2b8, rough: 0.5 }, BUCKET.CUT).quad(g[0], g[1], g[2], g[3]); m.look({ col: 0x8d9295, rough: 0.6, metal: 0.3 })
  if (!legs) { m.quad([x1, y, -d1], [x0, y, -d1], t[3], t[2]); return }
  const u = q(-0.1); m.quad(u[3], u[2], u[1], u[0]); for (let i = 0; i <= legs; i++) for (const s of [0.06, 0.94]) m.box(x0 + 0.3 + (x1 - x0 - 0.6) * i / legs, y, -(d0 + (d1 - d0) * s), 0.14, h0 + (h1 - h0) * s - 0.12, 0.14, 'tb')
}
/** `n` tables in a row along the wall, from x0 to x1. */
const row = (m: Mesher, near: boolean, n: number, [x0, x1, d0, d1]: Box, y: number, col: number) => { const s = (x1 - x0) / n; if (!near) panels(m, false, [x0, x1, d0, d1], y, 0.5, 1.5, col); else for (let i = 0; i < n; i++) panels(m, true, [x0 + i * s, x0 + (i + 1) * s - 0.9, d0, d1], y, 0.5, 1.5, col) }
const room = (m: Mesher, [x0, x1, d0, d1]: Box, y: number, h: number, col = 0xc4c3bd) => m.look({ tex: TEX.plaster_clean, col, rough: 0.8, age: 0.35 }).box((x0 + x1) / 2, y, -(d0 + d1) / 2, x1 - x0, h, d1 - d0, 'b')
/** Yard behind light screens, open to the sky. */
const yard = (m: Mesher, near: boolean, [x0, x1, d0, d1]: Box, y: number, h: number) => { if (near) for (const w of [[x0, x1, d0, d0 + 0.2], [x0, x1, d1 - 0.2, d1], [x0, x0 + 0.2, d0 + 0.2, d1 - 0.2], [x1 - 0.2, x1, d0 + 0.2, d1 - 0.2]] as const) room(m, w, y, h, 0xb9bcbb) }
/** Cooling towers: a box and a ring with a dark mouth. */
function towers(m: Mesher, near: boolean, x0: number, nx: number, d0: number, nd: number, y: number, col: number) {
  if (!near) { m.look({ col, rough: 0.6, age: 0.3 }).box(x0 + (nx - 1) * 2.3, y, -d0 - (nd - 1) * 2.3, nx * 4.6 - 1, 3, nd * 4.6 - 1, 'b'); return }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nd; j++) { const x = x0 + i * 4.6, d = d0 + j * 4.6; m.look({ col, rough: 0.6, age: 0.3 }).box(x, y, -d, 3.6, 3, 3.6, 'b'); m.look({ col: 0x23282a, rough: 0.8 }).lathe(x, y + 3.02, -d, [[1.35, 0], [0.01, 0.02]], 8) }
}
const GREY = 0x2a3138, BLUE = 0x1f3a5c
export function argusRoof(m: Mesher, near: boolean, y: number) {
  on(m, TWIN[7], TWIN[0], () => { // the block along the back, from the east corner: yard, canopy with a white frame, long yard
    m.look({ col: 0xe6e7e4, rough: 0.6, age: 0.2 }).quad([29.5, y + 4.4, -5.5], [62, y + 4.4, -5.5], [62, y + 5, -24.5], [29.5, y + 5, -24.5]); panels(m, near, [31, 60.5, 6.8, 23.2], y, 4.5, 5.02, GREY, 3)
    yard(m, near, [15.5, 28.8, 6.5, 27], y, 4); yard(m, near, [63, 88, 5, 28], y, 4); towers(m, near, 68, 4, 9, 2, y, 0xbfc4c4); room(m, [66, 85, 20, 25], y, 2.6); room(m, [92, 100, 8, 18], y, 3)
  })
  on(m, TWIN[0], TWIN[1], L => { row(m, near, 9, [L * 0.44, L - 3, 23.4, 30], y, GREY); row(m, near, 4, [L * 0.62, L * 0.62 + 17, 15.5, 21.6], y, GREY); yard(m, near, [L * 0.76, L - 4, 3, 13], y, 1.6); room(m, [L * 0.48, L * 0.48 + 6, 4, 10], y, 2.8) })
  on(m, TWIN[6], TWIN[7], L => { row(m, near, 8, [3, L * 0.55, 24, 30], y, GREY); for (const [a, b] of [[L * 0.2, L * 0.2 + 14], [L * 0.46, L * 0.46 + 8]]) { room(m, [a, b, 5, 13], y, 3.4); panels(m, near, [a + 0.6, b - 0.6, 5.6, 12.4], y + 3.4, 0.3, 0.9, GREY) } room(m, [L * 0.62, L * 0.62 + 5, 4, 9], y, 4.6) })
}
export function orwellRoof(m: Mesher, near: boolean, y: number) {
  on(m, ORWELL[1], ORWELL[2], L => { // the back: two solar canopies with the cooling towers between them, a high white wall towards the court
    panels(m, near, [L * 0.06, L * 0.06 + 23, 8, 25], y, 4, 4.7, GREY, 3); panels(m, near, [L * 0.62, L * 0.62 + 23, 8, 25], y, 4, 4.7, GREY, 3); towers(m, near, L * 0.38, 4, 12.5, 2, y, 0x9fbcb0)
    room(m, [L * 0.05, L * 0.86, 27.2, 27.6], y, 4.4, 0xe4e3de); m.look({ col: 0x8c4b42, rough: 0.8 }).box(L * 0.455, y + 4.4, -27.4, L * 0.81, 0.12, 0.6, 'b'); room(m, [L * 0.9, L * 0.9 + 8, 6, 16], y, 3.2)
  })
  on(m, ORWELL[2], ORWELL[3], L => { row(m, near, 9, [L * 0.38, L - 14, 25, 31], y, BLUE); row(m, near, 4, [L * 0.7, L - 14, 15, 21], y, BLUE); room(m, [L * 0.64, L * 0.64 + 9, 3, 11], y, 2.6) })
  on(m, ORWELL[0], ORWELL[1], L => { row(m, near, 3, [16, 33, 20, 25.5], y, BLUE); row(m, near, 2, [L * 0.52, L * 0.52 + 11, 18, 23.5], y, BLUE); room(m, [L * 0.36, L * 0.36 + 7, 9, 15], y, 2.8) })
}
/** Nova (Goldman Sachs): a field of long solar rows, east to west and so askew to the walls, on the north-east part of the south-east bar. */
export function novaSolar(m: Mesher, near: boolean, y: number) {
  on(m, NOVA[0], NOVA[1], L => { const D0 = 7, D1 = 28.5, run = (D1 - D0) / 0.76 * 0.65; for (let k = 0; k < 14; k++) { const x = 31 + k * 3.9, a: V = [x + run, y + 0.5, -D0], b: V = [x, y + 0.5, -D1]; if (x + run + 2 > L - 3) continue
    const c: V = [b[0] + 2.3, y + 1.3, b[2]], d: V = [a[0] + 2.3, y + 1.3, a[2]]; m.look({ col: GREY, rough: 0.3, age: 0.15 }).quad(a, d, c, b); if (near) m.look({ col: 0x8d9295, rough: 0.6, metal: 0.3 }).quad(d, [d[0], y, d[2]], [c[0], y, c[2]], c) } })
}
