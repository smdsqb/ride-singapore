import { BUCKET, PATTERN, type Look, type Mesher } from '../../../../core/mesh.ts'
import { TEX } from '../../../../core/texindex.ts'
import { letters, textWidth } from '../../../../build/letters.ts'
import type { Landmark } from '../../../../landmarks/index.ts'
import { panel, ring, type Point } from '../../geometry.ts'
import { label } from '../../lettering.ts'
import { caps, arrow, bulb } from '../../ornaments.ts'
import { A, B, AT, BAY, DRIVE, FENCE, NORTH, align, world, fence, footprint } from './site.ts'

const render:Look={tex:TEX.plaster_clean,col:0xcdb991,bump:.4,age:.26,rough:.86}
const inside:Look={...render,col:0xae9d7c,age:.5}
const brown:Look={col:0x775246,age:.3,rough:.7}
const roofing:Look={tex:TEX.corrugated,col:0xdcdddb,metal:.25,rough:.5,age:.24}
const batten:Look={col:0x8d9192,metal:.3,rough:.6,age:.4}
const terrace:Look={tex:TEX.concrete,col:0xa9a294,rough:.93,age:.6}
const soffit:Look={col:0xc9bdb0,rough:.9,age:.3}
const shade:Look={col:0x57504a,rough:.95,age:.5}
const dark:Look={col:0x1e1c1b,rough:.8,age:.2}
const green:Look={tex:TEX.granite_clad,col:0x2d3a35,bump:.2,rough:.45,age:.25}
const step:Look={col:0x37383a,rough:.7,age:.4}
const steel:Look={col:0x9fa3a5,metal:.6,rough:.36,age:.3}
const frameGrey:Look={col:0x8d9091,metal:.4,rough:.45,age:.3}
const glass:Look={col:0x3a474a,rough:.12,metal:.5,age:.1}
const blue:Look={col:0x232f4a,metal:.2,rough:.45,age:.26}
const white:Look={col:0xf0f3ee,rough:.5,glow:.1,age:.14}
const lit:Look={...white,glow:.24}
const red:Look={col:0xc8202b,rough:.45,glow:.3,age:.1}
const tank:Look={col:0x1c1d1f,rough:.55,age:.3}

// ---------------------------------------------------------------- pieces
const slab=(m:Mesher,u0:number,u1:number,v0:number,v1:number,y0:number,y1:number,skip='b')=>
  m.box((u0+u1)/2,y0,(v0+v1)/2,u1-u0,y1-y0,v1-v0,skip)

/** Profile of the moulded brown courses: out from the wall, up. */
const COURSE:Point[]=[[0,0],[.1,0],[.1,.13],[.2,.19],[.2,.31],[.33,.37],[.33,.5],[0,.5]]
/** A course along a path of wall corners, mitred, with closed ends. Its outside is to the right of travel seen from above. */
function course(m:Mesher,path:Point[],y:number,prof=COURSE) {
  const n=path.length,out=path.slice(1).map(([x,z],i)=>{
    const dx=x-path[i][0],dz=z-path[i][1],l=Math.hypot(dx,dz)
    return [-dz/l,dx/l] as Point
  })
  const rows=path.map(([x,z],i)=>{
    const a=out[Math.max(0,i-1)],b=out[Math.min(n-2,i)],k=1+a[0]*b[0]+a[1]*b[1]
    return prof.map(([o,h])=>[x+(a[0]+b[0])/k*o,y+h,z+(a[1]+b[1])/k*o] as const)
  })
  for(let i=0;i+1<n;i++)for(let k=0;k+1<prof.length;k++)m.quad(rows[i][k],rows[i+1][k],rows[i+1][k+1],rows[i][k+1])
  for(const [i,back] of [[0,true],[n-1,false]] as const)for(let k=1;k+2<prof.length;k+=2){
    const r=rows[i],[x,z]=path[i],p=[x,r[k][1],z] as const,q=[x,r[k+1][1],z] as const
    if(back)m.quad(p,r[k],r[k+1],q)
    else m.quad(r[k],p,q,r[k+1])
  }
}

