// Damage to vehicles: where they were hit, how deep, and whether glass broke. A small table (one row a damaged vehicle, two texels a blow) that
// the shader in draw.ts reads: it pushes the sheet metal in, scratches the paint, and cracks or breaks the panes. Finding the place of a blow is
// a ray against the vehicle's own triangles. Pure, no three.js.
// guess: depth and width of the dents, and how many blows a pane stands, are what looks right for a wooden bat, not measurements.
import type { Library } from './library.ts'
import { KIND } from './glb.ts'
/** damaged vehicles at once (row 0 means none), blows remembered for each */ export const HURT = 32, BLOWS = 8
/** Rows behind them with one texel a vehicle: what is torn off (bits of TORN), the side it scraped along the road (1 right, -1 left), burnt out, two-wheeler (1.42 to 2.58: how its frame is bent, 2 = straight). */ export const STATE = HURT / (BLOWS * 2)
/** Small parts of a two-wheeler that come off: mirrors, indicators (front right, front left, rear right, rear left), number plate */ export const TORN = { MR: 1, ML: 2, FR: 4, FL: 8, RR: 16, RL: 32, PLATE: 64 } as const
export interface Spot { /** metres from the start of the ray */ t: number; /** the place and the ray in the vehicle's own space: x right, y up, z back */ x: number; y: number; z: number; dx: number; dy: number; dz: number; kind: number }
export class Harm {
  /** texel 0: place x y z and radius; texel 1: way of the blow, times its depth, and glass: 0 whole, 1 cracked, 2 broken */ readonly data = new Float32Array((HURT + STATE) * BLOWS * 2 * 4); dirty = false
  private n = new Uint8Array(HURT); private owner: unknown[] = new Array(HURT).fill(null); private last = new Float64Array(HURT)
  /** Row of this vehicle, 0 if it has none. */
  rowOf(who: unknown) { for (let r = 1; r < HURT; r++) if (this.owner[r] === who) return r; return 0 }
  /** Row for this vehicle; the one hit longest ago makes room. Second value: who lost theirs. */
  take(who: unknown, now: number, /** is this one close to the player? */ near?: (who: unknown) => boolean): [number, unknown] {
    let r = this.rowOf(who), lost: unknown = null; if (!r) { let least = Infinity; for (let k = 1; k < HURT; k++) { if (this.owner[k] === null) { r = k; break } const v = this.last[k] + (this.burnt(k) ? 1e9 : 0) + (near?.(this.owner[k]) ? 1e6 : 0); if (v < least) { least = v; r = k } } lost = this.owner[r]; this.clear(r); this.owner[r] = who } this.last[r] = now; return [r, lost]
  }
  clear(r: number) { if (!r) return; this.owner[r] = null; this.n[r] = 0; this.data.fill(0, r * BLOWS * 8, (r + 1) * BLOWS * 8); this.data.fill(0, this.st(r), this.st(r) + 4); this.dirty = true }
  /** Where the state of row r is. */ private st(r: number) { return (HURT * BLOWS * 2 + r) * 4 }
  torn(r: number) { return r ? this.data[this.st(r)] : 0 }
  tear(r: number, bits: number) { const o = this.st(r); if (r && (this.data[o] | bits) !== this.data[o]) { this.data[o] |= bits; this.dirty = true } }
  scrape(r: number, side: number) { if (r) { this.data[this.st(r) + 1] = side; this.dirty = true } }
  burnt(r: number) { return !!r && this.data[this.st(r) + 2] > 0 }
  count(r: number) { return r ? this.n[r] : 0 }
  /** Another blow. Near an old one it makes that one deeper and wider, so that eight places hold any number. True when a pane broke. */
  add(r: number, s: Spot, power: number, /** a two-wheeler: thin sheet and tube, it bends further */ two = false): boolean {
    const D = this.data, glass = s.kind === KIND.GLASS && !two && !this.burnt(r), base = r * BLOWS * 8; let at = -1, best = glass ? .55 : .24
    for (let k = 0; k < this.n[r]; k++) { const o = base + k * 8, d = Math.hypot(D[o] - s.x, D[o + 1] - s.y, D[o + 2] - s.z); if (d < best && (D[o + 7] > 0) === glass) { best = d; at = k } }
    if (at < 0 && this.n[r] < BLOWS) at = this.n[r]++; const fresh = at >= 0 && D[base + at * 8 + 3] === 0
    if (at < 0) { let q = 1e9; for (let k = 0; k < BLOWS; k++) { const o = base + k * 8, d = Math.hypot(D[o] - s.x, D[o + 1] - s.y, D[o + 2] - s.z); if (d < q && (D[o + 7] > 0) === glass) { q = d; at = k } } if (at < 0) return false }
    if (two) { const q = this.st(r) + 3, v = this.data[q] || 2; this.data[q] = Math.max(1.42, Math.min(2.58, v - Math.sign(s.dx) * Math.min(1, Math.abs(s.dx) * 1.5) * .16 * power)) } // 2 = straight; the frame bends round the blow, both ends towards whoever struck
    const o = base + at * 8, was = D[o + 7]; this.dirty = true
    if (glass) { if (fresh) { D[o] = s.x; D[o + 1] = s.y; D[o + 2] = s.z } D[o + 3] = fresh ? .42 : Math.min(.75, D[o + 3] + .16); D[o + 4] = s.dx * .004; D[o + 5] = s.dy * .004; D[o + 6] = s.dz * .004; D[o + 7] = fresh && power < 1.2 ? 1 : 2; return D[o + 7] === 2 && was !== 2 }
    const old = Math.hypot(D[o + 4], D[o + 5], D[o + 6]), deep = two ? Math.min(.26, old + (old ? .06 : .13) * power) : Math.min(Math.max(.155, old), old + (old ? .033 : .08) * power), k = fresh ? 1 : .35; D[o] += (s.x - D[o]) * k; D[o + 1] += (s.y - D[o + 1]) * k; D[o + 2] += (s.z - D[o + 2]) * k; D[o + 3] = two ? Math.min(.5, fresh ? .27 + .07 * power : D[o + 3] + .05) : Math.min(Math.max(.68, D[o + 3]), fresh ? .36 + .07 * power : D[o + 3] + .06); D[o + 4] = s.dx * deep; D[o + 5] = s.dy * deep; D[o + 6] = s.dz * deep; return false
  }
  /** Nothing has been hit yet, but the row stays taken. */ wipe(r: number) { const who = this.owner[r], at = this.last[r]; this.clear(r); this.owner[r] = who; this.last[r] = at }
  /** All its dents so much deeper and wider. */ heave(r: number, deep: number, wide: number) { for (let k = 0; k < this.n[r]; k++) { const o = (r * BLOWS + k) * 8; this.data[o + 3] *= wide; for (let c = 4; c < 7; c++) this.data[o + c] *= deep } this.dirty = true }
  burn(r: number) { this.data[this.st(r) + 2] = 1; this.dirty = true }
  /** Is a lamp at this place smashed? */
  dark(r: number, x: number, y: number, z: number) { if (!r) return false; if (this.burnt(r)) return true; for (let k = 0; k < this.n[r]; k++) { const o = (r * BLOWS + k) * 8; if (Math.hypot(this.data[o] - x, this.data[o + 1] - y, this.data[o + 2] - z) < this.data[o + 3] * .9) return true } return false }
}

