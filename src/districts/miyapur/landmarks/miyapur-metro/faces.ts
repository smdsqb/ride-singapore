// End walls, name boards, the height bar over the southern carriageway and the
// number plates on the piers. After metro-cw.png (east end, 2020s) and
// hatena-20201027103458.jpg (west end, October 2020).
import type { Mesher } from '../../../../core/mesh.ts'
import type { Solids } from '../../../../core/solids.ts'
import { words } from '../../../../build/letters.ts'
import { across, lit } from '../../../../landmarks/metro-stations/boards.ts'
import { end } from '../../../../landmarks/metro-stations/ends.ts'
import { bx, LOOK, p3, wa } from '../../../../landmarks/metro-stations/shape.ts'
import type { Spec } from '../../../../landmarks/metro-stations/spec.ts'
import type { Draw } from '../../../../landmarks/metro-stations/station.ts'
import { pierAt } from '../../../../landmarks/metro-stations/under.ts'
import { label } from '../../lettering.ts'
import { louvre, navy, post, red, wall, white } from './looks.ts'

const plate={col:0x33404f,rough:.5,age:.2}
const SLOTS=[[2.1,4.95,-5.5,-4.4,'dark'],[5.5,9.5,-5.5,-4.4,'dark']] as const
export const face=(d:1|-1):Draw=>S=>m=>{
  end(S,{dir:d,left:[...SLOTS],right:d>0
    ? [[2.6,5.7,-6.7,-3.66,'open'],[6,9.2,-6.7,-3.66,'open']]
    : [4.9,6.2,7.5,8.8].map(v=>[v-.25,v+.25,-5.45,-4.95,'dark'] as const)})(m)
  if(d<0)return
  const H=S.f.L/2
  // Roller shutters behind the two balconies, and the room over the platform.
  m.look(louvre);for(const [a,b] of [[2.8,4.7],[6.2,8.1]])wa(m,-1,H-2.36,1,a,b,-6.68,-4.35)
  m.look(wall);bx(m,-1,H-3.2,H,6.9,10,.02,2.9,'b')
  m.look(LOOK.black);for(const v of [7.95,9])wa(m,-1,H+.01,1,v-.22,v+.22,1.45,1.95)
}
/** Names in two columns with a bar; over them a plain round plate in the colours of the operator, without its emblem. */
export const names=(sides:boolean):Draw=>S=>m=>{
  for(const d of [-1,1] as const)across(m,d*S.f.L/2,d,d*7.6,0,()=>{
    if(!sides){
      lit(m,S)
      m.look(navy).bar([0,-1.85,.03],[0,-1.85,.11],.46,.46,24,true)
      m.look(white).bar([0,-1.85,.1],[0,-1.85,.125],.33,.33,24,true)
      m.look(plate).box(0,-3.78,.05,.05,1.05,.06)
    }
    m.look(plate)
    label(m,'station_te',-1.02,-3.02,.04,1.72,.44,.07,sides)
    label(m,'station_en',.95,-3,.04,1.5,.4,.07,sides)
    label(m,'station_hi',-.86,-3.56,.04,1.36,.4,.07,sides)
    label(m,'station_ur',.78,-3.56,.04,1.16,.36,.07,sides)
  })
}
/** The board under the girder carries an advertisement in the photo; here it is a plain field. */
export const blank:Draw=S=>m=>across(m,S.f.L/2,1,0,0,()=>{
  m.look(post).box(0,-7.55,.06,3.6,3.6,.12,'')
  m.look({col:0xcfdfe6,glow:.25,rough:.5,age:.15}).box(0,-7.42,.13,3.36,3.34,.03,'')
  m.look({col:0x3f7fa3,glow:.25,rough:.5,age:.15}).box(0,-5.1,.15,3.36,.62,.02,'')
})

