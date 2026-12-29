import type { Marks } from '../../../../people/marks.ts'
import { world } from './site.ts'
import { front } from './front.ts'

/** People stand on the forecourt and look at the front (it faces 112.7 degrees). */
const group=(u:number,v:number,n:number)=>{
  const [x,z]=world(front([u,v]))
  return {x,z,h:292.7,n,row:22.7,gap:1.14,hours:[8,20] as [number,number],note:'Forecourt'}
}

export const PEOPLE:Marks={
  wait:[group(-8.5,13.4,5),group(7,14.6,6),group(-26,8,4),group(23,9.5,4)],
  view:[group(-2.6,17.8,2),group(3.4,16.6,2)],
}
