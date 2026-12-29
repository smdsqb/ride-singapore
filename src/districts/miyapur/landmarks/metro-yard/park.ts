// The bare ground north of the highway: coaches in rows, the station's car
// park, and east of the depot road the field of retired refuse tippers. Places
// are read one by one from m10.png, the tippers' rows from m7.png (+-1 m); the
// pictures show one day, colours are by eye.
import type { Mesher } from '../../../../core/mesh.ts'
import type { Landmark } from '../../../../landmarks/index.ts'
import type { Point } from '../../geometry.ts'
import { inWorld, mast, plaster, type Level } from './site.ts'
import { bus, busTrim, car, tipper, twoWheeler } from './vehicles.ts'

/** Middle of a coach and its direction: 0 east, 90 south. */
export const BUSES:[number,number,number,boolean?,number?][]=[
  ...[-308,-305,-302,-299,-293,-289,-286,-282,-278,-275,-272,-268,-264,-261,-258].map((z,i):[number,number,number]=>[942+(i*5%4)*.6,z,(i*7)%3?0:180]),
  [939,-311,0,true],[942,-296,0,true],
  ...[-308,-302,-299,-296,-293,-289,-267,-263,-260].map((z,i):[number,number,number]=>[957.5+(i%3)*.5,z,i%2?0:180]),
  [969.6,-296,0],[969.4,-289.2,180],[935,-243,2,true],[935.4,-240,1,true],
  [968,-350,0],[968,-347,180],[967.6,-343.6,0],[968.2,-340.4,0],[968,-337,180],[967.4,-319.4,0],[983.5,-360,0],[974.5,-375,3],[996,-390.5,97],
  // Three that stand a few metres farther south, on the mapped lane, are moved off it.
  [1005.2,-335.4,90],[1009,-335,91],[1013,-335.6,88],[1006,-312,0],[1013.4,-309,0],[1008,-289,180],[1008.6,-286,0],[1008.2,-282.4,0],[1016,-279,0],[1007.6,-265.4,0],[1017,-264.8,0],[985,-240,88,true],
  // Shorter ones under the edge of the depot line, from m24.png.
  [972.6,-233.4,90,false,4.3],[969.2,-233.2,90,false,4.3],[964.6,-233.5,91,false,4.3],[961.2,-233.2,90,true,4.3],[957.8,-233.4,89,true,4.3],[954.4,-233.1,90,true,4.3],
  [1174,-302.5,90],[1192,-345,3],[1194.4,-340.2,2],
]
const PAINT=[0xe4e5e1,0xdcdedb,0xe9e8e2,0xd7dadb,0xe4e5e1],STRIPE=[null,0x2f5f9e,null,0x7c8a94,0x8e3b35]
/** Rows of cars that stand side by side: x, z from, z to. */
const ROWS:[number,number,number][]=[[1103,-275,-240],[1115,-288,-242],[1126,-330,-240],[1136,-317,-243],[1150,-292,-245]]
const CARS=[0xdfe1df,0xd9dbda,0x9ea3a6,0x5b6167,0xdfe1df,0x7f1f22,0x2c3f63,0x25282b,0xdfe1df,0x8c8f8d,0xb8bcbd]
export const cars:[number,number,number,number][]=[]
{
  let i=0
  for(const [x,a,b] of ROWS)for(let z=a;z<=b;z+=3.05){i++;if((i*37)%11<2)continue;cars.push([x+((i*13)%5-2)*.18,z,(i*29)%3?0:180,CARS[(i*17)%CARS.length]])}
  for(let x=1125;x<1170;x+=3.4){i++;if((i*37)%11<3)continue;cars.push([x,-343,90,CARS[(i*17)%CARS.length]])}
  for(let x=1090;x<1112;x+=3.4){i++;cars.push([x,-330.4+.6,90,CARS[(i*17)%CARS.length]])}
}
const bikes:[number,number][]=[]
for(let r=0;r<11;r++)for(let x=1043;x<1087;x+=1.25)if(((Math.round(x*4)*7+r*31)%10)<6)bikes.push([x,-271.5+r*3.95])

