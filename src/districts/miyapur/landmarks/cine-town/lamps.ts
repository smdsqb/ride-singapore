import type { Lamp } from '../../../../props/lightgrid.ts'
import type { Ground } from '../../../../core/ground.ts'
import { before } from './site.ts'

/** Plain lights under the edge of the front, over the ramp and the forecourt. */
export function lamps(g:Ground):Lamp[] {
  return [6,13,20,27].map(s=>{
    const [x,z]=before(s,.9), y=g.base(x,z)+4.6
    return {x,z,y,h:4.6,p:.5,long:1.1,along:-1.1,rgb:[1,.84,.62]}
  })
}
