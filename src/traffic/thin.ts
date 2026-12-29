// Vehicles that get simpler step by step instead of in one jump. The triangles of the middle level (its wheels from the far level, which look better when small)
// are sorted by how much of the picture they cover, seen from the road and from a flyover; the game draws the first so many, in packets of 128, fewer the
// smaller the vehicle is. The order and the packets needed at each size are worked out by tests/traffic-thin-bake.ts (thin.json). Pure.
import type { Geo } from './glb.ts'

/** Picture heights of a vehicle in points for which `need` holds. */
export const SIZES = [8, 12, 16, 24, 32, 44, 60, 90, 130] as const
/** n: triangles of the middle and of the far level this was made for; sum: checksum of both; order: 16 bit numbers in base64, those from n[0] on belong to the far level; need: packets at SIZES. */
export interface Thin { n: number[]; sum: number; order: string; need: number[] }
/** Changes when a vehicle file changes, so that an old order is never used on new triangles. */
export function sumOf(a: Geo, b: Geo) { let h = 2166136261; for (const g of [a, b]) { for (let k = 0; k < g.idx.length; k++) h = Math.imul(h ^ g.idx[k], 16777619); for (let k = 0; k < g.pos.length; k += 7) h = Math.imul(h ^ Math.round(g.pos[k] * 2000), 16777619) } return h >>> 0 }
export const pack16 = (a: readonly number[]) => { let s = ''; for (const v of a) s += String.fromCharCode(v & 255, v >> 8); return btoa(s) }
export const unpack16 = (s: string) => { const b = atob(s), a = new Uint16Array(b.length >> 1); for (let k = 0; k < a.length; k++) a[k] = b.charCodeAt(k * 2) | b.charCodeAt(k * 2 + 1) << 8; return a }
/** The chosen triangles as a model of its own, in that order; only the corners they use. */
export function slim(a: Geo, b: Geo, order: ArrayLike<number>): Geo {
  const na = a.idx.length / 3, nv = a.pos.length / 3, at = new Int32Array(nv + b.pos.length / 3).fill(-1), from: number[] = [], idx = new Uint32Array(order.length * 3)
  for (let k = 0; k < order.length; k++) { const t = order[k], g = t < na ? a : b, o = (t < na ? t : t - na) * 3, v0 = t < na ? 0 : nv; for (let c = 0; c < 3; c++) { const v = v0 + g.idx[o + c]; if (at[v] < 0) { at[v] = from.length; from.push(v) } idx[k * 3 + c] = at[v] } }
  const n = from.length, wide = a.nrm instanceof Int16Array, out: Geo = { pos: new Float32Array(n * 3), nrm: wide ? new Int16Array(n * 3) : new Int8Array(n * 3), col: new Uint8Array(n * 4), look: new Uint8Array(n * 4), idx }
  from.forEach((v, k) => { const g = v < nv ? a : b, q = v < nv ? v : v - nv; for (let c = 0; c < 3; c++) { out.pos[k * 3 + c] = g.pos[q * 3 + c]; out.nrm[k * 3 + c] = g.nrm[q * 3 + c] } for (let c = 0; c < 4; c++) { out.col[k * 4 + c] = g.col[q * 4 + c]; out.look[k * 4 + c] = g.look[q * 4 + c] } }); return out
}
/** Packets for a vehicle `px` points high, as a fraction; above the last size the middle level itself is drawn (-1). */
export function packets(need: readonly number[], px: number) {
  const S = SIZES, n = S.length; if (px >= S[n - 1]) return -1; if (px <= S[0]) return need[0]; let k = 1; while (px > S[k]) k++; return need[k - 1] + (need[k] - need[k - 1]) * (px - S[k - 1]) / (S[k] - S[k - 1])
}
