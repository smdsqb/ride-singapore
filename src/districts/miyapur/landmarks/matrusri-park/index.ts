// OSM way 883215530, an unnamed park beside the school. A picture from above shows a bare
// playground of red earth with trees along its edges. Only the cricket strip is made up.
import type { Landmark } from '../../../../landmarks/index.ts'
import { AT, HIGH, WALL, align, field, world } from './garden.ts'
import { lines, wall } from './fence.ts'
import { kites } from './kites.ts'
import { STUMP, strip } from './wicket.ts'

const park:Landmark={
  id:'matrusri-park', name:'Matrusri Park', at:AT, r:78,
  ...kites(),
  reach:262,
  far:align(m=>wall(m,true)),
  near:align(m=>wall(m)), parts:[align(strip),align(lines)],
  solids(s,_,y) {
    s.addWall(...world(WALL[0]),...world(WALL[1]),y-.4,y+HIGH+.05)
    for(const k of [-1,1]) s.addCircle(...world([field[0]+k*STUMP,field[1]]),.13,y,y+.76)
  },
}
export default park
