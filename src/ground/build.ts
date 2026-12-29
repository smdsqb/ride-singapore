// Pure tile building: unpack the baked meshes, add what the shader needs, thin them for distance. No three.js, no DOM: runs in the worker and in node tests.
import { SURF, SURFACES } from '../core/surfaces.ts'
export const TILE = 256, MAGIC = 0x31524748 // 'HGR1'
/** One mesh in the layout of the ground material. World metres. */
export interface GroundMesh {
  nv: number; pos: Float32Array; /** xyz + spare, i8 */ nrm: Int8Array; /** id (surface, or overlay from OV), ao, wear, base surface under an overlay */ a: Uint8Array
  /** u16. Roads: u across 0..1, width /32 m, lanes /16, -. Kerbs: metres along /64. Others: metres from the road edge /32 */ b: Uint16Array
  /** u16: overlay u, v, length /32 m, width /16 m */ c: Uint16Array
  index: Uint32Array
}
/** Ids from 32 up are laid over the surface below them. 33..36 match PAINT + 32. */
export const OV = { WHITE: 33, YELLOW: 34, BLACK: 35, BUMP: 36, MANHOLE: 40, PATCH: 41, CRACK: 42, CROC: 43, STAIN: 44, TRENCH: 45, DUST: 46, JOINT: 47, GRATE: 48, LEAVES: 49 } as const
const ROAD = new Uint8Array(256); for (const k of ['asphalt', 'asphalt_old', 'concrete', 'dirt']) ROAD[SURF[k]] = 1
export const isRoad = (id: number) => ROAD[id] === 1
const KERB = new Uint8Array(256); for (const k of ['kerb', 'kerb_yb', 'kerb_bw']) KERB[SURF[k]] = 1
export const isKerb = (id: number) => KERB[id] === 1
const PAINTED = new Uint8Array(256); for (const k of ['kerb_yb', 'kerb_bw']) PAINTED[SURF[k]] = 1
const TROD = new Uint8Array(256); for (const k of ['asphalt', 'asphalt_old', 'concrete', 'dirt', 'shoulder', 'footpath', 'kerb', 'kerb_yb', 'kerb_bw', 'median', 'median_hard', 'path', 'plaza']) TROD[SURF[k]] = 1
/** Fourth byte of a painted kerb: this plus 0 yellow and black, 1 black and white, 2 green and white. The bake writes the class into the two low bits of `wear` ("kerbClass" in height.json). */
export const KERB_PAINT = 64
/** For bakes without the class: two places with green and white kerbs, the foot of the Mindspace flyover (Jan 2025) and Knowledge City road (Dec 2020), docs/research/street/street-kit.md. guess: how far they reach. */
const green = (x: number, z: number) => Math.hypot(x + 297, z - 66) < 90 || Math.hypot(x + 32, z - 277) < 140

