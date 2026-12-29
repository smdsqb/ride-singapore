import { BUCKET, type Mesher, PATTERN } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { words } from '../../build/letters'
import { EAST, type P, sheet, TURN, type V, world } from './frame'
/**
 * Compound wall of coursed stone (2024: behind the garden to the main road, top about 36.3), gates where the ring road of the map meets the three streets, bus stop to the main road.
 * Coordinates are the frame of the eastern building: x to the main road, z to the south.
 * guess: the wall's line on the south and north side, the gates, their cabins and barriers; no picture shows them.
 */
export const WALLS: readonly (readonly P[])[] = [
  [[19.6, 57.6], [18.4, 49], [14.8, 38], [14.8, -42.6]], // to the main road
  [[8.2, 57.6], [-240, 57.6]], // south
  [[14.8, -53.6], [-38.5, -53.6]], [[-50.8, -53.6], [-243, -53.6]], // north
]
/** Mouths: the two ends of the opening, direction outwards, the guard's cabin if there is one, and whether the name stands beside it. */
export interface Mouth { a: P; b: P; out: P; cabin: P | null; name: boolean }
export const MOUTHS: readonly Mouth[] = [
  { a: [14.8, -53.6], b: [14.8, -42.6], out: [1, 0], cabin: [17.4, -39.8], name: true },
  { a: [19.6, 57.6], b: [8.2, 57.6], out: [0, 1], cabin: [5.6, 55], name: true },
  { a: [-50.8, -53.6], b: [-38.5, -53.6], out: [0, -1], cabin: null, name: false },
]
const at = (x: number, z: number) => world(EAST, x, z), G = (ctx: Ctx, x: number, z: number) => { const p = at(x, z); return ctx.ground.base(p[0], p[1]) }
export const CABIN = 1.15
/** Stretches of at most 6 m with a level top, 1.9 m over the higher end. */
export const stretches = (ctx: Ctx) => WALLS.flatMap(w => w.slice(1).flatMap((b, i) => { const a = w[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6); return Array.from({ length: n }, (_, k) => { const p: P = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], q: P = [a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n], g = [G(ctx, ...p), G(ctx, ...q)]; return { p, q, lo: Math.min(...g) - 0.5, hi: Math.max(...g) + 1.9 } }) }))
/** Runs in the frame of the eastern building with world heights. */
const local = (m: Mesher, f: () => void) => { const c = at(0, 0); m.push().move(c[0], 0, c[1]).turn(TURN); f(); m.pop() }
export function wall(m: Mesher, ctx: Ctx, near = true) {
  local(m, () => { for (const { p, q, lo, hi } of stretches(ctx)) {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, t = 0.19, c = (k: P, s: number, y: number, w = t): V => [k[0] - uz * s * w, y, k[1] + ux * s * w]
    m.look({ tex: TEX.stone_rubble, col: 0xa39a86, rough: 1, age: 0.65 }); for (const s of [1, -1]) sheet(m, [c(p, s, lo), c(q, s, lo), c(q, s, hi), c(p, s, hi)], [-uz * s, 0, ux * s], v => [v[0] * ux + v[2] * uz, v[1]], hi)
    for (const [k, e] of [[p, -1], [q, 1]] as const) sheet(m, [c(k, 1, lo), c(k, -1, lo), c(k, -1, hi), c(k, 1, hi)], [ux * e, 0, uz * e], v => [v[0] * uz - v[2] * ux, v[1]], hi)
    m.look({ tex: TEX.concrete, col: 0xaaa495, age: 0.8 }); const w = near ? 0.26 : t, y = near ? hi + 0.07 : hi; sheet(m, [c(p, 1, y, w), c(q, 1, y, w), c(q, -1, y, w), c(p, -1, y, w)], [0, 1, 0]); if (near) for (const s of [1, -1]) { sheet(m, [c(p, s, hi, w), c(q, s, hi, w), c(q, s, y, w), c(p, s, y, w)], [-uz * s, 0, ux * s]); sheet(m, [c(p, s, hi, w), c(q, s, hi, w), c(q, s, hi, t), c(p, s, hi, t)], [0, -1, 0]) }
  } })
}
/** Stone piers, a sliding gate that stands open behind the wall, a raised barrier, the name in plain letters. */
export function mouths(m: Mesher, ctx: Ctx) {
  local(m, () => { for (const { a, b, out, cabin, name } of MOUTHS) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, far = b, d = 1
    for (const p of [a, b]) { const g = G(ctx, ...p); m.look({ tex: TEX.stone_rubble, col: 0xa99f8a, rough: 1, age: 0.5 }).box(p[0], g - 0.5, p[1], 0.8, 3.1, 0.8); m.look({ tex: TEX.concrete, col: 0xbbb5a7, age: 0.7 }).box(p[0], g + 2.6, p[1], 1, 0.14, 1, ''); m.look({ col: 0x2f3236, rough: 0.5 }).box(p[0], g + 2.74, p[1], 0.22, 0.3, 0.22).look({ col: 0xfff1d0, glow: 0.8 }).box(p[0], g + 2.8, p[1], 0.24, 0.16, 0.24, '') }
    // the leaf: upright bars in a frame, drawn back behind the wall
    { const x = far[0] - out[0] * 0.62, z = far[1] - out[1] * 0.62, w = 9.4, q = (t: number, y: number, o = 0): V => [x + ux * d * t - out[0] * o, y, z + uz * d * t - out[1] * o], g0 = G(ctx, x + ux * d * 0.6, z + uz * d * 0.6), g1 = G(ctx, x + ux * d * w, z + uz * d * w), y0 = Math.max(g0, g1) + 0.12, nn: V = [out[0], 0, out[1]]
      m.look({ col: 0x2c3236, rough: 0.55, metal: 0.5 }); for (const y of [y0 + 0.05, y0 + 0.9, y0 + 1.75]) m.bar(q(0.5, y), q(w, y), 0.035, undefined, 4, true); for (const t of [0.5, 0.5 + (w - 0.5) / 2, w]) m.bar(q(t, y0), q(t, y0 + 1.8), 0.035, undefined, 4)
      m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.16, col: 0x2c3236, rough: 0.6 }, BUCKET.CUT); sheet(m, [q(0.5, y0 + 0.05), q(w, y0 + 0.05), q(w, y0 + 1.75), q(0.5, y0 + 1.75)], nn, v => [v[0] * ux + v[2] * uz, v[1]]) }
    if (cabin) {
      // guard's cabin, 2.3 m square, windows on all sides, a slab for a roof; barrier with its arm up
      const [x, z] = cabin, g = Math.max(G(ctx, x - 1, z), G(ctx, x + 1, z)) + 0.12, r = CABIN; m.look({ tex: TEX.plaster_clean, col: 0xd9d5c9, rough: 0.9, age: 0.5 }).box(x, g - 0.7, z, r * 2, 1.65, r * 2); for (const i of [-1, 1]) for (const j of [-1, 1]) m.box(x + i * (r - 0.12), g + 0.95, z + j * (r - 0.12), 0.24, 1.3, 0.24, 'tb')
      m.glass(0x6d7f80, 0.35, 0.8, 3, { rooms: 5, joints: 0, spandrel: 0 }); const e = r - 0.1; m.wall([[x - e, z - e], [x + e, z - e], [x + e, z + e], [x - e, z + e]], g + 0.95, g + 2.25, true, 1 / 1.1, 1 / 1.3)
      m.look({ tex: TEX.plaster_clean, col: 0xd9d5c9, age: 0.5 }).box(x, g + 2.25, z, r * 2, 0.25, r * 2, 't'); m.look({ tex: TEX.concrete, col: 0xb5afa1, age: 0.8 }).box(x, g + 2.5, z, r * 2 + 0.7, 0.14, r * 2 + 0.7, '')
      const k = 1.1, X = b[0] - out[0] * 1.6 - ux * k, Z = b[1] - out[1] * 1.6 - uz * k, y = G(ctx, X, Z); m.look({ col: 0xd9a21c, rough: 0.5 }).box(X, y - 0.1, Z, 0.36, 1.15, 0.36); for (let i = 0; i < 8; i++) { m.look({ col: i % 2 ? 0xeeeeea : 0xc22a20, rough: 0.5 }); m.bar([X - ux * i * 0.07, y + 0.95 + i * 0.6, Z - uz * i * 0.07], [X - ux * (i + 1) * 0.07, y + 0.95 + (i + 1) * 0.6, Z - uz * (i + 1) * 0.07], 0.04, undefined, 4, i === 7) }
    }
    if (name) { // board before the wall beside the opening, seen from the street
      const p = out[0] ? [b[0] + 0.35, b[1] + 7.2] : [b[0] - 4.6, b[1] + 0.35], g = G(ctx, p[0], p[1]); m.push().move(p[0], g, p[1]).turn(out[0] ? -90 : 0); m.look({ tex: TEX.granite_clad, col: 0x3a3b3d, rough: 0.35 }).box(0, 0.5, 0, 4.6, 1.15, 0.2, ''); m.look({ col: 0xd8d6cf, rough: 0.35, metal: 0.6 }); words(m, 'CYBER GATEWAY', 0, 0.88, 0.1, 0.36, { mid: true, w: 0.13, d: 0.03 }); m.pop() }
  } })
}
/**
 * Air-conditioned bus stop and hoarding to the main road (2020 and 2024). Its corner lies on the photo's ray from (-610, -857); a cyclist beside it gives 50 m for the distance.
 * South face 3.2 m, long face 9 m, roof 3 m, hoarding 6.1 by 3.4 m that looks south. The text on the hoarding is ours.
 */
