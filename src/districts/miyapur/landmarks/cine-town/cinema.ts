// Cine Town from the outside, as the two pictures of site.ts show it: weathered sheet-roofed halls, a flat strip along the back, and on the lane
// a beige panelled block with two strips of windows, a dark rounded glass corner and a ramp. No sign is legible in them, so none is made up here.
import type { Look, Mesher } from '../../../../core/mesh.ts'
import { TEX } from '../../../../core/texindex.ts'
import { edge, panel, type Point } from '../../geometry.ts'
import { BEND, BUILDING, FRONT, G1, G2, GLASS_CORNER, HALLS, NE, NW, RAMP, SW } from './site.ts'

const FOOT=-4.2
const sheet:Look={tex:TEX.corrugated,col:0x6d6a64,rough:.88,bump:.8,age:.85}
const sheet2:Look={...sheet,col:0x7d7a72,age:.7}
const stained:Look={tex:TEX.plaster_stained,col:0x8f8a7e,rough:.92,bump:.4,age:.95}
const raw:Look={tex:TEX.concrete,col:0x7f7d77,rough:.92,bump:.4,age:.9}
const coping:Look={tex:TEX.concrete,col:0xb0aca2,rough:.86,age:.5}
const beige:Look={tex:TEX.acp_panel,col:0x9f927e,rough:.72,bump:.45,age:.62}
const trim:Look={tex:TEX.plaster_clean,col:0xc9c0ae,rough:.8,age:.45}
const slab:Look={tex:TEX.concrete,col:0xa7a39a,rough:.88,bump:.3,age:.55}
const dark:Look={col:0x17181a,rough:.9}
const blue:Look={tex:TEX.corrugated,col:0x4f86b5,rough:.7,bump:.6,age:.42}
const teal:Look={tex:TEX.corrugated,col:0x3f7f80,rough:.55,metal:.2,bump:.6,age:.3}
const steel:Look={tex:TEX.galvanised,col:0x9a9d9e,metal:.5,rough:.5,age:.4}
const white:Look={col:0xd9d8d2,rough:.6,age:.35}

/** One hall: long walls, two gables, two slopes of sheet with a small overhang. */
function hall(m:Mesher,h:typeof HALLS[number],far:boolean) {
  const {x0,x1,z0,z1,eave,ridge}=h, zm=(z0+z1)/2, o=.55, k=(ridge-eave)/(zm-z0)
  m.look(stained)
  m.quad([x0,FOOT,z1],[x1,FOOT,z1],[x1,eave,z1],[x0,eave,z1]).quad([x1,FOOT,z0],[x0,FOOT,z0],[x0,eave,z0],[x1,eave,z0])
  m.quad([x1,FOOT,z1],[x1,FOOT,zm],[x1,ridge,zm],[x1,eave,z1]).quad([x1,FOOT,zm],[x1,FOOT,z0],[x1,eave,z0],[x1,ridge,zm])
  m.quad([x0,FOOT,z0],[x0,FOOT,zm],[x0,ridge,zm],[x0,eave,z0]).quad([x0,FOOT,zm],[x0,FOOT,z1],[x0,eave,z1],[x0,ridge,zm])
  // Sheets are laid in courses from the eave up; every second course has weathered a little differently.
  const n=far?1:4, a=x0-o, b=x1+o
  for(let i=0;i<n;i++) {
    const p=i/n, q=(i+1)/n, e=eave-o*k, y=(t:number)=>e+(ridge+.08-e)*t, s=(t:number)=>z1+o-(z1+o-zm)*t, r=(t:number)=>z0-o+(zm-z0+o)*t
    m.look(i%2?sheet2:sheet)
    m.quad([a,y(p),s(p)],[b,y(p),s(p)],[b,y(q),s(q)],[a,y(q),s(q)]).quad([b,y(p),r(p)],[a,y(p),r(p)],[a,y(q),r(q)],[b,y(q),r(q)])
  }
  if(far)return
  m.look(sheet).box((a+b)/2,ridge+.02,zm,b-a,.12,.5)
  // The edge of the roof seen from below, and a gutter along both eaves.
  m.look(dark).box((a+b)/2,eave-o*k-.1,z1+o-.1,b-a,.09,.2,'').box((a+b)/2,eave-o*k-.1,z0-o+.1,b-a,.09,.2,'')
}