export interface Raw { nv: number; ni: number; x: Float32Array; y: Float32Array; z: Float32Array; surf: Uint8Array; ao: Uint8Array; nx: Int8Array; nz: Int8Array; u: Uint8Array; wear: Uint8Array; index: Uint32Array }
/** Reads ground/ and paint/ files (docs/CONTRACTS.md). Tile (i, j) gives the offset. */
export function unpack(buf: ArrayBuffer, i: number, j: number): Raw {
  const d = new DataView(buf); if (buf.byteLength < 20 || d.getUint32(0, true) !== MAGIC) throw new Error('not a ground tile')
  const nv = d.getUint32(4, true), ni = d.getUint32(8, true), y0 = d.getFloat32(12, true), ys = d.getFloat32(16, true), wide = nv > 65535
  if (20 + nv * 12 + ni * (wide ? 4 : 2) > buf.byteLength) throw new Error('ground tile cut short')
  const r: Raw = { nv, ni, x: new Float32Array(nv), y: new Float32Array(nv), z: new Float32Array(nv), surf: new Uint8Array(nv), ao: new Uint8Array(nv), nx: new Int8Array(nv), nz: new Int8Array(nv), u: new Uint8Array(nv), wear: new Uint8Array(nv), index: new Uint32Array(ni) }
  const u16 = new Uint16Array(buf, 20, nv * 6), u8 = new Uint8Array(buf, 20, nv * 12), s8 = new Int8Array(buf, 20, nv * 12), k = TILE / 65535
  for (let v = 0; v < nv; v++) {
    const h = v * 6, b = v * 12; r.x[v] = i * TILE + u16[h] * k; r.z[v] = j * TILE + u16[h + 1] * k; r.y[v] = y0 + u16[h + 2] * ys
    r.surf[v] = u8[b + 6]; r.ao[v] = u8[b + 7]; r.nx[v] = s8[b + 8]; r.nz[v] = s8[b + 9]; r.u[v] = u8[b + 10]; r.wear[v] = u8[b + 11]
  }
  const at = 20 + nv * 12
  if (wide) { if (at % 4) { for (let q = 0; q < ni; q++) r.index[q] = d.getUint32(at + q * 4, true) } else r.index.set(new Uint32Array(buf, at, ni)) } else r.index.set(new Uint16Array(buf, at, ni))
  return r
}
const u16 = (v: number) => v <= 0 ? 0 : v >= 1 ? 65535 : Math.round(v * 65535)
/** Widths, lane positions and directions of the roads, worked out from how `u` runs across each triangle. */
export function roadFrame(r: Raw) {
  const { nv, index, x, z, u, surf } = r, w = new Float32Array(nv), dx = new Float32Array(nv), dz = new Float32Array(nv), wt = new Float32Array(nv)
  for (let t = 0; t < index.length; t += 3) {
    const a = index[t], b = index[t + 1], c = index[t + 2]; if (!ROAD[surf[a]]) continue
    const e1x = x[b] - x[a], e1z = z[b] - z[a], e2x = x[c] - x[a], e2z = z[c] - z[a], det = e1x * e2z - e2x * e1z, area = Math.abs(det); if (area < 1e-4) continue
    const u1 = (u[b] - u[a]) / 255, u2 = (u[c] - u[a]) / 255, gx = (u1 * e2z - u2 * e1z) / det, gz = (u2 * e1x - u1 * e2x) / det, g = Math.hypot(gx, gz); if (g < 1 / 40 || g > 1 / 1.5) continue
    // u grows to the right of travel, so travel is the gradient turned a quarter to the left (x east, z south).
    const W = 1 / g, tx = gz / g, tz = -gx / g
    for (const v of [a, b, c]) { w[v] += W * area; dx[v] += tx * area; dz[v] += tz * area; wt[v] += area }
  }
  for (let v = 0; v < nv; v++) if (wt[v]) { w[v] /= wt[v]; const l = Math.hypot(dx[v], dz[v]) || 1; dx[v] /= l; dz[v] /= l }
  return { w, dx, dz }
}
export const lanesOf = (w: number) => Math.max(1, Math.round(w / 3.35))
/** The baked ground mesh in the material's layout. */
export function groundMesh(r: Raw, classes = false): GroundMesh {
  const { nv } = r, pos = new Float32Array(nv * 3), nrm = new Int8Array(nv * 4), a = new Uint8Array(nv * 4), b = new Uint16Array(nv * 4), c = new Uint16Array(nv * 4), f = roadFrame(r)
  for (let v = 0; v < nv; v++) {
    pos[v * 3] = r.x[v]; pos[v * 3 + 1] = r.y[v]; pos[v * 3 + 2] = r.z[v]
    const nx = r.nx[v] / 127, nz = r.nz[v] / 127; nrm[v * 4] = r.nx[v]; nrm[v * 4 + 1] = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx - nz * nz)) * 127); nrm[v * 4 + 2] = r.nz[v]
    const s = r.surf[v]; a[v * 4] = s; a[v * 4 + 1] = r.ao[v]; a[v * 4 + 2] = r.wear[v]; a[v * 4 + 3] = PAINTED[s] ? KERB_PAINT + (classes ? Math.min(2, r.wear[v] & 3) : green(r.x[v], r.z[v]) ? 2 : 0) : s
    if (ROAD[s]) { const w = f.w[v] || 6; b[v * 4] = u16(r.u[v] / 255); b[v * 4 + 1] = u16(w / 32); b[v * 4 + 2] = u16(lanesOf(w) / 16) }
    else if (KERB[s]) b[v * 4] = u16(r.u[v] * 0.25 / 64)
    else b[v * 4] = u16(r.u[v] * (s === SURF.footpath || s === SURF.shoulder || s === SURF.path ? 1 / 64 : 0.125) / 32)
  }
  // Kerb sides come wound against their own normals and would be culled: turn them round.
  const I = r.index; for (let t = 0; t < I.length; t += 3) {
    const p = I[t], q = I[t + 1], s = I[t + 2], ny = nrm[p * 4 + 1]; if (ny > 100) continue; const p3 = p * 3, q3 = q * 3, s3 = s * 3, ax = pos[q3] - pos[p3], ay = pos[q3 + 1] - pos[p3 + 1], az = pos[q3 + 2] - pos[p3 + 2], bx = pos[s3] - pos[p3], by = pos[s3 + 1] - pos[p3 + 1], bz = pos[s3 + 2] - pos[p3 + 2]
    if ((ay * bz - az * by) * nrm[p * 4] + (az * bx - ax * bz) * ny + (ax * by - ay * bx) * nrm[p * 4 + 2] < 0) { I[t + 1] = s; I[t + 2] = q }
  }
  return kerbRun({ nv, pos, nrm, a, b, c, index: I })
}
/** Metres along the kerb for its painted blocks. The bake gives the distance along the nearest road in steps of 0.25 m, which squeezes or stretches the blocks wherever a kerb does not
 *  run beside one road: 12 % of all kerb edges were off by more than 15 %. Here the foot of the kerb sides is followed from corner to corner and the tops take the distance of the side they
 *  lie on. Blocks are 0.5 m, so a closed kerb is stretched to whole metres, and a kerb that leaves the tile ends on a phase given by the place alone, which the next tile finds too. */
