"""Matrusri Park beside MDAV: a bare playground of red earth.

The boundary is from OSM. A picture from above (aerial pictures, December 2026)
shows no lawn, no paths, no beds and no benches, only trees along the edges.
All dimensions in metres, using the same local frame as the 3D wall.
"""
import math
import json
from pathlib import Path

from shapely import Point, box
from shapely.affinity import rotate, scale, translate

from geo import ROOT

SITE = json.loads(Path(ROOT,'src/districts/miyapur/landmarks/matrusri-park/site.json').read_text())
CX, CZ = SITE['origin']

# Trees seen along the edges, read off that picture to about three metres. The kinds are a
# guess: broad dark crowns by the road, thin ones by the northern lane, a row in the west.
TREES = [('raintree',48.6,5.4,.95), ('neem',48.4,-24,.8), ('neem',41.5,-26,.85),
         ('pongamia',27.8,-27,.55), ('gulmohar',17.9,-26,.85), ('gulmohar',10,-24,.9), ('neem',-3,-25,.85),
         ('pongamia',-28.6,15.2,.4), ('neem',-47,29,.95), ('neem',-47.5,20,.95),
         ('neem',-48,13.6,1), ('neem',-48.3,1.7,1), ('neem',-48,-9,.9)]


def local(p):
    return translate(rotate(p, SITE['angle'], (0,0)), CX, CZ)


def world(u,v):
    a = math.radians(SITE['angle'])
    return CX+u*math.cos(a)-v*math.sin(a), CZ+u*math.sin(a)+v*math.cos(a)


def trees():
    """(kind, x, z, scale) for plants.py."""
    return [(name,*world(u,v),s) for name,u,v,s in TREES]


def walks():
    """Rounds that people walk on the bare ground. Nothing is paved."""
    a, b = SITE['half']
    loop = box(8-a,8-b,a-8,b-8).buffer(4.5,quad_segs=5).exterior
    x, z = SITE['field']
    rx, rz = SITE['radius']
    track = scale(Point(x,z).buffer(1,quad_segs=14),rx+2.15,rz+2.15).exterior
    return local(loop), local(track)


def grounds(layer):
    a, b = SITE['half']
    layer('soil',local(box(-a,-b,a,b)))


def crowd_paths():
    return [[1.03 if i==0 else .87]+[round(f,2) for xy in p.coords for f in xy]
            for i,p in enumerate(walks())]