export function halls(m:Mesher,far=false) {
  for(const h of HALLS)hall(m,h,far)
  // Between the halls: a narrow flat roof with air conditioners and one blue sheet.
  const a=HALLS[0].z1, b=HALLS[1].z0, x0=HALLS[0].x0, x1=HALLS[0].x1, z=(a+b)/2
  m.look(raw).quad([x0,8.4,b],[x1,8.4,b],[x1,8.4,a],[x0,8.4,a])
  m.look(raw).box(x1-.15,FOOT,z,.3,8.4-FOOT+.9,b-a).box(x0+.15,FOOT,z,.3,8.4-FOOT+.9,b-a)
  if(far)return
  for(let i=0;i<9;i++)aircon(m,x0+13+i*1.9,8.4,b-1.1)
  m.look(blue).push().move(-11.6,11.35,z).tilt(6).box(0,0,0,6.4,.06,4.4,'').pop()
  m.look(steel); for(const x of [-14.4,-8.8])for(const s of [-1,1])m.box(x,8.4,z+s*1.9,.08,3,.08)
}

export function aircon(m:Mesher,x:number,y:number,z:number,turn=0) {
  m.push().move(x,y,z).turn(turn).look(white).box(0,.12,0,.92,.76,.34)
  m.look(dark).bar([-.14,.5,.17],[-.14,.5,.185],.27,.27,10,true)
  m.look(steel).box(-.34,0,0,.06,.12,.3).box(.34,0,0,.06,.12,.3).pop()
}

/** The flat strip along the back, towards the lake, with the stair head in its middle. */
export function terrace(m:Mesher,far:unknown=false) {
  const x0=-28.5, x1=-24, z0=-27, z1=28.4, top=6.8
  m.look(raw).box((x0+x1)/2,FOOT,(z0+z1)/2,x1-x0,top-.9-FOOT,z1-z0)
  m.look(raw).box(x0+.11,top-.9,(z0+z1)/2,.22,.78,z1-z0).box((x0+x1)/2,top-.9,z0+.11,x1-x0,.78,.22).box((x0+x1)/2,top-.9,z1-.11,x1-x0,.78,.22)
  m.look(coping).box(x0+.11,top-.12,(z0+z1)/2,.34,.12,z1-z0+.12,'')
  // Stair head on four posts.
  m.look(raw).box(-25.6,8.9,.6,3.8,3.2,4.7,''); for(const x of [-27.2,-24.1])for(const z of [-1.4,2.6])m.box(x,top-.9,z,.35,3.1,.35)
  if(far===true)return
  m.look(coping).box(-25.6,12.1,.6,4.2,.14,5.1,'')
  // West wall: a few openings and long ledges, and two air conditioners on brackets.
  m.push().move(x0,0,0).turn(-90)
  // Local x now runs north to south as -z .. +z of the site, +z looks to the lake.
  m.look(coping).box(1,2.2,.06,z1-z0-1,.14,.12,'')
  for(const [u,y,w,h] of [[1.2,3.7,3.6,1.5],[1.4,-.6,2.1,2.2],[20.7,-1.4,3.4,2.4]] as const) {
    m.look(coping).box(u,y-.12,.05,w+.3,.12,.16,'').box(u,y+h,.05,w+.3,.12,.16,'')
    m.look(dark); panel(m,u,y,.03,w,h)
  }
  for(const u of [-15.5,-12.2])aircon(m,u,2.6,.25)
  m.look(steel); for(const u of [-20.4,-9.5,5.2,8.8,17.3])m.bar([u,-3,.12],[u,6.4,.12],.055,.055,6)
  m.pop()
}

