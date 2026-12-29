// Plain parked vehicles for the ground north of the highway: coaches, cars,
// two-wheelers and the city's small refuse tippers. No maker, no operator.
import type { Mesher } from '../../../../core/mesh.ts'

type P2=readonly [number,number]
const tyre={col:0x1b1c1d,rough:.95,age:.3}, glass={col:0x1c262e,rough:.18,metal:.3,age:.2}, lamp={col:0xdfe3e0,rough:.3}, tail={col:0x8e2420,rough:.35}
/** Side view (x forward, y up, anticlockwise seen from the right) drawn out to both sides; `w` is the half width at a height. */
function shape(m:Mesher,p:readonly P2[],w:(y:number)=>number) {
  const n=p.length
  for(let i=0;i<n;i++){const [a,b]=p[i],[c,d]=p[(i+1)%n];m.quad([a,b,w(b)],[c,d,w(d)],[c,d,-w(d)],[a,b,-w(b)])}
  for(const s of [1,-1])for(let i=1;i+1<n;i++){
    const t=[p[0],p[i],p[i+1]].map(([x,y])=>m.v(x,y,s*w(y),0,0,s,x,y))
    if(s>0)m.tri(t[0],t[2],t[1]);else m.tri(t[0],t[1],t[2])
  }
}
const wheel=(m:Mesher,x:number,z:number,r:number,w:number)=>{const o=z+Math.sign(z)*w/2,s=Math.sign(z)||1
  m.look(tyre).bar([x,r,z-w/2],[x,r,z+w/2],r,r,8)
  const c=m.v(x,r,o,0,0,s,0,0),q=Array.from({length:8},(_,i)=>m.v(x+r*Math.cos(i*Math.PI/4),r+r*Math.sin(i*Math.PI/4),o,0,0,s,0,0))
  for(let i=0;i<8;i++)if(s>0)m.tri(c,q[i],q[(i+1)%8]);else m.tri(c,q[(i+1)%8],q[i])
}

