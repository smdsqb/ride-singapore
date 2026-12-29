import type { Landmark } from '../../../../landmarks/index.ts'
import { ring, type Point } from '../../geometry.ts'
import { AT, WEST, ROAD, E, W, S, N, campus, world, eave } from './site.ts'
import { facade, facing, front, name, pillars, screens, stair, posts, BALCONY, STEP } from './front.ts'
import { annex, coolers, north, porch, roofAt, shell, south } from './hall.ts'
import { BOOKS, BOOKS2, FRONT, LONG, MAST, ROWS, TENT, TOWERS, COURT, dots, pavement, forecourt, garden, gates, kiosks, lodges, outer } from './court.ts'
import { ARCADE, CLINIC, WEDGE, wedge } from './across.ts'
import { COLLEGE, END, FLAT, SCHOOL, STORE, TOP, YARD, college, school, store } from './behind.ts'
import type { Mesher } from '../../../../core/mesh.ts'

/** Height of the hall's roof above the floor, asked for in the frame of the front. */
const above = (x: number, z: number) => roofAt(front([x, z])[0])
const face = (far: boolean) => (m: Mesher) => facing(m, () => { facade(m, far, above); if (far) { screens(m, true, 1); screens(m, true, -1) } })
const at = (draw: Parameters<typeof campus>[1]) => campus(AT, draw)

const main:Landmark={
  id:'calvary',name:'Calvary Temple',at:AT,r:134,reach:310,closeReach:51,
  far:at((m,g)=>{ shell(m,true); porch(m,true); annex(m,true); face(true)(m); forecourt(m,g,true); gates(m,g,true); lodges(m,g,true); garden(m,g,true) }),
  near:at(m=>shell(m,false)),
  parts:[
    at(face(false)), at(m=>facing(m,()=>{screens(m,false,1);name(m)})), at(m=>facing(m,()=>screens(m,false,-1))),
    at(south), at(north), at(coolers), at(m=>{porch(m,false);annex(m,false)}),
    at(pavement), at((m,g)=>forecourt(m,g,false)), at((m,g)=>gates(m,g,false)), at((m,g)=>lodges(m,g,false)), at((m,g)=>garden(m,g,false)),
  ],
  close:at((m,g)=>dots(m,g)), closeParts:[at((m,g)=>dots(m,g,COURT))],
  solids(s,ctx,y){
    const g=(p:Point)=>ctx.ground.base(...world(p))
    const line=(p:Point,q:Point,top:number,low=-1)=>s.addWall(...world(p),...world(q),y+low,y+top)
    const block=(p:Point[],h:number)=>ring(p,(a,b)=>s.addWall(...world(a),...world(b),Math.min(g(a),g(b))-1,Math.max(g(a),g(b))+h))
    // Hall, porch and annex.
    line([50,S],[W,S],9); line([W,S],[W,N],9); line([W,N],[50,N],9); line([50,N],[E,-70],eave(E)); line([50,S],[E,2],eave(E))
    ring([[15.5,S],[15.5,S+1.4],[27.4,S+1.4],[27.4,S]],(a,b)=>line(a,b,10))
    ring([[W,-40.5],[W,4.1],[-54.6,4.1],[-56.8,33],[-65.4,32],[-62.6,4.1],[-66.4,3.4],[-66,-14.6],[-75,-15.1],[-69.5,-40.5]],(a,b)=>line(a,b,7.8))
    // Front: planters, the wall under the balcony, stairs with their sides, pillars.
    const F=(a:Point,b:Point,top:number,low=-1)=>line(front(a),front(b),top,low)
    F([-15.1,0],[15.1,0],4.4)
    for(const d of [-1,1]){
      const p=(x:number,z:number):Point=>[d*x,z]
      F(p(19.9,0),p(38.7,0),4); F(p(38.7,0),p(38.7,-4),4); F(p(19.6,2.15),p(39.2,2.15),.4); F(p(39.2,2.15),p(39.2,0),.4)
      for(const q of posts) s.addCircle(...world(front(p(...q))),.24,y-1,y+4.2)
      F(p(0,6.6),p(4.4,6.6),STEP*5); F(p(4.4,6.6),p(4.4,4.7),STEP*5); F(p(4.4,4.7),p(7.2,4.7),STEP*5); F(p(7.2,4.7),p(9.6,0),STEP*5)
      F(p(17.4,-1),p(39,-3.6),14,4); F(p(39,-3.6),p(45.4,-4),14,4)
      for(const f of [-1,1]) for(let i=0;i<4;++i){ const a=stair(i/4),b=stair((i+1)/4),u=a.at(f*(a.w-.15)),v=b.at(f*(b.w-.15)); F(p(...u),p(...v),a.y+.5) }
      F(p(12.3,7.4),p(4.6,6.3),.35)
    }
    for(const [x,z] of pillars) s.addCircle(...world(front([x,z])),.42,y-1,y+3.8)
    for(let i=0;i<8;++i){ const P=(k:number):Point=>{const t=k*Math.PI/8;return[-Math.cos(t)*BALCONY.a,Math.sin(t)*BALCONY.b]}; F(P(i),P(i+1),4.5,3.7) }
    // Compound and lawn walls, gate towers, buildings south of the forecourt, kiosks and mast.
    for(const [a,b,h] of [...outer,...FRONT]) s.addWall(...world(a),...world(b),Math.min(g(a),g(b))-1,Math.max(g(a),g(b))+h+.1)
    for(const [x,z,w] of [...TOWERS.map(([x,z,w])=>[x,z,w/2]),[93.9,-58.9,.8],[75.2,52.6,.75]]) block([[x-w,z-w],[x+w,z-w],[x+w,z+w],[x-w,z+w]],7)
    for(const p of [LONG,BOOKS,BOOKS2,...ROWS]) block(p,3.4)
    s.addCircle(...world([49.8,31.4]),7.15,y-1,y+4)
    for(const [x,z,w,d] of [[89.4,-16,2.6,20],[83.9,-50,3.2,9.6]] as const) for(const a of [-1,1]) for(const b of [-1,1]) { const p:Point=[x+a*(w/2-.2),z+b*(d/2-.2)]; s.addCircle(...world(p),.1,g(p)-1,g(p)+2.8) }
    s.addWall(...world([75.8,21.5]),...world([74.6,49]),y-1,g([75.8,21.5])+.9)
    for(const p of TENT) s.addCircle(...world(p),.2,y-1,y+3.4)
    for(const p of kiosks) s.addCircle(...world(p),2.15,g(p)-1,g(p)+.8)
    s.addCircle(...world(MAST),.5,g(MAST)-1,g(MAST)+20)
  }
}

