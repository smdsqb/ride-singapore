// Covered steel footbridges over NH 65 that carry hoarding frames. Both are drawn by the same code.
// Ends and stair feet: the map for the one at Miyapur X Roads, a camera solved from the owner's aerial
// pictures for the one at Allwyn X Roads. Heights are estimated from the same pictures (docs/research/landmarks/highway.json).
import type { Ctx } from '../../../../core/types.ts'
import { BUCKET, PATTERN, type Look, type Mesher } from '../../../../core/mesh.ts'
import { TEX } from '../../../../core/texindex.ts'
import type { Landmark } from '../../../../landmarks/index.ts'
import { frame, panel, type Point } from '../../geometry.ts'

/** Lowest steel above the highest point of the lanes below. Usual are 5.5 m and more; not measured on the spot. */
export const CLEARANCE=5.8
export interface Span {
  id:string; name:string
  /** middle of the deck at its southern and northern end */ south:Point; north:Point
  /** where the two stairs reach the ground */ foot:[south:Point,north:Point]
  /** from the southern end: the two carriageways and the pier between them, in metres along the deck */ lanes:[number,number][]; pier:number
  /** direction of the road under it, degrees from east, clockwise */ road:number
  /** what hangs on each side, from south to north: a sheet, its frame alone, or a gap */ east:Hoard[]; west:Hoard[]
}
type Hoard='sheet'|'old'|'frame'|'gap'
export const SPANS:Span[]=[
  {
    id:'footbridge-miyapur-x',name:'Footbridge, Miyapur X Roads',south:[-141.2,-148.2],north:[-149.3,-189],
    // The southern end stands 1.6 m south of the mapped point, clear of the fourth lane. The southern foot stands 3.3 m south of its mapped point, beside the footpath.
    foot:[[-158.9,-143.7],[-164.9,-185.9]],lanes:[[2.1,15.5],[17.7,28]],pier:16.6,road:-14,
    west:['sheet','frame','sheet','sheet','old'],east:['old','frame','sheet','frame','frame'],
  },
  {
    id:'footbridge-allwyn',name:'Footbridge, Allwyn X Roads',south:[-1216.3,125.5],north:[-1222,84.2],
    foot:[[-1201.8,124],[-1204.9,80.5]],lanes:[[2.1,15.5],[17.2,33]],pier:16.35,road:-8,
    east:['sheet','sheet','gap','old','sheet'],west:['frame','old','frame','gap','frame'],
  },
]

const steel:Look={col:0x8f8d86,metal:.35,rough:.6,age:.55}
const pale:Look={col:0xbdb9ae,rough:.75,age:.5}
const black:Look={col:0x383a3c,metal:.3,rough:.62,age:.45}
const plate:Look={col:0x6f6d68,metal:.3,rough:.75,age:.6}
const roofing:Look={tex:TEX.corrugated,col:0xa9aaa6,metal:.25,rough:.65,age:.55}
const concrete:Look={tex:TEX.concrete,col:0xa8a196,rough:.92,bump:.6,age:.55}
const cover:Look={tex:TEX.plaster_clean,col:0xd6d3ca,rough:.85,age:.42}
const sheet:Look={col:0xdcdedb,rough:.7,age:.3}
const old:Look={col:0xa3aab0,rough:.8,age:.7}
const yellow:Look={col:0xd9a62a,rough:.7,age:.45}
const tar:Look={col:0x232425,rough:.8,age:.35}
const tube:Look={col:0xeaf1ff,glow:.7}

/** Half the width of the walkway between its lattices, height of the lattice, of the roof and of the hoardings above the lowest steel. */
const W=1.3,RAIL=1.25,LATTICE=2.95,ROOF=3.15,LOW=3.75,HIGH=8.2,FLOOR=.36,PLATFORM=1.6

