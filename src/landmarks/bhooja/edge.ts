import { words, wordsWidth } from '../../build/letters'
import { BUCKET, type Mesher, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { BAY, CANOPY, CLUB } from './club'
import { along, C, CROWN, out, type P, type Tower } from './frame'
import { name } from './name'
import { BEDS, BOARDS, GATE, GATES, gate, LEAVES, panels, WALLS } from './plot'
import { arch, plain, quad, stone, tan, wall } from './kit'
type M = Mesher
const low = (ctx: Ctx, a: P, b: P) => Math.min(ctx.ground.base(a[0], a[1]), ctx.ground.base(b[0], b[1])), high = (ctx: Ctx, a: P, b: P) => Math.max(ctx.ground.base(a[0], a[1]), ctx.ground.base(b[0], b[1]))
export const GOLD = 0xc99a3f, BROWN = 0x3a2620, NAVY = 0x1f2a3a
/** Gateway: four piers, a round arch on each long side and a narrow one on each short side, entablature, attic with the name, flared cornice. */
export function gateway(m: M, ctx: Ctx, g: typeof GATES[number]) {
  const { L, D, pier: w, deep: d } = GATE, y0 = ctx.ground.base(g.o[0], g.o[1]), T = y0 + 7.7, f = y0 - 0.6; m.push()
  along(m, gate(g, -L / 2, 0), gate(g, L / 2, 0), () => {
    stone(m); for (const x of [w / 2, L - w / 2]) for (const z of [-(D - d) / 2, (D - d) / 2]) m.box(x, f, z, w, T - f, d)
    for (const s of [0, 1]) { m.push().move(L / 2, 0, 0).turn(s * 180); m.push().move(-L / 2, 0, 0)
      arch(m, w, L - w, y0 + 6.2, T, 10, { mat: stone, z: D / 2, soffit: d, band: 0.34 }); tan(m); m.box(L / 2, y0 + 6.05, D / 2 + 0.1, 0.6, 1.05, 0.28, 'n'); m.pop(); m.push().turn(180); arch(m, w - L / 2, L / 2 - w, y0 + 6.2, T, 6, { mat: stone, z: d - D / 2 }); m.pop()
      // the narrow arch between front and rear pier
      m.push().turn(90); arch(m, d - D / 2, D / 2 - d, y0 + 5, T, 6, { mat: stone, z: L / 2, soffit: w, band: 0.22 }); m.turn(180); arch(m, d - D / 2, D / 2 - d, y0 + 5, T, 4, { mat: stone, z: w - L / 2 }); m.pop(); m.pop() }
    plain(m, 0xd8ccb4, 0.9); m.quad([0, T - 0.02, -D / 2], [L, T - 0.02, -D / 2], [L, T - 0.02, D / 2], [0, T - 0.02, D / 2])
    tan(m); m.box(L / 2, T, 0, L + 0.5, 0.25, D + 0.5, ''); m.box(L / 2, T + 0.25, 0, L + 0.9, 0.3, D + 0.9, ''); wall(m); m.box(L / 2, T + 0.55, 0, L - 0.2, 2.25, D - 0.2, 'tb'); tan(m); m.box(L / 2, T + 2.8, 0, L + 0.3, 0.35, D + 0.3, 't'); m.box(L / 2, T + 3.15, 0, L + 0.9, 0.6, D + 0.9, '')
  }); m.pop()
}
/** The name on both sides of the attic: read from the road, 25 m away, so it stands with the gateway and not with its fittings. */
export function gatewayName(m: M, ctx: Ctx, g: typeof GATES[number]) {
  const { L, D } = GATE, y0 = ctx.ground.base(g.o[0], g.o[1])
  along(m, gate(g, -L / 2, 0), gate(g, L / 2, 0), () => { for (const s of [0, 1]) { m.push().move(L / 2, 0, 0).turn(s * 180); m.look({ col: BROWN, rough: 0.45, glow: 0.12 }); name(m, 'Bhooja', 0, y0 + 8.85, D / 2 - 0.1, 1.15, 0.12, 4.4, false); m.pop() } })
}
/** What belongs to a gateway from close by: imposts, plinths and panels of the piers, cabin and raised boom (guess: both, as at every gate of this kind). */
export function gatewayClose(m: M, ctx: Ctx, g: typeof GATES[number]) {
  const { L, D, pier: w, deep: d } = GATE, y0 = ctx.ground.base(g.o[0], g.o[1])
  along(m, gate(g, -L / 2, 0), gate(g, L / 2, 0), () => {
    for (const s of [0, 1]) { m.push().move(L / 2, 0, 0).turn(s * 180)
      for (const x of [-(L - w) / 2, (L - w) / 2]) { tan(m); for (const u of [-0.42, 0.34]) quad(m, x + u, x + u + 0.08, y0 + 3.5, y0 + 7.1, D / 2 + 0.03); for (const y of [y0 + 3.5, y0 + 7.02]) quad(m, x - 0.34, x + 0.34, y, y + 0.08, D / 2 + 0.03) } m.pop() }
    for (const x of [w / 2, L - w / 2]) for (const z of [-(D - d) / 2, (D - d) / 2]) { tan(m); m.box(x, y0 + 2.75, z, w + 0.16, 0.32, d + 0.16, ''); stone(m); m.box(x, y0 - 0.6, z, w + 0.24, 1.2, d + 0.24) }
    // cabin on the driver's side of the way in, behind the wall
    const c = gate(g, -L / 2 - 1.7, -1.2), y = ctx.ground.base(c[0], c[1]); wall(m); m.box(-1.7, y - 0.4, -1.2, 1.9, 2.9, 1.9, 'bt'); tan(m); m.box(-1.7, y + 2.5, -1.2, 2.3, 0.16, 2.3, ''); m.glass(0x5b6a70, 0.3, 0.7, 5, { joints: 1 }); m.quad([-2.5, y + 1, -0.23], [-0.9, y + 1, -0.23], [-0.9, y + 2.1, -0.23], [-2.5, y + 2.1, -0.23]).quad([-0.73, y + 1, -0.4], [-0.73, y + 1, -2], [-0.73, y + 2.1, -2], [-0.73, y + 2.1, -0.4])
    plain(m, 0xd9882a, 0.5); m.box(w - 0.4, y0 - 0.1, -D / 2 - 0.5, 0.32, 1.15, 0.32); m.push().move(w - 0.4, y0 + 0.95, -D / 2 - 0.5).roll(80); for (let k = 0; k < 6; k++) { plain(m, k % 2 ? 0xb3261e : 0xe9e9e6, 0.5); m.box(0.5 + k, -0.05, 0, 1, 0.1, 0.06, '') } m.pop()
  })
}
/** Roof sign: words on a lattice frame, set at an angle on the corner block; place and size from the owner's aerial 12 and the photo from the junction, +- 1 m. */
export function sign(m: M, t: Tower, near: boolean) {
  m.push().move(t.at[0], 0, t.at[1]).turn(t.turn); along(m, [23.6, -25.9], [17.4, -39.4], L => {
    const y = CROWN; m.look({ tex: PATTERN.mesh, pitch: 1.28, fill: 2 / 14, col: C.dark, rough: 0.7 }, BUCKET.CUT); quad(m, 0, L, y + 0.4, y + 8, 0)
    if (!near) { m.look({ col: GOLD, rough: 0.5, glow: 0.5 }); quad(m, 1.6, L - 1.6, y + 2.2, y + 4.8, 0.2); return }
    for (let k = 0; k <= 4; k++) { const x = 0.15 + k * (L - 0.3) / 4; plain(m, C.dark, 0.6); m.box(x, y, -0.12, 0.16, 8.1, 0.16, 'b'); m.bar([x, y + 6, -0.2], [x, y, -3], 0.06, 0.06, 4) } m.box(L / 2, y + 5.6, -0.12, L, 0.14, 0.14, 'ew'); m.box(L / 2, y + 0.9, -0.12, L, 0.14, 0.14, 'ew')
    m.look({ col: 0xeeece4, rough: 0.5, glow: 0.7 }); name(m, 'MY HOME', L / 2, y + 6, 0.05, 1.5, 0.2, 9.5); m.look({ col: GOLD, rough: 0.4, metal: 0.4, glow: 0.6 }); name(m, 'Bhooja', L / 2, y + 1.5, 0.05, 3.7, 0.3, 13.6, false)
  }); m.pop()
}
/** The wall round the plot: plastered panels that step down with the ground, cope and pier at every step (photo from the north road). */
export function walls(m: M, ctx: Ctx, i: number, part = 0) {
  const { h } = WALLS[i], half = WALLS[i].p.length >> 1, p = i === 3 ? part ? WALLS[i].p.slice(half) : WALLS[i].p.slice(0, half + 1) : WALLS[i].p; let last: P = p[0]
  const post = (a: P, b: P, top: number) => along(m, a, b, () => { wall(m); m.box(0, ctx.ground.base(a[0], a[1]) - 0.4, 0, 0.46, top - ctx.ground.base(a[0], a[1]) + 0.4, 0.44, 'tb'); tan(m); m.box(0, top, 0, 0.58, 0.12, 0.56, 'b') })
  panels(p, i === 3 ? 8.4 : i ? 5 : 4.2, (a, b) => { const lo = low(ctx, a, b) - 0.4, top = high(ctx, a, b) + h; along(m, b, a, L => { m.look({ tex: TEX.plaster_clean, col: C.back, rough: 0.92, bump: 0.6, age: 0.6 }); m.box(L / 2, lo, 0, L, top - lo, 0.2, 'bewt'); tan(m); m.box(L / 2, top, 0, L, 0.1, 0.34, 'ewb') }); post(a, b, top + 0.22); last = b }); post(last, p[p.length - 2], high(ctx, last, last) + h + 0.22)
}
/** From far off, the wall on the south and west side: eight long panels. With them plan.ts measures from the wall to the rider, not from the towers behind it, and builds the close parts in time. */
export function wallFar(m: M, ctx: Ctx) {
  const { p, h } = WALLS[3], n = p.length - 1; plain(m, C.back, 0.92)
  for (let k = 0; k < 8; k++) { const a = p[Math.round(n * k / 8)], b = p[Math.round(n * (k + 1) / 8)], ya = ctx.ground.base(a[0], a[1]), yb = ctx.ground.base(b[0], b[1]); m.quad([b[0], yb - 0.3, b[1]], [a[0], ya - 0.3, a[1]], [a[0], ya + h, a[1]], [b[0], yb + h, b[1]]) }
}
/** Planters behind the footpath: front wall with its cope and the soil up to the plot wall. */
export function beds(m: M, ctx: Ctx, only: (rubble: boolean) => boolean) {
  for (const { f, b, h, rubble } of BEDS) { if (!only(rubble)) continue
    const g = (p: P) => ctx.ground.base(p[0], p[1]), front = (a: P, c: P) => { const y0 = low(ctx, a, c) - 0.4, top = high(ctx, a, c) + h; along(m, c, a, L => { if (rubble) m.look({ tex: TEX.stone_rubble, col: 0x9c948a, rough: 0.95, bump: 1, age: 0.6 }); else m.look({ tex: TEX.plaster_clean, col: C.back, rough: 0.92, age: 0.55 }); m.box(L / 2, y0, 0, L, top - y0, 0.28, 'btn'); plain(m, rubble ? 0xb3aca0 : 0xc9bb9d, 0.9, 0.5); m.box(L / 2, top, 0, L, 0.08, 0.36, 'b') }) }
    for (let i = 0; i + 1 < f.length; i++) { front(f[i], f[i + 1]); const s = (p: P): [number, number, number] => [p[0], g(p) + h - 0.12, p[1]]; m.look({ tex: TEX.soil_red, col: 0xffffff, rough: 1 }); m.quad(s(f[i]), s(b[i]), s(b[i + 1]), s(f[i + 1]), 0, 0, 2, 5) }
    front(b[0], f[0]); front(f[f.length - 1], b[b.length - 1]) }
}
/** In front of the club: paved drive under the canopy, two closed gates, lattice screens, lamps, name boards. */
export function forecourt(m: M, ctx: Ctx) {
  const K = CLUB, Q = CANOPY, g = (p: P) => ctx.ground.base(p[0], p[1]), w0 = -K.h - 0.05, w1 = -K.h - Q.d - 0.1, U = 14
  const v = (u: number, w: number): [number, number, number] => { const p = out(K as unknown as Tower, u, w); return [p[0], g(p) + 0.02, p[1]] }
  m.look({ tex: TEX.paver_zigzag, col: 0x9d938a, rough: 0.9 }); for (let i = 0; i < 2 * U; i++) for (let j = 0; j < 8; j++) { const a = Q.u - U + i, b = w0 + (w1 - w0) * j / 8, c = w0 + (w1 - w0) * (j + 1) / 8; m.quad(v(a, b), v(a + 1, b), v(a + 1, c), v(a, c), a, b, a + 1, c) }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = Q.u + s * 11.3 - 2.2 + i * 1.1; m.quad(v(a, w1), v(a + 1.1, w1), v(a + 1.1, w1 - 2.1), v(a, w1 - 2.1), a, w1, a + 1.1, w1 - 2.1) }
  for (const [a, b] of LEAVES) { const y = high(ctx, a, b); along(m, b, a, L => { plain(m, C.back, 0.9, 0.5); for (const x of [-0.35, L + 0.35]) { m.box(x, y - 0.6, 0, 0.7, 3, 0.5, 'b') } plain(m, NAVY, 0.45); for (const o of [0, L / 2]) { for (const x of [o + 0.06, o + L / 2 - 0.06]) m.box(x, y + 0.08, 0, 0.08, 2.1, 0.06); for (const z of [0.12, 0.8, 1.3, 2.12]) m.box(o + L / 4, y + z, 0, L / 2 - 0.1, 0.06, 0.05, 'ew'); m.look({ tex: PATTERN.holes, pitch: 0.135, fill: 0.45, col: 0x8d9098, rough: 0.5, metal: 0.4 }, BUCKET.CUT); quad(m, o + 0.1, o + L / 2 - 0.1, y + 0.86, y + 1.3, 0); plain(m, NAVY, 0.45) }
    m.look({ tex: PATTERN.bars, pitch: 0.135, fill: 2 / 14, col: NAVY, rough: 0.5 }, BUCKET.CUT); quad(m, 0.1, L - 0.1, y + 0.18, y + 0.8, 0); quad(m, 0.1, L - 0.1, y + 1.36, y + 2.12, 0) }) }
  // screens at the door, warm light behind them
  m.push().move(K.at[0], 0, K.at[1]).turn(K.turn).move(Q.u, 0, -K.h).turn(180); for (let k = -2; k <= 2; k++) { const p = out(K as unknown as Tower, Q.u - k * BAY, -K.h), y = g(p); m.look({ tex: PATTERN.chain, pitch: 0.32, fill: 4 / 14, col: 0x8b7360, rough: 0.6 }, BUCKET.CUT); quad(m, k * BAY - 1.45, k * BAY + 1.45, y + 0.1, y + 3.3, 0.55); plain(m, 0x4a3a30, 0.6); for (const x of [-1.5, 1.5]) m.box(k * BAY + x, y - 0.2, 0.55, 0.1, 3.6, 0.1); m.box(k * BAY, y + 3.3, 0.55, 3.1, 0.1, 0.1, '')
    m.look({ col: 0xfff0d0, glow: 0.9, rough: 0.5 }); for (const z of [3, 6.5, 9.5]) m.quad([k * BAY * 1.4 - 0.12, Q.lo - 0.36, z + 0.12], [k * BAY * 1.4 - 0.12, Q.lo - 0.36, z - 0.12], [k * BAY * 1.4 + 0.12, Q.lo - 0.36, z - 0.12], [k * BAY * 1.4 + 0.12, Q.lo - 0.36, z + 0.12]) } m.pop()
}
/** Lamps and name boards before the club. */
export function boards(m: M, ctx: Ctx) {
  const g = (p: P) => ctx.ground.base(p[0], p[1])
  // lamp posts with a bent neck at both ends of the planter
  const B = BEDS[1]; for (const [p, s] of [[B.f[0], 1], [B.f[B.f.length - 1], -1]] as const) { const y = g(p) + B.h, x = p[0] + s * 0.4, z = p[1] + 0.35; plain(m, 0x1d1e20, 0.5); m.lathe(x, y - 0.1, z, [[0.13, 0], [0.13, 0.5], [0.055, 0.7], [0.04, 4.6]], 6); m.bar([x, y + 4.5, z], [x + s * 0.3, y + 5, z], 0.035, 0.035, 5); m.bar([x + s * 0.3, y + 5, z], [x + s * 0.62, y + 4.7, z], 0.035, 0.035, 5); m.lathe(x + s * 0.62, y + 4.3, z, [[0.3, 0], [0.28, 0.12], [0.1, 0.32], [0.04, 0.45]], 8); m.look({ col: 0xfff1d6, glow: 0.8, rough: 0.4 }); m.lathe(x + s * 0.62, y + 4, z, [[0, 0], [0.15, 0.1], [0.17, 0.3]], 8) }
  for (const { p, q, text } of BOARDS) { const y = high(ctx, p, q); along(m, p, q, L => { plain(m, BROWN, 0.5); m.box(L / 2, y - 0.4, 0, L, 4.2, 0.4, 'b'); plain(m, 0x8f8578, 0.8); m.box(L / 2, y - 0.4, 0, L + 0.3, 1, 0.6, 'b'); for (const s of [0, 1]) { m.push().move(L / 2, 0, 0).turn(s * 180); m.look({ col: 0xe6cf9a, rough: 0.5, glow: 0.5 }); name(m, text[0], 0, y + 2.7, 0.2, 0.34, 0.03, 1.4); if (text[1]) words(m, text[1], -wordsWidth(text[1], 0.17) / 2, y + 2, 0.2, 0.17, { d: 0.02 }); m.pop() } }) }
}
