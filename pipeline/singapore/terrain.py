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
    """The 4 m bare-earth grid. The island is sixty times the first district,
    so the least-squares sheet is solved at 64 m in overlapping column bands
    (each the size of the original city's solve, blended across its overlap)
    and the raw 30 m DEM carries the detail between posts."""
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
        polys = [e] if e['type'] == 'way' else [m for m in e.get('members', []) if m.get('role') != 'inner' and 'geometry' in m]
        for q in polys:
            pts = way_xz(q)
            if len(pts) > 2: D.polygon([((a - TX0 + M) / S, (b - TZ0 + M) / S) for a, b in pts], fill=1)
    wat = np.asarray(wat) > 0
    w0 = np.clip(1 - 1.6 * built, .03, 1) * np.where(wat, .2, 1)

    SB = 64.0                       # solver spacing: the island in six city-sized bands
    bx = int((TX1 - TX0 + 2 * M) / SB) + 1
    bz = int((TZ1 - TZ0 + 2 * M) / SB) + 1
    Xb, Zb = np.meshgrid(TX0 - M + np.arange(bx) * SB, TZ0 - M + np.arange(bz) * SB)
    lat, lon = xz2ll(Xb, Zb)
    d = np.load(f'{RAW}/dem_cop30.npz'); zd = d['z'].astype(float)
    rb, cb = (lat - d['lat0']) / d['dlat'], (lon - d['lon0']) / d['dlon']
    zb = map_coordinates(zd, [rb, cb], order=1, mode='nearest') - Y0_ASL
    pad_r, pad_c = (-nz) % 4, (-nx) % 4
    w0p = np.pad(w0, ((0, pad_r), (0, pad_c)), mode='edge')
    bwb = w0p[::4, ::4][:bz, :bx]      # the 64 m lattice sits on every fourth 16 m post

    n0, n1 = bx, bz
    I1 = lambda m_: sp.identity(m_, format='csr')
    d2 = lambda m_: sp.diags([1., -2., 1.], [0, 1, 2], shape=(m_ - 2, m_))
    d1 = lambda m_: sp.diags([-1., 1.], [0, 1], shape=(m_ - 1, m_))
    nb = n0 * n1
    A = [sp.kron(I1(n1), d2(n0)), sp.kron(d2(n1), I1(n0)), math.sqrt(2) * sp.kron(d1(n1), d1(n0))]
    L = sp.vstack(A).tocsr(); Q = (L.T @ L).tocsc()

    bands, ov = 6, 60
    step = (n0 - ov) // (bands - 1) if bands > 1 else n0
    sheet_b = np.zeros((n1, n0), np.float32); weight = np.zeros((n1, n0), np.float32)
    for b in range(bands):
        c0 = min(b * step, n0 - step - ov) if b < bands - 1 else max(0, n0 - step - ov)
        c1 = min(n0, c0 + step + ov)
        sl = slice(c0, c1)
        zz = zb[:, sl].copy(); ww = bwb[:, sl].copy()
        m_ = zz.size
        idx = (np.arange(n1)[:, None] * n0 + np.arange(c0, c1)[None, :]).ravel()
        Qb = Q.tocsr()[idx][:, idx].tocsc()
        hh = zz.copy()
        for it in range(8):
            r = zz - hh; w = ww * np.where(r > 0, 1 / (1 + (r / 1.2) ** 2) * .5 + .05, 1.0)
            hh = sl_spsolve(Qb, sp.diags(w.ravel()), (w.ravel() * zz.ravel()), (n1, c1 - c0))
        # blend: cosine window over the overlap on each side
        wx = np.ones(c1 - c0)
        if b > 0: wx[:ov] = np.linspace(0, 1, ov)
        if b < bands - 1: wx[-ov:] = np.linspace(1, 0, ov)
        sheet_b[:, sl] += (hh.reshape(n1, c1 - c0) * wx[None, :]).astype(np.float32)
        weight[:, sl] += wx[None, :]
        print(f'    sheet band {b + 1}/{bands}: {m_} posts', flush=True)
    hb = sheet_b / np.maximum(weight, 1e-6)
    print(f'    sheet fit: posts {nz * nx / ((S / SB) ** 2):.0f} equiv, p50 {np.median(zb - hb):.1f} p95 {np.percentile(zb - hb, 95):.1f} m (raw minus ground at posts)', flush=True)
    # compose in row blocks: five full-grid float64 arrays would not fit
    out = np.empty((NZ, NX), np.float32)
    CH = 256
    for r0 in range(0, NZ, CH):
        r1 = min(NZ, r0 + CH)
        gz, gx = np.meshgrid(TZ0 + np.arange(r0, r1) * STEP, TX0 + np.arange(NX) * STEP, indexing='ij')
        lo = map_coordinates(hb, [(gz - TZ0 + M) / SB, (gx - TX0 + M) / SB], order=1, mode='nearest')
        hi = map_coordinates(z, [(gz - TZ0 + M) / S, (gx - TX0 + M) / S], order=1, mode='nearest')
        b4 = map_coordinates(built, [(gz - TZ0 + M) / S, (gx - TX0 + M) / S], order=1, mode='nearest')
        out[r0:r1] = (lo + (hi - lo) * np.clip(1 - 1.4 * b4, .15, 1)).astype(np.float32)
    return out


def sl_spsolve(Qb, Wd, b, shape):
    import scipy.sparse.linalg as sl
    A = (Wd + Qb).tocsc()
    return np.asarray(sl.spsolve(A, b)).reshape(shape)


def main():
    h = sheet()
    save('terrain', h)
    print('    saved terrain grid', h.shape)
