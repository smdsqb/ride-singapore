import type { Point } from '../../geometry.ts'
import site from './site.json' with {type:'json'}

// The hotel is OpenStreetMap way 1598059420. The cinema has no outline on the map: its corners and heights were worked out
// from two pictures taken from opposite sides (aerial pictures, December 2026), with
// the hotel's corners, NH 65 and Cine Town Lane as fixed points. They are good to about 3 m in plan and 1 m in height.
export const AT=site.at as Point
export const at=([x,z]:Point):Point=>[x-AT[0],z-AT[1]]
export const BUILDING=(site.building as Point[]).map(at), HOTEL=(site.hotel as Point[]).map(at)

/** Two halls side by side, west to east x0..x1, eave and ridge heights above the ground at AT. */
export const HALLS=[
  {x0:-24,x1:7.5,z0:-26.3,z1:-1.3,eave:10.9,ridge:14.1},
  {x0:-24,x1:7.5,z0:3.7,z1:28.4,eave:11.1,ridge:14.2},
] as const
/** The panelled front block on the lane: south end (at the glass corner), bend, north end, and its two back corners. */
export const G1:Point=[13.5,14.5], G2:Point=[18.5,7.5], BEND:Point=[32.5,-19.5], NE:Point=[34.5,-27.5]
export const NW:Point=[11.5,-27], SW:Point=[11.5,4]
export const FRONT=Math.hypot(BEND[0]-G2[0],BEND[1]-G2[1])
/** A place in front of the block: s metres from the glass corner along the front, d metres out from the wall. World metres. */
export const before=(s:number,d:number):Point=>{
  const c=(BEND[0]-G2[0])/FRONT, k=(BEND[1]-G2[1])/FRONT
  return [AT[0]+G2[0]+c*s-k*d,AT[1]+G2[1]+k*s+c*d]
}
/** The ramp up to the opening in the front: along the wall, from the forecourt at the north to s 8. */
export const RAMP={foot:25.5,top:8.4,d0:1.9,d1:5.4,y0:-.75,y1:2.55} as const
/** The rounded glass corner, from G1 to G2, bulging to the south-east. */
export const GLASS_CORNER:Point[]=Array.from({length:9},(_,i)=>{
  const t=i/8, b=Math.sin(Math.PI*t)*2.5, l=Math.hypot(G2[0]-G1[0],G2[1]-G1[1])
  const c=(G2[0]-G1[0])/l, k=(G2[1]-G1[1])/l
  return [G1[0]+c*l*t-k*b,G1[1]+k*l*t+c*b]
})
