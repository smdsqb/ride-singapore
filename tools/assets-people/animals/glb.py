"""Reads the triangles and base colour pictures of a .glb with numpy only (nothing in the file is ever run)."""
import json, struct, numpy as np, cv2
CT = {5120: 'i1', 5121: 'u1', 5122: 'i2', 5123: 'u2', 5125: 'u4', 5126: 'f4'}; NC = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4, MAT4=16)
def load(path):
    b = open(path, 'rb').read(); o = 12; js = bin_ = None
    while o < len(b):
        n, t = struct.unpack_from('<II', b, o); c = b[o + 8:o + 8 + n]; o += 8 + n
        if t == 0x4E4F534A: js = json.loads(c)
        elif t == 0x004E4942: bin_ = c
    J = js; bv = J['bufferViews']
    def acc(i):
        a = J['accessors'][i]; v = bv[a['bufferView']]; d = np.dtype('<' + CT[a['componentType']]); n = NC[a['type']]; off = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride') or d.itemsize * n
        r = np.lib.stride_tricks.as_strided(np.frombuffer(bin_, np.uint8, offset=off, count=(a['count'] - 1) * st + d.itemsize * n), (a['count'], d.itemsize * n), (st, 1)).copy().view(d).reshape(a['count'], n)
        if a.get('normalized'): r = r / float(np.iinfo(d).max)
        return r
    def img(i):
        v = bv[J['images'][i]['bufferView']]; return cv2.imdecode(np.frombuffer(bin_, np.uint8, v['byteLength'], v.get('byteOffset', 0)), cv2.IMREAD_UNCHANGED)
    N = J['nodes']
    def local(n):
        if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
        m = np.eye(4); x, y, z, w = n.get('rotation', [0, 0, 0, 1]); s = n.get('scale', [1, 1, 1])
        m[:3, :3] = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]) * np.array(s); m[:3, 3] = n.get('translation', [0, 0, 0]); return m
    W = {}
    def walk(i, M): W[i] = M @ local(N[i]); [walk(c, W[i]) for c in N[i].get('children', [])]
    for r in J['scenes'][J.get('scene', 0)]['nodes']: walk(r, np.eye(4))
    parts = []
    for i, M in W.items():
        n = N[i]
        if 'mesh' not in n: continue
        for p in J['meshes'][n['mesh']]['primitives']:
            if p.get('mode', 4) != 4: continue
            at = p['attributes']; pos = acc(at['POSITION']).astype(float); h = np.c_[pos, np.ones(len(pos))]
            if 'skin' in n:
                sk = J['skins'][n['skin']]; ib = acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); jm = np.stack([W[j] @ ib[k] for k, j in enumerate(sk['joints'])]); jj = acc(at['JOINTS_0']).astype(int); ww = acc(at['WEIGHTS_0']).astype(float); ww /= np.maximum(ww.sum(1, keepdims=True), 1e-9)
                q = np.einsum('vk,vkij,vj->vi', ww, jm[jj], h)[:, :3]
            else: q = (h @ M.T)[:, :3]
            tri = acc(p['indices']).reshape(-1, 3).astype(int) if 'indices' in p else np.arange(len(pos)).reshape(-1, 3)
            if 'skin' not in n and np.linalg.det(M[:3, :3]) < 0: tri = tri[:, ::-1]
            mat = J['materials'][p['material']] if 'material' in p else {}; pb = mat.get('pbrMetallicRoughness', {}); bc = pb.get('baseColorTexture') or mat.get('emissiveTexture') or (mat.get('extensions', {}).get('KHR_materials_pbrSpecularGlossiness', {}) or {}).get('diffuseTexture')
            parts.append(dict(name=n.get('name', ''), mat=mat.get('name', ''), pos=q, tri=tri, uv=acc(at['TEXCOORD_0']).astype(float) if 'TEXCOORD_0' in at else np.zeros((len(pos), 2)), img=J['textures'][bc['index']].get('source') if bc else None, factor=pb.get('baseColorFactor', [1, 1, 1, 1]), skin=(jj, ww, sk['joints']) if 'skin' in n else None))
    return dict(parts=parts, img=img, json=J, world=W)