export function kerbRun(m: GroundMesh): GroundMesh {
  const { pos, nrm, a, index: I } = m, key = (v: number) => Math.round(pos[v * 3] * 1000) * 4e7 + Math.round(pos[v * 3 + 2] * 1000), ids = new Map<number, number>(), px: number[] = [], pz: number[] = []
  const point = (v: number) => { const k = key(v); let q = ids.get(k); if (q === undefined) { ids.set(k, q = px.length); px.push(pos[v * 3]); pz.push(pos[v * 3 + 2]) } return q }
  const tris: number[] = []; for (let t = 0; t < I.length; t += 3) if (KERB[a[I[t] * 4]]) tris.push(t)
  if (!tris.length) return m
  // sides, directed so that all of one kerb run the same way round
  const A: number[] = [], B: number[] = [], seg = new Map<number, number>(), out = new Map<number, number[]>()
  for (const t of tris) {
    const v = I[t]; if (nrm[v * 4 + 1] > 100) continue
    const q = [point(v), point(I[t + 1]), point(I[t + 2])]; let p0 = q[0], p1 = q[1] !== p0 ? q[1] : q[2]; if (p0 === p1) continue
    if ((px[p1] - px[p0]) * nrm[v * 4 + 2] - (pz[p1] - pz[p0]) * nrm[v * 4] < 0) { const o = p0; p0 = p1; p1 = o }
    const k = p0 * 1e6 + p1; if (seg.has(k)) continue; seg.set(k, A.length); const l = out.get(p0); if (l) l.push(A.length); else out.set(p0, [A.length]); A.push(p0); B.push(p1)
  }
  const n = A.length, s0 = new Float64Array(n), s1 = new Float64Array(n), len = new Float64Array(n), to = new Int32Array(n).fill(-1), from = new Int32Array(n).fill(-1), done = new Uint8Array(n)
  for (let e = 0; e < n; e++) len[e] = Math.hypot(px[B[e]] - px[A[e]], pz[B[e]] - pz[A[e]])
  const turn = (e: number, f: number) => ((px[B[e]] - px[A[e]]) * (px[B[f]] - px[A[f]]) + (pz[B[e]] - pz[A[e]]) * (pz[B[f]] - pz[A[f]])) / (len[e] * len[f])
  for (let e = 0; e < n; e++) { let best = -2; for (const f of out.get(B[e]) ?? []) if (from[f] < 0 && f !== e) { const c = turn(e, f); if (c > best) { best = c; to[e] = f } } if (to[e] >= 0) from[to[e]] = e }
  const phase = (p: number) => { const f = px[p] * 0.618 + pz[p] * 0.377; return f - Math.floor(f) }
  const walk = (e0: number, loop: boolean) => {
    const run: number[] = []; let L = 0; for (let e = e0; e >= 0 && !done[e]; e = to[e]) { done[e] = 1; run.push(e); L += len[e] }
    const at = loop ? 0 : phase(A[e0]); let want = loop ? Math.round(L) : Math.round(L + at - phase(B[run[run.length - 1]])) + phase(B[run[run.length - 1]]) - at; if (L < 4 || want <= 0) want = L
    let s = at; for (const e of run) { s0[e] = s; s += len[e] * want / L; s1[e] = s }
  }
  for (let e = 0; e < n; e++) if (from[e] < 0) walk(e, false)
  for (let e = 0; e < n; e++) if (!done[e]) walk(e, true)
  // sides by place, for the tops
  const CELL = 2, grid = new Map<number, number[]>(), cell = (x: number, z: number) => Math.floor(x / CELL) * 1e5 + Math.floor(z / CELL)
  for (let e = 0; e < n; e++) { const k = Math.max(1, Math.ceil(len[e])); let last = NaN; for (let q = 0; q <= k; q++) { const g = cell(px[A[e]] + (px[B[e]] - px[A[e]]) * q / k, pz[A[e]] + (pz[B[e]] - pz[A[e]]) * q / k); if (g === last) continue; last = g; const l = grid.get(g); if (l) l.push(e); else grid.set(g, [e]) } }
  const near = (x: number, z: number) => {
    let best = 4, r = -1; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const e of grid.get(cell(x + i * CELL, z + j * CELL)) ?? []) {
      const ax = px[A[e]], az = pz[A[e]], dx = px[B[e]] - ax, dz = pz[B[e]] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (len[e] * len[e]))), d = (ax + dx * t - x) ** 2 + (az + dz * t - z) ** 2; if (d < best) { best = d; r = e }
    }
    return r
  }
  // a vertex whose triangles disagree is split
  const src: number[] = [], val = new Float32Array(m.nv).fill(-1), more: number[] = [], split = new Map<number, number[]>()
  for (const t of tris) {
    const v = [I[t], I[t + 1], I[t + 2]], x = (pos[v[0] * 3] + pos[v[1] * 3] + pos[v[2] * 3]) / 3, z = (pos[v[0] * 3 + 2] + pos[v[1] * 3 + 2] + pos[v[2] * 3 + 2]) / 3
    let e = -1; if (nrm[v[0] * 4 + 1] <= 100) { const q = v.map(point); for (let i = 0; i < 3 && e < 0; i++) for (let j = 0; j < 3 && e < 0; j++) e = seg.get(q[i] * 1e6 + q[j]) ?? -1 } else e = near(x, z)
    let w: number[]
    if (e < 0) w = v.map(q => m.b[q * 4] / 65535 * 64)
    else { const dx = px[B[e]] - px[A[e]], dz = pz[B[e]] - pz[A[e]], k = (s1[e] - s0[e]) / (len[e] * len[e]); w = v.map(q => s0[e] + ((pos[q * 3] - px[A[e]]) * dx + (pos[q * 3 + 2] - pz[A[e]]) * dz) * k) }
    const lo = Math.floor(Math.min(w[0], w[1], w[2]) / 32) * 32
    for (let i = 0; i < 3; i++) {
      const q = v[i], s = w[i] - lo; if (val[q] < 0) { val[q] = s; continue }
      if (Math.abs(val[q] - s) < 0.012) continue
      const l = split.get(q); let hit = l?.find(o => Math.abs(more[o] - s) < 0.012); if (hit === undefined) { hit = src.length; src.push(q); more.push(s); if (l) l.push(hit); else split.set(q, [hit]) }
      I[t + i] = m.nv + hit
    }
  }
  const nv = m.nv + src.length, grow = <T extends Float32Array | Int8Array | Uint8Array | Uint16Array>(o: T, w: number): T => { const r = new (o.constructor as any)(nv * w) as T; r.set(o); src.forEach((q, i) => { for (let c = 0; c < w; c++) r[(m.nv + i) * w + c] = o[q * w + c] }); return r }
  const b = grow(m.b, 4); for (let v = 0; v < m.nv; v++) if (val[v] >= 0) b[v * 4] = u16(val[v] / 64)
  more.forEach((s, i) => { b[(m.nv + i) * 4] = u16(s / 64) })
  return { nv, pos: grow(pos, 3), nrm: grow(nrm, 4), a: grow(a, 4), b, c: grow(m.c, 4), index: I }
}
/** Finds the road triangle under a point, for laying paint and patches exactly on the drawn surface. */
export class Locator {
  private m: GroundMesh; private g = new Map<number, number[]>(); private x0: number; private z0: number
  /** result of the last find() */ y = 0; tri = 0; w0 = 0; w1 = 0; w2 = 0
  constructor(m: GroundMesh, x0: number, z0: number) {
    this.m = m; this.x0 = x0; this.z0 = z0; const p = m.pos, ix = m.index
    for (let t = 0; t < ix.length; t += 3) {
      const a = ix[t], b = ix[t + 1], c = ix[t + 2]; if (m.a[a * 4] >= 32 || m.a[a * 4] === 0 || m.nrm[a * 4 + 1] < 60) continue
      const X0 = Math.min(p[a * 3], p[b * 3], p[c * 3]), X1 = Math.max(p[a * 3], p[b * 3], p[c * 3]), Z0 = Math.min(p[a * 3 + 2], p[b * 3 + 2], p[c * 3 + 2]), Z1 = Math.max(p[a * 3 + 2], p[b * 3 + 2], p[c * 3 + 2])
      for (let i = this.cell(X0 - x0); i <= this.cell(X1 - x0); i++) for (let j = this.cell(Z0 - z0); j <= this.cell(Z1 - z0); j++) { const k = i * 1024 + j, l = this.g.get(k); if (l) l.push(t); else this.g.set(k, [t]) }
    }
  }
  private cell(v: number) { return Math.max(0, Math.min(63, Math.floor(v / 4))) }
  find(x: number, z: number, eps = 0.003): boolean {
    const l = this.g.get(this.cell(x - this.x0) * 1024 + this.cell(z - this.z0)); if (!l) return false
    const p = this.m.pos, ix = this.m.index; let hit = false, best = -1e9
    for (let q = 0; q < l.length; q++) {
      const t = l[q], a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3, d = (p[b + 2] - p[c + 2]) * (p[a] - p[c]) + (p[c] - p[b]) * (p[a + 2] - p[c + 2]); if (Math.abs(d) < 1e-9) continue
      const w0 = ((p[b + 2] - p[c + 2]) * (x - p[c]) + (p[c] - p[b]) * (z - p[c + 2])) / d, w1 = ((p[c + 2] - p[a + 2]) * (x - p[c]) + (p[a] - p[c]) * (z - p[c + 2])) / d, w2 = 1 - w0 - w1
      if (w0 < -eps || w1 < -eps || w2 < -eps) continue; const y = p[a + 1] * w0 + p[b + 1] * w1 + p[c + 1] * w2; if (y > best) { best = y; hit = true; this.tri = t; this.w0 = w0; this.w1 = w1; this.w2 = w2; this.y = y }
    }
    return hit
  }
  /** Copies the road attributes at the last hit into vertex v of another mesh. */
  copy(o: GroundMesh, v: number) {
    const m = this.m, a = m.index[this.tri], b = m.index[this.tri + 1], c = m.index[this.tri + 2]; for (let k = 0; k < 4; k++) o.b[v * 4 + k] = m.b[a * 4 + k] * this.w0 + m.b[b * 4 + k] * this.w1 + m.b[c * 4 + k] * this.w2
    for (let k = 0; k < 3; k++) o.nrm[v * 4 + k] = Math.round(m.nrm[a * 4 + k] * this.w0 + m.nrm[b * 4 + k] * this.w1 + m.nrm[c * 4 + k] * this.w2)
    o.a[v * 4 + 1] = m.a[a * 4 + 1] * this.w0 + m.a[b * 4 + 1] * this.w1 + m.a[c * 4 + 1] * this.w2; o.a[v * 4 + 3] = m.a[a * 4]
  }
}
/** Paint strokes from paint/: laid on the mesh, with the road's own attributes under them so that the worn parts show the same asphalt. */
export function paintMesh(r: Raw, at: Locator): GroundMesh {
  const { nv } = r, m: GroundMesh = { nv, pos: new Float32Array(nv * 3), nrm: new Int8Array(nv * 4), a: new Uint8Array(nv * 4), b: new Uint16Array(nv * 4), c: new Uint16Array(nv * 4), index: r.index }
  for (let v = 0; v < nv; v++) {
    const nx = r.nx[v] / 127, nz = r.nz[v] / 127; m.nrm[v * 4] = r.nx[v]; m.nrm[v * 4 + 1] = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx - nz * nz)) * 127); m.nrm[v * 4 + 2] = r.nz[v]; m.a[v * 4 + 1] = r.ao[v]; m.a[v * 4 + 3] = SURF.asphalt
    let y = r.y[v]; if (at.find(r.x[v], r.z[v], 0.02) && Math.abs(at.y - y) < 0.12) { const keep = r.surf[v] === 4 ? y : -1e9; at.copy(m, v); if (r.surf[v] === 4) { m.nrm[v * 4] = r.nx[v]; m.nrm[v * 4 + 2] = r.nz[v] } y = Math.max(at.y + 0.004, keep) }
    m.pos[v * 3] = r.x[v]; m.pos[v * 3 + 1] = y; m.pos[v * 3 + 2] = r.z[v]; m.a[v * 4] = 32 + r.surf[v]; m.a[v * 4 + 2] = r.wear[v]; m.c[v * 4] = r.u[v] * 257; m.c[v * 4 + 2] = 65535
  }
  return m
}
export function merge(list: GroundMesh[]): GroundMesh {
  let nv = 0, ni = 0; for (const m of list) { nv += m.nv; ni += m.index.length }
  const o: GroundMesh = { nv, pos: new Float32Array(nv * 3), nrm: new Int8Array(nv * 4), a: new Uint8Array(nv * 4), b: new Uint16Array(nv * 4), c: new Uint16Array(nv * 4), index: new Uint32Array(ni) }; let v = 0, q = 0
  for (const m of list) { o.pos.set(m.pos, v * 3); o.nrm.set(m.nrm, v * 4); o.a.set(m.a, v * 4); o.b.set(m.b, v * 4); o.c.set(m.c, v * 4); for (let k = 0; k < m.index.length; k++) o.index[q + k] = m.index[k] + v; v += m.nv; q += m.index.length }
  return o
}
/** Walls hanging down from the tile's outer edges, so that no light shows between tiles of different detail. */
export function skirt(m: GroundMesh, i: number, j: number, drop: number): GroundMesh {
  const x0 = i * TILE, z0 = j * TILE, p = m.pos, ix = m.index, e = new Map<number, number>(), N = m.nv, side = (v: number) => { const x = p[v * 3] - x0, z = p[v * 3 + 2] - z0; return (x < 0.02 ? 1 : 0) | (x > TILE - 0.02 ? 2 : 0) | (z < 0.02 ? 4 : 0) | (z > TILE - 0.02 ? 8 : 0) }
  const s = new Uint8Array(N); for (let v = 0; v < N; v++) if (m.a[v * 4] < 32) s[v] = side(v)
  for (let t = 0; t < ix.length; t += 3) for (let k = 0; k < 3; k++) { const a = ix[t + k], b = ix[t + (k + 1) % 3]; if (!(s[a] & s[b])) continue; const rev = b * N + a; if (e.has(rev)) e.delete(rev); else e.set(a * N + b, 1) }
  const n = e.size * 4, o: GroundMesh = { nv: n, pos: new Float32Array(n * 3), nrm: new Int8Array(n * 4), a: new Uint8Array(n * 4), b: new Uint16Array(n * 4), c: new Uint16Array(n * 4), index: new Uint32Array(e.size * 6) }; let q = 0
  for (const key of e.keys()) {
    const a = Math.floor(key / N), b = key % N, v = q * 4
    ;[a, b, b, a].forEach((src, k) => { const d = v + k; o.pos[d * 3] = p[src * 3]; o.pos[d * 3 + 1] = p[src * 3 + 1] - (k > 1 ? drop : 0); o.pos[d * 3 + 2] = p[src * 3 + 2]; for (let c = 0; c < 4; c++) { o.nrm[d * 4 + c] = m.nrm[src * 4 + c]; o.a[d * 4 + c] = m.a[src * 4 + c]; o.b[d * 4 + c] = m.b[src * 4 + c] } })
    o.index.set([v, v + 3, v + 2, v, v + 2, v + 1], q * 6); q++
  }
  return o
}
/** Where feet and wheels go: streets, pavements, yards and what lies within 8 to 12 m of them follow the grid to 2.5 cm; open country keeps the bake's 5 cm. `s`: the tile's surface raster. */
export function trodden(s: Uint8Array, i: number, j: number): (x: number, z: number) => number {
  const N = TILE / 4, on = new Uint8Array(N * N), wide = new Uint8Array(N * N); for (let z = 0; z < 1024; z += 4) for (let x = 0; x < 1024; x += 4) if (TROD[s[(z + 2) * 1024 + x + 2]]) on[(z >> 4) * N + (x >> 4)] = 1
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (on[z * N + x]) for (let b = Math.max(0, z - 2); b <= Math.min(N - 1, z + 2); b++) for (let a = Math.max(0, x - 2); a <= Math.min(N - 1, x + 2); a++) wide[b * N + a] = 1
  return (x, z) => wide[Math.max(0, Math.min(N - 1, Math.floor((z - j * TILE) / 4))) * N + Math.max(0, Math.min(N - 1, Math.floor((x - i * TILE) / 4)))] ? 0.025 : 0.06
}
/**
 * Fits the drawn ground to the height grid that feet and wheels stand on. The bake lets soft ground and forecourts run up to 5 cm above or below it, which shows at every shoe.
 * An edge is halved where the grid leaves it by more than the tolerance there (see `trodden`). That depends on its two ends alone, so both triangles at an edge, both sides of a kerb agree and no gap opens. Across a tile's border the skirt covers what is left.
 */
