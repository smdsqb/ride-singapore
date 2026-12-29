// Files as they travel. The finished build holds its large tables sorted by column and written as differences, then gzipped: the same bytes come out again, but a third to two thirds less goes over the line
// (height.bin 2.1 MB -> 0.7). tools/pack-dist.mjs writes them (tools/pack-codec.mjs) and unpacks every one for proof; in development the plain files are read. Whoever fetches a file under public/ by itself
// puts the answer through `open` or `openJson`, which know a packed file by its first bytes and hand on everything else as it is. No three.js, no DOM: workers and tests/pack.test.ts use it too.

/** 'HPK1': a table of bytes. 'HPJ1': what JSON.parse would have given. */
export const BYTES = 0x314b5048, JSON1 = 0x314a5048
/** How a column was written. 0 as it is, 1 difference to the one before, 2 difference to left + above - above left (a grid, `x` wide), 3 difference to the one `x` before, 4 distance below the highest number so far (corners of triangles) */
export type Way = 0 | 1 | 2 | 3 | 4
const isGzip = (b: ArrayBuffer) => { const h = new Uint8Array(b, 0, Math.min(2, b.byteLength)); return h[0] === 0x1f && h[1] === 0x8b }
const magic = (b: ArrayBuffer) => b.byteLength < 8 ? 0 : new DataView(b).getUint32(0, true)
export const gunzip = (b: ArrayBuffer): Promise<ArrayBuffer> => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
/** The bytes of a file, whatever it is packed in. */
export async function open(b: ArrayBuffer): Promise<ArrayBuffer> { if (isGzip(b)) b = await gunzip(b); return magic(b) === BYTES ? unpackBytes(b) : b }
/** What is in a JSON file, packed or not. */
export async function openJson<T = any>(b: ArrayBuffer): Promise<T> { if (isGzip(b)) b = await gunzip(b); return magic(b) === JSON1 ? unpackJson(b) : JSON.parse(new TextDecoder().decode(b)) }

/** One column: `n` numbers of `w` bytes, lowest bytes of all first, then the next higher ones; differences are folded so that small negative ones stay small. */
export function column(b: Uint8Array, at: number, n: number, w: number, way: Way, x: number): Uint8Array | Uint16Array | Int32Array {
  if (w === 1) {
    const o = b.slice(at, at + n); if (way === 1) for (let i = 1; i < n; i++) o[i] += o[i - 1]; else if (way === 3) for (let i = x; i < n; i++) o[i] += o[i - x]; else if (way === 2) for (let i = 1; i < n; i++) o[i] += i % x ? i >= x ? o[i - 1] + o[i - x] - o[i - x - 1] : o[i - 1] : o[i - x]
    return o
  }
  const o = w === 2 ? new Uint16Array(n) : new Int32Array(n), c1 = at + n, c2 = c1 + n, c3 = c2 + n; let top = 0
  for (let i = 0; i < n; i++) {
    let v = b[at + i] | b[c1 + i] << 8; if (w === 4) v |= b[c2 + i] << 16 | b[c3 + i] << 24
    if (way === 4) { o[i] = top - v; v = o[i]; if (v >= top) top = v + 1; continue }
    if (way) { v = v >>> 1 ^ -(v & 1); if (way === 1) { if (i) v += o[i - 1] } else if (way === 3) { if (i >= x) v += o[i - x] } else if (i % x) v += i >= x ? o[i - 1] + o[i - x] - o[i - x - 1] : o[i - 1]; else if (i) v += o[i - x] }
    o[i] = v
  }
  return o
}
/** Header: magic, length of the original, number of columns, then for each: where it begins, bytes from one to the next, how many, `w` + 256 * way, x. */
export function unpackBytes(buf: ArrayBuffer): ArrayBuffer {
  const v = new DataView(buf), b = new Uint8Array(buf), out = new ArrayBuffer(v.getUint32(4, true)), o = new Uint8Array(out), n = v.getUint32(8, true); let at = 12 + n * 20
  for (let k = 0; k < n; k++) {
    const h = 12 + k * 20, from = v.getUint32(h, true), step = v.getUint32(h + 4, true), m = v.getUint32(h + 8, true), f = v.getUint32(h + 12, true), w = f & 255, c = column(b, at, m, w, f >> 8 as Way, v.getUint32(h + 16, true)); at += m * w
    if (step === w) o.set(new Uint8Array(c.buffer, c.byteOffset, m * w), from); else if (w === 1) for (let i = 0, p = from; i < m; i++, p += step) o[p] = c[i]; else for (let i = 0, p = from; i < m; i++, p += step) { const q = c[i]; o[p] = q; o[p + 1] = q >> 8; if (w === 4) { o[p + 2] = q >> 16; o[p + 3] = q >> 24 } }
  }
  return out
}