/** Burns the vehicle of row r out: its sheet metal bulges and sags all round, whatever was hit before is forgotten. */
export function char(h: Harm, r: number, L: Library, sh: number) {
  const s = L.shapes[sh], W = s.W / 2, H = s.H, l = s.L / 2, two = s.two; h.wipe(r)
  // roof and bonnet up, one side out, the other and the ends in: the blast comes from inside, then the hot metal sags. guess
  for (const [x, y, z, dx, dy, dz, out] of [[0, H + 1, .1, 0, -1, 0, 1], [0, H + 1, -l * .72, 0, -1, 0, 1], [W + 1, H * .55, -l * .25, -1, 0, 0, 1], [-W - 1, H * .5, l * .1, 1, 0, 0, 0], [W + 1, H * .45, l * .5, -1, 0, 0, 0], [-W - 1, H * .5, -l * .55, 1, 0, 0, 1], [0, H * .5, -l - 1, 0, 0, 1, 0], [0, H * .55, l + 1, 0, 0, -1, 0]]) {
    const q = meet(L, sh, x, y, z, dx, dy, dz, 3); if (!q) continue; q.kind = KIND.PAINT; if (out) { q.dx = -dx; q.dy = -dy; q.dz = -dz } h.add(r, q, two ? 1 : 1.25, two) }
  h.heave(r, two ? .75 : 2.1, two ? 1 : 1.35); h.burn(r)
}
const near = { t: 0, x: 0, y: 0, z: 0, d: 0, kind: 0 }
/** The corner of shape `sh` that a ray passes closest by, for a two-wheeler: a swing that goes through the frame or past the handlebar still lands on it. `wide`: how far off, m; `below`: how far under the ray (one that lies on the ground), along (gx, gy, gz), the way down. */
export function graze(L: Library, sh: number, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, most: number, wide: number, below = 0, gx = 0, gy = -1, gz = 0): Spot | null {
  const l = L.shapes[sh]?.lods[0]; if (!l) return null; const V = L.verts, I = L.index, n = near; n.d = 1; n.kind = -1
  for (const [i0, c] of [[l.i0, l.ni], [l.g0, l.ng]] as const) for (let k = i0; k < i0 + c; k += 3) {
    const v = (I[k] + l.v0) * 4, a = V[v], b = V[v + 1]; if (b >>> 16 & 15 && (b >>> 16 & 15) <= 8) continue; const x = ((a & 65535) - 32768) / 2048 - ox, y = ((a >>> 16) - 32768) / 2048 - oy, z = ((b & 65535) - 32768) / 2048 - oz, t = Math.max(0, Math.min(most, x * dx + y * dy + z * dz)); let px = x - dx * t, py = y - dy * t, pz = z - dz * t
    if (below) { const g = Math.max(0, Math.min(below, px * gx + py * gy + pz * gz)); px -= gx * g; py -= gy * g; pz -= gz * g }
    // near the ray counts most, then near the hand
    const off = Math.sqrt(px * px + py * py + pz * pz); if (off > wide) continue; const d = off / wide * .5 + t / most * .5; if (d < n.d) { n.d = d; n.t = t; n.x = x + ox; n.y = y + oy; n.z = z + oz; n.kind = b >>> 20 & 15 }
  }
  return n.kind < 0 ? null : { t: n.t, x: n.x, y: n.y, z: n.z, dx, dy, dz, kind: n.kind }
}
/** Does the ray meet somebody who sits there (a standing cylinder of 0.24 m, 0.75 m high)? How far away, or -1. */
export function meetsRider(seat: { x: number; y: number; z: number }, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, most: number) {
  const R = .24, a = dx * dx + dz * dz, x = ox - seat.x, z = oz - seat.z, b = x * dx + z * dz, c = x * x + z * z - R * R; if (a < 1e-6) return -1; const q = b * b - a * c; if (q < 0) return -1; const t = Math.max(0, (-b - Math.sqrt(q)) / a), y = oy + dy * t - seat.y; return t <= most && (-b + Math.sqrt(q)) > 0 && y > -.15 && y < .75 ? t : -1
}

