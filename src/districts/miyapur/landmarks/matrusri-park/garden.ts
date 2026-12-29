import { TEX } from '../../../../core/texindex.ts'
import type { Look } from '../../../../core/mesh.ts'
import { frame, type Point } from '../../geometry.ts'
import site from './site.json' with {type:'json'}

export const AT=site.origin as Point
export const {world,align}=frame(AT,site.angle)
export const {field,radius,angle}=site

// The wall seen along Road No 2. It ends at the lane on the north side, where the
// ground is open. The school's own wall closes the south side.
const [a,b]=site.half
export const WALL:readonly [Point,Point]=[[a,-b+1],[a,b]]
export const HIGH=1.05
export const render:Look={tex:TEX.concrete,col:0xa39a8f,rough:.92,age:.6,bump:.4}
export const stone:Look={tex:TEX.stone_rubble,col:0x958474,rough:.93,bump:.8,age:.5}
export const earth:Look={tex:TEX.dust_gravel,col:0xcf9a78,rough:.95,age:.4,bump:.4}
export const lime:Look={col:0xd8c3ac,rough:.95,age:.5}
