// The four white houses through which one leaves the ticket hall, two on each
// side, with flat roofs. Corners solved from three pictures from the air; the
// open side, the arches and the railings from two street photos.
import type { Mesher } from '../../../../core/mesh.ts'
import { bx, face, LOOK, p3, q4, railing, wa, wq, type P2 } from '../../../../landmarks/metro-stations/shape.ts'
import type { Spec } from '../../../../landmarks/metro-stations/spec.ts'
import type { Draw } from '../../../../landmarks/metro-stations/station.ts'
import { beam, lamp, post, roofing, wall } from './looks.ts'

/** Near and far end along the line, inner and outer face across it. Levels from the platform. */
export const NEAR=22.3, FAR=41, IN=10, OUT=21.7
export const TOP=-1.5, FASCIA=-3.2, FLOOR=-7.3, UNDER=-8.15
export interface House { k:1|-1; d:1|-1; /** a lift goes down to the footpath */ lift?:boolean; mast?:{ s:number; v:number; h0:number; h1:number } }
// South-west, south-east, north-west, north-east. Three of them carry a white
// antenna drum; none is to be seen on the fourth.
export const HOUSES:House[]=[
  { k:1,d:-1,mast:{ s:-34,v:16.8,h0:6.5,h1:11.1 } },
  { k:1,d:1,lift:true,mast:{ s:38.2,v:18,h0:3.8,h1:8.6 } },
  { k:-1,d:-1,lift:true,mast:{ s:-34.5,v:17.4,h0:9.1,h1:13.3 } },
  { k:-1,d:1 },
]
/** Columns under a house: |s|, v, half size. */
export const COLUMNS:[number,number,number][]=[[40.45,16.45,.45],[23,16.45,.45],[23,21.1,.4]]
/** Lift shaft: |s| from, to, v from, to. guess: place under the house; one is seen in m8.png. */
export const SHAFT=[27.6,31.8,17.7,21.5] as const
// Both ends of a stretch in the right order for either half of the station.
const span=(d:number,a:number,b:number):[number,number]=>d>0?[a,b]:[-b,-a]

/** Flat arch between two uprights: what is left between its curve and a level line above. */
function arch(m:Mesher,k:number,s:number,dir:1|-1,v0:number,v1:number,foot:number,crown:number,top:number,n=8) {
  const c=(v0+v1)/2,w=(v1-v0)/2,h=(v:number)=>foot+(crown-foot)*Math.sqrt(Math.max(0,1-((v-c)/w)**2))
  for(let i=0;i<n;i++){
    const a=v0+(v1-v0)*i/n,b=v0+(v1-v0)*(i+1)/n
    face(m,k,[[a,h(a)],[b,h(b)],[b,top],[a,top]] as P2[],s,dir)
  }
}
/** The same as a beam of some thickness, with its underside. */
function archBeam(m:Mesher,k:number,s0:number,s1:number,v0:number,v1:number,foot:number,crown:number,top:number) {
  arch(m,k,s0,-1,v0,v1,foot,crown,top);arch(m,k,s1,1,v0,v1,foot,crown,top)
  const c=(v0+v1)/2,w=(v1-v0)/2,h=(v:number)=>foot+(crown-foot)*Math.sqrt(Math.max(0,1-((v-c)/w)**2)),n=8
  for(let i=0;i<n;i++){
    const a=v0+(v1-v0)*i/n,b=v0+(v1-v0)*(i+1)/n
    q4(m,k,p3(s0,a,h(a)),p3(s1,a,h(a)),p3(s1,b,h(b)),p3(s0,b,h(b)))
  }
}

