import type { Landmark } from '../../../../landmarks/index.ts'
import { ring } from '../../geometry.ts'
import { AT, BUILDING, HOTEL, RAMP, before } from './site.ts'
import { halls, block, front, terrace, ramp } from './cinema.ts'
import { body, faces, arch, roofs } from './hotel.ts'

const cinema:Landmark={
  id:'cine-town',name:'Cine Town & Miraj Cinemas',at:AT,r:59,reach:340,closeReach:76,
  far(m) { halls(m,true);block(m,true);terrace(m,true);body(m);arch(m,true) },
  near:m=>{ halls(m);block(m) },
  parts:[terrace,front,ramp,m=>{ body(m);roofs(m) },faces,arch],
  solids(s,_,y) {
    for(const o of [BUILDING,HOTEL])ring(o,(a,b)=>s.addWall(a[0]+AT[0],a[1]+AT[1],b[0]+AT[0],b[1]+AT[1],y-4,y+13))
    // The arched front of the hotel, up to its glass wall, and the two posts of its porch.
    ring([[-910.2,-.8],[-906.3,-.8],[-906.3,12.6],[-910.2,12.6]],(a,b)=>s.addWall(...a,...b,y-4,y+13))
    for(const z of [-.2,11.9])s.addCircle(-900.5,z,.24,y-2,y+4)
    // The ramp is closed at its foot, so nobody rides through its side.
    const {foot,top,d0,d1}=RAMP
    ring([before(foot,d0),before(foot,d1),before(top-3.4,d1),before(top-3.4,d0)],(a,b)=>s.addWall(...a,...b,y-3,y+3.6))
  }
}
export default cinema
