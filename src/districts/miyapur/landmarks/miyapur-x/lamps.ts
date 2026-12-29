import type { Ground } from '../../../../core/ground.ts'
import type { Lamp } from '../../../../props/lightgrid.ts'
import { BOOTH } from './site.ts'

export function lamps(g:Ground):Lamp[]{
  const [x,z]=[BOOTH[0],BOOTH[1]-2.33]
  return [{x,z,y:g.base(x,z)+3.41,h:3.41,p:.59,long:1.46,along:0,rgb:[1,.854,.639]}]
}
