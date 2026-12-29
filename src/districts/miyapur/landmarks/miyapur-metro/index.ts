// See docs/research/landmarks/miyapur-metro.json. The station frame rises
// with the rail deck. +s points towards JNTU, its right (+v) towards MDAV.
// The body comes from the kit of the metro stations; houses, arms, end walls
// and what stands on the roof are this station's own.
import { arc, framesAt, GAP, solar } from '../../../../landmarks/metro-stations/roof.ts'
import { boxSolid } from '../../../../landmarks/metro-stations/access.ts'
import { face as flat, LOOK, p3, q4 } from '../../../../landmarks/metro-stations/shape.ts'
import type { Pane } from '../../../../landmarks/metro-stations/spec.ts'
import type { Landmark, Part } from '../../../../landmarks/index.ts'
import { landmark, specOf, type Draw, type Station } from '../../../../landmarks/metro-stations/station.ts'
import { PLATFORM } from '../../transit.ts'
import { ARMS, arm, armClose, armFar, armSolid } from './arms.ts'
import { bar, barSolid, blank, face, footSolids, marigolds, middle, names, plates, railing, stalls } from './faces.ts'
import { COLUMNS, HOUSES, house, houseFar, mast, plant, SHAFT } from './houses.ts'
import { lining, sheet, steel, wall } from './looks.ts'

const site = { id:'miyapur-metro', name:'Miyapur Metro',
  a:[PLATFORM[0],PLATFORM[1]] as [number,number], b:[PLATFORM[2],PLATFORM[3]] as [number,number],
  platform:55.46,
}
// The middle stands open between the houses; the walls beyond are plain.
const OPEN=22.3, FAR_HALL=40.8
const wallWith=(s0:number,s1:number,way:[number,number]):Pane=>({s0,s1,kind:'wall',holes:[[way[0],way[1],-6.5,-3.4,'open']]})
const side=(H:number):Pane[]=>[wallWith(-H,-OPEN,[-37,-27]),{s0:-OPEN,s1:OPEN,kind:'open'},wallWith(OPEN,H,[27,37])]

// Solar modules: metres from the west end, read off three pictures (+-1 m).
// Two rows on each half, in two groups with the joint of the roof between.
const SUN:[number,number,0|1][]=[[9.8,94.3,0],[9.8,94.3,1],[104.4,130.6,0],[104.4,130.6,1]]
const JOINT=28.5
/** Joint across both halves: the western sheet lies a little higher and ends in a cap; a second, narrow seam 4 m before it. */
const joint=(k:1|-1):Draw=>()=>m=>{
  const V=Array.from({length:9},(_,i)=>GAP+(11.35-GAP)*i/8)
  for(const [s0,s1,h] of [[JOINT-.45,JOINT+.15,.24],[JOINT-4.15,JOINT-3.95,.06]] as const)for(let j=0;j<8;j++){
    const a=V[j],b=V[j+1],A=arc(a),B=arc(b)
    m.look(h>.1?LOOK.trim:LOOK.rim)
    q4(m,k,p3(s0,b,B+h),p3(s1,b,B+h),p3(s1,a,A+h),p3(s0,a,A+h))
    if(h>.1)for(const [s,d] of [[s0,-1],[s1,1]] as const)flat(m,k,[[a,A-.02],[b,B-.02],[b,B+h],[a,A+h]],s,d)
  }
}
/** Crossed rods in the open strip at both ends, in the middle and at the joint. */
const braces:Draw=S=>m=>{
  const at=framesAt(S),h=arc(GAP)-.45
  m.look(steel)
  for(const i of [0,11,16,at.length-2])for(const d of [-1,1])m.bar(p3(at[i],-d*GAP,h),p3(at[i+1],d*GAP,h),.05,.05,5)
}
const sunFar:Draw=S=>m=>{
  m.look({col:0x35435a,rough:.3,metal:.1,age:.45})
  for(const k of [1,-1])for(const [a,b,r] of SUN){const [v0,v1]=r?[5.45,7.5]:[2.45,4.45],s0=a-S.f.L/2,s1=b-S.f.L/2;q4(m,k,p3(s0,v1,arc(v1)+.3),p3(s1,v1,arc(v1)+.3),p3(s1,v0,arc(v0)+.3),p3(s0,v0,arc(v0)+.3))}
}

export const miyapur: Station = {
  site, ways:ARMS.map(a=>a.F),
  spec:f=>({f,bays:24,piers:10,wall,sheet,steel,lining,plain:true,hall:[-FAR_HALL,FAR_HALL],flights:[[-10.7,-23.5],[10.7,23.5]],sides:[side(f.L/2),side(f.L/2)]}),
  drains:[[-58,-46,46,59],[-58,-46,46,59]],
  near:[face(-1),face(1),names(false),blank,middle,plates,bar(),
    ...HOUSES.flatMap(h=>[house(h),plant(h),mast(h)]),...ARMS.flatMap(arm),
    S=>solar(S,SUN,1),S=>solar(S,SUN,-1),joint(1),joint(-1),braces],
  close:[names(true),...ARMS.flatMap(armClose)],
  far:[...HOUSES.flatMap(h=>[houseFar(h),mast(h,true)]),...ARMS.map(armFar),sunFar,bar(true)],
  solids(S,s) {
    for(const a of ARMS)armSolid(S,s,a)
    for(const {k,d,lift} of HOUSES){
      for(const [x,v,h] of COLUMNS)boxSolid(S,s,k,d*x-h,d*x+h,v-h,v+h,S.f.y(d*x,-8.15))
      if(lift)boxSolid(S,s,k,...order(d*SHAFT[0],d*SHAFT[1]),SHAFT[2],SHAFT[3],S.f.y(d*SHAFT[0],-8.15))
    }
    barSolid(S,s)
  },
}
const order=(a:number,b:number):[number,number]=>a<b?[a,b]:[b,a]
const station=landmark(miyapur)
// The footpaths west of the station load for themselves: railing, flower bed, the row of white cubicles.
const west:[number,number]=[1068,-168]
const beside=(d:Draw):Part=>(m,ctx,y)=>{const S=specOf(miyapur,ctx);S.f.draw(m,west,y,()=>d(S)(m))}
const footpaths:Landmark={
  id:'miyapur-metro-footpaths',name:'Footpaths west of Miyapur Metro',at:west,r:40,reach:240,closeReach:50,
  far:beside(stalls(true)),near:beside(railing),parts:[beside(stalls())],close:beside(marigolds),
  solids(s,ctx){footSolids(specOf(miyapur,ctx),s)},
}
export const each=[station,footpaths]
export default station
