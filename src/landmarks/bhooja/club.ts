import { BUCKET, type Mesher, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { along, C, type P } from './frame'
import { name } from './name'
import { arch, quad } from './kit'
/** Club Luxe: long white clubhouse on the north road. u to the east, w to the south. Outline: OpenStreetMap way 820206333, 122.5 x 10.8 m. Heights and the ends of its parts measured on the
 * photo of July 2024 from the junction, whose camera was solved from three towers (+- 1 m). Terraces, skylights, slabs over the frame and the lower south wing: owner's picture 24, looked at only. Bays 3.95 m, two fins each, counted on the front photo. */
export const CLUB = { at: [-649.65, 499.8] as P, turn: -6.72, e: 40, w: -47.2, E: 60, W: -60.5, h: 5.4, deck: 31.3, rail: 35.3, one: 42, two: 46.2, top: 53, y0: 10.4, /** the top storey and the roof frame stand back at the east end (owner's picture 24, +- 1.5 m) */ e2: 35.6 }, BAY = 3.95, BAYS = 22
/** Canopy: soffit 7.7 m above the ground at its middle. guess: length and depth, from the front photo with an assumed distance. */
export const CANOPY = { u: -7.3, l: 33, d: 11, lo: 22.5, hi: 24.1, cols: [-11.85, -7.9, -3.95, 0, 3.95, 7.9, 11.85] }
const white = (m: Mesher) => m.look({ col: C.white, rough: 0.45, metal: 0.1, age: 0.35 }), glass = (m: Mesher, L: number, y0: number, y1: number, z: number, seed: number) => { m.glass(0x5d7486, 0.6, 0.35, seed, { rooms: ROOMS.office, spandrel: 0.12, joints: 1 }); m.quad([0, y0, z], [L, y0, z], [L, y1, z], [0, y1, z], 0, 0, L / 1.975, (y1 - y0) / 3.3) }
/** Upright white fins every `step` metres, `w` wide, without geometry. */
const fins = (m: Mesher, L: number, y0: number, y1: number, z: number, step: number, w: number) => { m.look({ tex: PATTERN.bars, pitch: 1.28, fill: w / step, col: C.white, rough: 0.5 }, BUCKET.CUT); m.quad([0, y0, z], [L, y0, z], [L, y1, z], [0, y1, z], 0, 0, L * 1.28 / step, y1 - y0) }
/** Ledge round a face: cove below, upright edge above. */
const ledge = (m: Mesher, L: number, y: number) => { white(m); m.quad([0, y - 1, 0], [L, y - 1, 0], [L + 0.6, y - 0.45, 0.6], [-0.6, y - 0.45, 0.6]).quad([-0.6, y - 0.45, 0.6], [L + 0.6, y - 0.45, 0.6], [L + 0.6, y, 0.6], [-0.6, y, 0.6]) }
export function club(m: Mesher, _ctx: Ctx, near: boolean) {
  const K = CLUB, h = K.h; m.push().move(K.at[0], 0, K.at[1]).turn(K.turn)
  const body: P[] = [[K.e, h], [K.e, -h], [K.w, -h], [K.w, h]], ends: P[][] = [[[K.e, h], [K.E, h], [K.E, -h], [K.e, -h]], [[K.w, -h], [K.W, -h], [K.W, h], [K.w, h]]]
  for (let i = 0; i < 4; i++) along(m, body[i], body[(i + 1) % 4], L => {
    const y0 = i % 2 ? K.y0 : K.deck; glass(m, L, y0, K.one, 0, 7 + i); if (near) { fins(m, L, y0, K.one - 0.9, 0.12, BAY / 2, 0.24); ledge(m, L, K.one) } else { fins(m, L, y0, K.one, 0.12, BAY, 0.8); white(m); quad(m, 0, L, K.one - 0.9, K.one, 0.5) }
    // broad double fins between the bays
    if (near && i === 1) { white(m); for (let k = 0; k <= BAYS; k++) m.box(Math.min(L - 0.42, Math.max(0.42, k * L / BAYS)), K.y0, 0.17, 0.84, K.one - 1 - K.y0, 0.34, 'nbt') }
  }); const upper: P[] = [[K.e2, h], [K.e2, -h], [K.w, -h], [K.w, h]]
  for (let i = 0; i < 4; i++) along(m, upper[i], upper[(i + 1) % 4], L => { glass(m, L, K.one, K.two, 0, 9 + i); if (near) { fins(m, L, K.one, K.two - 0.9, 0.12, BAY / 2, 0.42); ledge(m, L, K.two) } else { fins(m, L, K.one, K.two, 0.12, BAY, 0.8); white(m); quad(m, 0, L, K.two - 0.9, K.two, 0.5) } })
  white(m); m.cap(upper, K.two); m.look({ tex: TEX.concrete, col: 0xc9c0ae, rough: 0.9, age: 0.4 }); m.cap([[K.e, h], [K.e, -h], [K.e2, -h], [K.e2, h]], K.one + 0.02)
  // lower wing on the south side of the east end, with its own parapet and pale deck
  { const a = 18, b = K.e - 1.4, z1 = h + 2.2, y1 = K.two + 1; for (const [p, q] of [[[a, h], [a, z1]], [[a, z1], [b, z1]], [[b, z1], [b, h]]] as [P, P][]) along(m, p, q, L => { glass(m, L, K.y0, y1 - 1, 0, 33); fins(m, L, K.y0, y1 - 1.1, 0.12, L / Math.round(L / 1.98), 0.42); white(m); quad(m, -0.12, L + 0.12, y1 - 1.1, y1, 0.12) }); white(m)
    if (near) { for (const [u, w, x, d] of [[(a + b) / 2, z1 - 0.2, b - a, 0.4], [a + 0.2, (0.6 + z1) / 2, 0.4, z1 - 0.6], [b - 0.2, (0.6 + z1) / 2, 0.4, z1 - 0.6], [(a + b) / 2, 0.6, b - a, 0.4]]) m.box(u, K.two, w, x, 1.15, d, 'b'); m.look({ tex: TEX.concrete, col: 0xc9c0ae, rough: 0.9, age: 0.4 }) } m.cap([[a, z1], [b, z1], [b, near ? 0.6 : h], [a, near ? 0.6 : h]], K.two + 0.25) }
  // frame on the roof: posts and beams, three pairs of bays raised, hanging lattice screens, green cooling towers behind
  if (!near) for (const s of [0, 1]) { const y = s ? h - 1 : -h + 1; m.push().move(0, 0, y).turn(s ? 0 : 180); m.push().move(s ? K.w : -K.e2, 0, 0); fins(m, K.e2 - K.w, K.two, K.top - 0.8, 0, BAY, 0.85); white(m); quad(m, 0, K.e2 - K.w, K.top - 0.8, K.top, 0); m.pop().pop() }
  else {
    const z = h - 1, up = (u: number) => (u < 14.2 && u > 4.8) || (u < -17.4 && u > -26.8) || u < -40.2, n = BAYS - 2, E = K.e2 - 1.8, step = (E - K.w - 1) / n
    for (let k = 0; k <= n; k++) { const u = E - k * step, t = up(u) ? K.top + 0.85 : K.top; white(m); m.box(u, K.two, -z, 0.85, t - K.two - 0.8, 0.85, 'bt'); if (k % 2 === 0) m.box(u, K.two, z, 0.85, K.top - K.two - 0.8, 0.85, 'bt')
      if (k < n) { const c = u - step / 2, T = up(c) ? K.top + 0.85 : K.top; white(m); m.box(c, T - 0.85, -z, step + 0.9, 0.85, 1.5, ''); m.look({ tex: PATTERN.holes, pitch: 0.269, fill: 0.45, col: 0xd9ccb0, rough: 0.7 }, BUCKET.CUT); m.push().move(c, 0, -z - 0.1).turn(180); quad(m, -0.72, 0.72, K.two + 0.35, T - 1.1, 0); m.pop() } }
    white(m); m.box((E + K.w + 1) / 2, K.top - 0.85, z, E - K.w, 0.85, 1, ''); for (const [a, b] of [[14.2, 4.8], [-17.4, -26.8]]) m.box((a + b) / 2, K.top - 0.1, 0.4, a - b - 1, 0.9, 2 * z - 0.8, ''); for (const u of [E, K.w + 1.4]) m.box(u, K.top - 0.85, 0, 1, 0.85, 2 * z, '')
    // cooling towers: pale green bottles with a slanted dark mouth, one, four, two, four and one of them between the beams
    for (const [c, l] of [[29.5, 1], [21, 4], [-3, 2], [-32, 4], [-43.5, 1]]) for (let k = 0; k < l; k++) { const a = l > 1 ? k % 2 ? 1.9 : -1.9 : 0, b = (l > 2 ? k < 2 ? -3 : 0.6 : -1.6) + (c > 18 ? -0.6 : 0); m.look({ col: 0x8ea58a, rough: 0.6, age: 0.4 }); m.push().move(c + a, K.two, b); m.lathe(0, 0, 0, [[1.55, 0], [1.6, 2.6], [1.15, 4.2]], 8); m.move(0, 4.05, 0).roll(-24); m.lathe(0, -0.2, 0, [[1.1, 0], [1.2, 1.3]], 8); m.look({ col: 0x1c231d, rough: 0.9 }); m.lathe(0, 0, 0, [[1.18, 1.25], [0, 1.1]], 8); m.pop() }
  }
  // lower ends with a planted terrace under an open white frame
  for (const p of ends) { const u0 = Math.min(p[0][0], p[1][0]), u1 = Math.max(p[0][0], p[1][0]); for (const [a, b] of [[[u0, h], [u1, h]], [[u1, h], [u1, -h]], [[u1, -h], [u0, -h]], [[u0, -h], [u0, h]]] as [P, P][]) { if (Math.abs(a[0]) < 48 && Math.abs(b[0]) < 48) continue; along(m, a, b, L => { glass(m, L, K.y0, K.deck, 0, 21); fins(m, L, K.y0, K.deck, 0.15, L / Math.round(L / 2.3), 0.42); white(m); quad(m, -0.25, L + 0.25, K.deck - 0.9, K.deck + 0.2, 0.25); if (near) { const n = Math.round(L / 2.3); for (let k = 0; k <= n; k++) m.box(k * L / n, K.deck, -0.3, 0.42, K.rail - K.deck - 0.4, 0.42, 'bt'); m.box(L / 2, K.rail - 0.4, -0.3, L + 0.5, 0.4, 0.6, ''); m.box(L / 2, K.deck + 1.5, -0.3, L, 0.14, 0.14, '') } }) }
    m.look({ col: 0xb9b4a8, rough: 0.9 }); m.cap(p, K.deck + 0.2); if (near) { m.look({ tex: TEX.lawn, col: 0x55683a, rough: 1, age: 0 }); const s = u0 > 0 ? 1 : -1; m.box(s * 58.6, K.deck + 0.2, 0, 1.4, 0.75, 8.4); m.box(s * (Math.abs(u0 + u1) / 2 - 2), K.deck + 0.2, 3.9, 8, 0.75, 1.2) } }
  if (near) {
    // canopy over the drive: slab with a raised edge on flared columns, letters on its edge
    const Q = CANOPY, z1 = -h - Q.d, c = (z1 - h) / 2; white(m); m.box(Q.u, Q.lo, c, Q.l, Q.hi - Q.lo, Q.d, ''); m.box(Q.u, Q.lo - 0.35, c, Q.l + 0.5, 0.4, Q.d + 0.25, '')
    for (const u of Q.cols) m.lathe(Q.u + u, 12.4, z1 + 1.4, [[0.46, 0], [0.46, Q.lo - 14.9], [0.62, Q.lo - 14.1], [1.02, Q.lo - 13.2], [1.4, Q.lo - 12.7]], 8)
    // on its roof three lattice skylights beside the house and a long slit in front of them
    m.look({ col: 0x59666c, rough: 0.3 }); for (const k of [-1, 0, 1]) m.quad([Q.u + k * 9.6 - 3.3, Q.hi + 0.02, -h - 1.2], [Q.u + k * 9.6 + 3.3, Q.hi + 0.02, -h - 1.2], [Q.u + k * 9.6 + 3.3, Q.hi + 0.02, -h - 6.7], [Q.u + k * 9.6 - 3.3, Q.hi + 0.02, -h - 6.7]); m.look({ col: C.dark, rough: 0.9 }); m.quad([Q.u - 15.5, Q.hi + 0.02, -h - 7.6], [Q.u + 15.5, Q.hi + 0.02, -h - 7.6], [Q.u + 15.5, Q.hi + 0.02, -h - 7.9], [Q.u - 15.5, Q.hi + 0.02, -h - 7.9])
    m.look({ tex: PATTERN.chain, pitch: 0.9, fill: 2 / 14, col: C.white, rough: 0.5 }, BUCKET.CUT); for (const k of [-1, 0, 1]) m.quad([Q.u + k * 9.6 - 3.3, Q.hi + 0.07, -h - 1.2], [Q.u + k * 9.6 + 3.3, Q.hi + 0.07, -h - 1.2], [Q.u + k * 9.6 + 3.3, Q.hi + 0.07, -h - 6.7], [Q.u + k * 9.6 - 3.3, Q.hi + 0.07, -h - 6.7])
    m.look({ col: 0xeae4d2, rough: 0.5, glow: 0.55 }); m.push().move(Q.u, 0, z1 - 0.15).turn(180); name(m, 'CLUB LUXE', 0, Q.hi + 0.12, 0, 1.25, 0.2, 9.2); m.look({ col: 0x8a6a38, rough: 0.5, metal: 0.5 }); m.box(0, Q.hi, 0.1, 9.5, 0.12, 0.3, ''); m.pop()
  } m.pop()
}
/** Sri Trivikrama Perumal temple, beside the club: carved red stone hall on a concrete podium, domed tower over the shrine, flag mast in front. Outline 16.0 x 22.6 m from the aerial raster.
 * Counted on the one photo (July 2024, from the north-west): pillars, cusped arches at the corner bays, balustrade, deep eave, row of small shrines on the roof. guess: heights, from the same photo, +- 1.5 m. */
export const TEMPLE = { at: [-726.35, 506.1] as P, turn: -6.55, y0: 10.2, floor: 16.2, roof: 21.2, mast: [6.6, 8.6] as P, tower: [-3.2, -3.4] as P }
const red = (m: Mesher, col = 0xb98f78) => m.look({ tex: TEX.granite_rock, col, rough: 0.85, age: 0.4 })
/** Sides of the hall: half length across, distance of the pillars from the middle, turn, bays. */
const SIDES = [[7.4, 10.6, 0, 3], [10.6, 7.4, 90, 5], [7.4, 10.6, 180, 3], [10.6, 7.4, 270, 5]] as const
/** `q`: 0 massing for far(), 1 near(), 2 what close() adds to it: capitals, cusped arches, balusters' rails, the small shrines. */
export function temple(m: Mesher, q: 0 | 1 | 2) {
  const T = TEMPLE, R = T.roof, near = q === 1, more = q === 2; m.push().move(T.at[0], 0, T.at[1]).turn(T.turn); if (!more) { m.look({ tex: TEX.concrete, col: 0xb8ad9d, rough: 0.9, age: 0.6 }); m.box(0, T.y0 - 1, 0, 16, T.floor - T.y0 + 1, 22.6) }
  if (!q) { red(m); m.box(0, T.floor, 0, 14, R - T.floor, 20.4, 'bt'); m.box(0, R, 0, 16.6, 0.7, 23.2, '') }
  else {
    // shrine inside the hall, ceiling, roof edge: sloping eave with a lip, frieze above it
    if (near) { red(m, 0x8f6d5c); m.box(T.tower[0], T.floor, T.tower[1], 5.4, R - T.floor, 6.4, 'bt'); m.quad([-7.9, R, -11.1], [7.9, R, -11.1], [7.9, R, 11.1], [-7.9, R, 11.1]); m.look({ tex: TEX.concrete, col: 0xcdbba6, rough: 0.9, age: 0.4 }); m.cap([[7.9, 11.1], [7.9, -11.1], [-7.9, -11.1], [-7.9, 11.1]], R + 0.75) }
    for (const [h, d, turn, n] of SIDES) { m.push().turn(turn); const e = d + 0.4, E = d + 1.5, H = h + 0.4, G = h + 1.5
      if (near) { red(m); m.quad([-G, R - 0.45, E], [G, R - 0.45, E], [H, R + 0.2, e], [-H, R + 0.2, e]).quad([-G, R - 0.62, E], [G, R - 0.62, E], [G, R - 0.45, E], [-G, R - 0.45, E]).quad([-H, R, e], [H, R, e], [G, R - 0.62, E], [-G, R - 0.62, E]); red(m, 0xc49a82); quad(m, -H, H, R + 0.2, R + 0.75, e); red(m, 0xb08a76); m.box(0, R + 0.75, d - 0.1, 2 * h, 0.5, 0.2, 'b') }
      const s = 2 * h / n; for (let k = 0; k < n; k++) { const x = -h + k * s; red(m); if (near) m.box(x, T.floor, d, 0.62, R - T.floor, 0.62, 'tb'); else { m.box(x, T.floor, d, 0.82, 0.8, 0.82, 'b'); m.box(x, T.floor + 2.7, d, 0.76, 0.18, 0.76, ''); m.box(x, T.floor + 3.75, d, 0.95, 0.3, 0.95, ''); m.box(x, T.floor + 4.05, d, 1.5, R - T.floor - 4.05, 0.8, 't') }
        if (more && (!k || k === n - 1)) for (const f of [0, 180]) { m.push().move(x + s / 2, 0, d).turn(f); arch(m, -s / 2 + 0.31, s / 2 - 0.31, T.floor + 3.9, R - 0.02, 8, { mat: red, z: 0.14, soffit: 0.14 }); m.pop() }
        // balustrade: turned posts under a rail
        if (more) { red(m, 0xa98070); m.box(x + s / 2, T.floor + 0.86, d, s - 0.6, 0.14, 0.3, 'ew'); m.box(x + s / 2, T.floor, d, s - 0.6, 0.14, 0.3, 'ewb') } else { m.look({ tex: PATTERN.bars, pitch: 0.269, fill: 8 / 14, col: 0xa98070, rough: 0.9 }, BUCKET.CUT); quad(m, x + 0.3, x + s - 0.3, T.floor + 0.14, T.floor + 0.86, d + 0.06); quad(m, x + 0.3, x + s - 0.3, T.floor + 0.14, T.floor + 0.86, d - 0.06) } }
      // small shrines on the edge of the roof, every second one taller, a low wall between them
      const c = Math.round(2 * h / 1.75); if (more) for (let k = 0; k < c; k++) { const x = -h + k * 2 * h / c, b = k % 2 ? 0.62 : 0.95, y = R + 0.75; red(m); m.box(x, y, d - 0.1, b, b * 0.95, b); m.box(x, y + b * 0.95, d - 0.1, b * 1.25, 0.1, b * 1.25, ''); m.lathe(x, y + b * 0.95 + 0.1, d - 0.1, [[b * 0.5, 0], [b * 0.52, b * 0.3], [b * 0.2, b * 0.7], [0, b * 0.95]], 6) } m.pop() }
  }
  // tower over the shrine: two square tiers, neck, dome that swells over it, gold finial
  const [u, w] = T.tower; m.push().move(u, R + 0.7, w); red(m); if (!more) { m.box(0, 0, 0, 4.8, 1.5, 4.8); m.box(0, 1.5, 0, 5.2, 0.22, 5.2, ''); m.box(0, 1.72, 0, 3.7, 1.1, 3.7) } if (near) m.box(0, 2.82, 0, 4.1, 0.2, 4.1, ''); if (more) { for (const a of [-1, 1]) for (const b of [-1, 1]) for (const [q, y] of [[2.1, 1.72], [1.65, 3.02]]) m.lathe(a * q, y, b * q, [[0.34, 0], [0.34, 0.42], [0.44, 0.48], [0.3, 0.8], [0, 1.05]], 6); red(m); for (let k = 0; k < 4; k++) { m.push().turn(k * 90); m.box(0, 1.72, 2.05, 1.1, 1, 0.5); m.lathe(0, 2.72, 2.05, [[0.6, 0], [0.55, 0.35], [0, 0.75]], 6); m.pop() } }
  if (!more) { red(m, 0xb48a74); m.lathe(0, 2.82, 0, near ? [[1.45, 0], [1.4, 0.75], [1.75, 0.8], [1.95, 1.1], [1.98, 1.6], [1.72, 2.3], [1.2, 2.8], [0.45, 3.1], [0.4, 3.25]] : [[1.45, 0], [1.98, 1.5], [0.4, 3.2]], near ? 16 : 5) } if (near) { m.look({ col: 0xd2a53a, rough: 0.3, metal: 0.9 }); m.lathe(0, 6.05, 0, [[0.3, 0], [0.12, 0.15], [0.34, 0.5], [0.1, 0.85], [0.14, 1], [0, 1.45]], 8) } m.pop()
  if (near) { const [x, z] = T.mast; m.look({ col: 0xd2a53a, rough: 0.3, metal: 0.9 }); m.bar([x, T.floor, z], [x, R + 5, z], 0.13, 0.08, 8); for (const y of [3.3, 4, 4.7]) { m.box(x - 0.45, R + y, z, 1.1, 0.07, 0.3, ''); for (const k of [-0.9, -0.5]) m.lathe(x + k, R + y - 0.2, z, [[0.07, 0], [0.03, 0.2]], 5) } }
  m.pop()
}
