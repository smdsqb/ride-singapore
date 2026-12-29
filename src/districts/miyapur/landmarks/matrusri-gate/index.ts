import type { Landmark } from '../../../../landmarks/index.ts'
import type { Mesher } from '../../../../core/mesh.ts'
import { TEX } from '../../../../core/texindex.ts'
import { AT, DEEP, PIERS, TOP, UNDER, WIDE, align, world } from './site.ts'

const pale={tex:TEX.plaster_clean,col:0xb9bab8,rough:.85,age:.55}
function gate(m:Mesher,far=false) {
  m.look(pale)
  for(const x of PIERS) m.box(x,-.4,0,WIDE,UNDER+.4,DEEP,far?'bt':'b')
  const w=PIERS[3]-PIERS[0]+WIDE
  // guess: how deep the beam is from front to back.
  m.box(0,UNDER,0,w,TOP-UNDER,1.5,'')
}

const landmark:Landmark={
  id:'matrusri-gate',name:'Gateway of Road No 2',at:AT,r:8,reach:230,
  far:align(m=>gate(m,true)),near:align(m=>gate(m)),
  solids(s,_,y) {
    for(const x of PIERS) s.addCircle(...world([x,0]),.42,y-.4,y+TOP)
  },
}
export default landmark
