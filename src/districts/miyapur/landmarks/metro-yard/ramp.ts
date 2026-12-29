// The lead comes down from its deck to the level of the yard. The pair of
// tracks next to it follows the same slope; curve.json gives it to the train.
import { runout } from '../../depot-lead.ts'

const PAIR=[436410993,1178109302]
/** Height in the world of the ramp beside a point of one of the two tracks; elsewhere far below. */
export function ramp(id:number,x:number,z:number) {
  if(!PAIR.includes(id)||z<-470)return -1e9
  let best=1e9,y=0
  for(const q of runout){const d=Math.hypot(q[0]-x,q[2]-z);if(d<best){best=d;y=q[1]}}
  return y
}
