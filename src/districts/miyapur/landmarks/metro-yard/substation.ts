// The switchyard north-east of the depot, seen from the ring road: grey gravel
// with rows of insulator posts under portals, cabins, white fire walls between
// the transformers. Places from m12.png; ground plan from OpenStreetMap way
// 436410990. guess: number of posts and portals, and all heights but the walls'.
import type { Mesher } from '../../../../core/mesh.ts'
import type { Landmark } from '../../../../landmarks/index.ts'
import type { Point } from '../../geometry.ts'
import { concrete, dense, flat, inWorld, layout, mast, plaster, type Level } from './site.ts'

const S=layout.substation, H=2.5, A=-26
const WALLS=S.walls as Point[][]
const wall=(m:Mesher,h:Level,d:number)=>{
  m.look({...concrete,col:0x8f8c85,age:.85})
  for(const p of WALLS)m.sweep(dense(p,d).map(([x,z])=>[x,h(x,z),z]),[[-.1,-.5],[-.1,H],[.1,H],[.1,-.5]],false)
}
const set=(m:Mesher,h:Level,x:number,z:number,turn:number,f:()=>void)=>{m.push().move(x,h(x,z),z).turn(turn);f();m.pop()}
/** White slabs between the transformers, 7.8 m high (length of their fall in the rectified picture). */
const fire=(m:Mesher,h:Level)=>{m.look({...plaster,col:0xe3e2dc});for(const [x,z] of S.fire)set(m,h,x+3.4,z-1.6,A,()=>{m.box(0,-.2,0,7.6,8,.35)})}
const UNITS:Point[]=[[1273.4,-835],[1278,-825.6],[1286,-804.3],[1291,-795.6]]
function units(m:Mesher,h:Level) {
  for(const [x,z] of UNITS)set(m,h,x,z,A,()=>{
    m.look({col:0xc9ccca,rough:.55,metal:.2,age:.4}).box(0,.5,0,4.6,2.9,2.3)
    for(const s of [-1,1])for(let i=0;i<6;i++)m.box(-1.9+i*.76,.7,s*1.65,.1,2.4,.8,'')
    m.bar([-1.6,4.2,0],[1.6,4.2,0],.42,.42,8,true)
    m.look({col:0x6d3d2c,rough:.4});for(const i of [-1,0,1])m.bar([i*1.3,3.4,-.5],[i*1.6,5.2,-.9],.13,.08,6)
    m.look(concrete).box(0,-.2,0,6,.7,3.6)
  })
}
const cabins=(m:Mesher,h:Level)=>{for(const [x,z] of S.cabins){const g=h(x,z);m.look(plaster).box(x,g-.2,z,5,3.2,5,'bt');m.look(flat).box(x,g+3,z,5.8,.22,5.8,'')}}
/** Portal across the yard: lattice posts and beam. */
const PORTALS:[number,number,number][]=[[1274,1328,-1008],[1276,1330,-974],[1294,1328,-934],[1294,1334,-898],[1300,1336,-878],[1278,1322,-850]]
function portals(m:Mesher,h:Level,far=false) {
  m.look(mast)
  for(const [a,b,z] of PORTALS){
    const g=h((a+b)/2,z),n=Math.round((b-a)/13),y=9.6
    for(let i=0;i<=n;i++){
      const x=a+(b-a)*i/n
      if(far){m.box(x,g,z,.4,y,.4,'tb');continue}
      for(const s of [-.32,.32]){m.box(x+s,g-.2,z-.32,.07,y+.8,.07,'tb');m.box(x+s,g-.2,z+.32,.07,y+.8,.07,'tb')}
      for(let k=0;k<6;k++){m.bar([x-.32,g+k*1.6,z-.32],[x+.32,g+(k+1)*1.6,z-.32],.02,.02,3);m.bar([x-.32,g+k*1.6,z+.32],[x+.32,g+(k+1)*1.6,z+.32],.02,.02,3)}
    }
    if(far){m.box((a+b)/2,g+y-.4,z,b-a,.4,.3,'');continue}
    for(const q of [0,.6])m.box((a+b)/2,g+y-.6+q,z,b-a,.07,.5,'')
    for(let x=a;x<b-1;x+=1.8)m.bar([x,g+y-.6,z],[x+.9,g+y,z],.025,.025,3)
  }
}
/** Rows of steel stools with brown insulators on them. */
function insulators(m:Mesher,h:Level) {
  const rows:[number,number,number][]=[[1282,1326,-1001],[1282,1326,-995],[1290,1330,-984],[1284,1328,-967],[1296,1326,-927],[1292,1328,-920],[1294,1332,-906],[1298,1334,-891],[1300,1336,-885],[1290,1322,-843],[1294,1324,-834],[1298,1325,-822],[1304,1324,-812],[1308,1322,-803]]
  for(const [a,b,z] of rows)for(let x=a,i=0;x<=b;x+=i%3===2?4.4:2.6,i++){
    const g=h(x,z)
    m.look(mast).box(x,g-.2,z,.22,2.7,.22,'tb');m.look({col:0x5d3a2c,rough:.35,age:.2}).bar([x,g+2.5,z],[x,g+4.4,z],.13,.1,5);m.look(mast).box(x,g+4.4,z,.34,.08,.34,'')
  }
}
const at:Point=[1310,-905]
export const substation:Landmark={
  id:'miyapur-substation',name:'Miyapur Sub Station',at,r:150,reach:260,
  far:inWorld(at,(m,h)=>{wall(m,h,60);fire(m,h);cabins(m,h);portals(m,h,true)}),
  near:inWorld(at,(m,h)=>{wall(m,h,12);fire(m,h);units(m,h);cabins(m,h)}),
  parts:[inWorld(at,(m,h)=>portals(m,h)),inWorld(at,insulators)],
  solids(s,ctx) {
    for(const p of WALLS){const q=dense(p,12);for(let i=1;i<q.length;i++){const [a,b]=q[i-1],[c,d]=q[i],y=ctx.ground.base(a,b),e=ctx.ground.base(c,d);s.addWall(a,b,c,d,Math.min(y,e)-.5,Math.max(y,e)+H)}}
    for(const [x,z] of [...S.cabins,...UNITS] as Point[])s.addCircle(x,z,2.6,ctx.ground.base(x,z)-.3,ctx.ground.base(x,z)+3)
  },
}
