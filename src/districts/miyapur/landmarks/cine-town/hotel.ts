// The five-storey hotel between the cinema and NH 65 (OpenStreetMap way 1598059420), as in the two pictures named in site.ts. Its signs are not legible
// enough to copy, and the painted advert on its west wall is left out: boards stay blank in their colours.
import type { Look, Mesher } from '../../../../core/mesh.ts'
import { TEX } from '../../../../core/texindex.ts'
import { edge, panel, type Point } from '../../geometry.ts'
import { HOTEL } from './site.ts'
import { aircon } from './cinema.ts'

const [A,B,C,D]=HOTEL, FOOT=-4.2, TOP=18.7
const wall:Look={tex:TEX.plaster_stained,col:0xa8a59d,rough:.88,bump:.35,age:.62}
const bare:Look={tex:TEX.concrete,col:0x8d8b87,rough:.92,bump:.4,age:.8}
const pale:Look={tex:TEX.plaster_clean,col:0xc7c6c0,rough:.8,age:.45}
const tile:Look={tex:TEX.acp_panel,col:0xd3d6d6,rough:.5,bump:.4,age:.24}
const coping:Look={tex:TEX.concrete,col:0xb5b1a8,rough:.86,age:.5}
const dark:Look={col:0x191b1c,rough:.8}
const black:Look={col:0x1d2424,rough:.3,metal:.3}
const blue:Look={tex:TEX.corrugated,col:0x4c94cc,rough:.6,bump:.6,age:.34}
const board:Look={col:0x3f7fa0,rough:.6,age:.4}
const brown:Look={col:0x3a2f1f,rough:.6,age:.4}
const steel:Look={tex:TEX.galvanised,col:0x9a9d9e,metal:.5,rough:.5,age:.4}

export function body(m:Mesher) {
  m.look(bare).prism(HOTEL,FOOT,TOP)
  // Parapet, the shaft at the north-west corner and the stair tower at the south-east one.
  for(const [p,q] of [[A,B],[B,C],[C,D],[D,A]] as [Point,Point][])edge(m,p,q,w=>{ m.look(bare).box(0,TOP,-.12,w,.85,.24); m.look(coping).box(0,TOP+.85,-.12,w+.1,.1,.36,'') })
  m.look(pale).box(-24.4,FOOT,34.4,1.9,24.6,2.2).box(.1,FOOT,48.4,4.3,27.6,4.8)
  // Rooms on the roof: one storey along the north side, the lift tower on it, and a room under a blue sheet in the south-west.
  m.look(bare).box(-6.4,TOP,38.2,13.8,3.3,7.4).box(-13.4,TOP+3.3,42.4,4.4,4.8,4.2)
  m.look(coping).box(-6.4,TOP+3.3,38.2,14.1,.14,7.7,'').box(-13.4,TOP+8.1,42.4,4.8,.16,4.6,'')
  m.look(wall).box(-21.9,TOP,48.6,5.6,2.6,4.2); m.look(blue).push().move(-21.9,TOP+2.75,48.6).tilt(4).box(0,0,0,6.3,.07,4.9,'').pop()
}

export function roofs(m:Mesher) {
  m.look(steel); for(let i=0;i<4;i++)m.push().move(1.5-i*2.1,TOP+1.2,44.6).tilt(9).box(0,0,0,1.9,.05,4.4,'').pop()
  m.look(dark).lathe(-17.5,TOP,39,[[.85,0],[.85,1.5],[.3,1.72],[0,1.72]],12).lathe(-19.7,TOP,39,[[.85,0],[.85,1.5],[.3,1.72],[0,1.72]],12)
  for(let i=0;i<5;i++)aircon(m,-3-i*1.5,TOP,46.8)
}

