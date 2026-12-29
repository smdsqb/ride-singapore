// The immersion tank: idols of Ganesha go into the water here and not into the lake. Twelve steps, the upper half painted blue, a ramp from the north, a booth.
import type { Look, Mesher, V3 } from '../../../../core/mesh.ts'
import type { Ctx } from '../../../../core/types.ts'
import { TEX } from '../../../../core/texindex.ts'
import { TANK, TANK_AT, inset } from './site.ts'
import type { Point } from '../../geometry.ts'

const blue:Look={tex:TEX.plaster_clean,col:0x4f9ccb,rough:.8,age:.72}
const grey:Look={tex:TEX.concrete,col:0xb3aea3,rough:.88,bump:.3,age:.62}
const white:Look={tex:TEX.plaster_clean,col:0xe0ddd4,rough:.8,age:.55}
const floor:Look={tex:TEX.soil_red,col:0x4a4036,rough:.95,age:.8}
const at=([x,z]:Point,y:number):V3=>[x-TANK_AT[0],y,z-TANK_AT[1]]
const N=12, RISE=TANK.deep/N, GO=TANK.run/N, TOP=.03

export function tank(m:Mesher,_ctx:Ctx,_y:number,steps=N) {
  const k=N/steps
  for(let i=0;i<steps;i++) {
    const a=inset(i*GO*k), b=inset((i+1)*GO*k), y=TOP-(i+.5)*RISE*k
    m.look(i<steps/2?blue:grey)
    a.forEach((p,j)=>{
      const q=a[(j+1)%4], r=b[(j+1)%4], s=b[j], w=Math.hypot(q[0]-p[0],q[1]-p[1])
      // The mapped corners run clockwise seen from above: the inside is to the right.
      m.quad(at(p,y),at(q,y),at(q,y+RISE*k),at(p,y+RISE*k),0,0,w,RISE*k)
      m.quad(at(p,y),at(s,y),at(r,y),at(q,y))
    })
  }
  const low=TOP-TANK.deep, f=inset(TANK.run)
  m.look(floor).quad(at(f[0],low+.1),at(f[3],low+.1),at(f[2],low+.1),at(f[1],low+.1))
}

export function ramp(m:Mesher) {
  const [a,b,c,d]=TANK.ramp as Point[], low=TOP-TANK.deep+.11, t=TOP+.01
  m.look(grey).quad(at(b,t),at(c,low),at(d,low),at(a,t))
  // White walls at both sides, half a metre above the ramp.
  for(const [p,q] of [[a,d],[b,c]]) {
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]), n=[-(q[1]-p[1])/l*.14,(q[0]-p[0])/l*.14], s=(r:Point,k:number):Point=>[r[0]+n[0]*k,r[1]+n[1]*k], h=.5
    m.look(white)
    m.quad(at(s(p,1),t+h),at(s(q,1),low+h),at(s(q,-1),low+h),at(s(p,-1),t+h))
    m.quad(at(s(p,1),t-.4),at(s(q,1),low-.4),at(s(q,1),low+h),at(s(p,1),t+h)).quad(at(s(q,-1),low-.4),at(s(p,-1),t-.4),at(s(p,-1),t+h),at(s(q,-1),low+h))
    m.quad(at(s(p,-1),t-.4),at(s(p,1),t-.4),at(s(p,1),t+h),at(s(p,-1),t+h)).quad(at(s(q,1),low-.4),at(s(q,-1),low-.4),at(s(q,-1),low+h),at(s(q,1),low+h))
  }
}

/** A white line round the edge, as the picture shows on two sides. */
export function rim(m:Mesher) {
  const r=inset(-.12)
  m.look(white); r.forEach((p,i)=>{ const q=r[(i+1)%4]; m.push().move((p[0]+q[0])/2-TANK_AT[0],0,(p[1]+q[1])/2-TANK_AT[1]).turn(Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI)
    if(i!==3)m.box(0,-.6,0,Math.hypot(q[0]-p[0],q[1]-p[1])+.2,.7,.2); m.pop() })
}

export function booth(m:Mesher,ctx:Ctx,y:number) {
  const [x,z]=TANK.kiosk as Point, g=ctx.ground.base(x,z)-y
  m.push().move(x-TANK_AT[0],g,z-TANK_AT[1]).turn(-4)
  m.look(white).box(0,-.4,0,2.2,1.5,2.2).box(0,1.95,0,2.3,.25,2.3,'')
  m.look({col:0x2b3440,rough:.4}).box(0,1.1,0,2.05,.85,2.05,'')
  m.look(white); for(const a of [-1,1])for(const b of [-1,1])m.box(a*1.02,1.1,b*1.02,.16,.85,.16,'')
  m.look({tex:TEX.corrugated,col:0xb0503c,rough:.7,bump:.5,age:.5})
  const e=1.45, h=2.2, top:V3=[0,3.15,0], c:V3[]=[[-e,h,-e],[-e,h,e],[e,h,e],[e,h,-e]]
  c.forEach((p,i)=>{ const q=c[(i+1)%4]; m.quad(p,q,top,top) })
  m.look(white).quad(c[0],c[3],c[2],c[1]); m.pop()
}
