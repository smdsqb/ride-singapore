"""OSM ways -> clean road graph in plan (heights come later). Output BUILD/graph.pkl.

An edge is a dict: a, b (node ids), p (n,2 centreline), cls, name, lanes, oneway, w, kmh, layer, bridge, tunnel, emb, surf, ways."""
from geo import *
import re, sys
from collections import defaultdict, Counter
from shapely import STRtree, LineString, Point, Polygon, points as mkpoints
import shapely

HW = {'motorway': 'trunk', 'trunk': 'trunk', 'primary': 'primary', 'secondary': 'secondary', 'tertiary': 'tertiary', 'unclassified': 'residential', 'residential': 'residential',
      'living_street': 'residential', 'service': 'service', 'track': 'service', 'motorway_link': 'link', 'primary_link': 'link', 'secondary_link': 'link', 'tertiary_link': 'link',
      'footway': 'foot', 'path': 'foot', 'steps': 'foot', 'pedestrian': 'foot', 'cycleway': 'foot'}
RANK = {'trunk': 0, 'primary': 1, 'secondary': 2, 'link': 3, 'tertiary': 4, 'residential': 5, 'service': 6, 'foot': 7}
KMH = {'trunk': 80, 'primary': 60, 'secondary': 50, 'tertiary': 40, 'link': 40, 'residential': 30, 'service': 20, 'foot': 5}   # where OSM has no maxspeed
LANE = {'trunk': 3.5, 'primary': 3.4, 'secondary': 3.4, 'tertiary': 3.3, 'link': 3.5}

# OSM spelling variants of one road -> the spelling to show. Left: lower case with punctuation folded.
NAMES = {'hitech city madhapur road': 'HITEC City–Madhapur Road', 'hitec city madhapur road': 'HITEC City–Madhapur Road', 'hitec city kondapur main road': 'HITEC City–Kondapur Main Road',
         'hi tech city main road': 'HITEC City Main Road', 'hitec city road': 'HITEC City Main Road', 'cyber towers madhapur main road': 'Cyber Towers–Madhapur Main Road', 'gachibowl circle': 'Gachibowli Circle',
         'mindspace madhapur road': 'Mindspace–Madhapur Road', 'mindspace madhapur rd': 'Mindspace–Madhapur Road', 'vittal roa nagar': 'Vittal Rao Nagar Road', 'vittal rao nagar': 'Vittal Rao Nagar Road', 'vittal rao nagar road': 'Vittal Rao Nagar Road',
         'shaikpet flyover': 'Shaikpet Flyover', 'dlf gachibowli': 'DLF Road', 'dlf road': 'DLF Road', 'kavuri hills road': 'Kavuri Hills Road', 'mindspace road': 'Mindspace Road', 'jubilee hills road no 36': 'Road No. 36, Jubilee Hills',
         'road no 36': 'Road No. 36, Jubilee Hills', 'road number 45': 'Road No. 45, Jubilee Hills', 'road no 78 jubilee hills': 'Road No. 78, Jubilee Hills', 'dallas centre road': 'Dallas Centre Road', 'lbis hotel driveway': 'ibis Hotel Driveway',
         'masid e alamgir': 'Masjid-e-Alamgir Road', 'gachibowli miyapur highway': 'Gachibowli–Miyapur Road', 'hitec city kukatpally main road': 'HITEC City–Kukatpally Main Road', 'madhapur borabanda road': 'Madhapur–Borabanda Road',
         'borabanda madhapur road': 'Madhapur–Borabanda Road', 'silpa hill top road': 'Shilpa Hill Top Road', 'durgam cheruvu bridge': 'Durgam Cheruvu Cable Bridge', 'botanica garden path': 'Botanical Garden Path'}
SMALL = {'e', 'and', 'of'}
def norm_name(n):
    if not n: return ''
    n = re.sub(r'\s+', ' ', n).strip(); k = re.sub(r'\s+', ' ', re.sub(r"[-–—.,:']", ' ', n.lower())).strip()
    if k in NAMES: return NAMES[k]
    m = re.fullmatch(r'(road|street|lane|rd|str) ?(?:no|number|num)?\s*(\d+)\s*([a-z]?)', k)
    if m: return f"{ {'rd': 'Road', 'str': 'Street'}.get(m[1], m[1].capitalize())} No. {m[2]}{m[3].upper()}"
    return ' '.join(w if (w != w.lower() or w in SMALL) else w[:1].upper() + w[1:] for w in n.split(' '))

def num(s, d=None):
    m = re.search(r'[\d.]+', str(s or '')); return float(m[0]) if m else d

