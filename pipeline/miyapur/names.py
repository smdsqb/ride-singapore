"""Real names of hospitals, schools, places of worship, hotels, halls and cinemas that OpenStreetMap has as a point and not on the building.

bake_buildings.py shows the names of shops from their points; for these the main area relies on named outlines, which Miyapur mostly lacks. The name
goes on the building the point lies in. Points beside a building are not used: which house is meant is then not known."""
import math
import re

import shapely

import buildings_trades as trades
from geo import PX0, PX1, PZ0, PZ1, ll2xz, load_osm

USE = {'hospital': 'hospital', 'clinic': 'hospital', 'school': 'school', 'college': 'school', 'kindergarten': 'school', 'prep_school': 'school', 'place_of_worship': 'worship',
       'cinema': 'mall', 'events_venue': 'mall', 'conference_centre': 'mall', 'townhall': 'school', 'community_centre': 'school', 'library': 'school'}
FITS = {'hospital', 'school', 'worship', 'hotel', 'mall', 'office'}


def attach(bs, tree, why):
    for e in load_osm('nodes'):
        t = e.get('tags', {})
        n = ' '.join((t.get('name:en') or t.get('name') or '').split())
        use = USE.get(t.get('amenity')) or ('hotel' if t.get('tourism') in ('hotel', 'guest_house') else 'hospital' if t.get('healthcare') in ('hospital', 'clinic', 'centre') else 'office' if t.get('office') and t['office'] != 'yes' else None)
        if not n or not use or why.get(e['id'], '').startswith('front'): continue
        x, z = (float(v) for v in ll2xz(e['lat'], e['lon']))
        if not (PX0 < x < PX1 and PZ0 < z < PZ1): continue
        if any(trades.DEAD.search(k) for k in t) or trades.ADVERT.search(n) or trades.TYPO_WORDS.search(n) or len(n) < 5: why[e['id']] = 'name not fit for a board'; continue
        hit = [i for i in tree.query(shapely.Point(x, z), predicate='dwithin', distance=1.5)]
        if not hit: why[e['id']] = 'stands beside every building'; continue
        b = bs[min(hit, key=lambda i: bs[i]['poly'].distance(shapely.Point(x, z)))]
        if b['tags'].get('name') or b.get('sign'): why[e['id']] = 'its building has a name already'; continue
        b['sign'] = dict(use=use, name=n)
        if use != 'office' and not b.get('kind'): b['kind'] = {'worship': 'worship:' + t.get('religion', 'hindu')}.get(use, use)
        why[e['id']] = 'name on the building'


def write(bs, rows):
    for b, o in zip(bs, rows):
        q = b.get('sign')
        if q and not o.get('name') and not o.get('lm') and (o['use'] in FITS or o['use'] in ('shop', 'apartments')): o['name'] = q['name']
