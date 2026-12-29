// Fetches and unpacks everything the plants need, away from the main thread.
import { dated } from '../core/dated.ts'
import { decode, unfold, Packer, CHUNK, BARKED, type Fit } from './expand'
export interface VegMeta { size: number; cols: number; layers: string[]; fits: Fit[]; bark0: number; imp: { w: number; h: number; cols: number; n: number; els: number[] }; plants: { key: string; v: number; box: [number, number, number]; H: number }[]; grass: string[] }
export interface VegData { meta: VegMeta; verts: Uint32Array; texW: number; texH: number; /** per plant and level: first vertex, chunks */ table: Int32Array; col: Uint8Array; dat: Uint8Array; impCol: Uint8Array; impDat: Uint8Array; /** the pictures are this many times smaller than meta says (phones and tablets) */ half: number; bytes: number }
let bytes = 0
/** files that came with the message (core/ahead.ts), by their path */ let held: Record<string, ArrayBuffer> = {}
const get = async (u: string) => { const k = Object.keys(held).find(p => u.endsWith('/' + p)); if (k) { const b = held[k]; delete held[k]; bytes += b.byteLength; return b } for (let t = 0; ; t++) { try { const r = await fetch(u.replace(/assets\/veg\/.*/, dated)); if (!r.ok) throw new Error(u + ' ' + r.status); const b = await r.arrayBuffer(); bytes += b.byteLength; return b } catch (e) { if (t > 2) throw e; await new Promise(f => setTimeout(f, 300 << t)) } } }
const gunzip = async (b: ArrayBuffer) => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b }
/** Reads a picture made of w x h cells; f gets the pixels (RGBA) of each cell. */
async function cells(buf: ArrayBuffer, w: number, h: number, cols: number, n: number, f: (i: number, px: Uint8ClampedArray) => void) {
  const bm = await createImageBitmap(new Blob([buf], { type: new Uint8Array(buf, 0, 1)[0] === 0x52 ? 'image/webp' : 'image/avif' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = new OffscreenCanvas(w * cols, h), g = c.getContext('2d', { willReadFrequently: true })!; g.globalCompositeOperation = 'copy'
  for (let r = 0; r * cols < n; r++) { g.drawImage(bm, 0, r * h, w * cols, h, 0, 0, w * cols, h); for (let k = 0; k < cols && r * cols + k < n; k++) f(r * cols + k, g.getImageData(k * w, 0, w, h).data) } bm.close()
}
/** Colour picture, grey cut-out picture and a grey 2x2 mosaic of four half-size data channels -> two RGBA arrays. */
async function sheet(base: string, half: number, w: number, h: number, cols: number, n: number, bark = n) {
  w /= half; h /= half; const [a, b, c] = await Promise.all(['col', 'cut', 'dat'].map(k => get(`${base}-${k}${half > 1 ? '.s' : ''}.webp`))), col = new Uint8Array(w * h * 4 * n), W = w >> 1, H = h >> 1, dat = new Uint8Array(W * H * 4 * n), s = w * h * 4
  await cells(a, w, h, cols, n, (i, p) => { const o = i * s; for (let k = 0; k < s; k += 4) { col[o + k] = p[k]; col[o + k + 1] = p[k + 1]; col[o + k + 2] = p[k + 2] } }); await cells(b, w, h, cols, n, (i, p) => { const o = i * s; for (let k = 0; k < s; k += 4) col[o + k + 3] = p[k] })
  await cells(c, w, h, cols, n, (i, p) => { const o = i * W * H * 4; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = o + (y * W + x) * 4; dat[q] = p[(y * w + x) * 4]; dat[q + 1] = p[(y * w + x + W) * 4]; dat[q + 2] = p[((y + H) * w + x) * 4]; dat[q + 3] = p[((y + H) * w + x + W) * 4] } })
  // Lossy pictures let the neighbours' colours bleed in at the edges; bark repeats, and there it would draw a green or red ring round every trunk.
  const rim = (a: Uint8Array, W: number, H: number, i: number, r: number) => { const o = i * W * H * 4, cp = (x: number, y: number, u: number, v: number) => { const p = o + (y * W + x) * 4, q = o + (v * W + u) * 4; a[p] = a[q]; a[p + 1] = a[q + 1]; a[p + 2] = a[q + 2]; a[p + 3] = a[q + 3] }; for (let y = 0; y < H; y++) for (let k = 0; k < r; k++) { cp(k, y, r, y); cp(W - 1 - k, y, W - 1 - r, y) } for (let x = 0; x < W; x++) for (let k = 0; k < r; k++) { cp(x, k, x, r); cp(x, H - 1 - k, x, H - 1 - r) } }
  for (let i = bark; i < n; i++) { rim(col, w, h, i, 3); rim(dat, W, H, i, 3) } return { col, dat }
}
onmessage = async (e: MessageEvent<{ base: string; half: number; held?: Record<string, ArrayBuffer> }>) => {
  try {
    held = e.data.held ?? {}; const { base, half } = e.data, meta = JSON.parse(new TextDecoder().decode(await get(base + 'veg.json'))) as VegMeta; BARKED.from = meta.bark0
    const [models, leaf, imp] = await Promise.all([get(base + 'models.bin.gz').then(gunzip), sheet(base + 'leaf', half, meta.size, meta.size, meta.cols, meta.layers.length, meta.bark0), sheet(base + 'imp', half, meta.imp.w, meta.imp.h, meta.imp.cols, meta.imp.n)])
    const plants = decode(models), texW = 1024, table = new Int32Array(plants.length * 6); let n = 0; for (const p of plants) for (const q of p.q) n += Math.ceil(q / CHUNK) * CHUNK * 4
    const texH = Math.ceil(n / texW), verts = new Uint32Array(texW * texH * 4), k = new Packer(verts); let at = 0
    plants.forEach((p, i) => { for (const l of [0, 1, 2] as const) { k.n = at; const q = unfold(k, p, l, meta.fits), c = Math.ceil(q / CHUNK); table[i * 6 + l * 2] = at; table[i * 6 + l * 2 + 1] = c; at += c * CHUNK * 4 } })
    const out: VegData = { meta, verts, texW, texH, table, col: leaf.col, dat: leaf.dat, impCol: imp.col, impDat: imp.dat, half, bytes }
    ;(postMessage as any)(out, [verts.buffer, table.buffer, leaf.col.buffer, leaf.dat.buffer, imp.col.buffer, imp.dat.buffer])
  } catch (x) { postMessage({ error: String((x as Error)?.stack ?? x) }) }
}
