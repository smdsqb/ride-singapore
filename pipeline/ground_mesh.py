"""Tiles: constrained triangulation conforming to the height grid, kerb faces, paint clipped onto the mesh, 0.25 m surface raster.
Writes ground/, paint/ and surf/ under public/world and per-tile statistics to BUILD/mesh_stats.pkl. Up to 4 processes."""
from geo import *
import struct, sys, multiprocessing as mp
import shapely, triangle
from scipy.spatial import cKDTree
from shapely import STRtree, LineString, box
Q = 1 / 256; SID = surfaces(); KEYS = {v[0]: k for k, v in SID.items()}
RAISE = np.zeros(256); 
for _i, _r in SID.values(): RAISE[_i] = _r
ROADY = np.zeros(256, bool); ROADY[[SID[k][0] for k in ('asphalt', 'asphalt_old', 'concrete', 'dirt', 'footpath', 'kerb', 'kerb_yb', 'kerb_bw', 'median', 'median_hard', 'shoulder', 'path')]] = True
TOL = np.where(ROADY, .018, .07)               # contract: 3 cm on roads, 10 cm elsewhere
MEDIAN = [SID[k][0] for k in ('median', 'median_hard', 'kerb_yb')]; KERBS = [SID[k][0] for k in ('kerb', 'kerb_yb', 'kerb_bw')]; YSCALE = .002
W = {}
from ground_kerbs import kerb_class, kerb_plain

def init():
    L, P = load('level'), load('polys'); W['g'] = Grid(L['h'] / 100.0); W['seg'] = P['segs2']; W['cell'] = P['cell']
    W['sid'] = np.array([SID[k][0] for k, _ in P['polys']], np.uint8); W['poly'] = np.array([p for _, p in P['polys']], dtype=object); W['ptree'] = STRtree(W['poly'])
    E = [e for e in L['edges'] if not (e['bridge'] or e['tunnel'] or e['emb']) and e['cls'] != 'foot']; W['ln'] = np.array([LineString(e['p']) for e in E], dtype=object); W['hw'] = np.array([e['w'] / 2 for e in E]); W['ltree'] = STRtree(W['ln']); W['big'] = np.array([e['cls'] not in ('residential', 'service') for e in E])
    D = [d for d in L['decks']]; W['deck'] = np.array([LineString(d['p']).buffer(d['w'] / 2, cap_style='flat') for d in D], dtype=object); W['dtree'] = STRtree(W['deck']); W['dinfo'] = [(LineString(d['p']), cum(d['p']), d['y']) for d in D]
    B = [shapely.Polygon(way_xz(b)) for b in load_osm('buildings') if b['type'] == 'way' and len(b['geometry']) > 3]; W['bld'] = np.array(B, dtype=object); W['btree'] = STRtree(W['bld'])
    W['nose'] = P['nose']; W['ntree'] = cKDTree(P['nose'][:, :2]) if len(P['nose']) else None
    W['shore'] = [shapely.boundary(w['poly']) for w in L['water']]
    f = f'{BUILD}/paint.pkl'; W['paint'] = load('paint') if os.path.exists(f) else None

def split_segments(g, k, tol):
    """Inserts points on every noded segment until the height grid along it is met within tol (one value per segment). Global, so tiles agree."""
    o = np.array([TX0, TZ0]); a, b = k[:, :2].astype(np.int64), k[:, 2:].astype(np.int64); out = []
    for _ in range(9):
        A, B = a * Q + o, b * Q + o; d = B - A; ln = np.hypot(*d.T); ya, yb = g.at(*A.T), g.at(*B.T); worst = np.zeros(len(a)); wt = np.full(len(a), .5)
        for t in np.linspace(.1, .9, 9):
            e = np.abs(g.at(*(A + d * t).T) - ya * (1 - t) - yb * t); m = e > worst; worst[m] = e[m]; wt[m] = t
        s = ((worst > tol) & (ln > 1.0)) | (ln > 24)
        out.append(np.hstack([a[~s], b[~s]]))
        if not s.any(): break
        wt = np.where(ln > 24, .5, wt); m = np.round((a[s] + (b[s] - a[s]) * wt[s][:, None])).astype(np.int64); a, b, tol = np.vstack([a[s], m]), np.vstack([m, b[s]]), np.r_[tol[s], tol[s]]
        z = (a != b).any(1); a, b, tol = a[z], b[z], tol[z]
    else: out.append(np.hstack([a, b]))
    return np.unique(np.vstack(out), axis=0)