const behind:Landmark={
  id:'calvary-west',name:'Calvary Bible College',at:WEST,r:150,reach:280,
  far:campus(WEST,(m,g)=>{college(m,g,true);store(m,g,true)}),
  near:campus(WEST,(m,g)=>college(m,g,false)),parts:[campus(WEST,(m,g)=>store(m,g,false))],
  solids(s,_,y){ for(const [p,h] of [[COLLEGE,TOP],[STORE,6],[YARD,5.5],[END,7.6],[FLAT,7.5]] as const) ring(p,(a,b)=>s.addWall(...world(a),...world(b),y-3,y+h)) }
}

const SCHOOL_AT=world([8.8,126])
const learning:Landmark={
  id:'calvary-school',name:'School beside Calvary Temple',at:SCHOOL_AT,r:45,reach:260,
  far:campus(SCHOOL_AT,(m,g)=>school(m,g,true)),near:campus(SCHOOL_AT,(m,g)=>school(m,g,false)),
  solids(s,_,y){ ring(SCHOOL,(a,b)=>s.addWall(...world(a),...world(b),y-3,y+8)) }
}

const across:Landmark={
  id:'calvary-east',name:'Calvary Temple Food Court',at:ROAD,r:122,reach:280,
  far:campus(ROAD,(m,g)=>wedge(m,g,true)),near:campus(ROAD,(m,g)=>wedge(m,g,false)),
  solids(s,ctx){
    const g=(p:Point)=>ctx.ground.base(...world(p))
    // The arcade is open: its back wall, its pillars and the plain sides stop the rider.
    ring(WEDGE,(a,b,i)=>{ if(i>0&&i<6) s.addWall(...world(a),...world(b),Math.min(g(a),g(b))-1,g(a)+8) })
    s.addWall(...world([108.3,-55]),...world([106.6,107]),g([108,20])-3,g([108,20])+8)
    for(const z of ARCADE) s.addCircle(...world([103.9,z]),.6,g([103.9,z])-1,g([103.9,z])+8)
    ring(CLINIC,(a,b)=>s.addWall(...world(a),...world(b),Math.min(g(a),g(b))-1,g(a)+8.5))
  }
}

export const each=[main,behind,learning,across]
