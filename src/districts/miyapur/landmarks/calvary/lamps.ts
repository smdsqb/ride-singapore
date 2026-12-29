import type { Ground } from '../../../../core/ground.ts'
import type { Lamp } from '../../../../props/lightgrid.ts'
import { world } from './site.ts'
import { front } from './front.ts'

export function lamps(g:Ground):Lamp[]{
  function light(u:number,v:number,h:number,p:number):Lamp{
    const [x,z]=world(front([u,v]))
    return {x,z,y:g.base(x,z)+h,h,p,long:1.91,along:.396,rgb:[1,.86,.68]}
  }
  // guess: no picture shows the place after dark. Plain lights under the balcony, at the two stairs and at the covered ways in.
  return [light(-6,2,3.5,.5),light(6,2,3.5,.5),light(-16,9,3.4,.5),light(16,9,3.4,.5),light(-10,19,2.8,.5),light(8,20,2.8,.5)]
}
