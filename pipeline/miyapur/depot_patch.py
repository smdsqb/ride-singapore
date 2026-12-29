"""Corrects the shipped Miyapur world round the metro depot without a new bake.

The heights raster and the satellite picture that the full bake needs are not in
the repository. This reads the baked files, replaces only what lies on the land
of the depot, the bus and car park and the scrub between them, and writes them
back: ground, paint and surface tiles, plants, buildings, the lead's deck, the
little maps and the manifest. What it draws is in depot.py and layout.json. It
may be run again and again: a tile that is right already is left alone.

    HYD_DISTRICT=miyapur python pipeline/miyapur/depot_patch.py
"""
import gzip
import json
import os
import re
import struct
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

os.environ['HYD_DISTRICT'] = 'miyapur'
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np
import mapbox_earcut as earcut
import shapely
from shapely import LineString, Point, Polygon, STRtree, box
from shapely.ops import unary_union
from geo import ROOT, WORLD, TX0, TZ0, surfaces
from miyapur import depot

TILE, Q = 256, 65535/256
SID = {k:v[0] for k,v in surfaces().items()}
VERT = np.dtype([('x','<u2'),('z','<u2'),('y','<u2'),('s','u1'),('ao','u1'),('nx','i1'),('nz','i1'),('u','u1'),('w','u1')])
# Paved, raised and edged surfaces that a soft area never covers.
HARD = [SID[k] for k in ('asphalt','asphalt_old','concrete','footpath','kerb','kerb_yb','kerb_bw','median','median_hard','water')]
W = Path(WORLD)
LAY = depot.LAYOUT
# Naineni Kunta, the pond west of the depot: outline from m10.png; level and depth are guesses from the lowest bank.
POND = Polygon(LAY['pond']['ring']).buffer(2,quad_segs=3).buffer(-2,quad_segs=3)
SHORE,LEVEL,BED = 2.4,LAY['pond']['level'],LAY['pond']['bed']
HUTS = Polygon(LAY['huts'])
OUT = POND.buffer(6,quad_segs=3).exterior
HEIGHTS = None


def hollow(x,z,y):
    """Height of the ground with the pond dug into it. The bank starts at the
    height 6 m outside the shore, so a second run finds the same bed again."""
    x,z = np.asarray(x,float),np.asarray(z,float)
    q = shapely.points(x,z)
    inside = shapely.contains(POND,q)
    if not inside.any(): return y
    y = np.array(y,float); q = q[inside]
    s = shapely.line_locate_point(OUT,q); o = shapely.get_coordinates(shapely.line_interpolate_point(OUT,s))
    t = np.clip(shapely.distance(POND.exterior,q)/SHORE,0,1)
    y[inside] = np.minimum(y[inside],HEIGHTS.at(o[:,0],o[:,1])*(1-t)+BED*t)
    return y


def unzip(path):
    b = Path(path).read_bytes()
    return gzip.decompress(b) if b[:2]==b'\x1f\x8b' else b


def rezip(path,raw):
    Path(path).write_bytes(gzip.compress(raw,8,mtime=0))


class Heights:
    def __init__(self):
        self.m = json.loads((W/'height.json').read_text())
        self.h = np.frombuffer(unzip(W/'height.bin'),'<i2').reshape(self.m['nz'],self.m['nx'])/100.
    def at(self,x,z):
        u = np.clip((np.asarray(x,float)-self.m['x0'])/4,0,self.m['nx']-1.001)
        v = np.clip((np.asarray(z,float)-self.m['z0'])/4,0,self.m['nz']-1.001)
        i,j = u.astype(int),v.astype(int); a,b = u-i,v-j; h = self.h
        return (h[j,i]*(1-a)+h[j,i+1]*a)*(1-b)+(h[j+1,i]*(1-a)+h[j+1,i+1]*a)*b