export const STOP = { x: -608.6, z: -907.6, h: 14, w: 3.2, l: 9 }
/** Corners in world metres, from the south-east one round by south-west. */
export const stopRing = (): P[] => { const a = STOP.h * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), q = (u: number, v: number): P => [STOP.x + s * v - c * u, STOP.z - c * v - s * u]; return [q(0, 0), q(STOP.w, 0), q(STOP.w, STOP.l), q(0, STOP.l)] }
export function stop(m: Mesher, ctx: Ctx, near = true) {
  const R = stopRing(), gs = R.map(p => ctx.ground.base(p[0], p[1])), g = Math.max(...gs) + 0.15, lo = Math.min(...gs) - 0.4, { w, l } = STOP, white = () => m.look({ tex: TEX.plaster_clean, col: 0xe4e4e0, rough: 0.8, age: 0.45 })
  // -z runs along the long side, the road is at +x, the south face at +z
  m.push().move(STOP.x, 0, STOP.z).turn(STOP.h); const bx = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, k = 'b') => m.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, k)
  m.look({ tex: TEX.concrete, col: 0xa8a497, age: 0.7 }); bx(-w - 0.5, 0.45, lo, g, -l - 0.3, 0.6)
  if (!near) { white(); bx(-w, 0, g, g + 3, -l, 0, 'bt') } else {
    // road side: piers 0.45 m, big panes between, a door at the south end; south face with an open doorway
    white(); const Z = [0, -0.45, -1.45, -1.85, -4.95, -5.35, -8.55, -9]; for (let i = 0; i < 8; i += 2) bx(-0.3, 0, g, g + 2.35, Z[i + 1], Z[i], 'bt'); for (const [a, b] of [[-4.95, -1.85], [-8.55, -5.35]]) bx(-0.3, 0, g, g + 0.5, a, b, 'bns'); bx(-0.3, 0, g + 2.35, g + 3, -l, 0, 't')
    bx(-w, -0.3, g + 2.35, g + 3, -0.3, 0, 'te'); bx(-0.75, -0.3, g, g + 2.35, -0.3, 0, 'bte'); bx(-w, -2.35, g, g + 2.35, -0.3, 0, 'bt'); bx(-w, -w + 0.2, g, g + 3, -l, -0.3, 'bts'); bx(-w + 0.2, -0.3, g, g + 3, -l, -l + 0.2, 'btew')
    m.look({ tex: TEX.ceramic_tile, col: 0xc9c5ba, rough: 0.4 }); sheet(m, [[-w + 0.2, g + 0.01, -0.02], [-0.02, g + 0.01, -0.02], [-0.02, g + 0.01, -l + 0.2], [-w + 0.2, g + 0.01, -l + 0.2]], [0, 1, 0]); m.look({ tex: TEX.plaster_clean, col: 0xc9a84a, age: 0.3 }); sheet(m, [[-w + 0.215, g + 0.02, -l + 0.22], [-w + 0.215, g + 0.02, -0.32], [-w + 0.215, g + 2.58, -0.32], [-w + 0.215, g + 2.58, -l + 0.22]], [1, 0, 0])
    m.look({ col: 0xe8e6df, rough: 0.8, glow: 0.35 }); sheet(m, [[-w + 0.2, g + 2.6, -0.3], [-0.3, g + 2.6, -0.3], [-0.3, g + 2.6, -l + 0.2], [-w + 0.2, g + 2.6, -l + 0.2]], [0, -1, 0]); m.look({ col: 0x8f9498, rough: 0.35, metal: 0.8 }); bx(-w + 0.35, -w + 0.8, g + 0.42, g + 0.47, -l + 0.6, -0.9, ''); for (const z of [-1.2, -4.6, -8]) bx(-w + 0.5, -w + 0.6, g + 0.01, g + 0.42, z - 0.05, z + 0.05, 'bt')
    m.glass(0x6c8688, 0.4, 1, 9, { rooms: 5, joints: 0, spandrel: 0 }); for (const [a, b, y] of [[-1.85, -4.95, 0.5], [-5.35, -8.55, 0.5], [-0.45, -1.45, 0.02]]) sheet(m, [[-0.12, g + y, a], [-0.12, g + y, b], [-0.12, g + 2.35, b], [-0.12, g + 2.35, a]], [1, 0, 0], v => [v[2] / 3, (v[1] - g) / 2.35])
    m.look({ col: 0x34373b, rough: 0.5 }); m.push().turn(-90); words(m, 'TSIIC-IALA', 4.1, g + 2.74, 0.005, 0.15, { mid: true, d: 0.02 }); words(m, 'CYBER GATEWAY BUS STOP', 4.1, g + 2.47, 0.005, 0.18, { mid: true, d: 0.02 }); m.pop()
  }
  white(); bx(-w - 0.3, 0.3, g + 3, g + 3.2, -l - 0.25, 0.4, '')
  // hoarding on a grey base, looking south
  const c = -w / 2, z = -1.6; m.look({ tex: TEX.corrugated, col: 0x6f7274, rough: 0.7, metal: 0.2, age: 0.5 }); bx(c - 3, c + 3, g + 3.2, g + 4.3, z - 0.35, z, 't'); m.look({ col: 0x6a6d70, rough: 0.55, metal: 0.4 }); bx(c - 3.05, c + 3.05, g + 4.3, g + 7.7, z - 0.4, z + 0.05, '')
  m.look({ col: 0xeceae4, rough: 0.6, glow: 0.3 }); sheet(m, [[c - 2.8, g + 4.55, z + 0.06], [c + 2.8, g + 4.55, z + 0.06], [c + 2.8, g + 7.45, z + 0.06], [c - 2.8, g + 7.45, z + 0.06]], [0, 0, 1])
  if (near) { m.look({ col: 0x2b2e33, rough: 0.7, glow: 0.05 }); words(m, 'THIS SPACE', c, g + 6.35, z + 0.07, 0.62, { mid: true }); words(m, 'TO LET', c, g + 5.15, z + 0.07, 0.85, { mid: true }); m.look({ col: 0x55595c, metal: 0.4, rough: 0.6 }); for (const x of [-2.6, -0.9, 0.9, 2.6]) { m.bar([c + x, g + 3.2, z - 1.9], [c + x, g + 6.6, z - 0.4], 0.05, undefined, 4); m.bar([c + x, g + 7.7, z], [c + x, g + 7.95, z + 0.9], 0.025, undefined, 4); m.box(c + x, g + 7.88, z + 0.95, 0.34, 0.1, 0.2, '') } }
  m.pop()
}
