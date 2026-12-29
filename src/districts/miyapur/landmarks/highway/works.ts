// The digging for the flyover between Allwyn and Miyapur X Roads, which began in December 2026: the median
// is a sandy strip behind blue sheets, with piers in every stage. What a site looks like is taken from the
// one published photo (docs/research/landmarks/highway.json); which pier stands where is a guess.
// Everything follows the stations in median.json, so a narrower median needs only `pipeline/miyapur/nh65_works.py`.
import type { Ctx } from '../../../../core/types.ts'
import { BUCKET, PATTERN, type Look, type Mesher, type V3 } from '../../../../core/mesh.ts'
import { TEX } from '../../../../core/texindex.ts'
import type { Landmark, Part } from '../../../../landmarks/index.ts'
import { panel, type Point } from '../../geometry.ts'
import { cage, dumper, excavator } from '../miyapur-x/equipment.ts'
import stations from './median.json' with { type:'json' }

type Station=[x:number,z:number,nx:number,nz:number,half:number]
const ALL=stations as Station[]
/** The kerb of the median is this much higher than the carriageway. */
const KERB=.2
/** The fences stand this far inside the outer edge of the kerb, so that nothing is over a lane. */
export const INSIDE=.4

const sand:Look={tex:TEX.dust_gravel,col:0x9f8a6c,bump:.9,rough:.97,age:.3}
const earth:Look={tex:TEX.soil_red,col:0x8a7560,bump:1,rough:.97,age:.3}
const rock:Look={tex:TEX.granite_rock,col:0xc3b7a4,bump:.5,rough:.92,age:.3}
const blue:Look={col:0x2d7dba,metal:.12,rough:.55,age:.42}
const pale:Look={col:0x69a9c9,rough:.62,age:.5}
const rust:Look={col:0x8a5638,metal:.25,rough:.75,age:.6}
const wood:Look={tex:TEX.plywood,col:0xa98050,rough:.85,age:.5}
const jute:Look={tex:TEX.fabric,col:0x8d7354,bump:.7,rough:.96,age:.5}
const concrete:Look={tex:TEX.concrete,col:0xb3ab9f,rough:.93,bump:.5,age:.5}
const yellow:Look={col:0xe2ab2a,rough:.6,age:.36}
const black:Look={col:0x1d1e20,rough:.6,age:.25}
const white:Look={col:0xe9e8e2,rough:.55,age:.3}
const tin:Look={tex:TEX.corrugated,col:0xb6b8b6,metal:.4,rough:.5,age:.45}
const tarp:Look={tex:TEX.tarpaulin,col:0x2a7fc4,rough:.55,age:.35}
const dark:Look={col:0x201d1a,rough:.95,age:.2}

/** The same small numbers every time, so that a place looks alike from far and near and on every visit. */
const noise=(n:number)=>{ const v=Math.sin(n*127.1+11.7)*43758.5453; return v-Math.floor(v) }

