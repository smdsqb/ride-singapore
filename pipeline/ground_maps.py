"""Top-down PNG maps drawn from the baked files (not from intermediate data): surface raster, kerb shading, paint, decks, graph.
  data/.venv/bin/python pipeline/ground_maps.py [all|x,z,half,name ...]   -> data/build/maps/"""
from geo import *
import struct, sys
from PIL import Image, ImageDraw
OUT = f'{BUILD}/maps'; COL = {'none': (255, 0, 255), 'asphalt': (72, 74, 80), 'asphalt_old': (96, 95, 96), 'concrete': (142, 140, 134), 'dirt': (150, 116, 84), 'shoulder': (168, 146, 116), 'footpath': (190, 128, 104), 'kerb': (222, 220, 210), 'median': (74, 122, 58), 'kerb_yb': (236, 200, 40),
     'kerb_bw': (246, 246, 246), 'median_hard': (176, 172, 160), 'path': (206, 176, 140), 'plaza': (178, 176, 170), 'plot': (190, 178, 150), 'soil': (176, 126, 88), 'grass': (110, 156, 70), 'scrub': (88, 116, 62), 'rock': (150, 138, 128), 'water': (58, 104, 124), 'ballast': (120, 110, 104), 'hole': (20, 16, 30)}
S = surfaces(); LUT = np.zeros((256, 3), np.uint8)
for k, (i, r) in S.items(): LUT[i] = COL.get(k, (255, 0, 255))
VIEWS = {'mindspace': (-560, -150, 150), 'cyber_towers': (-115, -1370, 170), 'bridge_west': (520, 690, 190), 'bridge_east': (1180, 420, 190), 'gachibowli': (-2020, 20, 200), 'biodiversity': (-870, 980, 150), 'kothaguda': (-1900, -2140, 200), 'knowledge_city': (330, 760, 200), 'jubilee_lanes': (1500, 700, 150)}

def read_mesh(f):
    b = open(f, 'rb').read(); m, nv, ni, y0, ys = struct.unpack('<4sIIff', b[:20]); v = np.frombuffer(b, np.dtype([('x', '<u2'), ('z', '<u2'), ('y', '<u2'), ('s', 'u1'), ('ao', 'u1'), ('nx', 'i1'), ('nz', 'i1'), ('u', 'u1'), ('w', 'u1')]), nv, 20); t = np.frombuffer(b, '<u2' if nv <= 65535 else '<u4', ni, 20 + 12 * nv)
    return v, t.reshape(-1, 3), y0, ys

def height():
    j = json.load(open(f'{WORLD}/height.json')); return Grid(np.fromfile(f'{WORLD}/height.bin', '<i2').reshape(j['nz'], j['nx']) / 100., j['x0'], j['z0'], j['step']), j

def shaded(X, Z, sid, g, amp=2.2):
    h = g.at(X, Z); st = abs(X[0, 1] - X[0, 0]); gy, gx = np.gradient(h, st); s = np.clip(.95 + (gx + gy) * amp, .45, 1.25); return np.clip(LUT[sid] * s[..., None], 0, 255).astype(np.uint8)

