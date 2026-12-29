"""Miyapur depot. Fit the public OSM yard lead, keep a clear crossing
under the elevated portion and simplify the ground tracks for the game.
"""
import json
import math
from pathlib import Path

import numpy as np
from scipy.ndimage import gaussian_filter1d
from shapely import LineString, Point, Polygon
from shapely.ops import unary_union
from geo import ROOT, way_xz, cum
from roads_graph import fillet, spaced

DIR = Path(ROOT,'src/districts/miyapur/landmarks/metro-yard')
SITE = json.loads((DIR/'site.json').read_text())
X,Z = SITE['at']
C,D = math.cos(math.radians(SITE['angle'])),math.sin(math.radians(SITE['angle']))
BUILDINGS = {'w1178108643','w1178108644','w1178115894','w1178115969'}


def grade(x,z,h):
    # A single rail datum through the long workshop bays.
    mask=(abs(x-X)<375)&(abs(z-Z)<266)
    along=(x[mask]-X)*C+(z[mask]-Z)*D
    side=(z[mask]-Z)*C-(x[mask]-X)*D
    dist = np.maximum(abs(along-23)-175,abs(side+14)-87)
    q=np.clip(dist/117,0,1)
    q=q*q*(3-2*q)
    h[mask]=q*h[mask]+(1-q)*SITE['grade']


def pos(u,v):
    return X+u*C-v*D, Z+u*D+v*C


# Everything on the ground of the depot that was measured by hand from the
# pictures of 2026-12 (docs/research/landmarks/metro-yard.json) is in one file,
# shared with the models: u, v in the frame of the sheds or world x, z.
LAYOUT = json.loads((DIR/'layout.json').read_text())
TRACKS = json.loads((DIR/'tracks.json').read_text())


def uv(x,z):
    return (x-X)*C+(z-Z)*D, (z-Z)*C-(x-X)*D


def yard():
    """The land inside the boundary walls, up to the gate on the highway side."""
    a,b,c = (LAYOUT['walls'][k] for k in range(3))
    return Polygon(a+[[1240,-300],[1246,-240]]+c+b).buffer(0)


def rect(u,w,v,d):
    return Polygon([pos(u,v),pos(w,v),pos(w,d),pos(u,d)])


def areas():
    """Disjoint surfaces by rank: (key, polygon, centre line of a road or None)."""
    out,done = [],Polygon()
    def add(key,geom,line=None):
        nonlocal done
        g = geom.difference(done)
        parts = [p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>.05]
        out.extend((key,p,line) for p in parts)
        done = done.union(geom)
    land = yard()
    sheds = [rect(*s) for s in SITE['sheds']]
    for s in LAYOUT['slabs']: add('concrete',rect(*s))
    for y in LAYOUT['yards']:
        isle = Polygon([pos(u,v) for u,v in y['island']] or None)
        if y['island']: add('soil',isle)
        add('asphalt',Polygon([pos(u,v) for u,v in y['p']]).difference(isle))
    for r in LAYOUT['roads']:
        line = LineString(r['p'])
        add('asphalt',line.buffer(r['w']/2,cap_style='flat',join_style='round',quad_segs=4),(line,r['w']))
    for s in sheds: add('concrete',s)
    beds = unary_union([LineString(t['p']).buffer(1.9,cap_style='flat',quad_segs=2) for t in TRACKS])
    add('ballast',beds.buffer(1.1,quad_segs=2).buffer(-1.1,quad_segs=2).simplify(.1))
    # Red paving along both long walls of the workshop.
    add('path',rect(-119,61,54,57)); add('path',rect(-119,61,1,6.2))
    # Garden: pale paths in red soil, as measured only roughly.
    u0,u1,v0,v1 = LAYOUT['garden']
    walk = [LineString([pos(u,v) for u,v in p]) for p in (
        [(u0,96),(18,99),(34,93),(52,99),(u1,95)],[(18,99),(24,v1)],[(52,99),(48,v0)],[(34,93),(30,v0)])]
    add('path',unary_union([w.buffer(.8,quad_segs=2) for w in walk]))
    add('soil',rect(u0,u1,v0,v1))
    add('soil',land)
    return out