// ---------------------------------------------------------------- pieces, standing on y=0, x along the road
/** Formwork of a pier: steel panels with ribs and walers, scaffold on both sides, reinforcement standing out of it. */
function formwork(m:Mesher,h:number,far=false) {
  const w=2.1,d=3.3
  m.look({...blue,col:0x246a9f}).box(0,.1,0,w,h-.1,d,'bt')
  m.look(dark).box(0,h-.35,0,w-.12,.02,d-.12,'b')
  if(far)return
  m.look(concrete).box(0,-.1,0,w+.7,.24,d+.8)
  m.look(blue)
  const nx=4,nz=6,rows=Math.round(h/.46)
  for(let j=0;j<=rows;j++) {
    const y=.12+(h-.2)*j/rows,t=j%2?.07:.1
    for(const s of [-1,1]){ m.box(0,y,s*(d/2+.07),w+.28,t,.14,''); m.box(s*(w/2+.07),y,0,.14,t,d,'ns') }
  }
  for(const s of [-1,1]) {
    for(let i=0;i<=nx;i++)m.box((i/nx-.5)*w,.1,s*(d/2+.05),.09,h-.08,.11,'')
    for(let i=0;i<=nz;i++)m.box(s*(w/2+.05),.1,(i/nz-.5)*d,.11,h-.08,.09,'')
  }
  for(const s of [-1,1]) {
    const z=s*(d/2+.3),e=s*(d/2+1.15)
    for(const x of [-.75,.75]) {
      m.bar([x,0,z],[x,h+.35,z],.03,.03,5).bar([x,0,e],[x,h+.35,e],.03,.03,5)
      for(let j=1;j<7;j++)m.bar([x,j*h/6.6,z],[x,j*h/6.6,e],.022,.022,4)
    }
    for(let j=1;j<7;j+=2)m.bar([-.75,j*h/6.6,e],[.75,j*h/6.6,e],.022,.022,4)
    m.look(wood).box(0,h*.72,(z+e)/2,1.7,.05,.8,''); m.look(blue)
  }
  starters(m,w-.36,d-.36,h-.4,h+1.25)
}
/** Bars standing in a rectangle, each a little off the upright. */
function starters(m:Mesher,w:number,d:number,y0:number,y1:number,nx=6,nz=10) {
  m.look(rust)
  let k=0
  const one=(x:number,z:number)=>{ k++; m.bar([x,y0,z],[x+(noise(k)-.5)*.16,y1-noise(k+90)*.35,z+(noise(k+40)-.5)*.16],.018,.018,4) }
  for(let i=0;i<=nx;i++)for(const s of [-1,1])one((i/nx-.5)*w,s*d/2)
  for(let i=1;i<nz;i++)for(const s of [-1,1])one(s*w/2,(i/nz-.5)*d)
}
/** Reinforcement of a pier before its formwork: bars, ties all the way up, a few props. */
function steelwork(m:Mesher,h:number,far=false) {
  const w=1.5,d=2.7
  if(far){ m.look({...rust,tex:PATTERN.mesh,pitch:.3,fill:.2},BUCKET.CUT); for(const t of [0,90,180,270]){ m.push().turn(t); panel(m,0,0,(t%180?w:d)/2,t%180?d:w,h); m.pop() } return }
  m.look(concrete).box(0,-.1,0,w+.9,.28,d+.9)
  starters(m,w,d,.1,h+.9)
  for(let j=0;j<Math.round(h/.3);j++) {
    const y=.35+j*.3
    for(const s of [-1,1])m.bar([-w/2-.02,y,s*(d/2+.02)],[w/2+.02,y,s*(d/2+.02)],.013,.013,3).bar([s*(w/2+.02),y,-d/2],[s*(w/2+.02),y,d/2],.013,.013,3)
  }
  m.look(blue)
  for(const s of [-1,1])m.bar([s*(w/2+1.3),0,.3],[s*w/2,h*.62,.3],.035,.035,5)
}
/** The same wrapped in wet jute while the concrete hardens. */
function wrapped(m:Mesher,h:number,far=false) {
  const w=1.5,d=2.7,n=far?1:9,k=far?1:8
  m.look(concrete).box(0,-.1,0,w+.9,.28,d+.9)
  for(const t of [0,90,180,270]) {
    m.push().turn(t)
    const half=(t%180?d:w)/2,z=(t%180?w:d)/2
    // The cloth hangs in lengths, slack between the strings that hold it.
    m.look(jute)
    const id=Array.from({length:k+1},(_,j)=>Array.from({length:n+1},(_,i)=>{
      const e=i===0||i===n,o=e?.02:.13*noise(i*3+j*11+t)
      return m.v(-half+2*half*i/n,.12+(h-.12)*j/k,z+o,e?(i?.5:-.5):(noise(i+j*7+t)-.5)*.5,(noise(i*7+j+t)-.5)*.5,1,i*.3,j*.5)
    }))
    for(let j=0;j<k;j++)for(let i=0;i<n;i++)m.tri(id[j][i],id[j][i+1],id[j+1][i+1]).tri(id[j][i],id[j+1][i+1],id[j+1][i])
    m.pop()
  }
  if(!far){ m.look(rust); for(const y of [.9,1.8,2.7,3.6])for(const s of [-1,1])m.bar([-w/2-.1,y,s*(d/2+.12)],[w/2+.1,y,s*(d/2+.12)],.012,.012,3).bar([s*(w/2+.12),y,-d/2-.1],[s*(w/2+.12),y,d/2+.1],.012,.012,3) }
  m.look(jute).quad([-w/2,h,d/2],[w/2,h,d/2],[w/2,h,-d/2],[-w/2,h,-d/2])
  if(!far)starters(m,w-.3,d-.3,h-.1,h+1.1,4,7)
}
/** A heap with an uneven foot and stones on it. */
function heap(m:Mesher,r:number,h:number,seed:number,look=earth,far=false,stones=9) {
  const n=far?6:14,k=far?2:5,p=(i:number,j:number):V3=>{
    const a=-(i%n)/n*Math.PI*2,t=j/k,q=r*(1-t)*(.82+.36*noise(seed+(i%n)*1.7))+(t===1?0:.08)
    return [Math.cos(a)*q*1.25,(j===0?-.12:h*Math.sin(t*1.45)*(.86+.28*noise(seed+i%n+j*17))),Math.sin(a)*q]
  }
  m.look(look)
  for(let i=0;i<n;i++)for(let j=0;j<k;j++) {
    const a=p(i,j),b=p(i+1,j),c=j===k-1?[0,h,0] as V3:p(i+1,j+1),d=j===k-1?c:p(i,j+1)
    if(j===k-1){ const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],N:V3=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]]
      m.tri(m.v(...a,...N,a[0],a[2]),m.v(...b,...N,b[0],b[2]),m.v(...c,...N,c[0],c[2])) }
    else m.quad(a,b,c,d,a[0]+i,j)
  }
  if(!far)for(let i=0;i<stones;i++){ const a=noise(seed+i*5)*6.28,q=r*(.35+.75*noise(seed+i*9)); stone(m,Math.cos(a)*q*1.25,Math.max(0,h*(1-q/r)*.9),Math.sin(a)*q,.1+.17*noise(seed+i*3),seed+i) }
}
/** A broken stone with six uneven sides. */
function stone(m:Mesher,x:number,y:number,z:number,r:number,seed:number) {
  const q=Array.from({length:6},(_,i):V3=>{ const a=-i/6*6.283,k=r*(.7+.5*noise(seed*7+i)); return [x+Math.cos(a)*k,y+r*.25*noise(seed+i*2),z+Math.sin(a)*k] })
  const top:V3=[x+r*.2*(noise(seed)-.5),y+r*(.6+.5*noise(seed+2)),z],low=(p:V3):V3=>[p[0],y-r*.5,p[2]]
  m.look(rock)
  for(let i=0;i<6;i++){ const a=q[i],b=q[(i+1)%6],N=(u:V3,v:V3,w:V3):V3=>{ const e=[v[0]-u[0],v[1]-u[1],v[2]-u[2]],f=[w[0]-u[0],w[1]-u[1],w[2]-u[2]]; return [e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]] },k=N(a,b,top)
    m.quad(low(a),low(b),b,a); m.tri(m.v(...a,...k,a[0],a[2]),m.v(...b,...k,b[0],b[2]),m.v(...top,...k,top[0],top[2])) }
}
function skip(m:Mesher) {
  m.look(blue)
  for(const s of [-1,1]){ m.box(s*.72,.05,0,.05,1.05,1.1,''); m.box(0,.05,s*.55,1.44,1.05,.05,'') }
  m.box(0,.05,0,1.44,.05,1.1,''); m.look(dark).box(0,.6,0,1.38,.02,1.04)
}
function pipes(m:Mesher) {
  m.look(white)
  for(let i=0;i<8;i++){ const z=(i-3.5)*.16; m.bar([-1.7+noise(i)*.5,.12+.05*(i%2),z+noise(i+4)*.3],[1.5+noise(i+8)*.6,.5+.3*noise(i+3),z-.25+noise(i+6)*.5],.055,.055,8,true) }
}
function bundle(m:Mesher) {
  m.look(wood); for(const x of [-2.2,0,2.2])m.box(x,0,0,.12,.1,1.1)
  m.look(rust); for(let i=0;i<14;i++)m.bar([-3.4+noise(i)*.6,.13+(i%3)*.04,(i-6.5)*.07],[3.2+noise(i+5)*.6,.13+(i%3)*.04,(i-6.5)*.07+(noise(i+2)-.5)*.2],.016,.016,4)
}
/** The yellow box of the site office under a loose tin roof. */
function office(m:Mesher) {
  m.look(concrete).box(0,-.05,0,2.7,.15,1.7)
  m.look(yellow).box(0,.1,0,2.5,1.95,1.5)
  m.look(black).box(.55,.2,.76,.78,1.7,.03); m.box(-.65,.95,.76,.7,.6,.03)
  m.push().move(0,2.12,0).tilt(5); m.look(tin).box(0,0,0,3.1,.05,2.2,''); m.pop()
  for(const [x,z] of [[-1.2,-.8],[.9,.7],[1.2,-.6]] as const)stone(m,x,2.2,z,.13,x*9+z)
}
/** Chevron board on two black and white posts. `left`: points to local -x. */
function chevrons(m:Mesher,left:boolean) {
  for(const x of [-.5,.5])for(let i=0;i<7;i++)m.look(i%2?black:white).box(x,i*.24,0,.07,.24,.07,'b')
  for(const back of [0,180]) {
    m.push().turn(back)
    m.look(black).box(0,1.5,.045,1.25,.4,.02,'n')
    if(!back) {
      m.look({...yellow,col:0xffc21c,glow:.16})
      for(let i=-1;i<=1;i++)for(const s of [-1,1]) {
        const e=left?-1:1,x=i*.4,a:V3=[x+e*.13,1.7,.057],b:V3=[x-e*.07,1.7+s*.17,.057],w=.14
        const q=[a,b,[b[0]-w*e,b[1],b[2]] as V3,[a[0]-w*e,a[1],a[2]] as V3]
        if(s*e>0)m.quad(q[0],q[1],q[2],q[3]); else m.quad(q[3],q[2],q[1],q[0])
      }
    }
    m.pop()
  }
}