type Hole=[x0:number,x1:number,y0:number,y1:number]
/** An upright wall looking towards +z at z=0, with openings from left to right. `deep`: reveals go that far back; `back`: what closes them. */
function pierced(m:Mesher,x0:number,x1:number,y0:number,y1:number,holes:Hole[],look:Look,deep=0,back?:Look) {
  const face=(a:number,b:number,c:number,d:number)=>{ if(b-a>.01&&d-c>.01)m.quad([a,c,0],[b,c,0],[b,d,0],[a,d,0]) }
  let x=x0
  m.look(look)
  for(const [a,b,c,d] of holes) {
    face(x,a,y0,y1); face(a,b,y0,c); face(a,b,d,y1)
    x=b
  }
  face(x,x1,y0,y1)
  if(deep)for(const [a,b,c,d] of holes) {
    m.look(look).quad([a,c,0],[a,c,-deep],[a,d,-deep],[a,d,0]).quad([b,c,-deep],[b,c,0],[b,d,0],[b,d,-deep])
    m.quad([a,c,0],[b,c,0],[b,c,-deep],[a,c,-deep]).quad([a,d,-deep],[b,d,-deep],[b,d,0],[a,d,0])
    if(back){ m.look(back); m.quad([a,c,-deep],[b,c,-deep],[b,d,-deep],[a,d,-deep]) }
  }
}
const facing=(m:Mesher,u:number,v:number,deg:number,draw:()=>void)=>{ m.push().move(u,0,v).turn(deg); draw(); m.pop() }