/** Sets a vehicle on the ground so that all its wheels touch; `l` and `w` are half of its wheel base and track. */
const put=(m:Mesher,h:Level,x:number,z:number,turn:number,f:()=>void,l=1.2,w=.7)=>{
  const a=turn*Math.PI/180,c=Math.cos(a),s=Math.sin(a),at=(p:number,q:number)=>h(x+p*c-q*s,z+p*s+q*c)
  const F=at(l,0),B=at(-l,0),R=at(0,w),L=at(0,-w)
  m.push().move(x,(F+B+R+L)/4,z).turn(turn).roll(Math.atan2(F-B,2*l)*180/Math.PI).tilt(Math.atan2(L-R,2*w)*180/Math.PI);f();m.pop()
}
const buses=(m:Mesher,h:Level,a:number,b:number,far=false)=>BUSES.slice(a,b).forEach(([x,z,d,yellow,L=5.9],k)=>{
  const i=a+k
  put(m,h,x,z,d,()=>bus(m,yellow?0xe0b23a:PAINT[i%5],yellow?0x26282a:STRIPE[(i*3)%5],far,L),L-2.7,1.1)
})
const wall=(m:Mesher,h:Level,p:Point[],H:number,look:typeof plaster)=>{
  m.look(look)
  for(let i=1;i<p.length;i++){
    const [a,b]=p[i-1],[c,d]=p[i],l=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(l/12)),t=Math.atan2(d-b,c-a)*180/Math.PI
    for(let k=0;k<n;k++){const x=a+(c-a)*(k+.5)/n,z=b+(d-b)*(k+.5)/n;m.push().move(x,h(x,z)-.4,z).turn(t).box(0,0,0,l/n+.1,H+.4,.2);m.pop()}
  }
}
/** Walls of the car park. North side ends at x 1160: the picture shows it open beyond. */
export const LOW:Point[]=[[1037.6,-240],[1037.6,-331],[1160,-332.4]]
export const PALE:Point[]=[[1211,-336],[1211.4,-292],[1200,-270.5],[1181,-257],[1140,-239.6],[1088,-235.8],[1037.6,-238]]
const dusty={...plaster,col:0xc9c4b8,age:.8}
function fittings(m:Mesher,h:Level,far=false) {
  wall(m,h,LOW,.8,dusty);wall(m,h,PALE,1.7,dusty)
  // Open shelter under a blue sheet, and the blue fence beside the two-wheelers.
  const g=h(1076.5,-320.5)
  m.look({col:0x3f8fce,rough:.5,metal:.1,age:.45}).box(1076.5,g+3.9,-320.5,13.4,.16,17.4,'');if(far)return
  m.look(mast);for(const x of [1070.4,1076.5,1082.6])for(const z of [-328.6,-323.2,-317.8,-312.4])m.box(x,g-.2,z,.13,4.1,.13)
  m.look({col:0x3474ad,rough:.6,metal:.1,age:.5});for(let z=-280;z<-232;z+=3){const y=h(1089.6,z);m.box(1089.6,y-.1,z+1.5,.05,1.9,2.96)}
}
const at:Point=[1072,-310]
export const park:Landmark={
  id:'miyapur-bus-park',name:'Bus and car park north of the station',at,r:185,reach:190,
  far:inWorld(at,(m,h)=>{buses(m,h,0,99,true);for(const [x,z,d,c] of cars)put(m,h,x,z,d,()=>car(m,c,true));fittings(m,h,true)}),
  near:inWorld(at,(m,h)=>buses(m,h,0,24)),
  close:inWorld(at,(m,h)=>{for(const [x,z,d,,L=5.9] of BUSES)put(m,h,x,z,d,()=>busTrim(m,L),L-2.7,1.1)}),
  closeReach:75,
  parts:[inWorld(at,(m,h)=>buses(m,h,24,99)),inWorld(at,(m,h)=>{for(const [x,z,d,c] of cars)put(m,h,x,z,d,()=>car(m,c))}),
    inWorld(at,(m,h)=>{for(const [i,[x,z]] of bikes.entries())put(m,h,x,z,i%2?88:93,()=>twoWheeler(m,CARS[(i*5)%CARS.length],true))}),inWorld(at,(m,h)=>fittings(m,h))],
  solids(s,ctx) {
    const g=(x:number,z:number)=>ctx.ground.base(x,z)
    const block=(x:number,z:number,d:number,l:number,w:number,H:number)=>{
      const a=d*Math.PI/180,c=Math.cos(a),e=Math.sin(a),y=g(x,z),P=[[l,w],[-l,w],[-l,-w],[l,-w]].map(([p,q]):Point=>[x+p*c-q*e,z+p*e+q*c])
      P.forEach((p,i)=>{const q=P[(i+1)%4];s.addWall(p[0],p[1],q[0],q[1],y-.3,y+H)})
    }
    for(const [x,z,d,,L=5.9] of BUSES)block(x,z,d,L,1.25,3.1)
    for(const [x,z,d] of cars)block(x,z,d,1.9,.8,1.4)
    for(const [p,H] of [[LOW,.8],[PALE,1.7]] as const)for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i];s.addWall(a,b,c,d,Math.min(g(a,b),g(c,d))-.4,Math.max(g(a,b),g(c,d))+H)}
    s.addWall(1089.6,-280,1089.6,-232,g(1089.6,-256)-.5,g(1089.6,-256)+1.9)
    for(const x of [1070.4,1076.5,1082.6])for(const z of [-328.6,-323.2,-317.8,-312.4])s.addCircle(x,z,.1,g(x,z)-.3,g(x,z)+3.9)
  },
}

