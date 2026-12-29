// What people wear: 16 colours a person (8 zones, main and second), chosen from weighted lists.
import { ROLE } from './day.ts'
type C = [number, number] // weight, sRGB colour
// Colours and most weights: docs/research/street/people.md ("Clothes"). guess: weights inside a list.
// guess: all skin tones and their weights (people.md only asks for variety); chosen for a mean lightness of L* 52, from 36 to 67
const skin: C[] = [[8, 0xcb9a76], [20, 0xba855d], [28, 0xa87450], [24, 0x9b6747], [14, 0x8d5e43], [6, 0x734b33]]
const hair: C[] = [[44, 0x2c211a], [30, 0x32261e], [20, 0x37302b], [3, 0x4a3022], [3, 0x5e5a55]], grey: C[] = [[3, 0x9c9791], [3, 0x85807a], [2, 0x5e5a55], [1, 0x32261e]]
const shirt: C[] = [[22, 0xeceae4], [20, 0xa9c4de], [9, 0x27344f], [6, 0x6e2b3a], [8, 0x5d7fae], [6, 0xd9c9ae], [5, 0xc7a6b0], [5, 0x7f8c93], [4, 0x35523f], [4, 0xb9b3d6], [3, 0x1f2124]]
const tee: C[] = [[14, 0x1d1e21], [12, 0xe6e5e0], [9, 0x2c3c63], [8, 0x8d2b2d], [6, 0x4b5a49], [6, 0x9aa0a6], [5, 0xc98a2b], [5, 0x2f6f73], [3, 0xb7596a], [3, 0x5b3f72]]
const trouser: C[] = [[18, 0x3b3f4a], [16, 0x24262c], [14, 0x2c3550], [14, 0xa08a66], [8, 0x57585c], [6, 0x43352a]], jean: C[] = [[26, 0x3f5878], [20, 0x2c3b56], [8, 0x6d87a8], [18, 0x1a1c22], [4, 0x8f8c86]]
const kurta: C[] = [[12, 0x2d7f86], [11, 0xc9962f], [11, 0xa8502f], [11, 0xc8557a], [9, 0xe7dcc5], [7, 0x2f3f86], [6, 0x7c2b6b], [6, 0x3f7f3e], [5, 0xb3264a], [5, 0x9fb9cf], [4, 0x23232b]], saree: C[] = [[14, 0x8f2440], [12, 0x1f6b4a], [12, 0xd08a1c], [11, 0x5a3b86], [6, 0x1f4f7a], [6, 0xc0506a], [5, 0x7d8f3a], [4, 0xd9cdb4], [4, 0x44564f]], border: C[] = [[6, 0xd6a83c], [3, 0x7c1d2b], [2, 0xe6d9b8], [2, 0x23232b], [2, 0x1f5f4b]]
const cloth2: C[] = [[5, 0xf0e9da], [3, 0xd9a43a], [3, 0x23232b], [2, 0xa7293e], [2, 0x2a6a72], [2, 0x7d4b8b]], shoe: C[] = [[10, 0x15130f], [7, 0x4a3020], [5, 0xe5e3de], [3, 0x5c5f66], [4, 0x8a6a4a]], bag: C[] = [[11, 0x1c1d21], [5, 0x33363c], [5, 0x5b6063], [6, 0x26324a], [1, 0x4b4f3a], [0.6, 0x5a4331], [0.6, 0x6e2b30]], tote: C[] = [[5, 0xe6e0d0], [4, 0xc9a56a], [3, 0x8f2440], [3, 0x2f6f73], [3, 0xd08a1c], [3, 0x1c1d21], [2, 0x5a3b86], [2, 0xb9c3cc]], long: C[] = [[5, 0xdcd3bd], [4, 0xe9e9e6], [3, 0x7f93ad], [2, 0x8b9a6b], [2, 0xa4582f], [2, 0x33416a]]
const work: C[] = [[5, 0x7e8c9c], [5, 0x9a8a6c], [4, 0x5c6f5a], [4, 0x8f4a3a], [3, 0xc9c3b2], [3, 0x3f4f6a]], guard: C[] = [[45, 0x9db9d6], [35, 0x1f2a44], [20, 0xa7a9ab]], rider: C[] = [[4, 0xd4232f], [4, 0xf2701d], [2, 0xf5c518], [1, 0x4b1f7a]]
const lines: C[] = [[8, 0x2f4f86], [5, 0x27344f], [4, 0x7a2b38], [3, 0x3f6b52], [3, 0x5b5f66], [2, 0x9a5a2c]], pale: C[] = [[6, 0xe8e6df], [3, 0xa9c4de], [2, 0xc9a24a], [2, 0xb95c5c]], beige: C[] = [[12, 0xa08a66], [6, 0x8b8168], [6, 0x3b3f4a], [4, 0x6b5c49], [4, 0x7d8088], [5, 0x24262c], [5, 0x2c3550]]
const checks: C[] = [[5, 1], [3, 2], [6, 3], [4, 4], [3, 5], [2, 6]], knits: C[] = [[4, 7], [3, 8], [3, 9]], prints: C[] = [[6, 10], [4, 11], [2, 5]]
const pick = (l: C[], r: number) => { let t = 0; for (const c of l) t += c[0]; r *= t; for (const c of l) { r -= c[0]; if (r <= 0) return c[1] } return l[0][1] }
const enc = (v: number) => { v /= 255; return Math.round(Math.sqrt(v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * 255) }
const dim = (c: number, k: number) => (Math.round((c >> 16 & 255) * k) << 16) | (Math.round((c >> 8 & 255) * k) << 8) | Math.round((c & 255) * k)
/**
 * Woven and printed patterns, laid over the main colour of the top in the shader (render.ts) with a third colour. Twelve numbers each, metres on the
 * cloth: stripes that run up (period, width, strength, start), stripes that run round (the same), a second finer set of both (period, width, strength)
 * and how much the crossings add. Row 0 is plain. guess: periods, after the usual shirtings.
 */
export const WEAVES: readonly number[][] = [
  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
  [0.02, 0.0028, 0.72, 0, 0.02, 0.0028, 0.72, 0, 1, 0, 0, -0.44], // 1 graph check
  [0.013, 0.0065, 0.5, 0, 0.013, 0.0065, 0.5, 0, 1, 0, 0, 0], // 2 gingham
  [0.072, 0.024, 0.4, 0, 0.072, 0.024, 0.4, 0, 0.036, 0.003, 0.5, 0], // 3 madras, broad with a thin line between
  [0.014, 0.0022, 0.8, 0, 1, 0, 0, 0, 1, 0, 0, 0], // 4 pin stripe
  [0.011, 0.005, 0.85, 0, 1, 0, 0, 0, 1, 0, 0, 0], // 5 fine even stripe
  [0.045, 0.007, 0.8, 0, 1, 0, 0, 0, 1, 0, 0, 0], // 6 single stripes far apart
  [1, 0, 0, 0, 0.08, 0.032, 1, 0, 1, 0, 0, 0], // 7 broad hoops
  [1, 0, 0, 0, 0.03, 0.009, 0.95, 0, 1, 0, 0, 0], // 8 narrow hoops
  [1, 0, 0, 0, 9, 0.11, 1, 1.13, 1, 0, 0, 0], // 9 one band across the chest
  [0.04, 0.0075, 0, 0, 0.04, 0.0075, 0, 0, 1, 0, 0, 1], // 10 small motifs (butta)
  [0.021, 0.0065, 0.12, 0, 0.021, 0.0065, 0.12, 0, 1, 0, 0, 0.7], // 11 dense small print
]
/** Share of a filter as wide as f that lies on stripes of width w every p metres; exact, so far away it becomes the mean colour. */
const on = (x: number, p: number, w: number, f: number) => { const e = Math.max(f / p, 1e-4), I = (t: number) => Math.floor(t) * w / p + Math.min(t - Math.floor(t), w / p); return (I(x / p + e / 2) - I(x / p - e / 2)) / e }
/** How much of the pattern colour shows at a place on the cloth: u across, v along, f metres a pixel. The same sums as in the shader. */
export function cover(id: number, u: number, v: number, f = 0) { const w = WEAVES[id]; if (!id || !w) return 0; const a = on(u - w[3], w[0], w[1], f), b = on(v - w[7], w[4], w[5], f); return Math.max(0, Math.min(1, a * w[2] + b * w[6] + a * b * w[11] + (on(u, w[8], w[9], f) + on(v, w[8], w[9], f)) * w[10])) }
/** Where a point of the rest pose lies on the cloth. `arm`: the bone is one of the arms; sx, sy: the shoulder. */
export function onCloth(x: number, y: number, z: number, arm: boolean, sx: number, sy: number): [number, number] {
  if (!arm) return [Math.abs(Math.atan2(x, -z)) * 0.155, y]
  const a = Math.abs(x) - sx, b = y - sy, side = a * 0.949 + b * 0.316; let along = a * 0.316 - b * 0.949, front = -z - 0.02
  const t = along - 0.24, low = t * 0.697 + front * 0.716; if (t + low > 0) { front = front * 0.697 - t * 0.716; along = 0.24 + low } // past the elbow: the forearm points 46 degrees forward in the rest pose
  return [Math.abs(Math.atan2(side, front)) * 0.052, along + 3.06]
}
/** Writes one row of 16 RGBA colours (square root of linear) into `out` at byte `o`. `body` is the id of the mesh, `row` one of the colour rows its maker made for it. */
export function dress(out: Uint8Array, o: number, role: number, fem: boolean, seed: number, body = '', row: number[] | null = null) {
  let s = seed >>> 0 || 1; const r = () => { s = Math.imul(s ^ s >>> 15, s | 1) >>> 0; s = (s + 0x6D2B79F5) >>> 0; const t = Math.imul(s ^ s >>> 14, 0x2c1b3c6d) >>> 0; return ((t ^ t >>> 12) >>> 0) / 4294967296 }
  const put = (zone: number, a: number, b = a) => { for (const [k, c] of [[0, a], [1, b]]) { const q = o + (zone * 2 + k) * 4; out[q] = enc(c >> 16 & 255); out[q + 1] = enc(c >> 8 & 255); out[q + 2] = enc(c & 255); out[q + 3] = 255 } }
  // the pattern's number goes into the alpha of the top (255 = none), its colour into the second colour of the hair, which the hair does not use
  const weave = (id: number, c: number) => { const h = o + 9 * 4; out[h] = enc(c >> 16 & 255); out[h + 1] = enc(c >> 8 & 255); out[h + 2] = enc(c & 255); out[o + 2 * 4 + 3] = 255 - id; if (out[o + 6 * 4] === out[o + 2 * 4] && out[o + 6 * 4 + 1] === out[o + 2 * 4 + 1]) out[o + 6 * 4 + 3] = 255 - id }
  const light = (c: number) => (c >> 16 & 255) * 0.3 + (c >> 8 & 255) * 0.59 + (c & 255) * 0.11 > 120, ink = (c: number) => light(c) ? pick(lines, r()) : pick(pale, r())
  if (row) for (let z = 0; z < 8; z++) put(z, row[z * 2], row[z * 2 + 1]); else put(7, 0xffffff)
  put(0, pick(skin, r())); put(4, pick(role === ROLE.ELDER ? grey : hair, r())); put(5, pick(shoe, r()), 0x1a1714); put(6, pick(role === ROLE.SHOPPER || role === ROLE.FAMILY || role === ROLE.ELDER ? tote : bag, r()), 0x101114)
  if (row && /guard|police|delivery|builder|elder|sweeper|vendor/.test(body)) { // uniforms and working clothes are coloured as they were made
    for (const z of [5, 6]) put(z, row[z * 2], row[z * 2 + 1]); if (/delivery/.test(body)) { const a = row[3]; put(1, dim(a, 0.88), a); put(3, a, dim(a, 0.88)) } /* the yoke a shade darker: in the maker's black it looked like an open throat */ if (/elder/.test(body)) put(4, pick(grey, r())); if (/vendor/.test(body) && r() < 0.6) { const a = pick(work, r()), k = r() < 0.45; put(1, a, k ? a : dim(a, 0.75)); put(3, a, k ? a : dim(a, 0.75)); if (k) weave(pick(checks, r()), ink(a)) } return
  }
  if (row && /abaya|school|casual_[bg]/.test(body)) { for (const z of [5, 6]) put(z, row[z * 2], row[z * 2 + 1]); return } // gown with its scarf, school uniform, children's clothes: as they were made
  if (role === ROLE.GUARD) { const c = pick(guard, r()); put(1, c); put(2, r() < 0.6 ? 0x1f2a44 : 0x17181c); put(3, c, 0x1f2a44); put(5, 0x121110); return }
  if (role === ROLE.POLICE) { put(1, 0xe9e7df); put(2, 0xa98f5f); put(3, 0xe9e7df, 0x2c3550); put(5, 0x3a2418); return }
  if (role === ROLE.SWEEPER) { const c = r() < 0.6 ? 0xe06a1c : 0x9bc22a; put(1, c, 0xd9d64a); put(3, c, pick(border, r())); if (!row) put(2, pick(kurta, r())); return } // guess: apron colours, not confirmed by a photo
  if (role === ROLE.BUILDER) { const c = r() < 0.55 ? 0xe0641c : 0xb8c832; put(1, c, 0xd8d8cc); put(2, pick(trouser, r())); put(3, c); return }
  if (role === ROLE.RIDER && /tee|^$/.test(body)) { const c = pick(rider, r()); put(1, c); put(2, pick(jean, r())); put(3, c); return }
  if (row && r() < 0.18) return // as its maker dressed it
  if (/saree/.test(body)) { const a = pick(saree, r()), b = pick(border, r()); put(1, a, b); put(2, r() < 0.6 ? b : pick(saree, r()), a); put(3, a, b) }
  else if (/formal_f/.test(body)) { const a = pick(shirt, r()); const k = r() < 0.5; put(1, a, k ? a : dim(a, 0.8)); put(2, pick(trouser, r())); put(3, a, k ? a : dim(a, 0.8)); if (k && r() < 0.4) weave(pick(checks, r()), ink(a)) }
  else if (/jeans_f/.test(body)) { const a = r() < 0.6 ? pick(tee, r()) : pick(kurta, r()); put(1, a, pick(cloth2, r())); put(2, pick(jean, r())); put(3, a) }
  else if (/salwar/.test(body) || fem) { const a = pick(kurta, r()), b = pick(cloth2, r()); const t = r(), plain = t > 0.55 && t < 0.85; put(1, a, plain ? a : t < 0.3 ? b : dim(a, 0.7)); put(2, r() < 0.6 ? b : pick(jean, r())); put(3, b, a); if (plain) weave(pick(prints, r()), light(a) ? pick(kurta, r()) : b === 0x23232b ? 0xf0e9da : b) }
  else if (/kurta/.test(body)) { const a = pick(long, r()); put(1, a, dim(a, 0.8)); put(2, r() < 0.45 ? pick(jean, r()) : r() < 0.7 ? 0xe9e9e6 : 0xdcd3bd); put(3, a, dim(a, 0.8)) }
  else if (/tee/.test(body)) { const a = role === ROLE.WORKER || role === ROLE.VENDOR ? pick(work, r()) : pick(tee, r()); put(1, a); put(2, pick(jean, r())); put(3, a); if (r() < (role === ROLE.WORKER ? 0.12 : 0.24)) weave(pick(knits, r()), ink(a)) }
  else { const a = role === ROLE.WORKER || role === ROLE.VENDOR ? pick(work, r()) : pick(shirt, r()); put(1, a, a); put(2, r() < 0.3 ? pick(jean, r()) : r() < 0.5 ? pick(beige, r()) : pick(trouser, r())); put(3, a, a); if (r() < 0.52) weave(pick(checks, r()), ink(a)) } // guess: about half of the shirts patterned; the dossier names checks and stripes without a share
}
/** Which body sits on a two-wheeler (aside: side-saddle, the only seat for cloth wrapped round both legs): nobody in the uniform of another job (guard, police, builder with a hard hat, sweeper), and who delivers looks like it. */
export function riderBody(meshes: readonly { id: string; tags: readonly string[] }[], fem: boolean, seed: number, delivery: boolean, aside = true): number {
  const sex = fem ? 'f' : 'm', l: number[] = []; meshes.forEach((m, k) => { const t = m.tags, own = t.includes('delivery'); if (!t.includes(sex) || t.includes('child') || !aside && t.includes('wrapped') || ['guard', 'police', 'builder', 'sweeper'].some(j => t.includes(j))) return; if (own ? !delivery : t.includes('festive') && !(fem && (seed & 7) === 0)) return; if (own) l.unshift(k); else l.push(k) })
  if (delivery && l.length && meshes[l[0]].tags.includes('delivery')) return l[0]; return l.length ? l[(seed >>> 7) % l.length] : 0
}