// ---------------------------------------------------------------- the building
/** The ridged roof ends short of the north wall: from the lane the photo shows only sky above the course. How far is a guess. */
const EAVE=14.15,RIDGE=17.1,CREST=-1.1,WEST=-11,EAST=8.2,GABLE=19.7
/** The three stepped floors, the hall above them and its ridged roof. */
function mass(m:Mesher,far=false) {
  // First floor: over the car park, one step higher along its middle, and out over the forecourt in the north.
  m.look(render)
  slab(m,-A,-13.4,-B,B,2.85,7.5,'bte')
  slab(m,-13.4,14.5,-B,B,2.85,8.5,'bte')
  m.quad([14.5,7.5,B],[14.5,7.5,-B],[14.5,8.5,-B],[14.5,8.5,B])
  slab(m,NORTH,A,-B,B,6.3,7.5,'btw')
  m.look(terrace)
  for(const [a,b,y] of [[-A,-13.4,7.5],[-13.4,14.5,8.5],[14.5,A,7.5]])slab(m,a,b,-B,B,y-.02,y,'bnsew')
  m.look(soffit).quad([NORTH,6.3,-B],[A,6.3,-B],[A,6.3,B],[NORTH,6.3,B])
  m.look(shade).quad([-A,2.85,-B],[NORTH,2.85,-B],[NORTH,2.85,B],[-A,2.85,B])
  m.look(brown)
  course(m,[[-A,-B],[-A,B],[-12.9,B]],7.3)
  course(m,[[-13.4,B],[14.5,B],[14.5,9]],8.3)
  course(m,[[12.9,B],[A,B],[A,-B]],7.3)
  // The hall. Its west wall runs down flush; on the east a gallery roof lies in front of it.
  m.look(render)
  slab(m,-21.2,21.7,WEST,EAST,7.4,EAVE,'bts'+(far?'':'e'))
  m.quad([-21.2,7.4,EAST],[21.7,7.4,EAST],[21.7,EAVE,EAST],[-21.2,EAVE,EAST])
  slab(m,-15.3,16.1,EAST,EAST+.75,13.2,EAVE-.05,'n')
  for(const [a,b] of [[-21.2,-15.3],[16.1,21.7]])slab(m,a,b,EAST,EAST+.85,13.25,EAVE,'n')
  m.look(brown)
  course(m,[[16.1,EAST],[16.1,EAST+.85],[21.7,EAST+.85],[21.7,WEST],[19.5,WEST]],EAVE-.05)
  course(m,[[-21.2,EAST],[-21.2,EAST+.85],[-15.3,EAST+.85],[-15.3,EAST]],EAVE-.05)
  m.look(roofing)
  const lo=WEST-.15,hi=EAST+.8
  m.quad([-21,EAVE,hi],[GABLE,EAVE,hi],[GABLE,RIDGE,CREST],[-21,RIDGE,CREST])
  m.quad([GABLE,EAVE,lo],[-21,EAVE,lo],[-21,RIDGE,CREST],[GABLE,RIDGE,CREST])
  m.look(terrace); slab(m,GABLE,21.7,WEST,EAST+.8,EAVE-.02,EAVE,'bnsew')
  // Gable walls stand a little above the sheets: straight in the north, a shallow arch in the south.
  const roof=(v:number)=>v>CREST?RIDGE-(RIDGE-EAVE)*(v-CREST)/(hi-CREST):RIDGE-(RIDGE-EAVE)*(CREST-v)/(CREST-lo)
  for(const [u,t,arch] of [[GABLE,.3,false],[-21.2,.35,true]] as const) {
    const n=far?6:arch?16:2,top=(i:number):Point=>{
      const v=lo+(hi-lo)*i/n,s=Math.abs(2*i/n-1)
      return [v,arch?EAVE+.35+(RIDGE-EAVE+.05)*(1-s**1.8):roof(v)+.32]
    }
    m.look({...render,col:arch?0xcdbb99:0xd8d2c4})
    for(let i=0;i<n;i++) {
      const [v0,y0]=top(i),[v1,y1]=top(i+1),a=u-t/2,b=u+t/2
      m.quad([b,EAVE-.1,v1],[b,EAVE-.1,v0],[b,y0,v0],[b,y1,v1]).quad([a,EAVE-.1,v0],[a,EAVE-.1,v1],[a,y1,v1],[a,y0,v0])
      m.quad([a,y0,v0],[a,y1,v1],[b,y1,v1],[b,y0,v0])
    }
  }
  // Second floor: the corner box in the north and the low gallery roofs along the lane.
  m.look(render)
  slab(m,17.4,22.1,-B,B,7.4,10.4,'bt'+(far?'':'e'))
  slab(m,6.7,12.2,EAST,10.95,8.4,9.95,'btn')
  slab(m,-11,3.4,EAST,10.75,8.4,9.35,'btn')
  slab(m,3.3,15.7,EAST,11.1,9.75,9.95,'nt'); slab(m,-11,4.4,EAST,11.1,9.2,9.4,'nt')
  m.look(terrace)
  slab(m,3.3,15.7,EAST,11.1,9.9,9.95,'bnsew'); slab(m,-11,4.4,EAST,11.1,9.3,9.4,'bnsew'); slab(m,17.4,22.1,-B,B,10.3,10.4,'bnsew')
  m.look(brown)
  course(m,[[17.4,EAST],[17.4,B],[22.1,B],[22.1,-B],[19.5,-B]],10.2)
  course(m,[[3.3,EAST],[3.3,11.1],[15.7,11.1],[15.7,EAST]],9.85)
  course(m,[[-11,EAST],[-11,11.1],[4.4,11.1],[4.4,EAST]],9.25)
  // What closes the ground floor: the wall below the stairs, the blind south wall.
  m.look(render)
  slab(m,-A,-A+.25,-B,B,-.7,2.85,'bt')
  slab(m,NORTH-.25,NORTH,-B,B,-.7,6.3,'bt')
  if(far) {
    m.look(dark)
    for(const s of [-1,1])for(const [a,b] of [[-A+.3,DRIVE-1.3],[DRIVE+1.3,NORTH-.3]])slab(m,a,b,s*8.9-.05,s*8.9+.05,-.6,2.85,'bt')
    m.look(green)
    for(const v of [10.3,3.5,-3.3,-10.1])slab(m,20.4,20.8,v-.2,v+.2,-.7,6.3,'bt')
    m.look(white); board(m)
    m.look(red).box(7.5,12.3,10.3,4.3,.8,.02,'')
    m.look(white); slab(m,DRIVE-1.5,DRIVE+1.5,B+.02,B+.12,6.3,7.15,'n')
  }
}

