"""Miyapur Cheruvu and Patel Cheruvu as the pictures show them (aerial pictures, December 2026), on the outlines of OpenStreetMap.

Miyapur Cheruvu is a dug-out basin, dry in the picture and tagged intermittent on the map: an earth path runs round the crest, the western bank is faced
with stone, and an immersion tank with blue steps stands at its south-western edge. Patel Cheruvu is overgrown from bank to bank, with islands of earth.
guess: the season of the game is just after the monsoon, so the deepest part of the basin and one corner of the marsh hold some water.
"""
import functools
import json
import math
from pathlib import Path

import numpy as np
import shapely
from scipy.ndimage import gaussian_filter
from shapely import Point, Polygon
from shapely.affinity import scale, translate
from geo import ROOT, load

SITES = json.loads(Path(ROOT, 'src/districts/miyapur/landmarks/lakes/sites.json').read_text())
BY_WAY = {s['way']: s for s in SITES.values()}
MIYAPUR, PATEL = SITES['miyapur-cheruvu'], SITES['patel']
TANK = MIYAPUR['tank']
PAVING, STEPS, RAMP = (Polygon(TANK[k]) for k in ('paving', 'steps', 'ramp'))
APRON = Polygon([(-449,-516.1),(-448.5,-551),(-456.6,-551),(-456.6,-511),(-441,-511)])
PAVED = PAVING.union(APRON).buffer(2, join_style='mitre').buffer(-2, join_style='mitre')
CREST = 1.2, 4.6    # the earth path: metres outside the outline


def blob(rows):
    return shapely.union_all([translate(scale(Point(0, 0).buffer(1, quad_segs=12), a, b), x, z) for x, z, a, b in rows])


def noise(shape, seed, sigma):
    a = gaussian_filter(np.random.default_rng(seed).standard_normal(shape), sigma)
    return a / a.std()


def bed(way, p, x, z, d, y):
    """Heights of the bank and the bed, d metres from the outline (negative inside), and the water that is left."""
    s = BY_WAY[way]
    pool = blob(s['pool']).intersection(p.buffer(-9)).simplify(.4)
    level = round(y - s['floor'] + .05 - s.get('sunk', 0), 2)
    h = np.where(d > 0, np.minimum(.135*d, s['rim']), -np.minimum(-s['slope']*d, s['floor']))
    rough = noise(x.shape, way % 9973, 2.2)
    flat = np.clip((-d-5)/8, 0, 1)
    h = h + flat * .1 * np.clip(rough, -2, 2)
    q = shapely.points(x, z)
    for a, b, r in s.get('pits', []):
        k = np.hypot(x-a, z-b)/r
        h = h - 1.05*np.exp(-(k/.62)**4) + .55*np.exp(-((k-1)/.24)**2)
    for ring in s.get('islands', []):
        e = shapely.distance(q, Polygon(ring))
        i = shapely.distance(q, Polygon(ring).exterior) * (e == 0)
        h = h + np.where(e > 0, .75*np.exp(-(e/2.6)**2), np.minimum(.75+.16*i, 1.35)) * (d < 0)
    e = shapely.distance(q, pool)
    deep = shapely.distance(q, pool.exterior) * (e == 0)
    # Open water lies in a shallow bowl: the bed comes down to it over some ten metres and nowhere else is it as low as the water.
    bowl = np.where(e < 60, np.clip(h, level-y+.06, np.maximum(level-y+.06+.09*e, level-y+.06)), h)
    h = np.where(e > 0, np.where(d < -1, bowl, h), level-y-.05-np.minimum(.11*deep, .8))
    if s is MIYAPUR:
        e = shapely.distance(q, PAVED)
        w = np.clip((e-1.5)/4, 0, 1)
        h = h*w + s['rim']*(1-w)
        i = shapely.distance(q, STEPS.exterior) * shapely.contains(STEPS, q)
        # The heights are 4 m apart, the steps are drawn by the landmark: the ground keeps below them, but close under the ramp and the floor.
        under = np.interp(i, [0, 2.5, 6, TANK['run']], [.3, .55, .5, .05])
        under = np.where(shapely.distance(q, RAMP) < .4, .03, under)
        h = h - np.where(i > 0, np.minimum(i*TANK['deep']/TANK['run'], TANK['deep']) + under, 0)
    return h, dict(poly=pool, name=s['name'], osm=way, y=level)


