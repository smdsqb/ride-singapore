import type { Ground } from '../../../../core/ground.ts'
import type { Lamp } from '../../../../props/lightgrid.ts'
import { angle, sheds, world } from './site.ts'

/** The lamps on arms along the south wall of the workshop, one over each door of the west gable, the open front. */
export function lamps(g:Ground):Lamp[] {
  const [W,E,,S]=sheds[2],along=angle*Math.PI/180
  const at=(u:number,v:number,h:number,p:number,long=1.3):Lamp=>{const [x,z]=world([u,v]);return {x,z,y:g.base(x,z)+h,h,p,long,along,rgb:[1,.93,.82]}}
  const out:Lamp[]=[]
  for(let i=0;i<=18;i+=2)out.push(at(W+(E-W)*i/18,S+1.6,8.3,.6))
  for(const v of [44.4,31.6])out.push(at(W-1.4,v,6.4,.5))
  for(const v of [12,28,45])out.push(at(E+2,v,5.6,.55))
  return out
}
