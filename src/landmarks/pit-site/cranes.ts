import { BUCKET, type Mesher, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { fine, ground } from '../kc-around/frame'
import { CRANES, FLOOR, JIB, TAIL } from './levels'
const PAINT = { col: 0xb9682f, rough: 0.6, metal: 0.25, age: 0.8 }
/** Height of the slewing ring: as measured in the pit, lifted by the difference while the ground is flat (then the frames stand higher as well). */
export const ring = (ctx: Ctx, i: number) => { const c = CRANES[i], g = ground(ctx, [c.x, c.z]); return c.top + Math.max(0, g - FLOOR - 1.5) }
/** Mast: four legs, lacing on every side, concrete foot. */
export function mast(m: Mesher, ctx: Ctx, i: number) {
  const c = CRANES[i], g = ground(ctx, [c.x, c.z]), top = ring(ctx, i), h = 0.95; m.push().move(c.x, 0, c.z).turn(c.h); m.look({ tex: TEX.concrete, col: 0x9a958c, rough: 0.95, age: 0.8 }).box(0, g - 0.6, 0, 5.4, 1.5, 5.4, 'b'); m.look(PAINT)
  if (!fine()) { m.look({ tex: PATTERN.mesh, col: 0xb9682f, pitch: 1.1, fill: 0.2 }, BUCKET.CUT); for (const t of [0, 90]) { m.push().turn(t); m.quad([-h, g, 0], [h, g, 0], [h, top, 0], [-h, top, 0]); m.pop() } m.pop(); return }
  for (const a of [-h, h]) for (const b of [-h, h]) m.box(a, g + 0.8, b, 0.19, top - g - 0.8, 0.19, 'tb'); const n = Math.round((top - g) / 2.3), s = (top - g - 1) / n
  for (let k = 0; k < n; k++) { const y = g + 1 + k * s, q = k % 2 ? 1 : -1; for (let e = 0; e < 4; e++) { m.push().turn(e * 90); m.bar([-q * h, y, h], [q * h, y + s, h], 0.05, 0.05, 3); if (k % 2) m.box(0, y, h, 2 * h, 0.09, 0.09, 'nbew'); m.pop() } } m.pop()
}
/** Everything that turns, round its own axis with the slewing ring at y 0 and the jib towards -z: jib and counter jib of three chords, tower head with ties, counterweights, cab, trolley, hook; red lights at the ends. */
export function head(m: Mesher, hook = 24) {
  m.look(PAINT); m.box(0, -0.4, 0, 2.3, 0.8, 2.3, ''); if (!fine()) { m.box(0, 0.9, (TAIL - JIB) / 2, 0.8, 0.9, JIB + TAIL, ''); m.bar([0, 0, 0], [0, 7.6, 0], 0.4, 0.15, 3); m.look({ tex: TEX.concrete, col: 0x8f8b84 }).box(0, -0.8, TAIL - 1.8, 1.5, 2.4, 3, ''); return }
  for (const x of [-0.65, 0.65]) m.box(x, 0.9, (TAIL - JIB) / 2, 0.14, 0.14, JIB + TAIL, ''); m.box(0, 2.1, -JIB / 2 + 0.6, 0.15, 0.15, JIB - 1.2, '')
  const N = 24, d = JIB / N; for (let k = 0; k < N; k++) { const a = -k * d - 0.4, b = a - d / 2, c = a - d; for (const x of [-0.65, 0.65]) { m.bar([x, 1, a], [0, 2.15, b], 0.04, 0.04, 3); if (k < N - 1) m.bar([0, 2.15, b], [x, 1, c], 0.04, 0.04, 3) } if (k % 2) m.box(0, 0.93, a, 1.3, 0.08, 0.08, 'bew') }
  m.look({ tex: PATTERN.mesh, col: 0x8a7f70, pitch: 0.12, fill: 0.3 }, BUCKET.CUT).quad([-0.6, 1.06, TAIL], [0.6, 1.06, TAIL], [0.6, 1.06, 0.8], [-0.6, 1.06, 0.8]); m.look({ col: 0xb59a3c, rough: 0.6 }); for (const x of [-0.65, 0.65]) m.bar([x, 2, 1], [x, 2, TAIL], 0.03, 0.03, 3)
  m.look(PAINT); for (const x of [-0.6, 0.6]) for (const z of [-0.6, 0.6]) m.bar([x, 0.4, z], [0, 7.8, 0], 0.09, 0.06, 4); m.look({ col: 0x4a4541, rough: 0.5, metal: 0.5 }); for (const [y, z] of [[2.2, -JIB * 0.34], [2.2, -JIB * 0.72], [1.1, TAIL - 1.5]]) m.bar([0, 7.7, 0], [0, y, z], 0.035, 0.035, 3)
  m.look({ tex: TEX.concrete, col: 0x8f8b84, rough: 0.95, age: 0.8 }); for (let k = 0; k < 3; k++) m.box(0, -1.1, TAIL - 0.8 - k * 1.05, 1.6, 2.6, 0.9, '')
  m.look({ tex: TEX.acp_panel, col: 0xe3e0d6, rough: 0.5, age: 0.6 }).box(1.75, -1.9, -1.1, 1.4, 2.2, 1.9, ''); m.look({ col: 0x20282c, rough: 0.15 }).box(1.75, -1.35, -2.07, 1.25, 1.35, 0.05, 's'); m.box(2.46, -1.2, -1.2, 0.04, 1.1, 1.3, 'w')
  m.look({ col: 0x3a3d3f, rough: 0.6, metal: 0.5 }).box(0, 0.6, -JIB * 0.55, 1.2, 0.35, 1.5, ''); for (const x of [-0.2, 0.2]) m.bar([x, 0.6, -JIB * 0.55], [x * 0.5, -hook, -JIB * 0.55], 0.025, 0.025, 3); m.look({ col: 0xc9a227, rough: 0.6 }).box(0, -hook - 0.9, -JIB * 0.55, 0.55, 0.9, 0.4, '')
  m.look({ col: 0xff2a1a, glow: 1 }); for (const [y, z] of [[7.8, 0], [2.25, -JIB + 1], [1.2, TAIL]]) m.box(0, y, z, 0.3, 0.32, 0.3, 'b')
}
export const crane = (i: number) => (m: Mesher, ctx: Ctx) => mast(m, ctx, i)
export const still = (i: number) => (m: Mesher, ctx: Ctx) => { const c = CRANES[i]; m.push().move(c.x, ring(ctx, i), c.z).turn(c.h); head(m); m.pop() }