def noise(x, z, s, seed=0):
    x, z = x / s, z / s; i, j = np.floor(x).astype(np.int64), np.floor(z).astype(np.int64); u, v = x - i, z - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    h = lambda a, b: (((a * 374761393 + b * 668265263 + seed * 982451653) ^ ((a * 374761393 + b * 668265263) >> 13)) * 1274126177 & 0xffff) / 65535.0
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v

def raster(polys, ids, x0, z0):
    """Exact cell-centre fill: parity of outline crossings along each row. Disjoint polygons share one parity plane per surface."""
    N, c = 1024, .25; out = np.zeros((N, N), np.uint8)
    for s in np.unique(ids):
        co, ix = shapely.get_coordinates(shapely.get_rings(shapely.get_parts(polys[ids == s])), return_index=True); m = ix[1:] == ix[:-1]; a, b = co[:-1][m] - [x0, z0], co[1:][m] - [x0, z0]
        r0, r1 = np.ceil(np.minimum(a[:, 1], b[:, 1]) / c - .5).astype(int), np.ceil(np.maximum(a[:, 1], b[:, 1]) / c - .5).astype(int); r0, r1 = np.clip(r0, 0, N), np.clip(r1, 0, N); n = r1 - r0; k = n > 0
        if not k.any(): continue
        a, b, r0, n = a[k], b[k], r0[k], n[k]; e = np.repeat(np.arange(len(n)), n); row = np.arange(n.sum()) - np.repeat(np.cumsum(n) - n, n) + r0[e]
        x = a[e, 0] + (b[e, 0] - a[e, 0]) * ((row + .5) * c - a[e, 1]) / (b[e, 1] - a[e, 1]); col = np.clip(np.ceil(x / c - .5), 0, N).astype(int)
        t = np.zeros((N, N + 1), np.uint8); np.bitwise_xor.at(t, (row, col), 1); out[np.bitwise_xor.accumulate(t[:, :N], 1) == 1] = s
    return out

def write_mesh(path, x, y, z, surf, ao, nx, nz, u, wear, tri):
    y0 = math.floor(y.min() / YSCALE - 1) * YSCALE; v = np.zeros(len(x), np.dtype([('x', '<u2'), ('z', '<u2'), ('y', '<u2'), ('s', 'u1'), ('ao', 'u1'), ('nx', 'i1'), ('nz', 'i1'), ('u', 'u1'), ('w', 'u1')]))
    v['x'], v['z'] = np.rint(x / 256 * 65535).clip(0, 65535), np.rint(z / 256 * 65535).clip(0, 65535); v['y'] = np.rint((y - y0) / YSCALE); v['s'], v['u'] = surf, np.rint(u); v['ao'], v['w'] = (np.rint(np.asarray(ao) / 15) * 15).clip(0, 255), (np.rint(np.asarray(wear) / 17) * 17).clip(0, 255); v['nx'], v['nz'] = (np.rint(nx * 63) * 2).clip(-126, 126), (np.rint(nz * 63) * 2).clip(-126, 126)
    k = np.isin(v['s'], [9, 10]); v['w'][k] = (v['w'][k] & 252) | (np.asarray(wear)[k].astype(np.int64) & 3)      # paint class of a kerb, see low2
    X, Z = v['x'].astype(np.int64), v['z'].astype(np.int64); a, b, c = tri.T; down = (X[b] - X[a]) * (Z[c] - Z[a]) - (X[c] - X[a]) * (Z[b] - Z[a]) > 0; tri = np.where(down[:, None], tri[:, ::-1], tri)      # slivers can turn over when rounded
    t = tri.astype('<u2' if len(x) <= 65535 else '<u4')
    with open(path, 'wb') as f: f.write(struct.pack('<4sIIff', b'HGR1', len(x), t.size, y0, YSCALE)); f.write(v.tobytes()); f.write(t.tobytes())

def morton(x, z):
    r = np.zeros(len(x), np.int64)
    for b in range(10): r |= ((x >> b) & 1) << (2 * b) | ((z >> b) & 1) << (2 * b + 1)
    return r