# ---- plan
class Plan:
    """Areas to repaint: hard ones replace everything, soft ones spare roads and kerbs."""
    def __init__(self,greens):
        L = LAY
        self.items = []            # key, polygon, centre line, soft
        shapely.prepare(POND)
        done = Polygon()
        def add(key,geom,line=None,soft=False):
            nonlocal done
            g = geom.difference(done)
            for p in getattr(g,'geoms',[g]):
                if p.geom_type=='Polygon' and p.area>.05: self.items.append((key,p,line,soft))
            done = done.union(geom).buffer(0)
        self.yard = depot.yard()
        for key,p,line in depot.areas(): add(key,p,line)
        east = Polygon([(1262,-238),(1286,-225),(1374,-251),(1470,-274),(1492,-420),(1504,-590),(1512,-700),(1540,-840),(1560,-1024),(1379,-1010),(1370,-950),(1343,-789),(1322,-647),(1319,-621),(1313,-487),(1299,-364)]).buffer(0)
        west = Polygon([(550,-566),(431,-566),(401,-651),(427,-777),(497,-1050),(741,-1049),(664,-765),(675,-768),(1042,-698),(1212,-347),(1262,-238),(1212,-262),(1150,-232),(776,-233),(584,-219)]).buffer(0)
        # The real walls bound the wild land, the mapped polygons run through the depot.
        self.wild = unary_union([west,east]).union(Polygon([(664,-765),(675,-768),(700,-757),(850,-720),(1042,-698),(1130,-659),(1219,-636),(1225,-560),(1212,-347),(1040,-340),(780,-240)]).buffer(0)).difference(self.yard)
        add('water',POND.buffer(-SHORE)); add('soil',POND)
        add('soil',HUTS.difference(self.yard),soft=True)
        # Mapped service ways through the open land are trodden earth.
        roads = json.loads((W/'roads.json').read_text())['edges']
        self.rideable = []
        for e in roads:
            line = LineString([(p[0],p[2]) for p in e['pts']])
            self.rideable.append((line,e['w']))
            if e['cls']=='service' and self.wild.contains(line.interpolate(.5,normalized=True)) and line.centroid.x<1260 and not self.lane(e):
                w = e['w'] if e['w']<4 else 3.2
                add('dirt',line.buffer(w/2,cap_style='round',quad_segs=3).intersection(self.wild),(line,w))
                add('soil',line.buffer(e['w']/2+1.4,quad_segs=3).intersection(self.wild))
        for t in L['trails']:
            line = LineString(t); add('dirt',line.buffer(.9,quad_segs=2),(line,1.8))
        # Gravel of the two switchyards, red soil round it; the little park by the station.
        sub = L['substation']; land = Polygon(sub['land']).difference(self.yard.buffer(.5))
        for q in sub['gravel']: add('ballast',Polygon(q).intersection(land),soft=True)
        add('soil',land,soft=True); self.sub = land
        walk = LineString(L['park']['walk']); add('path',walk.buffer(.6,quad_segs=2)); add('grass',Polygon(L['park']['lawn']),soft=True)
        self.bare = unary_union([Polygon(p).buffer(0) for p in L['bare']])
        add('soil',self.bare.difference(unary_union([l.buffer(w/2+1.2) for l,w in self.rideable if l.distance(self.bare)<1])),soft=True)
        # Bare earth and low scrub in patches of some twenty metres.
        cells = []
        for x in np.arange(396,1560,12.):
            for z in np.arange(-1032,-216,12.):
                if greens(x+6,z+6) < .8: cells.append(box(x,z,x+12,z+12))
        rough = unary_union(cells).buffer(5,quad_segs=2).buffer(-10,quad_segs=2).buffer(5,quad_segs=2).simplify(1.6)
        world = box(-3000,-1024,3000,3000)
        wild = self.wild.intersection(world)
        add('soil',rough.intersection(wild),soft=True)
        add('scrub',wild,soft=True)
        # Green verge under the lead and beside the highway, west to the station.
        verge = Polygon([(1050,-216),(1262,-212),(1262,-236),(1212,-262),(1150,-234),(1050,-233)])
        add('scrub',verge.buffer(0),soft=True)
        self.area = done
        self.items = [(k,p.intersection(world),l,s) for k,p,l,s in self.items if p.intersects(world)]

    @staticmethod
    def lane(e):
        # The lane into the car park keeps its tarmac.
        (x0,_,z0),(x1,_,z1) = e['pts'][0],e['pts'][-1]
        return abs(x0-1026)<6 and abs(z0+211)<6


# ---- ground
def read_mesh(path):
    b = unzip(path)
    _,nv,ni,y0,ys = struct.unpack('<4sIIff',b[:20])
    v = np.frombuffer(b,VERT,nv,20)
    t = np.frombuffer(b,'<u2' if nv<=65535 else '<u4',ni,20+12*nv).reshape(-1,3).astype(np.int64)
    return v,t,y0,ys


def write_mesh(path,v,t,y0,ys):
    rezip(path,struct.pack('<4sIIff',b'HGR1',len(v),t.size,y0,ys)+v.tobytes()+t.astype('<u2' if len(v)<=65535 else '<u4').tobytes())


def triangles(poly):
    """Triangles of a polygon, as corner coordinates."""
    rings = [np.asarray(r.coords)[:-1] for r in [poly.exterior,*poly.interiors]]
    rings = [r for r in rings if len(r)>2]
    pts = np.vstack(rings)
    ends = np.cumsum([len(r) for r in rings]).astype(np.uint32)
    return pts[earcut.triangulate_float64(pts,ends).reshape(-1,3).astype(int)]


class Sheet:
    """Triangle soup with attributes, joined again by equal corners."""
    def __init__(self): self.rows = []
    def add(self,P,Y,s,ao,nx,nz,u,w): self.rows.append((P,Y,s,ao,nx,nz,u,w))
    def mesh(self,x0,z0,ys):
        n = sum(len(r[0]) for r in self.rows)
        P = np.concatenate([r[0] for r in self.rows]).reshape(-1,2)
        Y = np.concatenate([r[1] for r in self.rows]).reshape(-1)
        col = [np.concatenate([np.broadcast_to(np.asarray(r[k]),r[1].shape).reshape(-1) for r in self.rows]) for k in range(2,8)]
        y0 = np.floor(Y.min()/ys-1)*ys
        v = np.zeros(3*n,VERT)
        v['x'] = np.rint((P[:,0]-x0)*Q).clip(0,65535); v['z'] = np.rint((P[:,1]-z0)*Q).clip(0,65535)
        v['y'] = np.rint((Y-y0)/ys)
        for k,c in zip(('s','ao','nx','nz','u','w'),col): v[k] = np.rint(c)
        uniq,inv = np.unique(v,return_inverse=True)
        t = inv.reshape(-1,3)
        # Clockwise from above; slivers that vanish in rounding go.
        X,Z = uniq['x'].astype(np.int64),uniq['z'].astype(np.int64)
        a,b,c = t.T
        cr = (X[b]-X[a])*(Z[c]-Z[a])-(X[c]-X[a])*(Z[b]-Z[a])
        flat = np.hypot(uniq['nx'][a].astype(float),uniq['nz'][a])<70
        t = np.where(((cr>0)&flat)[:,None],t[:,::-1],t)
        t = t[(cr!=0)|~flat]
        return uniq,t,float(y0)