def fillet(p, R, dev):
    """Rounds the corners of a polyline: tangent arcs of radius up to R, never further than dev from the mapped corner."""
    if len(p) < 3: return p
    out = [p[0]]
    for a, b, c in zip(p[:-2], p[1:-1], p[2:]):
        u, v = a - b, c - b; lu, lv = np.hypot(*u), np.hypot(*v)
        if lu < .01 or lv < .01: continue
        u, v = u / lu, v / lv; half = math.acos(np.clip(u @ v, -1, 1)) / 2           # half of the inner angle
        turn = math.pi / 2 - half                                                    # half the deflection
        if turn < .01: out.append(b); continue
        t = min(R * math.tan(turn), .48 * lu, .48 * lv); t = min(t, dev / max(1 / math.cos(turn) - 1, 1e-6) * math.tan(turn))
        n = max(2, int(math.ceil(2 * turn / .10)));  n = min(n, 14)
        if t < .3: out.append(b); continue
        for k in np.linspace(0, 1, n + 1): out.append(b + u * t * (1 - k) ** 2 + v * t * k ** 2)   # quadratic Bezier
    out.append(p[-1]); return np.array(out)

def spaced(p, lo, hi):
    """Drops points closer than lo where the line is straight, then splits spans longer than hi."""
    keep = [0]
    for i in range(1, len(p) - 1):
        a, b, c = p[keep[-1]], p[i], p[i + 1]; d = np.hypot(*(b - a))
        if d < .05: continue
        off = abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / max(np.hypot(*(c - a)), 1e-6)
        if d >= lo or off > .06: keep.append(i)
    keep.append(len(p) - 1); q = [p[0]]
    for i, j in zip(keep, keep[1:]):
        n = max(1, int(math.ceil(np.hypot(*(p[j] - p[i])) / hi)))
        for k in range(1, n + 1): q.append(p[i] + (p[j] - p[i]) * k / n)
    return np.array(q)

