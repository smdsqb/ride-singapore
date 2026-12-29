import type { Marks } from '../../../../people/marks.ts'
import { before } from './site.ts'

export const PEOPLE:Marks={
  wait: [-3,2,8,28].map((s,i)=>{
    const [x,z]=before(s,7.4)
    return {x,z,n:i%2?4:3,h:307+i*12,hours:[11,23],note:'Waiting in front of the cinema'}
  })
}
