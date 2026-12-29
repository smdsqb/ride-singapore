// Asian Sun City: three groups of 24 storeys. Plans, bays, roof level and storey height (2.9 m) solved from the owner's pictures 37 and 40 with the mall's outline and the mapped roads, +-3 m; the west sides are not seen in any picture.
import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { fine, on, type P, q, slab } from '../kc-around/frame'
import { ac, punched, room, rows, tank } from '../kc-around/kit'
import { type Edge, row } from './rows'
export const FH = 2.9, TOP = 102.5
const WHITE = 0xdddcda, BEIGE = 0x9d9083, BROWN = 0x8d8074, GREY = 0x9b9995
export interface Tower { ring: P[]; edges: Edge[]; /** lowest ground less 0.6 */ foot: number; /** floor of the first storey over the ground floor */ y0: number; n: number; /** middle of each roof house, its size and turn */ heads: readonly (readonly [number, number, number, number])[]; /** fronts with this x or less are away from the road and simpler */ back: number }
const tower = (r: ReturnType<typeof row>, foot: number, n: number, back: number, heads: Tower['heads']): Tower => ({ ...r, foot, n, y0: TOP - n * FH, heads, back })
const E = -2173.5, W = -2204.5
export const SOUTH = tower(row([
  [E, -2081, E, -2093.5], [E, -2102, E, -2117], [E, -2119.5, E, -2135], [E, -2145, E, -2158.5], [E, -2161, E, -2174.5], [E, -2177, E, -2190], [E, -2192.5, E, -2203.5],
  [E - 1, -2204.5, -2187.5, -2204.5], [-2190.5, -2204.5, W + 1, -2204.5], // guess: north and south ends
  [W, -2203.5, W, -2192.5], [W, -2190, W, -2177], [W, -2174.5, W, -2161], [W, -2158.5, W, -2145], [W, -2135, W, -2119.5], [W, -2117, W, -2102], [W, -2093.5, W, -2081], // guess: west side like the east side
  [W + 1, -2080, -2190.5, -2080], [-2187.5, -2080, E - 1, -2080]], 3.6), 33, 22, -2200, [[-2186, -2098, 9, 7], [-2191, -2127, 8, 10], [-2186, -2140, 10, 8], [-2190, -2168, 8, 9], [-2187, -2184, 9, 6]])
export const MIDDLE = tower(row([
  [-2174, -2229, -2174, -2248], [-2175, -2249, -2188, -2249], [-2191, -2249, -2204, -2249], [-2207, -2249, -2219, -2249], [-2220, -2248, -2220, -2229], [-2219, -2228, -2207, -2228], [-2204, -2228, -2191, -2228], [-2188, -2228, -2175, -2228]], 2.6), 32, 23, -2219, [[-2189, -2239, 9, 6], [-2207, -2238, 7, 6]])
const NW = -2221.5
export const NORTH = tower(row([
  [-2195, -2271, -2195, -2286], [-2200, -2289, -2200, -2302.5], [-2200, -2305, -2200, -2319], [-2200, -2322, -2200, -2336], [-2196.5, -2339, -2196.5, -2352], [-2193, -2356, -2186, -2366], [-2182, -2371, -2168.5, -2371], [-2166, -2371, -2157, -2371], [-2156, -2372, -2156, -2396, 'wide'],
  [-2157, -2397, -2170, -2397], [-2172.5, -2397, -2186, -2397], [-2188.5, -2397, -2202, -2397], [-2207.5, -2393.5, -2214.5, -2382], [-2217, -2378.5, NW, -2368], // guess: north and west sides like the seen ones
  [NW, -2365, NW, -2352], [NW, -2349.5, NW, -2336], [NW, -2333.5, NW, -2320], [NW, -2317.5, NW, -2304], [NW, -2301.5, NW, -2288], [NW, -2285.5, NW, -2271], [-2220.5, -2270, -2210, -2270], [-2207, -2270, -2196, -2270]], 3), 31, 23, -2207, [[-2209, -2283, 8, 7], [-2211, -2312, 8, 14], [-2210, -2333, 9, 8], [-2206, -2362, 12, 8], [-2183, -2385, 16, 7]])
