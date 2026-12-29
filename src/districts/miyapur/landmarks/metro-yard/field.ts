// Ground solar tables and what is kept in the west of the depot: concrete
// girders in stacks, cable drums, cabins, two low houses. One by one from m10.png.
import type { Mesher } from '../../../../core/mesh.ts'
import type { Landmark } from '../../../../landmarks/index.ts'
import { TEX } from '../../../../core/texindex.ts'
import { brick, cell, concrete, dark, flat, inYard, layout, mast, plaster, rim, world, type Level } from './site.ts'

const HALF=2.25, LOW=.7, HIGH=1.9
function table(m:Mesher,[u0,v0,u1,v1]:number[],h:Level,far=false) {
  const l=Math.hypot(u1-u0,v1-v0),g=h((u0+u1)/2,(v0+v1)/2)
  m.push().move((u0+u1)/2,g,(v0+v1)/2).turn(Math.atan2(v1-v0,u1-u0)*180/Math.PI)
  const a=-l/2,b=l/2
  m.look(far?cell:rim).quad([a,LOW,HALF],[b,LOW,HALF],[b,HIGH,-HALF],[a,HIGH,-HALF])
  if(!far){
    m.look(dark).quad([b,LOW-.06,HALF],[a,LOW-.06,HALF],[a,HIGH-.06,-HALF],[b,HIGH-.06,-HALF])
    m.look(rim).quad([a,LOW-.1,HALF],[b,LOW-.1,HALF],[b,LOW,HALF],[a,LOW,HALF]).quad([b,HIGH-.1,-HALF],[a,HIGH-.1,-HALF],[a,HIGH,-HALF],[b,HIGH,-HALF])
    // Four rows of modules, each quad three modules long.
    const n=Math.max(1,Math.round(l/3.05)),y=(t:number)=>LOW+(HIGH-LOW)*t+.015,z=(t:number)=>HALF-2*HALF*t
    m.look(cell)
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){
      const p=a+l*i/n+.05,q=a+l*(i+1)/n-.05,s=j/4+.012,t=(j+1)/4-.012
      m.quad([p,y(s),z(s)],[q,y(s),z(s)],[q,y(t),z(t)],[p,y(t),z(t)])
    }
    m.look(mast)
    const k=Math.max(1,Math.round(l/4.2))
    for(let i=0;i<=k;i++){const x=a+.4+(l-.8)*i/k;m.box(x,-.3,HALF-.7,.09,1.3,.09,'tb');m.box(x,-.3,-HALF+.7,.09,2,.09,'tb')}
  }
  m.pop()
}
const T=layout.tables, G=layout.girders
/** Stacks of girders: short beams side by side, in one or two layers. guess: their exact number and section. */
function girders(m:Mesher,h:Level,far=false) {
  m.look({...concrete,col:0xa19c92,age:.7})
  for(const [i,[u0,u1,v0,v1,H,dir]] of G.entries()){
    const g=h((u0+u1)/2,(v0+v1)/2)
    if(far){m.box((u0+u1)/2,g,(v0+v1)/2,u1-u0,H*.85,v1-v0);continue}
    const across=dir?v1-v0:u1-u0,l=dir?u1-u0:v1-v0,layers=H>1.1?2:1,t=H/layers,n=Math.max(1,Math.round(across/1.05))
    for(let q=0;q<layers;q++)for(let k=0;k<n;k++){
      const r=((i*7+k*13+q*5)%9)/9
      if(q&&r<.22)continue
      const w=(k+.5)/n*across,len=l*(.86+.14*r),o=(r-.5)*l*.1
      if(dir)m.box((u0+u1)/2+o,g+q*t+.05,v0+w,len,t-.12,.62);else m.box(u0+w,g+q*t+.05,(v0+v1)/2+o,.62,t-.12,len)
    }
  }
}
const hut=(m:Mesher,u0:number,u1:number,v0:number,v1:number,H:number,g:number,plinth=false,roof=flat)=>{
  const u=(u0+u1)/2,v=(v0+v1)/2
  m.look(plaster).box(u,g-.2,v,u1-u0,H+.2,v1-v0,'bt');m.look(roof).box(u,g+H,v,u1-u0+.7,.22,v1-v0+.7,'')
  if(plinth)m.look(brick).box(u,g-.2,v,u1-u0+.06,1.1,v1-v0+.06,'tb')
}
function stores(m:Mesher,h:Level) {
  // Cable drums on their rims, black ones and blue ones.
  const drum=(u:number,v:number,r:number,w:number,col:number)=>{
    const g=h(u,v)+r
    m.look({col:0x7d6a4e,rough:.9,age:.6});for(const d of [-1,1])m.bar([u,g,v+d*w/2-.05],[u,g,v+d*w/2+.05],r,r,12,true)
    m.look({col,rough:.6,age:.4}).bar([u,g,v-w/2],[u,g,v+w/2],r*.78,r*.78,12)
  }
  for(let i=0;i<18;i++)drum(-127+(i%6)*2.7,-58.5+Math.floor(i/6)*5.4+(i%2)*.7,1.15,1.1,0x24272a)
  for(let i=0;i<16;i++)drum(-136+(i%8)*3.1,-69.4+Math.floor(i/8)*3.3,1.05,1,0x2f6cae)
  const c=(u0:number,u1:number,v0:number,v1:number,H:number)=>hut(m,u0,u1,v0,v1,H,h((u0+u1)/2,(v0+v1)/2),false,{...plaster,col:0xd9dcda})
  c(-159,-153,-15,-11.5,2.6);c(-147,-139,-14,-11,2.6);c(-163,-157,-84.5,-81.6,2.6)
  // West house with its slab, the plant house by the garden.
  hut(m,-210,-170,4,14,3.3,h(-190,9),true);m.look(concrete).box(-190,h(-190,20)-.1,20,22,.25,10)
  hut(m,-35,-13,91.5,102,3.8,h(-24,97),true)
  m.look(dark).box(-35.05,h(-35,97)+.1,97,.12,2.2,1.2);for(const v of [93.6,100])m.glass(0x2d3a44,.3,.3,v).box(-35.04,h(-35,v)+1.1,v,.1,1.1,1.3)
  for(let u=-32;u<-14;u+=4)m.glass(0x2d3a44,.3,.4,u).box(u,h(u,102)+1.1,102.05,1.4,1.1,.1)
  for(let u=-207;u<-171;u+=4.4)m.glass(0x2d3a44,.3,.3,u).box(u,h(u,14)+1.1,14.05,1.5,1.1,.1)
  // Lattice mast before the annex and one at the washing shed.
  for(const [u,v,H] of [[-98,2.8,22],[-6,-5,18]] as const){
    const g=h(u,v),w=(t:number)=>.75*(1-t*.75)
    m.look(mast)
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])m.bar([u+a*w(0),g,v+b*w(0)],[u+a*w(1),g+H,v+b*w(1)],.05,.04,4)
    for(let k=0;k<10;k++){const p=k/10,q=(k+1)/10;for(const s of [-1,1]){m.bar([u-w(p),g+p*H,v+s*w(p)],[u+w(q),g+q*H,v+s*w(q)],.025,.025,3);m.bar([u+s*w(p),g+p*H,v-w(p)],[u+s*w(q),g+q*H,v+w(q)],.025,.025,3)}}
  }
}
const at=world([-95,0])
export const field:Landmark={
  id:'miyapur-solar-field',name:'Depot solar field',at,r:300,reach:260,
  far:inYard(at,(m,h)=>{for(const t of T)table(m,t,h,true);girders(m,h,true)}),
  near:inYard(at,(m,h)=>{for(const t of T.slice(0,24))table(m,t,h)}),
  parts:[inYard(at,(m,h)=>{for(const t of T.slice(24,48))table(m,t,h)}),inYard(at,(m,h)=>{for(const t of T.slice(48))table(m,t,h)}),
    inYard(at,(m,h)=>girders(m,h)),inYard(at,stores)],
}