// ---------------------------------------------------------------- the strip
type Item=[s:number,t:number,turn:number,draw:(m:Mesher,far:boolean)=>void,half:number,massive?:boolean]
interface Site { id:string; name:string; from:number; to:number; thin?:boolean; items:Item[] }
const plain=(f:(m:Mesher)=>void)=>(m:Mesher,far:boolean)=>{ if(!far)f(m) }
const SITES:Site[]=[
  { id:'flyover-works-1',name:'Flyover works, NH 65',from:-905,to:-815,items:[
    [15,0,0,(m,f)=>formwork(m,3.6,f),3,true],[24,-1.6,20,(m,f)=>heap(m,2.1,1.35,3,earth,f),2.6],[24.5,-2,0,plain(m=>{m.push().move(0,.95,0); skip(m); m.pop()}),1],[27.5,-1.8,70,plain(m=>{m.push().move(0,.35,0); pipes(m); m.pop()}),1.6],
    [33,1.5,0,plain(bundle),1],[47,0,0,(m,f)=>wrapped(m,4.3,f),1.6,true],[55,-2.1,0,(m,f)=>heap(m,1.3,.7,8,tarp,f,0),1.6],[62,2,0,plain(office),1.2],[79,0,0,(m,f)=>steelwork(m,4.4,f),1.6,true],[86,1.7,40,(m,f)=>heap(m,1.7,1,15,earth,f),2.1],
  ]},
  { id:'flyover-works-2',name:'Flyover works, NH 65',from:-812,to:-724,items:[
    [10,0,0,(m,f)=>{ for(const x of [-1.5,1.5]){ m.push().move(x,0,0); if(f)m.look(rust).bar([0,0,0],[0,2.4,0],1,1,6); else cage(m,2.4); m.pop() } },1.2,true],[19,1.6,0,(m,f)=>heap(m,2,1.3,21,earth,f),2.5],
    [36,-.4,0,(m,f)=>excavator(m,f),2.2,true],[45.6,-.2,0,(m,f)=>dumper(m,f),1.5,true],[56,1.9,0,(m,f)=>heap(m,1.9,1.2,27,earth,f),2.4],[70,0,0,(m,f)=>formwork(m,3.6,f),3,true],[79,-1.9,0,plain(bundle),1],[82.5,1.8,0,plain(skip),1],
  ]},
  { id:'flyover-works-3',name:'Flyover works, NH 65',from:-677,to:-585,items:[
    [14,0,0,(m,f)=>wrapped(m,4.3,f),1.6,true],[23,2.1,15,(m,f)=>heap(m,1.5,.8,33,tarp,f,0),1.9],[28,-2,90,plain(pipes),1.4],[34,1.8,0,(m,f)=>heap(m,2.2,1.4,37,earth,f),2.7],
    [46,0,0,(m,f)=>formwork(m,3.2,f),3,true],[56,-1.9,0,plain(office),1.2],[63,1.4,0,plain(bundle),1],[78,0,0,(m,f)=>steelwork(m,4.8,f),1.6,true],[87,-1.5,0,(m,f)=>heap(m,1.8,1.1,44,earth,f),2.3],
  ]},
  { id:'flyover-works-4',name:'Flyover works, NH 65',from:-582,to:-488,items:[
    [14,0,0,(m,f)=>steelwork(m,3.6,f),1.6,true],[24,-1.2,0,(m,f)=>heap(m,1.9,1.2,51,earth,f),2.4],[33,1.2,0,plain(bundle),1],[46,0,0,(m,f)=>formwork(m,3.6,f),3,true],[56,1.2,0,plain(skip),1],[60,-1,0,(m,f)=>heap(m,1.4,.7,57,tarp,f,0),1.8],
    [78,0,0,(m,f)=>{ if(f)m.look(rust).bar([0,0,0],[0,2.4,0],1,1,6); else cage(m,2.4) },1.2,true],[86,.6,0,(m,f)=>heap(m,1.4,.9,63,earth,f),1.8],
  ]},
  { id:'flyover-works-5',name:'Flyover works, NH 65',from:-485,to:-432,items:[
    [18,0,0,(m,f)=>{ if(f)m.look(rust).bar([0,0,0],[0,2.1,0],1,1,6); else cage(m,2.1) },1.2,true],[31,0,0,(m,f)=>heap(m,1.1,.8,71,earth,f),1.5],[44,0,0,plain(bundle),.8],
    [60,0,0,(m,f)=>{ if(f)m.look(rust).bar([0,0,0],[0,2.1,0],1,1,6); else cage(m,2.1) },1.2,true],[74,0,0,(m,f)=>heap(m,1,.6,77,tarp,f,0),1.3],[90,0,0,(m,f)=>heap(m,1.1,.7,79,earth,f),1.4],
  ]},
  { id:'flyover-works-6',name:'Flyover works, NH 65',from:-380,to:-228,thin:true,items:[] },
]

