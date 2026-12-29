// Turns lake outlines into flat grid meshes that reach a little under the banks (the ground hides what is too much), and measures depth.
import type { Ground } from '../core/ground'
export interface Body { name: string; y: number; rings: [number, number][][] }
export interface Sheet { name: string; y: number; pos: Float32Array<ArrayBuffer>; index: Uint32Array<ArrayBuffer>; box: [number, number, number, number]; /** squares of 64 m: centre x, z */ parts: Float32Array; area: number }
export function inside(b: { rings: [number, number][][] }, x: number, z: number) { let c = false; for (const q of b.rings) for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const a = q[i], d = q[j]; if ((a[1] > z) !== (d[1] > z) && x < (d[0] - a[0]) * (z - a[1]) / (d[1] - a[1]) + a[0]) c = !c } return c }
export function sheet(b: Body, cell = 16): Sheet {
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9, area = 0; for (const r of b.rings) for (const p of r) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]) }
  const a = Math.floor(x0 / cell) - 1, c = Math.floor(z0 / cell) - 1, w = Math.ceil(x1 / cell) + 1 - a, h = Math.ceil(z1 / cell) + 1 - c, on = new Uint8Array(w * h)
  // A cell counts when its middle, corners or an outline point lie in the lake; then one more row all round.
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (const [u, v] of [[0.5, 0.5], [0.1, 0.1], [0.9, 0.1], [0.1, 0.9], [0.9, 0.9]]) if (inside(b, (a + i + u) * cell, (c + j + v) * cell)) { on[j * w + i] = 1; area += cell * cell / 5 }
  for (const p of b.rings.flat()) on[(Math.floor(p[1] / cell) - c) * w + Math.floor(p[0] / cell) - a] = 1
  const wide = on.slice(); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (on[j * w + i]) for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const p = i + u, q = j + v; if (p >= 0 && q >= 0 && p < w && q < h) wide[q * w + p] = 1 }
  const id = new Int32Array((w + 1) * (h + 1)).fill(-1), pos: number[] = [], idx: number[] = [], parts = new Set<string>(), put = (i: number, j: number) => { const k = j * (w + 1) + i; if (id[k] < 0) { id[k] = pos.length / 3; pos.push((a + i) * cell, b.y, (c + j) * cell) } return id[k] }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (wide[j * w + i]) { const p = put(i, j), q = put(i, j + 1), r = put(i + 1, j), s = put(i + 1, j + 1); idx.push(p, q, r, r, q, s); parts.add(`${Math.floor((a + i) * cell / 64)},${Math.floor((c + j) * cell / 64)}`) }
  const P = [...parts].flatMap(k => k.split(',').map(v => (+v + 0.5) * 64)); return { name: b.name, y: b.y, pos: new Float32Array(pos), index: new Uint32Array(idx), box: [a * cell, c * cell, (a + w) * cell, (c + h) * cell], parts: new Float32Array(P), area }
}
/** Water depth on the height lattice, 0..255 for 0..`full` metres; 0 where there is no lake. */
export function depths(sheets: Sheet[], g: Pick<Ground, 'x0' | 'z0' | 'nx' | 'nz' | 'step' | 'h'>, full = 4) {
  const d = new Uint8Array(g.nx * g.nz); for (const s of sheets) { const i0 = Math.max(0, Math.floor((s.box[0] - g.x0) / g.step)), i1 = Math.min(g.nx - 1, Math.ceil((s.box[2] - g.x0) / g.step)), j0 = Math.max(0, Math.floor((s.box[1] - g.z0) / g.step)), j1 = Math.min(g.nz - 1, Math.ceil((s.box[3] - g.z0) / g.step)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const v = s.y - g.h[j * g.nx + i] / 100; if (v > 0) d[j * g.nx + i] = Math.min(255, Math.round(v / full * 255)) } }
  return d
}
