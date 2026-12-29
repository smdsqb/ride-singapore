import { BUCKET, GLASS, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { words, wordsWidth } from '../../build/letters'
import { G, leaf, line, loft, on, out, rnd, smooth, stretch, type P, type Piece, type Pt, type V } from './frame'
/**
 * What stands between Dallas Centre Road and the podium: clipped hedges, both names in letters, cabins, booms, the portal of gate 9, the stone wall south of it, the folded canopy in the north.
 * Places from the aerial solve (+-2 m, docs/research/landmarks/knowledge-park.md, section C), moved where needed so that every mapped lane stays free. Ground heights are the game's.
 */
const WHITE = { col: 0xe4e5e3, rough: 0.5, age: 0.35 }, GREY = { col: 0x3a3d41, rough: 0.6, age: 0.3 }, RUBBLE = { tex: TEX.stone_rubble, col: 0x999a95, rough: 0.95, age: 0.55 }, BLACK = { tex: TEX.granite_clad, col: 0x24272b, rough: 0.5, age: 0.2 }
/** Middle of the near carriageway (OpenStreetMap), walked south: the road lies on the right hand, the campus on the left. Width 7.2 m. */
export const ROAD = line(smooth([[-493, 757], [-487, 792], [-484, 812], [-481, 828], [-477, 852], [-474, 872], [-468, 907], [-464, 931], [-460, 954]], 2))
const zAt = (z: number) => { let b = 0; for (let i = 1; i < ROAD.p.length; i++) if (Math.abs(ROAD.p[i][1] - z) < Math.abs(ROAD.p[b][1] - z)) b = i; return ROAD.s[b] }
/** Points beside the road from z0 to z1. */
export const beside = (z0: number, z1: number) => stretch(ROAD, zAt(z0), zAt(z1))
const spot = (p: Pt, o: number): P => { const v = out(p, -o, 0); return [v[0], v[2]] }
/** Hedges between footpath and campus, broken at the two gates and the portal; metres from the middle of the road. */
export const HEDGES = [[765, 801], [820, 863], [879, 897], [915, 944]] as const, HEDGE = [7.4, 8.7] as const
/** Name before the drop-off and name on the grass in the north. Left end first, seen from the road. The second one was solved on the photo of the north corner: 24 +-3 m long, 30 m from the camera. */
export const NAME1: readonly [P, P] = [[-468.2, 830.6], [-464.9, 855.4]], NAME2: readonly [P, P] = [[-457.2, 722.4], [-470.4, 742.6]]
export interface Cabin { x: number; z: number; turn: number; w: number; d: number; h: number; green: boolean }
export const CABINS: readonly Cabin[] = [{ x: -468.8, z: 796.6, turn: 98, w: 6, d: 4.4, h: 3.1, green: true }, { x: -476.4, z: 763.6, turn: 98, w: 2.8, d: 2.4, h: 2.7, green: true }, { x: -460.6, z: 879.3, turn: 98, w: 3, d: 2.4, h: 2.7, green: false }]
/** Boom posts either side of the drive in and the drive out. */
export const BOOMS: readonly (readonly [P, P])[] = [[[-471.8, 805.2], [-470.2, 814.8]], [[-459.7, 865.2], [-458.3, 874.8]]]
/** Portal of gate 9: outer corners of its front, seen from the road. The mapped drive runs through its middle. */
export const PORTAL: readonly [P, P] = [[-463.2, 900.2], [-461.4, 912]], DEEP = 17.6, PTOP = 29.2, PSOF = 28.05
/** Stone wall with white pickets behind it, from the portal to the neighbour's service building; metres from the middle of the road. */
export const WALL = [913.2, 944.5, 10.4] as const, wallTop = (z: number) => 29.2 + 1.9 * (z - 913) / 32

const hedge = (m: Mesher, ctx: Ctx, q: readonly Pt[], a: number, b: number, h: number, base = -0.05) => loft(m, q.map(p => { const g = G(ctx, ...spot(p, (a + b) / 2)) + base; return ([[a, 0], [a - 0.05, h * 0.72], [a + 0.22, h], [b - 0.22, h], [b + 0.05, h * 0.72], [b, 0]] as const).map(([o, y]) => out(p, -o, g + y)) }))
const ball = (m: Mesher, x: number, y: number, z: number, r: number, squash = 0.9) => { const o: [number, number][] = []; for (let i = 0; i <= 4; i++) { const t = (i / 4 - 0.5) * Math.PI * 0.96; o.push([Math.cos(t) * r, r * squash * (1 + Math.sin(t))]) } m.lathe(x, y, z, o, 7) }
export const hedges: Piece = (m, ctx, near) => {
  if (!near) return
  for (const [a, b] of HEDGES) { const q = beside(a, b); m.look(leaf(0x4f6b34)); hedge(m, ctx, q, ...HEDGE, 0.78)
    // clipped balls and cloud trees behind it. guess: which one stands where, 4.4 m apart as counted on 30 m
    for (let s = q[0].s + 2, k = 0; s < q[q.length - 1].s - 1; s += 4.4, k++) { const p = stretch(ROAD, s, s + 0.1)[0], [x, z] = spot(p, 10.1), g = G(ctx, x, z), c = rnd(k + a) < 0.35; m.look({ col: 0x5b4a39, rough: 0.9 }).bar([x, g - 0.05, z], [x, g + (c ? 1.7 : 0.5), z], 0.06, 0.05, 4); m.look(leaf(0x46632f)); if (c) { ball(m, x, g + 0.35, z, 0.62, 0.42); ball(m, x + 0.1, g + 1, z, 0.5, 0.42); ball(m, x, g + 1.55, z, 0.36, 0.5) } else ball(m, x, g + 0.35, z, 0.55 + 0.15 * rnd(k + 7)) } }
}
/** White capitals on their wall or on the grass, solid and closed behind; lit at night. */
function name(m: Mesher, [A, B]: readonly [P, P], y: number, w: number, tilt: number) { on(m, A, B, L => { const h = w / wordsWidth('SATTVA KNOWLEDGE PARK', 1, 0.2, 0.16); m.push().move(L / 2, y, 0).roll(tilt); m.look({ col: 0xf1f1ee, rough: 0.45, glow: 0.35, age: 0.2 }); words(m, 'SATTVA KNOWLEDGE PARK', 0, 0, 0, h, { mid: true, d: 0.24, back: true, w: 0.2, gap: 0.16 }); m.pop() }) }
export const names: Piece = (m, ctx, near) => {
  if (!near) return
  { // pierced wall in a planted bed
    const [A, B] = NAME1, ga = G(ctx, ...A), gb = G(ctx, ...B), L0 = Math.hypot(B[0] - A[0], B[1] - A[1]), slope = Math.atan2(gb - ga, L0) * 180 / Math.PI
    on(m, A, B, L => { m.push().move(0, ga, 0).roll(slope); m.look({ col: 0xb9a79c, rough: 0.85, age: 0.35 }).box(L / 2, -0.3, -0.12, L, 0.55, 0.42).box(L / 2, 1.0, -0.12, L, 0.16, 0.42, ''); m.look({ col: 0x3b3431, rough: 0.95 }).box(L / 2, 0.25, -0.12, L - 0.1, 0.75, 0.1)
      m.look({ tex: PATTERN.holes, pitch: 0.3, fill: 0.55, col: 0xb9a79c, rough: 0.85 }, BUCKET.CUT); for (const z of [0.07, -0.31]) { const [a, b] = z > 0 ? [0, L] : [L, 0]; m.quad([a, 0.25, z], [b, 0.25, z], [b, 1, z], [a, 1, z]) }
      m.look({ col: 0xb9a79c, rough: 0.85, age: 0.35 }); for (let i = 0; i <= 8; i++) m.box(i * L / 8, 0.25, -0.12, 0.3, 0.75, 0.44, 'b'); m.pop() })
    name(m, [[A[0], A[1]], [B[0], B[1]]], (ga + gb) / 2 + 1.16, L0 - 0.6, slope)
    m.look(leaf(0x5a7038)); hedge(m, ctx, beside(831, 855), 11.3, 12, 0.45) }
  { // grass hill in the north: 0.7 m of soil under the letters, white pickets towards the road
    const [A, B] = NAME2, n: P = [(A[1] - B[1]) / Math.hypot(A[0] - B[0], A[1] - B[1]), (B[0] - A[0]) / Math.hypot(A[0] - B[0], A[1] - B[1])], at = (t: number, o: number, h: number): V => { const x = A[0] + (B[0] - A[0]) * t + n[0] * o, z = A[1] + (B[1] - A[1]) * t + n[1] * o; return [x, G(ctx, x, z) + h, z] }, T = [-0.1, 0, 0.17, 0.33, 0.5, 0.67, 0.83, 1, 1.1], up = (t: number) => t < 0 || t > 1 ? 0 : 0.7
    m.look({ tex: TEX.lawn, rough: 1 }); loft(m, T.map(t => [at(t, 5, -0.06), at(t, 2.4, up(t) * 0.7 - 0.06), at(t, 0.7, up(t) - 0.06), at(t, -0.8, up(t) - 0.06), at(t, -3.4, -0.06)]))
    const y0 = at(0, 0, 0.6)[1], y1 = at(1, 0, 0.6)[1], L = Math.hypot(B[0] - A[0], B[1] - A[1]); m.look({ col: 0xb4b5b2, rough: 0.8 }); on(m, A, B, () => { m.push().move(L / 2, (y0 + y1) / 2 - 0.35, -0.1).roll(Math.atan2(y1 - y0, L) * 180 / Math.PI).box(0, 0, 0, L, 0.4, 0.34).pop() }); name(m, NAME2, (y0 + y1) / 2 + 0.05, L - 0.4, Math.atan2(y1 - y0, L) * 180 / Math.PI)
    pickets(m, T.slice(1, -1).map(t => at(t, 5.2, 0)), 1.25) }
}
/** Flat white uprights with gaps, both sides seen. */
function pickets(m: Mesher, p: readonly V[], h: number) { for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1]; m.look({ tex: PATTERN.bars, pitch: 0.2, fill: 0.52, col: 0xe9eae8, rough: 0.5 }, BUCKET.CUT).quad([a[0], a[1], a[2]], [b[0], b[1], b[2]], [b[0], b[1] + h, b[2]], [a[0], a[1] + h, a[2]]); m.look(WHITE).bar([a[0], a[1] + h * 0.8, a[2]], [b[0], b[1] + h * 0.8, b[2]], 0.03, 0.03, 4) } }

