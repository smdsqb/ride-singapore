"""Unpack the whole files at the start of a truncated zip."""
import os, struct, sys, zlib
d = open(sys.argv[1], 'rb').read(); out = os.path.abspath(sys.argv[2]); o = n = 0
while d[o:o+4] == b'PK\3\4':
    flag, meth, _, _, crc, cs, us, nl, xl = struct.unpack('<HHHHIIIHH', d[o+6:o+30])
    name = d[o+30:o+30+nl].decode(); a = o + 30 + nl + xl
    if a + cs > len(d) or flag & 8 and not cs and not name.endswith('/'): break
    if cs:
        b = d[a:a+cs]; b = zlib.decompress(b, -15) if meth == 8 else b; p = os.path.abspath(os.path.join(out, name))
        assert p.startswith(out + os.sep) and zlib.crc32(b) == crc
        os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'wb').write(b); n += 1
    o = a + cs
print(n, 'files, last', name, o, len(d))
