"""List or pull single files out of a remote zip with HTTP ranges, so we never download a 1.4 GB archive for six files.
  python -I zipget.py list URL [regex]
  python -I zipget.py get URL regex outdir      (keeps the path inside the zip, refuses paths that leave outdir)
Only parses; nothing from the archive is executed."""
import io, os, re, struct, sys, urllib.request, zipfile, zlib
from concurrent.futures import ThreadPoolExecutor

UA = {'User-Agent': 'asset-fetch/1.0'}

def rng(url, a, b):
    for k in range(5):
        try:
            r = urllib.request.Request(url, headers={**UA, 'Range': f'bytes={a}-{b}'})
            with urllib.request.urlopen(r, timeout=60) as f:
                d = f.read()
            if len(d) == b - a + 1: return d
        except Exception as e:
            err = e
    raise SystemExit(f'range failed {a}-{b}: {err}')

class Remote(io.RawIOBase):
    def __init__(s, url):
        r = urllib.request.Request(url, headers={**UA, 'Range': 'bytes=0-0'})
        with urllib.request.urlopen(r, timeout=60) as f:
            s.size = int(f.headers['Content-Range'].split('/')[-1]); s.url = f.geturl()
        s.pos = 0; s.cache = {}
    def seekable(s): return True
    def readable(s): return True
    def seek(s, o, w=0):
        s.pos = o if w == 0 else s.pos + o if w == 1 else s.size + o
        return s.pos
    def tell(s): return s.pos
    def read(s, n=-1):
        n = s.size - s.pos if n < 0 else min(n, s.size - s.pos)
        out = b''; B = 1 << 18
        while n > 0:
            k = s.pos // B
            if k not in s.cache: s.cache[k] = rng(s.url, k * B, min((k + 1) * B, s.size) - 1)
            c = s.cache[k][s.pos - k * B:][:n]; out += c; s.pos += len(c); n -= len(c)
        return out

def main():
    mode, url = sys.argv[1:3]
    rem = Remote(url); z = zipfile.ZipFile(rem)
    pat = re.compile(sys.argv[3] if len(sys.argv) > 3 else '.', re.I)
    infos = [i for i in z.infolist() if not i.is_dir() and pat.search(i.filename)]
    if mode == 'list':
        for i in infos: print(i.compress_size, i.filename)
        print('total', len(infos), sum(i.compress_size for i in infos)); return
    out = os.path.abspath(sys.argv[4])
    def one(i):
        dst = os.path.abspath(os.path.join(out, i.filename))
        assert dst.startswith(out + os.sep), 'path escapes'
        if os.path.exists(dst) and os.path.getsize(dst) == i.file_size: return
        h = rng(rem.url, i.header_offset, i.header_offset + 29)
        a = i.header_offset + 30 + sum(struct.unpack('<HH', h[26:30]))
        d = b''; S = 4 << 20
        for o in range(a, a + i.compress_size, S): d += rng(rem.url, o, min(o + S, a + i.compress_size) - 1)
        if i.compress_type == 8: d = zlib.decompress(d, -15)
        assert zlib.crc32(d) == i.CRC, 'crc'
        os.makedirs(os.path.dirname(dst), exist_ok=True); open(dst, 'wb').write(d); print('ok', len(d), i.filename, flush=True)
    with ThreadPoolExecutor(4) as ex: list(ex.map(one, infos))
main()
