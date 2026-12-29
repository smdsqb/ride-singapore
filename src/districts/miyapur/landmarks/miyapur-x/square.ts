import type { Look, Mesher } from '../../../../core/mesh.ts'
import { TEX } from '../../../../core/texindex.ts'
import { caps, bulb, chalk, ink } from '../../ornaments.ts'

const navy:Look={col:0x233f6f,rough:.51,age:.21}
const gray:Look={tex:TEX.plaster_clean,col:0xebe6d9,bump:.56,rough:.85,age:.43}
const red:Look={col:0xae3732,rough:.58,age:.27}
const glazing:Look={col:0x354957,glow:.085,rough:.18,metal:.22,age:.09}
const stone:Look={tex:TEX.granite_clad,col:0x535454,bump:.33,rough:.63,age:.24}

// Single-storey police booth on the small mapped footprint (vf71f50c0ca) beside the marked traffic police post.
// guess: its height, windows and colours; no photo of it was found, so it stays plain.
export function booth(m:Mesher,far=false) {
  m.look(stone).box(0,-.26,0,4.608,.811,4.102)
  m.look(gray).box(0,.532,0,4.403,2.988,3.911)
  m.look(navy).box(0,.559,0,4.434,.591,3.943)
  m.look(red).box(0,1.124,0,4.47,.147,3.985)
  m.look(gray).box(0,3.394,0,5.405,.228,4.827,'')
  m.look(navy).box(0,3.606,0,5.311,.677,4.721)
  m.look(red).box(0,4.257,0,5.443,.161,4.784)
  if(far)return
  m.look(ink).bar([1.91,4.38,1.31],[1.91,7.35,1.31],.044,.024,6)
  m.look(gray).box(1.91,6.2,1.31,.216,.665,.142)
  for(const d of [0,90,180,270]){
    const side=d===90||d===270,w=side?3.91:4.4,z=side?2.201:1.956
    m.push().turn(d)
    if(d===90){
      m.look(navy).box(0,.547,z+.033,1.337,2.543,.111)
      m.look(glazing).box(0,1.684,z+.104,1.097,1.256,.091)
      m.look(chalk).box(.455,1.494,z+.186,.054,.323,.073)
      for(let i=0;i<3;i++)m.look(stone).box(0,.026,z+.786-i*.298,1.841,.218+i*.146,.317)
    } else {
      m.look(navy).box(0,1.47,z+.04,w-.769,1.603,.117)
      for(let i=-1;i<=1;i++){
        const pitch=(w-.826)/3,x=i*pitch
        m.look(glazing).box(x,1.568,z+.111,pitch-.041,1.397,.065)
        m.look(chalk).box(x,2.772,z+.15,pitch,.032,.029)
      }
      m.look(gray).box(0,1.323,z+.103,w-.561,.164,.374)
    }
    for(const s of [-1,1])m.look(navy).box(s*(w/2-.039),.569,z+.015,.202,2.991,.151)
    const front=side?2.677:2.383
    m.look(chalk)
    caps(m,'TRAFFIC POLICE',0,3.953,front,w+.371,.264,.241,.184)
    m.look(bulb).box(0,3.301,z+.217,1.168,.116,.094,'')
    m.pop()
  }
}