/** Cream piers on the grid, the walls between them, and a hall of pillars that can be driven through. */
function carpark(m:Mesher) {
  const ks=Array.from({length:12},(_,i)=>i-7),end=NORTH-.25
  for(const k of ks) {
    const u=k*BAY
    m.look(render)
    for(const v of [B-.2,-B+.2])slab(m,u-.2,u+.2,v-.2,v+.2,-.7,2.85,'bt')
    m.look(shade)
    slab(m,u-.14,u+.14,-B+.05,B-.05,2.5,2.85,'tns')
    if(k===4)continue
    m.look(inside)
    for(const v of [3.4,-3.4])slab(m,u-.2,u+.2,v-.2,v+.2,-.7,2.6,'bt')
  }
  for(const s of [1,-1])facing(m,0,s*8.9,s>0?0:180,()=>{
    // Beside the drive a raised floor between the piers, and a wall with open windows behind it.
    const piece=(a:number,b:number)=>{
      const holes:Hole[]=[]
      for(const k of ks){ const u=(s>0?1:-1)*(k+.5)*BAY; if(u-1.2>a&&u+1.2<b)holes.push([u-1.15,u+1.15,.8,2.3]) }
      holes.sort((p,q)=>p[0]-q[0])
      pierced(m,a,b,-.7,2.85,holes,render,.2)
      m.push().move((a+b)/2,0,-.1).turn(180)
      pierced(m,(a-b)/2,(b-a)/2,-.7,2.85,holes.map(([p,q,c,d])=>[(a+b)/2-q,(a+b)/2-p,c,d] as Hole).reverse(),inside)
      m.pop()
      m.look(terrace); m.box((a+b)/2,-.7,1.1,b-a,1.12,2.2,'bn')
      m.look({...dark,tex:PATTERN.bars,pitch:.14,fill:.14},BUCKET.CUT)
      for(const [p,q,c,d] of holes){ panel(m,(p+q)/2,c,-.08,q-p,d-c) }
    }
    const lo=s>0?-A+.25:-end,hi=s>0?end:A-.25,c=s*DRIVE
    piece(lo,c-1.45); piece(c+1.45,hi)
  })
  // The hall behind the walls is closed towards the yard's south end and towards the stairs.
  m.look(inside)
  m.quad([-A+.26,-.7,B],[-A+.26,-.7,-B],[-A+.26,2.85,-B],[-A+.26,2.85,B])
  m.quad([end-.01,-.7,-B],[end-.01,-.7,B],[end-.01,2.85,B],[end-.01,2.85,-B])
}

/** The tall open forecourt in the north: green pillars, and the stair to the balcony. */
function forecourt(m:Mesher) {
  for(let i=0;i<7;i++) {
    const v=10.3-3.4*i
    m.look(green); slab(m,20.4,20.8,v-.2,v+.2,-.7,5.3,'bt')
    m.look(render); slab(m,20.42,20.78,v-.18,v+.18,5.3,6.3,'bt')
  }
  m.look(soffit)
  for(const v of [6.9,.1,-6.7])slab(m,NORTH,A-.02,v-.15,v+.15,6.02,6.3,'tew')
  // Open strip above the wall, and the door on the landing.
  facing(m,NORTH+.01,0,-90,()=>{
    m.look(dark)
    for(const [a,b] of [[-6.6,-.2],[.2,6.6],[7,B-.4]])panel(m,(a+b)/2,5.2,.01,b-a,.8)
    panel(m,-9.75,3.3,.01,1.9,2.2)
    m.look(brown)
    for(const s of [-1,1])m.box(-9.75+s*1,3.3,.03,.12,2.3,.06)
  })
  const n=20,h=3.3/n,d=.27
  for(let i=0;i<n;i++) {
    const u=14.2+(n-i)*d
    m.look(step); slab(m,u-d-.02,u,8.7,10.8,i*h-(i?0:.6),(i+1)*h,'b')
    m.look(steel); slab(m,u-.05,u+.005,8.72,10.78,(i+1)*h-.02,(i+1)*h+.006,'bw')
  }
  m.look(step); slab(m,NORTH,14.22,8.7,10.8,3.1,3.3,'w')
  m.look(steel)
  for(const v of [8.75,10.75]) {
    const hi=(t:number)=>[14.2+n*d*(1-t),3.3*t,v] as const
    for(const y of [.5,.95]){ const a=hi(.02),b=hi(1); m.bar([a[0],a[1]+y,v],[b[0],b[1]+y,v],.024,.024,6).bar([b[0],b[1]+y,v],[NORTH+.05,3.3+y,v],.024,.024,6) }
    for(let i=0;i<=5;i++){ const p=hi(.02+i*.196); m.bar([p[0],p[1],v],[p[0],p[1]+.95,v],.022,.022,6) }
  }
  m.look(bulb)
  for(const [u,v] of [[22.2,6],[22.2,-1],[17,3.4],[17,-5]])m.bar([u,6.3,v],[u,6.24,v],.13,.13,10,true)
}

