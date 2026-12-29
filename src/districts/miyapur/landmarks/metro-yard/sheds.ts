// The workshop with its office annex, the stabling shed and the washing shed.
// Heights, posts, vents and openings are solved from the two pictures m11.png
// (from the east) and m12.png (from the west), to about 0.3 m.
import type { Mesher, V3 } from '../../../../core/mesh.ts'
import type { Point } from '../../geometry.ts'
import { brick, cell, cladding, concrete, dark, fascia, flat, glow, pillar, plaster, ribbed, rim, sheds, shutter, steel } from './site.ts'

const [STABLE,WASH,SHOP]=sheds
const [W,E,,S]=SHOP
/** The wide part begins here; the annex lies in the corner north of it. */
export const STEP=-18.5, INNER=23.35, N=6.15
export const RIDGE=39, TOP=13.7
/** Height of the workshop's roof across it. */
export const roofAt=(v:number)=>v>RIDGE?TOP-(v-RIDGE)*.041:TOP-(RIDGE-v)*.064
const FLOOR=.05

/** Upright rectangle facing +v (d=1) or -v (d=-1), from u0 to u1. */
const front=(m:Mesher,u0:number,u1:number,y0:number,y1:number,v:number,d:1|-1)=>
  d>0?m.quad([u0,y0,v],[u1,y0,v],[u1,y1,v],[u0,y1,v]):m.quad([u1,y0,v],[u0,y0,v],[u0,y1,v],[u1,y1,v])
/** The same facing +u or -u, with a sloping upper edge. */
const gable=(m:Mesher,v0:number,v1:number,y0:number,top:(v:number)=>number,u:number,d:1|-1)=>
  d>0?m.quad([u,y0,v1],[u,y0,v0],[u,top(v0),v0],[u,top(v1),v1]):m.quad([u,y0,v0],[u,y0,v1],[u,top(v1),v1],[u,top(v0),v0])

/** Solar modules on a sloping surface: frame colour below, dark cells with gaps above. */
export function modules(m:Mesher,u0:number,u1:number,v0:number,v1:number,h:(v:number)=>number,nu:number,nv:number,lift=.14) {
  const e=.06,y=(v:number)=>h(v)+lift
  m.look(rim).quad([u0,y(v1),v1],[u1,y(v1),v1],[u1,y(v0),v0],[u0,y(v0),v0])
  if(!nu)return
  m.look(cell)
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
    const a=u0+(u1-u0)*i/nu+e,b=u0+(u1-u0)*(i+1)/nu-e,c=v0+(v1-v0)*j/nv+e,d=v0+(v1-v0)*(j+1)/nv-e
    m.quad([a,y(d)+.012,d],[b,y(d)+.012,d],[b,y(c)+.012,c],[a,y(c)+.012,c])
  }
}

const BAY=(E-W)/18
/** Columns of modules across the roof: v from, to, from which u on. */
const SOLAR:[number,number,number][]=[[47.6,51.8,W],[40.8,43.4,W],[34.2,38,W],[26.2,28.9,STEP],[22.6,25.4,STEP],[18.4,21.6,STEP],[9.4,13.4,STEP]]
/** Rows of roof vents: v, from which u on. */
const VENTS:[number,number][]=[[45.6,W],[31.2,W],[15.5,STEP]]

export function roofs(m:Mesher,far=false) {
  m.look(ribbed)
  const slab=(u0:number,u1:number,v0:number,v1:number)=>{m.quad([u0,roofAt(v1),v1],[u1,roofAt(v1),v1],[u1,roofAt(v0),v0],[u0,roofAt(v0),v0])}
  slab(W-.4,E+.3,RIDGE,S+.5);slab(W-.4,E+.3,INNER-.3,RIDGE);slab(STEP-.3,E+.3,N-.5,INNER-.3)
  m.look(steel)
  m.box((W+E)/2,roofAt(S+.5)-.42,S+.5,E-W+.7,.42,.22,'');m.box((STEP+E)/2,roofAt(N-.5)-.42,N-.5,E-STEP+.6,.42,.22,'')
  if(far){
    for(const [a,b,u] of SOLAR)modulesFar(m,Math.max(u,W)+1,E-1.4,a,b)
    return
  }
  m.look(rim).box((W+E)/2,TOP-.06,RIDGE,E-W,.14,.7)
}
const modulesFar=(m:Mesher,u0:number,u1:number,a:number,b:number)=>{m.look(cell).quad([u0,roofAt(b)+.2,b],[u1,roofAt(b)+.2,b],[u1,roofAt(a)+.2,a],[u0,roofAt(a)+.2,a])}

