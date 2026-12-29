"""Calvary Temple's campus as pictures of December 2026 show it: paved forecourt and court, lawn strips, the round garden of bare earth, its lanes.

Lanes, garden and halls are mapped in OpenStreetMap; the paving, lawn strips and planting between them were placed with the solved pictures, see
docs/research/landmarks/calvary.json. Local metres: u towards Water Works Road, v to the south-south-west.
"""
import json
import math
from pathlib import Path
import numpy as np
from shapely import Polygon, LineString, box
from shapely.affinity import rotate, translate

from geo import ROOT, load_osm, way_xz

SITE = json.loads(Path(ROOT,'src/districts/miyapur/landmarks/calvary/site.json').read_text())
A = SITE['angle']*math.pi/180
C,D = math.cos(A), math.sin(A)
X,Z = SITE['at']

# Buildings the model stands in for; heights as solved from the pictures, above the ground beside them.
DRAWN = {'w844903211','w844903212','w844903210','w416973471','w416973476','w416973451',
         'w872925495','w872925496','w872925497','w357768305','vdae6a2815e'}
HEIGHTS = {'w844903211':11.3,'w844903212':11.4,'w357768305':8.8}
# Small shapes of the open footprint sets where the pictures show lawn, gates, kiosks, open earth or the hall's own roof.
GONE = {'va8a04ad63e','v5c2c9b47a8','ve44c9bde0e','vd64aa52ae5','v3328068bef','v3f7bb4a075','v7c324811e7','v0b352bdbfd',
        'v191e3a92c0','v7c767cf67f','vf7fcd822df','vc4f9af3034','vf9041f2469','v92f2cffcb6'}
CARRIAGEWAYS, LANE, GARDEN = (824843053,824843054), 824843052, 844903768


def world(u,v):
    return X + u*C - v*D, Z + u*D + v*C


def local(x,z):
    return (x-X)*C+(z-Z)*D,(z-Z)*C-(x-X)*D


def grade(x,z,h):
    m = (abs(x-X)<170) & (abs(z-Z)<165)
    u,v = local(x[m],z[m])
    dist = np.maximum(abs(u)-60,abs(v+15)-56)
    q = np.clip(dist/44,0,1)
    h[m] = q*h[m] + (1-q)*25.48


def reserved(x,z):
    if abs(x-X)>190 or abs(z-Z)>170: return False
    u,v = local(x,z)
    return -78<u<103 and -79.5<v<128


def free(b):
    if b['id'] in GONE: return False
    if b['src']=='osm': return True
    p=b['poly'].representative_point()
    return not reserved(p.x,p.y)


def at(shape):
    return translate(rotate(shape,SITE['angle'],(0,0)),X,Z)


def grounds(layer):
    ways = {w['id']: w for w in load_osm('roads')+load_osm('land')}
    for i in CARRIAGEWAYS: layer('asphalt',LineString(way_xz(ways[i])).buffer(3.3,quad_segs=3))
    layer('asphalt_old',LineString(way_xz(ways[LANE])).buffer(2.9,quad_segs=3))
    # Lawns in front of the two road walls, beside the balcony and as a strip along the south side.
    for a,b,c,d in ((76.1,78.6,-18.4,1.6),(77.9,80.6,-58.8,-46)): layer('grass',at(box(a,c,b,d)))
    for q in ((-6,9.9,19.4,11.3),(-43.4,9.4,-24.7,10.8)): layer('grass',at(box(*q)))
    # Two carriageways share a planted strip; a brick walk runs in front of the arcade.
    layer('grass',at(Polygon([(89.6,-54),(91.8,-54),(86.9,48),(84.6,48)])))
    layer('footpath',at(Polygon([(100,-56),(103.2,-56),(101.6,88),(96.4,88)])))
    layer('soil',Polygon(way_xz(ways[GARDEN])).buffer(0))
    # The car park west of the garden, and the paving of the forecourt, court and north lane.
    layer('asphalt_old',at(Polygon([(-71,31),(-56.6,31),(-56.6,45),(-34,45),(-34,60),(-43,64),(-43,86),(-27,114),(-20,128),(-56,128)])))
    layer('plaza',Polygon([world(*q) for q in SITE['rail'][:-3]]+[world(56,62),world(56,46),world(-56.6,44)]))
    # Open red earth north and west of the wall, where people park.
    layer('soil',at(box(-150,-120,74,-79.6)))
    layer('soil',at(box(-150,-80,-76,-7)))


def plants(g):
    # The palms that can be told apart in the pictures.
    for u,v,k in [(69.8,-.1,'royalpalm'),(78.4,-66.4,'foxtail'),(76.2,-66,'foxtail'),(80.5,-78,'neem')]:
        g.plant(k,*world(u,v),.85,hand=True)
    # Low shrubs in the beds under the long planters and beside the lawns.
    for i in range(9):
        for v in (6-i*2.1,-72+i*2.1): g.plant('ixora' if i%3 else 'duranta',*world(56.9,v),.6,hand=True)
    # Hedge and young trees round the garden.
    ring = Polygon([local(*p) for p in way_xz(next(w for w in load_osm('land') if w['id']==GARDEN))]).buffer(-1.2).exterior
    for i in range(int(ring.length/2.2)):
        p = ring.interpolate(i*2.2)
        g.plant('duranta' if i%7 else 'frangipani',*world(p.x,p.y),.9,hand=True)