/** Rows of tippers: from, to, colour of the tub. */
const LINES:[number,number,number,number,number][]=[
  [1326,-279.5,1358,-291.5,0xdadcd8],[1329,-274.5,1358,-284.5,0xdadcd8],[1324,-267,1360,-278,0x3f76b0],[1332,-262,1362,-273,0x3f76b0],
  [1365,-282,1393,-292.5,0x3f76b0],[1372,-272.5,1399,-287.5,0xdadcd8],[1363,-291,1377,-298.5,0x3f76b0],[1350,-297,1364,-305,0xdadcd8],[1364,-296,1376,-303.5,0xdadcd8],
  [1330,-302,1354,-319,0xdadcd8],[1361,-309,1378,-321,0xdadcd8],[1368,-303,1390,-311.5,0xdadcd8],[1356,-325,1366,-333,0x3f76b0],[1369,-325,1396,-337,0xdadcd8],[1368,-331,1395,-341.5,0xdadcd8],[1378,-341,1388,-347,0xdadcd8],
  [1338,-323,1352,-334,0x3f76b0],[1322,-311,1334,-322,0x3f76b0],[1312,-319,1328,-326,0xdadcd8],[1324,-287,1334,-295,0x3c8a4c],[1310,-289,1322,-294,0x3f76b0],
]
const field:[number,number,number,number][]=[]
LINES.forEach(([a,b,c,d,col],r)=>{const l=Math.hypot(c-a,d-b),n=Math.floor(l/2.25);for(let i=0;i<=n;i++){if((i*7+r*5)%13===0)continue;field.push([a+(c-a)*i/n,b+(d-b)*i/n,-62+((i*11+r*3)%7-3)*3,(i*5+r)%9===0?0xdadcd8:col])}})
const east:Point=[1355,-305]
export const tippers:Landmark={
  id:'miyapur-tippers',name:'Field of old refuse tippers',at:east,r:62,reach:150,
  far:inWorld(east,(m,h)=>{for(const [i,[x,z,d,c]] of field.entries())if(i%2===0)put(m,h,x,z,d,()=>{m.look({col:0xdfe2e0,rough:.5,age:.6}).box(1.1,.3,0,1.2,1.4,1.4);m.look({col:c,rough:.5,age:.7}).box(-.7,.5,0,2.4,1.1,1.5)})}),
  near:inWorld(east,(m,h)=>{for(const [x,z,d,c] of field)put(m,h,x,z,d,()=>tipper(m,c))}),
  solids(s,ctx){for(const [x,z] of field){const y=ctx.ground.base(x,z);s.addCircle(x,z,1.05,y-.3,y+1.6)}},
}
