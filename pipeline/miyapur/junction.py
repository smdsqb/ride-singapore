"""Miyapur X Roads, the green plot south-west of it, the footbridge over NH 65
and the trees round the Sai Ranga theatre.

The plot is open ground full of trees and bushes in the owner's aerial picture
(aerial pictures, December 2026). Which kind stands where is a guess: the
picture shows crowns, not species.
"""
import math

import numpy as np
from shapely import LineString, box
from shapely.ops import unary_union

# The overgrown plot between NH 65, the crossing and the first houses.
PLOT = box(-140, -167, -44, -97)
# Footbridge way 1446745419 with its stairs, as src/districts/miyapur/landmarks/highway/footbridge.ts builds it.
BRIDGE = unary_union([LineString(p).buffer(1.6) for p in (
    [(-141.2, -148.2), (-149.3, -189)], [(-141.2, -148.2), (-158.9, -143.7)], [(-149.3, -189), (-164.9, -185.9)])])


def reserved(x, z):
    return ((-140 < x < -46 and -166 < z < -97)
            or -166 < x < -139 and -192 < z < -143 and bool(BRIDGE.intersects(box(x-.4, z-.4, x+.4, z+.4))))


def grounds(layer):
    layer('scrub', PLOT)


def furniture(t):
    """Nothing: no stall, lamp or barrier is known to stand here."""


def grove():
    """Trees and bushes of the plot: kind, x, z, scale."""
    rng = np.random.default_rng(1446745419)
    out = []
    for x in np.arange(-136, -52, 5.6):
        for z in np.arange(-160, -98, 5.6):
            u, v = x + rng.uniform(-2, 2), z + rng.uniform(-2, 2)
            tree, r, s = rng.random() < .62, rng.random(), rng.uniform(.8, 1.12)
            verge = -152.6 - .245 * (u + 140) if u < -78 else -165  # inner edge of the footpath, roughly
            if (v < verge + 3 or math.hypot(u + 60, v + 163) < 8 or -127 < u < -114 and v > -119
                    or u > -54 or v > -136 and u > -57.5 - .245 * (v + 90) - 3 or v > -101.5 and u < -106
                    or math.hypot(u + 141.5, v + 149.8) < 6):
                continue
            if tree:
                kind = 'prosopis' if r < .42 else 'neem' if r < .68 else 'pongamia' if r < .9 else 'peepal'
                s *= {'prosopis': 1.15, 'neem': .72, 'pongamia': .76, 'peepal': .55}[kind]
            else:
                kind = 'castor' if r < .4 else 'lantana'
            out.append((kind, round(float(u), 2), round(float(v), 2), round(float(s), 2)))
    return out


def theatre():
    """Palms and bushes along the lane and the trees behind Sai Ranga, in the building's own frame (see its site.ts)."""
    a = math.radians(-105.813)
    c, s = math.cos(a), math.sin(a)
    for kind, u, v, k in [('coconut', -9.2, 16.3, .72), ('coconut', -6.1, 16.5, .62), ('oleander', -1.9, 16.2, 1.05),
                          ('tecoma', 2.3, 16.3, .9), ('bougpink', -11.4, 13.9, 1.3),
                          ('pongamia', -16.4, -15, .8), ('neem', -9.8, -15.3, .8), ('pongamia', -2.7, -14.9, .85),
                          ('neem', 4.4, -15.2, .72)]:
        yield kind, round(-240.30 + c*u - s*v, 2), round(-46.45 + s*u + c*v, 2), k


def plants(g):
    for kind, x, z, k in [*grove(), *theatre()]:
        g.plant(kind, x, z, k, hand=True)