export function bus(m:Mesher,paint:number,stripe:number|null,far=false,L=5.9) {
  const W=1.27,body={col:paint,rough:.4,metal:.15,age:.55}
  m.look(body)
  if(far){m.box(0,.4,0,2*L,2.7,2*W);m.look(glass).box(0,1.5,0,2*L+.04,.85,2*W+.04,'tb');return}
  shape(m,[[-L,.42],[-L,2.95],[-L+.25,3.12],[L-.45,3.12],[L-.08,2.8],[L,1.25],[L,.42]],()=>W)
  m.look(glass)
  for(const s of [-1,1]){m.box(-.55,1.55,s*W,2*L-1.9,.88,.03);m.look(body);for(let x=1.3-L;x<L-1.5;x+=1.52)m.box(x,1.55,s*(W+.012),.09,.88,.02,'tb');m.look(glass)}
  m.quad([L+.015,1.42,W-.12],[L+.015,1.42,-W+.12],[L-.06,2.72,-W+.12],[L-.06,2.72,W-.12]);m.box(-L-.01,1.7,0,.03,.95,2*W-.4)
  if(stripe!==null){m.look({...body,col:stripe});for(const s of [-1,1])m.box(-.1,.92,s*W,2*L-.3,.34,.025)}
  m.look(body).box(-1.6,3.1,0,2.6,.22,1.6);m.look(lamp);for(const z of [-.9,.9])m.box(L,.72,z,.05,.18,.34);m.look(tail);for(const z of [-1,1])m.box(-L,.85,z,.05,.3,.16)
  for(const x of [2.8-L,L-2.55])for(const z of [-W+.14,W-.14])wheel(m,x,z,.5,.3)
}
/** What shows on a coach from a few metres: door, skirt, wheel arches, lamps, mirrors, wipers. */
export function busTrim(m:Mesher,L=5.9) {
  const W=1.27
  m.look({col:0x2a2d2f,rough:.8,age:.5})
  for(const s of [-1,1]){m.box(0,.4,s*(W+.004),2*L-.1,.14,.03);for(const x of [2.8-L,L-2.55])m.box(x,.42,s*(W+.006),1.16,.62,.02,'')}
  m.box(L+.02,.44,0,.1,.3,2*W-.1,'');m.box(-L-.02,.44,0,.1,.3,2*W-.1,'');m.box(L-.02,2.78,0,.1,.26,1.7,'')
  // Folding door on the left side of the front.
  m.look(glass).box(L-1.15,.75,-W-.01,.86,1.95,.04,'');m.look({col:0xb9bcba,rough:.5,metal:.3});for(const x of [L-1.58,L-1.15,L-.72])m.box(x,.7,-W-.03,.04,2.05,.03,'')
  m.look({col:0x8a9094,rough:.6,metal:.3,age:.4}).box(L+.03,1.02,0,.03,.24,1.1,'')
  for(const z of [-1,1]){
    m.look({col:0xf3f2ea,rough:.2,metal:.2}).bar([L+.01,.94,z*.94],[L+.05,.94,z*.94],.12,.12,8,true);m.look({col:0xd98a2b,rough:.4}).box(L+.02,1.18,z*1.04,.04,.09,.16,'')
    m.look({col:0x1d1f20,rough:.7}).bar([L-.05,2.5,z*1.2],[L+.34,2.3,z*1.42],.018,.018,4);m.box(L+.34,1.9,z*1.42,.07,.42,.2,'')
    m.bar([L+.03,1.45,z*.1],[L-.02,2.05,z*.72],.014,.014,3);m.look(tail).box(-L-.03,1.2,z*1.06,.04,.42,.14,'')
  }
  m.look(glass);for(const x of [-3.3,.9])m.box(x,3.14,0,.9,.1,.9)
}
export function car(m:Mesher,paint:number,far=false) {
  const body={col:paint,rough:.35,metal:.25,age:.6}
  m.look(body)
  if(far){m.box(0,.3,0,3.7,.9,1.62);return}
  shape(m,[[-1.9,.32],[-1.94,.86],[-1.8,.97],[.85,.95],[1.72,.8],[1.88,.62],[1.86,.32]],y=>y>.9?.74:.82)
  m.look(glass);shape(m,[[-1.72,.95],[-1.32,1.42],[.18,1.44],[.92,.94]],y=>y>1.2?.6:.74)
  m.look(body);m.quad([-1.3,1.45,.6],[.17,1.47,.6],[.17,1.47,-.6],[-1.3,1.45,-.6])
  for(const s of [-1,1])m.bar([-.5,.95,s*.735],[-.48,1.44,s*.6],.045,.04,4)
  m.look(lamp);for(const z of [-.6,.6])m.box(1.8,.62,z,.1,.13,.3);m.look(tail);for(const z of [-.66,.66])m.box(-1.9,.68,z,.07,.2,.2)
  for(const x of [-1.18,1.2])for(const z of [-.72,.72])wheel(m,x,z,.29,.18)
}
export function twoWheeler(m:Mesher,paint:number,far=false) {
  m.look({col:paint,rough:.4,metal:.2,age:.4})
  if(far){m.box(0,.3,0,1.6,.6,.35);return}
  shape(m,[[-.72,.5],[-.7,.72],[.1,.78],[.42,.95],[.5,.55],[.1,.32]],()=>.14)
  m.look(tyre);m.box(-.25,.76,0,.75,.09,.24,'');m.bar([.45,1.02,-.3],[.45,1.02,.3],.02,.02,4);m.bar([.62,.28,0],[.42,1,0],.03,.03,4)
  for(const x of [-.6,.64])wheel(m,x,0,.27,.1)
}
/** Small tipper: white cab, coloured tub. */
export function tipper(m:Mesher,tub:number,far=false) {
  if(far){m.look({col:0xdfe2e0,rough:.5,age:.6}).box(1.2,.4,0,1.2,1.4,1.4);m.look({col:tub,rough:.5,age:.7}).box(-.7,.6,0,2.4,1,1.5);return}
  m.look({col:0xe2e4e1,rough:.45,age:.6});shape(m,[[.55,.35],[.55,1.75],[1.25,1.78],[1.62,1.1],[1.75,.95],[1.75,.35]],()=>.7)
  m.look(glass).quad([1.66,1.08,.6],[1.66,1.08,-.6],[1.31,1.7,-.55],[1.31,1.7,.55]);for(const s of [-1,1])m.box(1.05,1.1,s*.7,.6,.5,.03)
  m.look({col:tub,rough:.55,age:.75});shape(m,[[-1.75,.62],[-1.95,1.6],[.45,1.6],[.42,.62]],y=>y>1?.78:.68)
  m.look(tyre);for(const x of [-1.1,1.15])for(const z of [-.62,.62])m.bar([x,.27,z-.09],[x,.27,z+.09],.27,.27,6)
}