export function refine(m: GroundMesh, height: (x: number, z: number) => number, tolAt: (x: number, z: number) => number, rounds = 4): GroundMesh {
  let nv = m.nv, index = m.index.slice(), cap = nv, pos = m.pos, nrm = m.nrm, a = m.a, b = m.b, c = m.c
  const off = (v: number) => pos[v * 3 + 1] - height(pos[v * 3], pos[v * 3 + 2])
  const far = (p: number, q: number) => { // does the grid leave the line between these two?
    let ax = pos[p * 3], az = pos[p * 3 + 2], bx = pos[q * 3], bz = pos[q * 3 + 2]; if (ax > bx || ax === bx && az > bz) { [ax, bx] = [bx, ax]; [az, bz] = [bz, az] }
    if (Math.abs(bx - ax) + Math.abs(bz - az) < 0.8) return false; const tol = tolAt((ax + bx) / 2, (az + bz) / 2), h0 = height(ax, az), h1 = height(bx, bz); for (const f of [0.5, 0.25, 0.75]) if (Math.abs(height(ax + (bx - ax) * f, az + (bz - az) * f) - h0 - (h1 - h0) * f) > tol) return true
    return false
  }
  const grow = () => { cap = Math.ceil(cap * 1.3) + 64; const P = new Float32Array(cap * 3), N = new Int8Array(cap * 4), A = new Uint8Array(cap * 4), B = new Uint16Array(cap * 4), C = new Uint16Array(cap * 4); P.set(pos); N.set(nrm); A.set(a); B.set(b); C.set(c); pos = P; nrm = N; a = A; b = B; c = C }
  let look = Array.from({ length: index.length / 3 }, (_, t) => t) // triangles worth a look: all of them at first, then the new ones
  for (let r = 0; r < rounds && look.length; r++) {
    const mid = new Map<number, number>(), K = 1 << 24, half = (p: number, q: number): number => {
      const key = p < q ? p * K + q : q * K + p, o = mid.get(key); if (o !== undefined) return o; if (!far(p, q)) { mid.set(key, -1); return -1 }
      if (nv >= cap) grow(); const v = nv++, x = (pos[p * 3] + pos[q * 3]) / 2, z = (pos[p * 3 + 2] + pos[q * 3 + 2]) / 2; pos[v * 3] = x; pos[v * 3 + 1] = height(x, z) + (off(p) + off(q)) / 2; pos[v * 3 + 2] = z
      for (let k = 0; k < 4; k++) { nrm[v * 4 + k] = (nrm[p * 4 + k] + nrm[q * 4 + k]) / 2; a[v * 4 + k] = k === 1 || k === 2 && !isKerb(a[p * 4]) ? (a[p * 4 + k] + a[q * 4 + k]) / 2 : a[p * 4 + k]; b[v * 4 + k] = (b[p * 4 + k] + b[q * 4 + k]) / 2; c[v * 4 + k] = (c[p * 4 + k] + c[q * 4 + k]) / 2 }
      mid.set(key, v); return v
    }
    const more: number[] = [], next: number[] = [], base = index.length / 3; let cut = 0
    for (const t of look) {
      const p = index[t * 3], q = index[t * 3 + 1], s = index[t * 3 + 2], u = half(p, q), v = half(q, s), w = half(s, p); if (u < 0 && v < 0 && w < 0) continue; cut++
      const l: number[] = []; const d2 = (i: number, j: number) => (pos[i * 3] - pos[j * 3]) ** 2 + (pos[i * 3 + 2] - pos[j * 3 + 2]) ** 2, quad = (i: number, j: number, k: number, n: number) => d2(i, k) < d2(j, n) ? l.push(i, j, k, i, k, n) : l.push(i, j, n, j, k, n)
      if (u >= 0 && v >= 0 && w >= 0) l.push(p, u, w, u, q, v, w, v, s, u, v, w)
      else if (u >= 0 && v >= 0) { l.push(u, q, v); quad(p, u, v, s) } else if (v >= 0 && w >= 0) { l.push(v, s, w); quad(q, v, w, p) } else if (w >= 0 && u >= 0) { l.push(w, p, u); quad(s, w, u, q) }
      else if (u >= 0) l.push(p, u, s, u, q, s); else if (v >= 0) l.push(q, v, p, v, s, p); else l.push(s, w, q, w, p, q)
      index[t * 3] = l[0]; index[t * 3 + 1] = l[1]; index[t * 3 + 2] = l[2]; next.push(t); for (let k = 3; k < l.length; k += 3) { next.push(base + more.length / 3); more.push(l[k], l[k + 1], l[k + 2]) }
    }
    if (!cut) break; const I = new Uint32Array(index.length + more.length); I.set(index); I.set(more, index.length); index = I; look = next
  }
  return { nv, pos: pos.subarray(0, nv * 3), nrm: nrm.subarray(0, nv * 4), a: a.subarray(0, nv * 4), b: b.subarray(0, nv * 4), c: c.subarray(0, nv * 4), index }
}
/** Writes how light the tarmac is (tones.ts) into the free fourth value of `b`, a quarter of it, for asphalt and for what is laid over it; where roads meet, in between. Lane paint on light, old roads is worn further. */
export function shadeRoads(m: GroundMesh, roads: { pts: readonly (readonly number[])[]; w: number; tone: number }[]): GroundMesh {
  if (!roads.some(r => r.tone !== 1)) return m; const p = m.pos, box = roads.map(r => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of r.pts) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[2]); z1 = Math.max(z1, q[2]) } return [x0 - 25, x1 + 25, z0 - 25, z1 + 25] })
  for (let v = 0; v < m.nv; v++) {
    const id = m.a[v * 4]; if (id !== SURF.asphalt && !(id >= 32 && m.a[v * 4 + 3] === SURF.asphalt)) continue; const x = p[v * 3], z = p[v * 3 + 2]; let sum = 1e-9, tone = 1e-9
    for (let k = 0; k < roads.length; k++) { const b = box[k]; if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) continue; const r = roads[k], q = r.pts; let d = 1e9
      for (let i = 1; i < q.length; i++) { const ax = q[i - 1][0], az = q[i - 1][2], ex = q[i][0] - ax, ez = q[i][2] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t)) }
      const w = (0.5 / (0.5 + Math.max(0, d - r.w / 2))) ** 4; sum += w; tone += w * r.tone }
    tone = Math.max(0.5, Math.min(1.9, tone / sum)); m.b[v * 4 + 3] = u16(tone / 4); if (tone > 1.4 && (id === OV.WHITE || id === OV.YELLOW)) m.a[v * 4 + 2] = Math.min(255, m.a[v * 4 + 2] + 70)
  }
  return m
}
/** Drops vertices no triangle uses. */
export function compact(m: GroundMesh): GroundMesh {
  const map = new Int32Array(m.nv).fill(-1), index = new Uint32Array(m.index.length); let n = 0; for (let k = 0; k < index.length; k++) { const v = m.index[k]; if (map[v] < 0) map[v] = n++; index[k] = map[v] }
  const o: GroundMesh = { nv: n, pos: new Float32Array(n * 3), nrm: new Int8Array(n * 4), a: new Uint8Array(n * 4), b: new Uint16Array(n * 4), c: new Uint16Array(n * 4), index }
  for (let v = 0; v < m.nv; v++) { const d = map[v]; if (d < 0) continue; for (let k = 0; k < 3; k++) o.pos[d * 3 + k] = m.pos[v * 3 + k]; for (let k = 0; k < 4; k++) { o.nrm[d * 4 + k] = m.nrm[v * 4 + k]; o.a[d * 4 + k] = m.a[v * 4 + k]; o.b[d * 4 + k] = m.b[v * 4 + k]; o.c[d * 4 + k] = m.c[v * 4 + k] } }
  return o
}
// ---- the info raster: what lies next door, how far, and where water stands
export const INFO = 512, REACH = 4
/** Which of two neighbours creeps over the other: loose stuff wins. Also gives the sign of the stored distance. */
const RANK = new Uint8Array(256); ['concrete', 'plaza', 'asphalt', 'path', 'asphalt_old', 'rock', 'ballast', 'plot', 'dirt', 'soil', 'scrub', 'grass', 'shoulder', 'water'] /* the shoulder is one texel wide here: on top, so that its sign is the same on both sides */.forEach((k, i) => { RANK[SURF[k]] = i + 1 })
const FLAT = new Uint8Array(256); for (const s of SURFACES) FLAT[s.id] = s.raise === 0 && s.key !== 'none' && s.key !== 'hole' ? 1 : 0
/**
 * 512 x 512 texels of 0.5 m, RGBA: own surface, nearest other surface, signed distance to the border (128 = on it, +-4 m), and hollowness
 * (how far the ground lies below its surroundings, plus road gutters) where puddles collect first.
 */
