// Reads the vehicle files (one GLB each, three levels of detail, meshopt packed) into plain arrays. No scene objects, no textures:
// roughness and metalness come from the small palette position every vertex carries. Pure apart from the decoder.
/** Material classes in the files (first six) and the zones of our own seated people (from 8). */
export const KIND = { TRIM: 0, PAINT: 1, GLASS: 2, HEAD: 3, TAIL: 4, IND: 5, SHIRT: 8, LEGS: 9, SKIN: 10, HELMET: 11, HAIR: 12, SHOE: 13, VISOR: 14, SCARF: 15 } as const
/** One triangle list. pos in metres; nrm of any length, packGeo sees to that; look = wheel number, kind, roughness 0..255, metalness 0..255; col = linear rgb and occlusion. */
export interface Geo { pos: Float32Array; nrm: Int8Array | Int16Array; col: Uint8Array; look: Uint8Array; idx: Uint32Array }
type Decode = { ready: Promise<void>; decodeGltfBuffer(t: Uint8Array, count: number, size: number, src: Uint8Array, mode: string, filter?: string): void }
const SIZE: Record<number, number> = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, NUM: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }
export function readGlb(bytes: ArrayBuffer, D: Decode, names: readonly string[] = ['lod0', 'lod1', 'lod2', 'near']): Geo[] {
  const dv = new DataView(bytes); if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('not a GLB'); const jl = dv.getUint32(12, true), g = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, jl))), bin = 20 + jl + 8
  const views = (g.bufferViews as any[]).map(v => {
    const e = v.extensions?.EXT_meshopt_compression; if (!e) return new Uint8Array(bytes, bin + (v.byteOffset ?? 0), v.byteLength)
    const out = new Uint8Array(e.count * e.byteStride); D.decodeGltfBuffer(out, e.count, e.byteStride, new Uint8Array(bytes, bin + (e.byteOffset ?? 0), e.byteLength), e.mode, e.filter); return out
  })
  /** One accessor as floats; normalised integers become -1..1 or 0..1. */
  const read = (i: number) => {
    const a = g.accessors[i], v = views[a.bufferView], n = NUM[a.type], sz = SIZE[a.componentType], st = g.bufferViews[a.bufferView].extensions?.EXT_meshopt_compression?.byteStride ?? g.bufferViews[a.bufferView].byteStride ?? n * sz, q = new DataView(v.buffer, v.byteOffset, v.byteLength), out = new Float32Array(a.count * n), o0 = a.byteOffset ?? 0
    for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) { const o = o0 + k * st + c * sz; let x = 0; switch (a.componentType) { case 5120: x = q.getInt8(o); if (a.normalized) x = Math.max(-1, x / 127); break; case 5121: x = q.getUint8(o); if (a.normalized) x /= 255; break; case 5122: x = q.getInt16(o, true); if (a.normalized) x = Math.max(-1, x / 32767); break; case 5123: x = q.getUint16(o, true); if (a.normalized) x /= 65535; break; case 5125: x = q.getUint32(o, true); break; default: x = q.getFloat32(o, true) } out[k * n + c] = x } return { a: out, n: a.count, c: n }
  }
  const lods: Geo[] = []
  for (const name of names) { // `near` is a finer one for the last metres, with a cabin behind the windows if there is a `driver`; not every file has them
    const root = (g.nodes as any[]).findIndex(n => n.name === name); if (root < 0) break; const parts: { p: any; t: number[]; s: number[] }[] = []
    const walk = (i: number, t: number[], s: number[]) => { const n = g.nodes[i], T = n.translation ?? [0, 0, 0], S = n.scale ?? [1, 1, 1], t2 = t.map((v, k) => v + T[k] * s[k]), s2 = s.map((v, k) => v * S[k]); if (n.mesh !== undefined) for (const p of g.meshes[n.mesh].primitives) parts.push({ p, t: t2, s: s2 }); for (const c of n.children ?? []) walk(c, t2, s2) }
    walk(root, [0, 0, 0], [1, 1, 1]); let nv = 0, ni = 0; for (const q of parts) { nv += g.accessors[q.p.attributes.POSITION].count; ni += g.accessors[q.p.indices].count }
    const G: Geo = { pos: new Float32Array(nv * 3), nrm: new Int16Array(nv * 3), col: new Uint8Array(nv * 4), look: new Uint8Array(nv * 4), idx: new Uint32Array(ni) }; let v0 = 0, i0 = 0
    for (const { p, t, s } of parts) {
      const A = p.attributes, P = read(A.POSITION), N = read(A.NORMAL), C = read(A.COLOR_0), L = read(A._PART), U = A.TEXCOORD_0 !== undefined ? read(A.TEXCOORD_0) : null, I = read(p.indices)
      for (let k = 0; k < P.n; k++) {
        const v = v0 + k, ao = L.a[k * 4 + 3]; for (let c = 0; c < 3; c++) { G.pos[v * 3 + c] = P.a[k * 3 + c] * s[c] + t[c]; G.nrm[v * 3 + c] = Math.round(N.a[k * 3 + c] * 32767); G.col[v * 4 + c] = Math.round(Math.sqrt(Math.min(1, C.a[k * C.c + c] / Math.max(0.2, ao))) * 255) } G.col[v * 4 + 3] = Math.round(ao * 255)
        const kind = Math.round(L.a[k * 4 + 1] * 255), glossy = kind === KIND.GLASS ? 0.05 : kind === KIND.HEAD ? 0.12 : kind === KIND.PAINT ? 0.3 : kind >= KIND.TAIL && kind < KIND.SHIRT ? 0.22 : -1
        G.look[v * 4] = Math.round(L.a[k * 4] * 255); G.look[v * 4 + 1] = kind; G.look[v * 4 + 2] = Math.round((glossy >= 0 ? glossy : U ? U.a[k * 2] : 0.6) * 255); G.look[v * 4 + 3] = glossy >= 0 || !U ? 0 : Math.round(Math.min(1, Math.max(0, (U.a[k * 2 + 1] * 4 - 0.5) / 3)) * 255)
      }
      for (let k = 0; k < I.n; k++) G.idx[i0 + k] = I.a[k] + v0; v0 += P.n; i0 += I.n
    } lods.push(G)
  } return lods
}
/** Joins several pieces into one. */
export function join(parts: Geo[]): Geo {
  let nv = 0, ni = 0; for (const p of parts) { nv += p.pos.length / 3; ni += p.idx.length } const o: Geo = { pos: new Float32Array(nv * 3), nrm: new Int16Array(nv * 3), col: new Uint8Array(nv * 4), look: new Uint8Array(nv * 4), idx: new Uint32Array(ni) }; let v = 0, i = 0
  for (const p of parts) { o.pos.set(p.pos, v * 3); const k8 = p.nrm instanceof Int8Array ? 258 : 1; for (let k = 0; k < p.nrm.length; k++) o.nrm[v * 3 + k] = p.nrm[k] * k8; o.col.set(p.col, v * 4); o.look.set(p.look, v * 4); for (let k = 0; k < p.idx.length; k++) o.idx[i + k] = p.idx[k] + v; v += p.pos.length / 3; i += p.idx.length } return o
}
/** Splits off the triangles of some kinds (glass is drawn on its own). */
export function split(g: Geo, take: (kind: number) => boolean): [Geo, Geo] {
  const a: number[] = [], b: number[] = []; for (let t = 0; t < g.idx.length; t += 3) { const l = take(g.look[g.idx[t] * 4 + 1]) ? a : b; l.push(g.idx[t], g.idx[t + 1], g.idx[t + 2]) } return [pick(g, a), pick(g, b)]
}
export function pick(g: Geo, idx: number[]): Geo {
  const map = new Map<number, number>(), from: number[] = [], I = new Uint32Array(idx.length); idx.forEach((v, k) => { let q = map.get(v); if (q === undefined) { q = from.length; map.set(v, q); from.push(v) } I[k] = q })
  const n = from.length, o: Geo = { pos: new Float32Array(n * 3), nrm: g.nrm instanceof Int8Array ? new Int8Array(n * 3) : new Int16Array(n * 3), col: new Uint8Array(n * 4), look: new Uint8Array(n * 4), idx: I }; from.forEach((v, k) => { for (let c = 0; c < 3; c++) { o.pos[k * 3 + c] = g.pos[v * 3 + c]; o.nrm[k * 3 + c] = g.nrm[v * 3 + c] } for (let c = 0; c < 4; c++) { o.col[k * 4 + c] = g.col[v * 4 + c]; o.look[k * 4 + c] = g.look[v * 4 + c] } }); return o
}
/** The layout the GPU reads: four 32-bit words a vertex. Positions in half millimetres, up to 16 m from the origin; normals folded onto an octahedron, 12 bits each way (8 bits an axis left ripples on bonnets). */
export function packGeo(g: Geo, out: Uint32Array, at: number) {
  const n = g.pos.length / 3, q = (v: number) => Math.max(0, Math.min(65535, Math.round(v * 2048 + 32768)))
  for (let i = 0, o = at * 4; i < n; i++, o += 4) { const p = i * 3, c = i * 4, nx = g.nrm[p], ny = g.nrm[p + 1], nz = g.nrm[p + 2], sum = Math.abs(nx) + Math.abs(ny) + Math.abs(nz) || 1; let u = nx / sum, w = ny / sum; if (nz < 0) { const a = (1 - Math.abs(w)) * (u < 0 ? -1 : 1); w = (1 - Math.abs(u)) * (w < 0 ? -1 : 1); u = a }
    out[o] = (q(g.pos[p]) | q(g.pos[p + 1]) << 16) >>> 0; out[o + 1] = (q(g.pos[p + 2]) | (g.look[c] & 15) << 16 | (g.look[c + 1] & 15) << 20 | (g.look[c + 2] >> 4) << 24 | (g.look[c + 3] >> 4) << 28) >>> 0; out[o + 2] = (Math.round(u * 2047) + 2048 | Math.round(w * 2047) + 2048 << 12 | g.col[c + 3] << 24) >>> 0; out[o + 3] = (g.col[c] | g.col[c + 1] << 8 | g.col[c + 2] << 16 | 255 << 24) >>> 0 }
}
