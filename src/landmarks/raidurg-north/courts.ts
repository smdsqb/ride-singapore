// Grounds of TCS Deccan Park: two tennis courts end to end on one red field, a blue court beside them, the walk between, a white hut, the paved apron before
// the way in, bare earth at the bend of the lane, boulders. Read in the owner's aerial 19 (numbers only), camera solved on ten corners of IKEA and the solar roofs;
// all of it was then moved 4.4 m to the west, so that the blue court ends where the mapped lane begins (-438 at z -623). Good to about 5 m.
// Courts and lines have the size of the rule book: 23.77 x 10.97 m, field 18.3 m wide. guess: fence, lamps, size of the hut and the boulders.
import { BUCKET, PATTERN, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { curb, pave, steps, stripe } from '../ikea/pave'
import { rnd } from '../mindspace/kit'
import { G, type Draw, type P } from './site'
const T = 15.2 * Math.PI / 180, SN = Math.sin(T), CS = Math.cos(T)
/** Point of the field: a metres across (to the east), b along it (to the south), from a centre. */
const at = (c: P) => (a: number, b: number): P => [c[0] + a * CS - b * SN, c[1] + a * SN + b * CS]
export const RED: P = [-463.6, -635.3], BLUE: P = [-444.3, -623], HALF = [9.15, 30.5] as const, BHALF = [5.4, 16.4] as const, NETS = [-15.1, 15.1] as const
const rect = (c: P, w: number, l: number): P[] => { const q = at(c); return [q(-w, -l), q(w, -l), q(w, l), q(-w, l)] }
/** Fence round the red field; open for 1.6 m at the walk, between the courts. */
export const NETTING: readonly P[] = (() => { const q = at(RED), [w, l] = HALF; return [q(w, 0.8), q(w, l), q(-w, l), q(-w, -l), q(w, -l), q(w, -0.8)] })(), NET_H = 3
export const HUT: readonly P[] = (() => { const q = at([-474.4, -596]); return [q(-3, -2.4), q(3, -2.4), q(3, 2.4), q(-3, 2.4)] })()
/** Boulders: x, z, radius, height. */
export const STONES: readonly (readonly [number, number, number, number])[] = [[-567, -578, 3.1, 2.4], [-562.4, -575.6, 2, 1.7], [-571.4, -580.4, 1.7, 1.2], [-564.8, -582.2, 1.3, 1], [-559.2, -579, 0.9, 0.8]]
const APRON: readonly P[] = [[-572.5, -663], [-559, -652.6], [-556.4, -647], [-560.6, -644.4], [-566.4, -644.4], [-576.5, -656.4]], EARTH: readonly P[] = [[-489, -668], [-482.5, -662], [-485, -651], [-495, -643.6], [-506, -641.6], [-502.6, -647], [-494.6, -654]]
const coat = (m: Mesher, col: number) => m.look({ tex: TEX.plaster_stained, col, rough: 0.9, age: 0.6 }), line = (m: Mesher) => m.look({ col: 0xe9e8e0, rough: 0.85, age: 0.7 })
const field: Draw = (m, ctx) => { const g = G(ctx); coat(m, 0x7e3f38); pave(m, g, rect(RED, ...HALF), 0.07, 15.2); coat(m, 0x56734f); for (const b of NETS) pave(m, g, rect(at(RED)(0, b), 5.485, 11.885), 0.085, 15.2); coat(m, 0x1d4490); pave(m, g, rect(BLUE, ...BHALF), 0.075, 15.2)
  m.look({ tex: TEX.concrete_road, col: 0x9b9890, rough: 0.9, age: 0.6 }); const q = at(RED); pave(m, g, [q(9.4, -31), q(11.9, -31), q(11.9, 33), q(9.4, 33)], 0.06, 15.2); pave(m, g, APRON, 0.06, 45); m.look({ tex: TEX.soil_red, col: 0x96694a, rough: 0.97 }); pave(m, g, EARTH, 0.06) }
const lines: Draw = (m, ctx, near) => { if (!near) return; const g = G(ctx); line(m)
  for (const b of NETS) { const q = at(at(RED)(0, b)), s = (a0: number, b0: number, a1: number, b1: number, w = 0.06) => stripe(m, g, q(a0, b0), q(a1, b1), w, 0.1); for (const e of [-1, 1]) { s(-5.485, e * 11.885, 5.485, e * 11.885, 0.1); s(e * 5.46, -11.885, e * 5.46, 11.885); s(e * 4.115, -11.885, e * 4.115, 11.885); s(-4.115, e * 6.4, 4.115, e * 6.4); s(0, e * 11.7, 0, e * 11.5) } s(0, -6.4, 0, 6.4) }
  const q = at(BLUE), [w, l] = [BHALF[0] - 0.5, BHALF[1] - 0.8]; for (const e of [-1, 1]) { stripe(m, g, q(-w, e * l), q(w, e * l), 0.06, 0.09); stripe(m, g, q(e * w, -l), q(e * w, l), 0.06, 0.09) } stripe(m, g, q(-w, 0), q(w, 0), 0.06, 0.09) }
const nets: Draw = (m, ctx, near) => { if (!near) return; const g = G(ctx); for (const b of NETS) { const q = at(at(RED)(0, b)), A = q(-6.4, 0), B = q(6.4, 0), M = q(0, 0), y = (p: P) => g(...p) + 0.04; m.look({ col: 0x2f4a3a, rough: 0.5, metal: 0.2 }); for (const p of [A, B]) m.lathe(p[0], y(p) - 0.3, p[1], [[0.045, 0], [0.045, 1.4], [0, 1.42]], 7)
  for (const [p, r, hp, hr] of [[A, M, 1.07, 0.914], [M, B, 0.914, 1.07]] as const) { m.look({ tex: PATTERN.mesh, pitch: 0.06, fill: 0.16, col: 0x22262a, rough: 0.8 }, BUCKET.CUT); m.quad([p[0], y(p) + 0.03, p[1]], [r[0], y(r) + 0.03, r[1]], [r[0], y(r) + hr, r[1]], [p[0], y(p) + hp, p[1]]); m.look({ col: 0xf0efe8, rough: 0.8 }).bar([p[0], y(p) + hp, p[1]], [r[0], y(r) + hr, r[1]], 0.03, 0.03, 4) } } }
const fence: Draw = (m, ctx, near) => { if (!near) return; const g = G(ctx), p = steps(NETTING, 5.1), y = (q: P) => g(...q); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[i + 1]; m.look({ col: 0x3e5a48, rough: 0.55, metal: 0.2, age: 0.4 }).box(a[0], y(a) - 0.4, a[1], 0.07, NET_H + 0.45, 0.07, 'b'); if (!b) continue
  m.bar([a[0], y(a) + NET_H, a[1]], [b[0], y(b) + NET_H, b[1]], 0.025, 0.025, 4).bar([a[0], y(a) + 0.12, a[1]], [b[0], y(b) + 0.12, b[1]], 0.02, 0.02, 4); m.look({ tex: PATTERN.chain, pitch: 0.055, fill: 0.1, col: 0x4d6a57, rough: 0.55, metal: 0.4 }, BUCKET.CUT).quad([a[0], y(a) + 0.08, a[1]], [b[0], y(b) + 0.08, b[1]], [b[0], y(b) + NET_H, b[1]], [a[0], y(a) + NET_H, a[1]]) }
  m.look({ tex: TEX.concrete, col: 0xc9c6bc, rough: 0.9, age: 0.6 }); curb(m, g, NETTING, 0.18, 0.12, 5.1, () => { }); curb(m, g, [...rect(BLUE, ...BHALF), rect(BLUE, ...BHALF)[0]], 0.15, 0.08, 5, () => { }) }
