#!/usr/bin/env python3
"""Half-size copies (.s.webp) of the largest pictures, for phones and tablets: a phone unpacks 380 MB for the plants alone, and iOS ends a page that takes too much.
Every output pixel is the plain mean of 2 x 2, channel by channel, so cells of an atlas never mix and colour under transparent parts stays what it was.
Run: node tools/heavy.mjs cpu -- python3 tools/small/pictures.py"""
import sys, pathlib
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
top = pathlib.Path(__file__).resolve().parents[2]; root = top / 'public/assets'
# quality as near as makes no difference to the large ones; cut-outs and data channels a little higher, their edges carry the shape
for f, q in [('veg/leaf-col', 84), ('veg/leaf-cut', 88), ('veg/leaf-dat', 86), ('veg/imp-col', 82), ('veg/imp-cut', 88), ('veg/imp-dat', 84), ('people/people-color', 86), ('../../src/ground/far/overview', 84), ('../../src/ground/far/ring', 84)]:
    src = root / (f + '.webp'); im = Image.open(src); a = np.asarray(im.convert('RGBA' if 'A' in im.getbands() else 'RGB')).astype(np.uint16); h, w, c = a.shape
    if h % 2 or w % 2: sys.exit(f'{f}: odd size {w}x{h}')
    s = ((a[0::2, 0::2] + a[1::2, 0::2] + a[0::2, 1::2] + a[1::2, 1::2] + 2) // 4).astype(np.uint8); out = root / (f + '.s.webp')
    Image.fromarray(s, 'RGBA' if c == 4 else 'RGB').save(out, 'WEBP', quality=q, method=6, exact=True, alpha_quality=95)
    print(f'{f}: {w}x{h} {src.stat().st_size // 1024} KB -> {w // 2}x{h // 2} {out.stat().st_size // 1024} KB, bands {c}')
