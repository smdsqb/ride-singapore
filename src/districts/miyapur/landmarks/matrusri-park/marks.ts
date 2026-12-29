import type { Mark, Marks } from '../../../../people/marks.ts'
import { angle, world } from './garden.ts'

function group(u:number,v:number,h:number,n:number,note:string):Mark{
  const [x,z]=world([u,v])
  return {x,z,h:h+angle,n,gap:1.01,hours:[5,21],note}
}
export const PEOPLE:Marks={
  view:[group(19.9,11,316,3,'By the boundary line'),group(-17.6,-6.5,95,2,'Watching the game')],
  way:[group(30,-27,200,3,'Coming in from the lane')],
  wait:[group(-41,8,80,2,'In the shade'),group(44,-12,260,2,'Under the big tree')],
}
