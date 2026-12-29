import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { letters } from '../../build/letters'
import { type Gate, high, low } from './gate'
import { type Block, bx, C, DEEP, ROOF, sheet, ST, TOP, type V } from './frame'
/**
 * Open concrete stairs in the slots of the gate walls, read off the 2024 photo of the east gate: a floor landing over one edge of the slot, a long flight in front of the wall,
 * a landing on a beam 2.7 or 1.6 m higher or lower, and a short flight straight into the wall. Left of the opening the short flight comes first, right of it the long one.
 * guess: the gates away from the main road have the same stairs, turned with the building; number of steps (15 and 9).
 */
const RISE = ST / 24, RUN = 0.29, LONG = 15, SHORT = 9, W0 = 1, W1 = 2.15
type At = (a: number, b: number, y: number) => V
const conc = (m: Mesher) => m.look({ tex: TEX.plaster_stained, col: 0xb7b0a2, rough: 0.95, age: 0.65 })
/** Flight of n steps: a = the way up, b = across, 0 to w. */
function flight(m: Mesher, f: At, y0: number, n: number, run: number, w: number, saw: boolean) {
  const o = f(0, 0, 0), dir = (p: V): V => [p[0] - o[0], p[1] - o[1], p[2] - o[2]], A = dir(f(1, 0, 0)), B = dir(f(0, 1, 0)), neg = (v: V): V => [-v[0], -v[1], -v[2]], L = (n - 1) * run, H = n * RISE, s0 = y0 - 0.2, s1 = y0 + H - RISE - 0.2
  sheet(m, [f(0, 0, s0), f(0, w, s0), f(L, w, s1), f(L, 0, s1)], [-A[0] * 0.5, -1, -A[2] * 0.5])
  if (!saw) { sheet(m, [f(0, 0, y0 + RISE), f(0, w, y0 + RISE), f(L, w, y0 + H), f(L, 0, y0 + H)], [0, 1, 0]); for (const b of [0, w]) sheet(m, [f(0, b, s0), f(L, b, s1), f(L, b, y0 + H), f(0, b, y0 + RISE)], b ? B : neg(B)); return }
  for (let k = 0; k < n; k++) {
    const a = k * run, y = y0 + k * RISE; if (k === n - 1) break // the edge of the landing is the last riser
    sheet(m, [f(a, 0, y), f(a, w, y), f(a, w, y + RISE), f(a, 0, y + RISE)], neg(A))
    sheet(m, [f(a, 0, y + RISE), f(a, w, y + RISE), f(a + run, w, y + RISE), f(a + run, 0, y + RISE)], [0, 1, 0]); const u = (q: number) => s0 + (s1 - s0) * q / L
    for (const b of [0, w]) sheet(m, [f(a, b, u(a)), f(a + run, b, u(a + run)), f(a + run, b, y + RISE), f(a, b, y + RISE)], b ? B : neg(B))
  }
}
/** Tube rail along points at floor height: three bars and posts. */
function rail(m: Mesher, p: readonly V[], step = 1.3) {
  for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / step)); for (const h of [0.38, 0.7, 1.02]) m.bar([a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], h > 1 ? 0.03 : 0.02, undefined, 3)
    for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = a[2] + (b[2] - a[2]) * t; m.bar([x, y, z], [x, y + 1.02, z], 0.022, undefined, 3) } }
}
const slot = (y: number) => 20.9 - 0.342 * (TOP - y) // outer edge of the slot, metres from the building's outer corner; it is 6.1 m wide
/** One storey of stairs, from floor F to the next. `first`: the short flight comes first. */
function storey(m: Mesher, g: Gate, s: number, F: number, first: boolean, part: 'mass' | 'steps' | 'rails') {
  const A = slot(F), N = F + ST, X = (o: number) => g.x + g.d * o, Z = (u: number) => s * (g.h - u), P = (u: number, o: number, y: number): V => [X(o), y, Z(u)]
  const slab = (u0: number, u1: number, o0: number, o1: number, y: number, h = 0.2) => bx(m, X(o0), X(o1), y - h, y, Z(u0), Z(u1), '')
  const mid = F + (first ? SHORT : LONG) * RISE, l0 = first ? A - 0.35 : A + 5.66, l1 = first ? A + 1.9 : A + 7.9, f0 = first ? A + 5.96 : A - 0.85, f1 = first ? A + 8.4 : A + 1.6, fl = first ? N : F, start = first ? A + 1.9 : A + 1.6, y0 = first ? mid : F, ue = start + (LONG - 1) * RUN
  if (part !== 'rails') {
    conc(m)
    flight(m, (a, b, y) => P(start + a, W0 + b, y), y0, LONG, RUN, W1 - W0, part === 'steps')
    if (part === 'steps') { if (first) flight(m, (a, b, y) => P(A + 0.3 + b, -1 + a, y), F, SHORT, 0.25, 1.05, true); else flight(m, (a, b, y) => P(A + 6.1 + b, 1 - a, y), mid, SHORT, 0.25, 1.05, true) }
    slab(l0, l1, W0, W1, mid); slab(f0, f1, 0, W1, fl)
    // beams that carry the landings out of the wall
    if (part === 'mass') return
    const e = first ? l0 : l1; slab(first ? e - 0.25 : e, first ? e : e + 0.25, 0, 2.3, mid + 0.12, 0.62); const q = first ? f1 : f0; slab(first ? q : q - 0.22, first ? q + 0.22 : q, 0, 2.2, fl + 0.02, 0.5)
    slab(slot(N) + 0.12, slot(N) + 6, -1.68, 0, N)
    return
  }
  m.look({ col: 0xb9b2a6, rough: 0.6, metal: 0.3 }); const i = 0.05
  rail(m, [P(first ? l0 : f0, W1 - i, first ? mid : F), P(start, W1 - i, y0), P(ue, W1 - i, y0 + LONG * RISE), P(first ? f1 : l1, W1 - i, first ? N : mid)]); rail(m, [P(start, W0 + i, y0), P(ue, W0 + i, y0 + LONG * RISE)])
  rail(m, first ? [P(f1 - i, W1, N), P(f1 - i, 0, N)] : [P(f0 + i, W1, F), P(f0 + i, 0, F)]); rail(m, [P(first ? l0 : l1, W1, mid), P(first ? l0 : l1, W0, mid)]); if (first) rail(m, [P(slot(N) + 1.6, 0, N), P(ue, 0, N)])
}
/** Floors that stairs start from, highest first. */
const floors = (ctx: Ctx, g: Gate, s: number) => { const y = high(ctx, g, s * (g.h - 21), s * (g.h - 12)), o: number[] = []; for (let k = 1; k <= g.b.n; k++) { const F = ROOF - k * ST; if (F > y - 1.2) o.push(F) } return o }
export function stairs(m: Mesher, ctx: Ctx, g: Gate, part: 'mass' | 'steps' | 'rails') {
  for (const s of [1, -1]) { const first = s * g.d > 0, fl = floors(ctx, g, s); for (const F of fl) storey(m, g, s, F, first, part)
    const X = (o: number) => g.x + g.d * o, Z = (u: number) => s * (g.h - u), F = fl[fl.length - 1], A = slot(F)
    if (part === 'steps') { // foot of the stairs, and the box with the door to the roof
      conc(m); bx(m, X(-1.68), X(2.15), low(ctx, g, s * (g.h - 22), s * (g.h - 10)), F, Z(A - 0.85), Z(A + 5.9), '')
      const T = slot(ROOF); bx(m, X(-1), X(-3.2), ROOF, 69, Z(T + 0.15), Z(T + 2), ''); m.look({ col: 0xe9e6de, rough: 0.6 }); bx(m, X(-1), X(-0.96), ROOF, ROOF + 2.05, Z(T + 0.55), Z(T + 1.6), '')
    } }
}
/** Storeys of all stairs of a gate end with their lowest step here; for the walls to hit. */
export const foot = (ctx: Ctx, g: Gate, s: number) => { const l = floors(ctx, g, s), F = l[l.length - 1], A = slot(F); return { z0: s * (g.h - A + 0.85), z1: s * (g.h - A - 8.6), y: F } }
/** CYBER GATEWAY down the narrow sides of the wall to the main road, one letter on a panel, 0.85 m high. */
export function names(m: Mesher, b: Block) {
  const T = 'CYBERGATEWAY', y = [64.45, 63.04, 61.63, 60.22, 58.81, 56.4, 55, 53.55, 52.15, 50.75, 49.35, 47.95]
  for (const s of [0, 180]) { m.push().move(b.x0 - DEEP / 2, 0, 0).turn(s); m.look({ col: C.navy, rough: 0.5, metal: 0.2 }); [...T].forEach((c, i) => letters(m, c, 0, y[i] - 0.425, b.w / 2 - 0.01, 0.85, 0.1, 0.22)); m.pop() }
}
