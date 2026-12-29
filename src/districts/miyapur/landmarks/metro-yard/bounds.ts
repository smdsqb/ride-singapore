// The boundary wall all round the depot: grey precast concrete between posts,
// about 2.6 m high (length of its shadow in m8.png and m10.png). Nobody rides
// in: both gates are shut, as the pictures and the map ("private") say.
import type { Mesher } from '../../../../core/mesh.ts'
import type { Landmark } from '../../../../landmarks/index.ts'
import type { Point } from '../../geometry.ts'
import { concrete, dense, fascia, inWorld, layout, type Level } from './site.ts'

export const H=2.6
// Pieces that close the ring where the highway side was hidden in the pictures. guess: their course.
const CLOSE:Point[][]=[
  [[1212,-347],[1216,-335]],[[1226,-331],[1238,-318]],
  [[1283,-242],[1276.5,-240]],[[1269,-239],[1246,-240],[1241.5,-262],[1246.5,-290]],[[1303,-756],[1298,-761]],
]
export const GATE:[Point,Point]=[[1276.5,-240],[1269,-239]]
export const RING=[...(layout.walls as Point[][]),...CLOSE]
/** Two mapped roads from the substation run in here; the wall leaves them open. guess: whether these gates are shut. */
export const OPEN:Point[]=[[1249,-836.8],[1292,-770.3]]
/** The wall without its openings. */
export const pieces=(p:readonly Point[])=>{
  const out:Point[][]=[];let run:Point[]=[]
  const flush=()=>{if(run.length>1)out.push(run);run=[]}
  for(let i=1;i<p.length;i++){
    const [a,b]=p[i-1],[c,d]=p[i],l=Math.hypot(c-a,d-b),at=(s:number):Point=>[a+(c-a)*s/l,b+(d-b)*s/l]
    let s=0
    for(const [x,z] of OPEN.slice().sort((q,r)=>Math.hypot(q[0]-a,q[1]-b)-Math.hypot(r[0]-a,r[1]-b))){
      const t=((x-a)*(c-a)+(z-b)*(d-b))/l
      if(t<0||t>l||Math.hypot(a+(c-a)*t/l-x,b+(d-b)*t/l-z)>2)continue
      if(!run.length)run.push(at(s));run.push(at(Math.max(s,t-3.6)));flush();s=Math.min(l,t+3.6)
    }
    if(!run.length)run.push(at(s));run.push(at(l))
  }
  flush();return out
}
const ALL=()=>RING.flatMap(pieces)
const look={...concrete,col:0x9d9a92,age:.75}

function wall(m:Mesher,p:readonly Point[],h:Level,far=false) {
  const q=dense(p,far?60:12)
  m.look(look).sweep(q.map(([x,z])=>[x,h(x,z),z]),[[-.09,-.5],[-.09,H],[.09,H],[.09,-.5]],false)
  if(far)return
  for(let i=1;i<q.length;i++){
    const [a,b]=q[i-1],[c,d]=q[i],l=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(l/3))
    for(let k=0;k<n;k++){const x=a+(c-a)*k/n,z=b+(d-b)*k/n;m.push().move(x,h(x,z)-.4,z).turn(Math.atan2(d-b,c-a)*180/Math.PI).box(0,0,0,.24,H+.5,.3);m.pop()}
  }
}
/** Two shut leaves of bars before the road to the highway. */
function gate(m:Mesher,h:Level) {
  const [[a,b],[c,d]]=GATE,l=Math.hypot(c-a,d-b)
  m.push().move(a,h((a+c)/2,(b+d)/2),b).turn(Math.atan2(d-b,c-a)*180/Math.PI)
  m.look(look);for(const x of [0,l])m.box(x,-.3,0,.6,3.2,.6)
  m.look(fascia)
  for(const y of [.25,1.2,2.2])m.box(l/2,y,0,l-.6,.07,.06,'')
  for(let x=.5;x<l-.3;x+=.22)m.box(x,.2,0,.035,2.05,.035,'')
  m.pop()
}
const at:Point=[1000,-660]
export const bounds:Landmark={
  id:'miyapur-depot-wall',name:'Depot boundary wall',at,r:520,reach:120,
  far:inWorld(at,(m,h)=>{for(const p of ALL())wall(m,p,h,true)}),
  near:inWorld(at,(m,h)=>{for(const p of ALL().slice(0,1))wall(m,p,h)}),
  parts:[inWorld(at,(m,h)=>{for(const p of ALL().slice(1))wall(m,p,h);gate(m,h)})],
  solids(s,ctx) {
    for(const p of [...ALL(),GATE]){
      const q=dense(p,12)
      for(let i=1;i<q.length;i++){
        const [a,b]=q[i-1],[c,d]=q[i],lo=Math.min(ctx.ground.base(a,b),ctx.ground.base(c,d)),hi=Math.max(ctx.ground.base(a,b),ctx.ground.base(c,d))
        s.addWall(a,b,c,d,lo-.5,hi+H)
      }
    }
  },
}
