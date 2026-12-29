// All standing props: where they are, which are in view, at which detail, and the lists the three draws read.
import type { PerspectiveCamera } from 'three/webgpu'
import type { Batch } from './material'
import type { LibOut, Part } from './kit'
import { META, type Meta } from './meta'
const CELL = 64, cellKey = (i: number, j: number) => (i + 512) * 1024 + j + 512
interface Cell { ids: number[]; loose: number[]; x: number; z: number; y0: number; y1: number; reach: number }
/** 12 numbers an instance, laid out as the shader reads them; the first of the group (index 3) is filled in per draw. */
export class Field {
  a = new Float32Array(12 * 4096); kind = new Uint16Array(4096); flag = new Uint8Array(4096); n = 0; private free: number[] = []
  readonly names: string[]; readonly lib: LibOut; readonly meta: Meta[]; readonly id: Record<string, number> = {}; cells = new Map<number, Cell>(); private cellOf = new Int32Array(4096)
  /** squared distances where near ends, middle ends, everything ends */ private rng: Float32Array; private parts: (Part | null)[] = []; private rad: Float32Array
  dirty = true; shadowDirty = true; scale = 1; live = 0; seen = 0; /** for looking at one level */ force = -1
  constructor(lib: LibOut) {
    this.lib = lib; this.names = Object.keys(lib.kinds); this.meta = this.names.map(n => META[n] ?? {}); this.names.forEach((n, i) => { this.id[n] = i }); this.rng = new Float32Array(this.names.length * 3); this.rad = new Float32Array(this.names.length)
    this.names.forEach((n, i) => { const L = lib.kinds[n]; for (let l = 0; l < 3; l++) this.parts.push(L[l].solid, L[l].cut); this.rad[i] = Math.max(...lib.bounds[n]) }); this.setScale(1)
  }
  setScale(s: number) { this.scale = s; this.names.forEach((n, i) => { const top = this.lib.bounds[n][1], r = this.meta[i].range ?? (top > 5 ? [45, 130, 480] : top > 2 ? [32, 85, 230] : [20, 48, 120]); this.rng[i * 3] = (r[0] * s) ** 2; this.rng[i * 3 + 1] = (r[1] * s) ** 2; this.rng[i * 3 + 2] = (r[2] * s) ** 2 }); this.dirty = this.shadowDirty = true }
  add(kind: number, x: number, y: number, z: number, heading: number, scale = 1, sx = scale, tint = 0xffffff, tintB = 0xffffff, pitch = 0) {
    let i = this.free.pop() ?? this.n++; if (i >= this.kind.length) { const N = this.kind.length * 2, g = <T extends Float32Array | Uint16Array | Uint8Array | Int32Array>(o: T, k = 1): T => { const q = new (o.constructor as any)(N * k); q.set(o); return q }; this.a = g(this.a, 12); this.kind = g(this.kind); this.flag = g(this.flag); this.cellOf = g(this.cellOf) }
    const o = i * 12, a = this.a, h = -heading * Math.PI / 360, p = pitch / 2, sh = Math.sin(h), ch = Math.cos(h), sp = Math.sin(p), cp = Math.cos(p)
    a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = 0; a[o + 4] = ch * sp; a[o + 5] = sh * cp; a[o + 6] = -sh * sp; a[o + 7] = ch * cp; a[o + 8] = sx; a[o + 9] = scale; a[o + 10] = tint; a[o + 11] = tintB; this.kind[i] = kind; this.flag[i] = 1; this.put(i); this.live++; return i
  }
  private put(i: number) {
    const o = i * 12, x = this.a[o], z = this.a[o + 2], y = this.a[o + 1], ci = Math.floor(x / CELL), cj = Math.floor(z / CELL), k = cellKey(ci, cj); let c = this.cells.get(k)
    if (!c) { c = { ids: [], loose: [], x: (ci + 0.5) * CELL, z: (cj + 0.5) * CELL, y0: y, y1: y, reach: 0 }; this.cells.set(k, c) } const K = this.kind[i]
    c.ids.push(i); if (this.meta[K].loose) c.loose.push(i); c.y0 = Math.min(c.y0, y); c.y1 = Math.max(c.y1, y + this.lib.bounds[this.names[K]][1]); c.reach = Math.max(c.reach, Math.sqrt(this.rng[K * 3 + 2]) / this.scale); this.cellOf[i] = k; this.dirty = this.shadowDirty = true
  }
  remove(i: number) { const c = this.cells.get(this.cellOf[i]); if (!this.flag[i]) return; this.flag[i] = 0; this.free.push(i); this.live--; if (c) { let p = c.ids.indexOf(i); if (p >= 0) { c.ids[p] = c.ids[c.ids.length - 1]; c.ids.pop() } p = c.loose.indexOf(i); if (p >= 0) { c.loose[p] = c.loose[c.loose.length - 1]; c.loose.pop() } if (!c.ids.length) this.cells.delete(this.cellOf[i]) } this.dirty = this.shadowDirty = true }
  /** 1 shown, 2 hidden */
  show(i: number, on: boolean) { const f = on ? 1 : 2; if (this.flag[i] && this.flag[i] !== f) { this.flag[i] = f; this.dirty = this.shadowDirty = true } }
  setKind(i: number, kind: number) { if (this.kind[i] !== kind) { this.kind[i] = kind; this.dirty = this.shadowDirty = true } }
  setState(i: number, v: number) { const o = i * 12 + 11; if (this.a[o] !== v) { this.a[o] = v; this.dirty = true } }
  /** Moves one thing: place and turn (quaternion). It stays listed in the cell where it was put, so keep it within some metres of there. */
  pose(i: number, x: number, y: number, z: number, qx: number, qy: number, qz: number, qw: number) { const o = i * 12, a = this.a; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 4] = qx; a[o + 5] = qy; a[o + 6] = qz; a[o + 7] = qw; this.dirty = this.shadowDirty = true }
  stretch(i: number, sx: number) { const o = i * 12 + 8; if (this.a[o] !== sx) { this.a[o] = sx; this.dirty = true } }
  looseNear(x: number, z: number, f: (i: number) => void) { const ci = Math.floor(x / CELL), cj = Math.floor(z / CELL), fx = x / CELL - ci, fz = z / CELL - cj; for (let a = fx < 0.06 ? -1 : 0; a <= (fx > 0.94 ? 1 : 0); a++) for (let b = fz < 0.06 ? -1 : 0; b <= (fz > 0.94 ? 1 : 0); b++) { const c = this.cells.get(cellKey(ci + a, cj + b)); if (c) for (let k = 0; k < c.loose.length; k++) f(c.loose[k]) } }
  private emit(i: number, lv: number, k: number, big: Batch, small: Batch, cutB: Batch | null, cutS: Batch | null) {
    const a = this.a, o = i * 12
    for (let c = 0; c < 2; c++) {
      const p = this.parts[k * 6 + lv * 2 + c]; if (!p) continue; const B = c ? cutB : big, S = c ? cutS : small; if (!B || !S) continue
      for (let q = 0; q < p.nBig + p.nSmall; q++) {
        const g = q < p.nBig, t = g ? B : S; if (t.n >= t.max) { t.over++; continue } const d = t.arr, w = t.n++ * t.stride + t.off
        d[w] = a[o]; d[w + 1] = a[o + 1]; d[w + 2] = a[o + 2]; d[w + 3] = g ? p.big + q * 4 : p.small + q - p.nBig; d[w + 4] = a[o + 4]; d[w + 5] = a[o + 5]; d[w + 6] = a[o + 6]; d[w + 7] = a[o + 7]; d[w + 8] = a[o + 8]; d[w + 9] = a[o + 9]; d[w + 10] = a[o + 10]; d[w + 11] = a[o + 11]
      }
    }
  }
  private pl = new Float32Array(20)
  /** Side planes opened by about 3 degrees, so that a turn of the head needs no new lists at once. */
  private wide(cam: PerspectiveCamera, slack: number) {
    const e = cam.matrixWorld.elements, P = this.pl, x = cam.position.x, y = cam.position.y, z = cam.position.z, tv = Math.tan(cam.fov * Math.PI / 360), av = Math.min(1.5, Math.atan(tv) + 0.055), ah = Math.min(1.5, Math.atan(tv * cam.aspect) + 0.055)
    for (let k = 0; k < 4; k++) { const o = k < 2 ? 0 : 4, s = k & 1 ? -1 : 1, a = k < 2 ? ah : av, c = Math.cos(a) * s, q = -Math.sin(a), nx = e[o] * c + e[8] * q, ny = e[o + 1] * c + e[9] * q, nz = e[o + 2] * c + e[10] * q; P[k * 4] = nx; P[k * 4 + 1] = ny; P[k * 4 + 2] = nz; P[k * 4 + 3] = -(nx * x + ny * y + nz * z) + slack }
  }
  /** Fills the main lists with what the camera can see. */
  cull(cam: PerspectiveCamera, slack: number, big: Batch, small: Batch, cutB: Batch, cutS: Batch) {
    this.seen = 0; const a = this.a, r = this.rng, ex = cam.position.x, ey = cam.position.y, ez = cam.position.z
    const P = this.pl; this.wide(cam, slack)
    for (const c of this.cells.values()) {
      const dx = Math.max(Math.abs(c.x - ex) - CELL / 2, 0), dz = Math.max(Math.abs(c.z - ez) - CELL / 2, 0), cr = c.reach * this.scale; if (dx * dx + dz * dz > cr * cr) continue
      const cy = (c.y0 + c.y1) / 2, R = 46 + (c.y1 - c.y0) / 2; let out = false; for (let k = 0; k < 4; k++) if (P[k * 4] * c.x + P[k * 4 + 1] * cy + P[k * 4 + 2] * c.z + P[k * 4 + 3] < -R) { out = true; break } if (out) continue
      const l = c.ids
      for (let q = 0; q < l.length; q++) {
        const i = l[q]; if (this.flag[i] !== 1) continue; const o = i * 12, x = a[o], y = a[o + 1], z = a[o + 2], k = this.kind[i], X = x - ex, Y = y - ey, Z = z - ez, d2 = X * X + Y * Y * 0.25 + Z * Z; if (d2 > r[k * 3 + 2]) continue
        const w = this.rad[k] * Math.max(a[o + 8], a[o + 9]); let o2 = false; for (let s = 0; s < 4; s++) if (P[s * 4] * x + P[s * 4 + 1] * y + P[s * 4 + 2] * z + P[s * 4 + 3] < -w) { o2 = true; break } if (o2) continue
        this.seen++; this.emit(i, this.force >= 0 ? this.force : d2 < r[k * 3] ? 0 : d2 < r[k * 3 + 1] ? 1 : 2, k, big, small, cutB, cutS)
      }
    }
    this.dirty = false
  }
  /** Fills the shadow lists: everything round the rider, simpler sooner. */
  casters(ex: number, ez: number, hx: number, hz: number, big: Batch, small: Batch) {
    const a = this.a
    for (const c of this.cells.values()) {
      if (Math.abs(c.x - ex) > 175 || Math.abs(c.z - ez) > 175) continue; const l = c.ids
      for (let q = 0; q < l.length; q++) {
        const i = l[q]; if (this.flag[i] !== 1) continue; const k = this.kind[i], m = this.meta[k]; if (m.flat) continue; const o = i * 12, X = a[o] - ex, Z = a[o + 2] - ez, d = Math.sqrt(X * X + Z * Z) - (X * hx + Z * hz) * 0.25, tall = this.rad[k]
        if (d > 150 || (tall < 2.2 && d > 45) || (tall < 5 && d > 90)) continue; this.emit(i, d < 16 ? 0 : d < 55 || !this.parts[k * 6 + 4] ? 1 : 2, k, big, small, null, null)
      }
    }
    this.shadowDirty = false
  }
}
