import { BUCKET, GLASS, type GlassOpt, type Mesher, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * The row of offices on the north-east side of the Mindspace flyover. Working frame: x = metres along the road to the south-east, counted from DivyaSree Solitaire's
 * west corner; z = metres from its front line towards the road (v = -z is depth behind that line); y = world height. index.ts moves everything to the landmark's origin.
 */
export type P = readonly [number, number]
export type R = readonly [number, number]
const O: P = [-174.3, 142.5], D: P = [0.7679, 0.6406], TURN = Math.atan2(D[1], D[0]) * 180 / Math.PI
/** Row frame (along, towards the road) to world. */
export const W = (x: number, z: number): P => [O[0] + x * D[0] - z * D[1], O[1] + x * D[1] + z * D[0]]
export const AT = W(-102, -30) as [number, number]
/** Heading of the road (SE) and of somebody who looks at the fronts (NE). */
export const ALONG = 90 + TURN
export const base = (ctx: Ctx, x: number, z: number) => { const p = W(x, z); return ctx.ground.base(p[0], p[1]) }
export const top = (ctx: Ctx, x: number, z: number) => { const p = W(x, z); return ctx.ground.at(p[0], p[1]).y }
export const row = (m: Mesher, f: () => void) => { m.push().move(O[0], 0, O[1]).turn(TURN); f(); m.pop() }
/** Draws on a wall from A (left end, seen from outside) to B, both [x, z] of the row: x runs along it, z comes out, y stays world height. f gets the length. */
export function on(m: Mesher, a: P, b: P, f: (len: number) => void) { m.push().move(a[0], 0, a[1]).turn(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI); f(Math.hypot(b[0] - a[0], b[1] - a[1])); m.pop() }
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }

/** Full model or the plain one for far(). */
export let full = true
export const detail = (b: boolean) => { full = b }
/**
 * Hairlines: mullions, joints, fans, flutes, a few centimetres wide. They come within the last hundred metres only (close). near() leaves them out; for close() the same pieces run again
 * on a Mesher that takes nothing but them, so each line stays written once, beside the wall it belongs to.
 */
let stage: 'near' | 'close' | '' = '', open = true
export const hair = (f: () => void) => { if (!full || stage === 'near') return; const o = open; open = true; try { f() } finally { open = o } }
export const without = (f: () => void) => { stage = 'near'; try { f() } finally { stage = '' } }
export function only(m: Mesher, f: () => void) {
  const q = m as unknown as Record<string, unknown>, names = ['box', 'wall', 'prism', 'cap', 'bar', 'lathe', 'sweep', 'quad', 'tri', 'v'].filter(k => typeof q[k] === 'function')
  for (const k of names) { const g = q[k] as (...a: unknown[]) => unknown; q[k] = (...a: unknown[]) => open ? g.apply(m, a) : k === 'v' ? 0 : m }
  stage = 'close'; open = false; try { f() } finally { stage = ''; open = true; for (const k of names) delete q[k] }
}
/** Massing: how much of a storey is wall, so that one strip of glass can stand for a column of windows. */
let band = 0

export const TEX = { concrete: 20, plaster: 17, stained: 18, old: 19, granite: 22, acp: 23, tile: 24, sheet: 25, shutter: 26, zinc: 28, rubble: 16, paver: 5 } as const
type Paint = (m: Mesher) => void
export const paint = (tex: number, col: number, o: { rough?: number; metal?: number; age?: number; glow?: number; bump?: number } = {}): Paint => m => { m.look({ tex, col, ...o }) }
export const plain = (col: number, rough = 0.6, metal = 0, glow = 0): Paint => m => { m.look({ col, rough, metal, glow }) }
export const STEEL = plain(0x8b8f90, 0.45, 0.7), DARK = plain(0x24272a, 0.5, 0.3), BLACKRAIL = plain(0x17191a, 0.45, 0.5), LAMP = (g = 1) => plain(0xfff1d2, 0.4, 0, g)
export const cut = (m: Mesher, tex: number, pitch: number, fill: number, col: number) => { m.look({ tex, pitch, fill, col, rough: 0.5, metal: 0.4 }, BUCKET.CUT) }
type Kind = keyof typeof GLASS
export const pane = (kind: Kind, seed: number, lit = 0.4, o: GlassOpt = {}): Paint => m => { m.glass(GLASS[kind][0], GLASS[kind][1], lit, seed, band ? { ...o, spandrel: Math.min(0.5, Math.max(o.spandrel ?? 0.2, band)) } : o) }
export const office = { rooms: ROOMS.office, joints: 0, spandrel: 0 } as const