export function roofPlant(m:Mesher) {
  for(let i=0;i<18;i++){
    const u=W+4.4+i*BAY
    for(const [a,b,from] of SOLAR){
      if(u-3<from)continue
      const nv=Math.round((b-a)/1.02)
      // One long and one short block between two frames of the roof.
      modules(m,u-3.2,u+2.1,a,b,roofAt,3,nv)
      modules(m,u+3.1,u+5.2,a+(b-a>3?1:0),b,roofAt,1,nv-(b-a>3?1:0))
    }
    for(const [v,from] of VENTS){
      if(u<from)continue
      const y=roofAt(v)
      // A hood that stands open to the ridge side.
      m.look(dark);m.box(u,y-.1,v,1.9,1.05,1.5)
      m.look(cladding);m.quad([u-1.35,y+.8,v+1.25],[u+1.35,y+.8,v+1.25],[u+1.35,y+1.5,v-1],[u-1.35,y+1.5,v-1])
      m.look(dark);m.quad([u-1.35,y+.8,v+1.25],[u-1.35,y+1.5,v-1],[u+1.35,y+1.5,v-1],[u+1.35,y+.8,v+1.25])
    }
  }
}

/** Pillars of the east front at the ground, solved one by one. */
export const PILLARS=[6.9,14.9,24.9,32.1,39.2,46.4,53.2]
export const SOFFIT=5.8
export function walls(m:Mesher,far=false) {
  const low=2.35
  // South side: red plinth, tall grey sheets between pilasters.
  m.look(brick);front(m,W,E,0,low,S,1);front(m,STEP,E,0,low,N,-1)
  m.look(cladding);front(m,W,E,low,roofAt(S),S,1);front(m,STEP,E,low,roofAt(N),N,-1)
  m.look(plaster)
  gable(m,INNER,RIDGE,FLOOR,roofAt,W,-1);gable(m,RIDGE,S,FLOOR,roofAt,W,-1);gable(m,N,INNER,7.2,roofAt,STEP,-1)
  front(m,W,STEP,7.1,roofAt(INNER),INNER,-1)
  // East front: a deep apron of blue-grey sheet over the open bays.
  m.look(fascia);gable(m,N,RIDGE,SOFFIT,roofAt,E,1);gable(m,RIDGE,S,SOFFIT,roofAt,E,1)
  m.look(dark);gable(m,N,S,0,()=>SOFFIT,E-9,1)
  m.quad([E-9,SOFFIT,N],[E,SOFFIT,N],[E,SOFFIT,S],[E-9,SOFFIT,S])
  m.look(pillar);for(const v of PILLARS)m.box(E-.35,-.1,v,.7,SOFFIT+.1,.75)
  if(far){m.look(shutter);for(const v of [44.4,31.6])gable(m,v-2.6,v+2.6,0,()=>5.6,W-.05,-1);return}
  m.look(concrete);m.box(E-4.5,-.06,(N+S)/2,9,.09,S-N)
  m.look(cladding);front(m,E-9,E,0,SOFFIT,N+.25,1);front(m,E-9,E,0,SOFFIT,S-.25,-1)
  for(let i=0;i<=18;i++){
    const u=W+i*BAY
    m.look(pillar).box(Math.min(E-.2,Math.max(W+.2,u)),0,S+.16,.42,roofAt(S)-.35,.42)
    if(u>STEP-1)m.box(Math.min(E-.2,Math.max(STEP+.2,u)),0,N-.16,.42,roofAt(N)-.35,.42)
    if(i===18)continue
    // Two sheets of a bay, one standing a little forward, and the lamp on its arm.
    m.look(cladding).box(u+BAY*.71,low+.5,S+.05,BAY*.42,roofAt(S)-low-1.6,.14)
    m.look(steel).bar([u,8.1,S+.3],[u,8.5,S+1.3],.05,.05,4)
    m.look(glow).box(u,8.36,S+1.38,.5,.14,.5,'')
  }
  // West gable: two roller doors, a small door between, lamps above.
  for(const v of [44.4,31.6]){
    m.look(shutter);gable(m,v-2.6,v+2.6,0,()=>5.6,W-.05,-1)
    m.look(steel).box(W-.12,5.6,v,.3,.5,5.6,'');m.look(glow).box(W-.3,6.5,v,.3,.16,.9,'')
  }
  m.look(steel);gable(m,37.4,38.5,0,()=>2.2,W-.05,-1)
  m.look(brick);for(const [a,b] of [[INNER,29],[34.2,37.4],[38.5,41.8],[47,S]] as const)gable(m,a,b,0,()=>1.2,W-.03,-1)
  // Six tracks come out of the open front; dull lamps burn inside.
  m.look(glow);for(const v of [10.9,19.9,28.5,35.6,42.8,49.8])m.box(E-6,SOFFIT-.18,v,2.6,.1,.25,'')
  m.look(steel);m.box(E+.04,SOFFIT-.1,(N+S)/2,.12,.22,S-N)
}