function build(site:Site):Landmark {
  const S=ALL.filter(q=>q[0]>=site.from&&q[0]<=site.to),n=S.length
  const run=[0]; for(let i=1;i<n;i++)run.push(run[i-1]+Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1]))
  const L=run[n-1],mid=S[n>>1],at:Point=[mid[0],mid[1]]
  /** Point s metres along the strip and t metres to the north of its middle, with the half width there. */
  const spot=(s:number,t=0)=>{
    let i=1; while(i<n-1&&run[i]<s)i++
    const a=S[i-1],b=S[i],k=(s-run[i-1])/(run[i]-run[i-1]),v=(j:number)=>a[j]+(b[j]-a[j])*k,nx=v(2),nz=v(3)
    return { x:v(0)+nx*t,z:v(1)+nz*t,half:v(4),deg:Math.atan2(nx,-nz)*180/Math.PI }
  }
  const place=(m:Mesher,ctx:Ctx,y:number,s:number,t:number,turn:number,draw:()=>void)=>{
    const p=spot(s,t)
    m.push().move(p.x-at[0],ctx.ground.base(p.x,p.z)+KERB-y,p.z-at[1]).turn(p.deg+turn); draw(); m.pop()
  }
  const edge=(s:number,side:number)=>site.thin?0:side*(spot(s).half-INSIDE)
  /** The strip of trodden sand, a few centimetres over the median and level with its kerb at the edges. */
  const strip=(far:boolean):Part=>(m,ctx,y)=>{
    if(site.thin&&far)return
    const rows=Math.ceil(L/(far?8:2)),cols=far?2:site.thin?2:6,P:V3[][]=[]
    for(let i=0;i<=rows;i++) {
      const s=L*i/rows,h=spot(s).half-.15,row:V3[]=[]
      for(let j=0;j<=cols;j++) {
        const u=j/cols*2-1,p=spot(s,u*h),lift=Math.abs(u)>.99?.03:.06+(site.thin?.02:.13)*noise(i*13+j*7)
        row.push([p.x-at[0],ctx.ground.base(p.x,p.z)+KERB+lift-y,p.z-at[1]])
      }
      P.push(row)
    }
    m.look(sand)
    const id=P.map((row,i)=>row.map((p,j)=>{
      const a=P[Math.min(rows,i+1)][j],b=P[Math.max(0,i-1)][j],c=P[i][Math.min(cols,j+1)],d=P[i][Math.max(0,j-1)]
      const e=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],f=[c[0]-d[0],c[1]-d[1],c[2]-d[2]]
      return m.v(...p,e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0],p[0],p[2])
    }))
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)m.tri(id[i][j],id[i+1][j],id[i+1][j+1]).tri(id[i][j],id[i+1][j+1],id[i][j+1])
    // Low spreads of dug earth, grey mud and spilt cement on it.
    if(!far&&!site.thin)for(let i=0;i<L/3.6;i++) {
      const s=2.5+noise(i+500)*(L-5),q=Math.min(2.6,spot(s).half*.62)*(.6+.4*noise(i+520)),t=(noise(i+540)*2-1)*Math.max(0,spot(s).half-.5-q*1.2)
      place(m,ctx,y,s,t,noise(i+560)*360,()=>heap(m,q/1.1,.16+.2*noise(i+580),i+600,{...earth,col:[0x7d6750,0x8c8473,0x6d5a47,0x9a7f5e][i%4]},false,0))
    }
    if(!far&&!site.thin)for(let i=0;i<L/2.4;i++){ const s=1+noise(i)*(L-2),h=spot(s).half-1,t=(noise(i+300)>.5?1:-1)*h*(.7+.3*noise(i+77)); place(m,ctx,y,s,t,0,()=>stone(m,0,.05,0,.07+.16*noise(i+9),i+200)) }
  }
  /** Fences: blue sheets on stays along the northern side, a low ledge of boards along the southern one with blue sheets here and there. */
  const LEN=2.4
  const fences=(far:boolean):Part=>(m,ctx,y)=>{
    const sheetAt=(s:number,side:number,k:number)=>place(m,ctx,y,s,edge(s,side),0,()=>{
      m.look(k%7===3?blue:pale).box(0,.12,0,far?LEN*3:LEN-.06,.93,.03,'')
      if(far)return
      m.look(pale)
      for(const y0 of [.1,.56,1.02])m.box(0,y0,-side*.03,LEN-.06,.05,.05,'')
      for(const x of [-.8,.8]) {
        m.box(x,-.02,-side*.04,.05,1.1,.05,'')
        if(!site.thin)m.bar([x,.95,-side*-.05],[x,.03,side*.6],.022,.022,4).bar([x,.03,side*.02],[x,.03,side*.62],.022,.022,4)
        else m.box(x,-.02,0,.05,.06,.5,'')
      }
    })
    const step=far?LEN*3:LEN,k=Math.floor(L/step)
    for(let i=0;i<k;i++)sheetAt((i+.5)*L/k,1,i)
    if(site.thin)return
    for(let i=0;i<k;i++) {
      const s=(i+.5)*L/k
      if(i%4===1||far&&i%4===3)sheetAt(s,-1,i+2)
      else place(m,ctx,y,s,edge(s,-1),0,()=>{ m.look(wood).box(0,-.04,0,far?LEN*3:LEN+.02,.6,.03,'') })
    }
    // Shade net on poles behind part of the northern side.
    for(let a=L*.55;a<L*.55+16;a+=4) {
      place(m,ctx,y,a+2,edge(a+2,1)-.35,0,()=>{
        m.look({col:0x2c7d63,tex:PATTERN.net,pitch:.05,fill:.72},BUCKET.CUT); panel(m,0,.05,0,4,1.75)
        m.push().turn(180); panel(m,0,.05,0,4,1.75); m.pop()
        if(!far){ m.look(rust); for(const x of [-2,2])m.bar([x,-.1,0],[x,1.95,0],.03,.03,5) }
      })
    }
    // Both ends are closed across.
    for(const s of [.25,L-.25])for(let i=-1;i<=1;i++){ const w=(spot(s).half-INSIDE)*2/3; place(m,ctx,y,s,i*w,90,()=>{ m.look(pale).box(0,.12,0,w-.05,.93,.03,''); if(!far)for(const y0 of [.1,1.02])m.box(0,y0,.03,w-.05,.05,.05,'') }) }
  }
  const things=(far:boolean,from:number,to:number):Part=>(m,ctx,y)=>{
    for(const [s,t,turn,draw,half,massive] of site.items) {
      if(s<from||s>=to||s+half>L-.5||far&&!massive&&half<2)continue
      // Nothing sticks out through the fence, however narrow the median becomes.
      const room=spot(s).half-INSIDE-.15-half
      if(room<0)continue
      place(m,ctx,y,s,Math.max(-room,Math.min(room,-t)),turn,()=>draw(m,far))
    }
  }
  const boards:Part=(m,ctx,y)=>{
    if(!site.thin)for(let s=9;s<L;s+=30)for(const side of [1,-1])
      place(m,ctx,y,s,edge(s,side)-side*.35,side>0?180:0,()=>chevrons(m,false))
    // At the ends they stand square to the traffic that comes towards them.
    for(const [s,turn] of [[.05,-90],[L-.05,90]] as const)place(m,ctx,y,s,0,turn,()=>chevrons(m,false))
  }
  const near=strip(false)
  return {
    id:site.id,name:site.name,at,r:Math.max(...S.map(q=>Math.hypot(q[0]-at[0],q[1]-at[1])))+6,reach:260,closeReach:90,
    far(m,ctx,y){ for(const f of [strip(true),fences(true),things(true,0,1e3)])f(m,ctx,y) },
    near:(m,ctx,y)=>near(m,ctx,y),
    parts:[fences(false),things(false,0,L*.35),things(false,L*.35,L*.7),things(false,L*.7,1e3),boards],
    solids(solid,ctx) {
      const k=Math.ceil(L/6),wall=(a:{x:number,z:number},b:{x:number,z:number},h:number)=>{ const y=Math.min(ctx.ground.base(a.x,a.z),ctx.ground.base(b.x,b.z)); solid.addWall(a.x,a.z,b.x,b.z,y-.3,y+KERB+h) }
      for(const side of site.thin?[0]:[1,-1])for(let i=0;i<k;i++) {
        const a=L*i/k,b=L*(i+1)/k
        wall(spot(a,edge(a,side)),spot(b,edge(b,side)),1.05)
      }
      if(!site.thin)for(const s of [0,L])wall(spot(s,edge(s,1)),spot(s,edge(s,-1)),1.05)
    },
  }
}
export const works=SITES.map(build)