def view(cx, cz, r, name, size=1400, decks=True, tris=False, labels=True):
    g, _ = height(); k = size / 2 / r; px = (np.arange(size) + .5) / k; X, Z = np.meshgrid(cx - r + px, cz - r + px); sid = np.zeros((size, size), np.uint8)
    for i in range(math.floor((cx - r) / TILE), math.floor((cx + r) / TILE) + 1):
        for j in range(math.floor((cz - r) / TILE), math.floor((cz + r) / TILE) + 1):
            f = f'{WORLD}/surf/t_{i}_{j}.bin'
            if not os.path.exists(f): continue
            m = (X >= i * TILE) & (X < (i + 1) * TILE) & (Z >= j * TILE) & (Z < (j + 1) * TILE); a = np.fromfile(f, np.uint8).reshape(1024, 1024); sid[m] = a[((Z[m] - j * TILE) * 4).astype(int), ((X[m] - i * TILE) * 4).astype(int)]
    im = Image.fromarray(shaded(X, Z, sid, g)); D = ImageDraw.Draw(im, 'RGBA'); T = lambda x, z: ((x - cx + r) * k, (z - cz + r) * k)
    for i in range(math.floor((cx - r) / TILE), math.floor((cx + r) / TILE) + 1):
        for j in range(math.floor((cz - r) / TILE), math.floor((cz + r) / TILE) + 1):
            for d in (['ground'] if tris else []) + ['paint']:
                f = f'{WORLD}/{d}/t_{i}_{j}.bin'
                if not os.path.exists(f): continue
                v, t, _, _ = read_mesh(f)
                if not len(v): continue
                x, z = i * TILE + v['x'] / 65535 * 256, j * TILE + v['z'] / 65535 * 256
                for a in t:
                    p = [T(x[q], z[q]) for q in a]
                    if d == 'ground': D.line(p + p[:1], fill=(0, 0, 0, 110))
                    else: D.polygon(p, fill={1: (250, 250, 250, 235), 2: (250, 205, 30, 235), 3: (15, 15, 15, 235), 4: (60, 60, 64, 255)}[int(v['s'][a[0]])])
    if decks:
        from shapely.geometry import LineString
        for d in json.load(open(f'{WORLD}/decks.json')):
            p = np.array(d['pts']); 
            if not ((abs(p[:, 0] - cx) < r * 1.3) & (abs(p[:, 2] - cz) < r * 1.3)).any(): continue
            q = LineString(p[:, [0, 2]]).buffer(d['w'] / 2, cap_style='flat'); c = {'metro': (120, 90, 200), 'underpass': (40, 200, 220), 'foot': (90, 200, 240), 'cable': (240, 170, 60)}.get(d['kind'], (240, 120, 50))
            for h in getattr(q, 'geoms', [q]): D.polygon([T(*a) for a in h.exterior.coords], fill=c + (70,), outline=c + (255,))
            if labels:
                for w in range(0, len(p), max(1, int(26 / max(np.hypot(*(p[1] - p[0])[[0, 2]]), 1)))):
                    a = T(p[w, 0], p[w, 2])
                    if 0 < a[0] < size and 0 < a[1] < size: D.text(a, f"{p[w, 1] - g.at(p[w, 0], p[w, 2]):+.1f}", fill=(255, 255, 255, 255))
    os.makedirs(OUT, exist_ok=True); im.save(f'{OUT}/{name}.png'); print('  wrote', f'{OUT}/{name}.png')

def whole(size=1500):
    g, _ = height(); st = 4; sid = np.zeros((int((TZ1 - TZ0) / st), int((TX1 - TX0) / st)), np.uint8); n = int(TILE / st)
    for i, j in tiles():
        a = np.fromfile(f'{WORLD}/surf/t_{i}_{j}.bin', np.uint8).reshape(1024, 1024); sid[(j - TJ0) * n:(j - TJ0 + 1) * n, (i - TI0) * n:(i - TI0 + 1) * n] = a[8::16, 8::16]
    X, Z = np.meshgrid(TX0 + (np.arange(sid.shape[1]) + .5) * st, TZ0 + (np.arange(sid.shape[0]) + .5) * st); im = Image.fromarray(shaded(X, Z, sid, g, 3)); D = ImageDraw.Draw(im)
    for d in json.load(open(f'{WORLD}/decks.json')): D.line([((p[0] - TX0) / st, (p[2] - TZ0) / st) for p in d['pts']], fill={'metro': (170, 120, 255), 'underpass': (40, 220, 240)}.get(d['kind'], (255, 150, 40)), width=2)
    os.makedirs(OUT, exist_ok=True); im.save(f'{OUT}/whole.png'); print('  wrote', f'{OUT}/whole.png')

if __name__ == '__main__':
    a = sys.argv[1:] or ['all']
    for q in a:
        if q == 'all': whole(); [view(*v, k) for k, v in VIEWS.items()]
        elif q in VIEWS: view(*VIEWS[q], q)
        elif q == 'whole': whole()
        else: x, z, r, n = q.split(',')[:4]; view(float(x), float(z), float(r), n, tris=q.endswith(',tris'))
