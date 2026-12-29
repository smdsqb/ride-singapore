// Works out src/traffic/thin.json from the vehicle files: which triangles matter most, and how many are needed at which size. Run again after a vehicle file has
// changed: node tests/traffic-thin-bake.ts (about half a minute). The pictures it compares are drawn on the processor, small as in the game.
import { readFileSync, writeFileSync } from 'node:fs'
import { MeshoptDecoder } from 'meshoptimizer'
import { KIND, readGlb, type Geo } from '../src/traffic/glb.ts'
import { pack16, SIZES, slim, sumOf, type Thin } from '../src/traffic/thin.ts'
import { TYPES } from '../src/traffic/types.ts'

export const PKT = 128, MOST = 14
/** The mean difference that is let pass, in steps of 255. For comparison: from the first to the middle level it is 10 to 15, from the middle to the old far level 27 to 41. */
export const PASS = [12, 10.5, 9.5, 8, 7, 6, 5, 4, 3.5] // guess, one for each of SIZES: the larger the vehicle, the less
const DIR = new URL('../public/assets/vehicles/', import.meta.url), OUT = new URL('../src/traffic/thin.json', import.meta.url)
export const read = async (file: string): Promise<Geo[]> => { await MeshoptDecoder.ready; const f = readFileSync(new URL(file, DIR)); return readGlb(f.buffer.slice(f.byteOffset, f.byteOffset + f.byteLength) as ArrayBuffer, MeshoptDecoder as any, ['lod0', 'lod1', 'lod2']) }
/** Fills every triangle of g: hit(point, first corner, weights). X, Y in picture points. */
function fill(g: Geo, X: Float32Array, Y: Float32Array, w: number, h: number, hit: (o: number, t: number, u: number, v: number, q: number) => void) {
  for (let t = 0; t < g.idx.length; t += 3) {
    const a = g.idx[t], b = g.idx[t + 1], c = g.idx[t + 2], A = (X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a]); if (Math.abs(A) < 1e-9) continue
    const y1 = Math.min(h - 1, Math.floor(Math.max(Y[a], Y[b], Y[c]) - 0.5)), x0 = Math.max(0, Math.ceil(Math.min(X[a], X[b], X[c]) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(X[a], X[b], X[c]) - 0.5))
    for (let y = Math.max(0, Math.ceil(Math.min(Y[a], Y[b], Y[c]) - 0.5)); y <= y1; y++) for (let x = x0; x <= x1; x++) { const u = ((X[c] - X[b]) * (y + 0.5 - Y[b]) - (Y[c] - Y[b]) * (x + 0.5 - X[b])) / A, v = ((X[a] - X[c]) * (y + 0.5 - Y[c]) - (Y[a] - Y[c]) * (x + 0.5 - X[c])) / A, q = 1 - u - v; if (u > -1e-6 && v > -1e-6 && q > -1e-6) hit(y * w + x, t, u, v, q) }
  }
}
/** A vehicle H high and L long as it stands in the picture: turned by yaw, seen from `el` radians above. */
function view(g: Geo, H: number, L: number, yaw: number, el: number, px: number) {
  const n = g.pos.length / 3, X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n), k = px / H, w = Math.ceil(Math.max(L * 1.2, H) * k) + 4, h = Math.ceil((H + L * Math.sin(el)) * k) + 6, cy = Math.cos(yaw), sy = Math.sin(yaw), ce = Math.cos(el), se = Math.sin(el)
  for (let i = 0; i < n; i++) { const x = g.pos[i * 3], y = g.pos[i * 3 + 1], z = g.pos[i * 3 + 2], b = -x * sy + z * cy; X[i] = (x * cy + z * sy) * k + w / 2; Y[i] = h - 3 - (y * ce - (b - L / 2) * se) * k; Z[i] = b * ce + y * se } return { X, Y, Z, w, h }
}
/** Points of the picture each triangle covers, summed over 16 directions at three heights. */
function covered(g: Geo, H: number, L: number) {
  const sum = new Float64Array(g.idx.length / 3); for (const [el, weight] of [[0.02, 1.5], [0.12, 1], [0.45, 0.6]]) for (let d = 0; d < 16; d++) { const { X, Y, Z, w, h } = view(g, H, L, d / 16 * Math.PI * 2 + 0.1, el, 110), z = new Float32Array(w * h).fill(1e9), id = new Int32Array(w * h).fill(-1); fill(g, X, Y, w, h, (o, t, u, v, q) => { const D = u * Z[g.idx[t]] + v * Z[g.idx[t + 1]] + q * Z[g.idx[t + 2]]; if (D < z[o]) { z[o] = D; id[o] = t / 3 } }); for (const t of id) if (t >= 0) sum[t] += weight } return sum
}
/** A small picture in screen steps 0 to 255, three times finer and averaged, on a road-grey ground. */
function picture(g: Geo, H: number, L: number, yaw: number, px: number) {
  const S = 3, { X, Y, Z, w: W0, h: H0 } = view(g, H, L, yaw, 0.06, px * S), w = Math.ceil(W0 / S) * S, h = Math.ceil(H0 / S) * S, z = new Float32Array(w * h).fill(1e9), c = new Float32Array(w * h * 3).fill(0.18), cy = Math.cos(yaw), sy = Math.sin(yaw), k = g.nrm instanceof Int8Array ? 127 : 32767, n = g.pos.length / 3, li = new Float32Array(n)
  for (let i = 0; i < n; i++) { const x = g.nrm[i * 3] / k, y = g.nrm[i * 3 + 1] / k, q = g.nrm[i * 3 + 2] / k; li[i] = (0.25 + 0.3 * Math.max(0, y) + 0.55 * Math.max(0, 0.5 * (x * cy + q * sy) + 0.7 * y - 0.5 * (-x * sy + q * cy))) * g.col[i * 4 + 3] / 255 }
  fill(g, X, Y, w, h, (o, t, u, v, q) => { const a = g.idx[t], b = g.idx[t + 1], d = g.idx[t + 2], D = u * Z[a] + v * Z[b] + q * Z[d]; if (D >= z[o]) return; z[o] = D; const l = u * li[a] + v * li[b] + q * li[d], kind = g.look[a * 4 + 1]; for (let e = 0; e < 3; e++) c[o * 3 + e] = l * (kind === KIND.PAINT ? 0.75 : kind === KIND.GLASS ? 0.035 : (g.col[a * 4 + e] / 255) ** 2) })
  const pw = w / S, ph = h / S, out = new Float32Array(pw * ph * 3), on = new Uint8Array(pw * ph); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * w + x, q = Math.floor(y / S) * pw + Math.floor(x / S); if (z[o] < 1e9) on[q] = 1; for (let e = 0; e < 3; e++) out[q * 3 + e] += c[o * 3 + e] / (S * S) }
  for (let q = 0; q < out.length; q++) out[q] = 255 * Math.min(1, out[q]) ** (1 / 2.2); return { out, on }
}
/** How far apart two models look at this size: mean difference over the vehicle, six directions. */
export function apart(a: Geo, b: Geo, H: number, L: number, px: number) {
  let s = 0, n = 0; for (let d = 0; d < 6; d++) { const p = picture(a, H, L, d * Math.PI / 3 + 0.3, px), q = picture(b, H, L, d * Math.PI / 3 + 0.3, px); for (let k = 0; k < p.on.length; k++) if (p.on[k] || q.on[k]) { s += (Math.abs(p.out[k * 3] - q.out[k * 3]) + Math.abs(p.out[k * 3 + 1] - q.out[k * 3 + 1]) + Math.abs(p.out[k * 3 + 2] - q.out[k * 3 + 2])) / 3; n++ } } return s / n
}
const wheel = (g: Geo, t: number) => { const w = g.look[g.idx[t * 3] * 4]; return w > 0 && w <= 8 }
export function thinOf(g1: Geo, g2: Geo, H: number, L: number, two: boolean): Thin {
  const n1 = g1.idx.length / 3, n2 = g2.idx.length / 3, pool: number[] = []; for (let t = 0; t < n1; t++) if (two || !wheel(g1, t)) pool.push(t); if (!two) for (let t = 0; t < n2; t++) if (wheel(g2, t)) pool.push(n1 + t)
  const all = slim(g1, g2, pool), c = covered(all, H, L), order = [...pool.keys()].filter(k => c[k] > 0).sort((a, b) => c[b] - c[a]).slice(0, PKT * MOST).map(k => pool[k]), top = Math.ceil(order.length / PKT), need: number[] = []
  for (const [k, px] of SIZES.entries()) { let n = Math.max(2, need[need.length - 1] ?? 2); while (n < top && apart(g1, slim(g1, g2, order.slice(0, n * PKT)), H, L, px) > PASS[k]) n++; need.push(n) } return { n: [n1, n2], sum: sumOf(g1, g2), order: pack16(order), need }
}
if (process.argv[1]?.endsWith('traffic-thin-bake.ts')) {
  const info = JSON.parse(readFileSync(new URL('vehicles.json', DIR), 'utf8')).vehicles, out: Record<string, Thin> = {}, t0 = performance.now()
  for (const id of new Set(TYPES.map(t => t.model))) { const e = info.find((q: any) => q.id === id), t = TYPES.find(q => q.model === id)!, G = await read(e.file), r = out[id] = thinOf(G[1], G[2], e.height, e.length, t.two); console.log(id.padEnd(14), String(r.n[0]).padStart(5), 'packets at', SIZES.map((s, k) => `${s}: ${r.need[k]}`).join('  ')) }
  writeFileSync(OUT, '{\n' + Object.entries(out).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n'); console.log(((performance.now() - t0) / 1000).toFixed(1), 's')
}
