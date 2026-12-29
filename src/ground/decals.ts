// What years of use leave on a road: utility cuts, cracks, manholes, oil, dust, joints. Laid on the baked mesh as extra triangles of the
// same draw call. guess: how many there are is by eye from street photos, not a survey; every place is drawn from the edge number.
import { Rng, hash2 } from '../core/rng.ts'
import { OV, TILE, type GroundMesh, type Locator } from './build.ts'
export interface DecalEdge { pts: [number, number, number][]; w: number; cls: string; surf: number; oneway: boolean; flat: boolean; a: number; b: number }
interface Rate { patch: number; trench: number; manhole: number; crack: number; croc: number; stain: number; dust: number; grate: number }
/** Mean metres between two of a kind. */
const MAIN: Rate = { patch: 70, trench: 210, manhole: 85, crack: 34, croc: 130, stain: 30, dust: 24, grate: 40 }
const LANE: Rate = { patch: 20, trench: 60, manhole: 42, crack: 17, croc: 42, stain: 36, dust: 14, grate: 90 }
const RATES: Record<string, Rate> = { trunk: MAIN, primary: MAIN, secondary: MAIN, tertiary: { ...LANE, patch: 34, trench: 95, croc: 70 }, residential: LANE, service: { ...LANE, manhole: 70 }, link: MAIN }
export class Sheet {
  pos: number[] = []; nrm: number[] = []; a: number[] = []; b: number[] = []; c: number[] = []; index: number[] = []; nv = 0
  private tmp: GroundMesh = { nv: 1, pos: new Float32Array(3), nrm: new Int8Array(4), a: new Uint8Array(4), b: new Uint16Array(4), c: new Uint16Array(4), index: new Uint32Array(0) }
  /** A flat rectangle laid over the road; left out if any part hangs over the edge. (dx, dz) runs along its length. */
  lay(at: Locator, kind: number, x: number, z: number, dx: number, dz: number, len: number, wid: number, seed: number, lift = 0.003, loose = false): boolean {
    const nl = Math.max(1, Math.ceil(len / 1.6)), nw = Math.max(1, Math.ceil(wid / 1.6)), start = this.nv, keep = [this.pos.length, this.nrm.length, this.a.length, this.b.length, this.c.length], t = this.tmp
    for (let i = 0; i <= nl; i++) for (let k = 0; k <= nw; k++) {
      const u = i / nl, v = k / nw, l = (u - 0.5) * len, s = (v - 0.5) * wid, X = x + dx * l - dz * s, Z = z + dz * l + dx * s
      if (!at.find(X, Z) || (at.copy(t, 0), !loose && (t.a[3] < 1 || t.a[3] > 3))) { this.pos.length = keep[0]; this.nrm.length = keep[1]; this.a.length = keep[2]; this.b.length = keep[3]; this.c.length = keep[4]; this.nv = start; return false }
      this.pos.push(X, at.y + lift, Z); this.nrm.push(t.nrm[0], t.nrm[1], t.nrm[2], 0); this.a.push(kind, t.a[1], seed & 255, t.a[3]); this.b.push(t.b[0], t.b[1], t.b[2], t.b[3]); this.c.push(Math.round(u * 65535), Math.round(v * 65535), Math.min(65535, Math.round(len / 32 * 65535)), Math.min(65535, Math.round(wid / 16 * 65535))); this.nv++
    }
    const q = nw + 1; for (let i = 0; i < nl; i++) for (let k = 0; k < nw; k++) { const A = start + i * q + k, B = A + q, C = B + 1, D = A + 1; this.index.push(A, C, B, A, D, C) }
    return true
  }
  mesh(): GroundMesh { return { nv: this.nv, pos: new Float32Array(this.pos), nrm: new Int8Array(this.nrm), a: new Uint8Array(this.a), b: new Uint16Array(this.b), c: new Uint16Array(this.c), index: new Uint32Array(this.index) } }
}
/** All decals whose middle lies in tile (i, j). */
export function decals(edges: DecalEdge[], ids: number[], i: number, j: number, at: Locator): GroundMesh {
  const s = new Sheet(), x0 = i * TILE, z0 = j * TILE
  for (const id of ids) {
    const e = edges[id], r = RATES[e.cls]; if (!r || !e.flat || e.surf > 3) continue // earth tracks have neither tar nor manholes
    const cum = [0]; for (let k = 1; k < e.pts.length; k++) cum.push(cum[k - 1] + Math.hypot(e.pts[k][0] - e.pts[k - 1][0], e.pts[k][2] - e.pts[k - 1][2]))
    const L = cum[cum.length - 1], half = e.w / 2
    const put = (kind: number, every: number, salt: number, size: (g: Rng) => { l: number; w: number; side: number; turn?: number; lift?: number; hair?: boolean }) => {
      const g = new Rng(hash2(id * 31 + salt, 77)); let p = 4 + g.next() * every
      while (p < L - 4) {
        const q = size(g); let seed = g.int(256); if (q.hair) while ((seed * 0.217) % 1 < 0.12) seed = (seed + 1) & 255 /* never the kind filled with bitumen */; let k = 1; while (k < cum.length - 1 && cum[k] < p) k++
        const a = e.pts[k - 1], b = e.pts[k], f = (p - cum[k - 1]) / (cum[k] - cum[k - 1] || 1), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, dx = (b[0] - a[0]) / l, dz = (b[2] - a[2]) / l, x = a[0] + (b[0] - a[0]) * f - dz * q.side, z = a[2] + (b[2] - a[2]) * f + dx * q.side
        if (x >= x0 && x < x0 + TILE && z >= z0 && z < z0 + TILE) { const t = q.turn ?? 0, c = Math.cos(t), n = Math.sin(t); s.lay(at, kind, x, z, dx * c - dz * n, dz * c + dx * n, q.l, q.w, seed, q.lift) }
        p += every * (0.35 + 1.3 * g.next())
      }
    }
    if (e.surf === 3) { // cement concrete: sawn joints every 4.5 m, few patches
      for (let p = 4.5, n = 0; p < L - 1; p += 4.5, n++) { let k = 1; while (k < cum.length - 1 && cum[k] < p) k++; const a = e.pts[k - 1], b = e.pts[k], f = (p - cum[k - 1]) / (cum[k] - cum[k - 1] || 1), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, dx = (b[0] - a[0]) / l, dz = (b[2] - a[2]) / l, x = a[0] + (b[0] - a[0]) * f, z = a[2] + (b[2] - a[2]) * f; if (x >= x0 && x < x0 + TILE && z >= z0 && z < z0 + TILE) s.lay(at, OV.JOINT, x, z, -dz, dx, e.w - 0.2, 0.14, n & 255) }
      put(OV.CRACK, r.crack * 0.6, 3, g => { const across = g.chance(0.7); return { l: across ? g.range(1.4, 3.4) : g.range(2, 4.2), w: 0.9, side: g.range(-half + 1.8, half - 1.8), turn: across ? Math.PI / 2 + g.range(-0.14, 0.14) : g.range(-0.08, 0.08), hair: true } }) // a slab breaks across or along, thinly, and nobody fills it
      put(OV.MANHOLE, r.manhole, 2, g => ({ l: 1.15, w: 1.15, side: g.range(-half + 0.9, half - 0.9), lift: 0.006 }))
      continue
    }
    put(OV.DUST, r.dust, 8, g => { const w = g.range(0.5, 1.2); return { l: g.range(1.5, 6), w, side: (g.chance(0.62) ? -1 : 1) * (half - w / 2 - 0.05), lift: 0.002 } })
    put(OV.PATCH, r.patch, 1, g => { const w = g.range(0.7, Math.min(2.6, e.w * 0.4)); return { l: g.range(1.1, 7), w, side: g.range(-half + w / 2 + 0.1, half - w / 2 - 0.1), turn: g.chance(0.8) ? 0 : g.range(-0.12, 0.12), lift: 0.003 } })
    put(OV.TRENCH, r.trench, 4, g => ({ l: e.w - 0.15, w: g.range(0.45, 0.9), side: 0, turn: Math.PI / 2 + g.range(-0.1, 0.1), lift: 0.0035 }))
    put(OV.CROC, r.croc, 5, g => { const w = g.range(0.8, 1.9); return { l: g.range(1.4, 4.5), w, side: g.range(-half + w / 2 + 0.1, half - w / 2 - 0.1), lift: 0.0032 } })
    put(OV.CRACK, r.crack, 3, g => ({ l: g.range(2.5, 9), w: 0.55, side: g.range(-half + 0.4, half - 0.4), turn: g.chance(0.75) ? g.range(-0.06, 0.06) : Math.PI / 2 + g.range(-0.2, 0.2), lift: 0.0034 }))
    put(OV.STAIN, r.stain, 6, g => { const w = g.range(0.35, 1.1); return { l: w * g.range(1, 2.2), w, side: g.range(-half + 0.8, half - 0.8), lift: 0.0036 } })
    put(OV.MANHOLE, r.manhole, 2, g => ({ l: 1.15, w: 1.15, side: g.range(-half + 0.9, half - 0.9), lift: 0.006 }))
    if (e.cls !== 'residential' && e.cls !== 'service') put(OV.GRATE, r.grate, 7, g => ({ l: 0.62, w: 0.42, side: -(half - 0.32) * (g.chance(0.7) ? 1 : -1), lift: 0.006 }))
  }
  return s.mesh()
}
