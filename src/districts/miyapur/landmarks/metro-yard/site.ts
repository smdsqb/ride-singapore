import site from './site.json' with { type:'json' }
import plan from './layout.json' with { type:'json' }
import lines from './tracks.json' with { type:'json' }
import { frame, type Point } from '../../geometry.ts'
import { TEX } from '../../../../core/texindex.ts'
import type { Look, Mesher, V3 } from '../../../../core/mesh.ts'
import type { Ctx } from '../../../../core/types.ts'
import type { Part } from '../../../../landmarks/index.ts'

// Everything is measured from the pictures of December 2026, see
// docs/research/landmarks/metro-yard.json. u runs along the sheds to the
// east, v across them to the south; roads, walls and tracks are in world x, z.
export const AT=site.at as Point
export const {world,align}=frame(AT,site.angle)
export const {sheds,angle,grade}=site
export const layout=plan
export interface Track { id:number; in?:number; p:Point[] }
export const tracks=lines as unknown as Track[]

/** The place u, v of a point of the world. */
const A=site.angle*Math.PI/180
export const local=(x:number,z:number):Point=>[(x-AT[0])*Math.cos(A)+(z-AT[1])*Math.sin(A),(z-AT[1])*Math.cos(A)-(x-AT[0])*Math.sin(A)]
/** Height of the ground at a place of the depot over the origin of a model. */
export type Level=(u:number,v:number)=>number
/** A part drawn in the depot's own frame for a model that stands elsewhere. */
export const inYard=(at:Point,f:(m:Mesher,h:Level)=>void):Part=>(m,ctx,y)=>{
  m.push().move(AT[0]-at[0],0,AT[1]-at[1]).turn(site.angle)
  f(m,(u,v)=>ctx.ground.base(...world([u,v]))-y)
  m.pop()
}
/** The same in world directions. */
export const inWorld=(at:Point,f:(m:Mesher,h:Level,y:number)=>void):Part=>(m,ctx,y)=>{
  m.push().move(-at[0],0,-at[1])
  f(m,(x,z)=>ctx.ground.base(x,z)-y,y)
  m.pop()
}
export const along=(p:readonly Point[],h:Level,up=0):V3[]=>p.map(([x,z]):V3=>[x,h(x,z)+up,z])
/** The same line with a corner at least every `d` metres, so that it follows the ground. */
export function dense(p:readonly Point[],d:number):Point[] {
  const out:Point[]=[p[0]]
  for(let i=1;i<p.length;i++){
    const [a,b]=p[i-1],[c,e]=p[i],n=Math.max(1,Math.ceil(Math.hypot(c-a,e-b)/d))
    for(let k=1;k<=n;k++)out.push([a+(c-a)*k/n,b+(e-b)*k/n])
  }
  return out
}
export type { Ctx }

export const ribbed:Look={tex:TEX.corrugated,col:0x8f908c,rough:.62,metal:.2,age:.5}
export const cladding:Look={tex:TEX.corrugated,col:0x8b8f90,rough:.6,metal:.25,age:.5}
export const fascia:Look={tex:TEX.plaster_stained,col:0x56616c,rough:.7,metal:.1,age:.5}
export const plaster:Look={tex:TEX.plaster_clean,col:0xd2d0c8,rough:.9,age:.45}
export const flat:Look={tex:TEX.plaster_stained,col:0x5e5b56,rough:.95,age:.75}
export const brick:Look={tex:TEX.plaster_clean,col:0x9c5540,rough:.9,age:.45}
export const concrete:Look={tex:TEX.concrete,col:0xa9a49b,rough:.9,age:.55}
export const pillar:Look={tex:TEX.plaster_clean,col:0xb4b4af,rough:.8,age:.4}
export const dark:Look={col:0x23282b,rough:.9,age:.2}
export const steel:Look={col:0x8d9194,metal:.4,rough:.45,age:.3}
export const mast:Look={tex:TEX.galvanised,col:0x9a9c9a,metal:.35,rough:.55,age:.35}
export const shutter:Look={tex:TEX.shutter,col:0xa7a9a6,rough:.6,metal:.3,age:.4}
export const cell:Look={col:0x18263e,rough:.3,metal:.1,age:.3}
export const rim:Look={col:0x7d8892,rough:.5,metal:.4,age:.25}
export const glow:Look={col:0xfff1d6,glow:.8,rough:.5}
