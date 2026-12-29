"""Land cover evidence from Sentinel-2 L2A (10 m, Copernicus open licence): fetches only the blocks over the play area by HTTP range.
Writes data/raw/sat/s2_<date>.npz with bands resampled to the 4 m height grid."""
from geo import *
import struct, zlib, subprocess, sys
from pyproj import Transformer
D = f'{RAW}/sat'; os.makedirs(D, exist_ok=True)
SCENES = {'2026-12-13': ('44/Q/KE/2026/12/S2C_44QKE_20261213_0_L2A', ('B02', 'B03', 'B04', 'B08')), '2026-04-07': ('44/Q/KE/2026/4/S2C_44QKE_20260407_0_L2A', ('B03', 'B04', 'B08'))}
SIZE = {1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 12: 8, 16: 8}; FM = {1: 'B', 2: 'c', 3: 'H', 4: 'I', 12: 'd', 16: 'Q'}

def rng(u, a, n, name):
    f = f'{D}/{name}.part'
    for _ in range(8):
        if os.path.exists(f) and os.path.getsize(f) == n: break
        subprocess.run(['curl', '-sS', '--max-time', '90', '-r', f'{a}-{a + n - 1}', '-o', f, u])
    return open(f, 'rb').read()

def band(u, name, X, Y):
    h = rng(u, 0, 65536, name + '_head'); e = '<' if h[:2] == b'II' else '>'; assert struct.unpack(e + 'H', h[2:4])[0] == 42
    o = struct.unpack(e + 'I', h[4:8])[0]; t_ = {}
    for i in range(struct.unpack(e + 'H', h[o:o + 2])[0]):
        t, ty, n, v = struct.unpack(e + 'HHI4s', h[o + 2 + 12 * i:o + 14 + 12 * i])
        if ty in FM: b = v if SIZE[ty] * n <= 4 else h[struct.unpack(e + 'I', v)[0]:][:SIZE[ty] * n]; t_[t] = struct.unpack(e + FM[ty] * n, b[:SIZE[ty] * n])
    W, tw, th = t_[256][0], t_[322][0], t_[323][0]; comp, pred = t_[259][0], t_.get(317, (1,))[0]; assert comp in (8, 32946), comp
    px, x0, y0 = t_[33550][0], t_[33922][3], t_[33922][4]; c = (X - x0) / px - .5; r = (y0 - Y) / px - .5; across = (W + tw - 1) // tw
    r0, r1, c0, c1 = int(r.min()) // th, int(r.max() + 1) // th, int(c.min()) // tw, int(c.max() + 1) // tw; A = np.zeros(((r1 - r0 + 1) * th, (c1 - c0 + 1) * tw), np.float32)
    for i in range(r0, r1 + 1):
        for j in range(c0, c1 + 1):
            k = i * across + j; a = np.frombuffer(zlib.decompress(rng(u, t_[324][k], t_[325][k], f'{name}_{k}')), e + 'u2').reshape(th, tw)
            A[(i - r0) * th:(i - r0 + 1) * th, (j - c0) * tw:(j - c0 + 1) * tw] = np.cumsum(a, 1, dtype=np.uint16) if pred == 2 else a
    r, c = r - r0 * th, c - c0 * tw; i, j = np.floor(r).astype(int), np.floor(c).astype(int); u_, v = r - i, c - j
    return A[i, j] * (1 - u_) * (1 - v) + A[i + 1, j] * u_ * (1 - v) + A[i, j + 1] * (1 - u_) * v + A[i + 1, j + 1] * u_ * v

def main():
    c = Clock(); X, Z = np.meshgrid(TX0 + np.arange(NX) * STEP, TZ0 + np.arange(NZ) * STEP); lon, lat = LON0 + X / MX, LAT0 - Z / MZ; E, N = Transformer.from_crs(4326, 32644, always_xy=True).transform(lon, lat)
    for day, (path, bands) in SCENES.items():
        out = {b: np.rint(band(f'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/{path}/{b}.tif', f'{day}_{b}', E, N)).astype(np.int16) for b in bands}
        np.savez_compressed(f'{D}/s2_{day}.npz', **out); c(day, {b: (int(np.percentile(a, 5)), int(np.median(a)), int(np.percentile(a, 95))) for b, a in out.items()})

if __name__ == '__main__': main()