def main():
    c = Clock(); W = []
    for e in load_osm('roads'):
        t = e['tags']; hw = t.get('highway')
        if hw not in HW or len(e['geometry']) < 2: continue
        if t.get('area') == 'yes': continue
        cls = HW[hw]; one = t.get('oneway'); rab = t.get('junction') == 'roundabout'; oneway = one in ('yes', '-1') or rab or (hw in ('motorway',) and one != 'no')
        nd, p = e['nodes'], way_xz(e)
        if len(nd) != len(p): continue
        if one == '-1': nd, p = nd[::-1], p[::-1]
        name = norm_name(t.get('name')); lanes = num(t.get('lanes')); lanes = int(lanes) if lanes else 0
        layer = int(num(t.get('layer'), 0) * (-1 if str(t.get('layer', '')).startswith('-') else 1)); bridge = t.get('bridge') in ('yes', 'viaduct')
        tunnel = t.get('tunnel') == 'yes'; emb = t.get('embankment') == 'yes'
        if t.get('name') == 'PJR Flyover':        # mapped as a 6-lane way at level 3 beside a 3-lane way at level 1; published: one 24 m, six-lane, two-way deck on the third level
            oneway, lanes, layer = True, 3, 3 if bridge else layer
        s = t.get('surface', ''); surf = 'dirt' if s in ('unpaved', 'ground', 'dirt', 'unpavede') or (hw == 'track' and not s) else 'concrete' if s in ('concrete', 'paving_stones', 'sett') else 'asphalt' if s in ('asphalt', 'paved') else ''
        W.append(dict(id=e['id'], nd=nd, p=p, cls=cls, hw=hw, name=name, lanes=lanes, oneway=oneway, layer=layer, bridge=bridge, tunnel=tunnel, emb=emb, surf=surf, width=num(t.get('width')) if num(t.get('width'), 99) < 30 else None,
                      kmh=num(t.get('maxspeed')), rab=rab, steps=hw == 'steps', passage=t.get('tunnel') == 'building_passage'))
    # nodes shared by two ways, or a way's ends, are graph nodes
    use = Counter(); 
    for w in W:
        for n in set(w['nd']): use[n] += 1
        for n in (w['nd'][0], w['nd'][-1]): use[n] += 1
    pos, E = {}, []
    for w in W:
        for n, q in zip(w['nd'], w['p']): pos[n] = q
        cut = [i for i, n in enumerate(w['nd']) if i in (0, len(w['nd']) - 1) or use[n] > 1]
        if w['nd'][0] == w['nd'][-1] and len(cut) == 2: cut.insert(1, len(w['nd']) // 2)      # closed loop: needs two nodes
        for i, j in zip(cut, cut[1:]):
            if w['nd'][i] == w['nd'][j]:
                m = (i + j) // 2
                if m in (i, j): continue
                pairs = [(i, m), (m, j)]
            else: pairs = [(i, j)]
            for u, v in pairs: E.append({**{k: x for k, x in w.items() if k not in ('nd', 'p', 'id')}, 'a': w['nd'][u], 'b': w['nd'][v], 'p': w['p'][u:v + 1].copy(), 'ways': [w['id']]})
    c(len(W), 'ways ->', len(E), 'edges')

    # drop doubles (same end nodes, same shape)
    seen, k = set(), []
    for e in E:
        L = cum(e['p'])[-1]; key = (min(e['a'], e['b']), max(e['a'], e['b']), round(L, 1))
        if L < .05 or key in seen: continue
        seen.add(key); k.append(e)
    E = k

    # tie loose ends to the road they almost touch
    deg = Counter(n for e in E for n in (e['a'], e['b'])); nid = -1
    lines = [LineString(e['p']) for e in E]; tree = STRtree(lines); jobs = defaultdict(list); snapped = 0
    for i, e in enumerate(E):
        for end, n in ((0, e['a']), (-1, e['b'])):
            if deg[n] != 1 or e['bridge'] or e['tunnel']: continue
            q = Point(e['p'][end]); reach = 7.0 if e['cls'] != 'foot' else 5.0; best = None
            for j in tree.query(q.buffer(reach)):
                f = E[j]
                if j == i or f['layer'] != e['layer'] or f['bridge'] or f['tunnel']: continue
                d = lines[j].distance(q)
                if d < reach and (best is None or d < best[0]): best = (d, j)
            if best: jobs[best[1]].append((lines[best[1]].project(q), i, end, n)); snapped += 1
    par = {}
    def root(n):
        while par.get(n, n) != n: n = par[n]
        return n
    def tie(n, m):                       # n takes m's place; union-find, so two loose ends may point at each other
        a, b = root(n), root(m)
        if a != b: par[a] = b
    for j, L in jobs.items():
        f = E[j]; ln = lines[j]; cuts = []
        for s, i, end, n in sorted(L, key=lambda t: t[0]):
            if s < 2.5: tie(n, f['a'])
            elif s > ln.length - 2.5: tie(n, f['b'])
            elif cuts and s - cuts[-1][0] < 2.5: tie(n, cuts[-1][1])
            else: nid -= 1; cuts.append((s, nid)); pos[nid] = np.array(ln.interpolate(s).coords[0]); tie(n, nid)
        if cuts:
            s0 = cum(f['p']); a = f['a']; prev = 0.0; parts = []
            for s, m in cuts + [(s0[-1], f['b'])]:
                k = (s0 > prev + .01) & (s0 < s - .01); pp = [np.array(ln.interpolate(prev).coords[0])] + list(f['p'][k]) + [np.array(ln.interpolate(s).coords[0])]
                parts.append({**f, 'a': a, 'b': m, 'p': np.array(pp)}); a, prev = m, s
            f['split'] = parts
    E2 = []
    for e in E: E2 += e.pop('split') if 'split' in e else [e]
    for e in E2:
        for end, key in ((0, 'a'), (-1, 'b')):
            r = root(e[key])
            if r != e[key]:
                e[key] = r
                if np.hypot(*(e['p'][end] - pos[r])) > .02: e['p'] = np.vstack([pos[r], e['p']]) if end == 0 else np.vstack([e['p'], pos[r]])
    E = [e for e in E2 if e['a'] != e['b'] or cum(e['p'])[-1] > 15]
    c('loose ends tied', snapped)

    # collapse very short edges (mapping noise), except on structures
    for _ in range(3):
        par = {}
        def find(n):
            while par.get(n, n) != n: n = par[n]
            return n
        for e in E:
            if cum(e['p'])[-1] < 1.6 and not e['bridge'] and not e['tunnel']:
                a, b = find(e['a']), find(e['b'])
                if a != b: par[b] = a
        if not par: break
        k = []
        for e in E:
            a, b = find(e['a']), find(e['b'])
            if a == b and cum(e['p'])[-1] < 6: continue
            e['p'] = e['p'].copy(); e['p'][0] = pos[a]; e['p'][-1] = pos[b]; e['a'], e['b'] = a, b; k.append(e)
        E = k

    # merge chains through nodes that join exactly two like edges
    def like(e, f): return all(e[k] == f[k] for k in ('cls', 'hw', 'name', 'oneway', 'layer', 'bridge', 'tunnel', 'emb', 'rab', 'steps', 'passage')) and (e['lanes'] or 0) == (f['lanes'] or 0) and (e['surf'] or 'asphalt') == (f['surf'] or 'asphalt')
    sig = {n['id'] for n in load_osm('nodes') if n['tags'].get('highway') == 'traffic_signals'}; cross = {n['id'] for n in load_osm('nodes') if n['tags'].get('highway') == 'crossing'}
    inc = defaultdict(set)
    for i, e in enumerate(E): inc[e['a']].add(i); inc[e['b']].add(i)
    crossings = []; merged = 0
    for n in list(inc):
        s = inc[n]
        if len(s) != 2: continue
        i, j = sorted(s); e, f = E[i], E[j]
        if not like(e, f) or e['a'] == e['b'] or f['a'] == f['b']: continue
        if e['b'] == n and f['a'] == n: g = {**e, 'p': np.vstack([e['p'], f['p'][1:]]), 'b': f['b']}
        elif f['b'] == n and e['a'] == n: g = {**e, 'p': np.vstack([f['p'], e['p'][1:]]), 'a': f['a']}
        elif e['oneway']: continue
        elif e['a'] == n: g = {**e, 'p': np.vstack([e['p'][::-1], f['p'][1:] if f['a'] == n else f['p'][::-1][1:]]), 'a': e['b'], 'b': f['b'] if f['a'] == n else f['a']}
        else: g = {**e, 'p': np.vstack([e['p'], f['p'][::-1][1:]]), 'b': f['a']}
        if g['a'] == g['b']: continue
        g['ways'] = e['ways'] + [x for x in f['ways'] if x not in e['ways']]; g['lanes'] = e['lanes'] or f['lanes']; g['surf'] = e['surf'] or f['surf']
        E[i] = g; E[j] = None; inc.pop(n); merged += 1
        for m in (g['a'], g['b']): inc[m].discard(j); inc[m].discard(i); inc[m].add(i)
        if n in cross: crossings.append(tuple(pos[n]))
    E = [e for e in E if e]; c('merged', merged, 'pass-through nodes ->', len(E), 'edges')
    crossings += [tuple(pos[n]) for n in cross if n in inc]

    # clip to the tiles (tangible roads) and mark what leaves the play area
    out = []; box = shapely.box(TX0 - 40, TZ0 - 40, TX1 + 40, TZ1 + 40); play = shapely.box(PX0, PZ0, PX1, PZ1)
    def cutbox(e, B, tag):
        nonlocal nid
        ln = LineString(e['p'])
        if B.contains(ln): return [e], []
        inn, outt = [], []
        s = [0.0] + sorted(ln.project(Point(q)) for g in [ln.intersection(B.exterior)] for q in (g.geoms if hasattr(g, 'geoms') else [g]) if not g.is_empty and q.geom_type == 'Point') + [ln.length]
        sc = cum(e['p']); a = e['a']
        for u, v in zip(s, s[1:]):
            if v - u < .5: continue
            m = ln.interpolate((u + v) / 2); isin = B.contains(m); k = (sc > u + .01) & (sc < v - .01)
            pp = np.array([ln.interpolate(u).coords[0]] + list(map(tuple, e['p'][k])) + [ln.interpolate(v).coords[0]])
            if v > ln.length - .5: b = e['b']
            else: nid -= 1; b = nid; pos[b] = pp[-1]; edge_nodes.add(b)
            (inn if isin else outt).append({**e, 'a': a, 'b': b, 'p': pp}); a = b
        return inn, outt
    edge_nodes = set(); tmp = []
    for e in E: tmp += cutbox(e, box, '')[0]
    edge_nodes.clear(); beyond = []
    for e in tmp:
        i, o = cutbox(e, play, ''); out += i; beyond += o
    for e in out: e['out'] = False
    for e in beyond: e['out'] = True
    E = out + beyond; c('clipped:', len(out), 'edges inside the play area,', len(beyond), 'stubs beyond it')

    # lanes and widths
    for e in E:
        n, cl = e['lanes'], e['cls']; one = e['oneway']
        if cl == 'foot': e['lanes'] = 0; w = e['width'] or {'steps': 2.4, 'pedestrian': 4.0, 'path': 1.8}.get(e['hw'], 2.0)
        elif cl == 'service':
            n = n or (1 if one else 2); w = e['width'] or (3.6 if one or n == 1 else 3.0 if e['hw'] == 'track' else 4.8)
        elif cl == 'residential':
            n = n or (1 if one else 2); w = e['width'] or (4.0 if (one or n == 1) else 4.4 if e['hw'] == 'living_street' else 6.0 if n == 2 else 3.2 * n)
        else:
            d = {'trunk': 3, 'primary': 3, 'secondary': 2, 'tertiary': 2, 'link': 1}[cl]
            n = n or (d if one else max(2, d if cl != 'secondary' else 4))
            if cl == 'link' and n == 1: w = 5.0
            else: w = n * LANE[cl] + (.6 if one else .8)
            if e['rab']: w = max(w, 7.0)
        e['lanes'] = int(n or 0); e['w'] = float(w)
        e['kmh'] = int(e['kmh'] or (30 if e['rab'] else KMH[cl])); e['w0'] = e['w']
    # structure widths from published figures (docs/research/ground.md); these do not give way to neighbours
    PUB = (('Durgam Cheruvu Cable Bridge', 9.6), ('Bio-Diversity', 10.5), ('PJR Flyover', 10.8), ('Shilpa Layout Flyover', 7.4), ('Mindspace Underpass', 10.5), ('Kothaguda Underpass', 10.2))
    for e in E:
        e['fix'] = False
        for n, w in PUB:
            if e['name'].startswith(n) and (e['bridge'] or e['emb'] or e['tunnel']): e['w'], e['fix'] = w, True
    make_room(E, pos, c); podium_lane(E)
    import roads_local; roads_local.fix(E, pos, c)
    roads_local.stations(E, pos, c)
    from ground_sattva import mall_lanes; c('lane points moved clear of Inorbit:', mall_lanes(E))
    import ground_mindspace; c('Mindspace gate: edges moved', ground_mindspace.roads(E, pos))
    import ground_kcroad; c('Knowledge City Road: edges moved', ground_kcroad.roads(E, pos))
    import ground_sattva; ground_sattva.carriageways(E, pos); c('mouth of the side lane before Octave, metres across:', ground_sattva.mouth(E, pos)); ground_sattva.lanes(E, pos); beside_ramps(E, pos, c)
    E = squeeze(E, c)
    roads_local.after(E, c)
    c('Knowledge City Road: gate lanes', ground_kcroad.after(E))

    # geometry: rounded corners, even spacing
    for e in E:
        big = e['cls'] in ('trunk', 'primary', 'secondary', 'link', 'tertiary')
        p = fillet(e['p'], 90 if big else 14, 1.6 if e['bridge'] else 1.0 if big else .7); e['p'] = spaced(p, 3.0, 8.0)

    ids = {}; nodes = []
    for e in E:
        for k in ('a', 'b'):
            n = e[k]
            if n not in ids: ids[n] = len(nodes); nodes.append([*pos[n], 0, n])
            e[k] = ids[n]
    for n in edge_nodes:
        if n in ids: nodes[ids[n]][2] |= 8
    dg = Counter(); 
    for e in E:
        if not e['out']: dg[e['a']] += 1; dg[e['b']] += 1
    for i, n in enumerate(nodes):
        if dg[i] == 1 and not n[2] & 8: n[2] |= 4
        if n[3] in sig: n[2] |= 1
    for e in E:
        if e['rab']: nodes[e['a']][2] |= 2; nodes[e['b']][2] |= 2
    signals = [tuple(pos[s]) for s in sig if s in pos]
    XY = np.array([n[:2] for n in nodes]); big = {k for e in E if e['cls'] in ('trunk', 'primary', 'secondary', 'tertiary') and not e['out'] and not e['bridge'] and not e['tunnel'] for k in (e['a'], e['b'])}
    for s in signals:                             # a signal is mapped on the approach; the junction nodes next to it carry the flag too
        for i in np.flatnonzero(np.hypot(*(XY - np.array(s)).T) < 26):
            if dg[int(i)] >= 3 and int(i) in big: nodes[int(i)][2] |= 1
    for q, r, why in roads_local.SIGNALS:
        k = [int(i) for i in np.flatnonzero(np.hypot(*(XY - np.array(q)).T) < r) if dg[int(i)] >= 3 and int(i) in big]; c('signal', why, 'nodes', k)
        for i in k: nodes[i][2] |= 1
        signals += [tuple(XY[i]) for i in k]
    save('graph', {'nodes': nodes, 'edges': E, 'signals': signals, 'crossings': crossings})
    import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components
    I = [e for e in E if not e['out'] and e['cls'] != 'foot']; a = [e['a'] for e in I]; b = [e['b'] for e in I]
    n, lab = connected_components(sp.coo_matrix((np.ones(len(a)), (a, b)), shape=(len(nodes),) * 2), False)
    Ln = defaultdict(float)
    for e in I: Ln[lab[e['a']]] += cum(e['p'])[-1]
    s = sorted(Ln.values(), reverse=True); c(f"{len(I)} drivable edges, {sum(s) / 1000:.0f} km, largest component {s[0] / sum(s):.1%}, {len(s)} components; signals {len(signals)}")

def podium_lane(E):
    """The lane round Cyber Towers' podium is mapped on the podium's edge; photograph hitec_city_52853 shows it on the pavers outside, about 7 m further out
    (read by the landmark's modeller, +-1.5 m)."""
    new = np.array([[-130.4, -1365], [-133.6, -1379.7], [-140.1, -1392.2], [-147.8, -1403.9], [-155.5, -1415.5], [-163.2, -1427.2], [-171.2, -1438.7], [-179.5, -1441.6], [-186.6, -1445.3]])
    for e in E:
        if 354538825 not in e['ways'] or np.hypot(*(e['p'] - new[4]).T).min() > 30: continue
        l = LineString(e['p']); a, b = l.project(Point(new[0])), l.project(Point(new[-1])); t = cum(e['p'])
        if a > b: e['p'] = np.vstack([e['p'][t < b - 1], new[::-1], e['p'][t > a + 1]])
        else: e['p'] = np.vstack([e['p'][t < a - 1], new, e['p'][t > b + 1]])
        e['surf'] = 'concrete'

def make_room(E, pos, c):
    """The PJR Flyover opened in June 2025 and is mapped as two lines 3 to 14 m apart over the old road's lines. It is 24 m wide, so its
    halves get their real distance and the old carriageways go beside its northern ramp. guess: how far they were moved (nobody has mapped it)."""
    B = [e for e in E if e['name'] == 'PJR Flyover' and e['bridge'] and cum(e['p'])[-1] > 700]
    if len(B) != 2: c('PJR Flyover: pair not found', len(B)); return
    up, dn = sorted(B, key=lambda e: e['p'][0][1])                      # up: starts in the north and runs south; dn: runs north
    lu, ld = LineString(up['p'][::-1]), LineString(dn['p']); S = np.arange(0, ld.length + 4, 8.0).clip(max=ld.length)
    P = shapely.get_coordinates(shapely.line_interpolate_point(ld, S)); Q = shapely.get_coordinates(shapely.line_interpolate_point(lu, shapely.line_locate_point(lu, shapely.points(P)))); M = (P + Q) / 2; gap = np.hypot(*(P - Q).T)
    k = np.concatenate([[True], np.hypot(*np.diff(M, axis=0).T) > 1]); M, gap = M[k], gap[k]
    for _ in range(3): M[1:-1] = (M[:-2] + 2 * M[1:-1] + M[2:]) / 4
    N = normals(M); half = np.maximum(gap / 2, 5.95)[:, None]; side = np.sign(((P[k] - M) * N).sum(1).mean()); a, b = M + N * side * half, M - N * side * half
    moved = {}
    def put(e, q): e['p'] = q; moved[e['a']], moved[e['b']] = q[0], q[-1]
    put(dn, a); put(up, b[::-1])
    ax = np.vstack([M, M[-1] + (M[-1] - M[-3]) / np.hypot(*(M[-1] - M[-3])) * 30])[::-1]; la = LineString(ax); base = 30.0; n = 0      # axis from north to south; the ramp's foot is at 30
    def need(s): return np.interp(s, [base - 20, base - 2, base + 150, base + 215], [5.4, 14.4, 14.4, 0])
    for e in E:
        if e['name'] != 'Gachibowli–Miyapur Road' or e['bridge'] or e['tunnel'] or e['cls'] == 'foot' or LineString(e['p']).distance(la) > 14: continue
        ln = LineString(e['p']); q = np.vstack([shapely.get_coordinates(ln.segmentize(8.0))]); s = shapely.line_locate_point(la, shapely.points(q)); f = shapely.get_coordinates(shapely.line_interpolate_point(la, s)); g = shapely.get_coordinates(shapely.line_interpolate_point(la, np.minimum(s + 1, la.length))) - shapely.get_coordinates(shapely.line_interpolate_point(la, np.maximum(s - 1, 0))); g /= np.hypot(*g.T)[:, None]; r = np.stack([-g[:, 1], g[:, 0]], 1)
        lat = ((q - f) * r).sum(1); sg = np.sign(np.median(lat)); sure = (s > .5) & (s < la.length - .5); want = np.maximum(np.abs(lat), need(s)) * sg; q2 = np.where((sure & (np.abs(want - lat) > .05))[:, None], f + r * want[:, None], q)
        if np.abs(q2 - q).max() > .05: put(e, q2); n += 1
    for u, v in moved.items(): pos[u] = v
    for e in E:
        for u, i in ((e['a'], 0), (e['b'], -1)):
            if u in moved and np.hypot(*(e['p'][i] - moved[u])) > .01: e['p'] = e['p'].copy(); e['p'][i] = moved[u]
    c('PJR Flyover: halves', round(float(gap.min()), 1), 'm apart at the closest, now', 11.9, '- carriageways moved aside:', n)

def settle(E, pos, job, node):
    """Carries out moves: job = (edge, points, move of each point, their stations), node = move of each node. Edges that only share a node bend over within 18 m."""
    done = set()
    for i, q, push, sc in job + [(i, None, None, None) for i, e in enumerate(E) if e['a'] in node or e['b'] in node]:
        if i in done: continue
        done.add(i); e = E[i]
        if q is None: q = shapely.get_coordinates(LineString(e['p']).segmentize(4.0)); sc = cum(q); push = np.zeros((len(q), 2))
        push = push.copy(); d0, d1 = node.get(e['a'], np.zeros(2)) - push[0], node.get(e['b'], np.zeros(2)) - push[-1]; push = push + d0 * np.clip(1 - sc / 18, 0, 1)[:, None] * (sc < sc[-1])[:, None] + d1 * np.clip(1 - (sc[-1] - sc) / 18, 0, 1)[:, None] * (sc > 0)[:, None]; e['p'] = LineString(q + push).simplify(.03).coords; e['p'] = np.array(e['p'])
    for m, v in node.items(): pos[m] = np.asarray(pos[m]) + v
    bad = [i for i in done if np.hypot(*(E[i]['p'][0] - pos[E[i]['a']])) > .05 or np.hypot(*(E[i]['p'][-1] - pos[E[i]['b']])) > .05]
    for i in bad: E[i]['p'][0], E[i]['p'][-1] = pos[E[i]['a']], pos[E[i]['b']]
    return len(bad)

def beside_ramps(E, pos, c):
    """Roads that run beside the low part of a flyover's ramp are mapped as lines and lie partly inside its width. They step out of it by up to
    4.5 m, roads that part from it at its foot by up to 7 m. guess: that the flyover's line is the exact one.
    At Cyber Towers only the last 105 m: farther up the main road would step 3.6 m into the towers' forecourt, whose walls are measured."""
    up = lambda e: (e['bridge'] or e['emb']) and e['layer'] > 0 and e['cls'] in ('trunk', 'primary', 'secondary', 'link')
    S = [e for e in E if up(e)]; low = lambda e: not e['bridge'] and not e['tunnel'] and not e['emb'] and e['layer'] == 0; ground = {n for e in E if low(e) and e['cls'] != 'foot' for n in (e['a'], e['b'])}; dist = {n: 0. for e in S for n in (e['a'], e['b']) if n in ground}
    for _ in range(8):                                  # way along the structure to its nearest foot
        for e in S:
            L = cum(e['p'])[-1]
            for u, v in ((e['a'], e['b']), (e['b'], e['a'])):
                if u in dist and dist[u] + L < dist.get(v, 1e9): dist[v] = dist[u] + L
    ls = [LineString(e['p']) for e in S]; tr = STRtree(ls); onS = {n for e in S for n in (e['a'], e['b'])}; node = {}; job = []; n = 0
    for i, e in enumerate(E):
        if not low(e) or e['fix']: continue
        q = shapely.get_coordinates(LineString(e['p']).segmentize(4.0)); sc = cum(q); le = LineString(q); d = np.gradient(q, axis=0); d /= np.maximum(np.hypot(*d.T), 1e-6)[:, None]; P = shapely.points(q); push = np.zeros((len(q), 2)); we = min(e['w'], max(e['lanes'], 1) * 3.0 + .4)
        for j in tr.query(le, predicate='dwithin', distance=14):
            f, l = S[j], ls[j]; sh = [k for k, m in ((0, e['a']), (1, e['b'])) if m in (f['a'], f['b'])]
            if not sh and l.intersects(le): continue
            D = shapely.distance(P, l); t = shapely.line_locate_point(l, P); foot = np.minimum(dist.get(f['a'], 1e9) + t, dist.get(f['b'], 1e9) + l.length - t); g = shapely.get_coordinates(shapely.line_interpolate_point(l, t)); u = shapely.get_coordinates(shapely.line_interpolate_point(l, np.minimum(t + 1, l.length))) - shapely.get_coordinates(shapely.line_interpolate_point(l, np.maximum(t - 1, 0))); u /= np.maximum(np.hypot(*u.T), 1e-6)[:, None]
            beside = (t > .05) & (t < l.length - .05) & (np.abs((u * d).sum(1)) > .8) & (foot < np.where(np.hypot(q[:, 0] + 200, q[:, 1] + 1381.3) < 150, 105, 170)); r = np.stack([-u[:, 1], u[:, 0]], 1); lat = ((q - g) * r).sum(1); need = (f['w'] + .7) / 2 + we / 2 + .5; near = beside & (D < need)
            if near.sum() < 2: continue
            if sh:
                m = beside & (D > 1.0)
                if not m.any(): continue
                away = sc if sh[0] == 0 else sc[-1] - sc; sg = np.sign(np.median(lat[m])); w = np.clip(away / 26, 0, 1); want = need * w * w * (3 - 2 * w); lim = 7.0
            else: sg = np.sign(np.median(lat[near])); want = np.full(len(q), need); lim = 4.5
            gap = want - lat * sg; v = (r * sg) * np.where(near & (gap > .05) & (gap < lim), gap, 0)[:, None]; big = np.hypot(*v.T) > np.hypot(*push.T); push = np.where(big[:, None], v, push)
        if not push.any(): continue
        m = np.hypot(*push.T) > 0; I = np.flatnonzero(m)      # fades out over 18 m
        ds = np.abs(sc[:, None] - sc[I][None]); k = ds.argmin(1); push = push[I[k]] * np.clip(1 - ds[np.arange(len(q)), k] / 18, 0, 1)[:, None]
        for z, key in ((0, 'a'), (-1, 'b')):
            if e[key] in onS: push = push * np.clip((sc if z == 0 else sc[-1] - sc) / 3, 0, 1)[:, None]
            elif np.hypot(*push[z]) > np.hypot(*node.get(e[key], (0, 0))): node[e[key]] = push[z].copy()
        job.append((i, q, push, sc)); n += 1
    bad = settle(E, pos, job, node)
    c('roads moved out from under ramps:', n, 'nodes moved', len(node), 'ends mended', bad)

STATIONS = (854204711,)
def squeeze(E, c):
    """Widths that really fit: never into a neighbouring carriageway, never into a mapped building."""
    B = []
    for b in load_osm('buildings'):
        if b['type'] == 'way' and len(b['geometry']) > 3 and b['tags'].get('building') not in ('roof', 'train_station') and b['id'] not in STATIONS and str(b['tags'].get('layer', '0'))[:1] != '-':
            g = Polygon(way_xz(b)); B.append(g if g.is_valid else g.buffer(0))
    bt = STRtree(B)
    lines = [LineString(e['p']) for e in E]; tr = STRtree(lines); nb = nc = 0
    # neighbours: parallel runs
    for _ in range(2):
        for i, e in enumerate(E):
            if e['cls'] in ('foot',): continue
            L = lines[i].length
            if L < 25: continue
            s = np.arange(8, L - 8, 8.0); P = shapely.line_interpolate_point(lines[i], s); Q = shapely.line_interpolate_point(lines[i], s + .5); d = shapely.get_coordinates(Q) - shapely.get_coordinates(P); d /= np.hypot(*d.T)[:, None]
            for j in tr.query(lines[i], predicate='dwithin', distance=16):
                f = E[j]
                if j == i or f['cls'] == 'foot' or lines[j].length < 25 or (e['layer'] >= 1 and f['layer'] >= 1 and e['layer'] != f['layer']): continue
                deck = (e['bridge'] or f['bridge']) and e['layer'] != f['layer']
                D = shapely.distance(P, lines[j]); t = shapely.line_locate_point(lines[j], P); u = shapely.get_coordinates(shapely.line_interpolate_point(lines[j], np.minimum(t + .5, lines[j].length))) - shapely.get_coordinates(shapely.line_interpolate_point(lines[j], np.maximum(t - .5, 0)))
                u /= np.maximum(np.hypot(*u.T), 1e-6)[:, None]; par = (np.abs((d * u).sum(1)) > .96) & (D < 16) & (t > 2) & (t < lines[j].length - 2)
                if par.sum() < 4: continue
                need = (e['w'] + f['w']) / 2 + .7; have = np.percentile(D[par], 50 if deck else 30)
                if deck and have < 4: continue                     # genuinely above one another
                if have < need:
                    lo = lambda q: max(2.8 * max(q['lanes'], 1) * .85, 3.0) if q['cls'] != 'service' else 2.8
                    if e['fix'] != f['fix']:
                        q, o = (f, e) if e['fix'] else (e, f); q['w'] = max(min(q['w'], 2 * (have - .4) - o['w']), min(3.2, q['w'])); nc += 1; continue
                    if e['fix']: continue
                    r = max((have - .7) / (need - .7), .3)
                    for q in ((e, f) if not deck else ((f,) if e['bridge'] else (e,)) if have - (e['w'] if e['bridge'] else f['w']) / 2 > 2.2 else (e, f)):
                        q['w'] = max(q['w'] * r, min(lo(q), q['w'])); nc += 1
    for i, e in enumerate(E):
        if e['cls'] == 'foot' or e['bridge'] or e['tunnel'] or e['passage']: continue
        L = lines[i].length; s = np.arange(min(6, L / 2), max(L - 6, L / 2 + .1), 4.0); P = shapely.line_interpolate_point(lines[i], s); D = np.full(len(s), 99.0)
        for j in bt.query(lines[i], predicate='dwithin', distance=e['w'] / 2 + 1): D = np.minimum(D, shapely.distance(P, B[j]))
        q = np.percentile(D, 12) * 2 - .6
        if q < e['w']: e['w'] = max(q, {'residential': 3.4, 'service': 2.8}.get(e['cls'], max(e['lanes'], 1) * 2.9)); nb += 1
    c('widths limited by a neighbour', nc, 'times, by buildings', nb)
    return E

if __name__ == '__main__': main()
