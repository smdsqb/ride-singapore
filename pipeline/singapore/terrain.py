"""Bare-earth terrain for Singapore from Copernicus GLO-30.

GLO-30 sees roofs and towers over the dense CBD. As in the city bake, an
asymmetric least squares sheet fit pulls samples above the sheet (roofs,
decks) a tenth as hard as samples below it, and samples on mapped buildings
hardly count at all. The ICESat-2 laser correction of the original city is
not used here; Singapore has no district survey yet.
"""
import math
import os
import numpy as np
import scipy.sparse as sp
import scipy.sparse.linalg as sl
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image, ImageDraw

from geo import (NX, NZ, RAW, STEP, TX0, TX1, TZ0, TZ1, Y0_ASL, load_osm,
                 save, way_xz, xz2ll)

M, S = 640.0, 16.0      # margin around the tiles and solver spacing, metres


def raw_dem():
    nx, nz = int((TX1 - TX0 + 2 * M) / S) + 1, int((TZ1 - TZ0 + 2 * M) / S) + 1
    X, Z = np.meshgrid(TX0 - M + np.arange(nx) * S, TZ0 - M + np.arange(nz) * S)
    lat, lon = xz2ll(X, Z)
    d = np.load(f'{RAW}/dem_cop30.npz'); z = d['z'].astype(float)
    r, c = (lat - d['lat0']) / d['dlat'], (lon - d['lon0']) / d['dlon']
    return X, Z, map_coordinates(z, [r, c], order=1, mode='nearest') - Y0_ASL


def sheet():
    """The 4 m bare-earth grid as float metres."""
    X, Z, z = raw_dem(); nz, nx = z.shape
    T = lambda p: [((a - TX0 + M) / S * 4 + 2, (b - TZ0 + M) / S * 4 + 2) for a, b in p]
    I = Image.new('L', (nx * 4, nz * 4)); D = ImageDraw.Draw(I)
    for e in load_osm('buildings'):
        for g in ([e['geometry']] if e['type'] == 'way' else [m['geometry'] for m in e['members'] if m.get('role') == 'outer' and 'geometry' in m]):
            if len(g) > 2: D.polygon(T(way_xz({'geometry': g})), fill=255)
    for e in load_osm('roads'):
        t = e['tags']
        if t.get('bridge') and (t.get('railway') or t.get('highway')): D.line(T(way_xz(e)), fill=255, width=6)
    built = np.asarray(I).reshape(nz, 4, nx, 4).mean((1, 3)) / 255
    built = gaussian_filter(built, 1.0)
    wat = Image.new('L', (nx, nz)); D = ImageDraw.Draw(wat)
    for e in load_osm('land'):
        t = e.get('tags', {})
        if t.get('natural') != 'water': continue
        if e['type'] == 'way':
            polys = [e]
        else:
            polys = [m for m in e.get('members', []) if m.get('role') != 'inner' and 'geometry' in m]
        for q in polys:
            pts = way_xz(q)
            if len(pts) > 2: D.polygon([((a - TX0 + M) / S, (b - TZ0 + M) / S) for a, b in pts], fill=1)
    wat = np.asarray(wat) > 0
    w0 = np.clip(1 - 1.6 * built, .03, 1) * np.where(wat, .2, 1)
    n = nx * nz
    I1 = lambda m_: sp.identity(m_, format='csr')
    d2 = lambda m_: sp.diags([1., -2., 1.], [0, 1, 2], shape=(m_ - 2, m_))
    d1 = lambda m_: sp.diags([-1., 1.], [0, 1], shape=(m_ - 1, m_))
    dens = np.clip(gaussian_filter(built, 3.0) / .22, 0, 1); ell = 13 + 27 * dens * dens * (3 - 2 * dens); q = (ell / S) ** 2
    A = [sp.kron(I1(nz), d2(nx)), sp.kron(d2(nz), I1(nx)), math.sqrt(2) * sp.kron(d1(nz), d1(nx))]
    Wt = [q[:, 1:-1], q[1:-1], (q[1:, 1:] + q[:-1, :-1]) / 2]
    L = sp.vstack([sp.diags(w.ravel()) @ a for w, a in zip(Wt, A)]).tocsr(); Q = (L.T @ L).tocsc()
    h = z.copy()
    for it in range(9):
        r = z - h; w = w0 * np.where(r > 0, 1 / (1 + (r / 1.2) ** 2) * .5 + .05, 1.0)
        h = sl.spsolve((sp.diags(w.ravel()) + Q).tocsc(), (w * z).ravel()).reshape(nz, nx)
    print(f'    sheet fit: raw minus ground p50 {np.median(z - h):.1f} p95 {np.percentile(z - h, 95):.1f} m')
    gx, gz = np.meshgrid(TX0 + np.arange(NX) * STEP, TZ0 + np.arange(NZ) * STEP)
    return map_coordinates(h, [(gz - TZ0 + M) / S, (gx - TX0 + M) / S], order=3)


def main():
    h = sheet()
    save('terrain', h)
    print('    saved terrain grid', h.shape)
