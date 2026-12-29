"""Fetches the 1 m canopy height window of the play area (Meta/WRI CHM v2, CC BY 4.0) with range requests and stores it as
data/raw/chm/chm.npz: h (metres, float32), x and z of the pixel centres in game metres.  python tools/assets-veg-chm.py [v1|v2]"""
import sys, os, struct, zlib, math, urllib.request, concurrent.futures as cf
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'pipeline'))
import geo
VER = sys.argv[1] if len(sys.argv) > 1 else 'v2'
BASE = 'https://dataforgood-fb-data.s3.amazonaws.com/forests/' + ('v1/alsgedi_global_v6_float/chm/' if VER == 'v1' else 'v2/global/dinov3_global_chm_v2_ml3/chm/')
Z = 9 if VER == 'v1' else 10
R = 20037508.342789244
def get(u, a, n):
    for t in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'Range': f'bytes={a}-{a + n - 1}'}), timeout=40) as r: return r.read()
        except Exception as e:
            if t == 4: raise
def merc(lat, lon): return math.radians(lon) * 6378137, math.asinh(math.tan(math.radians(lat))) * 6378137
def quad(x, y, z): return ''.join(str((x >> i & 1) + 2 * (y >> i & 1)) for i in range(z - 1, -1, -1))
def lzw(b):
    out = bytearray(); table = [bytes([i]) for i in range(256)] + [b'', b'']; bits = 9; acc = nb = 0; prev = None
    for c in b:
        acc = acc << 8 | c; nb += 8
        if nb < bits: continue
        code = acc >> (nb - bits) & ((1 << bits) - 1); nb -= bits; acc &= (1 << nb) - 1
        if code == 256: table = table[:258]; bits = 9; prev = None; continue
        if code == 257: break
        if prev is None: e = table[code]
        else:
            e = table[code] if code < len(table) else prev + prev[:1]; table.append(prev + e[:1])
            n = len(table); bits = 12 if n >= 2047 else 11 if n >= 1023 else 10 if n >= 511 else 9
        out += e; prev = e
    return bytes(out)
s, w, n, e = geo.PLAY; pad = 0.001; X0, Y0 = merc(s - pad, w - pad); X1, Y1 = merc(n + pad, e + pad); span = 2 * R / 2 ** Z
want = [(tx, ty) for ty in range(int((R - Y1) // span), int((R - Y0) // span) + 1) for tx in range(int((X0 + R) // span), int((X1 + R) // span) + 1)]
print('tiles', [quad(*t, Z) for t in want]); parts = []
for tx, ty in want:
    u = BASE + quad(tx, ty, Z) + '.tif'; h = get(u, 0, 65536); en = '<' if h[:2] == b'II' else '>'; big = struct.unpack(en + 'H', h[2:4])[0] == 43
    off = struct.unpack(en + ('Q' if big else 'I'), h[8:16] if big else h[4:8])[0]; T = {}
    SZ = {1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 11: 4, 12: 8, 16: 8}; FM = {1: 'B', 3: 'H', 4: 'I', 11: 'f', 12: 'd', 16: 'Q'}
    cnt = struct.unpack(en + ('Q' if big else 'H'), h[off:off + (8 if big else 2)])[0]; p = off + (8 if big else 2)
    for k in range(cnt):
        b = h[p:p + (20 if big else 12)]; p += len(b); tag, ty_ = struct.unpack(en + 'HH', b[:4]); c = struct.unpack(en + ('Q' if big else 'I'), b[4:12] if big else b[4:8])[0]; v = b[12:] if big else b[8:]; nb = SZ.get(ty_, 1) * c
        if nb > len(v): o = struct.unpack(en + ('Q' if big else 'I'), v)[0]; v = h[o:o + nb] if o + nb <= len(h) else get(u, o, nb)
        if ty_ in FM: T[tag] = struct.unpack(en + str(c) + FM[ty_], v[:nb])
    W, H, comp, bps, pred, fmt = T[256][0], T[257][0], T[259][0], T[258][0], T.get(317, (1,))[0], T.get(339, (1,))[0]; tw, th = T[322][0], T[323][0]; sx, sy = T[33550][:2]; ox, oy = T[33922][3:5]
    print(quad(tx, ty, Z), W, H, 'comp', comp, 'bits', bps, 'pred', pred, 'fmt', fmt, 'tile', tw, th, 'px', sx, 'origin', ox, oy)
    c0, c1 = max(0, int((X0 - ox) / sx)), min(W, int((X1 - ox) / sx) + 1); r0, r1 = max(0, int((oy - Y1) / sy)), min(H, int((oy - Y0) / sy) + 1); nx = -(-W // tw)
    dt = np.dtype({(8, 1): 'u1', (16, 1): 'u2', (32, 3): 'f4', (16, 3): 'f2'}[(bps, fmt)]).newbyteorder(en); img = np.zeros((r1 - r0, c1 - c0), 'f4')
    def one(a):
        i, j = a; k = j * nx + i; o, m = T[324][k], T[325][k]; A = np.zeros((th, tw), 'f4')
        if m:
            b = get(u, o, m); b = zlib.decompress(b) if comp in (8, 32946) else lzw(b) if comp == 5 else b; q = np.frombuffer(b, dt).reshape(th, tw)
            if pred == 2: q = np.cumsum(q, 1, dtype=dt)
            elif pred == 3: raise SystemExit('floating predictor not handled')
            A = q.astype('f4')
        return i, j, A
    jobs = [(i, j) for j in range(r0 // th, (r1 - 1) // th + 1) for i in range(c0 // tw, (c1 - 1) // tw + 1)]
    with cf.ThreadPoolExecutor(8) as ex:
        for i, j, A in ex.map(one, jobs):
            a0, a1, b0, b1 = max(c0, i * tw), min(c1, (i + 1) * tw), max(r0, j * th), min(r1, (j + 1) * th); img[b0 - r0:b1 - r0, a0 - c0:a1 - c0] = A[b0 - j * th:b1 - j * th, a0 - i * tw:a1 - i * tw]
    mx = ox + (np.arange(c0, c1) + .5) * sx; my = oy - (np.arange(r0, r1) + .5) * sy; lon = np.degrees(mx / 6378137); lat = np.degrees(np.arctan(np.sinh(my / 6378137)))
    parts.append(((lon - geo.LON0) * geo.MX, -(lat - geo.LAT0) * geo.MZ, img))
xs = np.unique(np.concatenate([p[0] for p in parts]).round(3)); zs = np.unique(np.concatenate([p[1] for p in parts]).round(3)); out = np.zeros((len(zs), len(xs)), 'f4')
for x, z, im in parts: i = np.searchsorted(xs, x.round(3)); j = np.searchsorted(zs, z.round(3)); out[np.ix_(j, i)] = np.where(im > 100, 0, im)
print('window', out.shape, 'step m', np.diff(xs).mean().round(3), np.diff(zs).mean().round(3), 'max', out.max(), 'share >3m', (out > 3).mean().round(4), '>8m', (out > 8).mean().round(4))
np.savez_compressed(f'{geo.RAW}/chm/chm_{VER}.npz', h=out, x=xs, z=zs)
