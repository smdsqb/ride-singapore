import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { fine, ground, type P } from './frame'
/** The 220 kV yard: transformers between white fire walls, pipe buses on posts, bushings, two lattice masts. Places from the aerial view of the north-east (about 2 m); sizes of the machines are guesses from its picture. */
const STEEL = 0xa9aeb0, PORC = 0x6a4630
export const WALLS: readonly (readonly [P, P, number])[] = [[[-817.6, 325.4], [-839.3, 326.8], 10.9], [[-819.9, 298.6], [-836.8, 300.3], 11.3], [[-826.5, 271.2], [-843.1, 272.6], 8.8], [[-852.8, 354.7], [-853.4, 342.9], 9.8]]
export const MASTS: readonly P[] = [[-774.8, 263.6], [-827, 254]]
/** Paving, gravel or lawn over the bare soil of the map: a grid that follows the ground 2 cm above it. Corners north-west, north-east, south-east, south-west. */
export function floor(m: Mesher, ctx: Ctx, c: readonly [P, P, P, P], step: number, lift = 0.02) {
  const D = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]), nx = Math.max(1, Math.round(Math.max(D(c[0], c[1]), D(c[3], c[2])) / step)), nz = Math.max(1, Math.round(Math.max(D(c[0], c[3]), D(c[1], c[2])) / step)), row: number[][] = []
  for (let j = 0; j <= nz; j++) { row.push([]); for (let i = 0; i <= nx; i++) { const s = i / nx, t = j / nz, p = (k: 0 | 1) => (c[0][k] * (1 - s) + c[1][k] * s) * (1 - t) + (c[3][k] * (1 - s) + c[2][k] * s) * t, x = p(0), z = p(1); row[j].push(m.v(x, ground(ctx, [x, z]) + lift, z, 0, 1, 0, x, z)) } }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = row[j][i], b = row[j][i + 1], d = row[j + 1][i], e = row[j + 1][i + 1]; m.tri(d, e, b); m.tri(d, b, a) }
}
export function paving(m: Mesher, ctx: Ctx) {
  m.look({ tex: 11, col: 0x7d7a74, rough: 0.95, age: 0.5 }); floor(m, ctx, [[-849.5, 262], [-814.6, 262], [-804.8, 353.4], [-839.2, 356.4]], fine() ? 4 : 30); floor(m, ctx, [[-804.2, 297.5], [-749.4, 297], [-743.6, 343.4], [-798.6, 353.8]], fine() ? 4 : 30); floor(m, ctx, [[-868, 329], [-849.6, 322], [-844.6, 359.4], [-866.4, 360]], fine() ? 2 : 20)
}
export function firewalls(m: Mesher, ctx: Ctx) {
  m.look({ tex: 18, col: 0xe3e3df, rough: 0.9, age: 0.6 }); for (const [a, b, h] of WALLS) { const y = Math.min(ground(ctx, a), ground(ctx, b)) - 0.4, x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; m.push().move(x, y, z).turn(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI).box(0, 0, 0, Math.hypot(b[0] - a[0], b[1] - a[1]), h + 0.4, 0.35); m.pop() }
}
/** Porcelain post with sheds, y0 to y1. */
function post(m: Mesher, x: number, y0: number, z: number, h: number, r = 0.16, col = PORC) { m.look({ col, rough: 0.35, age: 0.3 }); if (!fine()) { m.bar([x, y0, z], [x, y0 + h, z], r, r * 0.8, 4); return } const n = Math.max(3, Math.round(h / 0.5)), p: [number, number][] = []; for (let i = 0; i < n; i++) p.push([r * 1.25, h * i / n], [r * 0.7, h * (i + 0.45) / n]); p.push([r * 0.6, h]); m.lathe(x, y0, z, p, 5) }
/** Oil transformer: tank, radiators, oil cylinder, bushings. */
export function transformers(m: Mesher, ctx: Ctx) {
  for (const [x, z] of [[-823.5, 339], [-823.5, 313]] as const) {
    const g = ground(ctx, [x, z]); m.push().move(x, g, z).turn(-6); m.look({ tex: 20, col: 0xa09d95, rough: 0.9 }).box(0, -0.3, 0, 13, 0.55, 8); m.look({ col: 0x8fa59d, rough: 0.55, age: 0.5 }).box(0, 0.3, 0, 8, 4, 3.4)
    if (fine()) { for (let i = 0; i < 7; i++) m.box(-3.6 + i * 1.2, 0.5, 0, 0.12, 3.6, 3.8, 'b'); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) m.box(-3.2 + i * 0.8, 0.9, s * 2.75, 0.14, 3.1, 1.3, 'b') } else m.box(0, 0.9, 0, 7, 3.1, 6.6)
    m.bar([-4.4, 5.6, -0.6], [1.4, 5.6, -0.6], 0.75, 0.75, fine() ? 9 : 5, true); m.bar([-3, 4, -0.6], [-3, 5, -0.6], 0.14, 0.14, 4); m.bar([0.6, 4, -0.6], [0.6, 5, -0.6], 0.14, 0.14, 4); for (let i = 0; i < 3; i++) { post(m, 2.2 + i * 1.5 - 1.5, 4.3, 0.9, 3, 0.2); post(m, -3.4 + i * 1.1, 4.3, 1.1, 1.5, 0.12) } if (fine()) { m.look({ col: 0xb0392d, rough: 0.5 }).bar([-6.2, 0.2, 3.6], [-6.2, 2.4, 3.6], 0.08, 0.08, 5); m.bar([-6.2, 2.4, 3.6], [6, 2.4, 3.6], 0.06, 0.06, 5) }
    m.pop()
  }
}
/** Gas-insulated pipe buses: six pipes from the yard to the hall, a second set along the control building with three branches over its low wing. */
export function buses(m: Mesher, ctx: Ctx) {
  const n = fine() ? 6 : 1, sd = fine() ? 6 : 4, r = fine() ? 0.2 : 0.75, off = (i: number) => fine() ? (i - 2.5) * 0.52 : 0; m.look({ col: 0xdcdedb, rough: 0.45, age: 0.4 })
  for (let i = 0; i < n; i++) { m.bar([-789.5 + off(i), 21.1, 345], [-789.5 + off(i), 21.1, 293.4], r, r, sd, true); m.bar([-849.6 + off(i) * 0.6, 21.4, 354], [-849.6 + off(i) * 0.6, 21.4, 287], r * 0.9, r * 0.9, sd, true) }
  for (const z of [314.8, 309.8, 305, 337, 332.5]) m.bar([-820, 21.1, z + 1.5], [-789.5, 21.1, z], 0.16, 0.16, fine() ? 5 : 3); for (const z of [305.7, 298, 287.5]) for (const k of fine() ? [-0.6, 0, 0.6] : [0]) m.bar([-849.6, 21.6, z + k], [-856.6, 23.4, z + k], 0.17, 0.17, 4); if (!fine()) return
  m.look({ col: STEEL, rough: 0.55, metal: 0.5, age: 0.5 }); const legs = (x: number, z: number, top: number, w: number) => { const g = ground(ctx, [x, z]) - 0.3; for (const s of [-1, 1]) m.bar([x + s * w, g, z], [x + s * w, top, z], 0.09, 0.09, 5); m.box(x, top, z, w * 2 + 0.5, 0.16, 0.24, '') }
  for (const z of [343.6, 338.6, 333.9, 325.4, 319.9, 314.6, 308, 301.5]) legs(-789.5, z, 20.72, 1.4); for (const z of [351, 343, 335, 327, 319.5]) legs(-850.4, z, 21, 0.9); for (const z of [313.5, 336]) legs(-812, z, 20.8, 1); for (const [x, z] of [[-820, 316], [-820, 311], [-820, 306], [-820, 338], [-820, 334]] as const) post(m, x, 19, z, 2.1, 0.14)
}
/** Cable ends beside the road wall and a short outdoor bay by the lane: insulators on steel tables with bare tubes on top. guess: the number of posts. */
export function bays(m: Mesher, ctx: Ctx) {
  const table = (x: number, z: number, turn: number, n: number, gap: number, top: number, h: number, col: number) => {
    const g = ground(ctx, [x, z]); m.push().move(x, g, z).turn(turn); const w = (n - 1) * gap / 2 + 0.5; m.look({ col: STEEL, rough: 0.55, metal: 0.5, age: 0.6 }); for (const s of [-1, 1]) for (const d of fine() ? [-0.35, 0.35] : [0]) m.bar([s * w, -0.4, d], [s * w, top, d], 0.07, 0.07, 4)
    m.box(0, top, 0, w * 2 + 0.5, 0.22, 0.9, ''); if (fine()) { m.bar([-w, 0.4, 0.35], [w, top, 0.35], 0.04, 0.04, 3); m.bar([w, 0.4, -0.35], [-w, top, -0.35], 0.04, 0.04, 3) } for (let i = 0; i < n; i++) post(m, (i - (n - 1) / 2) * gap, top + 0.22, 0, h, h > 2.5 ? 0.24 : 0.13, col); m.look({ col: 0xc3c7c8, rough: 0.35, metal: 0.8 }); if (h < 2.5) m.bar([-w, top + h + 0.25, 0], [w, top + h + 0.25, 0], 0.05, 0.05, 5); m.pop() }
  for (const [x, z] of [[-862, 356], [-862, 348], [-860, 339.5]] as const) table(x, z, 84, 3, 2, 3.6, 3.3, 0x5a5552)
  for (const [x, z] of [[-734.5, 292.4], [-735.6, 296], [-737, 300.2]] as const) table(x, z, 42, 3, 1.7, 3.4, 1.5, PORC)
}
/** Lattice mast, square, narrowing to the top, with two platforms. guess: 44 m; the photos of 2022 show it over the control building, none gives its foot and top together. */
export function mast(m: Mesher, ctx: Ctx, i: number) {
  const [x, z] = MASTS[i], g = ground(ctx, [x, z]) - 0.3, H = 44, w = (t: number) => 2.1 * (1 - t) ** 1.2 + 0.42, n = fine() ? 11 : 3, at = (k: number, c: number) => { const t = 1 - (1 - k / n) ** 1.15, r = w(t), a = [[-1, -1], [1, -1], [1, 1], [-1, 1]][c % 4]; return [a[0] * r, t * H, a[1] * r] as const }
  m.push().move(x, g, z).turn(20); for (let k = 0; k < n; k++) { m.look({ col: fine() && k % 4 === 3 ? 0xb5513f : 0xc9cbca, rough: 0.6, metal: 0.4, age: 0.6 }); for (let c = 0; c < 4; c++) { m.bar(at(k, c), at(k + 1, c), 0.08, 0.07, 3); if (!fine()) continue; m.bar(at(k, c), at(k + 1, c + 1), 0.045, 0.045, 3); m.bar(at(k, c + 1), at(k + 1, c), 0.045, 0.045, 3); m.bar(at(k + 1, c), at(k + 1, c + 1), 0.045, 0.045, 3) } }
  if (fine()) for (const [y, r] of [[H * 0.55, 1.9], [H * 0.8, 1.3]]) { m.look({ col: 0x9fa4a5, rough: 0.6, metal: 0.5 }).box(0, y, 0, r * 2, 0.08, r * 2, ''); m.look({ tex: PATTERN.bars, pitch: 0.5, fill: 0.1, col: 0xb7bbbc }, BUCKET.CUT); for (let s = 0; s < 4; s++) { m.push().turn(s * 90); m.quad([-r, y + 0.08, r], [r, y + 0.08, r], [r, y + 1, r], [-r, y + 1, r]); m.pop() } } m.pop()
}
