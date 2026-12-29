// Dimensions are metres in a frame fitted to the main block of OSM way
// 355685771. (0, 0) is in the courtyard. +z goes towards its back wall.
// See docs/research/landmarks/mdav.json for the source and uncertainties.
import { TEX } from '../../../../core/texindex.ts'
import type { Look } from '../../../../core/mesh.ts'
import { frame, type Point } from '../../geometry.ts'
export { panel, ring, edge, type Point } from '../../geometry.ts'

export const CENTRE: Point = [553, 176]
export const AZIMUTH = -Math.atan(.0674) * 180 / Math.PI
export const { world, align } = frame(CENTRE,AZIMUTH)

export const OUTLINE: Point[] = [
  [-34.79,-19.59],[-34.76,14.5],[-14.77,14.51],[-14.77,10.15],[-6.74,10.15],[-6.73,14.77],
  [6.32,14.77],[6.33,10.45],[14.72,10.46],[14.73,15.25],[34.54,15.26],[34.53,-24.65],
  [37.19,-24.65],[37.19,-22.19],[44.92,-22.19],[44.94,4.73],[37.18,4.73],[37.18,8.91],
  [45.1,8.91],[45.11,23.76],[-45.17,23.73],[-45.18,-19.95],
]
// The mapped strip north of the east wing is the landing of its open stair.
// The roof with its parapet ends at the last gallery column.
export const EAST_END = -20.8, WEST_END = -19.05
export const ROOFLINE: Point[] = [
  [-34.79,WEST_END],...OUTLINE.slice(1,11),[34.53,EAST_END],[37.19,EAST_END],...OUTLINE.slice(13,21),
  [-45.18,-19.95],[-37.2,-19.95],[-37.2,WEST_END],
]
// Rooms behind the 2.6 m galleries. The two halls with the inner stairs lie deeper.
// The map leaves a gap in the east wing: there the gallery is open to the road side.
export const ROOMS: Point[] = [
  [-37.2,-19.95],[-37.2,17.1],[-29.3,17.1],[-29.3,19.3],[-22.4,19.3],[-22.4,17.1],[-14.77,17.1],
  [-14.77,10.15],[-6.74,10.15],[-6.74,17.37],[6.32,17.37],[6.32,10.45],[14.72,10.45],[14.72,17.85],
  [22.3,17.85],[22.3,20.05],[29.3,20.05],[29.3,17.85],[37.18,17.85],...OUTLINE.slice(17),
]
export const NORTH_ROOMS: Point[] = OUTLINE.slice(13,17)
// Derived from way 883215528. The lane-facing threshold is an estimate.
// The continuous boundary makes the entire campus non-driveable.
export const COMPOUND: Point[] = [[-51.58,-32.34],[49.48,-32.05],[48.21,32.91],[-54.21,32.18]]
export const GATE: Point = [49.38,-27.12]
// The documented height is at the terrace slab. A camera fitted to the school's own
// photograph through the mapped corners gives 10.9 m there and 11.9 m for the parapet.
export const BASE = .25, ROOF = 11, LEVEL = (ROOF - BASE) / 3, PARAPET = ROOF + .88
export const ivory: Look = { tex: TEX.plaster_clean, col: 0xfaeee6, rough: .8, age: .2 }
export const pink: Look = { ...ivory, col: 0xe9c1ad, age: .26 }
export const inner: Look = { ...ivory, col: 0xece6dc, age: .15 }
export const trim: Look = { ...ivory, col: 0x85392f, age: .18 }
export const band: Look = { ...trim, col: 0x742f28 }
export const wine: Look = { col: 0x782e2a, rough: .47, age: .11 }
export const sill: Look = { col: 0xfff2dd, rough: .6, age: .13 }
export const shade: Look = { col: 0x3d3734, rough: .85, age: .3 }
export const iron: Look = { col: 0x434c54, rough: .48, metal: .38, age: .22 }
export const rail: Look = { col: 0x9298a3, rough: .48, metal: .4, age: .1 }
export const granite: Look = { tex: TEX.concrete, col: 0x827a76, bump: .5, rough: .75, age: .4 }
export const white: Look = { col: 0xf6f3ea, rough: .6, age: .1 }
export const glass: Look = { col: 0x343a40, rough: .3, metal: .3, age: .09 }
export const brass: Look = { col: 0xe4ad5b, metal: .39, rough: .45, age: .14 }
export const tube: Look = { col: 0xfff3dc, glow: .6, rough: .55, age: 0 }