/** A list of values of one kind, described by its kind and what it needs. Numbers were multiplied by `s` to be whole. */
type Kind = ['c', any] | ['n', number /* s */, number /* w */, Way, number /* x */] | ['f'] | ['t', string[]] | ['s', string[], Kind] | ['b'] | ['T', Kind[]] | ['a', Kind, Kind, number] | ['o', string[][], Kind | 0, Record<string, [number, Kind]>] | ['u', Kind, [number, Kind][]]
/** Header: magic, length of the description, the description as JSON, the columns. */
export function unpackJson(buf: ArrayBuffer): any {
  const b = new Uint8Array(buf), len = new DataView(buf).getUint32(4, true); let at = 8 + len; const read = (k: Kind, n: number): any[] => {
    switch (k[0]) {
      case 'c': return Array(n).fill(k[1])
      case 'n': { const [, s, w, way, x] = k, c = column(b, at, n, w, way, x), o: number[] = Array(n); at += n * w; if (s === 1) for (let i = 0; i < n; i++) o[i] = w === 2 ? c[i] << 16 >> 16 : w === 1 ? c[i] << 24 >> 24 : c[i]; else for (let i = 0; i < n; i++) o[i] = (w === 2 ? c[i] << 16 >> 16 : w === 1 ? c[i] << 24 >> 24 : c[i]) / s; return o }
      case 'f': { const o: number[] = Array(n), v = new DataView(new ArrayBuffer(8)); for (let i = 0; i < n; i++) { for (let j = 0; j < 8; j++) v.setUint8(j, b[at + j * n + i]); o[i] = v.getFloat64(0, true) } at += n * 8; return o }
      case 't': return k[1]
      case 's': { const d = k[1]; return read(k[2], n).map(i => d[i]) }
      case 'b': { const o: boolean[] = Array(n); for (let i = 0; i < n; i++) o[i] = b[at + i] === 1; at += n; return o }
      case 'T': { const c = k[1].map(q => read(q, n)), o: any[] = Array(n), [x, y, z] = c; if (c.length === 2) for (let i = 0; i < n; i++) o[i] = [x[i], y[i]]; else if (c.length === 3) for (let i = 0; i < n; i++) o[i] = [x[i], y[i], z[i]]; else for (let i = 0; i < n; i++) o[i] = c.map(l => l[i]); return o }
      case 'a': { const l = read(k[1], n), all = read(k[2], k[3]), o: any[] = Array(n); for (let i = 0, p = 0; i < n; i++) o[i] = all.slice(p, p += l[i]); return o }
      case 'o': { const [, sets, which, cols] = k, w = which ? read(which, n) : null, c: Record<string, any[]> = {}, p: Record<string, number> = {}; for (const q in cols) { c[q] = read(cols[q][1], cols[q][0]); p[q] = 0 } const o: any[] = Array(n); for (let i = 0; i < n; i++) { const e: any = {}; for (const q of sets[w ? w[i] : 0]) e[q] = c[q][p[q]++]; o[i] = e } return o }
      case 'u': { const w = read(k[1], n), c = k[2].map(([m, q]) => read(q, m)), p = c.map(() => 0), o: any[] = Array(n); for (let i = 0; i < n; i++) o[i] = c[w[i]][p[w[i]]++]; return o }
    }
  }
  return read(JSON.parse(new TextDecoder().decode(b.subarray(8, at))), 1)[0]
}
