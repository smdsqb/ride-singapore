import site from './site.json' with { type:'json' }
import { frame, type Point } from '../../geometry.ts'
import { TEX } from '../../../../core/texindex.ts'
import type { Look, Mesher } from '../../../../core/mesh.ts'
import type { Part } from '../../../../landmarks/index.ts'

export const AT=site.at as Point
export const {world,align}=frame(AT,site.angle)
/** The hall as mapped, and the mapped wall round the compound. Local metres: x to the road (ESE), z to SSW. */
export const hall=site.hall as Point[]
export const wall=site.rail as Point[]
export const west=site.west as Point[]
/** Centres of the Bethlehem Block behind the hall and of the long hall across the road. */
export const WEST:Point=[451.96,944.81]
export const ROAD=world([128,50])

/** Height of the ground at a local point above the ground at the landmark's centre. */
export type Ground=(u:number,v:number)=>number
/** Draws in the church's frame, whatever centre the landmark itself has. */
export const campus=(at:Point,draw:(m:Mesher,g:Ground)=>void):Part=>(m,ctx,y)=>{
  m.push().move(AT[0]-at[0],0,AT[1]-at[1]).turn(site.angle)
  draw(m,(u,v)=>ctx.ground.base(...world([u,v]))-y)
  m.pop()
}

// Outline as solved from the pictures: long sides 3 m outside the map's, see docs/research/landmarks/calvary.json.
export const S=3.2, N=-72, W=-54.4, E=53.8
/** The real forecourt lies about 2.3 m below the ground at the hall's west end; here the ground is level, so the roof rises instead. */
export const rise=(x:number)=>2.3*Math.min(1,Math.max(0,(x-W)/(E-W)))
export const eave=(x:number)=>8.9+rise(x)

const c=(col:number,o:Look={}):Look=>({tex:TEX.plaster_clean,rough:.75,bump:.15,age:.22,...o,col})
export const white=c(0xe9e8e4), bright=c(0xf3f3f0,{age:.1}), tiles=c(0xe4e5e4,{tex:TEX.ceramic_tile,rough:.5})
export const beige=c(0xc4b7a8), blueGrey=c(0x99a2ab), pale=c(0xc9ccd0), concrete=c(0x9a9893,{tex:TEX.concrete,age:.4})
export const coping=c(0x8f9191,{tex:TEX.concrete}), brown=c(0x5b453c,{tex:TEX.acp_panel}), umber=c(0x4b3d31,{tex:TEX.acp_panel})
/** Slate-grey sheet on the sides and backs of the gable, the wings and the leaning ends. */
export const slate=c(0x4a5257,{tex:TEX.acp_panel,rough:.55,metal:.1,age:.12}), slab=c(0x687074,{tex:TEX.acp_panel,rough:.55,age:.2})
export const roofing=c(0x858380,{tex:TEX.corrugated,bump:.6,rough:.7,age:.3}), whiteRoof=c(0xd6dadb,{tex:TEX.corrugated,bump:.4,rough:.6,age:.14})
export const blueRoof=c(0x4b84b3,{tex:TEX.corrugated,bump:.4,rough:.55,age:.16})
export const black:Look={col:0x15171a,rough:.32,metal:.25,glow:.03,age:.05}, dark:Look={col:0x24231f,rough:.85,age:.1}
export const carpet:Look={tex:TEX.fabric,col:0x7a2c2b,rough:.95,age:.15}, orange:Look={col:0xb5674a,rough:.7,age:.3}
export const lawn:Look={tex:TEX.lawn,col:0x66803c,rough:.95}, bed:Look={tex:TEX.soil_red,col:0x8f6a52,rough:.95}, terracotta:Look={col:0xae7a62,rough:.75,age:.3}, leaf:Look={col:0x47602f,rough:.9,age:.1}
export const paving=c(0xb1ada8,{tex:TEX.footpath_tile,rough:.85,bump:.4,age:.35})