// ---- height bar: solved from m9.png, form and text from metro-cw.png
/** The inner post was measured at v 2 (+-0.5 m); it stands 0.75 m further in, clear of a carriageway of four lanes. */
export const BAR={s:81.3,v0:.9,v1:19.4,posts:[1.25,16] as const,clear:5.5}
export const bar=(far=false):Draw=>S=>m=>{
  const g=S.f.low(BAR.s,8),y=g+BAR.clear,s=BAR.s
  m.look(white);bx(m,1,s-.09,s+.09,BAR.v0,BAR.v1,y,y+.32,'')
  for(const v of BAR.posts){m.look(white);bx(m,1,s+.1,s+.36,v-.14,v+.14,S.f.low(s,v)-.4,y+.75,'');if(!far){m.look(red);wa(m,1,s+.365,1,v-.1,v+.1,g+2.2,g+2.32)}}
  if(far)return
  across(m,s+.09,1,0,0,()=>{
    // Seen from the traffic: v runs to the left. Red squares and red round reflectors by turns.
    const n=19
    for(let i=0;i<n;i++){
      const x=-(BAR.v0+.5+(BAR.v1-BAR.v0-1)*i/(n-1))
      if(i===7||i===13)continue
      m.look(red)
      if(i%2)m.bar([x,y+.16,.005],[x,y+.16,.03],.1,.1,12,true);else m.box(x,y+.06,.012,.2,.2,.02,'n')
    }
    for(const i of [7,13]){
      const x=-(BAR.v0+.5+(BAR.v1-BAR.v0-1)*i/(n-1))
      m.look(LOOK.steelDark);for(let a=-3;a<=3;a++)for(const b of [.08,.16,.24])m.box(x+a*.08,y+b-.015,.005,.03,.03,.01,'nb')
    }
    // The caution board. Its Telugu lines are left out: no contours of them exist here.
    m.look({col:0x0f6b4b,glow:.12,rough:.5,age:.2}).box(-9.4,y+.02,.06,2.5,1.62,.06,'')
    m.look({...white,glow:.3})
    const line=(s:string,h:number,e:number,b=.15)=>words(m,s,-9.4,y+.09+h*.7,.092,e*.69,{w:b,mid:true})
    line('METRO STATION',1.38,.12);line('CAUTION',1.12,.16,.19)
    line('Vehicles of height more than 5.50 mtrs',.88,.08);line('are not permitted through this station',.7,.08)
  })
}
export const barSolid=(S:Spec,s:Solids)=>{
  for(const v of BAR.posts){const [x,z]=S.f.at(BAR.s+.23,v),y=S.f.ground0(BAR.s,v);s.addCircle(x,z,.2,y-.4,y+BAR.clear+.7)}
}
/** Number plates on the piers (A 635 at the east end, falling to the west) and the blue parking board on the first one. */
export const plates:Draw=S=>m=>{
  const P=pierAt(S)
  P.forEach((s,i)=>across(m,s+1.46,1,0,0,()=>{
    const g=S.f.low(s,0),n='A '+(635-(P.length-1-i))
    m.look({...navy,glow:.05}).box(-.55,g+4.75,.01,.72,.3,.03,'n')
    m.look(white);words(m,n,-.55,g+4.82,.045,.17,{w:.16,mid:true})
    if(i<P.length-1)return
    m.look({...navy,glow:.08}).box(-.1,g+2.4,.01,1.25,1.95,.04,'n')
    m.look(white)
    const line=(t:string,h:number,e:number)=>words(m,t,-.1,g+h,.055,e,{w:.16,mid:true})
    line('Free',3.62,.15);line('2 & 4 Wheeler',3.36,.13);line('Metro Rail',3.1,.13);line('Parking',2.84,.13)
    m.bar([.25,g+2.52,.055],[.25,g+2.68,.055],.018,.018,4);m.bar([.25,g+2.68,.055],[.37,g+2.68,.055],.018,.018,4);m.bar([.37,g+2.68,.055],[.37,g+2.5,.055],.018,.018,4)
  }))
}
/** What the open middle shows from the road: the brown lift shaft and four blank panels on the railing of the hall. */
export const middle:Draw=()=>m=>{
  m.look({col:0x8a6552,rough:.9,age:.45});bx(m,1,-1.3,1.6,8.4,9.75,-7.3,-.6,'tb')
  m.look({col:0xc9ced0,rough:.5,age:.3})
  for(const [s,w,h] of [[-6.4,2,-3],[7.6,1.9,-3],[-5,3.2,-7.1],[6.1,3.4,-7]])bx(m,1,s-w/2,s+w/2,9.98,10.04,h,h+(h<-5?1.55:1.25),'')
  // Shallow raised field on the south wall near the west end.
  m.look(wall);bx(m,1,-68,-59.6,10,10.04,-4.1,-2,'i')
}

