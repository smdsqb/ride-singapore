// The western bank of Miyapur Cheruvu: rubble pitching from the crest to the bed, with white concrete chutes that let the street's rain in.
import type { Look, Mesher, V3 } from '../../../../core/mesh.ts'
import type { Ctx } from '../../../../core/types.ts'
import { TEX } from '../../../../core/texindex.ts'
import { BANK_AT, BASIN, bank } from './site.ts'

const stone:Look={tex:TEX.stone_rubble,col:0x8f8474,rough:.95,bump:.9,age:.72}
const cement:Look={tex:TEX.concrete,col:0xc9c6bd,rough:.88,bump:.3,age:.6}
const OUT=[-.5,1.2,3,5.1], LIFT=[.02,.1,.1,-.05]

export function pitching(m:Mesher,ctx:Ctx,y:number,step=2) {
  const rows=bank(step).map(({p,n,s})=>({s,v:OUT.map((d,j):V3=>{ const x=p[0]+n[0]*d, z=p[1]+n[1]*d; return [x-BANK_AT[0],ctx.ground.base(x,z)-y+LIFT[j],z-BANK_AT[1]] })}))
  for(let i=0;i+1<rows.length;i++)for(let j=0;j+1<OUT.length;j++) {
    const a=rows[i], b=rows[i+1]
    m.look(j===0?{...stone,col:0xa09683}:stone).quad(a.v[j+1],a.v[j],b.v[j],b.v[j+1],OUT[j+1],a.s,OUT[j],b.s)
  }
}

export function chutes(m:Mesher,ctx:Ctx,y:number) {
  const all=bank(1)
  for(const z of BASIN.chutes) {
    const {p,n}=all.reduce((a,b)=>Math.abs(b.p[1]-z)<Math.abs(a.p[1]-z)?b:a), t=[-n[1],n[0]]
    const at=(d:number,s:number,h:number):V3=>{ const x=p[0]+n[0]*d+t[0]*s, w=p[1]+n[1]*d+t[1]*s; return [x-BANK_AT[0],ctx.ground.base(x,w)-y+h,w-BANK_AT[1]] }
    m.look(cement)
    for(const [a,b] of [[-1.4,.6],[.6,2.4],[2.4,4.2],[4.2,6.4]] as const) {
      m.quad(at(a,.5,.2),at(b,.5,.2),at(b,-.5,.2),at(a,-.5,.2))
      for(const s of [-.58,.58]) {
        const i=s-.09, o=s+.09
        m.quad(at(a,o,.42),at(b,o,.42),at(b,i,.42),at(a,i,.42)).quad(at(a,o,-.3),at(b,o,-.3),at(b,o,.42),at(a,o,.42)).quad(at(b,i,-.3),at(a,i,-.3),at(a,i,.42),at(b,i,.42))
      }
    }
  }
}
