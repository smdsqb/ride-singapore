"""Copernicus GLO-30 (AWS open data) + terrarium tiles, cropped to the play area with a margin, saved as npz in lat/lon grids."""
import urllib.request, io, math, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
Z = 14
def xy(lat, lon): n = 2**Z; return (lon+180)/360*n, (1-math.log(math.tan(math.radians(lat))+1/math.cos(math.radians(lat)))/math.pi)/2*n
x0, y1 = xy(17.39, 78.33); x1, y0 = xy(17.49, 78.44)
xs, ys = range(int(x0), int(x1)+1), range(int(y0), int(y1)+1)
def get(a):
    x, y = a
    b = urllib.request.urlopen(urllib.request.Request(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png', headers={'User-Agent': 'city-ride-build/0.1'}), timeout=30).read()
    a = np.asarray(Image.open(io.BytesIO(b)).convert('RGB')).astype(np.float64); return a[..., 0]*256+a[..., 1]+a[..., 2]/256-32768
with ThreadPoolExecutor(8) as ex: tiles = dict(zip([(x, y) for y in ys for x in xs], ex.map(get, [(x, y) for y in ys for x in xs])))
g = np.vstack([np.hstack([tiles[x, y] for x in xs]) for y in ys]).astype(np.float32)
np.savez_compressed('data/raw/dem_terrarium.npz', z=g, zoom=Z, x0=xs[0], y0=ys[0])
print('terrarium', g.shape, 'min/max', g.min(), g.max())
u = 'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N17_00_E078_00_DEM/Copernicus_DSM_COG_10_N17_00_E078_00_DEM.tif'
b = urllib.request.urlopen(u, timeout=80).read(); Image.MAX_IMAGE_PIXELS = None
a = np.asarray(Image.open(io.BytesIO(b))).astype(np.float32); H, W = a.shape
r0, r1, c0, c1 = int((18-17.49)*H), int((18-17.39)*H), int(.33*W), int(.44*W)
np.savez_compressed('data/raw/dem_cop30.npz', z=a[r0:r1, c0:c1], lat0=18-r0/H, lon0=78+c0/W, dlat=-1/H, dlon=1/W); print('cop30', a[r0:r1, c0:c1].shape, a[r0:r1, c0:c1].min(), a[r0:r1, c0:c1].max())