function build(span:Span):Landmark {
  const {south,north,foot}=span,at:Point=[(south[0]+north[0])/2,(south[1]+north[1])/2]
  const L=Math.hypot(north[0]-south[0],north[1]-south[1]),angle=Math.atan2(north[1]-south[1],north[0]-south[0])*180/Math.PI
  const {align,world}=frame(at,angle),c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180)
  const local=([x,z]:Point):Point=>[c*(x-at[0])+s*(z-at[1]),-s*(x-at[0])+c*(z-at[1])]
  const h=L/2,deck=(g:Ctx['ground'])=>{
    let y=-1e9
    for(const [a,b] of span.lanes)for(let t=a;t<=b;t+=.5)y=Math.max(y,g.base(...world([t-h,0])))
    return y+CLEARANCE
  }
  /** Both stairs: where they leave the platform, which way, how far and how high. */
  const stairs=(g:Ctx['ground'])=>foot.map((f,i)=>{
    const top:Point=[i?h:-h,0],end=local(f),dx=end[0]-top[0],dz=end[1]-top[1],l=Math.hypot(dx,dz)
    return {top,l,deg:Math.atan2(dz,dx)*180/Math.PI,dir:[dx/l,dz/l] as Point,rise:deck(g)+FLOOR-g.base(...f)}
  })
  const LAND=1.4,CLEAR=1.1

  const deckPart=(far:boolean)=>(m:Mesher,ctx:Ctx,y:number)=>{
    const D=deck(ctx.ground)-y
    if(far) {
      m.look(plate).box(0,D,0,2*h,FLOOR,2*W+.16,'')
      m.look({...plate,col:0x77766f}).box(0,D+FLOOR,0,2*h,LATTICE-FLOOR,2*W,'b')
      m.look(roofing).box(0,D+ROOF-.1,0,2*h,.16,2*W+.4)
      return
    }
    // Two edge beams, cross beams, floor.
    for(const z of [-W,W]) {
      m.look(pale).box(0,D+.02,z,2*h+.2,.34,.1,'')
      for(const y0 of [0,.34])m.box(0,D+y0,z,2*h+.2,.035,.22,'')
    }
    const n=Math.round(L/2),p=L/n
    m.look(plate).box(0,D+FLOOR-.07,0,2*h,.07,2*W,'')
    m.look(steel)
    for(let i=0;i<=n;i++)m.box(-h+i*p,D+.06,0,.12,.22,2*W-.1,'t')
    // Lattice on both sides: posts, crossed flats, rails, and expanded metal up to the roof.
    for(const z of [-W,W]) {
      m.look(steel)
      for(let i=0;i<=n;i++)m.box(-h+i*p,D+FLOOR,z,.09,LATTICE-FLOOR,.09,'b')
      for(const [y0,t] of [[RAIL,.06],[LATTICE,.1]] as const)m.box(0,D+y0,z,2*h,t,.08,'')
      for(let i=0;i<n;i++) {
        const a=-h+i*p,b=a+p
        m.bar([a,D+FLOOR+.03,z],[b,D+RAIL,z],.026,.026,4).bar([b,D+FLOOR+.03,z],[a,D+RAIL,z],.026,.026,4)
        m.bar([i%2?a:b,D+RAIL+.05,z],[i%2?b:a,D+LATTICE,z],.026,.026,4)
      }
      m.look({...plate,tex:PATTERN.mesh,pitch:.06,fill:.42},BUCKET.CUT)
      for(const [side,d] of [[z,0],[-z,180]] as const){ m.push().turn(d); panel(m,0,D+FLOOR,side,2*h,LATTICE-FLOOR); m.pop() }
    }
    m.look(roofing)
    for(const k of [-1,1]) {
      const z=k*(W+.3),y0=D+ROOF-.06,y1=D+ROOF+.14
      if(k>0)m.quad([-h,y0,z],[h,y0,z],[h,y1,0],[-h,y1,0]).quad([-h,y1-.03,0],[h,y1-.03,0],[h,y0-.03,z],[-h,y0-.03,z])
      else m.quad([h,y0,z],[-h,y0,z],[-h,y1,0],[h,y1,0]).quad([h,y1-.03,0],[-h,y1-.03,0],[-h,y0-.03,z],[h,y0-.03,z])
    }
    m.look(tube)
    for(const x of [-.72*h,-.24*h,.24*h,.72*h])m.box(x,D+LATTICE-.02,0,1.2,.05,.06,'')
  }

  const hoards=(far:boolean)=>(m:Mesher,ctx:Ctx,y:number)=>{
    const D=deck(ctx.ground)-y,lo=D+LOW,hi=D+HIGH,from=-h+1,len=2*h-2
    const rows:[Hoard[],number][]=[[span.east,W+.18],[span.west,-W-.18]]
    if(!far) {
      // One long box of black angle steel stands on the roof beams and carries both rows.
      const n=Math.round(len/2.1),p=len/n
      m.look(black)
      for(let i=0;i<=n;i++) {
        const x=from+i*p
        for(const z of [-W,W])m.box(x,D+LATTICE+.08,z,.075,HIGH-LATTICE,.075,'b')
        for(const y0 of [lo,(lo+hi)/2,hi-.06])m.box(x,y0,0,.05,.05,2*W,'')
        if(i<n)for(const z of [-W,W])m.bar([x,i%2?lo:hi,z],[x+p,i%2?hi:lo,z],.022,.022,4)
      }
      for(const z of [-W,W])for(let j=0;j<=4;j++)m.box(0,lo+(hi-lo-.06)*j/4,z,len,.06,.06,'')
    }
    for(const [row,z] of rows) {
      const w=len/row.length,k=Math.sign(z)
      row.forEach((kind,i)=>{
        const x=from+(i+.5)*w
        if(kind==='gap'||kind==='frame'&&far)return
        m.look(kind==='old'?old:sheet)
        if(kind!=='frame')m.box(x,lo+.06,z,w-.34,hi-lo-.12,.05,'')
        if(far)return
        m.look(kind==='frame'?black:pale)
        for(const y0 of [lo,hi-.07])m.box(x,y0,z+k*.02,w-.26,.07,.09,'')
        for(const e of [-1,1])m.box(x+e*(w/2-.165),lo,z+k*.02,.07,hi-lo,.09,'')
      })
    }
  }

  const ends=(far:boolean)=>(m:Mesher,ctx:Ctx,y:number)=>{
    const g=ctx.ground,D=deck(g)-y,ground=(p:Point)=>g.base(...world(p))-y
    // Pier on the median, set along the road, with a painted foot.
    const mid:Point=[span.pier-h,0],y0=ground(mid)
    m.push().move(mid[0],0,0).turn(span.road-angle)
    m.look(concrete).box(0,y0-.5,0,.95,D-y0+.5-.42,.62,'b')
    if(!far)for(let i=0;i<4;i++)m.look(i%2?yellow:tar).box(0,y0+.12+i*.24,0,.97,.24,.64,'bt')
    m.pop()
    m.look(concrete).box(mid[0],D-.42,0,.7,.42,2*W+.3,'')
    stairs(g).forEach((st,i)=>{
      const e=i?1:-1,x=e*h
      // Platform on two columns, with a flat white roof over the head of the stair.
      for(const z of [-W+.2,W-.2]){ const q:Point=[x-e*.35,z],b=ground(q); m.look(concrete).box(q[0],b-.6,z,.45,D-b+.6,.45,'b') }
      m.look(concrete).box(x,D-.02,0,2*PLATFORM,FLOOR+.02,2*W+.3,'')
      m.look(cover).box(x,D+LATTICE+.05,0,2*PLATFORM+.5,.2,2*W+.8,'')
      if(!far) {
        m.look(steel)
        for(const a of [-1,1])for(const z of [-W,W])m.box(x+a*(PLATFORM-.1),D+FLOOR,z,.1,LATTICE-FLOOR+.05,.1,'b')
        const back=st.dir[1]>0?-W:W
        for(const y1 of [.55,1.1]) {
          m.box(x,D+FLOOR+y1,back,2*PLATFORM-.1,.05,.05,''); m.box(x+e*(PLATFORM-.1),D+FLOOR+y1,0,.05,.05,2*W,'')
        }
        m.look({...plate,tex:PATTERN.bars,pitch:.13,fill:.16},BUCKET.CUT)
        for(const turn of [0,180]) {
          m.push().move(x,0,back).turn(turn); panel(m,0,D+FLOOR,0,2*PLATFORM-.1,1.1); m.pop()
          m.push().move(x+e*(PLATFORM-.1),0,0).turn(90+turn); panel(m,0,D+FLOOR,0,2*W,1.1); m.pop()
        }
      }
      // The stair, along the road, in two flights.
      m.push().move(st.top[0],0,0).turn(st.deg)
      const start=W+.05,H=st.rise,top=D+FLOOR,run=st.l-start-LAND,n=Math.round(H/.165),k=n>>1,r=H/n,t=run/n
      const step=(j:number)=>start+(j<=k?j*t:j*t+LAND)
      const slope=(z:number,w:number,below:number,thick:number)=>{
        for(const [a,b,ya,yb] of [[step(0),k*t+start,top,top-k*r],[k*t+start,k*t+start+LAND,top-k*r,top-k*r],[k*t+start+LAND,st.l,top-k*r,top-H]] as const) {
          const y1=ya-below,y2=yb-below,l=z-w/2,q=z+w/2
          m.quad([a,y1-thick,q],[b,y2-thick,q],[b,y2,q],[a,y1,q]).quad([b,y2-thick,l],[a,y1-thick,l],[a,y1,l],[b,y2,l])
          m.quad([a,y1,q],[b,y2,q],[b,y2,l],[a,y1,l]).quad([a,y1-thick,l],[b,y2-thick,l],[b,y2-thick,q],[a,y1-thick,q])
        }
      }
      m.look(concrete); slope(0,2*CLEAR-.1,far?0:.17,.2)
      if(far){ m.look(pale); for(const z of [-CLEAR,CLEAR])slope(z,.08,-1.02,1.1) }
      else {
        m.look(concrete)
        for(let j=0;j<n;j++){ const a=start+(j<k?0:LAND)+j*t; m.box(a+t/2+.01,top-(j+1)*r-.17,0,t+.03,.17,2*CLEAR-.12,'b') }
        m.box(start+k*t+LAND/2,top-k*r-.17,0,LAND,.171,2*CLEAR-.12,'b')
        m.look(pale)
        for(const z of [-CLEAR,CLEAR]){ slope(z,.09,-.03,.34); slope(z,.06,-1.02,.06); slope(z,.03,-.5,.03) }
        m.look(steel)
        for(const z of [-CLEAR,CLEAR])for(let j=0;j<=n;j+=4){ const a=step(j); m.box(a,top-j*r,z,.05,1.02,.05,'b') }
      }
      // Posts under the landing between the flights.
      const a=start+k*t+LAND/2,q:Point=[st.top[0]+st.dir[0]*a,st.dir[1]*a],b=ground(q)
      m.look(concrete).box(a,b-.6,0,.4,top-k*r-.3-b+.6,1.2,'b')
      m.pop()
    })
  }

  return {
    id:span.id,name:span.name,at,r:Math.hypot(h+3,19.5),reach:330,closeReach:60,
    far(m,ctx,y){for(const f of [deckPart(true),hoards(true),ends(true)])align(q=>f(q,ctx,y))(m,ctx,y)},
    near:(m,ctx,y)=>align(q=>deckPart(false)(q,ctx,y))(m,ctx,y),
    parts:[(m,ctx,y)=>align(q=>hoards(false)(q,ctx,y))(m,ctx,y),(m,ctx,y)=>align(q=>ends(false)(q,ctx,y))(m,ctx,y)],
    solids(solid,ctx) {
      const g=ctx.ground,D=deck(g),box=(at:Point,w:number,d:number,deg:number,y1:number)=>{
        const a=deg*Math.PI/180,C=Math.cos(a),S=Math.sin(a),q=([[-1,-1],[1,-1],[1,1],[-1,1]] as Point[]).map(([u,v])=>[at[0]+C*u*w/2-S*v*d/2,at[1]+S*u*w/2+C*v*d/2] as Point),y0=g.base(...at)-.5
        q.forEach((p,i)=>solid.addWall(...p,...q[(i+1)%4],y0,y1))
      }
      box(world([span.pier-h,0]),.97,.64,span.road,D)
      stairs(g).forEach((st,i)=>{
        const x=i?h:-h
        for(const z of [-W+.2,W-.2])box(world([x-(i?1:-1)*.35,z]),.45,.45,angle,D)
        // Closed only where the stair is too low to pass under; the rest is over one's head.
        const start=W+.05,H=st.rise,run=st.l-start-LAND,low=Math.min(run/2,run*2.3/H),at=(d:number):Point=>world([st.top[0]+st.dir[0]*d,st.dir[1]*d])
        box(at(st.l-low/2),low,2*CLEAR+.1,angle+st.deg,g.base(...at(st.l))+3.2)
        box(at(start+run/2+LAND/2),.4,1.2,angle+st.deg,D)
      })
    },
  }
}
export const footbridges=SPANS.map(build)
