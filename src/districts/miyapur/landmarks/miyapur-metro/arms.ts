// The four ways down. Each leaves the end of its house level, falls in one
// straight slope and ends in a covered landing raised a few steps over the
// footpath. One shallow vault of ribbed sheet follows it from end to end.
import type { Mesher, V3 } from '../../../../core/mesh.ts'
import type { Solids } from '../../../../core/solids.ts'
import { escalator, level, run, stair, stairSolid, type Flight } from '../../../../landmarks/metro-stations/access.ts'
import { farArm } from '../../../../landmarks/metro-stations/far.ts'
import { across } from '../../../../landmarks/metro-stations/boards.ts'
import { bx, LOOK, p3, type P2 } from '../../../../landmarks/metro-stations/shape.ts'
import type { Spec } from '../../../../landmarks/metro-stations/spec.ts'
import type { Draw } from '../../../../landmarks/metro-stations/station.ts'
import { label } from '../../lettering.ts'
import { lamp, lining, navy, post, sheet, white } from './looks.ts'

const V0=16.9, V1=21.6
export interface Arm { k:1|-1; d:1|-1; /** where the slope of the cover ends, where the cover ends: metres from the middle */ low:number; foot:number; /** an escalator on the outer side */ esc?:boolean; F:Flight }
// Share of the height at which the covered landing lies: about 1.2 m, seven steps, over the footpath.
const LOW=.845
const make=(k:1|-1,d:1|-1,low:number,foot:number,esc=false):Arm=>{
  const mid=44.7+(low-46.5)*.5
  const way:P2[]=[[41,0],[44.7,0],[mid,LOW*.5],[mid+1.7,LOW*.5],[low,LOW],[foot-2.5,LOW],[foot-.3,1]]
  return {k,d,low,foot,esc,F:{k,v0:V0,v1:V1,way:way.map(([s,t]):P2=>[s*d,t]),roof:'none',solidFoot:true}}
}
// Bends and feet of the covers: two pictures each on the south side; on the
// north side one, checked against the mapped steps (ways 1410831810, 1411063611).
export const SW=make(1,-1,58.3,69.8,true), SE=make(1,1,59.5,68), NW=make(-1,-1,62.6,76), NE=make(-1,1,63,73,true)
export const ARMS=[SW,SE,NW,NE]