/** Guard cabins: dark glass between white posts, wide white roof edge, planted top; booms standing open. */
export const cabins: Piece = (m, ctx, near) => {
  for (const c of CABINS) { const g = G(ctx, c.x, c.z); m.push().move(c.x, g, c.z).turn(c.turn)
    m.look(WHITE).box(0, c.h, 0, c.w + 1.1, 0.42, c.d + 1.1, ''); if (c.green) m.look({ tex: TEX.lawn, rough: 1 }).box(0, c.h + 0.42, 0, c.w + 0.5, 0.05, c.d + 0.5); if (!near) { m.look(GREY).box(0, 0, 0, c.w, c.h, c.d, 'tb'); m.pop(); continue }
    m.look({ col: 0x6d7073, rough: 0.8, age: 0.4 }).box(0, -0.3, 0, c.w, 1.15, c.d, 'tb'); m.look(WHITE); for (const e of [-1, 1]) for (const f of [-1, 1]) m.box(e * (c.w / 2 - 0.1), 0.85, f * (c.d / 2 - 0.1), 0.24, c.h - 0.85, 0.24, 'tb')
    m.glass(GLASS.grey[0], 0.35, 0.85, 91, { rooms: ROOMS.lobby, spandrel: 0.02 }).box(0, 0.85, 0, c.w - 0.12, c.h - 0.85, c.d - 0.12, 'tb'); m.look({ col: 0x565b60, rough: 0.5 }).box(c.w * 0.22, 0, c.d / 2, 0.95, 2.1, 0.06, 'b'); m.look({ col: 0xfff0d2, glow: 0.7 }).box(0, c.h - 0.06, 0, c.w * 0.6, 0.05, 0.3, 't'); m.pop() }
  if (!near) return
  for (const [a, b] of BOOMS) for (const [p, q] of [[a, b], [b, a]] as const) { const g = G(ctx, ...p), l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l; m.look({ col: 0xd9a51e, rough: 0.5, age: 0.3 }).push().move(p[0], g, p[1]).turn(8).box(0, 0, 0, 0.36, 1.08, 0.3).pop()
    for (let k = 0; k < 6; k++) { const f = (t: number): V => [p[0] + ux * t * 0.9, g + 1 + t * 3.8, p[1] + uz * t * 0.9]; m.look({ col: k % 2 ? 0xb52a22 : 0xeeeeea, rough: 0.5 }).bar(f(k / 6), f((k + 1) / 6), 0.045, 0.045, 4) } }
}
/** Dark striped paving between the bed and the drop-off, 2 cm over the ground. */
export const stripes: Piece = (m, ctx, near) => {
  if (!near) return; m.look({ tex: TEX.granite_clad, col: 0x4d5054, rough: 0.85, age: 0.4 })
  for (let z = 820; z < 862; z += 3) { const f = (t: number, d: number): V => { const x = -463 + (z - 820) * 0.13 + t * 7.4, w = z + d - t * 1.2; return [x, G(ctx, x, w) + 0.02, w] }; for (let i = 0; i < 6; i++) m.quad(f(i / 6, 1.1), f((i + 1) / 6, 1.1), f((i + 1) / 6, 0), f(i / 6, 0)) }
}
/** Gate 9: black stone frame, the drive runs into the car park behind it; light well and paving on its roof; white totem. */
export const portal: Piece = (m, ctx, near) => {
  const [A, B] = PORTAL, g = G(ctx, A[0], A[1]) - 0.5; on(m, A, B, L => {
    m.look(BLACK); if (!near) { m.box(L / 2, g, -DEEP / 2, L, PTOP - g, DEEP); m.look({ col: 0x101214, rough: 0.9 }).quad([1.6, g, 0.03], [L - 1.6, g, 0.03], [L - 1.6, PSOF, 0.03], [1.6, PSOF, 0.03]); return }
    m.box(L / 2, PSOF, -0.6, L + 0.08, PTOP + 0.35 - PSOF, 1.2, ''); for (const x of [0.78, L - 0.78]) m.box(x, g, -2, 1.64, PSOF - g, 3.92, 'tb')
    m.look(RUBBLE); for (const e of [0, 1]) { const x = e ? L : 0, [a, b] = e ? [0, -DEEP] : [-DEEP, 0]; m.quad([x, g, a], [x, g, b], [x, PTOP, b], [x, PTOP, a], 0, 0, DEEP, PTOP - g) } m.quad([L, g, -DEEP], [0, g, -DEEP], [0, PTOP, -DEEP], [L, PTOP, -DEEP], 0, 0, L, PTOP - g)
    m.look({ col: 0x2d3033, rough: 0.9, age: 0.4 }); for (const e of [0, 1]) { const x = e ? L - 1.6 : 1.6, [a, b] = e ? [-DEEP + 0.6, -4] : [-4, -DEEP + 0.6]; m.quad([x, g, a], [x, g, b], [x, PSOF, b], [x, PSOF, a]) } m.quad([1.6, PSOF, -DEEP + 0.6], [L - 1.6, PSOF, -DEEP + 0.6], [L - 1.6, PSOF, -1.2], [1.6, PSOF, -1.2])
    m.look({ tex: TEX.shutter, col: 0x74797c, rough: 0.5 }).quad([1.6, g, -DEEP + 0.6], [L - 1.6, g, -DEEP + 0.6], [L - 1.6, PSOF, -DEEP + 0.6], [1.6, PSOF, -DEEP + 0.6]); m.look({ col: 0xf4f6ff, glow: 0.9 }); for (const x of [3.6, L - 3.6]) for (let z = -2.5; z > -DEEP + 1; z -= 3) m.box(x, PSOF - 0.06, z, 0.16, 0.05, 1.4, 't')
    m.look({ tex: TEX.granite_clad, col: 0x7d8084, rough: 0.8, age: 0.5 }).quad([0, PTOP, -1.2], [L, PTOP, -1.2], [L, PTOP, -DEEP], [0, PTOP, -DEEP])
    m.look({ tex: PATTERN.holes, pitch: 0.42, fill: 0.5, col: 0xe6e7e4, rough: 0.6 }, BUCKET.CUT).box(L * 0.45, PTOP, -6.4, 2.8, 2, 8, 'tb'); m.look({ col: 0x55595d, rough: 0.9 }).box(L * 0.45, PTOP, -6.4, 2.5, 1.9, 7.7); m.look(WHITE).box(L * 0.45, PTOP + 2, -6.4, 3, 0.12, 8.2, ''); m.look({ col: 0x9fb8ab, rough: 0.15, glow: 0.2 }).quad([L * 0.45 - 1.1, PTOP + 2.14, -2.7], [L * 0.45 + 1.1, PTOP + 2.14, -2.7], [L * 0.45 + 1.1, PTOP + 2.14, -10.1], [L * 0.45 - 1.1, PTOP + 2.14, -10.1])
    // totem
    const t = G(ctx, B[0] - 1, B[1] + 1); m.look({ col: 0xeceded, rough: 0.45, glow: 0.12 }).box(L + 0.75, t - 0.2, 0.7, 1, 3.7, 0.3); m.look({ col: 0x23262a, rough: 0.6 }); words(m, 'GATE', L + 0.75, t + 2.85, 0.86, 0.2, { mid: true }); words(m, '9', L + 0.75, t + 1.95, 0.86, 0.72, { mid: true }); words(m, 'EXIT', L + 0.75, t + 1.5, 0.86, 0.22, { mid: true })
  })
}
/** Stone wall between hedge and terrace, white pickets on it; raised bed north of the portal. */
export const stone: Piece = (m, ctx, near) => {
  const q = beside(WALL[0], WALL[1]).filter((_, i, l) => i % (near ? 2 : 8) === 0 || i === l.length - 1), o = WALL[2]; m.look(RUBBLE); loft(m, q.map(p => [out(p, -o, G(ctx, ...spot(p, o)) - 0.4), out(p, -o, wallTop(p.z)), out(p, -o - 0.5, wallTop(p.z)), out(p, -o - 0.5, G(ctx, ...spot(p, o)) - 0.4)]))
  if (!near) return; pickets(m, q.map(p => out(p, -o - 0.3, wallTop(p.z))), 2.2); m.look(leaf(0x54713a)); loft(m, q.map(p => ([[o + 0.6, -0.3], [o + 0.6, 0.7], [o + 1.5, 0.9], [o + 1.9, -0.3]] as const).map(([d, h]) => out(p, -d, wallTop(p.z) + h))))
  const r = beside(883, 898.6), w = (p: Pt, d: number, h: number) => out(p, -d, G(ctx, ...spot(p, 11)) + h); m.look(RUBBLE); loft(m, r.map(p => [w(p, 11, -0.4), w(p, 11, 1.5), w(p, 11.35, 1.5)])); loft(m, r.map(p => [w(p, 12.25, 1.5), w(p, 12.6, 1.5), w(p, 12.6, -0.4)])); for (const [e, f] of [[r[0], 1], [r[r.length - 1], -1]] as const) { const [a, b] = f > 0 ? [12.6, 11] : [11, 12.6]; m.quad(w(e, a, -0.4), w(e, b, -0.4), w(e, b, 1.5), w(e, a, 1.5)) }
  m.look(leaf(0x5c763a)); loft(m, r.map(p => [w(p, 11.3, 1.4), w(p, 11.25, 2), w(p, 12.35, 2), w(p, 12.3, 1.4)]))
}
/** Folded white canopy over the north gate on three legs of bent tubes. Seen in an aerial view and, behind scaffolding, in the photo of the north corner. guess: the exact folds. */
export const LEGS: readonly P[] = [[-446, 722], [-428.6, 716.4], [-417.4, 713]]
export const canopy: Piece = (m, ctx, near) => {
  const N = 8, A: P = [-453, 725.4], B: P = [-411.5, 711.4]; on(m, A, B, L => { const X = (i: number) => i / N * L, y = (i: number, e: number) => 31.2 + (i % 2 ? 0.8 : 0) + (e === 0 ? 0.55 * (i % 2 ? -1 : 1) : 0) + 0.02 * X(i), w = (i: number) => 3.4 + (i % 2 ? 1 : 0) + (i > 1 && i < N - 1 ? 0.6 : 0), P = (i: number, e: number, d = 0): V => [X(i), y(i, e) - d, e * w(i)]
    for (let i = 0; i < N; i++) for (const e of [-1, 1]) { const a = P(i, 0), b = P(i + 1, 0), c = P(i + 1, e), f = P(i, e); m.look({ tex: TEX.acp_panel, col: (i + (e > 0 ? 1 : 0)) % 2 ? 0xc6cacc : 0xdfe1e1, rough: 0.45, age: 0.35 }); if (e > 0) m.quad(f, c, b, a); else m.quad(a, b, c, f); if (!near) continue
      const D = 0.28, k = (v: V): V => [v[0], v[1] - D, v[2]]; m.look({ col: 0xb7bbbd, rough: 0.6 }); if (e > 0) m.quad(k(a), k(b), k(c), k(f)).quad(k(f), k(c), c, f); else m.quad(k(f), k(c), k(b), k(a)).quad(k(c), k(f), f, c) } })
  m.look(WHITE); for (const [x, z] of LEGS) { const g = G(ctx, x, z) - 0.1; for (let i = 0; i < (near ? 4 : 1); i++) { const a = i * Math.PI / 2 + 0.6, c = Math.cos(a), s = Math.sin(a); if (!near) m.bar([x, g, z], [x, 31, z], 0.4, 0.4, 4); else { m.bar([x + c * 0.3, g, z + s * 0.3], [x + c * 0.22, g + 3, z + s * 0.22], 0.1, 0.09, 5); m.bar([x + c * 0.22, g + 3, z + s * 0.22], [x + c * 1.9, 30.95, z + s * 1.9], 0.09, 0.06, 5) } } }
}
