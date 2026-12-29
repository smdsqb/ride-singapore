import { frame, type Point } from '../../geometry.ts'

// Plain gateway over the mouth of Road No 2, just off the highway. Read off a picture taken
// from above with a camera fitted to the school's mapped corners: four feet on one line,
// good to about a metre. (x to the east, z to the south.)
export const AT:Point=[588.7,-152.4]
export const {world,align}=frame(AT,0)
export const PIERS=[-6,-4.06,3.98,6], WIDE=.6, DEEP=.7
// Underside and top of the beam.
export const UNDER=4, TOP=4.7
