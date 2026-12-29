import { BUCKET, type Mesher, PATTERN, ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { A, block, face, FH, rnd, ROOF } from './frame'
/** An open terrace in the glass: from x0 to x1, k = storeys below the roof (0 = the top one). */
export interface Hole { x0: number; x1: number; k: number }
export interface Skin { col: number; sp: number; mir: number; seed: number }
/** guess: tints by eye from the owner's pictures and the street photos of 2024: grey-green to grey-blue panes, steel-blue bands. */
export const DARK: Skin = { col: PANE.greyGreen[0], sp: 0x2f3c40, mir: PANE.greyGreen[1], seed: 11 }, BLUE: Skin = { col: 0x4f6e84, sp: 0x3c5f7c, mir: 0.66, seed: 23 }
export const BRONZE = 0x54463d, EDGE = 0xa9aba7
const y = (k: number) => ROOF - FH * k
/** Pieces of x0..x1 left over by the terraces of storey k. */
export function spans(x0: number, x1: number, k: number, holes: readonly Hole[]) {
  let out: [number, number][] = [[x0, x1]]
  for (const h of holes) if (h.k === k) out = out.flatMap(([a, b]) => h.x1 <= a || h.x0 >= b ? [[a, b]] : [[a, h.x0], [h.x1, b]].filter(([p, q]) => q - p > 0.05) as [number, number][])
  return out
}
/** How a storey looks in the evening. Two night photos of August 2026 show lit and dark storeys running round the corner: about a third lit from end to end, a third in part. guess: which ones. */
const evening = (seed: number, k: number) => { const r = rnd(rnd(k * 2.7 + seed) < 0.3 ? k * 5.3 + seed : k * 8.3 + 41); return r < 0.38 ? 0.9 : r < 0.7 ? 0.45 : 0.08 }
/** Curtain wall between x0 and x1, storeys k0 to k1: bands before the slabs, clear panes, pressed joints and slab edges. */
export function glazing(m: Mesher, x0: number, x1: number, k0: number, k1: number, s: Skin, holes: readonly Hole[] = [], near = true, bay = 1.3, z = 0) {
  if (!near) { m.glass(s.col, s.mir, 0.36, s.seed, { spandrel: 0.26, joints: 1 }); face(m, x0, x1, y(k1), y(k0), z, x0 / (2 * bay) + 9, 1, x1 / (2 * bay) + 9, 1 + k1 - k0); return }
  const step = 26 * 1.3
  for (let k = k0; k < k1; k++) for (const [a, b] of spans(x0, x1, k, holes)) {
    m.glass(s.sp, s.mir, 0, s.seed, { spandrel: 0, rooms: ROOMS.dark, joints: 1 }); face(m, a, b, y(k + 1), y(k + 1) + 0.72, z, a / bay + 9, 0, b / bay + 9, 0.17); face(m, a, b, y(k) - 0.38, y(k), z, a / bay + 9, 0.9, b / bay + 9, 0.99)
    for (let i = Math.floor(a / step); i * step < b; i++) { const p = Math.max(a, i * step), q = Math.min(b, (i + 1) * step); if (q - p < 0.05) continue
      m.glass(s.col, s.mir, evening(s.seed + i * 0.013, k), s.seed + i * 7 + k, { spandrel: 0.02, joints: 1 }); face(m, p, q, y(k + 1) + 0.72, y(k) - 0.38, z, p / bay + 9, 40 - k + 0.17, q / bay + 9, 40 - k + 0.9) }
  }
  m.look({ col: 0x4a4f52, rough: 0.5, metal: 0.4, age: 0.2 })
  for (let k = k0; k <= k1; k++) for (const [a, b] of spans(x0, x1, k, k ? [...holes, ...holes.map(h => ({ ...h, k: h.k + 1 }))] : holes)) block(m, a, b, z, z + 0.13, y(k) - 0.07, y(k) + 0.07, 'nbew')
  for (let i = Math.ceil(x0 / bay + 0.05); i * bay < x1 - 0.05; i++) { const x = i * bay; let t = k0
    for (let k = k0; k <= k1; k++) if (k === k1 || holes.some(h => h.k === k && x > h.x0 && x < h.x1)) { if (k > t) { const a = y(k), b = y(t); face(m, x - 0.03, x + 0.03, a, b, z + 0.1); m.quad([x - 0.03, a, z], [x - 0.03, a, z + 0.1], [x - 0.03, b, z + 0.1], [x - 0.03, b, z]); m.quad([x + 0.03, a, z + 0.1], [x + 0.03, a, z], [x + 0.03, b, z], [x + 0.03, b, z + 0.1]) } t = k + 1 } }
}
/** A bar of the lattice from p (upper end) to q, `w` wide, standing from z0 to z1 before the wall. */
function rod(m: Mesher, p: readonly number[], q: readonly number[], w: number, z0: number, z1: number, sides: boolean) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = -(q[1] - p[1]) / l * w / 2, v = (q[0] - p[0]) / l * w / 2
  m.quad([p[0] - x, p[1] - v, z1], [q[0] - x, q[1] - v, z1], [q[0] + x, q[1] + v, z1], [p[0] + x, p[1] + v, z1]); if (!sides) return
  m.quad([p[0] - x, p[1] - v, z0], [q[0] - x, q[1] - v, z0], [q[0] - x, q[1] - v, z1], [p[0] - x, p[1] - v, z1]); m.quad([q[0] + x, q[1] + v, z0], [p[0] + x, p[1] + v, z0], [p[0] + x, p[1] + v, z1], [q[0] + x, q[1] + v, z1])
}
export interface Net { /** first half diamond at x0 */ x0: number; n: number; k0: number; k1: number; /** 1: the upper crossings lie on the odd halves */ phase?: number; /** crossings that the real one leaves out, by cell */ gap?: (i: number, k: number) => boolean; w?: number; z0?: number; z1?: number; sides?: boolean }
/** The diagonal lattice: diamonds 6.5 m wide and two storeys high. Long bars are one piece, so it costs little. */
export function lattice(m: Mesher, o: Net) {
  const { x0, n, k0, k1, phase = 0, gap = () => false, w = 0.26, z0 = 0, z1 = 0.42, sides = true } = o, X = (i: number) => x0 + A * i
  for (const s of [1, -1]) for (let c = -k1 - 1; c <= n + k1 + 1; c++) {
    let from = -99; const at = (k: number) => s > 0 ? k + c : c - k - 1
    for (let k = k0; k <= k1; k++) { const i = at(k), has = k < k1 && i >= 0 && i < n && ((i + k + phase) % 2 + 2) % 2 === (s > 0 ? 0 : 1) && !gap(i, k)
      if (has && from === -99) from = k; if (!has && from !== -99) { rod(m, [X(s > 0 ? at(from) : at(from) + 1), y(from)], [X(s > 0 ? at(k - 1) + 1 : at(k - 1)), y(k)], w, z0, z1, sides); from = -99 } }
  }
}
/** Perforated screen before the roof plant, with its frame. */
export function screen(m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, col: number, near: boolean) {
  m.look({ col, rough: 0.7, metal: 0.2, age: 0.3 }); if (!near) { face(m, x0, x1, y0, y1, z); m.quad([x1, y0, z - 0.1], [x0, y0, z - 0.1], [x0, y1, z - 0.1], [x1, y1, z - 0.1]); return }
  m.look({ tex: PATTERN.holes, pitch: 0.09, fill: 0.72, col, rough: 0.7 }, BUCKET.CUT); face(m, x0, x1, y0, y1, z)
  m.look({ col, rough: 0.7, metal: 0.2, age: 0.3 }); block(m, x0, x1, z - 0.18, z + 0.06, y1 - 0.18, y1, ''); block(m, x0, x1, z - 0.18, z + 0.06, y0, y0 + 0.16, 'b')
  m.look({ col: 0xb4b2ab, rough: 0.7, age: 0.4 }); m.quad([x1, y0, z - 0.21], [x0, y0, z - 0.21], [x0, y1, z - 0.21], [x1, y1, z - 0.21])
  for (let x = x0; x < x1 + 0.1; x += 3.25) block(m, Math.max(x0, x - 0.06), Math.min(x1, x + 0.06), z - 0.2, z - 0.05, y0, y1, 'btew')
}
