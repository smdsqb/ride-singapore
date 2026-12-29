import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { PANE } from '../../core/glass'
import { words, wordsWidth } from '../../build/letters'
import { cheek, type Hole, type Path, pierce, rnd, shelf, type UV, wall } from './frame'
/** Colours judged by eye and by number in the pictures of docs/research/landmarks/vega.md, section 4, with shade taken out by eye. */
export const C = { white: 0xd6dbe0, field: 0xaab3bc, stripe: 0xe9edf1, shade: 0xbfc6cd, deck: 0x8d8981, hole: 0x17191b, grey: 0x868d93, slab: 0xdfe4e8, rail: 0x9aa1a6 } as const
type L = Parameters<Mesher['look']>[0]
export const paint = (near: boolean, col: number = C.white, o: L = {}): L => ({ tex: near ? TEX.plaster_stained : 0, col, rough: 0.85, age: 0.35, ...o })
export const panel = (near: boolean, col: number = C.grey, o: L = {}): L => ({ tex: near ? TEX.acp_panel : 0, col, rough: 0.5, metal: 0.12, age: 0.3, ...o })
/** Curtain wall between two heights: one sheet, rooms behind it, joints from the shader. */
export function sheet(m: Mesher, p: Path, s0: number, s1: number, y0: number, y1: number, z: number, uv: UV, o: { /** a type of PANE */ pane?: readonly [number, number]; lit?: number; seed?: number; spandrel?: number; joints?: number; rooms?: number } = {}) { const [t, k] = o.pane ?? PANE.ribbon; m.glass(t, k, o.lit ?? 0.4, o.seed ?? 1, { rooms: o.rooms ?? ROOMS.office, spandrel: o.spandrel ?? 0.12, joints: o.joints ?? 1 }); wall(m, p, s0, s1, y0, y1, z, uv) }
/** Raised letters, real name in plain lettering, centred on x at height y in the frame of a wall. */
export function sign(m: Mesher, near: boolean, t: string, x: number, y: number, z: number, h: number, col: number, wide = 0, glow = 0.7, weight = 0.17, depth = 0.12) {
  const w = wordsWidth(t, h, weight, 0.2), k = wide ? wide / w : 1; m.look({ col, rough: 0.45, age: 0.1, glow }); if (!near) { m.quad([x - w * k / 2, y + h * 0.2, z + 0.06], [x + w * k / 2, y + h * 0.2, z + 0.06], [x + w * k / 2, y + h * 0.8, z + 0.06], [x - w * k / 2, y + h * 0.8, z + 0.06]); return }
  const at = (q: readonly number[]) => [x + q[0] * k, q[1], q[2]] as [number, number, number], pen = { quad: (a: readonly number[], b: readonly number[], c: readonly number[], d: readonly number[]) => m.quad(at(a), at(b), at(c), at(d)) } as unknown as Mesher; words(pen, t, 0, y, z, h, { w: weight, d: depth, mid: true, gap: 0.2 })
}
/** Dark room of a car park behind open slots: back wall, ceilings and tube lamps. rows: [floor of the opening, head]. `z`: plane in which the reveals of the openings end; ceilings and side walls go on from there. */
export function garage(m: Mesher, p: Path, s0: number, s1: number, rows: readonly (readonly [number, number])[], deep: number, seed: number, z = -0.24) {
  const lo = rows[0][0] - 1, hi = rows[rows.length - 1][1] + 0.1; m.look({ col: 0x1b1d1f, rough: 0.95, age: 0, glow: 0.02 }); wall(m, p, s0, s1, lo, hi, -deep); cheek(m, p, s0, lo, hi, z, -deep, true); cheek(m, p, s1, lo, hi, z, -deep, false)
  rows.forEach(([a, b], k) => { m.look({ tex: TEX.concrete, col: 0x74716b, rough: 0.9, age: 0.2, glow: 0.06 }); shelf(m, p, s0, s1, b, z, -deep, false); m.look({ col: 0x3b3a38, rough: 0.9, age: 0.2, glow: 0.03 }); wall(m, p, s0, s1, a - 0.9, a, z - 0.02)
    m.look({ col: 0xf4f6ee, glow: 0.85, age: 0 }); for (let s = s0 + 2; s < s1 - 1.8; s += 5.2) if (rnd(s * 1.7 + k * 5.3 + seed) > 0.3) shelf(m, p, s, s + 1.2, b - 0.03, -2.2, -2.32, false) })
}
/** Creepers that hang over the edge of the parking decks, thin at the ends. */
export function vines(m: Mesher, p: Path, s0: number, s1: number, y: number, n: number, long: number, seed: number) {
  for (let i = 0; i < n; i++) { const r = (k: number) => rnd(i * 3.17 + k * 9.1 + seed), s = s0 + (s1 - s0) * (i + r(1)) / n, w = 0.16 + r(2) * 0.3, h = long * (0.3 + 0.9 * r(3) * r(4) + 0.25 * Math.sin(s * 0.9 + seed)), z = 0.05 + r(5) * 0.1; if (h < 0.25) continue
    m.look({ tex: TEX.lawn, col: [0x6f7d34, 0x55682c, 0x84893f, 0x47592a, 0x77762f][Math.floor(r(6) * 5)], rough: 0.95, age: 0, bump: 1 }); const a = p.at(s - w, z), b = p.at(s + w, z), c = p.at(s + w * 0.25, z + 0.04), d = p.at(s - w * 0.4, z + 0.04), t = y + 0.12 + r(7) * 0.2; m.quad([d[0], t - h, d[1]], [c[0], t - h * (0.86 + r(8) * 0.14), c[1]], [b[0], t, b[1]], [a[0], t, a[1]], s, 0, s + w * 2, h) }
}
/** Upright bar railing on a roof edge or ledge. */
export function rail(m: Mesher, p: Path, s0: number, s1: number, y: number, z: number, h = 1, col: number = C.rail) { m.look({ tex: PATTERN.bars, pitch: 0.16, fill: 0.2, col, rough: 0.5, metal: 0.4 }, BUCKET.CUT); wall(m, p, s0, s1, y, y + h, z); m.look({ col, rough: 0.5, metal: 0.4 }); wall(m, p, s0, s1, y + h - 0.05, y + h, z + 0.02) }
/** Rooms, tanks, chillers on a roof, by middle, heading, width along, depth, height. */
export function room(m: Mesher, near: boolean, x: number, z: number, h: number, w: number, d: number, y: number, tall: number, col = 0xc3c9ce, roof = 0xb4b1a8) { m.push().move(x, 0, z).turn(h); m.look(paint(near, col, { age: 0.5 })); m.box(0, y, 0, w, tall, d, 'bt'); m.look({ tex: near ? TEX.concrete : 0, col: roof, rough: 0.9, age: 0.5 }).quad([-w / 2, y + tall, d / 2], [w / 2, y + tall, d / 2], [w / 2, y + tall, -d / 2], [-w / 2, y + tall, -d / 2]); if (near) { m.look({ col: 0x5e6468, rough: 0.7 }); m.quad([-w / 2 + 0.8, y + 0.05, d / 2 + 0.02], [-w / 2 + 1.8, y + 0.05, d / 2 + 0.02], [-w / 2 + 1.8, y + 2.1, d / 2 + 0.02], [-w / 2 + 0.8, y + 2.1, d / 2 + 0.02]) } m.pop() }
export function chiller(m: Mesher, near: boolean, x: number, z: number, h: number, w: number, d: number, y: number, tall = 2.4) {
  m.push().move(x, 0, z).turn(h); if (!near) { m.look({ col: 0xb9bcba, rough: 0.6 }).box(0, y, 0, w, tall, d); m.pop(); return }
  m.look({ col: 0xc6c9c6, rough: 0.55, metal: 0.2, age: 0.5 }).box(0, y + tall - 0.25, 0, w, 0.25, d, '').box(0, y + 0.25, 0, w, 0.2, d, 't'); m.look({ tex: PATTERN.slats, pitch: 0.12, fill: 0.6, col: 0x6d7375, rough: 0.6 }, BUCKET.CUT).box(0, y + 0.45, 0, w - 0.1, tall - 0.7, d - 0.1, 'tb'); m.look({ col: 0x24282b, rough: 0.8 }).box(0, y + 0.45, 0, w - 0.4, tall - 0.7, d - 0.4, 'tb')
  const n = Math.max(1, Math.round(w / 1.7)); for (let i = 0; i < n; i++) { const X = -w / 2 + (i + 0.5) * w / n; m.look({ col: 0x2a2e31, rough: 0.7 }).lathe(X, y + tall, 0, [[0.62, 0], [0.62, 0.22], [0.5, 0.22], [0.5, 0.06], [0, 0.06]], 8) } m.pop()
}
export function tank(m: Mesher, x: number, z: number, y: number, r = 1.1, h = 1.9, col = 0x1d2023) { m.look({ col, rough: 0.6, age: 0.4 }).lathe(x, y, z, [[r, 0], [r, h * 0.78], [r * 0.8, h * 0.92], [r * 0.28, h * 0.95], [r * 0.28, h], [0, h]], 10) }
/** Column of equal windows: middle, width, height, sills from the lowest. */
export interface Col { s: number; w: number; h: number; y: readonly number[] }
/** Wall with columns of small windows, real openings near by; one narrow sheet of glass runs behind each column. */
export function punch(m: Mesher, near: boolean, p: Path, s0: number, s1: number, y0: number, y1: number, cols: readonly Col[], look: L, seed: number, z = 0, d = 0.22, more: readonly Hole[] = [], lit = 0.35) {
  m.look(look); if (near) pierce(m, p, s0, s1, y0, y1, [...cols.flatMap(c => c.y.map(y => [c.s - c.w / 2, c.s + c.w / 2, y, y + c.h] as const)), ...more], d, z); else wall(m, p, s0, s1, y0, y1, z)
  for (const c of cols) { const a = c.y[0], n = c.y.length, fh = n > 1 ? (c.y[n - 1] - a) / (n - 1) : 3.6; if (near) sheet(m, p, c.s - c.w / 2, c.s + c.w / 2, a, c.y[n - 1] + c.h, z - d, { bay: Math.max(1, c.w), o: c.s - c.w / 2, fh, y: a - 0.9 }, { lit, seed: seed + Math.round(c.s), spandrel: 0, joints: 2 }) }
  if (!near && cols.length) { m.look({ col: 0x55626a, rough: 0.7 }); for (const c of cols) if (c.y.length > 1) wall(m, p, c.s - c.w * 0.32, c.s + c.w * 0.32, c.y[0], c.y[c.y.length - 1] + c.h, z + 0.03) }
}
export const every = (y: number, n: number, d: number) => Array.from({ length: n }, (_, k) => y + k * d)