/** Ribs, windows, ledges, recesses: what the plain walls do have. */
function walls(m:Mesher) {
  m.look(render)
  for(let k=-6;k<=5;k++)slab(m,k*BAY-.17,k*BAY+.17,EAST-.02,EAST+.2,8.45,13.25,'bnt')
  // North faces: a tall niche in the hall, three slots in the box below it.
  facing(m,21.7,0,-90,()=>pierced(m,-EAST,-WEST,10.35,EAVE,[[-3.4,.1,10.45,13.6]],render,.9,{...render,col:0xc9b48d}))
  facing(m,22.1,0,-90,()=>pierced(m,-B,B,7.4,10.4,[[-6.3,-4.3,9.3,9.95],[-1.6,2.6,9.3,9.95],[5.4,8,9.3,9.95]],render,.55,{...render,col:0xbca988}))
  // Long flat ledge and the one sliding window on the lane.
  m.look(render); slab(m,-6,12.7,B,B+.1,6.78,6.86,'n')
  sash(m,9.35,B,5.4,1.35,1.3)
  // Shallow recess of the washroom shaft: hood, fin and a small window.
  m.look(render); slab(m,-9.3,-6.2,B,B+.3,7.05,7.14,'n'); slab(m,-9.35,-9.23,B,B+.3,5.2,7.05,'nb')
  sash(m,-7.9,B,6.05,.85,.65)
  // Glazed end of the gallery: a grid of thin grey bars round the corner.
  m.look(dark); slab(m,12.3,15.35,EAST,10.6,8.5,9.8,'btn')
  m.look(glass); slab(m,12.2,15.5,EAST,10.85,8.6,9.75,'btnw')
  m.look(render); slab(m,12.2,15.55,EAST,10.92,8.45,8.72,'bn'); slab(m,15.3,15.55,EAST,8.95,8.5,9.8,'btn')
  m.look(frameGrey)
  for(let i=0;i<5;i++){ const u=12.25+i*.82; slab(m,u-.025,u+.025,10.84,10.91,8.72,9.76,'btn') }
  for(const v of [9,9.9,10.8])slab(m,15.5,15.56,v-.025,v+.025,8.72,9.76,'btw')
  for(const y of [8.72,9.22,9.72]){ slab(m,12.2,15.56,10.84,10.91,y,y+.045,'n'); slab(m,15.5,15.56,EAST,10.9,y,y+.045,'w') }
  // Three strips of louvres under the lower gallery roof.
  for(const [a,b,n] of [[.9,2.8,3],[-3.1,-1.1,3],[-8.1,-4.3,5]]) {
    m.look(dark); slab(m,a,b,10.7,10.77,8.82,9.18,'n')
    m.look(frameGrey)
    for(let i=0;i<=n;i++){ const u=a+(b-a)*i/n; slab(m,u-.03,u+.03,10.72,10.82,8.8,9.2,'n') }
    for(let j=0;j<4;j++)slab(m,a,b,10.74,10.8,8.86+j*.085,8.875+j*.085,'n')
  }
  // Water tanks behind the course, and the pipe that comes down beside them.
  for(const u of [-7.1,-10]) {
    m.look(tank).lathe(u,9.4,9.65,[[.54,0],[.56,.08],[.56,.84],[.5,.95],[.22,1.06],[.2,1.12],[0,1.13]],16)
    for(const y of [.25,.5,.75])m.lathe(u,9.4+y,9.65,[[.56,-.025],[.585,0],[.56,.025]],16)
  }
  m.look(white).bar([-5.6,8.55,11.42],[-5.6,9.95,11.42],.05,.05,8).bar([-5.6,9.95,11.42],[-6.5,9.95,9.9],.05,.05,8)
  // West side, towards the yard and its trees: a plain ledge and a few small windows below it.
  m.look(render); slab(m,-A,17.4,-B-.18,-B,7.5,7.68,'s')
  for(const u of [-20.1,-13.4,-6.7,0,6.7])facing(m,u,-B,180,()=>{ sash(m,0,0,5.2,1.1,.8) })
  // Rainwater pipes at the far corners.
  m.look(render)
  for(const u of [-20.6,20.6])m.bar([u,0,-B-.09],[u,EAVE-.2,-B-.09],.06,.06,7)
  // Battens over the joints of the roof sheets, and the ridge cap.
  const run=(u:number,v:number)=>{ m.look(batten).bar([u,EAVE+.05,v],[u,RIDGE+.05,CREST],.07,.07,4) }
  for(let k=-6;k*BAY<GABLE;k++){ run(k*BAY,EAST+.8); run(k*BAY,WEST-.15) }
  m.look(roofing); m.bar([-20.9,RIDGE+.02,CREST],[GABLE,RIDGE+.02,CREST],.14,.14,6)
}