def tile(ij):
    i, j = ij; x0, z0 = i * TILE, j * TILE; g = W['g']; org = np.array([x0, z0]); bx = box(x0, z0, x0 + TILE, z0 + TILE); ki, kj = i - TI0, j - TJ0
    seg = W['seg'][W['cell'][(ki, kj)]] - np.array([ki, kj, ki, kj]) * 65536                       # units of 1/256 m inside the tile
    code = seg[:, [0, 2]] * 100003 + seg[:, [1, 3]]; uq, inv = np.unique(code.ravel(), return_inverse=True); V = np.stack([uq // 100003, uq % 100003], 1); S = inv.reshape(-1, 2)
    S = S[S[:, 0] != S[:, 1]]; near = W['ptree'].query(bx); P = shapely.clip_by_rect(W['poly'][near], x0, z0, x0 + TILE, z0 + TILE); ok = shapely.area(P) > 0; P, pid = P[ok], W['sid'][near][ok]
    prs = shapely.get_parts(P, return_index=True); P, pid = prs[0], pid[prs[1]]; k = shapely.get_type_id(P) == 3; P, pid = P[k], pid[k]; bad = ~shapely.is_valid(P); P[bad] = shapely.buffer(P[bad], 0); pt = STRtree(P)
    def classify(T, X):
        c = (X[T[:, 0]] + X[T[:, 1]] + X[T[:, 2]]) / 3; q = shapely.points(c); r = pt.query(q, predicate='intersects'); s = np.zeros(len(T), np.uint8); s[r[0]] = pid[r[1]]
        z = np.flatnonzero(s == 0)
        if len(z): s[z] = pid[pt.nearest(q[z])]
        return s
    Vm = V * Q + org; lat = np.arange(1, 64) * 4.0; gx, gz = np.meshgrid(lat + x0, lat + z0); cx, cz = np.meshgrid(np.arange(64) * 4.0 + 2 + x0, np.arange(64) * 4.0 + 2 + z0); C = np.vstack([np.stack([gx.ravel(), gz.ravel()], 1), np.stack([cx.ravel(), cz.ravel()], 1)])
    ux, uz = np.meshgrid(np.arange(65) * 4.0 + x0, np.arange(65) * 4.0 + z0); hh = g.at(ux, uz); jj, ii = np.nonzero(np.abs(hh[1:, 1:] + hh[:-1, :-1] - hh[1:, :-1] - hh[:-1, 1:]) > .07)      # cells that are not flat: finer candidates
    if len(jj): o_ = np.array([(a_, b_) for a_ in (.7, 2.0, 3.3) for b_ in (.7, 2.0, 3.3) if (a_, b_) != (2.0, 2.0)]); C = np.vstack([C, (np.stack([ii, jj], 1)[:, None] * 4.0 + o_[None]).reshape(-1, 2) + [x0, z0]])
    Cy = g.at(*C.T); used = np.zeros(len(C), bool)
    pts = Vm - org; cp = shapely.points(C)
    for it in range(12):
        t = triangle.triangulate({'vertices': pts, 'segments': S}, 'pQ'); X = t['vertices'] + org; T = t['triangles']; sf = classify(T, X)
        if it == 11: break
        Y = g.at(*X.T); a, b, c_ = X[T[:, 0]], X[T[:, 1]], X[T[:, 2]]; tr = STRtree(shapely.polygons(np.stack([a, b, c_, a], 1))); r = tr.query(cp[~used], predicate='intersects'); free = np.flatnonzero(~used); pi, ti = free[r[0]], r[1]
        d = (b[ti, 0] - a[ti, 0]) * (c_[ti, 1] - a[ti, 1]) - (c_[ti, 0] - a[ti, 0]) * (b[ti, 1] - a[ti, 1]); d = np.where(np.abs(d) < 1e-9, 1e-9, d); p = C[pi]
        w1 = ((p[:, 0] - a[ti, 0]) * (c_[ti, 1] - a[ti, 1]) - (c_[ti, 0] - a[ti, 0]) * (p[:, 1] - a[ti, 1])) / d; w2 = ((b[ti, 0] - a[ti, 0]) * (p[:, 1] - a[ti, 1]) - (p[:, 0] - a[ti, 0]) * (b[ti, 1] - a[ti, 1])) / d
        err = np.abs(Y[T[ti, 0]] * (1 - w1 - w2) + Y[T[ti, 1]] * w1 + Y[T[ti, 2]] * w2 - Cy[pi]) / TOL[sf[ti]]; inner = np.minimum(np.minimum(w1, w2), 1 - w1 - w2) * np.sqrt(np.abs(d)); m = (err > 1) & (inner > .25) & (sf[ti] != SID['hole'][0])
        if not m.any(): break
        o = np.lexsort((-err[m], ti[m])); tt, pp = ti[m][o], pi[m][o]; first = np.r_[True, tt[1:] != tt[:-1]]; new = np.unique(pp[first]); used[new] = True; pts = np.vstack([pts, np.rint((C[new] - org) / Q) * Q])
    if len(X) > len(pts): pass
    X = np.rint((X - org) / Q) * Q + org; keep = sf != SID['hole'][0]; hole_tris = T[~keep]
    cr = (X[T[:, 1], 0] - X[T[:, 0], 0]) * (X[T[:, 2], 1] - X[T[:, 0], 1]) - (X[T[:, 2], 0] - X[T[:, 0], 0]) * (X[T[:, 1], 1] - X[T[:, 0], 1]); keep &= np.abs(cr) > 1e-7; area = np.bincount(sf, np.abs(cr) / 2, 256)
    T = np.where((cr > 0)[:, None], T[:, ::-1], T)[keep]; sf = sf[keep]                                 # counter-clockwise seen from above (y up, z south)
    H = g.at(*X.T); e = 1.0; nx = (g.at(X[:, 0] - e, X[:, 1]) - g.at(X[:, 0] + e, X[:, 1])) / 2; nz = (g.at(X[:, 0], X[:, 1] - e) - g.at(X[:, 0], X[:, 1] + e)) / 2; l = 1 / np.sqrt(nx * nx + nz * nz + 1); nx, nz = nx * l, nz * l
    # nearest road for each point: signed offset and distance along
    q = shapely.points(X); r = W['ltree'].query(q, predicate='dwithin', distance=34.0); hwv = W['hw'][r[1]]; d = shapely.distance(q[r[0]], W['ln'][r[1]]); o = np.lexsort((d - hwv, r[0])); r0, r1, d = r[0][o], r[1][o], d[o]; first = np.r_[True, r0[1:] != r0[:-1]] if len(r0) else np.zeros(0, bool)
    ed, off, sal = np.full(len(X), -1), np.full(len(X), 99.0), np.zeros(len(X)); ed[r0[first]] = r1[first]; off[r0[first]] = d[first]; k = ed >= 0
    if k.any():
        ln = W['ln'][ed[k]]; s = shapely.line_locate_point(ln, q[k]); sal[k] = s; L = shapely.length(ln); p0, p1 = shapely.get_coordinates(shapely.line_interpolate_point(ln, np.maximum(s - .2, 0))), shapely.get_coordinates(shapely.line_interpolate_point(ln, np.minimum(s + .2, L))); dd = p1 - p0; v = X[k] - p0
        side = np.sign(dd[:, 0] * v[:, 1] - dd[:, 1] * v[:, 0]); lat_ = off[k] * side                 # positive = right of travel
    hw = np.where(k, W['hw'][ed], 1.0); u_road = np.full(len(X), 128.0); 
    if k.any(): u_road[k] = 127.5 + 127.5 * np.clip(lat_ / hw[k], -1, 1)
    edge = np.maximum(off - hw, 0); sh = np.full(len(X), 99.0)
    for b in W['shore']:
        if b.intersects(bx) or b.distance(bx) < 40: sh = np.minimum(sh, shapely.distance(q, b))
    ao = np.full(len(X), 255.0); rr = W['btree'].query(q, predicate='dwithin', distance=2.6)
    if len(rr[0]): db = np.full(len(X), 9.0); np.minimum.at(db, rr[0], shapely.distance(q[rr[0]], W['bld'][rr[1]])); ao = np.minimum(ao, 170 + 85 * np.clip(db / 2.5, 0, 1))
    rr = W['dtree'].query(q, predicate='dwithin', distance=2.0)
    for a, b in zip(*rr):
        L_, sc, yy = W['dinfo'][b]; over = np.interp(L_.project(q[a]), sc, yy) - H[a]
        if over > .5: ao[a] = min(ao[a], 95 + 9 * min(over, 14) + 12 * shapely.distance(q[a], W['deck'][b]))
    old = np.where(k, ~W['big'][ed], True); wear = np.clip(60 + 150 * (.55 * noise(X[:, 0], X[:, 1], 37, 1) + .3 * noise(X[:, 0], X[:, 1], 11, 2) + .15 * noise(X[:, 0], X[:, 1], 4, 3)) + np.where(old, 35, -25), 0, 255)
    fac, tilt = np.ones(len(X)), np.zeros((len(X), 2))                                              # the ends of medians slope down over .6 m
    if W['ntree'] is not None:
        dn, kn = W['ntree'].query(X, distance_upper_bound=1.5); on = np.flatnonzero(np.isfinite(dn)); N = W['nose'][kn[on]]; t_ = ((X[on] - N[:, :2]) * N[:, 2:]).sum(1); fac[on] = np.clip(.15 + .85 * t_ / .6, .15, 1); k_ = t_ < .55; tilt[on[k_]] = -N[k_, 2:] * .28
    rise = lambda pi, s: RAISE[s] * np.where(np.isin(s, MEDIAN), fac[pi], 1.0)
    # one vertex per (point, surface[, kerb phase])
    vx, vz, vy, vs, va, vnx, vnz, vu, vw, tr_out = [], [], [], [], [], [], [], [], [], []; nv = 0
    def emit(pi, y, s, ao_, n1, n2, u, w, T3):
        nonlocal nv
        for l, a in zip((vx, vz, vy, vs, va, vnx, vnz, vu, vw), (X[pi, 0] - x0, X[pi, 1] - z0, y, s, ao_, n1, n2, u, w)): l.append(np.broadcast_to(a, len(pi)))
        tr_out.append(T3 + nv); nv += len(pi)
    cen = X[T].mean(1); sf = np.where((sf == 10) & kerb_plain(cen[:, 0], cen[:, 1]), 7, sf).astype(sf.dtype)      # unpainted footpath kerbs
    iskerb = np.isin(sf, KERBS); phase = np.zeros(len(T), np.int64); phase[iskerb] = np.floor(sal[T[iskerb]].min(1) / 32)
    kc = np.where(np.isin(sf, [9, 10]), kerb_class(cen[:, 0], cen[:, 1]), 0).astype(np.int64); phase = phase + (kc << 16)      # paint class of the kerb, see kerb_class
    key = T * 256 + sf[:, None] + (phase[:, None] << 40); uq, inv = np.unique(key.ravel(), return_inverse=True); pi = (uq & ((1 << 40) - 1)) >> 8; s = (uq & 255).astype(np.uint8); ph = uq >> 40; pc = ph >> 16; ph = ph & 0xffff; low2 = lambda w, k, s: np.where(np.isin(s, [9, 10]), (np.asarray(w).astype(np.int64) & 252) | k, w)      # the two low bits of `wear` on kerbs
    u = np.where(np.isin(s, [1, 2, 3, 4]), u_road[pi], np.where(np.isin(s, KERBS), np.clip((sal[pi] - ph * 32) * 4, 0, 255), np.where(np.isin(s, [5, 6, 12]), np.clip(edge[pi] * 64, 0, 255), np.where(s == 19, np.clip(sh[pi] * 8, 0, 255), np.clip(edge[pi] * 8, 0, 255)))))
    tl = tilt[pi] * np.isin(s, MEDIAN)[:, None]
    emit(pi, H[pi] + rise(pi, s), s, ao[pi], nx[pi] + tl[:, 0], nz[pi] + tl[:, 1], u, low2(wear[pi], pc, s), inv.reshape(-1, 3))
    # faces where a raised surface meets a lower one
    ee = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); es = np.tile(sf, 3); lo, hi = ee.min(1), ee.max(1); code = lo * 10 ** 7 + hi; o = np.argsort(code, kind='stable'); ce = code[o]; pair = np.flatnonzero(ce[1:] == ce[:-1]); e1, e2 = o[pair], o[pair + 1]; up = RAISE[es[e1]] - RAISE[es[e2]]; m = np.abs(up) > .05; hiT = np.where(up > 0, e1, e2)[m]; loT = np.where(up > 0, e2, e1)[m]; nf = len(hiT)
    if nf:
        a, b = ee[hiT, 0], ee[hiT, 1]; dv = X[b] - X[a]; ll = np.maximum(np.hypot(*dv.T), 1e-6); fx, fz = -dv[:, 1] / ll, dv[:, 0] / ll; hs, ls = es[hiT], es[loT]     # upper triangle lies left of a->b seen from above, so the face looks right
        fs = np.where(np.isin(hs, KERBS), hs, np.where(np.isin(hs, [8, 11]), SID['kerb_yb'][0], SID['kerb'][0])).astype(np.uint8); sa, sb = sal[a], sal[b]; ph = np.floor(np.minimum(sa, sb) / 32) * 32; ua, ub = np.clip((sa - ph) * 4, 0, 255), np.clip((sb - ph) * 4, 0, 255)
        mid = (X[a] + X[b]) / 2; fc = np.tile(np.where(np.isin(fs, [9, 10]), kerb_class(mid[:, 0], mid[:, 1]), 0), 4)
        pi = np.concatenate([a, b, b, a]); y = np.concatenate([H[a] + rise(a, ls), H[b] + rise(b, ls), H[b] + rise(b, hs), H[a] + rise(a, hs)]); n = np.arange(nf); aa = np.concatenate([ao[a] * .78, ao[b] * .78, ao[b], ao[a]])
        # share corners between consecutive faces with nearly the same direction
        kk = np.stack([pi, np.rint(y / YSCALE).astype(np.int64), np.tile(np.rint(fx * 12).astype(np.int64), 4), np.tile(np.rint(fz * 12).astype(np.int64), 4), np.tile(fs, 4).astype(np.int64) * 4 + fc, np.concatenate([ua, ub, ub, ua]).astype(np.int64)], 1); _, fi, inv = np.unique(kk, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
        T3 = np.vstack([np.stack([n, n + 2 * nf, n + nf], 1), np.stack([n, n + 3 * nf, n + 2 * nf], 1)])
        emit(pi[fi], y[fi], np.tile(fs, 4)[fi], aa[fi], np.tile(fx, 4)[fi], np.tile(fz, 4)[fi], np.concatenate([ua, ub, ub, ua])[fi], low2(wear[pi][fi], fc[fi], np.tile(fs, 4)[fi]), inv[T3])
    cat = [np.concatenate(l) for l in (vx, vy, vz, vs, va, vnx, vnz, vu, vw)]; TT = np.vstack(tr_out)
    cx_, cz_ = cat[0][TT].mean(1), cat[2][TT].mean(1); TT = TT[np.lexsort((morton((cx_ * 2).astype(np.int64), (cz_ * 2).astype(np.int64)), cat[3][TT[:, 0]]))]; _, fi, inv = np.unique(TT.ravel(), return_index=True, return_inverse=True); rank = np.argsort(np.argsort(fi)); newid = rank[inv].reshape(-1, 3); oldid = _[np.argsort(fi)]
    write_mesh(f'{WORLD}/ground/t_{i}_{j}.bin', *[a[oldid] for a in cat], newid)
    sr = raster(P, pid, x0, z0); z = sr == 0
    if z.any():
        rc = np.argwhere(z); sr[z] = pid[pt.nearest(shapely.points(x0 + (rc[:, 1] + .5) * .25, z0 + (rc[:, 0] + .5) * .25))]
    rc = np.argwhere(sr == 10)
    if len(rc): k = kerb_plain(x0 + (rc[:, 1] + .5) * .25, z0 + (rc[:, 0] + .5) * .25); sr[rc[k, 0], rc[k, 1]] = 7
    sr.tofile(f'{WORLD}/surf/t_{i}_{j}.bin')
    np_, tp = paint(i, j, X, H, T, sf)
    return dict(ij=ij, verts=nv, tris=len(TT), faces=2 * nf, area=float(area.sum()), hole=float(area[SID['hole'][0]]), rounds=it, pv=np_, pt=tp)

def bump_mesh(b, g):
    """A speed breaker as painted strips with its real height (same profile as Bumps in src/bike/physics.ts)."""
    x, z, hd, ln, wd, h = b; a = math.radians(hd); d = np.array([math.sin(a), -math.cos(a)]); r = np.array([-d[1], d[0]]); m = np.linspace(-1, 1, 7); n = max(2, int(round((ln - .6) / .5))); cuts = np.r_[-ln / 2, np.linspace(-ln / 2 + .3, ln / 2 - .3, n + 1), ln / 2]
    V, C, T, N, Uc = [], [], [], [], []; rnd = int(abs(x) * 7 + abs(z) * 13); painted = rnd % 5 < 3; col2 = 2 if rnd % 2 else 1
    for k in range(len(cuts) - 1):
        col = 4 if k in (0, len(cuts) - 2) or not painted or k % 2 == 0 else col2; o = len(V) * 7
        for q in (k, k + 1):
            t = 0. if q in (0, len(cuts) - 1) else 1.; P = np.array([x, z]) + r * cuts[q] + d * (m * wd / 2)[:, None]; V.append(np.column_stack([P, g.at(P[:, 0], P[:, 1]) + h * (1 - m * m) * t + .008])); sl = 2 * m * h / (wd / 2) * t; N.append(d * (sl / np.sqrt(1 + sl * sl))[:, None]); C.append(np.full(7, col)); Uc.append(np.linspace(0, wd * 16, 7))
        e = np.arange(6) + o; T += [np.stack([e, e + 1, e + 8], 1), np.stack([e, e + 8, e + 7], 1)]
    V = np.vstack(V); T = np.vstack(T); p_ = V[T][:, :, :2]; cr = (p_[:, 1, 0] - p_[:, 0, 0]) * (p_[:, 2, 1] - p_[:, 0, 1]) - (p_[:, 2, 0] - p_[:, 0, 0]) * (p_[:, 1, 1] - p_[:, 0, 1]); T = np.where((cr > 0)[:, None], T[:, ::-1], T)
    return V, np.concatenate(C), np.vstack(N), np.clip(np.concatenate(Uc), 0, 255), T

def paint(i, j, X, H, T, sf):
    """Clips paint strokes against the asphalt triangles so that they lie exactly on the mesh, 6 mm up; adds speed breakers."""
    f = f'{WORLD}/paint/t_{i}_{j}.bin'; x0, z0 = i * TILE, j * TILE; pk = W['paint']; g_ = W['g']; out = []; nv = 0
    def add(x, y, z, col, nx, nz, u, wear, tri):
        nonlocal nv
        out.append((x, y, z, col, nx, nz, u, wear, tri + nv)); nv += len(x)
    if pk is not None:
        sel = pk['tree'].query(box(x0, z0, x0 + TILE, z0 + TILE)); road = np.isin(sf, [1, 2, 3]); T = T[road]
        if len(sel) and len(T):
            A = X[T]; tp = shapely.polygons(np.concatenate([A, A[:, :1]], 1)); tt = STRtree(tp); quads = pk['geom'][sel]; r = tt.query(quads, predicate='intersects'); g = shapely.intersection(quads[r[0]], tp[r[1]]); ok = shapely.area(g) > 2e-4; g, si, ti = g[ok], sel[r[0][ok]], r[1][ok]; k = shapely.get_type_id(g) == 3; g, si, ti = g[k], si[k], ti[k]
            co, ix = shapely.get_coordinates(shapely.get_exterior_ring(g), return_index=True)
            if len(co):
                last = np.r_[ix[1:] != ix[:-1], True]; co, ix = co[~last], ix[~last]                     # drop closing points
                a, b, c = A[ti[ix], 0], A[ti[ix], 1], A[ti[ix], 2]; ha, hb, hc = H[T[ti[ix], 0]], H[T[ti[ix], 1]], H[T[ti[ix], 2]]; d = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1])
                w1 = ((co[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (co[:, 1] - a[:, 1])) / d; w2 = ((b[:, 0] - a[:, 0]) * (co[:, 1] - a[:, 1]) - (co[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1])) / d; y = ha * (1 - w1 - w2) + hb * w1 + hc * w2 + .006
                st = np.flatnonzero(np.r_[True, ix[1:] != ix[:-1]]); n = np.diff(np.r_[st, len(ix)]); tri = []
                for m in range(3, n.max() + 1): q = st[n >= m]; tri.append(np.stack([q, q + m - 2, q + m - 1], 1))          # convex fans, by vertex count
                tri = np.vstack(tri); p = co[tri]; cr = (p[:, 1, 0] - p[:, 0, 0]) * (p[:, 2, 1] - p[:, 0, 1]) - (p[:, 2, 0] - p[:, 0, 0]) * (p[:, 1, 1] - p[:, 0, 1]); tri = np.where((cr > 0)[:, None], tri[:, ::-1], tri)[np.abs(cr) > 1e-6]
                q = si[ix]; nx = (g_.at(co[:, 0] - 1, co[:, 1]) - g_.at(co[:, 0] + 1, co[:, 1])) / 2; nz = (g_.at(co[:, 0], co[:, 1] - 1) - g_.at(co[:, 0], co[:, 1] + 1)) / 2; u = np.clip(((co - pk['org'][q]) * pk['dir'][q]).sum(1) * 16, 0, 255); wear = np.clip(pk['wear'][q] + 70 * (noise(co[:, 0], co[:, 1], 2.5, 5) - .4), 0, 255)
                add(co[:, 0] - x0, y, co[:, 1] - z0, pk['col'][q], nx, nz, u, wear, tri)
        for b in pk['bumps']:
            if not (x0 <= b[0] < x0 + TILE and z0 <= b[1] < z0 + TILE): continue
            V, C, N, Uc, T3 = bump_mesh(b, g_); add(np.clip(V[:, 0] - x0, 0, 256), V[:, 2], np.clip(V[:, 1] - z0, 0, 256), C, N[:, 0], N[:, 1], Uc, np.full(len(V), 60 + int(abs(b[0]) * 31) % 120), T3)
    if not nv:
        with open(f, 'wb') as h: h.write(struct.pack('<4sIIff', b'HGR1', 0, 0, 0.0, YSCALE))
        return 0, 0
    x, y, z, col, nx, nz, u, wear, tri = (np.concatenate(k) if k[0].ndim == 1 else np.vstack(k) for k in zip(*out))
    write_mesh(f, x, y, z, col, np.full(nv, 255), nx, nz, u, wear, tri); return nv, len(tri)

def main(only=None):
    c = Clock(); L, P = load('level'), load('polys')
    if 'segs2' not in P:
        g = Grid(L['h'] / 100.0); k = P['seg']; m = (k[:, :2] + k[:, 2:]) / 2 * Q + [TX0, TZ0]; R = [e for e in L['edges'] if not (e['bridge'] or e['tunnel'] or e['emb'])]; rt = STRtree([LineString(e['p']).buffer(e['w'] / 2 + 3.2, quad_segs=2) for e in R]); tol = np.full(len(k), .06); tol[rt.query(shapely.points(m), predicate='intersects')[0]] = .014
        s = split_segments(g, k, tol); c(len(P['seg']), 'segments ->', len(s), 'after fitting heights')
        K = 65536; cell = {}; mid = s[:, :2] + s[:, 2:]; ci, cj = mid[:, 0] // (2 * K), mid[:, 1] // (2 * K); onx = (s[:, 0] == s[:, 2]) & (s[:, 0] % K == 0); onz = (s[:, 1] == s[:, 3]) & (s[:, 1] % K == 0); idx = np.arange(len(s))
        ti = np.concatenate([ci, ci[onx] - 1, ci[onz]]); tj = np.concatenate([cj, cj[onx], cj[onz] - 1]); ii = np.concatenate([idx, idx[onx], idx[onz]]); code = ti * 1000 + tj; o = np.argsort(code, kind='stable'); code, ii = code[o], ii[o]; st = np.flatnonzero(np.r_[True, code[1:] != code[:-1]])
        for a, b in zip(st, np.r_[st[1:], len(code)]): cell[(int(code[a] // 1000), int(code[a] % 1000))] = ii[a:b]
        P['segs2'], P['cell'] = s, cell; save('polys', P)
    for d in ('ground', 'paint', 'surf'): os.makedirs(f'{WORLD}/{d}', exist_ok=True)
    T = only or tiles()
    if len(T) == 1: init(); R = [tile(T[0])]
    else:
        with mp.get_context('spawn').Pool(4, init) as pool:
            R = []
            for r in pool.imap_unordered(tile, T, chunksize=3): R.append(r)
    t = np.array([r['tris'] for r in R]); c(f"{len(R)} tiles, triangles mean {t.mean():.0f} p95 {np.percentile(t, 95):.0f} max {t.max()}, faces {sum(r['faces'] for r in R)}, paint {sum(r['pt'] for r in R)}, area off {sum(r['area'] for r in R) - len(R) * 65536:.2f} m2")
    if not only: save('mesh_stats', R)

if __name__ == '__main__': main([tuple(map(int, a.split(','))) for a in sys.argv[1:]] or None)
