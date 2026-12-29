import type { Mesher } from '../../../../core/mesh.ts'
import type { Ctx } from '../../../../core/types.ts'
import type { Landmark } from '../../../../landmarks/index.ts'
import { chutes, pitching } from './bank.ts'
import { branch, kingfisher } from './pool.ts'
import { BANK_AT, TANK, TANK_AT, patel } from './site.ts'
import { booth, ramp, rim, tank } from './tank.ts'

// The pit is dug in the ground itself, so the height at the landmark's middle is that of the floor. The paving gives the height of the edge.
const edge=(draw:(m:Mesher,ctx:Ctx,y:number)=>void)=>(m:Mesher,ctx:Ctx,y:number)=>{
  const [x,z]=TANK.paving[2]
  m.push().move(0,ctx.ground.base(x+.8,z+.6)-y,0); draw(m,ctx,y); m.pop()
}

/** What stands at the two lakes. Their beds, banks, paths and islands belong to the ground: pipeline/miyapur/lakes.py. */
export const each:Landmark[]=[
  {
    id:'miyapur-cheruvu',name:'Miyapur Cheruvu',at:BANK_AT,r:226,reach:300,
    far:(m,ctx,y)=>pitching(m,ctx,y,7),
    near:(m,ctx,y)=>pitching(m,ctx,y),parts:[chutes],
  },
  {
    id:'miyapur-tank',name:'Immersion tank',at:TANK_AT,r:30,reach:260,
    far:(m,ctx,y)=>{ edge((m,ctx,y)=>{ tank(m,ctx,y,2); ramp(m) })(m,ctx,y); booth(m,ctx,y) },
    near:edge(tank),parts:[edge(ramp),edge(rim),booth],
    solids(s,_,y) {
      const [x,z]=TANK.kiosk, e=1.1
      for(const [a,b,c,d] of [[-e,-e,e,-e],[e,-e,e,e],[e,e,-e,e],[-e,e,-e,-e]])s.addWall(x+a,z+b,x+c,z+d,y-.6,y+3)
    },
  },
  {
    id:patel.id,name:patel.name,at:patel.at,r:20,reach:160,closeReach:70,
    far(){},near:(m,ctx,y)=>{ m.push().move(0,-y,0); patel.align(m=>branch(m,patel))(m,ctx,y); m.pop() },
    ...kingfisher(patel),
  },
]