const hut: Draw = (m, ctx) => { const g = G(ctx), y = Math.min(...HUT.map(p => g(...p))), c = at([-474.4, -596])(0, 0); m.push().move(c[0], y, c[1]).turn(15.2); m.look({ tex: TEX.plaster_stained, col: 0xe2e0d6, rough: 0.88, age: 0.7 }).box(0, -0.5, 0, 6, 3.4, 4.8, 'b'); m.look({ tex: TEX.concrete, col: 0xb9b6ac, rough: 0.9, age: 0.7 }).box(0, 2.9, 0, 6.7, 0.16, 5.5, '')
  m.look({ tex: TEX.shutter, col: 0x5c6f7a, rough: 0.6, age: 0.4 }).box(3.01, 0.05, 0.9, 0.05, 2.1, 1, 'w'); m.look({ col: 0x2b3238, rough: 0.25 }).box(3.01, 1, -1.3, 0.04, 1, 1.2, 'w').box(0.6, 1, -2.41, 1.4, 1, 0.04, 's'); m.pop() }
const stones: Draw = (m, ctx, near) => { const g = G(ctx); m.look({ tex: TEX.granite_rock, tri: true, col: 0xa08a74, rough: 0.95, age: 0.3 }); for (const [x, z, r, h] of STONES) { const k = rnd(x * 3 + z), n = near ? 9 : 5; m.push().move(x, g(x, z), z).turn(k * 360).lathe(0, -0.6, 0, [[r * 0.94, 0], [r, 0.6 + h * 0.22], [r * 0.9, 0.6 + h * 0.55], [r * 0.58, 0.6 + h * 0.88], [0, 0.6 + h]], n).pop() } }
export const courtDraw: readonly (readonly [string, Draw])[] = [['court fields', field], ['court lines', lines], ['court nets', nets], ['court fence', fence], ['court hut', hut], ['boulders', stones]] as const