/** First triangle of shape `sh` that a ray meets within `most` metres; start and way in the vehicle's own space, the way of length 1. */
export function meet(L: Library, sh: number, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, most: number): Spot | null {
  const l = L.shapes[sh]?.lods[0]; if (!l) return null; const V = L.verts, I = L.index, out: Spot = { t: most, x: 0, y: 0, z: 0, dx, dy, dz, kind: -1 }, P = (v: number, c: number) => { const w = V[v * 4 + (c === 2 ? 1 : 0)]; return ((c === 1 ? w >>> 16 : w & 65535) - 32768) / 2048 }
  for (const [i0, n] of [[l.i0, l.ni], [l.g0, l.ng]] as const) for (let k = i0; k < i0 + n; k += 3) {
    const a = I[k] + l.v0, b = I[k + 1] + l.v0, c = I[k + 2] + l.v0, ax = P(a, 0), ay = P(a, 1), az = P(a, 2), e1x = P(b, 0) - ax, e1y = P(b, 1) - ay, e1z = P(b, 2) - az, e2x = P(c, 0) - ax, e2y = P(c, 1) - ay, e2z = P(c, 2) - az
    const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-9) continue; const q = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az, u = (tx * px + ty * py + tz * pz) * q; if (u < 0 || u > 1) continue
    const rx = ty * e1z - tz * e1y, ry = tz * e1x - tx * e1z, rz = tx * e1y - ty * e1x, v = (dx * rx + dy * ry + dz * rz) * q; if (v < 0 || u + v > 1) continue; const t = (e2x * rx + e2y * ry + e2z * rz) * q; if (t < 0 || t >= out.t) continue
    if (V[a * 4 + 1] >>> 16 & 15 && (V[a * 4 + 1] >>> 16 & 15) <= 8) continue // wheels turn, they keep no dent
    out.t = t; out.kind = V[a * 4 + 1] >>> 20 & 15
  }
  if (out.kind < 0) return null; out.x = ox + dx * out.t; out.y = oy + dy * out.t; out.z = oz + dz * out.t; return out
}
