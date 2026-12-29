import type { Ground } from '../../../../core/ground.ts'
import type { Lamp } from '../../../../props/lightgrid.ts'
import { AT, DRIVE, world } from './site.ts'

// The forecourt's ceiling lights can be seen in the photo. guess: two tubes over the drive of the car park.
export function lamps(g:Ground):Lamp[] {
  const floor=g.base(...AT),light=(u:number,v:number,h:number,p:number):Lamp=>{ const [x,z]=world([u,v]); return {x,z,y:floor+h,h,p,long:.3,along:0,rgb:[1,.9,.74]} }
  return [light(22.2,6,6.2,.8),light(22.2,-1,6.2,.7),light(17,3.4,6.2,.7),light(17,-5,6.2,.6),light(DRIVE,4,2.75,.45),light(DRIVE,-4,2.75,.4)]
}