def across(line,w,P):
    """0..255 from the left to the right edge of a road, seen along its line."""
    q = shapely.points(P.reshape(-1,2))
    s = shapely.line_locate_point(line,q)
    a = shapely.get_coordinates(shapely.line_interpolate_point(line,np.maximum(s-.5,0)))
    b = shapely.get_coordinates(shapely.line_interpolate_point(line,np.minimum(s+.5,line.length)))
    d = b-a; d /= np.maximum(np.hypot(*d.T),1e-9)[:,None]
    r = P.reshape(-1,2)-(a+b)/2
    side = r[:,1]*d[:,0]-r[:,0]*d[:,1]          # x east, z south: positive to the right
    return np.clip(127.5+side/w*255,0,255).reshape(P.shape[:-1])


def raster(items,i,j,old):
    """0.25 m surface raster of a tile with the new areas laid over it."""
    xs = i*TILE+(np.arange(1024)+.5)/4; zs = j*TILE+(np.arange(1024)+.5)/4
    out = old.copy(); hard = np.isin(old,HARD)
    for key,p,_,soft in items:
        a,b,c,d = p.bounds
        i0,i1 = np.searchsorted(xs,[a,c]); j0,j1 = np.searchsorted(zs,[b,d])
        if i0>=i1 or j0>=j1: continue
        X,Z = np.meshgrid(xs[i0:i1],zs[j0:j1])
        m = shapely.contains_xy(p,X,Z)
        if soft: m &= ~hard[j0:j1,i0:i1]
        out[j0:j1,i0:i1][m] = SID[key]
    return out