export const house=(H:House):Draw=>S=>m=>{
  const {k,d}=H,[s0,s1]=span(d,NEAR,FAR),end=d*FAR,dir=d as 1|-1
  // Roof with a low parapet all round.
  m.look(wall)
  bx(m,k,s0,s1,IN,OUT,FASCIA,TOP,'itb')
  for(const v of [IN+.18,OUT-.18])wq(m,k,s0+.18,s1-.18,TOP-.5,TOP,v,TOP,v<15)
  for(const [s,q] of [[s0+.18,1],[s1-.18,-1]] as const)wa(m,k,s,q,IN+.18,OUT-.18,TOP-.5,TOP)
  m.look(beam)
  bx(m,k,s0,s1,OUT-.18,OUT,TOP,TOP+.02,'b');bx(m,k,s0,s1,IN,IN+.18,TOP,TOP+.02,'b')
  bx(m,k,s0,s0+.18,IN,OUT,TOP,TOP+.02,'b');bx(m,k,s1-.18,s1,IN,OUT,TOP,TOP+.02,'b')
  m.look(roofing)
  q4(m,k,p3(s0,OUT,TOP-.5),p3(s1,OUT,TOP-.5),p3(s1,IN,TOP-.5),p3(s0,IN,TOP-.5))
  // Ceiling, floor and underside.
  m.look(LOOK.inner)
  q4(m,k,p3(s0,IN,FASCIA),p3(s1,IN,FASCIA),p3(s1,OUT,FASCIA),p3(s0,OUT,FASCIA))
  m.look({...LOOK.floor,col:0x8b8f8e})
  q4(m,k,p3(s0,OUT,FLOOR),p3(s1,OUT,FLOOR),p3(s1,IN-.3,FLOOR),p3(s0,IN-.3,FLOOR))
  m.look(beam)
  bx(m,k,s0,s1,IN,OUT,UNDER,FLOOR,'ti')
  // Closed wall towards the middle of the station, also seen from inside.
  const near=d*NEAR
  m.look(wall);wa(m,k,near,-dir as 1|-1,IN,OUT,FLOOR,FASCIA,TOP)
  m.look(LOOK.inner);wa(m,k,near+d*.2,dir,IN,OUT-.2,FLOOR,FASCIA)
  // Outer face: closed in the inner part, a wide opening with a railing beside the stair.
  const [a,b]=span(d,NEAR,33.4),[o0,o1]=span(d,33.4,40.2)
  m.look(wall);wq(m,k,a,b,FLOOR,FASCIA,OUT,TOP)
  const [c0,c1]=span(d,40.2,FAR);bx(m,k,c0,c1,OUT-.6,OUT,FLOOR,FASCIA,'tb')
  const [j0,j1]=span(d,33.2,33.4);bx(m,k,j0,j1,OUT-.2,OUT,FLOOR,FASCIA,'tbo')
  m.look(LOOK.inner);wq(m,k,a,b,FLOOR,FASCIA,OUT-.2,FASCIA,false)
  railing(m,[[o0,k*(OUT-.1),FLOOR],[o1,k*(OUT-.1),FLOOR]],1.1,1.7)
  // End face over the footpath: a flat arch above, a railing, an arched beam below.
  m.look(wall)
  arch(m,k,end,dir,IN,16.05,FASCIA-1.15,FASCIA-.05,FASCIA)
  m.look(beam);arch(m,k,end-d*.3,-dir as 1|-1,IN,16.05,FASCIA-1.15,FASCIA-.05,FASCIA)
  const [p0,p1]=span(d,40.1,FAR);m.look(wall);bx(m,k,p0,p1,16.05,16.85,FLOOR,FASCIA,'tb')
  railing(m,[[end-d*.12,k*(IN+.1),FLOOR],[end-d*.12,k*16.05,FLOOR]],1.1,1.5)
  m.look(beam)
  for(const q of [40.45,23]){const [e0,e1]=span(d,q-.3,q+.3);archBeam(m,k,e0,e1,IN,16.05,UNDER-1.55,UNDER-.35,UNDER)}
  for(const [s,v,h] of COLUMNS){const [e0,e1]=span(d,s-h,s+h);m.look(LOOK.grey);bx(m,k,e0,e1,v-h,v+h,S.f.low(d*s,k*v)-.5,UNDER,'tb')}
  // Lamps under the ceiling: the open side glows at night.
  m.look(lamp)
  for(const s of [26,31,36])for(const v of [13,18.6]){const [e0,e1]=span(d,s-.6,s+.6);q4(m,k,p3(e0,v-.08,FASCIA-.03),p3(e1,v-.08,FASCIA-.03),p3(e1,v+.08,FASCIA-.03),p3(e0,v+.08,FASCIA-.03))}
  if(H.lift){
    const [e0,e1]=span(d,SHAFT[0],SHAFT[1]),g=Math.min(S.f.low(e0,k*SHAFT[3]),S.f.low(e1,k*SHAFT[2]))
    m.look(wall);bx(m,k,e0,e1,SHAFT[2],SHAFT[3],g-.5,UNDER,'tb')
    m.look(LOOK.rail);const x=d*SHAFT[1],c=(SHAFT[2]+SHAFT[3])/2;wa(m,k,x+d*.03,dir,c-.75,c+.75,g,g+2.3)
    m.look(LOOK.steelDark);wa(m,k,x+d*.04,dir,c-.02,c+.02,g+.05,g+2.2)
    m.look(lamp);wa(m,k,x+d*.05,dir,c-.45,c+.45,g+2.42,g+2.6)
  }
}
/** What stands on the roofs: cooling units, a cabinet, tanks, ducts. Kinds and places as far as m8.png and m9.png show them. */
export const plant=(H:House):Draw=>()=>m=>{
  const {k,d}=H,y=TOP-.5,unit=(s:number,v:number,l:number,w:number,h:number,grille=true)=>{
    m.look({col:0xd9dbd8,rough:.55,metal:.2,age:.45});bx(m,k,d*s-l/2,d*s+l/2,v-w/2,v+w/2,y+.12,y+.12+h,'')
    if(grille){m.look(post);wq(m,k,d*s-l*.36,d*s+l*.36,y+.3,y+h-.05,v+w/2+.012,1e9)}
  }
  if(d<0)for(let i=0;i<4;i++)unit(24.2+i*.05,12.4+i*2.1,.75,1.25,1.05)
  else { unit(33.2,16.4,1.5,1.1,1.7);unit(37.8,14.6,1.3,.8,.9) }
  unit(29.5,19.6,1.1,.75,.95);unit(31.2,19.6,1.1,.75,.95)
  m.look(roofing);const [a,b]=d>0?[25,28.4]:[-39.5,-36.6];bx(m,k,a,b,11.6,13.4,y,y+.7,'b')
  m.look({col:0xcfd2cf,rough:.5,age:.5})
  m.bar(p3(d*32,k*11.2,y+.12),p3(d*39.6,k*11.2,y+.12),.06,.06,5);m.bar(p3(d*32,k*11.2,y+.12),p3(d*32,k*19.6,y+.12),.06,.06,5)
}
/** Telecom mast: thin pole with a white drum in two parts. */
export const mast=(H:House,far=false):Draw=>()=>m=>{
  if(!H.mast)return
  const {s,v,h0,h1}=H.mast,k=H.k,y=TOP-.5,x=k*v,n=far?6:16
  m.look(LOOK.rail).bar([x,y,-s],[x,h0,-s],.11,.09,far?4:8)
  if(!far){
    m.look(post);bx(m,k,s-.35,s+.35,v-.35,v+.35,y,y+.2,'b');bx(m,k,s-.16,s+.16,v-.2,v+.2,y+1.2,y+2.1,'')
    for(const [a,b] of [[.9,.3],[-.7,.7],[-.2,-1]] as const)m.bar([x+b*1.6,y,-s+a*1.6],[x,y+3.6,-s],.025,.025,4)
  }
  m.look({col:0xeff1f0,rough:.5,age:.3})
  const mid=(h0+h1)/2,r=.82
  if(far){m.bar([x,h0,-s],[x,h1,-s],r,r,n,true);return}
  m.push().move(x,h0,-s);m.lathe(0,0,0,[[0,0],[r,0],[r,mid-h0-.04],[r-.05,mid-h0-.04],[r-.05,mid-h0+.04],[r,mid-h0+.04],[r,h1-h0],[0,h1-h0]],n);m.pop()
}
export const houseFar=(H:House):Draw=>S=>m=>{
  const {k,d}=H,[s0,s1]=span(d,NEAR,FAR)
  m.look(wall);bx(m,k,s0,s1,IN,OUT,FASCIA,TOP,'i');bx(m,k,...span(d,NEAR,33.4),IN,OUT,UNDER,FASCIA,'it')
  m.look(beam);bx(m,k,...span(d,33.4,FAR),IN,OUT,UNDER,FLOOR,'i')
  const [c0,c1]=span(d,40.1,FAR);bx(m,k,c0,c1,16.05,16.85,S.f.low(d*40.4,k*16.4)-.5,FASCIA,'tb')
  if(H.lift){m.look(wall);bx(m,k,...span(d,SHAFT[0],SHAFT[1]),SHAFT[2],SHAFT[3],S.f.low(d*30,k*19)-.5,UNDER,'tb')}
}
