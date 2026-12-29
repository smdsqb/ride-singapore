import type { Landmark } from '../../../../landmarks/index.ts'
import type { Look, Mesher, V3 } from '../../../../core/mesh.ts'
import type { Ctx } from '../../../../core/types.ts'
import { TEX } from '../../../../core/texindex.ts'
import { fork, runout, LEAD } from '../../depot-lead.ts'
import type { Point } from '../../geometry.ts'

const concrete:Look={tex:TEX.concrete,col:0xc3bcb1,rough:.79,bump:.71,age:.44}
const bed:Look={tex:TEX.stone_rubble,col:0x897e75,rough:.912,bump:.618}
const steel:Look={col:0x92959a,metal:.412,rough:.435}
const zinc:Look={tex:TEX.galvanised,col:0x898682,metal:.34,rough:.582}

function rails(m:Mesher,path:V3[],side:number) {
  for(const d of [-.75,.75]){
    const a=side+d
    m.look(zinc).sweep(path,[[a-.325,0],[a-.325,.17],[a+.325,.17],[a+.325,0]],false)
    m.look(steel).sweep(path,[[a-.044,.17],[a-.044,.331],[a+.044,.331],[a+.044,.17]],false)
  }
}

// At the left-hand turnout the main deck carries the inner rail. The
// outside parapet follows the depot track, on an expanding concrete wing.
const at:Point=[712,-179]
function turnout(m:Mesher,ctx:Ctx,y:number,far=false) {
  const decks=ctx.ground.decks,lead=decks.find(d=>d.name===LEAD)
  if(!lead)return
  const p=fork(decks[0],lead).route.map(([x,h,z]):V3=>[x-at[0],h-y,z-at[1]])
  m.look(concrete).sweep(p,[[-4.71,-.52],[-4.71,1.055],[-4.49,1.055],[-4.49,-.023],[4.71,-.023],[4.71,-.493],[-2.66,-.731]])
  if(far)return
  m.look(concrete).sweep(p.slice(8),[[-2.47,-.542],[2.47,-.542],[1.72,-2.099],[-1.72,-2.099]])
  rails(m,p,-1.9)
  rails(m,p.slice(10),1.9)
  // The pair of diverging blades ends at the joint to the two-track lead.
  const a=p[10],b=p[2]
  for(const k of [-.74,.74])m.look(steel).bar([b[0],b[1]+.241,b[2]-1.9+k],[a[0],a[1]+.241,a[2]+1.9+k],.065,.065,5)
}

export const points:Landmark={
  id:'miyapur-turnout',name:'Red Line turnout',at,r:58,reach:198,
  far:(m,c,y)=>turnout(m,c,y,true),near:turnout,
}

