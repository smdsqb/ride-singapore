import type { Landmark } from '../../../../landmarks/index.ts'
import { AT, align, layout, sheds, world } from './site.ts'
import { annex, INNER, roofPlant, roofs, stabling, STABLE_H, STEP, trains, walls, washing } from './sheds.ts'
import { sidings, throat } from './sidings.ts'
import { points, wash } from './line.ts'
import { field } from './field.ts'
import { bounds } from './bounds.ts'
import { park, tippers } from './park.ts'
import { plots } from './plots.ts'
import { substation } from './substation.ts'

const [STABLE,WASH,SHOP]=sheds
const yard:Landmark={
  id:'metro-yard',name:'Miyapur Metro Rail Depot',at:AT,r:140,reach:300,
  far:align(m=>{roofs(m,true);walls(m,true);annex(m,true);stabling(m,true);washing(m,true);trains(m,true)}),
  near:align(m=>{roofs(m);walls(m)}),
  parts:[align(roofPlant),align(m=>annex(m)),align(m=>stabling(m)),align(m=>{washing(m);trains(m)})],
  solids(s,ctx,y) {
    const line=(u0:number,v0:number,u1:number,v1:number,h:number,lo=0)=>s.addWall(...world([u0,v0]),...world([u1,v1]),y+lo-.5,y+h)
    const [a,b,n,e]=SHOP
    line(a,n,a,e,12);line(a,e,b,e,13);line(STEP,n,b,n,11);line(a,n,STEP,n,7);line(b-9,n,b-9,e,6)
    for(const v of [6.9,14.9,24.9,32.1,39.2,46.4,53.2])s.addCircle(...world([b-.35,v]),.45,y-.5,y+5.8)
    line(STEP,n,STEP,INNER,11,7)
    // The two open sheds stop a rider at their posts and at the trains.
    for(let i=0;i<=25;i++)for(const v of [STABLE[2]+.3,-28.9,-20.8,STABLE[3]-.3])s.addCircle(...world([STABLE[0]+.35+(STABLE[1]-STABLE[0]-.7)*i/25,v]),.2,y-.5,y+STABLE_H)
    for(let i=0;i<=18;i++)for(const v of [WASH[2]+.4,WASH[3]-.35])s.addCircle(...world([WASH[0]+.4+(WASH[1]-WASH[0]-.8)*i/18,v]),.27,y-.5,y+7.4)
    for(const [u,v] of [[-34,-32.2],[-37,-19],[36,-27.6]])for(const d of [-1.45,1.45])line(u-33,v+d,u+33,v+d,3.8)
    // What stands in the open yard stands on its own piece of ground: the west lies 2 to 3 m higher than the sheds.
    const open=(u0:number,v0:number,u1:number,v1:number,h:number)=>{const [x,z]=world([(u0+u1)/2,(v0+v1)/2]);line(u0,v0,u1,v1,h+ctx.ground.base(x,z)-y,ctx.ground.base(x,z)-y)}
    const ring=(u0:number,u1:number,v0:number,v1:number,h:number)=>{open(u0,v0,u1,v0,h);open(u1,v0,u1,v1,h);open(u1,v1,u0,v1,h);open(u0,v1,u0,v0,h)}
    for(const [u0,v0,u1,v1] of layout.tables)open(u0,v0,u1,v1,1.9)
    for(const [u0,u1,v0,v1,h] of layout.girders)ring(u0,u1,v0,v1,h)
    for(const [u0,u1,v0,v1,h] of [[-210,-170,4,14,3.3],[-35,-13,91.5,102,3.8],[-159,-153,-15,-11.5,2.6],[-147,-139,-14,-11,2.6]])ring(u0,u1,v0,v1,h)
  },
}
export const each=[yard,points,sidings,throat,wash,field,bounds,park,tippers,plots,substation]
