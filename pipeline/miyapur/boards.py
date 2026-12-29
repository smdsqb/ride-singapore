"""Shop boards read from the street, for fronts whose name nobody has put on OpenStreetMap yet.

boards.json holds the readings: the point on the wall behind the board (x, z in game metres), the words on it, what kind of shop it is, how wide it is and
the month of the picture. docs/MIYAPUR.md says how they were read. A board stands on the wall where it was seen; the lettering and colours are ours."""
import json
import math
from pathlib import Path

import buildings_trades as trades

FILE = Path(__file__).with_name('boards.json')
OTHER = {'amenity=college': 'tutor', 'amenity=school': 'tutor', 'amenity=hospital': 'clinic', 'amenity=cinema': None, 'tourism=hotel': 'hostel', 'leisure=fitness_centre': 'gym',
         'healthcare=clinic': 'clinic', 'healthcare=physiotherapist': 'clinic', 'healthcare=laboratory': 'lab', 'amenity=events_venue': 'restaurant', 'leisure=indoor_play': 'toys',
         'craft=glaziery': 'hardware', 'craft=carpenter': 'furniture', 'craft=metal_construction': 'hardware', 'amenity=police': 'office', 'amenity=place_of_worship': None, 'amenity=fuel': None}


# The board colours of the game (BOARD in src/build/signs.ts): ground and letters.
PAIRS = [(0xc4171c, 0xffffff), (0xf2c811, 0xb01217), (0x0f3f94, 0xffffff), (0x0a6b38, 0xffffff), (0xf4f2ec, 0xb3161c), (0xf4f2ec, 0x123f8c), (0x16181b, 0xf0c33a), (0xe8661b, 0xffffff),
         (0x5b1f6e, 0xffe27a), (0xf0b400, 0x15181c), (0x0c7f9b, 0xffffff), (0x8c1230, 0xf6dfa4), (0x20242a, 0xf4f4f4), (0xd7e6c4, 0x175a2a), (0x2a6fc9, 0xfff04a), (0xb9d7ea, 0x14305f)]
WORDS = dict(red=0xc4171c, maroon=0x8c1230, brown=0x6a3a22, orange=0xe8661b, yellow=0xf2c811, gold=0xf0c33a, golden=0xf0c33a, green=0x0a6b38, blue=0x0f3f94, teal=0x0c7f9b, cyan=0x0c7f9b, purple=0x5b1f6e, violet=0x5b1f6e,
             pink=0xd94f8a, black=0x16181b, grey=0xd2d3d4, gray=0xd2d3d4, silver=0xd8dade, white=0xf4f2ec, cream=0xf0e6cf, beige=0xe2d3b4, wood=0x7a4f2c, wooden=0x7a4f2c)


def rgb(c):
    c = c.lower().strip()
    if c.startswith('#'): v = int(c[1:7], 16)
    else: v = next((WORDS[w] for w in reversed(c.replace('-', ' ').split()) if w in WORDS), None)
    return None if v is None else (v >> 16 & 255, v >> 8 & 255, v & 255)


def colours(b):
    """The pair of board colours of the game that comes nearest to what was seen; the ground counts twice."""
    a = [rgb(c) for c in b.get('colors') or []]
    if len(a) < 2 or a[0] is None: return None
    d = lambda p, q: 0 if p is None else sum((x-y)**2 for x, y in zip(p, (q >> 16 & 255, q >> 8 & 255, q & 255)))
    return min(range(len(PAIRS)), key=lambda i: 2*d(a[0], PAIRS[i][0])+d(a[1], PAIRS[i][1]))


def trade(kind):
    k, _, v = kind.partition('=')
    return OTHER[kind] if kind in OTHER else trades.of_osm({k: v}) or ('office' if k == 'office' else 'gifts' if k == 'shop' else None)


def add(named, why):
    """The places of named_places() with the boards in front. A shop that is on the map as well stands where its board was seen."""
    if not FILE.exists(): return named
    out = []
    for i, b in enumerate(json.loads(FILE.read_text())['boards']):
        t = trade(b['kind'])
        if not t or b.get('sure') != 'yes': continue
        out.append(dict(id=f'b{i}', bid=b.get('id'), x=b['x'], z=b['z'], trade=t, name=b['name'], te=b.get('te'), level=str(b.get('floor', 0)), w=trades.words(b['name']), wide=b.get('wide') or 4, bc=colours(b)))
    for p in named:
        twin = next((q for q in out if math.hypot(p['x']-q['x'], p['z']-q['z']) < 40 and (p['w'] <= q['w'] or q['w'] <= p['w'])), None)
        if twin: why[p['id']] = 'its board was seen from the street'
        else: out.append(p)
    return out