def ground(plan,g):
    polys = np.array([p for _,p,_,_ in plan.items],dtype=object)
    tree = STRtree(polys)
    changed = []
    for f in sorted((W/'ground').glob('t_*.bin')):
        i,j = map(int,re.match(r't_(-?\d+)_(-?\d+)',f.name).groups())
        x0,z0 = i*TILE,j*TILE
        tile = box(x0,z0,x0+TILE,z0+TILE)
        sel = tree.query(tile,predicate='intersects')
        if not len(sel): continue
        sel.sort()
        items = [plan.items[k] for k in sel]
        sf = W/f'surf/{f.name}'
        old = np.frombuffer(unzip(sf),np.uint8).reshape(1024,1024)
        new = raster(items,i,j,old)
        if np.mean(new!=old)<2e-5 and (new!=old).sum()<40: continue
        v,t,y0,ys = read_mesh(f)
        P = np.stack([v['x']/Q+x0,v['z']/Q+z0],1); H = y0+v['y']*ys
        A = P[t]
        area = np.abs((A[:,1,0]-A[:,0,0])*(A[:,2,1]-A[:,0,1])-(A[:,2,0]-A[:,0,0])*(A[:,1,1]-A[:,0,1]))/2
        tri = shapely.polygons(np.concatenate([A,A[:,:1]],1))
        own = v['s'][t[:,0]]
        hard = np.isin(own,HARD)
        sheet = Sheet()
        att = lambda k: [v[n][t[k]].astype(float) for n in ('s','ao','nx','nz','u','w')]
        pt = STRtree([it[1] for it in items])
        hits = defaultdict(list)
        q = pt.query(tri,predicate='intersects')
        for a,b in q.T: hits[a].append(int(b))
        keep = np.array([k not in hits for k in range(len(t))])
        sheet.add(A[keep],H[t[keep]],*[c for c in att(keep)])
        for k,ids in hits.items():
            ids = [b for b in ids if not (items[b][3] and hard[k])]
            s,ao,nx,nz,u,w = [c[0] for c in att([k])]
            y = H[t[k]]
            if area[k]<1e-3:
                # Side of a kerb: goes with the road that it edged.
                c = Point(A[k].mean(0))
                if not any(items[b][1].contains(c) and not items[b][3] for b in ids): sheet.add(A[k][None],y[None],s[None],ao[None],nx[None],nz[None],u[None],w[None])
                continue
            a,b,c = A[k]
            det = (b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
            def lay(geom,key,line):
                for p in getattr(geom,'geoms',[geom]):
                    if p.geom_type!='Polygon' or p.area<2e-4: continue
                    T = triangles(p)
                    w1 = ((T[...,0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(T[...,1]-a[1]))/det
                    w2 = ((b[0]-a[0])*(T[...,1]-a[1])-(T[...,0]-a[0])*(b[1]-a[1]))/det
                    mix = lambda q: q[0]*(1-w1-w2)+q[1]*w1+q[2]*w2
                    if key is None: sheet.add(T,hollow(T[...,0],T[...,1],mix(y)),np.full(T.shape[:2],s[0]),mix(ao),mix(nx),mix(nz),mix(u).clip(0,255),mix(w))
                    else:
                        side = across(line[0],line[1],T) if line else np.full(T.shape[:2],128. if key in ('concrete','asphalt','ballast') else 255.)
                        sheet.add(T,hollow(T[...,0],T[...,1],mix(y)),np.full(T.shape[:2],SID[key]),np.full(T.shape[:2],255.),mix(nx),mix(nz),side,np.full(T.shape[:2],119. if key=='asphalt' else 170.))
            rest = tri[k]
            for b_ in ids:
                key,p,line,_ = items[b_]
                g_ = rest.intersection(p) if not p.contains(rest) else rest
                lay(g_,key,line)
                rest = rest.difference(p) if g_ is not rest else Polygon()
                if rest.is_empty: break
            if not rest.is_empty: lay(rest,None,None)
        uv,ut,uy = sheet.mesh(x0,z0,ys)
        write_mesh(f,uv,ut,uy,ys)
        rezip(sf,new.tobytes())
        paint(plan,f.name,uv,ut,uy,ys,x0,z0)
        changed.append(f.name)
        print('  ',f.name,len(t),'->',len(ut),'triangles')
    return changed


def strokes(plan):
    """Broken centre lines and the pale blocks of the painted kerbs. Lengths by eye from m8.png and m11.png."""
    out = []
    lines = [(LineString(r['p']),r) for r in LAY['roads']]
    lane = [p.buffer(r['w']/2-.1) for p,r in lines]
    for k,(line,r) in enumerate(lines):
        other = unary_union([b for i,b in enumerate(lane) if i!=k])
        def quad(s,l,off,w):
            a,b = line.interpolate(s),line.interpolate(s+l)
            d = np.array([b.x-a.x,b.y-a.y]); d /= max(np.hypot(*d),1e-9); n = np.array([-d[1],d[0]])
            q = [np.array(a.coords[0])+n*(off-w/2),np.array(b.coords[0])+n*(off-w/2),np.array(b.coords[0])+n*(off+w/2),np.array(a.coords[0])+n*(off+w/2)]
            if not other.contains(Point(np.mean(q,0))): out.append((Polygon(q),np.array(a.coords[0]),d))
        if r['dash']:
            for s in np.arange(1.5,line.length-3,7.5): quad(s,3,0,.14)
        if r['kerb']:
            for s in np.arange(.5,line.length-1,2.):
                for e in (-1,1): quad(s,1,e*(r['w']/2-.14),.26)
    # The wide yards are edged the same way, except where a road, a floor or a shed joins them.
    inner = unary_union([Polygon([depot.pos(u,v) for u,v in y['p']]).buffer(1) for y in LAY['yards']]).buffer(-1)
    out = [s for s in out if s[0].area<.2 and s[0].length>5 or not inner.contains(s[0])]
    joined = unary_union([p.buffer(r['w']/2+.3) for p,r in lines]+[depot.rect(a-1,b+1,c-1,d+1) for a,b,c,d in depot.SITE['sheds']]+[LineString(q['p']).buffer(2.4) for q in depot.TRACKS])
    rings = [inner.buffer(-.14).exterior if inner.geom_type=='Polygon' else g.buffer(-.14).exterior for g in getattr(inner,'geoms',[inner])]
    rings += [Polygon([depot.pos(u,v) for u,v in y['island']]).buffer(.14).exterior for y in LAY['yards'] if y['island']]
    for ring in rings:
        for s in np.arange(.5,ring.length-1,2.):
            a,b = ring.interpolate(s),ring.interpolate(s+1)
            l = LineString([a,b])
            if l.length>.8 and not joined.intersects(l): out.append((l.buffer(.13,cap_style='flat'),np.array(a.coords[0]),(np.array(b.coords[0])-np.array(a.coords[0]))/l.length))
    return out


STROKES = None
def paint(plan,name,v,t,y0,ys,x0,z0):
    global STROKES
    if STROKES is None:
        q = strokes(plan); STROKES = (q,STRtree([a[0] for a in q]))
    q,tree = STROKES
    f = W/'paint'/name
    P,T,py,_ = read_mesh(f)
    sheet = Sheet()
    if len(T):
        X = np.stack([P['x']/Q+x0,P['z']/Q+z0],1)[T]
        c = X.mean(1); keep = ~shapely.contains_xy(plan.hard,c[:,0],c[:,1])
        if keep.any(): sheet.add(X[keep],(py+P['y']*ys)[T[keep]],*[P[n][T[keep]].astype(float) for n in ('s','ao','nx','nz','u','w')])
    road = np.isin(v['s'][t[:,0]],[1]) 
    A = np.stack([v['x']/Q+x0,v['z']/Q+z0],1)[t[road]]; H = (y0+v['y']*ys)[t[road]]
    if len(A):
        tri = shapely.polygons(np.concatenate([A,A[:,:1]],1))
        for k,s in tree.query(tri,predicate='intersects').T:
            quad,org,d = q[s]
            g = quad.intersection(tri[k])
            if g.geom_type!='Polygon' or g.area<1e-3: continue
            E = triangles(g); a,b,c = A[k]
            det = (b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
            w1 = ((E[...,0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(E[...,1]-a[1]))/det
            w2 = ((b[0]-a[0])*(E[...,1]-a[1])-(E[...,0]-a[0])*(b[1]-a[1]))/det
            y = H[k][0]*(1-w1-w2)+H[k][1]*w1+H[k][2]*w2+.006
            o = np.ones(E.shape[:2])
            sheet.add(E,y,o,o*255,o*0,o*0,((E-org)@d*16).clip(0,255),o*(68+int(s*37)%68))
    if not sheet.rows: return
    uv,ut,uy = sheet.mesh(x0,z0,ys)
    write_mesh(f,uv,ut,uy,ys)


# ---- the pond
def pond():
    """Bed in the heights, level and outline for the water; a pond of that name that is there already is replaced."""
    name = LAY['pond']['name']
    path = W/'water.json'; old = json.loads(path.read_text())
    ring = [[round(x,2),round(z,2)] for x,z in POND.buffer(-SHORE*.2).exterior.coords[:-1]]
    now = [q for q in old if q['name']!=name]+[dict(name=name,y=LEVEL,rings=[ring])]
    if now!=old: path.write_text(json.dumps(now,separators=(',',':'),ensure_ascii=False))
    path = W/'height.json'; m = json.loads(path.read_text())
    x0,z0,x1,z1 = [round(v,2) for v in POND.bounds]
    boxes = [q for q in m['waters'] if q[4]!=LEVEL]+[[x0,z0,x1,z1,LEVEL]]
    if boxes!=m['waters']: m['waters'] = boxes; path.write_text(json.dumps(m,separators=(',',':')))
    h = np.frombuffer(unzip(W/'height.bin'),'<i2').reshape(m['nz'],m['nx']).copy()
    X,Z = np.meshgrid(m['x0']+4*np.arange(m['nx']),m['z0']+4*np.arange(m['nz']))
    n = np.rint(hollow(X,Z,h/100.)*100).astype('<i2')
    if (n!=h).any(): (W/'height.bin').write_bytes(n.tobytes()); print('pond:',int((n!=h).sum()),'heights lowered')


# ---- the lead
def lead(g):
    path = W/'decks.json'
    decks = json.loads(path.read_text())
    d = next(q for q in decks if q['name']=='Miyapur depot lead')
    p = np.array(d['pts'])
    t = np.r_[0,np.cumsum(np.hypot(*np.diff(p[:,[0,2]],axis=0).T))]
    main = np.array(decks[0]['pts'])
    y0 = float(np.interp(p[0,0],main[:,0],main[:,1]))
    y = depot.profile(t,y0,float(g.at(p[-1,0],p[-1,2])))
    d['pts'] = [[a,round(float(h),3),c] for (a,_,c),h in zip(d['pts'],y)]
    path.write_text(json.dumps(decks,separators=(',',':')))
    curve = depot.runout(p[-1,[0,2]],float(y[-1]),g.at)
    (depot.DIR/'curve.json').write_text('[\n  '+',\n  '.join(json.dumps(r,separators=(',',':')) for r in curve)+'\n]\n')
    print('lead: deck',y0,'->',round(float(y[-1]),2),'on ground',round(float(g.at(p[-1,0],p[-1,2])),2))


# ---- buildings
def buildings(plan):
    """Outlines from the open data set that no picture shows: on the depot's own
    land, in the bus and car park and in the scrub north of the highway."""
    path = W/'buildings/all.json'
    houses = json.loads(path.read_text())
    empty = Polygon([(735,-528),(748,-236),(1015,-233),(1262,-232),(1240,-345),(1226,-560),(1222,-640),(1150,-648),(1042,-690),(945,-690),(950,-528)]).union(plan.yard)
    # In the substation only the low white house is real; the shed before the station is drawn with it.
    sub = Polygon(LAY['substation']['land'])
    def false(b):
        c = Polygon(b['p']).buffer(0).centroid
        return empty.contains(c) or b['id']=='v24984ab11a' or sub.contains(c) and b['id']!='v7175704dea'
    gone = [b for b in houses if not b.get('lm') and false(b)]
    # One-storey huts under sheets west of the scrub; the data set has houses of two to eight floors there, most of them guessed.
    # Their sheets are white, grey and, more often toward the scrub, blue (m10.png, m24.png): palettes 1 and 0 of the tin shed.
    low = tinted = 0
    for b in houses:
        if b.get('lm') or not HUTS.contains(c:=Polygon(b['p']).buffer(0).centroid): continue
        if b['style']=='tin_shed' or b.get('lv',1)>1 or b['h']>4.6:
            col = 0 if b['seed']%100<(45 if c.x>680 else 15) else 1
            if b['style']!='tin_shed' or b.get('col')!=col: tinted += 1
            b['col'] = col
        if b['h']<=3.4 and b.get('lv',1)<2: continue
        if b.get('lv',1)>1 or b['h']>4.6: b['use'],b['style'] = 'shed','tin_shed'
        b['lv'] = 1; b['h'] = round(2.7+(b['seed']%8)*.1,1); low += 1
    if low: print('huts made low:',low)
    if not gone and not low and not tinted: return False
    ids = {b['id'] for b in gone}
    path.write_text(json.dumps([b for b in houses if b['id'] not in ids],separators=(',',':'),ensure_ascii=False))
    print('buildings: taken away',len(gone),'of',len(houses))
    return True


def little_maps():
    houses = json.loads((W/'buildings/all.json').read_text())
    outlines = [b['p'] for b in houses if 2<len(b['p'])<256]
    buf = bytearray(struct.pack('<H',len(outlines)))
    for p in outlines:
        buf.extend(struct.pack('<B',len(p)))
        buf.extend(np.round(np.asarray(p)*8).astype('<i2').tobytes())
    (W.parent/'footprints.bin').write_bytes(gzip.compress(bytes(buf),9,mtime=0))
    subprocess.run(['node','tools/intro-map.mjs','--miyapur'],cwd=ROOT,check=True,stdout=subprocess.DEVNULL)


def footway():
    """The mapped way to the north-west stair runs through its covered landing: lead it round the open end."""
    path = W/'roads.json'; text = path.read_text()
    old = [(1105.1,-200.1),(1101.2,-195.6),(1097.3,-191.1)]; new = [(1102.5,-199.6),(1096,-196.2),(1091.9,-192)]
    d = json.loads(text)
    for e in d['edges']:
        if e['cls']!='foot' or len(e['pts'])!=5 or any(abs(q[0]-a)>.2 or abs(q[2]-b)>.2 for q,(a,b) in zip(e['pts'][1:4],old)): continue
        for q,(a,b) in zip(e['pts'][1:4],new): q[0],q[2] = a,b
        path.write_text(json.dumps(d,separators=(',',':'),ensure_ascii=False)); print('footway led round the north-west stair')


# ---- plants
class Plants:
    KINDS = {m[2]:(int(m[1]),float(m[3])) for m in re.finditer(r"\{ id: (\d+), key: '(\w+)', h: ([\d.]+)",Path(ROOT,'src/core/kinds.ts').read_text())}
    def __init__(self):
        b = self.raw = unzip(W/'scatter/plants_all.bin')
        n, = struct.unpack_from('<I',b,4)
        self.x0,self.z0,w,h = struct.unpack_from('<4f',b,8)
        self.nx,self.nz = round(w/32),round(h/32)
        cells = self.nx*self.nz
        cnt = np.frombuffer(b,'<u2',cells,24); B = 24+2*cells
        P = [np.frombuffer(b,np.uint8,n,B+k*n) for k in range(7)]
        c = np.repeat(np.arange(cells),cnt)
        self.x = self.x0+(c%self.nx)*32+(P[0]+.5)/8; self.z = self.z0+(c//self.nx)*32+(P[1]+.5)/8
        d = P[2].astype(int)|P[3].astype(int)<<8
        self.y = np.cumsum(np.where(d&1,-((d+1)>>1),d>>1))
        self.k,self.t,self.s = P[4].astype(int),P[5].astype(int),P[6].astype(int)
        self.green = np.frombuffer(b,np.uint8,288*320,B+7*n).reshape(320,288)
        self.tail = b[B+7*n:]
    def cover(self,x,z):
        i = np.clip(np.rint((np.asarray(x)+2296)/16).astype(int),0,287); j = np.clip(np.rint((np.asarray(z)+2552)/16).astype(int),0,319)
        return self.green[j,i]/255.
    def write(self,x,z,y,k,t,s):
        x = self.x0+(np.floor((x-self.x0)*8+1e-6)+.5)/8; z = self.z0+(np.floor((z-self.z0)*8+1e-6)+.5)/8
        i = ((x-self.x0)//32).astype(int).clip(0,self.nx-1); j = ((z-self.z0)//32).astype(int).clip(0,self.nz-1)
        tall = np.array([0]+[v[1] for v in sorted(self.KINDS.values())])[k]*(s&127)
        o = np.lexsort((t,s,y,k,z,x,-tall,j*self.nx+i))
        x,z,y,k,t,s,i,j = [a[o] for a in (x,z,y,k,t,s,i,j)]
        d = np.diff(y,prepend=0); d = np.where(d<0,-2*d-1,2*d).astype(np.uint32)
        u8 = lambda a: np.asarray(a).astype(np.uint8).tobytes()
        raw = self.raw[:4]+struct.pack('<I',len(x))+self.raw[8:24]+np.bincount(j*self.nx+i,minlength=self.nx*self.nz).astype('<u2').tobytes()
        raw += u8(((x-self.x0-i*32)*8).clip(0,255))+u8(((z-self.z0-j*32)*8).clip(0,255))+u8(d&255)+u8(d>>8)+u8(k)+u8(t)+u8(s)+self.tail
        (W/'scatter/plants_all.bin').write_bytes(raw)


def ragged(x,z):
    """Moves a place a little to and fro, so that a grove measured as a rectangle has no straight edge."""
    return x+9*np.sin(z*.09)+5*np.sin(z*.23+1),z+8*np.sin(x*.08+2)+5*np.sin(x*.21)


def structures():
    """What stands on the land, so that nothing grows through it."""
    L = LAY; R = depot.rect
    out = [R(a-1,c+1,min(b,d)-3,max(b,d)+3) for a,b,c,d in L['tables']]
    out += [R(a-1,b+1,c-1,d+1) for a,b,c,d,*_ in L['girders']]
    out += [R(a-2,b+2,c-2,d+2) for a,b,c,d in depot.SITE['sheds']]
    out += [LineString(r['p']).buffer(r['w']/2+1.2) for r in L['roads']]
    out += [LineString(t['p']).buffer(3.4) for t in depot.TRACKS]
    out += [LineString(w).buffer(1.3) for w in L['walls']]
    out += [box(x0,z0,x1,z1).buffer(1) for x0,x1,z0,z1,*_ in L['plinths']]
    out += [Polygon(p) for p in L['bare']]+[POND]
    out += [Polygon(p).buffer(1.5) for p in L['substation']['gravel']]+[LineString(w).buffer(1.2) for w in L['substation']['walls']]
    return unary_union(out)


def plants(plan,P,g,surface):
    rng = np.random.default_rng(20261228)
    keepers = np.isin(P.k,[P.KINDS[n][0] for n in ('reeds','hyacinth')])
    station = station_arms()
    trees = unary_union([Point(x,z).buffer(3.6,quad_segs=3) for _,x,z,_ in STATION_TREES]+[Polygon([(1046,-188.8),(1096,-188.8),(1096,-184),(1046,-184)])]+[Point(p).buffer(1) for p in NO_TREE])
    area = unary_union([plan.wild,plan.yard,plan.sub,Polygon([(1050,-216),(1262,-212),(1262,-262),(1050,-262)])])
    shapely.prepare(area); shapely.prepare(station); shapely.prepare(trees)
    drop = shapely.contains_xy(area,P.x,P.z)&~keepers | shapely.contains_xy(POND,P.x,P.z) | shapely.contains_xy(station,P.x,P.z) | shapely.contains_xy(trees,P.x,P.z)
    keep = ~drop
    rows = []
    class G:
        def plant(self,name,x,z,scale,h=None,hand=False): rows.append((name,x,z,scale))
    depot.plants(G())
    solid = structures().union(unary_union([l.buffer(w/2+.9) for l,w in plan.rideable if l.distance(area)<3])).union(station)
    # Trees by the station that the pictures show: north verge, south forecourt.
    for name,x,z,s in STATION_TREES: rows.append((name,x,z,s))
    n0 = len(rows)
    xs,zs = np.meshgrid(np.arange(402,1560,4.),np.arange(-1022,-214,4.))
    xs = (xs+rng.uniform(-1.8,1.8,xs.shape)).ravel(); zs = (zs+rng.uniform(-1.8,1.8,zs.shape)).ravel()
    inside = shapely.contains_xy(area,xs,zs); yard = shapely.contains_xy(plan.yard,xs,zs)
    cover = P.cover(xs,zs)
    rate = np.full(len(xs),.2); rx,rz = ragged(xs,zs)
    for x0,x1,z0,z1,q in reversed(LAY['groves']): rate[(rx>=x0)&(rx<x1)&(rz>=z0)&(rz<z1)] = q
    # Clumps: a slow noise gathers the trees, the satellite's green weights them.
    clump = np.sin(xs*.071+2.1*np.sin(zs*.043))+np.sin(zs*.083+1.7*np.sin(xs*.037+1))
    rate = rate*(.45+1.1*np.clip(cover/.55,0,1.3))*np.where(clump>0,1.5,.55)
    rate[yard] = .012
    rate[shapely.contains_xy(HUTS,xs,zs)] = .035
    north = (zs>-262)&(zs<-208)&(xs>1050)&(xs<1262); rate[north] = .3
    rate[shapely.contains_xy(plan.sub,xs,zs)] = .07
    hit = np.flatnonzero(inside&(rng.random(len(xs))<rate))
    r = rng.random(len(hit)); q = rng.uniform(0,1,len(hit))
    for i,a,b in zip(hit,r,q):
        if yard[i]: name,s = ('lantana',.7+.5*b) if a<.8 else ('prosopis',.4+.3*b)
        elif a<.34: name,s = 'prosopis',.4+.5*b
        elif a<.42: name,s = 'neem',.3+.3*b
        elif a<.47: name,s = 'pongamia',.35+.25*b
        elif a<.9: name,s = 'lantana',.8+.9*b
        else: name,s = 'castor',.7+.5*b
        rows.append((name,xs[i],zs[i],s))
    x = np.array([a[1] for a in rows]); z = np.array([a[2] for a in rows])
    shapely.prepare(solid)
    free = ~shapely.contains_xy(solid,x,z)
    bed = np.array([a[0] in ('foxtail','duranta') for a in rows])
    sf = np.array([surface(a,b) for a,b in zip(x,z)])
    free &= np.isin(sf,[SID[k] for k in ('soil','scrub','grass','plot','plaza','ballast','path','shoulder')])
    free |= bed
    # Only where a second run clears first.
    cleared = unary_union([area,station,trees]).buffer(-.2); shapely.prepare(cleared)
    free &= (z>-1023)&shapely.contains_xy(cleared,x,z)
    rows = [a for a,f in zip(rows,free) if f]; x,z = x[free],z[free]
    y = np.rint((g.at(x,z)+[.17 if a[0]=='duranta' else 0 for a in rows])*50).astype(int)
    # Weeds on the pond: thick on its south-east side and in islands, reeds along the west bank.
    px,pz = np.meshgrid(np.arange(610,730,1.9),np.arange(-524,-402,1.9)); px = (px+rng.uniform(-.8,.8,px.shape)).ravel(); pz = (pz+rng.uniform(-.8,.8,pz.shape)).ravel()
    d = np.where(shapely.contains_xy(POND,px,pz),shapely.distance(POND.exterior,shapely.points(px,pz)),0)
    n_ = np.sin(px*.13+np.sin(pz*.09)*1.7)+np.sin(pz*.15+1.3*np.sin(px*.07))+(px-665)/60
    for a,b,q,w in zip(px,pz,d,n_):
        if q>3 and w>.75 and rng.random()<.8: rows.append(('hyacinth',a,b,rng.uniform(.9,1.4))); y = np.r_[y,round(LEVEL*50)]
        elif 1.6<q<9 and a<635 and rng.random()<.35: rows.append(('reeds',a,b,rng.uniform(.6,1))); y = np.r_[y,round((LEVEL-.35)*50)]
    x = np.array([a[1] for a in rows]); z = np.array([a[2] for a in rows])
    k = np.array([P.KINDS[a[0]][0] for a in rows]); s = np.rint(np.array([a[3] for a in rows])*25).clip(1,127).astype(int)
    s = np.where(rng.random(len(s))<.16,s|128,s)
    t = rng.integers(0,16,len(s))*16
    P.write(np.r_[P.x[keep],x],np.r_[P.z[keep],z],np.r_[P.y[keep],y],np.r_[P.k[keep],k],np.r_[P.t[keep],t],np.r_[P.s[keep],s])
    print('plants:',drop.sum(),'taken away,',len(rows),'planted, now',keep.sum()+len(rows))


# Station frame: s to the east from the middle of the platforms, v to the south.
A,B = np.array([1099.72,-170.47]),np.array([1241.12,-169.4])
E_ = (B-A)/np.hypot(*(B-A)); N_ = np.array([-E_[1],E_[0]])
def at_station(s,v): return tuple((A+B)/2+E_*s+N_*v)
def station_arms():
    out = []
    for s0,s1,k in [(-72,-21,1),(21,70.5,1),(-78,-21,-1),(21,75.5,-1)]:
        out.append(Polygon([at_station(s0,k*9),at_station(s1,k*9),at_station(s1,k*23.4),at_station(s0,k*23.4)]).buffer(0))
    return unary_union(out)
# Middle of each crown at the ground (+-3 m), from m7.png, m8.png and m9.png: the
# lean of a crown 5 to 8 m up is taken off. World x, z; kinds and sizes by eye.
STATION_TREES = [
    ('neem',1126,-145.4,.85),('pongamia',1133,-145,.8),('neem',1143,-145.6,.9),('pongamia',1151,-148.5,.75),('raintree',1163,-148,.62),('pongamia',1171,-147.5,.7),('neem',1184,-148.5,.8),('pongamia',1215,-145.2,.85),('neem',1224,-145,.8),('pongamia',1233,-145.4,.6),('neem',1254,-148.5,.75),('pongamia',1262,-149,.6),
    ('pongamia',1104,-145,.65),('neem',1112,-144.6,.6),('raintree',1141,-124,.6),('neem',1134,-119,.8),('pongamia',1213,-128.3,.8),('neem',1206,-127,.8),('pongamia',1148,-128,.7),
    ('neem',1062,-210.5,.6),('pongamia',1071,-211,.7),('neem',1080,-211.4,.75),('pongamia',1092,-211.6,.65),('neem',1103,-211,.7),('pongamia',1112,-210.6,.7),('neem',1127,-210.4,.8),('pongamia',1136,-209.6,.75),('raintree',1146,-209.4,.5),('neem',1156,-209.6,.8),('pongamia',1167,-210,.7),('neem',1178,-210.5,.75),('pongamia',1190,-211,.8),('neem',1200,-211.6,.7),('raintree',1211,-212,.5),('neem',1222,-211.5,.8),('pongamia',1232,-210.6,.7),
    ('neem',1152,-196,.7),('pongamia',1164,-197,.65),('neem',1175,-196.4,.7),('pongamia',1083,-195.6,.6),
    ('neem',1172,-241,.6),('pongamia',1180,-246,.55),('neem',1187,-251,.6),('pongamia',1194,-258,.55),('neem',1201,-266,.6),('pongamia',1206,-274,.55),
    ('raintree',1243,-219,.6),('neem',1240,-229,.8),('neem',1251,-212,.8),('raintree',1257,-222,.62),('neem',1254,-232,.8),('pongamia',1263,-213,.75),('neem',1263,-229,.7),
    ('raintree',1284,-216,.62),('neem',1281,-226,.8),('neem',1291,-208,.85),('raintree',1295,-219,.6),('neem',1303,-211,.8),('pongamia',1301,-227,.75),('neem',1311,-221,.8),('neem',1281,-249,.75),('pongamia',1282,-259,.7),('neem',1281,-270,.7),
    ('neem',1292,-231,.7),('pongamia',1303,-237,.7),('neem',1313,-241,.8),('pongamia',1323,-245,.75),('neem',1333,-249,.8),('raintree',1343,-253,.55),('neem',1353,-257,.7),
    ('neem',1266,-962,.8),('raintree',1272,-951,.6),('neem',1281,-946,.8),('neem',1262,-944,.8),('pongamia',1285,-962,.7),('neem',1264,-893,.7),('pongamia',1271,-886,.7),('neem',1262,-878,.7),('neem',1335,-786,.7),
    ('foxtail',1052,-187.11,0.75),('foxtail',1059,-187.05,0.8),('foxtail',1066,-187.0,0.75),('foxtail',1073,-186.95,0.85),('foxtail',1080,-186.89,0.8),('foxtail',1087,-186.84,0.75)]
# Bougainvillea along the south footpath east of the station (metro-cw.png).
STATION_TREES += [(('bougpink','bougpink','bougwhite','lantana')[i*7%4],1251.5+i*1.7,-153.4-(i%3)*.4,(1.05,.85,1.15)[i%3]) for i in range(30)]

# Leaves of the marigold bed behind the brown railing; the heads are drawn by the station (faces.ts).
STATION_TREES += [('duranta',1046.7+i*.42,-187.01+i*.0032-(i*7%5)*.03,(.32,.36,.28,.32)[i%4]) for i in range(108)]
# Two trees of the first bake on the small park and before it: m7.png shows lawn and a path of slabs there.
NO_TREE = [(1067.7,-191.4),(1064.4,-198.6)]


def main():
    global HEIGHTS
    g = HEIGHTS = Heights()
    P = Plants()
    zone = np.random.default_rng(77).random((200,300))
    def greens(x,z):
        a,b = ragged(x,z)
        # The groves are measured as rectangles; each one fades out over about 40 m, or its straight edge shows from the air.
        soft = lambda v,lo,hi: 1/(1+np.exp(-(v-lo)/11))*1/(1+np.exp(-(hi-v)/11))
        near = [(soft(a,x0,x1)*soft(b,z0,z1),q) for x0,x1,z0,z1,q in LAY['groves']]
        rate = .2+sum(w*(q-.2) for w,q in near)/max(1,sum(w for w,_ in near))
        n = zone[int((z+1100)//8)%200,int(x//8)%300]*.35+.33*(np.sin(x*.05+np.sin(z*.031)*2)+np.sin(z*.057+x*.013))
        return .32+rate*.75+float(P.cover(x,z))*.35+n*.5
    plan = Plan(greens)
    plan.hard = unary_union([p for _,p,_,s in plan.items if not s])
    lead(g); pond()
    tiles = ground(plan,g)
    print(len(tiles),'ground tiles changed')
    cache = {}
    def surface(x,z):
        i,j = int(x//TILE),int(z//TILE)
        if (i,j) not in cache: cache[i,j] = np.frombuffer(unzip(W/f'surf/t_{i}_{j}.bin'),np.uint8).reshape(1024,1024)
        return cache[i,j][int((z-j*TILE)*4),int((x-i*TILE)*4)]
    plants(plan,P,Heights(),surface)   # read again: the pond is in them now
    footway()
    if buildings(plan): little_maps()
    if tiles:
        subprocess.run([sys.executable,'src/ground/bake/far_bake.py','overview'],cwd=ROOT,check=True)
        from PIL import Image
        with Image.open(W/'far/overview.webp') as img:
            img.resize((img.width//2,img.height//2),Image.Resampling.LANCZOS).save(W/'far/overview.s.webp',quality=72,method=6)
    from bake_ground import manifest
    manifest()


if __name__=='__main__': main()
