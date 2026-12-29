"""Fetch the Copernicus GLO-30 tiles that cover Singapore's island and stitch them onto one lattice.

The island spans two 1-degree tiles (E103 and E104). Each is read by HTTP range
requests exactly like terrain_fetch.py; the windows are then joined on the
common 1/3600-degree lattice (PixelIsArea centres line up, so the join is
exact). Output RAW/dem_cop30.npz, the same keys terrain_dem expects.
Usage: HYD_DISTRICT=island data/.venv/bin/python pipeline/island_fetch_terrain.py
"""
import os
import struct
import sys
import zlib
from concurrent.futures import ThreadPoolExecutor
import subprocess

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo
from geo import RAW

TILES = ['https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N01_00_E103_00_DEM/Copernicus_DSM_COG_10_N01_00_E103_00_DEM.tif',
         'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N01_00_E104_00_DEM/Copernicus_DSM_COG_10_N01_00_E104_00_DEM.tif']
W, S_, E, N = 103.57, 1.13, 104.13, 1.51
D = f'{RAW}/cop30'
os.makedirs(D, exist_ok=True)


def rng(url, a, n, name):
    f = f'{D}/{name}.part'
    for _ in range(12):
        if os.path.exists(f) and os.path.getsize(f) == min(n, a + n) - a if False else os.path.exists(f) and os.path.getsize(f) == n: break
        subprocess.run(['curl', '-sS', '--max-time', '90', '-r', f'{a}-{a + n - 1}', '-o', f, url])
    return open(f, 'rb').read()


def read_tile(U):
    h = rng(U, 0, 65536, 'head_' + U[-13:-8])
    e = '<' if h[:2] == b'II' else '>'
    assert struct.unpack(e + 'H', h[2:4])[0] == 42
    o = struct.unpack(e + 'I', h[4:8])[0]
    tags = {}
    size = {1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 12: 8}
    fm = {1: 'B', 2: 'c', 3: 'H', 4: 'I', 12: 'd'}
    for i in range(struct.unpack(e + 'H', h[o:o + 2])[0]):
        t, ty, n, v = struct.unpack(e + 'HHI4s', h[o + 2 + 12 * i:o + 14 + 12 * i])
        if ty not in fm: continue
        b = v if size[ty] * n <= 4 else h[struct.unpack(e + 'I', v)[0]:][:size[ty] * n]
        tags[t] = struct.unpack(e + fm[ty] * n, b[:size[ty] * n])
    tw, th = tags[322][0], tags[323][0]
    comp, pred = tags[259][0], tags.get(317, (1,))[0]
    lon0, lat0, dx, dy = tags[33922][3], tags[33922][4], tags[33550][0], tags[33550][1]
    W_, H_ = tags[256][0], tags[257][0]
    across = (W_ + tw - 1) // tw
    r0, r1 = int((lat0 - N) / dy) // th, int((lat0 - S_) / dy) // th
    c0, c1 = int((W - lon0) / dx) // tw, int((E - lon0) / dx) // tw
    rows = []
    for r in range(r0, r1 + 1):
        row = []
        for q in range(c0, c1 + 1):
            k = r * across + q
            b = zlib.decompress(rng(U, tags[324][k], tags[325][k], f'{U[-13:-8]}_b{k}')) if comp in (8, 32946) else None
            a = np.frombuffer(b, np.uint8).reshape(th, tw * 4)
            if pred == 3:
                a = np.cumsum(a, 1, dtype=np.uint8).reshape(th, 4, tw)
                a = np.stack([a[:, 3], a[:, 2], a[:, 1], a[:, 0]], -1).copy().view('<f4')[..., 0]
            else:
                a = a.copy().view(e + 'f4')
            row.append(a)
        rows.append(np.hstack(row))
    z = np.vstack(rows)
    return dict(z=z, lat0=lat0 - r0 * th * dy, lon0=lon0 + c0 * tw * dx, dlat=-dy, dlon=dx)


import numpy as np

def main():
    parts = [read_tile(U) for U in TILES]
    dlat, dlon = parts[0]['dlat'], parts[0]['dlon']
    lat_top = max(p['lat0'] for p in parts)
    lon_l = min(p['lon0'] for p in parts)
    nrow = int(round((lat_top - min(p['lat0'] + p['z'].shape[0] * dlat for p in parts)) / -dlat))
    ncol = int(round((max(p['lon0'] + p['z'].shape[1] * dlon for p in parts) - lon_l) / dlon))
    out = np.full((nrow, ncol), np.nan, np.float32)
    for p in parts:
        r = int(round((lat_top - p['lat0']) / -dlat))
        c = int(round((p['lon0'] - lon_l) / dlon))
        out[r:r + p['z'].shape[0], c:c + p['z'].shape[1]] = p['z']
    assert not np.isnan(out).any(), 'tiles did not cover the window'
    np.savez_compressed(f'{RAW}/dem_cop30.npz', z=out, lat0=lat_top, lon0=lon_l, dlat=dlat, dlon=dlon)
    print('island dem:', out.shape, 'min', round(float(out.min()), 1), 'max', round(float(out.max()), 1))


if __name__ == '__main__':
    main()
