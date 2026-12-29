// Building kit for street furniture: Mesher plus per-vertex "slots" (what the shader may change per instance) and atlas pictures.
import { Bucket, BUCKET, Mesher, type Look, type V3 } from './mesher'
import { RECT, ATLAS } from './atlas-layout'
import { GRAIN_M } from './grain'
/** What a vertex does in the shader. Stored in the spare byte of the normal. */
export const SLOT = {
  FIXED: 0, /** multiplied by the instance's first colour */ TINT: 1, /** multiplied by the instance's second colour (kinds without lamps) */ TINT_B: 2,
  /** moves in the wind; strength in params.w */ CLOTH: 3, CLOTH_TINT: 4, /** picture chosen by the instance; uv 0..1 inside it */ ART: 5, ART_CLOTH: 6,
  /** SLOT.BIT + n: lamp that is lit while bit n of the instance state is set, by day too */ BIT: 8,
} as const
/** Texture number that means "sample the picture atlas instead of the city textures". */
export const ART = 255
export class Kit extends Mesher {
  slot = 0; private sw = -1
  override v(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number) {
    const i = super.v(x, y, z, nx, ny, nz, u, v), b: Bucket = this.b[this.k], o = i * 32; b.s[o + 23] = this.slot
    if (this.sw >= 0) b.b[o + 31] = Math.round(Math.min(1, this.sw) * 255); return i
  }
  /** Plain colour helper. */
  c(col: number, rough = 0.8, metal = 0, more: Look = {}, bucket = 0) { this.look({ col, rough, metal, ...more }, bucket); return this }
  tint(n = 1) { this.slot = n; return this }
  fixed() { this.slot = 0; this.sw = -1; return this }
  sway(w: number, slot: number = SLOT.CLOTH) { this.slot = slot; this.sw = w; return this }
  /** Look for faces whose uv are already atlas coordinates. */
  /** set while the near form is built: round things get enough sides to look round at arm's length */ fine = false
  lathe(x: number, y: number, z: number, prof: readonly (readonly [number, number])[], sides = 16) { if (this.fine) { let r = 0; for (const p of prof) r = Math.max(r, p[0]); sides = Math.max(sides, r > 0.1 ? 18 : r > 0.045 ? 12 : sides) } return super.lathe(x, y, z, prof, sides) }
  artLook(o: { glow?: number; rough?: number; col?: number; metal?: number; cut?: boolean } = {}) { this.look({ col: o.col ?? 0xffffff, rough: o.rough ?? 0.6, metal: o.metal ?? 0, tex: ART, glow: o.glow ?? 0 }, o.cut ? BUCKET.CUT : BUCKET.SOLID); return this }
  /** A picture from the atlas on a quad (a b c d counter-clockwise from the front, a = bottom left). cut = uses its alpha. */
  art(name: string, a: V3, b: V3, c: V3, d: V3, o: { glow?: number; rough?: number; cut?: boolean; col?: number; metal?: number } = {}) {
    const r = RECT[name]; if (!r) throw new Error('no picture ' + name)
    this.look({ col: o.col ?? 0xffffff, rough: o.rough ?? 0.6, metal: o.metal ?? 0, tex: ART, glow: o.glow ?? 0 }, o.cut ? BUCKET.CUT : BUCKET.SOLID)
    const u0 = r[0] / ATLAS.w, u1 = (r[0] + r[2]) / ATLAS.w, v0 = (r[1] + r[3]) / ATLAS.h, v1 = r[1] / ATLAS.h
    return this.quad(a, b, c, d, u0, v0, u1, v1)
  }
  /** Upright picture facing +z, centred on x, standing on y. */
  sign(name: string, x: number, y: number, z: number, w: number, h: number, o: Parameters<Kit['art']>[5] = {}) { return this.art(name, [x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], o) }
  /** Same, but the picture is chosen by the instance. */
  anySign(x: number, y: number, z: number, w: number, h: number, o: { glow?: number; rough?: number; cloth?: number } = {}) {
    this.look({ col: 0xffffff, rough: o.rough ?? 0.6, tex: ART, glow: o.glow ?? 0 }); this.slot = SLOT.ART
    this.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], 0, 1, 1, 0); this.slot = 0; return this
  }
  /** Hanging or stretched cloth as a grid, a b along the bottom, d c along the top; `w(u,v)` gives how freely each point moves, 0..1. */
  cloth(a: V3, b: V3, c: V3, d: V3, nu: number, nv: number, w: (u: number, v: number) => number, slot: number = SLOT.CLOTH, uv: readonly number[] = [0, 0, 1, 1], sag = 0, both = true) {
    const L = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t], ids: number[][] = [], idb: number[][] = []
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], keep = this.slot; this.slot = slot
    for (let s = 0; s < (both ? 2 : 1); s++) for (let j = 0; j <= nv; j++) { const row: number[] = []; for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = L(L(a, b, u), L(d, c, u), v); this.sw = w(u, v); const g = s ? -1 : 1; row.push(this.v(p[0], p[1] - sag * 4 * u * (1 - u) * 4 * Math.min(v, 1 - v) , p[2], n[0] * g, n[1] * g, n[2] * g, uv[0] + (uv[2] - uv[0]) * (s && slot === SLOT.ART_CLOTH ? 1 - u : u) /* the back of a banner is printed too, not seen through */, uv[1] + (uv[3] - uv[1]) * v)) } (s ? idb : ids).push(row) }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = ids; this.tri(q[j][i], q[j][i + 1], q[j + 1][i + 1]).tri(q[j][i], q[j + 1][i + 1], q[j + 1][i]); if (both) { const r = idb; this.tri(r[j][i], r[j + 1][i + 1], r[j][i + 1]).tri(r[j][i], r[j + 1][i], r[j + 1][i + 1]) } }
    this.sw = -1; this.slot = keep; return this
  }
  /** Ball or egg: middle, radii, few sides. */
  ball(x: number, y: number, z: number, rx: number, ry = rx, rz = rx, sides = 8, rings = 5, half = false) {
    const row: number[][] = []; for (let j = 0; j <= rings; j++) { const a = (half ? 0 : -Math.PI / 2) + (half ? Math.PI / 2 : Math.PI) * j / rings, cy = Math.sin(a), cr = Math.cos(a), r: number[] = []; for (let i = 0; i <= sides; i++) { const t = -i / sides * Math.PI * 2, c = Math.cos(t) * cr, s = Math.sin(t) * cr; r.push(this.v(x + c * rx, y + cy * ry, z + s * rz, c / rx, cy / ry, s / rz, i / sides, j / rings)) } row.push(r) }
    for (let j = 0; j < rings; j++) for (let i = 0; i < sides; i++) this.tri(row[j][i], row[j][i + 1], row[j + 1][i + 1]).tri(row[j][i], row[j + 1][i + 1], row[j + 1][i]); return this
  }
  /** Tilted disc, wheel or plate with thickness, axis along x or z or y. */
  disc(x: number, y: number, z: number, r: number, t: number, axis: 'x' | 'y' | 'z' = 'y', sides = 12) { const h = t / 2; return axis === 'y' ? this.bar([x, y - h, z], [x, y + h, z], r, r, sides, true) : axis === 'x' ? this.bar([x - h, y, z], [x + h, y, z], r, r, sides, true) : this.bar([x, y, z - h], [x, y, z + h], r, r, sides, true) }
  /** Spoked cart wheel about the x axis. */
  wheel(x: number, y: number, z: number, r: number, spokes = 8, rim = 0.02, col = 0x2a2a2a, hub = 0x8a8a8a) {
    const n = this.fine ? 24 : 14; this.c(col, 0.9); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; this.bar([x, y + Math.sin(a) * r, z + Math.cos(a) * r], [x, y + Math.sin(b) * r, z + Math.cos(b) * r], rim, rim, 4) }
    this.c(hub, 0.5, 0.6); for (let i = 0; i < spokes; i++) { const a = i / spokes * 6.2832; this.bar([x, y, z], [x, y + Math.sin(a) * r, z + Math.cos(a) * r], rim * 0.35, rim * 0.35, 3) } this.bar([x - 0.04, y, z], [x + 0.04, y, z], 0.03, 0.03, 6, true); return this
  }
}
// ---- the library: every kind and level as groups of quads in one array
export const BIG = 32, SMALL = 8
/** first = start in units of SMALL quads; big groups of 32 quads first, then small groups of 8. */
export interface Part { big: number; nBig: number; small: number; nSmall: number; tris: number }
export interface LevelData { solid: Part | null; cut: Part | null }
export interface LibOut { data: Uint32Array; width: number; height: number; kinds: Record<string, LevelData[]>; bounds: Record<string, [number, number]>; ms: number }
type Fn = (k: Kit) => void
const F = new Float32Array(2), U = new Uint32Array(F.buffer)
export interface Shape { /** full detail */ near: Fn; /** simple */ mid?: Fn; /** a few faces */ far?: Fn }
const quadsOf = (idx: Uint16Array | Uint32Array) => {
  const q: number[] = []
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i], b = idx[i + 1], c = idx[i + 2]
    if (i + 5 < idx.length && idx[i + 3] === a && idx[i + 4] === c) { q.push(a, b, c, idx[i + 5]); i += 3 } else q.push(a, b, c, c)
  } return q
}
/** Runs every shape and packs it. Pure data, so it runs in a worker. */
export function buildLibrary(shapes: Record<string, Shape>): LibOut {
  const t0 = performance.now(), W = 2048; let cap = 1 << 20, out = new Uint32Array(cap * 4), nv = 0 // nv counted in vertices, 2 texels each
  const kinds: LibOut['kinds'] = {}, bounds: LibOut['bounds'] = {}
  const pack = (b: ReturnType<Mesher['out']>[number]): Part | null => {
    if (!b.ni) return null; const q = quadsOf(b.index), nq = q.length / 4, src = new Uint32Array(b.verts.buffer, b.verts.byteOffset, b.nv * 8)
    let nBig = Math.floor(nq / BIG), rest = nq - nBig * BIG; if (rest > BIG * 0.75) { nBig++; rest = 0 } const nSmall = Math.ceil(rest / SMALL), total = nBig * BIG + nSmall * SMALL
    while ((nv + total * 4) * 8 > out.length) { const o = new Uint32Array(out.length * 2); o.set(out); out = o }
    const first = nv / (SMALL * 4)
    for (let i = 0; i < total; i++) for (let k = 0; k < 4; k++) { const v = i < nq ? q[i * 4 + k] : q[0]; const o = nv++ * 8; out.set(src.subarray(v * 8, v * 8 + 8), o); const tex = out[o + 7] & 255; if (tex < GRAIN_M.length && (b.verts[v * 8 + 3] || b.verts[v * 8 + 4])) { F[0] = b.verts[v * 8 + 3] / GRAIN_M[tex]; F[1] = b.verts[v * 8 + 4] / GRAIN_M[tex]; out[o + 3] = U[0]; out[o + 4] = U[1] } }
    return { big: first, nBig, small: first + nBig * BIG / SMALL, nSmall, tris: b.ni / 3 }
  }
  for (const [name, s] of Object.entries(shapes)) {
    const lv: LevelData[] = []; let top = 0.1, rad = 0.1
    for (const f of [s.near, s.mid ?? s.near, s.far ?? null]) {
      if (!f) { lv.push({ solid: null, cut: null }); continue } if (f === s.near && lv.length) { lv.push(lv[0]); continue }
      const k = new Kit(); k.fine = !lv.length; f(k); const o = k.out(); if (!lv.length) for (const b of o) for (let i = 0; i < b.nv; i++) { top = Math.max(top, b.verts[i * 8 + 1]); rad = Math.max(rad, Math.hypot(b.verts[i * 8], b.verts[i * 8 + 2])) }
      if (o[1].ni) throw new Error(name + ': the glass bucket is not used here'); lv.push({ solid: pack(o[0]), cut: pack(o[2]) })
    } kinds[name] = lv; bounds[name] = [rad, top]
  }
  const texels = nv * 2, H = Math.max(1, Math.ceil(texels / W)), data = new Uint32Array(W * H * 4); data.set(out.subarray(0, nv * 8))
  return { data, width: W, height: H, kinds, bounds, ms: performance.now() - t0 }
}
