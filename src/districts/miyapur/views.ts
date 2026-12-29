import park from './landmarks/matrusri-park/site.json' with { type:'json' }

// Use the same boundary for the Park views and the cricket button.
// Leave the school entrance to the MDAV album, directly to the south.
export function nearPark(x:number,z:number) {
  const a=park.angle*Math.PI/180, dx=x-park.origin[0], dz=z-park.origin[1]
  const u=dx*Math.cos(a)+dz*Math.sin(a), v=dz*Math.cos(a)-dx*Math.sin(a)
  return Math.abs(u)<66 && v> -48 && v<26
}

// Fixed compositions in the live world. The rider is never moved. Heights
// are relative to the surface, except on the platform where the floor is
// the reference. Portraits get a second position to avoid a fisheye lens.
export type Pose = readonly [x:number,z:number,heading:number,altitude:number,pitch:number,fov:number]
export interface View {
  title:string
  wide:Pose
  upright?:Pose
  floor?:number
  cricket?:boolean
}
export interface Album {
  id:string
  label:string
  x:number
  z:number
  radius:number
  views:readonly View[]
}

// Extra photos for completing the first project or finding the paper kite.
export function earnedViews(album:Album, jobs:readonly string[], secrets:readonly {id:string;found:boolean}[]=[]):Album {
  if(album.id==='matrusri-park' && secrets.some(s=>s.id==='kite' && s.found)) {
    const flight:View={
      title:'Kite Season',wide:[535.86,91.34,168,29.98,-12.9,38],
      upright:[534.53,91.18,170,29.71,-13.6,51],
    }
    return {...album,views:[...album.views,flight]}
  }
  if(album.id!=='mdav'||!jobs.includes('science-fair'))return album
  const fair:View[]=[
    {title:'Science fair',wide:[575.148,145.639,176.14,1.58,-2.33,61.5],upright:[575.062,144.334,176.14,1.539,-2.19,78]},
    {title:'Anjali’s nine planets',wide:[575.69,147.789,196.24,1.409,-14.48,37],upright:[575.458,147.525,183.6,1.42,-12.3,67]},
  ]
  return {...album,views:[...album.views.slice(0,2),...fair,...album.views.slice(2)]}
}

