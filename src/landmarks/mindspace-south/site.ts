import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { order, type P } from '../mindspace/kit'
/**
 * Everything is written in world metres and world heights (y 0 = 560 m above sea); index.ts moves it to the origin.
 * Outlines from OpenStreetMap, turned so that each side runs left to right seen from outside. Behind each ring: the number of the side and the way it looks.
 * Roof heights: ICESat-2 laser for 12A, 12B, 12D, 20; one-photo solves for 12C and 14 (+-1.5 m); the rest estimated (see the notes in each file).
 */
export const AT: [number, number] = [70, 52]
/** What feet and wheels stand on: the height grid, and 0.17 to 0.2 m more where the baked ground has a footpath or a plaza. Paving, steps, wall feet and collision all start from it. */
export const G = (ctx: Ctx) => (x: number, z: number) => ctx.ground.at(x, z, ctx.ground.base(x, z) + 0.3).y
/** The bare height grid, for walls that rise from the planted median. */
export const BASE = (ctx: Ctx) => (x: number, z: number) => ctx.ground.base(x, z)
export type Draw = (m: Mesher, ctx: Ctx, near: boolean) => void
/** Way 116078979. 0 SW, 1 the notch, 2 SW, 3 SE, 4 NE, 5 NW. */
export const B10 = order([[-229.5, -132.3], [-193.3, -101.7], [-200.1, -93.7], [-171.9, -69.9], [-136.7, -111], [-201.1, -165.4]])
/** Way 292748904. 0 the W part's end, 1 3 5 the S front in three steps, 7 the cut SE corner, 9 E, 10 to 18 the back, 22 W. */
export const B11 = order([[-137, -35.5], [-139.8, -28.2], [-116.1, -19.1], [-117.2, -16.4], [-88.2, -5.3], [-87.3, -7.7], [-64.5, 1.1], [-62.2, -4.8], [-55.6, -10.5], [-57.9, -11.6], [-46.1, -42.4], [-70.3, -51.7], [-71.8, -47.6], [-77, -49.5], [-77.6, -48], [-96.9, -55.1], [-96.3, -56.9], [-101.2, -58.7], [-99.3, -63.6], [-122.7, -72.3], [-124.6, -66.5], [-126.9, -67.2], [-136.3, -42], [-138.8, -43.2]])
/** Way 625040462. 0 S front, 1 E, 2 3 N, 4 W. */
export const B12A = order([[-5.2, -1.2], [82.6, 27.6], [102, -30.8], [50, -47.9], [14.2, -59.6]])
/** Way 625040466. 0 S, 1 E, 2 N, 3 W. */
export const B12B = order([[128.5, -16.8], [206.7, 9], [225.1, -46.3], [146.9, -72]])
/** Way 502048933. 0 S front W half, 1 the step, 2 S front E half, 3 E, 4 N, 5 W. */
export const B12C = order([[214.3, 73.2], [258.2, 86.4], [256.2, 93], [295.7, 105], [311.9, 50.5], [229.9, 25.1]])
/** How 12C stands: the step of its S front is 4.5 m further W than mapped. measured: photo 40385 solved with the step left free 40.4 to 43.2 m from the W corner, the owner's aerial 41.6 m, the map 45.8 m. */
export const STEP = 4.5
export const RING12C: P[] = [[214.3, 73.2], [253.9, 85.1], [251.9, 91.7], [295.7, 105], [311.9, 50.5], [229.9, 25.1]]
/** Way 754163951, first corner = S end of the W wall. 0 the fin front (S), 1 E, 2 SE, 3 NE, 4 NW, 5 W. */
export const B12D: P[] = [[318.9, 137.4], [369.9, 158.2], [398.7, 88.5], [424.7, 74.9], [400.6, 29.6], [353.1, 54.5]]
/** Way 292750667. 0 W, 1 SW, 2 S, 3 E, 4 5 6 7 8 the N front: E wing, its return, the box, its return, W wing. */
export const B14 = order([[-22.3, 81.6], [-34.6, 119.3], [0.9, 157.4], [49.2, 173.1], [69.3, 112.1], [49.1, 105.5], [50.4, 101.4], [13.3, 89.3], [12.2, 92.8]])
/** Way 292755261. 0 W, 1 2 3 the stepped S side, 4 E, 5 6 the NE corner, 7 the N front on the road (from its E end), 8 9 the NW corner. */
export const B20 = order([[97.4, 116.9], [100.9, 105.9], [191.2, 134.7], [188.9, 142.6], [193.1, 143.9], [163.9, 235.1], [95.3, 212.7], [100.9, 194.4], [63.1, 180.7], [83.9, 113.4]])
/**
 * Not in OpenStreetMap. The dossier's triangle (-128,43) (-48,58) (-66,101) comes from the 2023 height raster (+-3 m); photos 96961 and 65773 (cameras solved, +-2 m) set
 * the high block: road front from (-106,47.5) to (-43,73), a blunt W end of 3.5 m, roof edge y 56.1. 0 N on the road, 1 the W end, 2 SW, 3 E are found by the way they look.
 */