/** A sliding window in a dark frame, standing on a wall that looks towards +z. */
function sash(m:Mesher,x:number,z:number,y:number,w:number,h:number) {
  m.look(dark).box(x,y,z+.02,w,h,.08,'n')
  m.look(glass)
  panel(m,x+w*.235,y+.06,z+.075,w*.43,h-.12)
  m.look(frameGrey)
  for(const s of [-1,0,1])m.box(x+s*(w/2-.03),y,z+.06,.05,h,.07,'nb')
  for(const k of [0,h-.05])m.box(x,y+k,z+.06,w,.05,.07,'n')
}

// ---------------------------------------------------------------- signs
/** The white boards of the roof sign: a long one with a step for SAI, and the little box beside it. */
function board(m:Mesher) {
  m.box(7.5,12.12,10.2,5,1.12,.22,'')
  m.box(7.55,13.24,10.2,1.75,.5,.22,'')
  m.box(10.72,12.42,10.16,1.4,.62,.2,'')
}
function signs(m:Mesher) {
  m.look(lit); board(m)
  m.look({col:0x1f9a55,rough:.5,glow:.2,age:.15})
  const edge=(a:Point,b:Point)=>m.bar([a[0],a[1],10.33],[b[0],b[1],10.33],.035,.035,6)
  const pts:Point[]=[[5,12.12],[10,12.12],[10,13.24],[8.43,13.24],[8.43,13.74],[6.67,13.74],[6.67,13.24],[5,13.24]]
  ring(pts,(p,q)=>edge(p,q))
  m.look(red)
  for(const [s,x,y,w,h,gap] of [['RANGA',7.5,12.27,4.5,.82,.4],['SAI',7.55,13.27,1.5,.4,.36]] as const) {
    const size=Math.min(h,w/textWidth(s,1,gap))
    letters(m,s,x,y,10.31,size,.09,.2,gap)
  }
  m.look({col:0x2a6fb4,rough:.45,glow:.3})
  // Lower case, drawn with strokes: d, t, s.
  m.push().move(10.72,12.52,10.27)
  const bars:[number,number,number,number][]=[[-.24,.02,-.24,.42],[-.52,.02,-.24,.02],[-.52,.26,-.24,.26],[-.52,.02,-.52,.26],[0,.02,0,.38],[-.12,.27,.14,.27],[0,.02,.13,.02],
    [.3,.26,.55,.26],[.3,.26,.3,.15],[.3,.15,.55,.15],[.55,.15,.55,.02],[.3,.02,.55,.02]]
  for(const [a,b,c,d] of bars)m.box((a+c)/2,Math.min(b,d)-.035,0,Math.abs(c-a)+.07,Math.abs(d-b)+.07,.05,'b')
  m.pop()
  // Five posts with braces on the gallery roof.
  m.look(steel)
  for(const u of [5.3,6.6,7.9,9.3,11.2]) {
    m.bar([u,9.9,10.2],[u,12.3,10.2],.045,.045,7)
    m.bar([u,12.2,10.1],[u,9.95,8.75],.028,.028,5)
  }
  m.bar([5.3,11.2,10.2],[11.2,11.2,10.2],.03,.03,6)
  // Over the car park.
  m.look(white); slab(m,DRIVE-1.52,DRIVE+1.52,B+.02,B+.14,6.3,7.16,'n')
  m.look(frameGrey)
  for(const y of [6.3,7.13])slab(m,DRIVE-1.54,DRIVE+1.54,B+.1,B+.16,y,y+.035,'n')
  m.look(red); for(const sides of [false,true])label(m,'ranga_te',DRIVE,6.72,B+.145,2.75,.56,.035,sides)
  m.look({...red,glow:.12}); slab(m,DRIVE-.62,DRIVE+.62,10.98,11.03,2.18,2.42,'')
  m.look(steel)
  for(const s of [-1,1])m.bar([DRIVE+s*.5,2.42,11],[DRIVE+s*.5,2.85,11],.012,.012,5)
  m.look(white)
  caps(m,'CAR PARKING',DRIVE,2.3,11.035,.86,.12)
  for(const s of [-1,1])arrow(m,DRIVE+s*.53,2.3,11.035,.15,90)
  // Hanging from the forecourt's ceiling, read from the lane.
  m.look({...red,glow:.14}).box(21.85,5.02,10,1.9,.86,.05,'')
  m.look(white)
  for(const y of [5.02,5.855])m.box(21.85,y,10,1.92,.025,.06,'')
  caps(m,'WAY TO',21.85,5.71,10.03,.7,.15)
  caps(m,'BALCONY & DRESS CIRCLE',21.85,5.49,10.03,1.72,.15,.28)
  arrow(m,21.85,5.17,10.035,.78,180)
  m.look(brown)
  for(const s of [-1,1])m.bar([21.85+s*.85,5.88,10],[21.85+s*.85,6.3,10],.014,.014,5)
}