/** Two-storey offices on the north side: white, flat roofed, with a room and a painted cross on the roof. */
export function annex(m:Mesher,far=false) {
  const h=7.2,u0=W,u1=STEP
  m.look(plaster);front(m,u0,u1,0,h,N,-1);gable(m,N,INNER,0,()=>h,u0,-1)
  m.look(flat).quad([u0,h-.55,INNER],[u1,h-.55,INNER],[u1,h-.55,N],[u0,h-.55,N])
  m.look(plaster);m.box((u0+u1)/2,h-.55,N+.12,u1-u0,.55,.24);m.box(u0+.12,h-.55,(N+INNER)/2,.24,.55,INNER-N)
  m.box(-72,h-.55,7,4.5,3.2,7);m.box(-79.8,h-.55,14.7,.25,.55,17)
  if(far)return
  m.look({...plaster,col:0xf0f0ec})
  m.quad([-59.5,h-.52,13.8],[-26,h-.52,12.4],[-26,h-.52,10],[-59.5,h-.52,10])
  m.quad([-41.3,h-.51,17],[-33.8,h-.51,17],[-33.8,h-.51,6.6],[-41.3,h-.51,6.6])
  // Windows of two floors along the road and the gable. guess: size; the picture from the west shows rows only.
  for(const y of [1.1,4.4]){
    for(let u=u0+3.4;u<u1-1;u+=4.6)
      if(y>2||Math.abs(u+66)>3){m.glass(0x32414b,.35,.35,u);front(m,u-.95,u+.95,y,y+1.35,N-.03,-1);m.look(pillar).box(u,y-.12,N-.12,2.2,.12,.28)}
    for(let v=N+3;v<INNER-1;v+=4.6){m.glass(0x32414b,.35,.35,v);gable(m,v-.8,v+.8,y,()=>y+1.35,u0-.03,-1)}
  }
  m.look(dark);front(m,-67.5,-64.5,0,2.5,N-.03,-1);m.look(concrete).box(-66,2.6,N-.9,4.4,.16,1.8,'')
  // Tanks, coolers and pipes. guess: which ones.
  m.look({col:0xe7e9e6,rough:.5,age:.3});m.bar([-90,h-.5,11],[-90,h+1.1,11],.75,.75,10,true)
  m.look({col:0x3b7fc0,rough:.5,age:.3});m.bar([-87.4,h-.5,11.4],[-87.4,h+.9,11.4],.65,.65,10,true)
  m.look({col:0xd4d6d2,rough:.55,metal:.2,age:.4});for(let i=0;i<9;i++)m.box(-58+i*4.1,h-.5,N+1.1,1,.8,.45,'')
  for(let i=0;i<5;i++)m.box(-27.6+i*1.25,h-.5,21.9,1,1,.6,'')
}