export const B22 = order([[-106, 47.5], [-43, 73], [-64, 100.5], [-107.5, 50.7]])
/** Lower W wing of 22, raster only. guess */
export const B22W = order([[-127, 43.5], [-106, 47], [-99, 60], [-108, 60], [-122, 51]])
/** Middle line of the granite block wall that edges the planted median of the inner road, 0.55 m behind the baked kerb line (public/world/surf). Gaps are the baked crossings and U-turns; the one at x -41 to -30 is read from the ground of 25 December. */
export const MEDIAN: readonly (readonly P[])[] = [
  [[-270.3, -114.5], [-270.5, -112.6], [-269.5, -109.9], [-248.2, -80.3], [-217.9, -45.6], [-214.1, -42.2], [-212.1, -42], [-210.8, -42.6], [-210.5, -44.9], [-211.7, -47.1], [-234.5, -71.1], [-255.5, -98.9], [-264.6, -112.4], [-267.1, -114.2]],
  [[-206.2, -36.9], [-205.8, -34.6], [-204.8, -33.5], [-163.1, -2], [-155.3, 2.8], [-125.6, 19.3], [-118.1, 23], [-111.9, 25.5], [-71.9, 39.5], [-66.2, 41.4], [-59.2, 43.3], [-54.1, 44.4], [-48.2, 45.4], [-45, 45.5], [-43, 44.7], [-41.8, 43.6], [-41.2, 42.5], [-41.6, 41.2], [-42.8, 39.9], [-44.5, 39.1], [-49.1, 38], [-68.9, 34.2], [-85.3, 29.9], [-144.7, 4.4], [-178.1, -17.7], [-201.7, -37.5], [-204.1, -38.5], [-205.8, -38]],
  [[-29.4, 45.6], [-29, 46.8], [-28, 47.7], [-26.5, 48.6], [-23, 49.6], [25.7, 58], [62, 65.8], [98.7, 74.5], [104.1, 76.3], [147.1, 92.1], [180.2, 105.6], [209.2, 119.9], [257.9, 147.8], [260.6, 149], [263, 149], [261.8, 146.2], [260.3, 145], [195.3, 106], [180.6, 99.9], [148.6, 85.2], [115.6, 73], [78.4, 61.2], [-2.6, 45], [-22.5, 42], [-26.2, 42.5], [-28.1, 43.7], [-29.1, 44.7]],
  [[274.5, 154.6], [275.7, 157.6], [277.9, 159.3], [297, 170.1], [373, 215.9], [380.3, 220.7], [391.4, 229.5], [396.1, 231], [400.6, 231.2], [404.8, 228.5], [406, 227.1], [407.5, 223.6], [407.5, 221.9], [406.9, 220.6], [403.8, 218], [278.8, 155.2], [276.9, 154.5]]]