// ---- on the footpaths
/** Row of three white cubicles without a pitched roof beside the south footpath, a blue sheet at its west end (m7, m8 and m9.png). guess: height, what they hold; the doors face away and are not visible. */
export const STALLS={s0:-92.5,s1:-77,v0:18.4,v1:23.4,h:3}
export const stalls=(far=false):Draw=>S=>m=>{
  const {s0,s1,v0,v1,h}=STALLS,g=S.f.low((s0+s1)/2,21),w=(s1-s0)/3
  m.look({...wall,col:0xd2d0c8});bx(m,1,s0,s1,v0,v1,g-.4,g+h-.5,'b')
  if(far)return
  for(let i=0;i<3;i++){const a=s0+w*i;for(const [p,q,r,t] of [[a,a+.18,v0,v1],[a+w-.18,a+w,v0,v1],[a,a+w,v0,v0+.18],[a,a+w,v1-.18,v1]])bx(m,1,p,q,r,t,g+h-.5,g+h,'b')}
  m.look({col:0x3f8fce,rough:.5,metal:.1,age:.5});bx(m,1,s0-3.6,s0,v0+.4,v1-.5,g+2.35,g+2.43,'')
  m.look(post);for(const v of [v0+.6,v1-.7])bx(m,1,s0-3.5,s0-3.42,v,v+.08,g-.2,g+2.35,'tb')
}
/** Brown railing along the north carriageway west of the station with a steel rail on top, and the bed of marigolds behind it (photo of October 2020). Its west end is a guess; it stands behind the kerb of a carriageway of four lanes. */
export const RAIL={s0:-124,s1:-78,v:-15.8}
export const railing:Draw=S=>m=>{
  const {s0,s1,v}=RAIL,n=Math.round((s1-s0)/2.3),w=(s1-s0)/n,k=-1,c=-v
  for(let i=0;i<n;i++){
    const a=s0+w*i,b=a+w,g=S.f.low((a+b)/2,v)+.17
    m.look({col:0x5a2a22,rough:.6,age:.4});bx(m,k,a-.04,a+.04,c-.04,c+.04,g-.2,g+1.12,'b')
    for(const y of [.12,.92])bx(m,k,a+.04,b-.04,c-.02,c+.02,g+y,g+y+.06,'')
    for(let q=a+.19;q<b-.08;q+=.15)bx(m,k,q-.014,q+.014,c-.014,c+.014,g+.18,g+.92,'tb')
    m.look({col:0xb9bec1,rough:.35,metal:.6});m.bar(p3(a,v,g+1.2),p3(b,v,g+1.2),.032,.032,6)
    m.look({col:0x6b4a33,rough:.95,age:.6});bx(m,k,a,b,c+.1,c+.66,g-.1,g+.1,'b')
  }
}
export const marigolds:Draw=S=>m=>{
  // Small yellow heads, a few of them orange; the leaves are plants (STATION_TREES in pipeline/miyapur/depot_patch.py).
  const {s0,s1,v}=RAIL
  for(let s=s0+.2,i=0;s<s1;s+=.14,i++){
    const r=((i*7)%11)/11,q=((i*5)%13)/13
    if(i%9===4)continue
    const x=s+r*.1,z=v-.22-q*.36,g=S.f.low(x,v)+.37+.1*(((i*3)%7)/7)
    m.look({col:(i*5)%9<8?0xf6d832:0xeea022,rough:.85});m.bar(p3(x,z,g-.012),p3(x,z,g+.02),.03,.022,6,true)
  }
}
export const footSolids=(S:Spec,s:Solids)=>{
  const wallOf=(a:number,p:number,b:number,q:number,lo:number,hi:number)=>{const [x,z]=S.f.at(a,p),[u,w]=S.f.at(b,q);s.addWall(x,z,u,w,lo,hi)}
  const {s0,s1,v0,v1,h}=STALLS,g=S.f.ground0((s0+s1)/2,21)
  for(const [a,p,b,q] of [[s0,v0,s1,v0],[s1,v0,s1,v1],[s1,v1,s0,v1],[s0,v1,s0,v0]])wallOf(a,p,b,q,g-.4,g+h)
  const y=S.f.ground0((RAIL.s0+RAIL.s1)/2,RAIL.v);wallOf(RAIL.s0,RAIL.v,RAIL.s1,RAIL.v,y-.6,y+1.3)
}
