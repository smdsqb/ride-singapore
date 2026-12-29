import type { Ground } from '../../../../core/ground.ts'
import type { Lamp } from '../../../../props/lightgrid.ts'
import { GATE, world } from './campus.ts'

// Small lamps on the two gate posts and a few tubes under the galleries, baked into the
// lamp grid so that no extra light pass is needed (guess: no night picture is known).
export function lamps(g: Ground): Lamp[] {
  const light = (u:number,v:number,h:number,p:number,long=1): Lamp => {
    const [x,z] = world([u,v])
    return { x,z,y:g.base(x,z)+h,h,p,long,along:-.067,rgb:[1,.87,.66] }
  }
  return [
    ...[-1,1].map(s=>light(GATE[0]+.4,GATE[1]+s*3.7,2.75,.42,1.16)),
    light(-25.2,13.4,2.95,.14,1.26), light(1.4,13.7,2.95,.14,1.26), light(22.3,14.1,2.95,.14,1.26),
    light(33.4,-10.2,2.95,.13,1.26), light(33.4,4.5,2.95,.13,1.26),
  ]
}
