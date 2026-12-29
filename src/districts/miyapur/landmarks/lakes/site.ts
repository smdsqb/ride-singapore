import { frame, type Point } from '../../geometry.ts'
import sites from './sites.json' with { type: 'json' }

// Outlines are those of OpenStreetMap. The basin, its stone-faced bank, the immersion tank and the islands of Patel Cheruvu were read from
// pictures (aerial pictures, December 2026) laid over the outline; the fit is good to about 2 m.
export const BASIN=sites['miyapur-cheruvu'], TANK=BASIN.tank
const P=sites.patel.perch
export const patel={id:'patel',name:sites.patel.name,at:P.at as Point,angle:P.angle,along:P.along,...frame(P.at as Point,P.angle)}
export type Site=typeof patel
/** Level of the open water left at Patel Cheruvu, the same number as in water.json. */
export const WATER=sites.patel.level

/** Top edge of the western bank, north to south, as mapped, up to the paving of the tank. */
export const BANK:Point[]=[[-376,-968],[-384,-938],[-388,-913],[-393,-841],[-397,-786],[-403,-736],[-421,-675],[-430,-650],[-445,-587],[-446.4,-554]]
export const BANK_AT:Point=[-409,-760]
export const TANK_AT:Point=[-432,-535]
const c=(p:Point,q:Point)=>Math.hypot(q[0]-p[0],q[1]-p[1])
/** Points every `step` metres along the bank with the direction down into the basin. */
export function bank(step:number) {
  const L=BANK.slice(1).map((q,i)=>c(BANK[i],q)), all=L.reduce((a,b)=>a+b,0), n=Math.round(all/step), out:{p:Point,n:Point,s:number}[]=[]
  for(let k=0;k<=n;k++) {
    let s=all*k/n, i=0
    while(i<L.length-1&&s>L[i])s-=L[i++]
    const a=BANK[i], b=BANK[i+1], d=[(b[0]-a[0])/L[i],(b[1]-a[1])/L[i]]
    out.push({p:[a[0]+d[0]*s,a[1]+d[1]*s],n:[d[1],-d[0]],s:all*k/n})
  }
  return out
}
/** The square of the steps, d metres in from its edge. */
export function inset(d:number):Point[] {
  const r=TANK.steps as Point[], m=r.length
  const line=(i:number)=>{ const a=r[i%m], b=r[(i+1)%m], l=c(a,b), u=[(b[0]-a[0])/l,(b[1]-a[1])/l], n=[-u[1],u[0]]; return {a:[a[0]+n[0]*d,a[1]+n[1]*d],u} }
  return r.map((_,i)=>{
    const A=line(i+m-1), B=line(i), k=A.u[0]*B.u[1]-A.u[1]*B.u[0], t=((B.a[0]-A.a[0])*B.u[1]-(B.a[1]-A.a[1])*B.u[0])/k
    return [A.a[0]+A.u[0]*t,A.a[1]+A.u[1]*t]
  })
}
