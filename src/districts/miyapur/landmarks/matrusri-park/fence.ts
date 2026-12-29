import type { Mesher } from '../../../../core/mesh.ts'
import { edge } from '../../geometry.ts'
import { HIGH, WALL, earth, render, stone } from './garden.ts'

/** Low plain wall beside the road, with a weathered cap. */
export function wall(m:Mesher,far=false) {
  edge(m,...WALL,w=>{
    m.look(render).box(0,-.4,0,w,HIGH+.4,.2)
    if(far) return
    m.look(stone).box(0,-.4,0,w,.62,.26,'b')
    m.look({...render,col:0x8b8379}).box(0,HIGH,0,w,.05,.24,'b')
  })
}

// Chalk lines of two courts, worn thin. Read off the aerial view: about 11 by
// 13.4 m nearer the road and 9 by 17 m west of it. Which games they are for is not known.
const courts=[[20.6,2.2,31.4,15.6],[8.6,.6,18.2,17.3]] as const
export function lines(m:Mesher) {
  m.look({...earth,col:0xdbb296})
  for(const [x0,z0,x1,z1] of courts) {
    for(const z of [z0,z1]) m.box((x0+x1)/2,.006,z,x1-x0,.008,.05,'bnsew')
    for(const x of [x0,x1]) m.box(x,.006,(z0+z1)/2,.05,.008,z1-z0,'bnsew')
  }
}
