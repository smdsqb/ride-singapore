// The gates of Sattva Knowledge City: a leaning pylon of coloured slats, 4 m high, with the gate's number (street view, April 2026). Used by both halves of the campus.
import type { Mesher } from '../../core/mesh'
type Q = [number, number]
const arc = (cx: number, cy: number, rx: number, ry: number, a: number, b: number, n = 14): Q[] => Array.from({ length: n + 1 }, (_, i): Q => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)] })
/** Middle lines of the numerals in a box 0.6 wide and 1 high. A line that ends where it starts is closed. */
const DIGIT: Record<string, readonly Q[][]> = {
  0: [arc(0.3, 0.5, 0.27, 0.46, 90, 450, 20)], 1: [[[0.1, 0.76], [0.34, 0.96], [0.34, 0.04]]], 2: [[...arc(0.3, 0.7, 0.25, 0.26, 165, -35, 10), [0.06, 0.04], [0.56, 0.04]]],
  6: [arc(0.3, 0.31, 0.26, 0.27, 90, 450, 18), arc(0.56, 0.31, 0.52, 0.66, 180, 98, 8)], 7: [[[0.03, 0.96], [0.55, 0.96], [0.2, 0.04]]],
  8: [arc(0.3, 0.75, 0.21, 0.21, 90, 450, 16), arc(0.3, 0.29, 0.26, 0.25, 90, 450, 18)], 9: [arc(0.3, 0.69, 0.26, 0.27, 90, 450, 18), arc(0.04, 0.69, 0.52, 0.66, 0, -82, 8)],
}
/** One unbroken band along the line, t wide, looking along +z. */
function band(m: Mesher, p: readonly Q[], x: number, y: number, z: number, h: number, t: number) {
  const n = p.length - 1, shut = Math.hypot(p[0][0] - p[n][0], p[0][1] - p[n][1]) < 1e-6, dir = (i: number): Q => { const a = p[i], b = p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L] }
  const edge = p.map((q, i): [Q, Q] => { const a = i ? dir(i - 1) : shut ? dir(n - 1) : dir(0), b = i < n ? dir(i) : shut ? dir(0) : dir(n - 1), k = [-(a[1] + b[1]), a[0] + b[0]], c = Math.max(0.55, (k[0] * -a[1] + k[1] * a[0]) / Math.hypot(k[0], k[1])), l = Math.hypot(k[0], k[1]) / (t / 2 / c); const o = [k[0] / l, k[1] / l]; return [[q[0] + o[0], q[1] + o[1]], [q[0] - o[0], q[1] - o[1]]] })
  const V = (q: Q): [number, number, number] => [x + q[0] * h, y + q[1] * h, z]; for (let i = 0; i < n; i++) m.quad(V(edge[i][1]), V(edge[i + 1][1]), V(edge[i + 1][0]), V(edge[i][0]))
}
/** `turn` as in Mesher.turn; the number looks along +z. */
export function pylon(m: Mesher, x: number, y: number, z: number, turn: number, col: number, no: string) {
  m.push().move(x, y, z).turn(turn).roll(-9); m.look({ col, rough: 0.5, age: 0.15 }); for (let i = 0; i < 5; i++) m.box(-0.64 + i * 0.32, -0.3, 0, 0.2, 4.3 - Math.abs(i - 2) * 0.12, 0.16, 'b')
  m.look({ col: 0x3a3d40, rough: 0.6 }); for (const h of [0.5, 2, 3.4]) m.box(0, h, -0.12, 1.5, 0.08, 0.08)
  const h = no.length > 1 ? 0.8 : 0.95, w = 0.6 * h, gap = 0.1, x0 = -(no.length * w + (no.length - 1) * gap) / 2; m.look({ col: 0xf4f4f0, rough: 0.5, glow: 0.6, age: 0 }); [...no].forEach((c, i) => { for (const l of DIGIT[c] ?? []) band(m, l, x0 + i * (w + gap), 2.6, 0.1, h, 0.17) }); m.pop()
}