// Where the deck has come down it runs on between two retaining walls, then on
// the ground; the pair of tracks itself is drawn with the others (sidings.ts).
// Beside it: the wash plant with its blue and white screens, the plant room and
// the house at the end of the service road. From m8.png and m10.png.
const ground:Point=[1246,-370]
const RISE:V3[]=runout.slice(0,14)
function slope(m:Mesher,ctx:Ctx,y:number,far=false) {
  const base=(x:number,z:number)=>ctx.ground.base(x,z)-y
  const p=RISE.map(([x,h,z]):V3=>[x,h-y,z])
  m.look(bed).sweep(p,[[-6.2,-1.9],[-4.7,0],[4.7,0],[6.2,-1.9]],false)
  // Solid walls below the deck, where it is lower than a pier.
  const deck=ctx.ground.decks.find(d=>d.name===LEAD)
  if(deck){
    const q=deck.pts.filter(r=>r[1]-ctx.ground.base(r[0],r[2])<5.1).map(([x,h,z]):V3=>[x,h-y,z])
    if(q.length>1){m.look(concrete);for(const s of [-1,1])for(let i=1;i<q.length;i++){
      const a=q[i-1],b=q[i],l=Math.hypot(b[0]-a[0],b[2]-a[2]),nx=-(b[2]-a[2])/l*4.6*s,nz=(b[0]-a[0])/l*4.6*s
      const P=(r:V3,h:number):V3=>[r[0]+nx,h,r[2]+nz],g=(r:V3)=>base(r[0]+nx,r[2]+nz)-.4
      const A=P(a,g(a)),B=P(b,g(b)),C=P(b,b[1]-.3),D=P(a,a[1]-.3)
      if(s>0)m.quad(A,B,C,D);else m.quad(B,A,D,C)
    }}
  }
  if(!far)for(const s of [-1,1])m.look(concrete).sweep(p,[[s*4.6-.1,-.4],[s*4.6-.1,.7],[s*4.6+.1,.7],[s*4.6+.1,-.4]],false)
  // Screens 4.6 m high on both sides of the western track.
  const screen=(x0:number,z0:number,x1:number,z1:number,blue:boolean)=>{
    const l=Math.hypot(x1-x0,z1-z0),x=(x0+x1)/2,z=(z0+z1)/2
    m.push().move(x,base(x,z),z).turn(Math.atan2(z1-z0,x1-x0)*180/Math.PI)
    m.look(blue?{col:0x4b8fd0,rough:.5,age:.45}:{col:0xd6dad8,rough:.55,age:.6}).box(0,.2,0,l,4.6,.14,'')
    if(!far){m.look(zinc);for(let k=0;k<=4;k++)m.box(-l/2+l*k/4,-.2,.16,.16,5.1,.16)}
    m.pop()
  }
  screen(1259.2,-460,1256.6,-438,true);screen(1255.4,-428,1252.8,-408,true)
  screen(1266.4,-460,1263.8,-438,false);screen(1262.4,-428,1259.8,-408,false)
  m.look(concrete).box(1259.6,base(1259.6,-434)-.12,-434,16,.2,58)
  const house=(x:number,z:number,w:number,d:number,h:number,turn:number,tank=false)=>{
    m.push().move(x,base(x,z),z).turn(turn)
    m.look({tex:TEX.plaster_clean,col:0xdad8d0,rough:.9,age:.4}).box(0,-.3,0,w,h+.3,d,'bt')
    m.look({tex:TEX.plaster_stained,col:0x8b877f,rough:.95,age:.7}).box(0,h,0,w+.8,.25,d+.8,'')
    m.look({tex:TEX.plaster_clean,col:0xa95f45,rough:.9,age:.45}).box(0,-.3,0,w+.05,1,d+.05,'tb')
    if(!far){m.look({col:0x2b3338,rough:.7}).box(-w*.2,.05,d/2,1.1,2.1,.08);m.glass(0x2d3a44,.3,.4,x).box(w*.22,1.1,d/2,1.6,1.1,.08);m.box(-w/2,1.1,0,.08,1.1,1.6)}
    if(tank)m.look({col:0x3b7fc0,rough:.5,age:.4}).bar([w*.1,h+.7,0],[w*.1,h+1.7,0],.7,.7,10,true)
    m.pop()
  }
  house(1250.4,-447,5.2,10.5,4.2,4);house(1220.6,-338.6,11.5,7,3.6,6,true)
  // White parapet between the tracks and the road to the gate.
  m.look({tex:TEX.plaster_clean,col:0xdcdad3,rough:.9,age:.45})
  for(let i=0;i<8;i++){const a=i/8,b=(i+1)/8,P=(t:number):[number,number]=>[1277.4-9*t,-350+98*t],[x0,z0]=P(a),[x1,z1]=P(b),x=(x0+x1)/2,z=(z0+z1)/2
    m.push().move(x,base(x,z)-.3,z).turn(Math.atan2(z1-z0,x1-x0)*180/Math.PI).box(0,0,0,Math.hypot(x1-x0,z1-z0),2.1,.22);m.pop()}
}
export const wash:Landmark={
  id:'miyapur-wash-plant',name:'End of the depot lead and wash plant',at:ground,r:190,reach:300,
  far:(m,c,y)=>{m.push().move(-ground[0],0,-ground[1]);slope(m,c,y,true);m.pop()},
  near:(m,c,y)=>{m.push().move(-ground[0],0,-ground[1]);slope(m,c,y);m.pop()},
  solids(s,ctx) {
    const g=(x:number,z:number)=>ctx.ground.base(x,z)
    // The line itself is a wall on both sides, from where the deck is too low to ride below it.
    const deck=ctx.ground.decks.find(d=>d.name===LEAD),q=[...(deck?.pts??[]).filter(p=>p[1]-g(p[0],p[2])<5.1),...RISE]
    for(let i=1;i<q.length;i++){
      const [x,h,z]=q[i-1],[u,v,w]=q[i],l=Math.hypot(u-x,w-z);if(l<.01)continue
      for(const d of [-4.8,4.8]){const nx=-(w-z)/l*d,nz=(u-x)/l*d;s.addWall(x+nx,z+nz,u+nx,w+nz,Math.min(g(x,z),g(u,w))-.5,Math.max(h,v)+.8)}
    }
    // Across the low end, below the slab.
    const e=q[0];if(e){const f=q[1],l=Math.hypot(f[0]-e[0],f[2]-e[2]),nx=-(f[2]-e[2])/l*4.8,nz=(f[0]-e[0])/l*4.8;s.addWall(e[0]+nx,e[2]+nz,e[0]-nx,e[2]-nz,g(e[0],e[2])-.5,e[1]-1.9)}
    const box=(x:number,z:number,w:number,d:number,h:number,turn:number)=>{const a=turn*Math.PI/180,c=Math.cos(a),n=Math.sin(a),P=[[w,d],[-w,d],[-w,-d],[w,-d]].map(([p,r]):Point=>[x+(p*c-r*n)/2,z+(p*n+r*c)/2]);P.forEach((p,i)=>{const r=P[(i+1)%4];s.addWall(p[0],p[1],r[0],r[1],g(x,z)-.4,g(x,z)+h)})}
    box(1250.4,-447,5.2,10.5,4.2,4);box(1220.6,-338.6,11.5,7,3.6,6)
    s.addWall(1277.4,-350,1268.4,-252,g(1272,-300)-1,g(1272,-300)+2.4)
  },
}
