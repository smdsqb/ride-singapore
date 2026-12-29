"""Fetches only the two 1024 px blocks of the Copernicus GLO-30 COG that cover the play area (HTTP range requests, resumable).
Writes data/raw/dem_cop30.npz with the same keys as tools/fetch-dem.py."""
from geo import *
import struct, zlib, subprocess
U = ('https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N01_00_E103_00_DEM/Copernicus_DSM_COG_10_N01_00_E103_00_DEM.tif' if SINGAPORE
     else 'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N17_00_E078_00_DEM/Copernicus_DSM_COG_10_N17_00_E078_00_DEM.tif')
D = f'{RAW}/cop30'; os.makedirs(D, exist_ok=True)

def rng(a, n, name):
    """n bytes from offset a, in 256 kB pieces, 6 at a time, each retried."""
    from concurrent.futures import ThreadPoolExecutor
    def piece(o):
        f = f'{D}/{name}_{o}.part'; want = min(262144, a + n - o)
        for _ in range(12):
            if os.path.exists(f) and os.path.getsize(f) == want: break
            subprocess.run(['curl', '-sS', '--max-time', '60', '-r', f'{o}-{o + want - 1}', '-o', f, U])
        return open(f, 'rb').read()
    with ThreadPoolExecutor(6) as ex: return b''.join(ex.map(piece, range(a, a + n, 262144)))

def main():
    c = Clock(); h = rng(0, 65536, 'head'); e = '<' if h[:2] == b'II' else '>'
    assert struct.unpack(e + 'H', h[2:4])[0] == 42, 'classic TIFF expected'
    o = struct.unpack(e + 'I', h[4:8])[0]; tags = {}
    size = {1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 12: 8}; fm = {1: 'B', 2: 'c', 3: 'H', 4: 'I', 12: 'd'}
    for i in range(struct.unpack(e + 'H', h[o:o + 2])[0]):
        t, ty, n, v = struct.unpack(e + 'HHI4s', h[o + 2 + 12 * i:o + 14 + 12 * i])
        if ty not in fm: continue
        b = v if size[ty] * n <= 4 else h[struct.unpack(e + 'I', v)[0]:][:size[ty] * n]
        tags[t] = struct.unpack(e + fm[ty] * n, b[:size[ty] * n])
    W, H, tw, th = (tags[k][0] for k in (256, 257, 322, 323)); comp, pred = tags[259][0], tags.get(317, (1,))[0]
    print(W, H, tw, th, 'compression', comp, 'predictor', pred, 'scale', tags[33550][:2], 'tie', tags[33922])
    lon0, lat0, dx, dy = tags[33922][3], tags[33922][4], tags[33550][0], tags[33550][1]; across = (W + tw - 1) // tw
    N, S_, W_, E_ = (1.34, 1.24, 103.80, 103.90) if SINGAPORE else (17.49, 17.39, 78.33, 78.44)
    r0, r1 = int((lat0 - N) / dy) // th, int((lat0 - S_) / dy) // th; c0, c1 = int((W_ - lon0) / dx) // tw, int((E_ - lon0) / dx) // tw
    rows = []
    for r in range(r0, r1 + 1):
        row = []
        for q in range(c0, c1 + 1):
            k = r * across + q; b = zlib.decompress(rng(tags[324][k], tags[325][k], f'b{k}')) if comp in (8, 32946) else None
            a = np.frombuffer(b, np.uint8).reshape(th, tw * 4)
            if pred == 3:    # floating point predictor: byte planes, then byte differences
                a = np.cumsum(a, 1, dtype=np.uint8).reshape(th, 4, tw); a = np.stack([a[:, 3], a[:, 2], a[:, 1], a[:, 0]], -1).copy().view('<f4')[..., 0]
            else: a = a.copy().view(e + 'f4')
            row.append(a); c(f'block {r},{q} min {a.min():.1f} max {a.max():.1f}')
        rows.append(np.hstack(row))
    z = np.vstack(rows)
    np.savez_compressed(f'{RAW}/dem_cop30.npz', z=z, lat0=lat0 - r0 * th * dy, lon0=lon0 + c0 * tw * dx, dlat=-dy, dlon=dx); c('saved', z.shape)

if __name__ == '__main__': main()