def grounds(layer, basins):
    for b in basins:
        p, s = b['poly'], BY_WAY[b['osm']]
        if s is MIYAPUR:
            layer('plaza', PAVED)
            layer('dirt', p.buffer(-7.5, quad_segs=3))
            layer('soil', p.buffer(CREST[0]))
            layer('shoulder', p.buffer(CREST[1], quad_segs=3))
            layer('scrub', p.buffer(8.4, quad_segs=3))
        else:
            for ring in s['islands']: layer('soil', Polygon(ring).buffer(1.5))
            layer('grass', p.buffer(-3, quad_segs=3))
            layer('soil', p.buffer(1.4, quad_segs=3))
            layer('scrub', p.buffer(9, quad_segs=3))


@functools.cache
def bare():
    """Where nothing grows by itself: the basin with its path, and the marsh with its islands. The pictures show no tree in either."""
    out = shapely.union_all([b['poly'].buffer(CREST[1] if b['osm'] == MIYAPUR['way'] else 1) for b in load('level')['basins']])
    shapely.prepare(out)
    return out


def reserved(x, z):
    q = Point(x, z)
    return bare().contains(q) or PAVED.buffer(.8).contains(q) or q.distance(Point(TANK['kiosk'])) < 2.6


def plants(g):
    rng = np.random.default_rng(4471)
    for b in g.level['basins']:
        p, s = b['poly'], BY_WAY[b['osm']]
        x0, z0, x1, z1 = p.bounds
        if s is PATEL:
            # Closed green with darker beds: floating plants everywhere, taller reeds in patches and along the banks.
            for x in np.arange(x0, x1, 4.2):
                for z in np.arange(z0, z1, 4.2):
                    u, v = x+rng.uniform(-1.9, 1.9), z+rng.uniform(-1.9, 1.9)
                    if not p.contains(Point(u, v)) or g.surface(u, v) != 16: continue
                    k = math.sin(u*.043+1.3)*math.sin(v*.057)+.5*math.sin(u*.11-v*.09)
                    tall = k > .55 or k > .1 and rng.random() < .2
                    if not tall and rng.random() < .3: continue
                    g.plant('reeds' if tall else 'hyacinth', u, v, rng.uniform(.45, .85) if tall else rng.uniform(.9, 1.7), hand=True)
        else:
            # A thin growth of weeds on the bed and the bank.
            for _ in range(700):
                u, v = rng.uniform(x0, x1), rng.uniform(z0, z1)
                if p.contains(Point(u, v)) and g.surface(u, v) in (14, 15): g.plant(rng.choice(['lantana', 'lantana', 'castor', 'reeds']), u, v, rng.uniform(.25, .5), hand=True)
        line = p.buffer(6.6 if s is MIYAPUR else 5).exterior
        for t in np.arange(0, line.length, 6.4):
            q = line.interpolate(t+rng.uniform(-1.6, 1.6))
            g.plant(rng.choice(['neem', 'pongamia', 'prosopis', 'lantana', 'castor', 'conocarpus']), q.x+rng.uniform(-.8, .8), q.y+rng.uniform(-.8, .8), rng.uniform(.66, 1.08))


def crowd_paths(basins):
    """People walk on the earth path round the basin, in stretches of about 60 m."""
    out = []
    for b in basins:
        if b['osm'] != MIYAPUR['way']: continue
        line = b['poly'].buffer(sum(CREST)/2, quad_segs=3).exterior
        near = PAVED.buffer(3)
        for t in np.arange(0, line.length-60, 120):
            pts = [line.interpolate(t+k) for k in range(0, 61, 10)]
            if any(near.contains(q) for q in pts): continue
            out.append([1.1]+[round(v, 2) for q in pts for v in (q.x, q.y)])
    return out