// ---------------------------------------------------------------- along the lane
const cap=(m:Mesher,x:number,y:number,w:number,d:number)=>{
  m.look(brown).box(x,y,FENCE,w+.14,.08,d+.14).box(x,y+.08,FENCE,w+.26,.1,d+.26,'')
}
/** Blue square bars between two rails; the tips stand above the upper one. */
function bars(m:Mesher,a:number,b:number,z:number,y0:number,y1:number,tips:boolean) {
  m.look({...blue,tex:PATTERN.bars,pitch:.15,fill:.2},BUCKET.CUT)
  const w=b-a,c=(a+b)/2
  panel(m,c,y0,z,w,y1-y0)
  m.push().turn(180); panel(m,-c,y0,-z,w,y1-y0); m.pop()
  if(!tips)return
  m.look({...blue,tex:PATTERN.bars,pitch:.15,fill:.13},BUCKET.CUT)
  panel(m,c,y1,z,w,.17)
  m.push().turn(180); panel(m,-c,y1,-z,w,.17); m.pop()
}
function gates(m:Mesher) {
  for(const [kind,a,b] of fence) {
    const c=(a+b)/2,w=b-a
    if(kind==='wall') {
      m.look(render).box(c,-.6,FENCE,w,2.85,.23)
      m.look(brown).box(c,2.25,FENCE,w,.07,.31)
    } else if(kind==='pier') {
      m.look(render).box(c,-.6,FENCE,w,2.95,.46)
      cap(m,c,2.35,w,.46)
    } else if(kind==='stone') {
      // Clad in courses of brown and dark green stone, and taller than its neighbours.
      const n=17,h=3/n
      for(let i=0;i<n;i++) {
        m.look({...green,col:[0x3f2f28,0x2b302b,0x37332c,0x4a362d,0x1e2a24][(i*7+i*i)%5],age:.2})
        m.box(c,-.02+i*h,FENCE,w,h-.012,.6,'bt')
      }
      m.look({col:0x9a8a72,rough:.9}).box(c,-.6,FENCE,w-.02,3.58,.58)
      cap(m,c,2.98,w,.6)
    } else if(kind==='bars') {
      m.look(render).box(c,-.6,FENCE,w,1.05,.23)
      m.look(blue)
      for(const y of [.5,1.95])m.box(c,y,FENCE,w,.05,.05,'')
      const n=Math.max(1,Math.round(w/3.2))
      for(let i=0;i<=n;i++)m.box(a+.04+(w-.08)*i/n,.45,FENCE,.08,1.72,.08)
      bars(m,a,b,FENCE,.5,1.98,true)
    } else {
      // A leaf on small wheels. The long one closes the forecourt, the two short ones stand open at the car park.
      const z=FENCE+(a<0?.16:0),long=w>5,rail=(y:number,t:number)=>m.box(c,y,z,w,t,.06,'')
      m.look(blue)
      rail(.17,.09); rail(2.27,.08)
      if(long)rail(1.42,.06)
      const n=long?3:1
      for(let i=0;i<=n;i++)m.box(a+.05+(w-.1)*i/n,.17,z,.09,2.14,.08)
      bars(m,a,b,z,.2,2.3,false)
      m.look(dark)
      for(let i=0;i<=n;i++){ const u=a+.5+(w-1)*i/n; m.bar([u,.09,z-.03],[u,.09,z+.03],.085,.085,10,true) }
    }
  }
}