/** Stabling shed: a nearly flat roof on slim posts, open on all sides, trains below. */
export const STABLE_H=8.8
const bare:[number,number,number,number][]=[[-60,-51,-34,-26.5],[19,28,-34,-26.5]]
export function stabling(m:Mesher,far=false) {
  const [a,b,c,d]=STABLE,h=STABLE_H,v=(c+d)/2,y=(q:number)=>h+.35-Math.abs(q-v)*.03
  m.look(ribbed)
  m.quad([a,y(d),d],[b,y(d),d],[b,y(v),v],[a,y(v),v]);m.quad([a,y(v),v],[b,y(v),v],[b,y(c),c],[a,y(c),c])
  m.look(dark).quad([a,h-.55,c],[b,h-.55,c],[b,h-.55,d],[a,h-.55,d])
  m.look(fascia);front(m,a,b,h-.55,y(d),d,1);front(m,a,b,h-.55,y(c),c,-1);gable(m,c,d,h-.55,()=>h+.1,b,1);gable(m,c,d,h-.55,()=>h+.1,a,-1)
  if(far)modulesFlat(m,a+1,b-1,c+.8,d-.8,y)
  else{
    // Seven strips along the shed; gangways between, two places left free.
    for(let i=0;i<24;i++){
      const u0=a+1.2+i*((b-a-2)/24),u1=u0+(b-a-2)/24-.55-(i%8===7?1.2:0)
      for(let j=0;j<7;j++){
        const v0=c+.7+j*2.68,v1=v0+2.05
        if(bare.some(q=>u1>q[0]&&u0<q[1]&&v1>q[2]&&v0<q[3]))continue
        modules(m,u0,u1,v0,v1,y,3,2,.2)
      }
    }
  }
  const n=far?10:25
  m.look(pillar)
  for(let i=0;i<=n;i++){
    const u=a+.35+(b-a-.7)*i/n
    for(const q of far?[c+.3,d-.3]:[c+.3,-28.9,-20.8,d-.3])m.box(u,0,q,.32,h-.5,.32)
    if(!far){m.look(steel).box(u,h-1.15,v,.18,.6,d-c,'');m.look(pillar)}
  }
  if(far)return
  m.look(glow);for(let u=a+8;u<b;u+=14)for(const q of [-31.6,-24.2,-18.2])m.box(u,h-1.3,q,1.3,.09,.18,'')
}
const modulesFlat=(m:Mesher,u0:number,u1:number,a:number,b:number,y:(v:number)=>number)=>{m.look(cell).quad([u0,y(b)+.3,b],[u1,y(b)+.3,b],[u1,y(a)+.3,a],[u0,y(a)+.3,a])}

/** Washing shed: a narrow roof on pairs of white posts along the south side, blinds hang between them. */
export function washing(m:Mesher,far=false) {
  const [a,b,c,d]=WASH,h=7.7
  m.look(ribbed).quad([a,h,d],[b,h,d],[b,h+.35,c],[a,h+.35,c])
  m.look(dark).quad([a,h-.3,c],[b,h-.3,c],[b,h-.3,d],[a,h-.3,d])
  m.look(pillar);front(m,a,b,h-.45,h,d,1);gable(m,c,d,h-.45,()=>h+.1,b,1);gable(m,c,d,h-.45,()=>h+.1,a,-1)
  const n=far?9:18
  for(let i=0;i<=n;i++){
    const u=a+.4+(b-a-.8)*i/n
    m.look(pillar).box(u,0,d-.35,.5,h-.4,.5)
    if(far)continue
    m.box(u,0,c+.4,.36,h-.4,.36)
    if(i<n){m.look(fascia).box(u+(b-a)/n/2,3.2,d-.4,1.5,h-3.7,.1,'');m.look(pillar).box(u+1.3,0,d-.35,.3,h-.4,.3)}
  }
  m.look(brick);front(m,a,b,0,.9,d+.02,1)
}

const body={col:0xdfe3e4,metal:.25,rough:.38,age:.25},band={col:0x2a5fae,metal:.2,rough:.4},pane={col:0x18222c,metal:.4,rough:.2,glow:.05}
/** Trains at rest under the stabling roof. m12.png shows them; how many is a guess. */
export function trains(m:Mesher,far=false) {
  for(const [x,v] of [[-34,-32.2],[-37,-19],[36,-27.6]] as Point[])for(let k=-1;k<=1;k++){
    const u=x+22.05*k
    m.look(body).box(u,1.15,v,21.5,2.65,2.88);m.look(band).box(u,3.2,v,21.54,.45,2.93);m.look(pane).box(u,2.15,v,21.5,.95,2.92);m.look(dark).box(u,.4,v,20,.75,2.2)
    if(far)continue
    for(const d of [-1,1])for(const o of [-7.3,-2.4,2.4,7.3])m.look(body).box(u+o,1.2,v+1.47*d,1.5,2.05,.05)
    if(k){const e=u+k*10.77;m.look(pane).box(e,1.9,v,.08,1.35,2.5,'');m.look(glow);for(const d of [-1,1])m.box(e,1.25,v+d*1.05,.12,.14,.3,'')}
  }
}
export type { V3 }
