import type { Mesher } from '../../../../core/mesh.ts'
import { TEX } from '../../../../core/texindex.ts'
import { edge, type Point } from '../../geometry.ts'
import { earth, field, lime, radius } from './garden.ts'
import { WICKET } from '../../cricket/over.ts'

// Belongs to the cricket game, not to the real ground: a swept strip, two sets of
// stumps at the full distance, creases and a boundary drawn with lime powder.
export const STUMP=WICKET
const cane={tex:TEX.plywood,col:0xdbb36e,rough:.74,age:.3}

export function strip(m:Mesher){
  m.push().move(field[0],.018,field[1])
  m.look({...earth,col:0xe0ae8a}).box(0,-.021,0,23.52,.036,3.14)
  for(const k of [-1,1]){
    m.look(lime).box(k*STUMP,.016,0,.062,.008,2.64,'bnew')
    m.box(k*(STUMP-1.219),.016,0,.064,.008,3.06,'bnew')
    for(const j of [-1,1]) m.box(k*10.1,.016,j*1.319,2.56,.008,.061,'bnew')
    m.look(cane)
    for(const z of [-.098,0,.098]) m.bar([k*STUMP,.016,z],[k*STUMP,.744,z],.018,.018,8,true)
    for(const j of [-1,1]) m.bar([k*STUMP,.743,j*.008],[k*STUMP,.743,j*.107],.014,.014,8,true)
  }
  const p=(i:number):Point=>[radius[0]*Math.cos(Math.PI/44*i),radius[1]*Math.sin(Math.PI/44*i)]
  m.look({...lime,col:0xd3b79d})
  for(let i=0;i<88;i++) if(i%3<2) edge(m,p(i),p(i+1),w=>m.box(0,-.012,0,w,.008,.06,'bnsew'))
  m.pop()
}
