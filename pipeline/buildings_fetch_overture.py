"""Fast Overture extract for the play area.
tools/fetch-overture.py lets DuckDB walk every file on S3, which takes minutes. This one asks the STAC catalogue which
partition file covers us, reads its footer, downloads only the matching row groups (parallel HTTP ranges) into a sparse
local copy, and queries that. About 20 MB instead of 500 MB.
Usage: data/.venv/bin/python pipeline/buildings_fetch_overture.py building place [...]   -> data/raw/ov_<layer>.json"""
import json, os, ssl, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
import certifi, duckdb

REL = '2026-12-16.0'
THEME = {'building': 'buildings', 'building_part': 'buildings', 'place': 'places', 'infrastructure': 'base', 'land_cover': 'base', 'land_use': 'base', 'water': 'base'}
import sys as _sys
_sys.path.insert(0, 'pipeline')
import geo
W, S, E, N = geo.PLAY[1], geo.PLAY[0], geo.PLAY[3], geo.PLAY[2]
CTX = ssl.create_default_context(cafile=certifi.where())
TMP = 'data/raw/overture'
hit = lambda b: b[0] < E and b[2] > W and b[1] < N and b[3] > S


def get(url, rng=None, tries=4):
    for t in range(tries):
        try:
            req = urllib.request.Request(url, headers={'Range': f'bytes={rng[0]}-{rng[1] - 1}'} if rng else {})
            with urllib.request.urlopen(req, timeout=40, context=CTX) as r:
                return r.read()
        except Exception:
            if t == tries - 1:
                raise
            time.sleep(1 + t)


def files(kind):
    base = f'https://stac.overturemaps.org/{REL}/{THEME[kind]}/{kind}/'
    col = json.loads(get(base + 'collection.json'))
    boxes = col['extent']['spatial']['bbox'][1:]  # [0] is the whole layer, the rest follow the items in order
    items = [l['href'] for l in col['links'] if l['rel'] == 'item']
    picks = [i for i, b in enumerate(boxes) if hit(b)] if len(boxes) == len(items) else range(len(items))
    out = []
    for i in picks:
        it = json.loads(get(urllib.parse.urljoin(base, items[i])))
        if hit(it['bbox']):
            out.append(next(v['href'] for v in it['assets'].values() if v['href'].startswith('https') and '.parquet' in v['href']))
    return out


def sparse(c, url, path):
    """Local copy of `url` holding only the footer and the row groups that meet the box."""
    size = int(urllib.request.urlopen(urllib.request.Request(url, method='HEAD'), timeout=40, context=CTX).headers['Content-Length'])
    tail = get(url, (size - 8, size))
    foot = int.from_bytes(tail[:4], 'little') + 8
    with open(path, 'wb') as f:
        f.truncate(size)
        f.write(b'PAR1')
        f.seek(size - foot)
        f.write(get(url, (size - foot, size)))
    rows = c.execute(f"""SELECT row_group_id, path_in_schema, stats_min, stats_max, total_compressed_size,
        least(data_page_offset, coalesce(dictionary_page_offset, data_page_offset)) FROM parquet_metadata('{path}')""").fetchall()
    groups = {}
    for g, name, lo, hi, n, off in rows:
        d = groups.setdefault(g, {'lo': 1 << 62, 'hi': 0})
        d['lo'], d['hi'] = min(d['lo'], off), max(d['hi'], off + n)
        if name.startswith('bbox'):
            d[name[-4:]] = float(lo if name.endswith('min') else hi)
    want = [d for d in groups.values() if hit([d['xmin'], d['ymin'], d['xmax'], d['ymax']])]
    parts = [(o, min(o + (1 << 20), d['hi'])) for d in want for o in range(d['lo'], d['hi'], 1 << 20)]
    with ThreadPoolExecutor(12) as ex, open(path, 'r+b') as f:
        for (lo, _), data in zip(parts, ex.map(lambda r: get(url, r), parts)):
            f.seek(lo)
            f.write(data)
    return len(want), len(groups), sum(b - a for a, b in parts)


def main():
    os.makedirs(TMP, exist_ok=True)
    c = duckdb.connect()
    c.execute("SET memory_limit='1200MB'; SET threads=4; INSTALL spatial; LOAD spatial;")
    for k in sys.argv[1:]:
        t0, paths = time.time(), []
        for i, url in enumerate(files(k)):
            p = f'{TMP}/{k}_{i}.parquet'
            print(k, 'row groups %d of %d, %.1f MB' % (lambda r: (r[0], r[1], r[2] / 1e6))(sparse(c, url, p)), flush=True)
            paths.append(p)
        out = f'data/raw/ov_{k}.json'
        c.execute(f"""COPY (SELECT * EXCLUDE (geometry, bbox), ST_AsGeoJSON(geometry) AS geom FROM read_parquet({paths!r})
          WHERE bbox.xmin < {E} AND bbox.xmax > {W} AND bbox.ymin < {N} AND bbox.ymax > {S}) TO '{out}.tmp' (FORMAT JSON)""")
        os.replace(out + '.tmp', out)
        for p in paths:
            os.remove(p)
        print(k, sum(1 for _ in open(out)), 'rows', round(time.time() - t0, 1), 's', flush=True)


if __name__ == '__main__':
    main()