export function block(m:Mesher,far=false) {
  const top=14.4, roof=13.6, plan:Point[]=[G2,BEND,NE,NW,SW]
  m.look(beige).prism(plan,1.5,roof,false)
  m.look(raw).prism([[G2[0]-1.5,G2[1]],[BEND[0]-1.8,BEND[1]+.4],[NE[0]-1.8,NE[1]+.6],NW,SW],FOOT,1.5,false)
  m.look(sheet2).cap(plan,roof)
  m.look(dark).cap(plan,1.5,false)
  // Parapet with a pale coping, only drawn from both sides near by.
  for(let i=0;i<plan.length;i++) {
    const p=plan[i], q=plan[(i+1)%plan.length]
    edge(m,p,q,w=>{ m.look(beige).box(0,roof,-.13,w,top-roof,.26); if(!far)m.look(coping).box(0,top,-.13,w+.1,.1,.42,'') })
  }
  // The glass corner and the lower teal roof behind it.
  const g=GLASS_CORNER
  if(far)m.look({col:0x20272a,rough:.25,metal:.5}); else m.glass(0x20272a,.45,.12,71,{rooms:3,spandrel:.12})
  m.wall([...g],.2,15.6); m.look(raw).wall([...g],FOOT,.2)
  m.look(teal).cap([...g,SW,[HALLS[1].x1,4],[HALLS[1].x1,14.5]],12.1)
  m.look(raw).wall([G1,[HALLS[1].x1,14.5]],FOOT,12.1).wall([[HALLS[1].x1,14.5],G1],9,12.1)
  // Its own sloping cap: ribs run back from the glass.
  const back:Point=[(G1[0]+G2[0])/2-3.2,(G1[1]+G2[1])/2-2.2]
  m.look(teal); for(let i=0;i+1<g.length;i++) {
    const p=g[i], q=g[i+1], A=[p[0],15.6,p[1]] as const, B=[q[0],15.6,q[1]] as const
    const a=m.v(...A,.3,.95,.1,i,0,99), b=m.v(...B,.3,.95,.1,i+1,0,99), c=m.v(back[0],16.5,back[1],.3,.95,.1,i+.5,4,99); m.tri(a,b,c)
  }
  m.look(dark).quad([g[8][0],13,g[8][1]],[g[0][0],13,g[0][1]],[g[0][0],15.6,g[0][1]],[g[8][0],15.6,g[8][1]])
  // The lower part in front of the southern hall.
  const low:Point[]=[[HALLS[1].x1,28.4],[12,28.6],G1,[HALLS[1].x1,14.5]]
  m.look(stained).prism(low,FOOT,9)
  m.look(trim); edge(m,[12,28.6],G1,w=>m.box(0,9,-.12,w,.8,.24))
  if(far)return
  m.look(coping); edge(m,[12,28.6],G1,w=>m.box(0,9.8,-.12,w+.1,.1,.38,''))
  // Behind the parapet: a raised northern part, ducts, and the mast with its aerials.
  m.look(raw).box(17.6,roof,-22.6,10.6,.35,8.4); for(const [x,z] of [[15,-6],[19.5,-9.5],[14.6,1.2]])m.look(slab).box(x,roof,z,1.9,.9,1.4)
  const [X,Z]=[14,-20]
  m.look(steel); for(const [a,b] of [[-1,-1],[1,-1],[0,1]])m.bar([X+a*.55,roof,Z+b*.5],[X+a*.2,24,Z+b*.2],.05,.04,5)
  for(let i=0;i<9;i++){ const y=roof+.7+i*1.08, r=.55-i*.036; m.bar([X-r,y,Z-r],[X+r,y+.9,Z-r],.022,.022,4).bar([X+r,y,Z-r],[X,y+.9,Z+r],.022,.022,4).bar([X,y,Z+r],[X-r,y+.9,Z-r],.022,.022,4) }
  m.look(white); for(const [a,y] of [[0,21.4],[120,21.4],[240,21.4],[60,18.9],[200,18.9]]) m.push().move(X,y,Z).turn(a).box(0,0,.62,.3,2,.14,'').pop()
  // Sheets close the gap between the halls and the block, blue on the west side.
  m.look(blue).box(SW[0]-.12,9.2,(SW[1]+NW[1])/2,.1,4.2,SW[1]-NW[1]-8,'')
}

