import type { Marks } from '../../../../people/marks.ts'
import { world } from './site.ts'

// Between the fence and the lane, where people stand before a show: at the car park's gate and in front of the long gate.
// guess: no picture shows where they wait. The photo has one man sitting at the car park.
const mark=(u:number,v:number)=>{ const [x,z]=world([u,v]); return {x,z,h:254,n:3,hours:[11,23] as [number,number]} }

export const PEOPLE:Marks={
  wait:[{...mark(-15,16.2),gap:.95,row:345,note:'At the gate of the car park'},{...mark(23.5,16),gap:1.02,row:345,note:'Before the long gate'}],
}