export function infoRaster(surf: Uint8Array, low: (x: number, z: number) => number, i: number, j: number): Uint8Array {
  const N = INFO, own = new Uint8Array(N * N), out = new Uint8Array(N * N * 4), dist = new Float32Array(N * N).fill(1e9), sx = new Float32Array(N * N), sz = new Float32Array(N * N), nid = new Uint8Array(N * N)
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) own[z * N + x] = surf[(z * 2 + 1) * 1024 + x * 2 + 1]
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
    const k = z * N + x, o = own[k]; let d = 1e9
    const look = (q: number, bx: number, bz: number) => { const n = own[q]; if (n === o) return; const D = Math.hypot(bx - x, bz - z); if (D < d) { d = D; sx[k] = bx; sz[k] = bz; nid[k] = n; dist[k] = D } }
    if (x) look(k - 1, x - 0.5, z); if (x < N - 1) look(k + 1, x + 0.5, z); if (z) look(k - N, x, z - 0.5); if (z < N - 1) look(k + N, x, z + 0.5)
  }
  const pull = (k: number, q: number, x: number, z: number) => { if (own[q] !== own[k] || dist[q] > 8) return; const D = Math.hypot(sx[q] - x, sz[q] - z); if (D < dist[k]) { dist[k] = D; sx[k] = sx[q]; sz[k] = sz[q]; nid[k] = nid[q] } }
  for (let z = 0; z < N; z++) { for (let x = 0; x < N; x++) { const k = z * N + x; if (x) pull(k, k - 1, x, z); if (z) { pull(k, k - N, x, z); if (x) pull(k, k - N - 1, x, z); if (x < N - 1) pull(k, k - N + 1, x, z) } } for (let x = N - 2; x >= 0; x--) pull(z * N + x, z * N + x + 1, x, z) }
  for (let z = N - 1; z >= 0; z--) { for (let x = N - 1; x >= 0; x--) { const k = z * N + x; if (x < N - 1) pull(k, k + 1, x, z); if (z < N - 1) { pull(k, k + N, x, z); if (x) pull(k, k + N - 1, x, z); if (x < N - 1) pull(k, k + N + 1, x, z) } } for (let x = 1; x < N; x++) pull(z * N + x, z * N + x - 1, x, z) }
  // Hollows come from the 4 m height grid: coarse, so work them out on a 4 m lattice and let the texture filter smooth them.
  const L = 65, hol = new Float32Array(L * L); for (let z = 0; z < L; z++) for (let x = 0; x < L; x++) hol[z * L + x] = low(i * TILE + x * 4, j * TILE + z * 4)
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
    const k = z * N + x, o = own[k], n = nid[k], d = Math.min(dist[k] * 0.5, REACH), sgn = RANK[o] > RANK[n] || (RANK[o] === RANK[n] && o > n) ? 1 : -1
    out[k * 4] = o; out[k * 4 + 1] = dist[k] > 16 ? o : n; out[k * 4 + 2] = Math.round(128 + sgn * d / REACH * 127)
    const u = (x + 0.5) / 8, v = (z + 0.5) / 8, a = u | 0, b = v | 0, fu = u - a, fv = v - b, h = (hol[b * L + a] * (1 - fu) + hol[b * L + a + 1] * fu) * (1 - fv) + (hol[(b + 1) * L + a] * (1 - fu) + hol[(b + 1) * L + a + 1] * fu) * fv
    const gutter = ROAD[o] && !FLAT[n] ? Math.max(0, 1 - d / 1.3) * 0.45 : 0; out[k * 4 + 3] = Math.max(0, Math.min(255, Math.round((0.5 + h * 3.2 + gutter) * 160)))
  }
  // Inside one surface the nearest neighbour can change from a lower one to a higher one, and the signed distance jumps from plus to minus. Read
  // between the two cells it passes zero, as if a border ran there: thin arcs of soil in the middle of a road. Those cells carry a mark (32).
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { const k = z * N + x, o = own[k], a = out[k * 4 + 2]; for (let v = -1; v <= 1 && out[k * 4] < 32; v++) for (let u = -1; u <= 1; u++) { const X = x + u, Z = z + v; if (X < 0 || Z < 0 || X >= N || Z >= N) continue; const q = Z * N + X, b = out[q * 4 + 2]; if (own[q] === o && (a < 128) !== (b < 128) && Math.abs(a - b) > 32) { out[k * 4] = o + 32; break } } }
  return out
}
