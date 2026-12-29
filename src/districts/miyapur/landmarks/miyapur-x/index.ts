import type { Landmark } from '../../../../landmarks/index.ts'
import { ring } from '../../geometry.ts'
import { BOOTH } from './site.ts'
import { booth } from './square.ts'

// The crossing itself is open asphalt; the footbridge west of it and the flyover works are in ../highway.
const xroads:Landmark={
  id:'miyapur-x', name:'Miyapur X Roads',at:BOOTH,r:9,reach:240,
  far:m=>booth(m,true),near:m=>booth(m),
  solids(s,_,y){
    const [u,v]=BOOTH
    ring([[u-2.29,v-2.05],[u+2.29,v-2.05],[u+2.29,v+2.05],[u-2.29,v+2.05]],
      (a,b)=>s.addWall(...a,...b,y-.32,y+4.46))
  }
}
export default xroads
