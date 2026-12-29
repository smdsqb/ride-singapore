"""Building heights from Google Research "Open Buildings 2.5D Temporal" v1 (CC BY 4.0 or ODbL, our choice: CC BY 4.0).
A model reads Sentinel-2 series and gives height above ground per 0.5 m pixel (about 4 m effective), once a year up to 2023,
capped at 100 m. It is derived map data, not imagery. We read only the TIFF blocks of the height band that cover the play
area, over HTTP ranges, and keep a 1 m grid in our local metres.
Usage: data/.venv/bin/python pipeline/buildings_fetch_heights.py   -> data/raw/open_buildings/height_2023.npz"""
import json, os, ssl, struct, sys, time, urllib.request, zlib
from concurrent.futures import ThreadPoolExecutor
import certifi, numpy as np
from pyproj import Transformer
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo

CTX = ssl.create_default_context(cafile=certifi.where())
BASE = 'https://storage.googleapis.com/open-buildings-temporal-data/v1/'
OUT = f'{geo.RAW}/open_buildings'
BAND = 1  # 0 fractional count, 1 height, 2 presence


def get(url, lo=None, hi=None, tries=5):
    for t in range(tries):
        try:
            req = urllib.request.Request(url, headers={} if lo is None else {'Range': f'bytes={lo}-{hi - 1}'})
            with urllib.request.urlopen(req, timeout=40, context=CTX) as r:
                return r.read()
        except Exception:
            if t == tries - 1:
                raise
            time.sleep(1 + 2 * t)


def header(url):
    """Minimal classic-TIFF reader: the tag values we need."""
    b = get(url, 0, 1 << 16)
    n = struct.unpack('<H', b[8:10])[0]
    tags = {}
    size = {2: 1, 3: 2, 4: 4, 12: 8}
    for k in range(n):
        tag, ty, cnt = struct.unpack('<HHI', b[10 + k * 12:18 + k * 12])
        raw = b[18 + k * 12:22 + k * 12]
        if size[ty] * cnt > 4:
            o = struct.unpack('<I', raw)[0]
            raw = b[o:o + size[ty] * cnt] if o + size[ty] * cnt <= len(b) else get(url, o, o + size[ty] * cnt)
        tags[tag] = raw.decode('latin1') if ty == 2 else np.frombuffer(raw[:size[ty] * cnt], {3: '<u2', 4: '<u4', 12: '<f8'}[ty])
    return tags


def decode(data, bw, bits, pred):
    a = np.frombuffer(zlib.decompress(data), np.uint8)
    nb = bits // 8
    if pred == 3:  # floating point predictor: byte planes, then horizontal byte differences per row
        a = np.cumsum(a.reshape(-1, bw * nb), axis=1, dtype=np.uint8).reshape(-1, nb, bw)
        a = np.ascontiguousarray(a.transpose(0, 2, 1))  # most significant byte first
        return a.view('>f4' if nb == 4 else '>f2')[..., 0].astype(np.float32)
    return a.view('<f4' if nb == 4 else '<f2').reshape(-1, bw).astype(np.float32)


def main():
    os.makedirs(OUT, exist_ok=True)
    t0 = time.time()
    mf = f'{OUT}/manifest_2023.json'
    if not os.path.exists(mf):
        d = get(BASE + 'manifests/3b_EPSG_32648_2023_06_30.json' if geo.SINGAPORE else BASE + 'manifests/3b_EPSG_32644_2023_06_30.json')
        open(mf, 'wb').write(d)
    man = json.load(open(mf))
    to = Transformer.from_crs(4326, 32648 if geo.SINGAPORE else 32644, always_xy=True)
    m = 420 if os.environ.get('HYD_DISTRICT') else 40  # margin in metres; the other districts keep buildings further beyond their edge
    x0, x1, z0, z1 = int(geo.PX0 - m), int(geo.PX1 + m), int(geo.PZ0 - m), int(geo.PZ1 + m)
    nx, nz = x1 - x0, z1 - z0
    # UTM is close to affine here: project a coarse lattice and interpolate (error under 1 mm)
    cx, cz = np.linspace(x0, x1, 41), np.linspace(z0, z1, 41)
    lat, lon = geo.xz2ll(*np.meshgrid(cx, cz))
    ce, cn = to.transform(lon, lat)
    lerp = lambda g: np.stack([np.interp(np.arange(x0, x1) + .5, cx, r) for r in g])
    def up(g):
        r = lerp(g)
        t = (np.arange(z0, z1) + .5 - z0) / (cz[1] - cz[0])
        k = np.clip(t.astype(int), 0, 39)
        w = (t - k)[:, None]
        return (r[k] * (1 - w) + r[k + 1] * w).ravel()
    E, N = up(ce), up(cn)
    out = np.full(E.shape, np.nan, np.float32)
    for s in man['tilesets'][0]['sources']:
        A, W, H = s['affineTransform'], s['dimensions']['width'], s['dimensions']['height']
        if A['translateX'] > ce.max() or A['translateX'] + W * .5 < ce.min() or A['translateY'] < cn.min() or A['translateY'] - H * .5 > cn.max():
            continue
        col, row = (E - A['translateX']) / .5, (A['translateY'] - N) / .5
        ok = (col >= 0) & (col < W) & (row >= 0) & (row < H)
        if not ok.any():
            continue
        url = (man['uriPrefix'] + s['uris'][0]).replace('gs://', 'https://storage.googleapis.com/')
        t = header(url)
        bw, bh, bits, pred = int(t[322][0]), int(t[323][0]), int(t[258][0]), int(t[317][0])
        across = -(-W // bw)
        per_band = across * -(-H // bh)
        assert t[259][0] == 8 and t[284][0] == 2, 'expected deflate, separate planes'
        c, r = col[ok].astype(int), row[ok].astype(int)
        blk = (r // bh) * across + c // bw
        need = np.unique(blk)
        off, cnt = t[324][BAND * per_band:], t[325][BAND * per_band:]
        print(url.split('/')[-1], 'blocks', len(need), 'MB', round(cnt[need].sum() / 1e6, 1), 'bits', bits, 'pred', pred, flush=True)
        if '--dry' in sys.argv:
            continue
        val = np.full(c.shape, np.nan, np.float32)

        def one(k):
            f = f'{OUT}/{os.path.basename(url)[:-4]}_{BAND}_{k}.z'
            if not os.path.exists(f):
                d = get(url, int(off[k]), int(off[k]) + int(cnt[k]))
                open(f + '.tmp', 'wb').write(d)
                os.replace(f + '.tmp', f)
            return k, decode(open(f, 'rb').read(), bw, bits, pred)
        order = np.argsort(blk, kind='stable')
        lo = np.searchsorted(blk[order], need)
        hi = np.append(lo[1:], len(order))
        with ThreadPoolExecutor(10) as ex:
            for (k, a), i, j in zip(ex.map(one, need), lo, hi):
                q = order[i:j]
                val[q] = a[r[q] % bh, c[q] % bw]
        out[ok] = val
    if '--dry' in sys.argv:
        return
    out[out < -50] = np.nan
    g = out.reshape(nz, nx)
    np.savez_compressed(f'{OUT}/height_2023.npz', h=np.nan_to_num(g, nan=-1).astype(np.float16), x0=x0, z0=z0)
    print('grid', g.shape, 'nan', np.isnan(g).mean().round(4), 'percentiles', np.nanpercentile(g, [5, 50, 90, 99, 99.9, 100]).round(1), round(time.time() - t0, 1), 's')


if __name__ == '__main__':
    main()