const white = (m: Mesher) => { m.look({ tex: 18, col: WHITE, rough: 0.88, age: 0.6 }) }
/** Upright strip of wall in its paints: beige foot, white, brown field in the uppermost seven or in seven middle storeys. */
function strip(m: Mesher, t: Tower, x0: number, x1: number, mode: number) {
  const b = t.y0 + 5 * FH, y1 = TOP + 1.1, cut: (readonly [number, number, number])[] = mode === 1 ? [[t.foot, b, BEIGE], [b, TOP - 7 * FH, WHITE], [TOP - 7 * FH, y1, BROWN]] : mode === 2 ? [[t.foot, b, BEIGE], [b, t.y0 + 8 * FH, WHITE], [t.y0 + 8 * FH, t.y0 + 14 * FH, BROWN], [t.y0 + 14 * FH, y1, WHITE]] : [[t.foot, b, BEIGE], [b, y1, WHITE]]
  for (const [a, c, col] of cut) { m.look({ tex: 18, col, rough: 0.88, age: 0.6 }); q(m, x0, x1, a, c, 0, x0, a) }
}
const glaze = (m: Mesher, seed: number) => m.glass(0x20272b, 0.35, 0.45, seed, { spandrel: 0, rooms: ROOMS.flat, joints: 0 })
/** Column of small windows: real reveals in the five storeys a rider looks at, hoods up to the twelfth, panes above. */
function windows(m: Mesher, t: Tower, a: number, b: number, seed: number, plain: boolean) {
  glaze(m, seed); if (!fine()) return
  for (let k = plain ? 0 : 5; k < t.n; k++) { const y = t.y0 + k * FH + 1; q(m, a, b, y, y + 1.2, 0.02, seed % 7 + 0.1, k + 0.15, seed % 7 + 0.6, k + 0.8) }
  if (!plain) { m.look({ tex: 18, col: 0xc9c6c0, rough: 0.88, age: 0.8 }); for (let k = 5; k < 10; k++) { const y = t.y0 + k * FH + 2.25; slab(m, a - 0.1, b + 0.1, y, y + 0.09, 0, 0.4, 'new') } }
}
/** One column of deep balconies from xa to xb: dark rooms behind, a white slab with its parapet at every floor. */
function balconies(m: Mesher, t: Tower, xa: number, xb: number, d: number, seed: number, plain = false) {
  const y0 = t.y0, y1 = TOP; m.glass(0x1c2225, 0.3, 0.5, seed, { spandrel: 0.22, rooms: ROOMS.flat, joints: 1 }); q(m, xa, xb, y0, y1, fine() ? -d : 0.03, 0, 0, Math.max(1, Math.round((xb - xa) / 1.7)), t.n)
  if (!fine()) return
  m.look({ tex: 18, col: 0xa9a59f, rough: 0.9, age: 0.7 }); m.quad([xa, y0, 0], [xa, y0, -d], [xa, y1, -d], [xa, y1, 0]); m.quad([xb, y0, -d], [xb, y0, 0], [xb, y1, 0], [xb, y1, -d]); m.quad([xa, y1, -d], [xb, y1, -d], [xb, y1, 0], [xa, y1, 0])
  m.look({ tex: 18, col: 0xe2e1de, rough: 0.86, age: 0.7 }); for (let k = 0; k < t.n; k++) { const y = y0 + k * FH; m.quad([xa, y - 0.14, -d], [xb, y - 0.14, -d], [xb, y - 0.14, 0.12], [xa, y - 0.14, 0.12]); q(m, xa, xb, y - 0.14, y + 0.42, 0.12, 0, y); m.quad([xa, y + 0.42, 0.12], [xb, y + 0.42, 0.12], [xb, y + 0.42, 0], [xa, y + 0.42, 0]) }
  if (!plain) { m.look({ col: 0x3a3e40, rough: 0.5, metal: 0.5 }); for (let k = 0; k < t.n; k++) slab(m, xa, xb, t.y0 + k * FH + 1, t.y0 + k * FH + 1.05, 0.04, 0.08, 'newb') }
}
export function wall(m: Mesher, t: Tower, e: Edge, i: number) {
  const seed = i * 13 + Math.round(-t.foot * 7 + 300), away = Math.min(e.a[0], e.b[0]) <= t.back
  on(m, e.a, e.b, L => {
    if (e.kind === 'back') { // recess: service shaft with pipes; a wide one is the stair tower with fields of brown and white
      m.look({ tex: 18, col: GREY, rough: 0.9, age: 0.9 }); q(m, 0, L, t.foot, TOP + 1.1, 0); if (!fine()) return
      if (L > 6) { for (let k = 0; k < t.n; k++) { const a = L * (0.12 + 0.5 * ((k * 5 + i) % 3) / 3); m.look({ tex: 18, col: k % 2 ? BROWN : WHITE, rough: 0.88, age: 0.6 }); slab(m, a, a + L * 0.38, t.y0 + k * FH + 0.3, t.y0 + k * FH + FH, 0, 0.25, 'n') } return }
      if (!away) { m.look({ col: 0xbdbab2, rough: 0.6, age: 0.8 }); for (const x of [0.3, 0.55]) m.bar([L * x, t.foot, 0.14], [L * x, TOP, 0.14], 0.07, 0.07, 4) } return
    }
    if (e.kind === 'side') { strip(m, t, 0, L, 0); if (L > 2.4 && !away) windows(m, t, L / 2 - 0.4, L / 2 + 0.4, seed, true); return }
    const wide = e.kind === 'wide', mode = away || wide ? 0 : [1, 0, 1, 2][e.n % 4], xa = wide ? 1.6 : L * 0.42, xb = wide ? L - 1.6 : L * 0.42 + Math.min(3.6, L * 0.27), xs: P[] = wide ? [] : [[L * 0.2 - 0.6, L * 0.2 + 0.6], [(xb + L) / 2 - 0.6, (xb + L) / 2 + 0.6]]
    if (!fine()) { strip(m, t, 0, L, mode); balconies(m, t, xa, xb, 1.5, seed); return }
    const f = t.y0 + 5 * FH, beige = () => { m.look({ tex: 18, col: BEIGE, rough: 0.88, age: 0.65 }) }
    for (const [k, [a, b]] of ([[0, xa], [xb, L]] as P[]).entries()) {
      if (away || !xs[k]) strip(m, t, a, b, k ? 0 : mode); else { punched(m, a, b, t.foot, f, [xs[k]], rows(t.y0, FH, 5, 1, 1.2), beige, { seed: seed + k }); strip(m, { ...t, foot: f }, a, b, k ? 0 : mode) }
      if (xs[k]) windows(m, t, xs[k][0], xs[k][1], seed + k, away)
    }
    beige(); q(m, xa, xb, t.foot, t.y0, 0, xa, t.foot)
    if (!away) { // guess: glazed way in or store front under the balconies, granite foot with a string course
      m.glass(0x232a2d, 0.35, 0.7, seed + 5, { spandrel: 0, rooms: ROOMS.lobby, joints: 2 }); q(m, xa + 0.2, xb - 0.2, t.foot + 0.6, t.y0 - 0.55, 0.03, 0, 0, 3, 0.95); m.look({ tex: 18, col: 0xcfc8bd, rough: 0.85, age: 0.7 }); slab(m, xa - 0.2, xb + 0.2, t.y0 - 0.45, t.y0 - 0.25, 0, 0.9, 'n')
      m.look({ tex: 22, col: 0x6d645c, rough: 0.4, age: 0.6 }); for (const [a, b] of [[0, xa], [xb, L]]) slab(m, a, b, t.foot, t.y0 - 1.6, 0, 0.06, 'nb')
    }
    white(m); q(m, xa, xb, TOP, TOP + 1.1, 0, xa, TOP); balconies(m, t, xa, xb, 1.5, seed, away)
    if (!away) { for (let k = 0; k < 12; k += 1 + (k * 3 + i) % 3) ac(m, L - 0.75, t.y0 + k * FH + 0.5); m.look({ tex: 18, col: 0xb4aca2, rough: 0.88, age: 0.7 }); for (const y of [t.y0 + 5 * FH, t.y0 + 12 * FH, t.y0 + 17 * FH]) for (const [a, b] of [[0, xa], [xb, L]]) slab(m, a, b, y - 0.1, y + 0.1, 0, 0.07, 'n') }
  })
}
export function roof(m: Mesher, t: Tower) {
  m.look({ tex: 20, col: 0xa19d95, rough: 0.9, age: 0.7 }).cap(t.ring, TOP)
  if (fine()) { m.look({ tex: 18, col: 0xcfccc6, rough: 0.88, age: 0.7 }).wall([...t.ring].reverse(), TOP, TOP + 1.1, true) }
  for (const [i, [x, z, w, d]] of t.heads.entries()) { room(m, x, TOP, z, w, i % 2 ? 6 : 4.4, d, i % 2 ? 0xa3988c : 0xd2d0cc); if (fine()) for (let k = 0; k < 3; k++) tank(m, x - 2.4 + k * 2.2, TOP + (i % 2 ? 6.2 : 4.6), z, 0.9, 1.9, k % 2 ? 0xe4e4e0 : 0x24282b) }
}
/** Pieces of one tower: its walls in lots of `n`, then the roof. */
export const pieces = (t: Tower, n: number) => [...Array.from({ length: Math.ceil(t.edges.length / n) }, (_, k) => (m: Mesher) => { for (let i = k * n; i < Math.min(t.edges.length, k * n + n); i++) wall(m, t, t.edges[i], i) }), (m: Mesher) => roof(m, t)]
