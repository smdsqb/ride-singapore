// Tube lights under the roof of the landings and in the stair tubes. guess: no picture of the bridge at night was found; few and dim.
import type { Mesher, V3 } from '../../core/mesh'
import { LOOK, RING, type Frame } from './frame'
const deck = (F: Frame): V3[] => [RING.s + 5.4, RING.s + 12.4, RING.m + 4, RING.m + 10.4].map((a): V3 => [0, 39.5, -a]), stair = (F: Frame): V3[] => F.stairs.flatMap(T => [T.p(0.2, 0, 39.2), T.p(7.2, 0, 36.9), T.p(15.2, 0, 33.9)])
export const places = (F: Frame) => ({ deck: deck(F), stair: stair(F) })
export const lights = (m: Mesher, F: Frame) => {
  const { deck: D, stair: S } = places(F); for (const [x, y, z] of D) { m.look(LOOK.rail); m.box(x, y, z, 0.08, 0.05, 1.24); m.look({ col: 0xeef4ff, glow: 0.8, rough: 0.4 }); m.bar([x, y - 0.03, z - 0.58], [x, y - 0.03, z + 0.58], 0.018, 0.018, 5) }
  S.forEach(([x, y, z], i) => { const T = F.stairs[i < 3 ? 0 : 1], k = i % 3 ? 0.42 : 0, d = 0.58, p = (e: number, h: number): V3 => [x + T.d[0] * e, y - (i % 3 === 2 ? 0.28 : k) * e + h, z + T.d[2] * e]; m.look(LOOK.rail); m.bar(p(-d, 0.03), p(d, 0.03), 0.04, 0.04, 4); m.look({ col: 0xeef4ff, glow: 0.8, rough: 0.4 }); m.bar(p(-d, -0.03), p(d, -0.03), 0.018, 0.018, 5) })
}