/** Windows and ledges of the front, seen from Cine Town Lane. */
export function front(m:Mesher) {
  edge(m,G2,BEND,w=>{
    const X=(s:number)=>s-w/2
    // High strip: four openings in a pale frame, the third covered by a plain sheet.
    const a=.4, b=25.6, y0=9.7, y1=13
    m.look(trim).box(X((a+b)/2),y0-.3,.12,b-a+.5,.3,.36,'').box(X((a+b)/2),y1,.12,b-a+.5,.3,.36,'')
    const cut=[a,6.5,12.6,19,b]
    cut.forEach(s=>m.look(trim).box(X(s),y0,.12,.42,y1-y0,.36,'b'))
    for(let i=0;i<4;i++) {
      const c=X((cut[i]+cut[i+1])/2), W=cut[i+1]-cut[i]-.42
      if(i===2){ m.look({tex:TEX.tarpaulin,col:0xb9bcb8,rough:.8,bump:.4,age:.5}); panel(m,c,y0,.05,W,y1-y0); continue }
      m.glass(0x6d6f6c,.3,.34,31+i,{rooms:4,spandrel:.1}); panel(m,c,y0,.03,W,y1-y0)
      m.look({col:0x7a6a55,rough:.8,age:.3}); for(let j=1;j<7;j++)m.box(c-W/2+W*j/7,y0,.06,.06,y1-y0,.06,'nb')
    }
    // Low strip above the undercroft, with posts; the first opening behind the ramp is deeper.
    m.look(dark); panel(m,X(5.6),2.1,.02,4.4,2.6); panel(m,X(w/2+4.3),3.1,.02,w-8.8,1.6); panel(m,X(1.7),3.1,.02,2.6,1.6)
    m.look(trim).box(X(w/2),4.7,.1,w,.16,.3,''); for(const s of [3.2,8.4,16.6,24.8])m.box(X(s),1.5,.12,.6,3.2,.34,'')
    m.look(trim).box(X(w/2+4.3),2.96,.08,w-8.8,.14,.28,'')
    // Panel joints of the wide blank band.
    m.look({...beige,col:0x8c806c}); for(const y of [6,7.6])m.box(X(w/2),y,.004,w,.035,.02,'n')
    for(let s=2;s<w;s+=2.4)m.box(X(s),4.86,.004,.035,4.5,.02,'n')
    // Undercroft: round posts in the dark behind the edge of the wall.
    m.look(raw); for(const s of [10,14.5,19,23.5,28])m.bar([X(s),-3.2,-1],[X(s),1.5,-1],.26,.26,10)
  })
  edge(m,BEND,NE,w=>{
    m.look(trim).box(-.2,9.6,.1,4.2,.25,.3,'').box(-.2,12.6,.1,4.2,.25,.3,'').box(-2.2,9.85,.1,.25,2.75,.3,'').box(1.8,9.85,.1,.25,2.75,.3,'')
    m.glass(0x4d504e,.3,.2,41,{rooms:4}); panel(m,-.2,9.85,.03,3.8,2.75)
    m.look(dark); panel(m,-.4,3.1,.02,w-1.4,1.6); m.look(trim).box(0,4.7,.1,w,.16,.3,'').box(-.4,2.96,.08,w-1.2,.14,.28,'')
  })
  edge(m,[12,28.6],G1,w=>{
    // The low part towards the hotel: two strips of small panes over a dark ground floor.
    for(const [y,h,n] of [[5.3,2.5,9],[1.7,1.7,6]] as const) {
      m.look(trim).box(0,y-.2,.1,w-.6,.2,.3,'').box(0,y+h,.1,w-.6,.16,.3,'')
      m.glass(0x5c625f,.35,.25,53+n,{rooms:0,spandrel:.12}); panel(m,0,y,.03,w-1,h)
      m.look(trim); for(let i=0;i<=n;i++)m.box(-(w-1)/2+(w-1)*i/n,y,.07,.09,h,.1,'nb')
    }
    m.look(dark); panel(m,1.5,-.6,.02,w-5.5,1.9)
  })
  // Gable of the southern hall above it: a small dark hatch and rain streaks are all there is.
  m.look(dark).box(HALLS[1].x1+.03,11,17.4,.06,1,.9,'w')
}

/** The ramp to the opening in the front, on short posts, with solid sides. */
export function ramp(m:Mesher) {
  edge(m,G2,BEND,w=>{
    const {foot,top,d0,d1,y0,y1}=RAMP, X=(s:number)=>s-w/2, a=X(top-3.4), b=X(top), c=X(foot), t=.3
    m.look(slab)
    m.quad([a,y1,d1],[b,y1,d1],[b,y1,0],[a,y1,0]).quad([b,y1,d1],[c,y0,d1],[c,y0,d0],[b,y1,d0])
    m.look(raw).quad([a,y1-t,0],[b,y1-t,0],[b,y1-t,d1],[a,y1-t,d1]).quad([b,y1-t,d0],[c,y0-t,d0],[c,y0-t,d1],[b,y1-t,d1])
    m.look(beige)
    for(const [d,s] of [[d1,1],[d0,-1]] as const) {
      const h=.95, q=(z:number,k:number)=>k>0?m.quad([b,y1-t,z],[c,y0-t,z],[c,y0+h,z],[b,y1+h,z]):m.quad([c,y0-t,z],[b,y1-t,z],[b,y1+h,z],[c,y0+h,z])
      q(d+s*.09,s);q(d-s*.09,-s);m.quad([b,y1+h,d+.09],[c,y0+h,d+.09],[c,y0+h,d-.09],[b,y1+h,d-.09])
      m.quad([c,y0-t,d+.09],[c,y0-t,d-.09],[c,y0+h,d-.09],[c,y0+h,d+.09])
    }
    m.box((a+b)/2,y1-t,d1,b-a,.95+t,.18,'').box(a,y1-t,d1/2,.18,.95+t,d1,'')
    m.look(raw); for(const s of [9,11.6,14.4])for(const d of [d0+.3,d1-.3]){ const y=y1+(y0-y1)*Math.max(0,s-top)/(foot-top); m.box(X(s),-3,d,.34,y-t+3,.34) }
    // guess: a plain bar gate closes the foot of the ramp; the pictures are too coarse to show one.
    m.look(steel); for(const y of [.3,.72])m.bar([c+.1,y0+y,d0],[c+.1,y0+y,d1],.035,.035,6)
    m.box(c+.1,y0-.4,d0+.12,.09,1.35,.09,'').box(c+.1,y0-.4,d1-.12,.09,1.35,.09,'')
  })
}
export const outline=BUILDING
