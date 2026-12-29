import { frame, type Point } from '../../geometry.ts'

// Fit to the four corners of w355958976. Local x runs north along the lane, local z east towards it.
// Everything that is not the outline was read off the owner's web photo (see the facts file): about half a metre either way.
export const AT:Point=[-240.30,-46.45]
export const { align,world }=frame(AT,-105.813)
export const A=23.852,B=11.21
export const footprint:Point[]=[[-A,-B],[A,-B],[A,B],[-A,B]]

/** Frame of the building: pillars, beams, ribs and roof battens all stand on it. */
export const BAY=3.35
/** The part of the ground floor that is a car park on pillars ends here; north of it the upper floors hang over the forecourt. */
export const NORTH=13.2
/** Middle of the bay through which cars drive in, right under the building to the yard behind it. */
export const DRIVE=-5.5*BAY

/** Line of the fence along the lane, and what stands on it from south to north. */
export const FENCE=15.3
type Piece=[kind:'wall'|'bars'|'gate'|'stone'|'pier',from:number,to:number]
export const fence:Piece[]=[
  ['pier',-24.1,-23.3],['gate',-23.3,-19.55],
  ['gate',-17.3,-14.2],['stone',-14.2,-12.75],['wall',-12.75,6.6],
  ['bars',6.6,10.2],['pier',10.2,11.35],['bars',11.35,24.05],['pier',24.05,25],
  ['gate',25,31.9],['pier',31.9,32.4],
]
