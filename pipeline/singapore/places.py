"""The map's places, ambient audio points, and the distribution pack.

places.json carries every named place the map, the search and the jobs use.
The local names here are what a Singapore road sign or MRT sign would show.
"""
import gzip
import json
from pathlib import Path

from geo import ROOT, WORLD, Clock, load, ll2xz

# (id, name, local, kind, lon, lat, r, keywords)
PLACES = [
    ('marina-bay-sands', 'Marina Bay Sands', '滨海湾金沙', 'hotel', 103.8607, 1.2834, 150, 'hotel casino skypark mall 滨海湾金沙'),
    ('gardens-by-the-bay', 'Gardens by the Bay', '滨海湾花园', 'park', 103.8660, 1.2830, 260, 'gardens supertrees conservatory cloud forest 花园'),
    ('merlion-park', 'Merlion Park', '鱼尾狮公园', 'park', 103.8544, 1.2868, 60, 'merlion lion fountain 鱼尾狮'),
    ('artscience-museum', 'ArtScience Museum', '艺术科学博物馆', 'museum', 103.8597, 1.2838, 60, 'museum lotus artscience 博物馆'),
    ('marina-bay', 'Marina Bay waterfront', '滨海湾', 'lake', 103.8553, 1.2870, 0, 'bay water promenade 滨海湾'),
    ('raffles-place', 'Raffles Place', '莱佛士坊', 'office', 103.8510, 1.2845, 120, 'cbd financial raffles mrt 莱佛士坊'),
    ('clarke-quay', 'Clarke Quay', '克拉码头', 'nightlife', 103.8460, 1.2890, 100, 'riverside bars clarke quay mrt 克拉码头'),
    ('chinatown', 'Chinatown', '牛车水', 'district', 103.8460, 1.2820, 180, 'chinatown shophouses hawker 牛车水'),
    ('kampong-glam', 'Kampong Glam', '甘榜格南', 'district', 103.8590, 1.3015, 130, 'sultan mosque arab street 甘榜格南'),
    ('little-india', 'Little India', '小印度', 'district', 103.8495, 1.3043, 140, 'mustafa temple serangoon 小印度'),
    ('fort-canning', 'Fort Canning Park', '福康宁公园', 'park', 103.8455, 1.2930, 140, 'fort canning hill park 福康宁'),
    ('national-gallery', 'National Gallery', '国家美术馆', 'museum', 103.8520, 1.2875, 70, 'gallery museum art 国家美术馆'),
    ('esplanade', 'Esplanade Theatres', '滨海艺术中心', 'theatre', 103.8555, 1.2915, 70, 'esplanade durian theatre 滨海艺术中心'),
    ('marina-square', 'Marina Square', '美年径', 'mall', 103.8575, 1.2925, 90, 'mall shopping millenia 美年广场'),
    ('suntec', 'Suntec City', '新达城', 'mall', 103.8580, 1.2965, 110, 'suntec fountain mall 新达城'),
    ('singapore-flyer', 'Singapore Flyer', '新加坡摩天观景轮', 'landmark', 103.8688, 1.2815, 70, 'flyer wheel ferris 摩天轮'),
    ('marina-barrage', 'Marina Barrage', '滨海堤坝', 'bridge', 103.8705, 1.2800, 80, 'barrage dam reservoir 滨海堤坝'),
    ('helix-bridge', 'Helix Bridge', '双螺旋桥', 'bridge', 103.8595, 1.2870, 0, 'helix bridge 双螺旋桥'),
    ('fullerton', 'The Fullerton Hotel', '富丽敦酒店', 'hotel', 103.8530, 1.2860, 50, 'fullerton hotel post office 富丽敦'),
    ('shenton-way', 'Shenton Way', '珊顿道', 'office', 103.8455, 1.2780, 100, 'shenton cbd towers 珊顿道'),
    ('masjid-sultan', 'Masjid Sultan', '苏丹回教堂', 'mosque', 103.8600, 1.3020, 40, 'sultan mosque 甘榜格南 苏丹回教堂'),
    ('buddha-tooth', 'Buddha Tooth Relic Temple', '佛牙寺', 'temple', 103.8445, 1.2815, 40, 'temple buddha chinatown 佛牙寺'),
    ('sri-mariamman', 'Sri Mariamman Temple', '马里安曼庙', 'temple', 103.8440, 1.2830, 40, 'temple hindu chinatown 马里安曼兴都庙'),
    ('marina-east', 'Marina East Park', '滨海东花园', 'park', 103.8685, 1.2770, 120, 'park east lawn 滨海东'),
]

AUDIO = [
    ('marina-bay-sands', 'marina-bay-sands'), ('gardens-by-the-bay', 'gardens-by-the-bay'),
    ('merlion-park', 'merlion-park'), ('raffles-place', 'raffles-place'), ('clarke-quay', 'clarke-quay'),
    ('chinatown', 'chinatown'), ('kampong-glam', 'kampong-glam'), ('little-india', 'little-india'),
    ('fort-canning', 'fort-canning'), ('suntec', 'suntec'), ('esplanade', 'esplanade'),
    ('marina-barrage', 'marina-barrage'),
]


def places():
    out = []
    for pid, name, local, kind, lon, lat, r, kw in PLACES:
        x, z = ll2xz(lat, lon)
        x, z = float(x), float(z)
        out.append(dict(id=pid, name=name, te=local, kind=kind, x=round(x), z=round(z), r=r, src='osm',
                        keywords=kw))
    return out


def main():
    c = Clock()
    pl = places()
    here = Path(WORLD).parent
    (here / 'ui').mkdir(exist_ok=True)
    (here / 'ui' / 'map.json').write_text(json.dumps({'places': pl}, ensure_ascii=False, separators=(',', ':')))
    (here / 'audio').mkdir(exist_ok=True)
    keep = [p for p in pl if p['id'] in {a for a, _ in AUDIO}]
    hm = json.loads(Path(WORLD, 'height.json').read_text())
    audio = dict(source='OpenStreetMap contributors, ODbL', x0=hm['x0'], z0=hm['z0'], step=32,
                 nx=int((hm['nx'] * hm['step']) / 32), nz=int((hm['nz'] * hm['step']) / 32), ch=7,
                 points=[[p['kind'], float(p['x']), float(p['z']), 0, p['name']] for p in keep])
    (here / 'audio' / 'places.json').write_text(json.dumps(audio, separators=(',', ':'), ensure_ascii=False))
    c(f'{len(pl)} places, {len(keep)} audio points')


def pack():
    """Gzip the ground tiles and write manifest.json."""
    import struct
    for k in ('ground', 'paint', 'surf'):
        for p in (Path(WORLD) / k).glob('t_*.bin'):
            raw = p.read_bytes()
            if raw[:2] != b'\x1f\x8b':
                p.write_bytes(gzip.compress(raw, 8, mtime=0))
    import hashlib, os
    F = {}
    w = Path(WORLD)
    for r, _, fs in os.walk(w):
        for f in sorted(fs):
            if f == 'manifest.json' or f.startswith('.'): continue
            b = (Path(r) / f).read_bytes()
            F[str(Path(r).relative_to(w) / f)] = [len(b), hashlib.sha1(b).hexdigest()[:12]]
    (w / 'manifest.json').write_text(json.dumps({'files': dict(sorted(F.items()))}, separators=(',', ':')))
    print('  manifest:', len(F), 'files')


if __name__ == '__main__':
    main()
