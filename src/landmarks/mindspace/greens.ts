// What grows at Mindspace Social. Shrubs, climbers and ground cover are real plants with their own leaves and distances: `planting` lists them, clear.mjs beside this file writes them
// into data/dossier/clear/mindspace.json with their height over the baked ground. Drawn here are only the cordylines, crotons and sword leaves between the letters, which the plant kit has not got.
// Where the cover hangs and where the climbers stand is measured on mindspace_hyderabad_telangana.jpg and photo 30932; which species is estimated from colour and leaf, distances along the beds are a guess.
import type { Mesher, V3 } from '../../core/mesh'
import { rnd } from './kit'
import type { Draw } from './site'
import { LESS, LOWER, ROCKS, TIER, WALL, onWall } from './social'
const { sin, cos } = Math
/** A plant by world place, height of its foot and height of its crown over that; heading 0 looks S, 90 W, 180 N, 270 E. */
export interface Plant { kind: string; x: number; z: number; y: number; h: number; heading?: number }
/** Cover over the lower coping, read off the photo from left to right: angle from, to, height over the coping, how far it hangs, plants. */
const COVER = [[178, 184.6, 0.5, 0.62, 5], [188.8, 191.2, 0.24, 0.2, 2], [195.4, 199.2, 0.2, 0.5, 4], [203, 205, 0.2, 0.18, 2], [209.5, 213.4, 0.3, 0.6, 4], [219.8, 222, 0.2, 0.16, 2], [232.8, 239.2, 0.55, 0.36, 5]] as const
/** The dark climbers stand on three of the slanted posts: each is seen on both photos, the lines of sight meet 30.4 to 30.7 m from the middle of the circle. */
const CLIMB = [[194.9, 30.5], [208.2, 30.4], [224.7, 30.7]] as const
export function planting(): Plant[] {
  const out: Plant[] = [], add = (kind: string, p: readonly [number, number], y: number, h: number, heading?: number) => out.push({ kind, x: p[0], z: p[1], y, h, ...heading === undefined ? {} : { heading: Math.round((heading % 360 + 360) % 360) } })
  for (const [a, b, up, down, n] of COVER) for (let i = 0; i < n; i++) add('lantana', onWall(a + (b - a) * (n > 1 ? i / (n - 1) : 0.5), WALL.r + 0.12), WALL.top - down * (0.75 + 0.35 * rnd(i * 3.1 + a)), Math.max(0.4, (up + down) * (0.85 + 0.3 * rnd(i * 1.9 + a))))
  // Upper bed: a dark mass of mixed leaves between the letters and the glass, broad leaves and palms among it (dusk photo). Lower bed: low cover behind the feet of the letters.
  const UP = [['castor', 0.85], ['lantana', 0.7], ['areca', 1.25], ['bougwhite', 0.7], ['tecoma', 1.05], ['lantana', 0.6]] as const
  for (let i = 0; i < 20; i++) { const [k, h] = UP[(i * 5 + (i >> 2)) % 6]; add(k, onWall(179.5 + i * 3.05 + rnd(i * 2.3), 29.85 + rnd(i * 4.1) * 0.35), TIER - 0.12, h * (0.9 + 0.25 * rnd(i * 1.7))) }
  for (let i = 0; i < 8; i++) add('lantana', onWall(187 + i * 6.2 + rnd(i) * 1.5, 28.72), WALL.top - 0.02, 0.45 + 0.12 * rnd(i * 5.3))
  // Grove E of the wall: loose narrow-leaved green like bamboo, up to the tops of the letters, its foot hidden by cover that hangs over the low coping.
  const [a, b] = LOWER, ux = (b[0] - a[0]) / 6.7, uz = (b[1] - a[1]) / 6.7, low = WALL.top - LESS, spot = (t: number, d: number): [number, number] => [a[0] + ux * t - uz * d, a[1] + uz * t + ux * d], side = -uz * 1.6 + ux * 2.2 > 0 ? 1 : -1
  for (const [k, t, d, h] of [['areca', 0.7, 1.1, 2.8], ['tecoma', 1.9, 1.5, 2.3], ['areca', 3, 1, 3], ['oleander', 4.1, 1.4, 2.4], ['areca', 5.2, 1.1, 2.7], ['tecoma', 6.1, 1.6, 2.2]] as const) add(k, spot(t, d * side), low - 0.05, h)
  for (let i = 0; i < 6; i++) add('lantana', spot(0.5 + i * 1.12, 0.22 * side), low - 0.3 - 0.1 * rnd(i), 0.75 + 0.2 * rnd(i * 2.7))
  // Climbers: small patches of leaves one over the other round each post, up its lean to the walkway, no two alike (both photos of the wall).
  for (const [k, [w, r]] of CLIMB.entries()) { const c = onWall(w, r); for (let j = 0; j < 9; j++) { const u = j / 8, h = w + (j % 3 - 1) * 70 + 40 * (rnd(j * 2.7 + k) - 0.5), f = (h + 180) * Math.PI / 180, side = (rnd(j * 4.3 + k * 2) - 0.5) * 0.4, lean = 0.1 + u * 0.95; add('creeper', [c[0] + lean * 0.76 + sin(f) * 0.2 + cos(f) * side, c[1] + lean * 0.65 - cos(f) * 0.2 + sin(f) * side], TIER - 0.1 + u * 2.5, 1 + 0.75 * rnd(j * 3.9 + k * 1.3), h) } }
  // Social Rocks: bare for the first two metres, then a ragged band over the top of the stone cage, down to its base by the boulders (photo 28923).
  const [A, B] = ROCKS, L = Math.hypot(B[0] - A[0], B[1] - A[1]), vx = (B[0] - A[0]) / L, vz = (B[1] - A[1]) / L, on = (s: number, d: number): [number, number] => [A[0] + vx * s - vz * d, A[1] + vz * s + vx * d], face = Math.atan2(-vz, -vx) * 180 / Math.PI + 180
  for (let i = 0; i < 26; i++) { const s = 2.6 + i * 0.83, deep = s < 5 ? 0.45 : 0.22; add('lantana', on(s, -0.1), 30.6 - deep * (0.7 + 0.6 * rnd(i * 2.1)), 0.5 + 0.22 * rnd(i * 3.7)) }
  for (let i = 0; i < 6; i++) add('creeper', on(L * 0.77 + i * 0.95, 0.06), 28.85, 1.85, face)
  for (let i = 0; i < 13; i++) add('duranta', on(L * 0.79 + (i % 7) * 0.72 + (i > 6 ? 0.36 : 0), 0.02 + 0.12 * rnd(i * 1.9)), (i > 6 ? 29 : 29.75) + 0.3 * rnd(i * 3.3), 0.75 + 0.2 * rnd(i * 2.2)) // golden, full of light at this end
  return out
}
/** Leaves like swords from one root; both sides drawn. */
export function sword(m: Mesher, x: number, y: number, z: number, n: number, h: number, w: number, k: number, cols: readonly number[]) { for (let i = 0; i < n; i++) { const a = i * 2.4 + k, e = 0.35 + rnd(k * 3 + i) * 0.5, l = h * (0.7 + 0.5 * rnd(k + i * 7)), c = cos(a), q = sin(a), P = (u: number, s: number): V3 => [x + c * u * e * l - q * s * w, y + l * (u - u * u * 0.32), z + q * u * e * l + c * s * w]; m.look({ col: cols[Math.floor(rnd(k * 5 + i * 1.7) * cols.length)], rough: 0.6, age: 0.1 }); m.quad(P(0, -0.3), P(0, 0.3), P(0.55, 1), P(0.55, -1)).quad(P(0.55, -1), P(0.55, 1), P(1, 0.06), P(1, -0.06)).quad(P(0.55, -1), P(0.55, 1), P(0, 0.3), P(0, -0.3)).quad(P(1, -0.06), P(1, 0.06), P(0.55, 1), P(0.55, -1)) } }
/** Cordylines, crotons and sword leaves between and behind the letters; purple ones by the M and right of the L (dusk photo). */
export const swords: Draw = (m, _, near) => {
  if (!near) return; const GREEN = [0x3f6b28, 0x2f5522, 0x55803a], PURPLE = [0x4a1f35, 0x6a2743, 0xb02a62], CROTON = [0x8a8b2c, 0x4f7a2c, 0xc79a26]
  for (let i = 0; i < 30; i++) { const a = 178.4 + i * 2.1, low = i % 4 === 1, c = onWall(a, low ? WALL.r + 0.7 : 29.55 + rnd(i * 2.3) * 0.5), v = rnd(i * 4.7); sword(m, c[0], low ? WALL.top : TIER - 0.05, c[1], low ? 5 : 7, low ? 0.6 : 0.75 + rnd(i) * 0.65, v < 0.3 ? 0.045 : 0.07, i, a < 187 || v > 0.75 ? PURPLE : v < 0.5 ? GREEN : CROTON) }
}