export const albums:readonly Album[] = [
  {
    id:'mdav', label:'MDAV', x:568, z:153, radius:88,
    views:[
      { title:'MDAV courtyard', wide:[544.73,76,176.14,20.24,-8.53,42.12], upright:[542.82,54,176.14,26,-10.2,70] },
      { title:'The school gate', wide:[614.68,145.12,267.6,2.51,3.4,43], upright:[622.8,144.4,267.4,2.36,2.8,66] },
      { title:'Bus bay', wide:[568,136.6,224.7,9.94,-8.8,41], upright:[568,133,226.8,14,-13.4,56] },
      { title:'Across the court', wide:[555,162.27,161.65,2.39,7.8,35.6], upright:[558.72,163.49,167.3,1.97,6.74,53.4] },
      { title:'Matrusri Park from above', cricket:true, wide:[539,37,174.7,45,-28,60], upright:[541,21,176,62,-33,66] },
    ],
  },
  {
    id:'matrusri-park',label:'Park',x:547.74,z:112.52,radius:67,
    views:[
      {title:'Gully cricket',cricket:true,wide:[536,113.2,86.3,2.65,-14,57],upright:[535.5,113.31,86.3,2.38,-7.61,57]},
      {title:'Matrusri Park',wide:[610,111,269,1.97,2,46],upright:[616,111,269,2.1,2.22,69]},
    ],
  },
  {
    id:'community', label:'Colony', x:612, z:-62, radius:93,
    views:[
      { title:'MRWA Community Centre', wide:[617.11,-50.5,177,3.18,1.3,42], upright:[617.11,-55.5,177,3.68,1.3,67] },
      { title:'Matrusri Nagar', wide:[588.6,-166,180,1.92,5,45], upright:[588.6,-168,180,2.12,4,66] },
      { title:'Marigold rangoli', wide:[622.25,-47.1,190,10.11,-23,55], upright:[619.5,-49,181.5,12.89,-23.7,61] },
      { title:'Book exchange', wide:[595.6,-44.5,88,1.55,-4,47], upright:[595.6,-44.2,88,1.62,-5,57] },
    ],
  },
  {
    id:'miyapur-metro', label:'Metro', x:1171, z:-168, radius:106,
    views:[
      { title:'Miyapur Metro', wide:[1277.4,-161,273,3.37,8.15,48], upright:[1278,-160,270,4.27,10.51,66] },
      { title:'The Red Line', wide:[1149,-163.8,90.5,2.44,-3.2,62], floor:55.46 },
      { title:'The auto stand', wide:[1141,-121,31,3.3,6,53] },
    ],
  },
  {
    id:'miyapur-x',label:'X Roads',x:-55,z:-183,radius:98,
    views:[
      {title:'Miyapur X Roads',wide:[-250,-90,68,48,-14,48],upright:[-250,-90,64,52,-16,68]},
      {title:'Under the footbridge',wide:[-196,-160.5,76,1.9,6,50],upright:[-202,-159,76,2,9,68]},
      {title:'The flyover works',wide:[-395,-112,257,16,-6,44],upright:[-392,-111,257,18,-8,64]},
    ],
  },
  {
    id:'sai-ranga',label:'Sai Ranga',x:-239,z:-51,radius:80,
    views:[
      {title:'Sai Ranga 70 mm',wide:[-208.55,-55.35,256,5.51,7,61],upright:[-204.8,-56.4,256,5.87,5,70]},
      {title:'Matinee',wide:[-204.8,-66.9,237,4.73,8.21,60]},
    ],
  },
  {
    id:'cine-town',label:'Cine Town',x:-903,z:-37,radius:88,
    views:[
      {title:'Cine Town',wide:[-871.94,-17.32,305.8,4.17,3.8,56],upright:[-870.32,-16.4,305.6,5.61,3,71]},
      {title:'Interval',wide:[-877.9,-30.15,296,2.52,7.9,58]},
      {title:'Behind the cinema',wide:[-984,-35,84,9.88,0,43],upright:[-1006,-33,84,11.7,0,77]},
    ],
  },
  {
    id:'patel',label:'Patel',x:-1089,z:35,radius:82,
    views:[
      {title:'Patel Cheruvu',wide:[-1090.387,49.43,33.83,2.1,-.5,52],upright:[-1094.07,44,69.4,1.84,0,72]},
      {title:'Cinema by the water',wide:[-1095.765,42.929,71.83,2.6,-.74,45],upright:[-1094.8,43,64,2.97,-1.45,67]},
      {title:'Kingfisher at Patel Cheruvu',wide:[-1079.658,21.423,67.83,1.91,-1,36],upright:[-1079.658,21.423,67.83,1.91,-1,39]},
    ],
  },
  {
    id:'miyapur-cheruvu',label:'Cheruvu',x:-430,z:-683,radius:90,
    views:[
      {title:'Miyapur Cheruvu',wide:[-427.5,-668,42,2.6,-5,58],upright:[-427.5,-668,48,2.6,-6,76]},
      {title:'The immersion tank',wide:[-453,-512,42,5.2,-14,60],upright:[-452,-514,42,5.6,-18,72]},
      {title:'Along the bank',wide:[-399,-752,8,2.2,-4,60]},
    ],
  },
  {
    id:'calvary',label:'Calvary',x:648,z:874,radius:89,
    views:[
      {title:'Calvary Temple',wide:[676.17,908.53,292.7,2.7,7.5,58],upright:[676.17,908.53,292.7,2.7,9,66]},
      {title:'The white gable',wide:[653.2,903.6,297,1.75,15,62],upright:[653.2,903.6,297,1.75,17,74]},
    ],
  },
]

export function atView(x:number,z:number):Album | undefined {
  if (nearPark(x,z)) return albums.find(a=>a.id==='matrusri-park')
  return albums.find(a => a.id!=='matrusri-park' && (x-a.x)**2 + (z-a.z)**2 <= a.radius*a.radius)
}

export function compose(view:View,aspect:number):Pose {
  const portrait=aspect<.94
  const [x,z,heading,y,pitch,fov]=portrait && view.upright ? view.upright : view.wide
  // Landscape compositions were drawn at 1.62, portrait at 0.50.
  // Retain the horizontal field for narrower screens, within lens limits.
  const ratio=portrait ? .5 : 1.62
  const angle=2*Math.atan(Math.tan(fov*Math.PI/360)*ratio/Math.max(.35,aspect))*180/Math.PI
  return [x,z,heading,y,pitch,Math.min(82,Math.max(fov*(portrait ? .76 : .83),angle))]
}
