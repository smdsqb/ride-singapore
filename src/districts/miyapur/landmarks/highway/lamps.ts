import type { Ground } from '../../../../core/ground.ts'
import type { Lamp } from '../../../../props/lightgrid.ts'
import { SPANS } from './footbridge.ts'

// guess: tube lights under the roof of the covered walks, as such bridges usually have. No night picture of them was found.
export function lamps(g:Ground):Lamp[] {
  return SPANS.flatMap(({south:a,north:b,lanes})=>{
    const at=(t:number)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t] as const,L=Math.hypot(b[0]-a[0],b[1]-a[1])
    const y=Math.max(...lanes.flat().map(d=>g.base(...at(d/L))))+8.7
    return [.14,.38,.62,.86].map((t):Lamp=>{ const [x,z]=at(t); return {x,z,y,h:2.3,p:.4,long:1.2,along:0,rgb:[.86,.93,1]} })
  })
}