/** What is left of the red paving in front of the long gate: slabs that have sunk and cracked. */
function rubble(m:Mesher) {
  const at=(n:number)=>{ const v=Math.sin(n*91.7+3.1)*43758.5453; return v-Math.floor(v) }
  for(let i=0;i<9;i++) {
    const w=.45+.35*at(i),d=.4+.22*at(i+20)
    m.push().move(23.2+i*.46+.2*at(i+40),0,16.05+.42*(i%2)+.12*at(i+60)).turn(-6+12*at(i+80)).tilt(-3+6*at(i+90))
    m.look({tex:TEX.concrete,col:i%4===3?0x9c9284:0xa8604a,rough:.9,age:.6}).box(0,-.05,0,w,.085,d,'b')
    m.pop()
  }
}

const landmark:Landmark={
  id:'sai-ranga',name:'Sai Ranga',at:AT,r:38,reach:288,closeReach:90,
  far:align(m=>mass(m,true)),near:align(mass),
  parts:[align(walls),align(carpark),align(forecourt),align(signs),align(m=>{ gates(m); rubble(m) })],
  solids(s,_,y) {
    const wall=(p:Point,q:Point,y0:number,y1:number)=>s.addWall(...world(p),...world(q),y+y0,y+y1)
    // Upper floors all round; below them only what is drawn: the walls of the car park, its piers, the stair.
    ring(footprint,(p,q)=>wall(p,q,2.85,15))
    for(const v of [B,8.9,-8.9,-B])for(const [a,b] of [[-A,DRIVE-1.45],[DRIVE+1.45,NORTH]])wall([a,v],[b,v],-1,2.85)
    for(const d of [-1.45,1.45])for(const v of [8.9,-B])wall([DRIVE+d,v],[DRIVE+d,v+B-8.9],-1,2.85)
    wall([-A,-B],[-A,B],-1,2.85); wall([NORTH,-B],[NORTH,B],-1,6.3)
    for(let k=-6;k<=3;k++)for(const v of [3.4,-3.4])s.addCircle(...world([k*BAY,v]),.24,y-1,y+2.6)
    for(let i=0;i<7;i++)s.addCircle(...world([20.6,10.3-3.4*i]),.25,y-1,y+5.3)
    ring([[NORTH,8.7],[19.6,8.7],[19.6,10.8],[NORTH,10.8]],(p,q)=>wall(p,q,-1,2.2))
    for(const [kind,a,b] of fence) {
      const v=kind==='gate'&&a<0?FENCE+.16:FENCE,top=kind==='stone'?3.1:2.4,t=kind==='bars'||kind==='gate'?.05:kind==='stone'?.3:kind==='pier'?.23:.115
      ring([[a,v-t],[b,v-t],[b,v+t],[a,v+t]],(p,q)=>wall(p,q,-1,top))
    }
  }
}
export default landmark
