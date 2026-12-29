import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { type Block, C, courtZ, DEEP, gateZ, glassZ, half, HOLES, holeZ, type P, ROOF, sheet, ST, stairIn, stairOut, TOP, type V, world } from './frame'
/** The gate walls: panelled in off-white, square windows in the wings, a slot with open stairs, and a tall opening on slanted legs under a beam with five round holes. */
export interface Gate { b: Block; /** +1 looks east, -1 west */ d: 1 | -1; x: number; h: number; /** beam flush with the front, or set back */ flush: boolean }
export const gates = (b: Block): Gate[] => [{ b, d: 1, x: b.x0, h: half(b), flush: b.back !== 'east' }, { b, d: -1, x: b.x1, h: half(b), flush: b.back !== 'west' }]
/** Lowest ground under a gate, half a metre down, so that nothing floats on the slope. */
export const low = (ctx: Ctx, g: Gate, z0 = -g.h, z1 = g.h) => { let y = 1e9; for (let i = 0; i <= 8; i++) for (const t of [0, DEEP]) { const p = world(g.b, g.x - g.d * t, z0 + (z1 - z0) * i / 8); y = Math.min(y, ctx.ground.base(p[0], p[1])) } return y - 0.5 }
export const high = (ctx: Ctx, g: Gate, z0: number, z1: number) => { let y = -1e9; for (let i = 0; i <= 4; i++) { const p = world(g.b, g.x, z0 + (z1 - z0) * i / 4); y = Math.max(y, ctx.ground.base(p[0], p[1])) } return y }
export const pt = (g: Gate, t: number, y: number, z: number): V => [g.x - g.d * t, y, z]
/** Panels of 1.42 m: the texture has a joint every 1.2 m across and 2.4 m up. */
export const clad = (m: Mesher) => m.look({ tex: TEX.acp_panel, col: C.clad, rough: 0.95, age: 0.55 })
const flat = (m: Mesher) => m.look({ tex: TEX.plaster_stained, col: 0xb9b3a6, rough: 0.9, age: 0.6 })
const UVF = (q: V): P => [q[2] * 0.845, q[1] * 1.69], UVT = (q: V): P => [q[0] * 0.845, q[1] * 1.69]
type Line = (y: number) => number
/** Stands between two lines of the section, from y0 to y1 (straight lines in between). */
const between = (m: Mesher, g: Gate, t: number, y0: number, y1: number, a: Line, b: Line, s: number, n: number, e = 1e-4) => { if (y1 - y0 < 0.02) return; sheet(m, [pt(g, t, y0, s * a(y0 + e)), pt(g, t, y0, s * b(y0 + e)), pt(g, t, y1, s * b(y1 - e)), pt(g, t, y1, s * a(y1 - e))], [n * g.d, 0, 0], UVF, TOP) }
/** Holes of the wings that stand clear of the ground. */
export const holes = (ground: number) => HOLES.map(([a, b]): P => [Math.max(a, ground + 0.9), b]).filter(([a, b]) => b - a > 1.6)
export function gate(m: Mesher, ctx: Ctx, g: Gate, near = true) {
  const { h } = g, y0 = low(ctx, g), O = (_: number) => h, F = (_: number) => h - 1, out = (y: number) => stairOut(h, y), inn = (y: number) => stairIn(h, y), hole = (y: number) => holeZ(h, y), gl = (y: number) => glassZ(h, y) + 0.1
  for (const s of [1, -1]) {
    const H = holes(high(ctx, g, s * (h - 9), s * h)), cut = [y0, ...H.flatMap(q => q), 50.2, TOP].sort((a, b) => a - b)
    clad(m)
    for (let i = 0; i + 1 < cut.length; i++) { const a = cut[i], b = cut[i + 1], y = (a + b) / 2, open = H.some(q => y > q[0] && y < q[1])
      if (open) { between(m, g, 0, a, b, F, O, s, 1); between(m, g, 0, a, b, out, hole, s, 1) } else between(m, g, 0, a, b, out, O, s, 1) }
    for (const [a, b] of [[y0, 50.2], [50.2, 64.95], [64.95, 66.4], [66.4, TOP]]) between(m, g, 0, a, b, gateZ, inn, s, 1)
    // the fin's narrow side, its back, and the bars between the windows seen from behind
    sheet(m, [pt(g, 0, y0, s * h), pt(g, DEEP, y0, s * h), pt(g, DEEP, TOP, s * h), pt(g, 0, TOP, s * h)], [0, 0, s], UVT, TOP)
    between(m, g, DEEP, y0, TOP, F, O, s, -1)
    const solid: P[] = []; let y = y0; for (const [a, b] of [...H].reverse()) { solid.push([y, a]); y = b } solid.push([y, TOP]); for (const [a, b] of solid) between(m, g, DEEP, a, b, q => Math.min(h - 1, gl(q)), F, s, -1)
    // the windows are 4.6 m deep; behind their inner part stands the end wall of the slab, outside it one looks past the glass
    flat(m)
    for (const [a, b] of H) {
      sheet(m, [pt(g, 0, a, s * hole(a)), pt(g, 0, a, s * (h - 1)), pt(g, DEEP, a, s * (h - 1)), pt(g, DEEP, a, s * hole(a))], [0, 1, 0]); sheet(m, [pt(g, 0, b, s * hole(b)), pt(g, 0, b, s * (h - 1)), pt(g, DEEP, b, s * (h - 1)), pt(g, DEEP, b, s * hole(b))], [0, -1, 0])
      sheet(m, [pt(g, 0, a, s * hole(a)), pt(g, DEEP, a, s * hole(a)), pt(g, DEEP, b, s * hole(b)), pt(g, 0, b, s * hole(b))], [0, 0, s], undefined, b); sheet(m, [pt(g, 0, a, s * (h - 1)), pt(g, DEEP, a, s * (h - 1)), pt(g, DEEP, b, s * (h - 1)), pt(g, 0, b, s * (h - 1))], [0, 0, -s], undefined, b)
    }
    between(m, g, DEEP - 0.02, y0, 50.2, courtZ, gl, s, 1); between(m, g, DEEP - 0.02, 50.2, ROOF + 0.9, courtZ, gl, s, 1)
    // the leg's face towards the opening
    for (const [a, b] of [[y0, 50.2], [50.2, 64.95], [64.95, 66.4], [66.4, TOP]]) sheet(m, [pt(g, 0, a, s * gateZ(a + 1e-4)), pt(g, DEEP, a, s * gateZ(a + 1e-4)), pt(g, DEEP, b, s * gateZ(b - 1e-4)), pt(g, 0, b, s * gateZ(b - 1e-4))], [0, 0, -s], undefined, TOP)
    if (near) { // rounded corners of the windows, small vents in leg and window
      clad(m); for (const [a, b] of H) for (const [y1, e] of [[a, 1], [b, -1]]) { const r = 0.62, z = hole(y1), q = hole(y1 + e * r); let p: V = pt(g, 0.01, y1, s * (z + r)); const c = pt(g, 0.01, y1, s * z); for (let k = 1; k <= 4; k++) { const w = k / 4, n = pt(g, 0.01, y1 + e * r * w * w, s * (z + (q - z) * w * w + r * (1 - w) ** 2)); sheet(m, [c, p, n], [g.d, 0, 0], UVF); p = n } }
      m.look({ col: 0x4c4842, rough: 0.9 }); for (let k = 1; k <= 5; k++) { const y = ROOF - k * ST + 1.35; if (y < y0 + 2.5) continue; const z = gateZ(y) - 0.02, e = gateZ(y + 0.5) - 0.02; sheet(m, [pt(g, 1.9, y, s * z), pt(g, 2.7, y, s * z), pt(g, 2.7, y + 0.5, s * e), pt(g, 1.9, y + 0.5, s * e)], [0, 0, -s]) }
    }
    // slot of the stairs, 1.7 m deep, and the roofs left and right of it
    flat(m); between(m, g, 1.7, y0, TOP, inn, out, s, 1)
    for (const [f, n] of [[out, -s], [inn, s]] as const) sheet(m, [pt(g, 0, y0, s * f(y0)), pt(g, 1.7, y0, s * f(y0)), pt(g, 1.7, TOP, s * f(TOP)), pt(g, 0, TOP, s * f(TOP))], [0, 0, n], undefined, TOP)
    m.look({ tex: TEX.concrete, col: 0x9b968c, age: 0.7 }); for (const [a, b, t] of [[gateZ(TOP), inn(TOP), 0], [inn(TOP), out(TOP), 1.7], [out(TOP), h, 0]]) sheet(m, [pt(g, t, TOP, s * a), pt(g, t, TOP, s * b), pt(g, DEEP, TOP, s * b), pt(g, DEEP, TOP, s * a)], [0, 1, 0])
  }
  beam(m, g, near)
}
/** The beam over the opening: a trough with five round holes in either cheek, a level slab inside that shows as a bar across each hole. */
function beam(m: Mesher, g: Gate, near: boolean) {
  const t0 = g.flush ? 0 : 3.4, t1 = DEEP, y0 = 64.95, y1 = TOP, R = 1.03, Y = 66.4, P = 3.57, w = (y: number) => gateZ(y) - (g.flush ? 0 : -0.02)
  const cheek = (t: number, n: number) => {
    if (!near) { sheet(m, [pt(g, t, y0, -w(y0)), pt(g, t, y0, w(y0)), pt(g, t, y1, 11.5), pt(g, t, y1, -11.5)], [n * g.d, 0, 0], UVF, y1); m.look({ col: 0x34322f }); for (let i = -2; i <= 2; i++) sheet(m, [0, 1, 2, 3, 4, 5, 6, 7].map(k => pt(g, t - n * 0.02, Y + R * Math.sin(k * Math.PI / 4), i * P + R * Math.cos(k * Math.PI / 4))), [n * g.d, 0, 0]); clad(m); return }
    const e = 2.5 * P; for (const s of [1, -1]) sheet(m, [pt(g, t, y0, s * e), pt(g, t, y0, s * w(y0)), pt(g, t, Y, s * 11.5), pt(g, t, y1, s * 11.5), pt(g, t, y1, s * e)], [n * g.d, 0, 0], UVF, y1)
    for (let i = -2; i <= 2; i++) { const N = 20, c = (k: number): P => [Math.cos(k * 2 * Math.PI / N), Math.sin(k * 2 * Math.PI / N)], edge = ([a, b]: P): P => { const q = Math.min(P / 2 / Math.max(Math.abs(a), 1e-6), (b > 0 ? y1 - Y : Y - y0) / Math.max(Math.abs(b), 1e-6)); return [a * q, b * q] }
      for (let k = 0; k < N; k++) { const a = c(k), b = c(k + 1), A = edge(a), B = edge(b), q: V[] = [pt(g, t, Y + a[1] * R, i * P + a[0] * R), pt(g, t, Y + A[1], i * P + A[0])]
        if (Math.abs(Math.abs(A[0]) - P / 2) < 1e-6 !== (Math.abs(Math.abs(B[0]) - P / 2) < 1e-6)) q.push(pt(g, t, Y + (A[1] + B[1] > 0 ? y1 - Y : y0 - Y), i * P + (A[0] + B[0] > 0 ? P / 2 : -P / 2)))
        q.push(pt(g, t, Y + B[1], i * P + B[0]), pt(g, t, Y + b[1] * R, i * P + b[0] * R)); sheet(m, q, [n * g.d, 0, 0], UVF, y1)
        const t2 = t + n * 0.22; sheet(m, [pt(g, t, Y + a[1] * R, i * P + a[0] * R), pt(g, t, Y + b[1] * R, i * P + b[0] * R), pt(g, t2, Y + b[1] * R, i * P + b[0] * R), pt(g, t2, Y + a[1] * R, i * P + a[0] * R)], [0, -a[1] - b[1], -a[0] - b[0]]) } }
  }
  clad(m); cheek(t0, 1); cheek(t1, -1)
  m.look({ tex: TEX.concrete, col: 0x9d988d, age: 0.7 }); sheet(m, [pt(g, t0, y0, -w(y0)), pt(g, t0, y0, w(y0)), pt(g, t1, y0, w(y0)), pt(g, t1, y0, -w(y0))], [0, -1, 0])
  if (!near) { sheet(m, [pt(g, t0, y1, -11.5), pt(g, t0, y1, 11.5), pt(g, t1, y1, 11.5), pt(g, t1, y1, -11.5)], [0, 1, 0]); return }
  m.look({ tex: TEX.concrete, col: 0x8a857b, age: 0.8 }); for (const [y, n] of [[66.42, -1], [66.78, 1]]) sheet(m, [pt(g, t0 + 0.02, y, -11.5), pt(g, t0 + 0.02, y, 11.5), pt(g, t1 - 0.02, y, 11.5), pt(g, t1 - 0.02, y, -11.5)], [0, n, 0])
  clad(m); for (const t of [t0, t1]) for (let i = -2; i <= 2; i++) { const n = t === t0 ? 1 : -1; sheet(m, [pt(g, t + n * 0.03, 66.42, i * P - R), pt(g, t + n * 0.03, 66.42, i * P + R), pt(g, t + n * 0.03, 66.78, i * P + R), pt(g, t + n * 0.03, 66.78, i * P - R)], [n * g.d, 0, 0]) }
}
