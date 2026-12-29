// Every track that is mapped at ground level: 45 ways of OpenStreetMap, each
// drawn as two rails on a grey strip of sleepers. Wire posts stand where the
// pictures show them, every 45 m or so.
import type { Mesher, V3 } from '../../../../core/mesh.ts'
import type { Landmark } from '../../../../landmarks/index.ts'
import { TEX } from '../../../../core/texindex.ts'
import { along, dense, inWorld, inYard, layout, local, mast, steel, tracks, world, type Level, type Track } from './site.ts'
import type { Point } from '../../geometry.ts'
import { ramp } from './ramp.ts'

const bed={tex:TEX.stone_rubble,col:0x6f6a63,rough:.95,age:.5}, sleeper={tex:TEX.concrete,col:0x7d7972,rough:.92,age:.6}
export const UP=.12
/** One track. Rails are open below: nobody sees them from there. */
export function track(m:Mesher,p:V3[],far=false,flush=false) {
  if(far){m.look(sleeper).sweep(p,[[-1.05,.02],[1.05,.02]],false);return}
  if(!flush){
    m.look(bed).sweep(p,[[-2,-.35],[-1.35,.02],[1.35,.02],[2,-.35]],false)
    m.look(sleeper).sweep(p,[[-1.2,.05],[1.2,.05]],false)
  }
  m.look(steel);for(const d of [-.75,.75])m.sweep(p,[[d-.05,.04],[d-.04,.2],[d+.04,.2],[d+.05,.04]],false)
}
// Long tracks belong to both halves of the yard: each draws its own side of x = SPLIT.
const SPLIT=1172
function runs(t:Track,west:boolean,d:number):Point[][] {
  const out:Point[][]=[];let run:Point[]=[]
  const q=dense(t.p,d)
  for(let i=1;i<q.length;i++){
    if(((q[i-1][0]+q[i][0])/2<SPLIT)===west){if(!run.length)run.push(q[i-1]);run.push(q[i])}
    else if(run.length){out.push(run);run=[]}
  }
  if(run.length)out.push(run)
  return out
}
// Where a road or a concrete floor crosses the tracks the rails lie level with it.
const roads=layout.roads.map(r=>[r.p as Point[],r.w/2+.4] as const),floors=layout.slabs
const yards=layout.yards.map(y=>y.p as Point[])
const inside=(p:Point[],x:number,y:number)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[d,e]=p[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c}
function paved(x:number,z:number) {
  const [u,v]=local(x,z)
  if(yards.some(p=>inside(p,u,v)))return true
  if(floors.some(([a,b,c,d])=>u>a&&u<b&&v>c&&v<d))return true
  return roads.some(([p,w])=>p.some((b,i)=>{
    if(!i)return false
    const a=p[i-1],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)))
    return Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z)<w
  }))
}
const rails=(west:boolean)=>(m:Mesher,h:Level,y:number)=>{
  const up=(id:number,flush:boolean)=>(x:number,z:number)=>flush?h(x,z)-.16:Math.max(h(x,z)+UP,ramp(id,x,z)-y)
  for(const t of tracks)if(!t.in)for(const r of runs(t,west,4)){
    let run:Point[]=[r[0]],flush=paved(...r[0]),gap=0
    const done=()=>{if(run.length>1)track(m,along(run,up(t.id,flush)),false,flush)}
    for(let i=1;i<r.length;i++){
      const [a,b]=r[i-1],[c,d]=r[i],f=paved((a+c)/2,(b+d)/2)
      if(f!==flush){if(run[run.length-1]!==r[i-1])run.push(r[i-1]);done();run=[r[i-1]];flush=f;gap=0}
      // On open ground a corner every 24 m or at a bend is enough.
      gap++
      const n=r[i+1],bend=n?Math.abs((c-a)*(n[1]-d)-(d-b)*(n[0]-c)):1
      if(!n||gap>=6||bend>.12){run.push(r[i]);gap=0}
    }
    done()
  }
}
const strips=(west:boolean)=>(m:Mesher,h:Level)=>{for(const t of tracks)if(!t.in)for(const r of runs(t,west,90))track(m,along(r,h,.1),true)}
const half=(id:number,west:boolean)=>tracks.filter(t=>t.id===id).flatMap(t=>runs(t,west,24))

/** Portal over several tracks, in the frame of the sheds. */
function portal(m:Mesher,u:number,v0:number,v1:number,h:Level) {
  const y=7.2
  m.look(mast)
  for(const v of [v0,v1]){m.box(u-.14,h(u,v)-.2,v,.07,y+1,.26);m.box(u+.14,h(u,v)-.2,v,.07,y+1,.26);for(let k=1;k<8;k+=2)m.box(u,h(u,v)+k*.95,v,.3,.06,.2,'')}
  const g=h(u,(v0+v1)/2)
  m.box(u,g+y-.1,(v0+v1)/2,.12,.1,v1-v0,'');m.box(u,g+y+.55,(v0+v1)/2,.12,.1,v1-v0,'')
  for(let v=v0;v<v1-1;v+=1.5)m.bar([u,g+y,v],[u,g+y+.6,v+.75],.03,.03,3)
}
/** Single post with a bracket over one track. */
export function wirePost(m:Mesher,x:number,y:number,z:number,dx:number,dz:number) {
  m.look(mast)
  m.box(x,y-.3,z,.24,7.6,.24)
  m.bar([x,y+6.6,z],[x+dx*2.9,y+6.9,z+dz*2.9],.035,.035,4);m.bar([x,y+5.5,z],[x+dx*2.7,y+5.75,z+dz*2.7],.03,.03,4)
}
/** Posts beside a line at even distances. */
export function posts(m:Mesher,p:readonly Point[],side:number,gap:number,h:Level,from=12) {
  let s=-from
  for(let i=1;i<p.length;i++){
    const [a,b]=p[i-1],[c,d]=p[i],l=Math.hypot(c-a,d-b),dx=(c-a)/l,dz=(d-b)/l
    while(s+gap<l){s+=gap;const x=a+dx*s-dz*side,z=b+dz*s+dx*side;if(s>=0)wirePost(m,x,h(x,z),z,dz*Math.sign(side),-dx*Math.sign(side))}
    s-=l
  }
}

const atWest=world([60,-20])
export const sidings:Landmark={
  id:'miyapur-sidings',name:'Depot sidings',at:atWest,r:350,reach:300,
  far:inWorld(atWest,strips(true)),
  near:inWorld(atWest,rails(true)),
  parts:[inYard(atWest,(m,h)=>{for(const u of [-62,-18,26,70])portal(m,u,-69.5,-37,h);portal(m,112,-64,-22,h);portal(m,112,2,46,h)}),
    inWorld(atWest,(m,h)=>{for(const p of half(1178110359,true))posts(m,p,2.6,48,h)})],
}
const atEast:Point=[1240,-540]
export const throat:Landmark={
  id:'miyapur-throat',name:'Depot approach tracks',at:atEast,r:356,reach:300,
  far:inWorld(atEast,strips(false)),
  near:inWorld(atEast,rails(false)),
  parts:[inWorld(atEast,(m,h)=>{for(const p of [...half(1178109302,false),...half(1178110359,false)])posts(m,p,2.7,46,h);for(const p of half(1178118760,false))posts(m,p,-2.7,46,h)})],
}