def grounds(layer):
    for key,p,_ in areas(): layer(key,p)


# Trees inside the walls: groups seen from the air, u or x range, count.
CLUMPS = [('uv',4,72,90,113,16),('xz',1032,1086,-736,-704,30),('xz',904,946,-716,-700,14),('xz',868,900,-752,-726,12),
          ('xz',1046,1132,-957,-926,40),('xz',1290,1312,-765,-655,16),('xz',985,1040,-702,-686,16)]


def plants(g):
    for u,v,kind,s in LAYOUT['trees']: g.plant(kind,*pos(u,v),s,hand=True)
    rng = np.random.default_rng(1228)
    for kind,a,b,c,d,n in CLUMPS:
        for p,q in rng.uniform([a,c],[b,d],(n,2)):
            x,z = pos(p,q) if kind=='uv' else (p,q)
            g.plant('frangipani' if kind=='uv' else rng.choice(['neem','prosopis','prosopis']),x,z,
                    rng.uniform(.5,.85) if kind=='uv' else rng.uniform(.45,.8),hand=True)


def resample(p,n):
    s = cum(p)
    t = np.linspace(0,s[-1],n)
    return np.array([np.interp(t,s,v) for v in p.T]).T


def profile(t,y0,ground):
    """Height of the lead's deck. m8.png shows it falling from the turnout level
    to the ground just south of the wash plant; 3.2 % fits the picture (+-1 m)."""
    end = ground+.6
    return gaussian_filter1d(np.minimum(y0,end+.0325*(t[-1]-t)),6,mode='nearest')


def runout(start,y,at):
    """Centre line of the pair from the end of the deck to the workshop. The
    moving train keeps 1.9 m to the left of it, that is on the mapped track."""
    a = np.asarray(next(t['p'] for t in TRACKS if t['id']==436410993),float)
    if abs(a[0,1]-start[1])>abs(a[-1,1]-start[1]): a = a[::-1]
    s = cum(a)
    p = resample(a,int(s[-1]/6.5))
    for _ in range(3): p[1:-1] = (p[:-2]+2*p[1:-1]+p[2:])/4
    d = np.gradient(p,axis=0)
    d /= np.hypot(*d.T)[:,None]
    side = np.stack([-d[:,1],d[:,0]],1)*1.9
    q = p+side
    s = cum(q)
    q += (np.asarray(start)-q[0])*np.clip(1-s/38,0,1)[:,None]**2
    q[0] = start
    low = at(q[:,0],q[:,1])+.12
    yy = np.maximum(low,y-.03*s)
    yy = gaussian_filter1d(yy,1.4,mode='nearest')
    yy[0] = y
    return np.stack([q[:,0],yy,q[:,1]],axis=1).round(3).tolist()


def fit(ways,g,main):
    track={w['id']:way_xz(w) for w in ways if w.get('tags',{}).get('railway')=='subway'}
    a=np.vstack([track[436410994],track[436410991][1:]])
    b=track[1178128901][::-1]
    run=LineString(a)
    s=cum(a)
    # The west turnout shares its footprint with the main line until
    # the two elevated structures separate.
    p=resample(a[s>=run.project(LineString(b).interpolate(0))-3],216)
    p=(p+resample(b,216))/2
    parent=LineString(main['p'])
    start=next(i for i,q in enumerate(p) if parent.distance(Point(q))>=9.4)
    p=spaced(fillet(p[start:],38,.74),2,5)
    t=cum(p)
    y0=np.interp(p[0,0],main['p'][:,0],main['y'])
    y=profile(t,y0,float(g.at(p[-1:,0],p[-1:,1])[0]))
    curve=runout(p[-1],y[-1],g.at)
    (DIR/'curve.json').write_text('[\n  '+',\n  '.join(json.dumps(r,separators=(',',':')) for r in curve)+'\n]\n')
    return dict(kind='metro',name='Miyapur depot lead',level=2,w=9.4,p=p,y=y,fill=[],cover=[],i=None,e=None)
