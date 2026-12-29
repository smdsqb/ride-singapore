import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { paint, rnd, world, type Part } from './site'
/**
 * Painted band over the N mouths of the underpass, 28.8 x 1.8 m, seen from the metro: cream ground with black line work, gears, fans, waves and patches of green, orange, pink and teal;
 * a blue plate in the middle; red water barriers on top (photo raidurg_metro_station). The shapes are drawn new in the same manner, not copied.
 */
export const MURAL = { x0: -599, x1: -628.3, z: -226.98, y0: 34.75, y1: 36.6 } as const
const CREAM = 0xe4decd, INK = 0x24211e, TINT = [0x6f9c86, 0xd08a3e, 0xc98f8b, 0x3f8f93, 0xb9c7a4, 0x8d8a83, 0xe3d9bf, 0xa9503f]
/** Local frame: s metres to the W from the E end, t metres up from the lower edge, layer = paint coat. */
let ox = 0, k0 = 1
const poly = (m: Mesher, p: readonly (readonly [number, number])[], layer: number) => { const W = MURAL.x0 - MURAL.x1, H = MURAL.y1 - MURAL.y0, id = p.map(([s0, t]) => { const s = ox + (s0 - ox) * k0; return m.v(MURAL.x0 - Math.max(0, Math.min(W, s)), MURAL.y0 + Math.max(0.02, Math.min(H - 0.02, t)), MURAL.z - 0.02 - layer * 0.007, 0, 0, -1, s, t) }); let area = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1] }); if (area < 0) id.reverse(); for (let i = 1; i + 1 < id.length; i++) m.tri(id[0], id[i], id[i + 1]) }
const circ = (x: number, y: number, r: number, n = 10, a0 = 0, a1 = 360) => Array.from({ length: n + (a1 - a0 < 360 ? 1 : 0) }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [x + r * Math.cos(a), y + r * Math.sin(a)] as const })
const line = (m: Mesher, a: readonly [number, number], b: readonly [number, number], w: number, layer: number) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * w, ny = (b[0] - a[0]) / L * w; poly(m, [[a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]], layer) }
const motif = (m: Mesher, i: number, x: number) => {
  const a = rnd(i * 5 + 1), b = rnd(i * 5 + 2), c = TINT[Math.floor(rnd(i * 5 + 3) * TINT.length)], d = TINT[Math.floor(rnd(i * 5 + 4) * TINT.length)], y = 0.45 + a * 0.95, ink = () => m.look({ col: INK, rough: 0.9, age: 0.3 }), col = (q: number) => m.look({ col: q, rough: 0.9, age: 0.4 })
  // shapes of ink, white and colour under the drawing, so that little ground shows
  for (let q = 0; q < 3; q++) { const r = (n: number) => rnd(i * 23 + q * 7 + n), cx = x + (r(0) - 0.5) * 0.7, cy = 0.15 + 1.5 * r(1), w = 0.22 + 0.3 * r(2), h = 0.25 + 0.4 * r(3), t = (r(4) - 0.5) * 0.7; if (q === 0) ink(); else col(q === 1 ? TINT[Math.floor(r(5) * TINT.length)] : 0xf0ebdf); poly(m, q === 0 ? [[cx - w, cy - h], [cx + w + t, cy - h * 0.6], [cx + t, cy + h]] : [[cx - w, cy - h], [cx + w * 0.6, cy - h * 0.8], [cx + w + t, cy + h], [cx - w * 0.5 + t, cy + h * 0.7]], q === 0 ? 0.6 : 0.8 + q * 0.2) }
  switch (Math.floor(rnd(i * 7 + 5) * 6)) {
    case 0: { const r = 0.3 + 0.26 * b; ink(); poly(m, circ(x, y, r, 12), 2); col(c); poly(m, circ(x, y, r * 0.86, 12), 3); ink(); poly(m, circ(x, y, r * 0.58, 10), 4); col(CREAM); poly(m, circ(x, y, r * 0.46, 10), 5); ink(); poly(m, circ(x, y, r * 0.2, 8), 6); for (let k = 0; k < 6; k++) { const q = k * Math.PI / 3 + b; line(m, [x + r * 0.95 * Math.cos(q), y + r * 0.95 * Math.sin(q)], [x + r * 1.14 * Math.cos(q), y + r * 1.14 * Math.sin(q)], 0.07, 2) } break }
    case 1: { const r = 0.6 + 0.35 * b, up = a > 0.5 ? 0 : 180, yy = up ? 1.8 : 0.03; for (let k = 0; k < 5; k++) { if (k % 2) col(k === 1 ? c : CREAM); else ink(); poly(m, circ(x, yy, r * (1 - k * 0.18), 9, up, up + 180), 2 + k) } break }
    case 2: { col(d); poly(m, [[x - 0.7, 0.05], [x + 0.5, 0.05], [x + 0.95, 1.75], [x - 0.1, 1.75]], 1); ink(); for (let k = 0; k < 6; k++) line(m, [x - 0.65 + k * 0.23, 0.05], [x - 0.05 + k * 0.2, 1.75], 0.022, 3); break }
    case 3: { const o = [x - 0.55, a > 0.5 ? 0.05 : 1.75] as const; for (let k = 0; k < 7; k++) { const q = (o[1] < 1 ? 12 : -12) + (o[1] < 1 ? 1 : -1) * k * 11, e = (g: number) => [o[0] + 1.15 * Math.cos(g * Math.PI / 180), o[1] + 1.15 * Math.sin(g * Math.PI / 180)] as const; if (k % 2) col(k % 4 === 1 ? c : 0xe8e1cd); else ink(); const s = o[1] < 1 ? 1 : -1; poly(m, s > 0 ? [o, e(q), e(q + 9)] : [o, e(q - 9), e(q)], 2) } break }
    case 4: { for (let w = 0; w < 3; w++) { const h = 0.35 + w * 0.42; for (let k = 0; k < 6; k++) { const p = (j: number) => [x - 0.8 + j * 0.27, h + 0.16 * Math.sin(j * 1.25 + b * 6)] as const; if (w === 1) { col(c); poly(m, [[p(k)[0], p(k)[1]], [p(k + 1)[0], p(k + 1)[1]], [p(k + 1)[0], p(k + 1)[1] + 0.3], [p(k)[0], p(k)[1] + 0.3]], 1) } ink(); line(m, p(k), p(k + 1), 0.028, 3) } } break }
    default: { col(c); poly(m, [[x - 0.6, 0.3 + 0.3 * a], [x + 0.35, 0.05], [x + 0.7, 1.1], [x - 0.2, 1.7]], 1); col(d); poly(m, [[x - 0.1, 0.5], [x + 0.6, 0.3], [x + 0.5, 0.9]], 2); ink(); line(m, [x - 0.6, 0.3 + 0.3 * a], [x + 0.35, 0.05], 0.03, 3); line(m, [x + 0.35, 0.05], [x + 0.7, 1.1], 0.03, 3); line(m, [x + 0.7, 1.1], [x - 0.2, 1.7], 0.03, 3); line(m, [x - 0.2, 1.7], [x - 0.6, 0.3 + 0.3 * a], 0.03, 3); for (let k = 0; k < 3; k++) { ink(); poly(m, circ(x + 0.1 + k * 0.22, 1.42 - k * 0.2, 0.08, 7), 4) } }
  }
}
const PLATE = [12.7, 16.7] as const
export const painting = (from: number, to: number): Part => (m, _c, y) => { world(m, y); for (let i = from; i < to; i++) { const x = 0.45 + i * 0.6; ox = x; k0 = 0.8; if (x > PLATE[0] - 0.5 && x < PLATE[1] + 0.5 || x > 28.9) continue; motif(m, i, x) } m.pop() }
export const band: Part = (m, _c, y) => {
  world(m, y); const { x0, x1, z, y0, y1 } = MURAL, X = (x0 + x1) / 2, W = x0 - x1
  m.look({ tex: TEX.concrete, col: 0x9d988c, rough: 0.9 }).box(X, y0, z + 0.2, W, y1 - y0, 0.38, ''); m.look({ tex: TEX.plaster_clean, col: CREAM, rough: 0.9, age: 0.45 }).quad([x0, y0, z - 0.008], [x1, y0, z - 0.008], [x1, y1, z - 0.008], [x0, y1, z - 0.008]); m.look({ col: 0x6f6b64, rough: 0.8 }).box(X, y1, z + 0.15, W + 0.1, 0.08, 0.6, 'b')
  const c = x0 - (PLATE[0] + PLATE[1]) / 2, w = PLATE[1] - PLATE[0], t = 'GHMC-SRDP', h = 0.5; m.look({ col: 0x2a6d96, rough: 0.5, age: 0.5 }).box(c, y0 + 0.08, z - 0.09, w, y1 - y0 - 0.12, 0.06, ''); m.look({ col: 0x173d5c, rough: 0.5 }); m.push().move(c, y0 + 0.68, z - 0.125).turn(180); paint(m, t, 0, 0, 0.004, h, 0.14); m.pop(); m.pop()
}
/** Red water barriers, arched in the middle, with two openings each, one behind the other along the edge: 16 of 1.9 m counted roughly in the photo. */
export const barriers: Part = (m, _c, y) => {
  world(m, y); const n = 15, L = (MURAL.x0 - MURAL.x1) / n, z = MURAL.z + 0.42, y0 = MURAL.y1 + 0.06
  for (let i = 0; i < n; i++) { const x = MURAL.x0 - L * (i + 0.5), a = L / 2 - 0.03, turn = (rnd(i) - 0.5) * 5; m.push().move(x, y0, z).turn(turn); m.look({ col: i % 5 === 3 ? 0xa51f22 : 0xc0232a, rough: 0.5, age: 0.45 })
    const top = [[-a, 0.48], [-a * 0.74, 0.53], [-a * 0.5, 0.76], [a * 0.5, 0.76], [a * 0.74, 0.53], [a, 0.48]] as const, s = (w: number, u: number) => w * (1 - 0.68 * u); m.quad([-a, 0, 0.24], [a, 0, 0.24], [a, 0.3, 0.2], [-a, 0.3, 0.2]).quad([a, 0, -0.24], [-a, 0, -0.24], [-a, 0.3, -0.2], [a, 0.3, -0.2]); for (let k = 0; k < 5; k++) { const p = top[k], q = top[k + 1], d = s(0.24, 0.9); m.quad([p[0], 0.3, 0.2], [q[0], 0.3, 0.2], [q[0], q[1], d], [p[0], p[1], d]).quad([q[0], 0.3, -0.2], [p[0], 0.3, -0.2], [p[0], p[1], -d], [q[0], q[1], -d]).quad([p[0], p[1], d], [q[0], q[1], d], [q[0], q[1], -d], [p[0], p[1], -d]) }
    m.quad([a, 0, 0.24], [a, 0, -0.24], [a, 0.48, -0.08], [a, 0.48, 0.08]).quad([-a, 0, -0.24], [-a, 0, 0.24], [-a, 0.48, 0.08], [-a, 0.48, -0.08]); m.look({ col: 0x77756f, rough: 0.9 }); for (const e of [-0.27, 0.27]) for (const f of [1, -1]) { const zz = f * 0.158, u = e * a - 0.14 * f, v = e * a + 0.14 * f; m.quad([u, 0.36, f * 0.198], [v, 0.36, f * 0.198], [v, 0.58, zz], [u, 0.58, zz]) } m.pop() } m.pop()
}
export const farMural = (m: Mesher, y: number) => { world(m, y); const { x0, x1, z, y0, y1 } = MURAL; m.look({ col: 0xaaa392, rough: 0.9 }).quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]); m.look({ col: 0xb8242a, rough: 0.6 }).box((x0 + x1) / 2, y1, z + 0.4, x0 - x1, 0.85, 0.3); m.pop() }
export const muralSolids = (s: Solids, _ctx: Ctx) => { const { x0, x1, z, y1 } = MURAL; for (const q of [z, z + 0.65]) s.addWall(x0, q, x1, q, 34.6, y1 + 0.8) }