const RISE=.78, HALF=2.62, MID=(V0+V1)/2
/** Edge of the cover along the way: (s, level). */
const edge=(S:Spec,A:Arm):P2[]=>{
  const pts=run(S,A.F),foot=pts[5][1]
  return [[A.d*40.3,-4.95],[A.d*45.4,-4.95],[A.d*A.low,foot+3.05],[A.d*(A.foot+.25),foot+2.95]]
}
function vault(m:Mesher,k:number,at:P2[],up:boolean,n:number) {
  const e=up?0:-.05
  let len=0
  for(let i=0;i+1<at.length;i++){
    const [A,B]=at[i][0]<at[i+1][0]?[at[i],at[i+1]]:[at[i+1],at[i]],l=Math.hypot(B[0]-A[0],B[1]-A[1])
    let u=0,pa=-1,pb=-1
    for(let j=0;j<=n;j++){
      const t=2*j/n-1,v=MID+t*HALF,h=RISE*(1-t*t)+e,ny=HALF/(2*RISE),q=Math.hypot(t,ny)*(up?1:-1)
      // The ribs of the sheet run across the way, over the arch.
      const a=m.v(k*v,A[1]+h,-A[0],k*t/q,ny/q,0,len,u),b=m.v(k*v,B[1]+h,-B[0],k*t/q,ny/q,0,len+l,u)
      if(j){if((k>0)===up)m.tri(pa,a,b).tri(pa,b,pb);else m.tri(pa,b,a).tri(pa,pb,b)}
      pa=a;pb=b;u+=2*HALF/n
    }
    len+=l
  }
}
const cover=(A:Arm):Draw=>S=>m=>{
  const at=edge(S,A),pts=run(S,A.F),{k,d}=A
  m.look(sheet);vault(m,k,at,true,12);m.look(lining);vault(m,k,at,false,12)
  // Rims, edge beams, posts from the cheeks, bent ribs under the sheet.
  m.look(post)
  for(const v of [MID-HALF,MID+HALF])for(let i=0;i<3;i++)m.bar(p3(at[i][0],k*v,at[i][1]-.03),p3(at[i+1][0],k*v,at[i+1][1]-.03),.07,.07,6)
  const rib=(s:number,h:number)=>{
    const n=8,P=Array.from({length:n+1},(_,j):V3=>{const t=2*j/n-1;return p3(s,k*(MID+t*HALF),h+RISE*(1-t*t)-.1)})
    for(let j=0;j<n;j++)m.bar(P[j],P[j+1],.05,.05,4)
  }
  const from=42,to=A.foot,n=Math.round((to-from)/3.1)
  for(let i=0;i<=n;i++){
    const s=d*(from+(to-from)*i/n),h=level(at,s),g=Math.max(level(pts,s),S.f.low(s,k*MID))-.1
    m.look(post);rib(s,h)
    for(const v of [V0+.08,V1-.08]){bx(m,k,s-.06,s+.06,v-.06,v+.06,g,h+.12,'tb')}
    if(i%2===0){m.look(lamp);bx(m,k,s-.05,s+.05,MID-.6,MID+.6,h+RISE-.24,h+RISE-.18,'t')}
  }
  // Closed gable of the front arch: a thin rim only, as in the photo.
  m.look(LOOK.trim);const e=at[3]
  for(let j=0;j<12;j++){const t=(i:number)=>2*i/12-1,h=(x:number)=>e[1]+RISE*(1-x*x);m.bar(p3(e[0],k*(MID+t(j)*HALF),h(t(j))),p3(e[0],k*(MID+t(j+1)*HALF),h(t(j+1))),.045,.045,4)}
}
// Beside an escalator the stair is narrower between the two level parts.
const steps=(A:Arm):Draw=>S=>m=>{
  if(!A.esc){stair(S,A.F)(m);return}
  const {F}=A,w=F.way
  stair(S,{...F,way:w.slice(0,2),solidFoot:false})(m)
  stair(S,{...F,v1:V1-1.8,way:w.slice(1,5),solidFoot:false})(m)
  stair(S,{...F,way:w.slice(4)})(m)
  const pts=run(S,F)
  escalator(m,A.k,V1-1.72,V1-.06,[[pts[1][0]-A.d*1.1,pts[1][1]],[pts[4][0]+A.d*1.9,pts[4][1]]])
}
/** Blue lit board under the front arch with the name of the station. Letters of the arms were not legible and are left out. */
const board=(A:Arm,sides:boolean):Draw=>S=>m=>{
  const e=edge(S,A)[3]
  across(m,e[0]-A.d*.35,A.d,A.k*MID,e[1]-.38,()=>{
    if(!sides){m.look({...navy,glow:.3}).box(0,0,0,3.1,.62,.12,'');m.look(LOOK.trim).box(0,-.04,0,3.16,.04,.15,'').box(0,.62,0,3.16,.04,.15,'')}
    m.look({...white,glow:.75});label(m,'station_te',-.72,.31,.065,1.25,.36,.02,sides);label(m,'station_en',.74,.31,.065,1.2,.36,.02,sides)
  })
}
export const arm=(A:Arm):Draw[]=>[steps(A),cover(A)]
export const armClose=(A:Arm):Draw[]=>[board(A,false),board(A,true)]
export const armFar=(A:Arm):Draw=>S=>m=>{
  farArm(S,A.F)(m)
  const at=edge(S,A),k=A.k
  for(const up of [true,false]){m.look(up?sheet:lining);vault(m,k,at,up,4)}
}
export const armSolid=(S:Spec,s:Solids,A:Arm)=>stairSolid(S,s,A.F)