/** Upright quad facing +z, uv in metres that run on over neighbouring pieces. */
export const face = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z = 0) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], x0, y0, x1, y1)
/** Glass quad facing +z: `bays` across, `floors` up. */
export const glaze = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, bays: number, floors = 1, u = 0, v = 0) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], u, v, u + bays, v + floors)
/** Box by its limits. Skip letters: s = towards +z, n, e = +x, w, t, b. */
export const block = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, skip = 'b') => m.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, skip)
/** Level slab over a polygon, with edge and underside. */
export const slab = (m: Mesher, poly: readonly P[], y0: number, y1: number, under = true) => { m.prism(poly, y0, y1); if (under) m.cap(poly, y0, false) }
/** A punched wall in the plane z = 0: openings xs by ys, glass `depth` behind the face, reveals all round. `skip` closes single openings. */
export function holes(m: Mesher, wall: Paint, glass: ((j: number, i: number) => Paint) | null, x0: number, x1: number, y0: number, y1: number, xs: readonly R[], ys: readonly R[], depth = 0.2, skip: (i: number, j: number) => boolean = () => false, bays = 1) {
  wall(m)
  if (!full) { face(m, x0, x1, y0, y1); if (!glass || !xs.length || !ys.length) return
    // few columns: one strip each over all storeys; many: one strip a storey, as high as the glass in it would be if it were spread along the wall
    const h0 = ys[0][0], n = ys.length, p = n > 1 ? (ys[n - 1][0] - h0) / (n - 1) : ys[0][1] - h0, H = ys[0][1] - h0, wide = xs.reduce((s, w) => s + w[1] - w[0], 0), a = xs[0][0], b = xs[xs.length - 1][1]
    if (xs.length <= n) xs.forEach((w, i) => { const js = ys.map((_, j) => j).filter(j => !skip(i, j)); if (!js.length) return; const lo = ys[js[0]], hi = ys[js[js.length - 1]], k = js[js.length - 1] - js[0] + 1; band = n > 1 ? 1 - H / p : 0; glass(js[0], i)(m); band = 0; glaze(m, w[0], w[1], lo[0], k > 1 ? lo[0] + k * p : hi[1], 0.04, bays, k, i * bays) })
    else ys.forEach((h, j) => { if (xs.every((_, i) => skip(i, j))) return; const d = (h[1] - h[0]) * wide / (b - a), c = (h[0] + h[1]) / 2; glass(j, 0)(m); glaze(m, a, b, c - d / 2, c + d / 2, 0.04, Math.round((b - a) / 2), 1, 0, j) })
    return
  }
  let y = y0
  ys.forEach((h, j) => {
    if (h[0] > y) face(m, x0, x1, y, h[0]); y = h[1]; let x = x0
    xs.forEach((w, i) => { if (skip(i, j)) return; if (w[0] > x) face(m, x, w[0], h[0], h[1]); x = w[1] }); if (x < x1) face(m, x, x1, h[0], h[1])
    xs.forEach((w, i) => {
      if (skip(i, j)) return
      m.quad([w[0], h[0], 0], [w[1], h[0], 0], [w[1], h[0], -depth], [w[0], h[0], -depth]).quad([w[0], h[1], -depth], [w[1], h[1], -depth], [w[1], h[1], 0], [w[0], h[1], 0])
      m.quad([w[0], h[0], 0], [w[0], h[0], -depth], [w[0], h[1], -depth], [w[0], h[1], 0]).quad([w[1], h[0], -depth], [w[1], h[0], 0], [w[1], h[1], 0], [w[1], h[1], -depth])
    })
  })
  if (y < y1) face(m, x0, x1, y, y1)
  if (glass) ys.forEach((h, j) => xs.forEach((w, i) => { if (skip(i, j)) return; glass(j, i)(m); glaze(m, w[0], w[1], h[0], h[1], -depth, bays, 1, i * bays, j) }))
}
/** Upright ribs of width w standing d out of z. */
export const ribs = (m: Mesher, xs: readonly number[], y0: number, y1: number, z: number, w = 0.05, d = 0.06) => hair(() => { for (const x of xs) m.box(x, y0, z + d / 2, w, y1 - y0, d, 'nbt') })
/** Level ribs. */
export const rails = (m: Mesher, ys: readonly number[], x0: number, x1: number, z: number, h = 0.05, d = 0.06) => hair(() => { for (const y of ys) block(m, x0, x1, y - h / 2, y + h / 2, z, z + d, 'nwe') })
export const span = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n)
export const rows = (a: number, pitch: number, n: number, h: number): R[] => Array.from({ length: n }, (_, i) => [a + i * pitch, a + i * pitch + h] as const)
/** Condenser of a split AC: box with a dark fan ring on +z. */
export function condenser(m: Mesher, x: number, y: number, z: number, w = 0.9) {
  m.look({ col: 0xc9c7bd, rough: 0.6 }); m.box(x, y, z, w, 0.72, 0.36)
  hair(() => { m.look({ col: 0x2b2d2e, rough: 0.7 }); const c = x + 0.12, n = 8, zz = z + 0.185, r = 0.27, i0 = m.v(c, y + 0.36, zz, 0, 0, 1, 0, 0); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; m.v(c + Math.cos(a) * r, y + 0.36 + Math.sin(a) * r, zz, 0, 0, 1, 0, 0) } for (let i = 1; i <= n; i++) m.tri(i0, i0 + i, i0 + i + 1) })
}
/** Air-cooled chiller: long box on feet with dark fans on top. */
export function chiller(m: Mesher, x: number, y: number, z: number, len: number, w = 2.2, h = 2.2, fans = 5) {
  m.look({ col: 0xb9bcb6, rough: 0.55, metal: 0.2 }); block(m, x, x + len, y + 0.25, y + h, z - w / 2, z + w / 2, ''); m.look({ col: 0x3b3e40, rough: 0.8 }); block(m, x + 0.15, x + len - 0.15, y + 0.6, y + h - 0.35, z - w / 2 - 0.02, z + w / 2 + 0.02, 'tb')
  hair(() => { for (let i = 0; i < fans; i++) for (const s of [-1, 1]) { m.look({ col: 0x9a9d99, rough: 0.6 }); m.lathe(x + (i + 0.5) * len / fans, y + h, z + s * w * 0.24, [[0.5, 0], [0.5, 0.28], [0.44, 0.28]], 9); m.look({ col: 0x222426, rough: 0.8 }); m.lathe(x + (i + 0.5) * len / fans, y + h, z + s * w * 0.24, [[0.44, 0.16], [0, 0.16]], 9) } })
}
/** Rows of tilted solar panels. */
export function solar(m: Mesher, x0: number, x1: number, z0: number, z1: number, y: number, n: number) {
  for (let i = 0; i < n; i++) { const z = z0 + (z1 - z0) * (i + 0.5) / n, d = (z1 - z0) / n * 0.42; m.look({ tex: TEX.tile, col: 0x1c2a45, rough: 0.2, metal: 0.3 }); m.quad([x0, y + 0.35, z + d], [x1, y + 0.35, z + d], [x1, y + 0.85, z - d], [x0, y + 0.85, z - d]); if (full) { STEEL(m); m.quad([x1, y + 0.33, z + d], [x0, y + 0.33, z + d], [x0, y + 0.83, z - d], [x1, y + 0.83, z - d]); for (const x of span(x0 + 0.3, x1 - 0.3, Math.max(1, Math.round((x1 - x0) / 5)))) m.box(x, y, z, 0.06, 0.58, 0.06, 'bt') } }
}
/** Parapet around a roof polygon: an inner and an outer face and a coping. The roof itself lies `up` under the top. */
export function roofed(m: Mesher, poly: readonly P[], yTop: number, up: number, roof: Paint, wall: Paint, t = 0.25) {
  roof(m); m.cap(poly, yTop - up)
  if (!full) return
  let a = 0; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1]
  const q = a < 0 ? poly : [...poly].reverse(), n = q.length, inner = q.map((p, i) => { const b = q[(i + n - 1) % n], c = q[(i + 1) % n], e1 = [p[0] - b[0], p[1] - b[1]], e2 = [c[0] - p[0], c[1] - p[1]], l1 = Math.hypot(e1[0], e1[1]), l2 = Math.hypot(e2[0], e2[1]), n1 = [e1[1] / l1, -e1[0] / l1], n2 = [e2[1] / l2, -e2[0] / l2], k = t / Math.max(0.3, 1 + n1[0] * n2[0] + n1[1] * n2[1]); return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k] as P })
  wall(m)
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; m.wall([inner[j], inner[i]], yTop - up, yTop); m.quad([q[i][0], yTop, q[i][1]], [q[j][0], yTop, q[j][1]], [inner[j][0], yTop, inner[j][1]], [inner[i][0], yTop, inner[i][1]]) }
}
