// Before the doors: striped forecourt, planters with leafy plants, seats, barriers, bollards, the board of the cab and auto stand (picture 40; photos _50485, _39925, _92326, _20783).
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { letters } from '../../build/letters'
import { NE, SE, SW, along, ground, on, rnd, slab, type P } from './frame'
/** Planters before the east front: from s0 to s1, 9.8 to 12.2 m out. guess: their exact ends. */
export const BEDS: [number, number][] = [[4, 24], [27, 45], [48, 60], [94, 108], [111, 124]], OUT0 = 9.8, OUT1 = 12.2
/** Yellow and black barriers beside the lane before the south front, metres from the west end. */
export const BARS: [number, number][] = [[8, 14], [16, 22], [24, 30], [84, 90], [92, 98], [108, 114], [124, 130], [132, 138]], BAROUT = 8.9
export const BOLLARDS = Array.from({ length: 10 }, (_, i) => 67.5 + i * 2.1), BOUT = 13.2
const e = (ctx: Ctx, s: number, o: number) => ground(ctx, along(SE, NE, s, o)), so = (ctx: Ctx, s: number, o: number) => ground(ctx, along(SW, SE, s, o))
type Q = [number, number]
/** Part of a convex polygon where a·x + b·z >= c. */
const cut = (r: Q[], a: number, b: number, c: number) => { const o: Q[] = []; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length], d = p[0] * a + p[1] * b - c, f = q[0] * a + q[1] * b - c; if (d >= 0) o.push(p); if (d * f < 0) { const t = d / (d - f); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) } } return o }
/** Convex polygon laid `lift` over the ground, cut along the 4 m squares of the height field and both their diagonals, so that no fold of the ground comes through. */
function lay(m: Mesher, ctx: Ctx, poly: Q[], lift: number) {
  const S = 4, X = poly.map(p => p[0]), Z = poly.map(p => p[1])
  for (let x = Math.floor(Math.min(...X) / S) * S; x < Math.max(...X); x += S) for (let z = Math.floor(Math.min(...Z) / S) * S; z < Math.max(...Z); z += S) {
    const c = cut(cut(cut(cut(poly, 1, 0, x), -1, 0, -x - S), 0, 1, z), 0, -1, -z - S); if (c.length < 3) continue
    for (const s of [1, -1]) for (const t of [1, -1]) { const r = cut(cut(c, s, s, s * (x + z + S)), t, -t, t * (x - z)); let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1] } if (Math.abs(a) < 0.01) continue
      const v = (a > 0 ? r.reverse() : r).map(p => m.v(p[0], ground(ctx, p) + lift, p[1], 0, 1, 0, p[0], p[1])); for (let i = 1; i + 1 < v.length; i++) m.tri(v[0], v[i], v[i + 1]) }
  }
}
/** Black and white arrows that point to the doors, laid on the paving, 8 cm up: the drawn ground lies some centimetres over the height field here. */
export function stripes(m: Mesher, ctx: Ctx) {
  const c = 77.1, w = 8.6, st = 1.05, k = 0.75
  for (let i = -7; i < 9; i++) for (const side of [-1, 1]) for (const [d, col] of [[0, 0xe4e4e0], [st / 2, 0x26282b]] as const) {
    const o = 3.6 + i * st + d, r = cut(cut([[0, o], [w, o + w * k], [w, o + w * k + st / 2], [0, o + st / 2]], 0, 1, 3), 0, -1, -12.8); if (r.length < 3) continue
    m.look({ tex: TEX.granite_clad, col, rough: 0.55, age: 0.5 }); lay(m, ctx, r.map(([x, q]): Q => [...along(SE, NE, c + side * x, q)]), 0.08)
  }
}
export function beds(m: Mesher, ctx: Ctx) {
  on(m, SE, NE, () => { for (const [a0, a1] of BEDS) { const n = Math.round((a1 - a0) / 5); for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n, top = Math.max(e(ctx, a, OUT0), e(ctx, b, OUT0)) + 0.55, lo = Math.min(e(ctx, a, OUT1), e(ctx, b, OUT1)) - 0.3
    m.look({ tex: TEX.concrete, col: 0x9b9d9c, age: 0.6 }); slab(m, a, b, lo, top, OUT0, OUT0 + 0.22, 'b'); slab(m, a, b, lo, top, OUT1 - 0.22, OUT1, 'b'); if (i === 0) slab(m, a, a + 0.22, lo, top, OUT0, OUT1, 'b'); if (i === n - 1) slab(m, b - 0.22, b, lo, top, OUT0, OUT1, 'b')
    m.look({ tex: TEX.granite_clad, col: 0x5b5e60, rough: 0.5 }); slab(m, a, b, top, top + 0.06, OUT0 - 0.12, OUT0 + 0.34, ''); m.look({ tex: TEX.soil_red, rough: 1 }); m.quad([a, top - 0.1, OUT1 - 0.2], [b, top - 0.1, OUT1 - 0.2], [b, top - 0.1, OUT0 + 0.2], [a, top - 0.1, OUT0 + 0.2])
    for (let k = 0; k < 7; k++) { const s = a + (b - a) * (k + 0.5) / 7, o = OUT0 + 0.7 + rnd(a * 3 + k) * 1.1, H = 0.7 + rnd(a + k * 5) * 0.6; for (let l = 0; l < 7; l++) { const t = l * 0.9 + rnd(k + a) * 6, c = Math.cos(t), z = Math.sin(t), r = 0.35 + rnd(l + k) * 0.25; m.look({ col: [0x4f7a2a, 0x3f6a24, 0x6d9436, 0x7a3b3a][k % 9 === 8 ? 3 : l % 3], rough: 0.55, age: 0.1 }); const P0: [number, number, number] = [s - z * 0.07, top - 0.1, o + c * 0.07], P1: [number, number, number] = [s + z * 0.07, top - 0.1, o - c * 0.07], M0: [number, number, number] = [s + c * r * 0.7 - z * 0.09, top + H * 0.75, o + z * r * 0.7 + c * 0.09], M1: [number, number, number] = [s + c * r * 0.7 + z * 0.09, top + H * 0.75, o + z * r * 0.7 - c * 0.09], T: [number, number, number] = [s + c * r * 1.7, top + H * 0.8, o + z * r * 1.7]; m.quad(P0, P1, M1, M0).quad(P1, P0, M0, M1).quad(M0, M1, T, T).quad(M1, M0, T, T) } } } } })
}
export function things(m: Mesher, ctx: Ctx) {
  on(m, SE, NE, () => {
    for (const s of BOLLARDS) { const y = e(ctx, s, BOUT); for (let i = 0; i < 4; i++) { m.look({ col: i % 2 ? 0x1d1e20 : 0xe0b21c, rough: 0.6, age: 0.5 }); m.bar([s, y - (i ? 0 : 0.2) + i * 0.24, BOUT], [s, y + (i + 1) * 0.24, BOUT], 0.09, 0.09, 8, i === 3) } }
    for (const s of [72.4, 77.1, 81.8]) { const y = e(ctx, s, 1.2); m.look({ col: 0xc9ccce, rough: 0.4, age: 0.2 }); for (const x of [s - 0.5, s + 0.5]) slab(m, x - 0.06, x + 0.06, y, y + 2.15, 0.9, 1.5, 'b'); slab(m, s - 0.56, s + 0.56, y + 2.15, y + 2.4, 0.9, 1.5, '') } // security arches
    { const s = 65, o = 14, y = e(ctx, s, o); m.look({ col: 0x6d7073, rough: 0.5, metal: 0.4 }); for (const x of [s - 0.6, s + 0.6]) m.bar([x, y - 0.2, o], [x, y + 2.9, o], 0.04, 0.04, 6); m.look({ col: 0x1c4a94, rough: 0.45, glow: 0.3 }); m.box(s, y + 1.3, o, 1.4, 1.6, 0.06, ''); m.look({ col: 0xffffff, rough: 0.5, glow: 0.8 }); for (const [t, d, h] of [['CABS &', 1.25, 0.2], ['AUTOS', 0.95, 0.2], ['STAND', 0.65, 0.2]] as const) letters(m, t, s, y + 1.3 + d, o + 0.035, h, 0, 0.17); m.quad([s - 0.06, y + 1.4, o + 0.036], [s + 0.06, y + 1.4, o + 0.036], [s + 0.06, y + 1.65, o + 0.036], [s - 0.06, y + 1.65, o + 0.036]); m.tri(m.v(s - 0.18, y + 1.65, o + 0.036, 0, 0, 1, 0, 0), m.v(s + 0.18, y + 1.65, o + 0.036, 0, 0, 1, 1, 0), m.v(s, y + 1.85, o + 0.036, 0, 0, 1, 0, 1)) }
  })
  on(m, SW, SE, () => { for (const [a, b] of BARS) { const y0 = so(ctx, a, BAROUT), y1 = so(ctx, b, BAROUT), y = (x: number) => y0 + (y1 - y0) * (x - a) / (b - a); m.look({ col: 0xe0b21c, rough: 0.55, age: 0.5 }); m.bar([a, y0 + 1.15, BAROUT], [b, y1 + 1.15, BAROUT], 0.035, 0.035, 5); m.bar([a, y0 + 0.3, BAROUT], [b, y1 + 0.3, BAROUT], 0.035, 0.035, 5); for (let x = a; x <= b + 0.01; x += 0.25) m.bar([x, y(x) + 0.3, BAROUT], [x, y(x) + 1.15, BAROUT], 0.014, 0.014, 3); m.look({ col: 0x1d1e20, rough: 0.6 }); for (const x of [a, (a + b) / 2, b]) { m.bar([x, y(x), BAROUT], [x, y(x) + 1.18, BAROUT], 0.04, 0.04, 5); slab(m, x - 0.05, x + 0.05, y(x), y(x) + 0.06, BAROUT - 0.4, BAROUT + 0.4, 'b') } } })
}
export const bedWalls = (): [P, P][] => BEDS.flatMap(([a, b]): [P, P][] => { const p = (s: number, o: number) => along(SE, NE, s, o); return [[p(a, OUT0), p(b, OUT0)], [p(a, OUT1), p(b, OUT1)], [p(a, OUT0), p(a, OUT1)], [p(b, OUT0), p(b, OUT1)]] })