export function faces(m:Mesher) {
  // South, towards the highway: five bays between piers, four rows of windows, a blue board above, shops with a deep awning below.
  edge(m,D,C,w=>{
    const l=-w/2, bay=4, y=[4.5,8.35,12.2,16], n=5
    m.look(wall); panel(m,l+(w-4.4)/2,3.4,.02,w-4.4,TOP-3.4)
    for(let i=0;i<=n;i++){ m.look(pale).box(l+.35+i*bay,3.4,.16,.5,TOP-3.4,.3,'') }
    for(let r=0;r<4;r++)for(let i=0;i<n;i++) {
      if(r===3 && i>0)continue
      const c=l+.35+(i+.5)*bay
      m.look(pale).box(c,y[r]-.2,.08,2.7,.16,.22,'').box(c,y[r]+1.75,.08,2.7,.14,.3,'')
      m.glass(0x3f4746,.3,.35,11+r*7+i,{rooms:1}); panel(m,c,y[r],.05,2.4,1.72)
      m.look(pale).box(c,y[r],.09,.07,1.72,.07,'nb')
    }
    m.look(board).box(l+.35+3*bay,15,.3,4*bay-.4,3,.22,''); m.look(brown).box(l+.35+4.4*bay,12.3,.3,2.6,2.4,.16,'')
    // A strip of dark glass between the last pier and the stair tower.
    m.glass(0x2a3133,.4,.18,97,{rooms:3}); panel(m,w/2-5.7,3.6,.06,1.7,TOP-4)
    const sx=l+(w-5)/2
    m.look(brown).box(sx,2.35,1.5,w-5,1.15,.12,''); m.look(steel).push().move(sx,3.55,.85).tilt(8).box(0,0,0,w-5,.05,1.9,'').pop()
    for(let i=0;i<6;i++){ m.look(dark); panel(m,sx-(w-5)/2+(i+.5)*(w-5)/6,-2.4,.03,(w-5)/6-.35,4.6) }
    m.look(blue).push().move(w/2-1.4,3.05,3.2).tilt(5).box(0,0,0,3.6,.07,3.4,'').pop()
    m.look(board).box(w/2-1.4,-1.5,3.2,2.9,4.4,2.7)
  })
  // West: bare wall with the marks of the floors, a small slab over the doors.
  edge(m,A,D,w=>{
    m.look({...bare,col:0x6f6d69}); for(const y of [2.2,6.1,10,13.9])m.box(0,y,.012,w,.13,.03,'n')
    m.look(coping).box(-3.2,1.4,.75,5.2,.2,1.6,''); m.look(dark); for(const x of [-5,-3,2.4])panel(m,x,-2.4,.03,1.3,2.3)
    m.look(steel); for(const x of [-1.5,1.7,3.4])m.bar([x,-2,.1],[x,TOP,.1],.06,.06,6)
  })
  // North, over the narrow lane to the cinema: pipes, small windows and air conditioners.
  edge(m,B,A,w=>{
    m.look(steel); for(let i=0;i<11;i++){ const x=-w/2+4.6+i*2.05; m.bar([x,-1.6,.12],[x,TOP,.12],.055,.055,6) }
    for(let r=0;r<5;r++)for(let i=0;i<6;i++) {
      const x=-w/2+5.6+i*3.9, y=1.2+r*3.85
      m.look(dark); panel(m,x,y+.9,.03,.75,.9)
      if((r*5+i*3)%4<2)aircon(m,x+1.1,y-.3,.3)
    }
  })
}

/** White arched front on the east side: a barrel vault over black glass, two tiled wings, a flat porch on two posts. */
export function arch(m:Mesher,far:unknown=false) {
  const x0=1.8, x1=5.7, z0=33.2, z1=46.6, c=(z0+z1)/2, r=(z1-z0)/2, spring=15.2, rise=3.7, N=far===true?6:14, over=.7
  m.look(tile).quad([x0,FOOT,z1],[x1,FOOT,z1],[x1,spring,z1],[x0,spring,z1]).quad([x1,FOOT,z0],[x0,FOOT,z0],[x0,spring,z0],[x1,spring,z0])
  const p=Array.from({length:N+1},(_,i)=>{ const a=Math.PI*i/N; return [c+Math.cos(a)*r,spring+Math.sin(a)*rise] as const })
  for(let i=0;i<N;i++) {
    const [za,ya]=p[i], [zb,yb]=p[i+1]
    m.look(tile).quad([x0,ya+.12,za],[x1+over,ya+.12,za],[x1+over,yb+.12,zb],[x0,yb+.12,zb]); if(far===true)continue
    m.look(dark).quad([x1+over,ya,za],[x0,ya,za],[x0,yb,zb],[x1+over,yb,zb])
    m.look(tile).quad([x1+over,ya-.02,za],[x1+over,yb-.02,zb],[x1+over,yb+.12,zb],[x1+over,ya+.12,za])
  }
  // The wall under the vault, from one strip of glass each segment, down to the porch.
  if(far===true)m.look(black); else m.glass(0x1c2424,.5,.16,17,{rooms:3})
  for(let i=0;i<N;i++){ const [za,ya]=p[i], [zb,yb]=p[i+1]; m.quad([x1,3.6,za],[x1,3.6,zb],[x1,yb,zb],[x1,ya,za]) }
  m.look(dark).quad([x1,FOOT,z1],[x1,FOOT,z0],[x1,3.6,z0],[x1,3.6,z1])
  m.look(tile); for(const [a,b,h] of [[z0,38.3,12.4],[41.1,z1,12.8]] as const) {
    const slot=a===z0?35.5:44.4
    m.box(x1+.17,4.3,(a+slot-.4)/2,.34,h-4.3,slot-.4-a,'w').box(x1+.17,4.3,(slot+.4+b)/2,.34,h-4.3,b-slot-.4,'w').box(x1+.17,h-.9,slot,.34,.9,.8,'w').box(x1+.17,4.3,slot,.34,.7,.8,'w')
  }
  m.box(x1+.2,15.4,40,.4,1,7,'w'); for(const z of [36.9,43.1])m.box(x1+.2,12.6,z,.4,2.8,.8,'w')
  // Porch.
  m.look(coping).box(8.9,3.75,39.9,6.6,.5,13.9,''); if(far===true)return
  m.look(pale); for(const z of [33.8,45.9])m.bar([11.5,-1.2,z],[11.5,3.75,z],.2,.2,10)
  m.look({...tile,col:0x8a5a4a,age:.4}).box(9,-.3,39.9,6.4,.0+.36,12.4)
}
