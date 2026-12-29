import type { Mesher } from '../../core/mesh'
import { BUCKET, GLASS, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { AMEN, on, type P } from './frame'
/**
 * Elixir behind its gold front: the body, the roof with courts, pool and pavilions, and the service strip on the side towards JPMorgan. Read from the owner's aerial pictures 01, 02 and 16 (facts only, +-1.5 m) in the
 * frame of the front: q metres from the south corner along it, r metres behind it. The silver woven metal over a storey of shops is from street views of April 2026; the pictures show that this body ends at y 59, not 68.
 * guess: floor of the terrace, posts, the underside of the strip (a passage stays free under it, since the survey of April 2026 walked there), columns.
 */
export const TOP = 59, FLOOR = 56.5, BASE = 36.5
const S = AMEN[3], E = AMEN[0], LF = Math.hypot(E[0] - S[0], E[1] - S[1]), U: P = [(E[0] - S[0]) / LF, (E[1] - S[1]) / LF]
export const qr = (q: number, r: number): P => [S[0] + U[0] * q + U[1] * r, S[1] + U[1] * q - U[0] * r]
/** Body behind the gold box, left to right seen from outside; its first side lies behind the gold box. */
export const BODY: readonly P[] = [qr(58.3, 14), qr(58.3, 16), qr(55.7, 16), qr(55.7, 48), qr(-4, 46), qr(-1.2, 14)]
/** The strip: lift tower down to the ground, block of air conditioners and low roof above the passage. [q0, q1, r0, r1, bottom, top] */
export const TOWER = [59.6, 68.6, 24.4, 34.2, 0, 65] as const, COOL = [58.35, 70, 16, 24.35, BASE, 59.5] as const, LOW = [53, 59.55, 27, 37, BASE, 61] as const
export const STRIP_POSTS: readonly P[] = [qr(69.3, 17), qr(61, 17)]
const foot = (ctx: Ctx, p: P) => ctx.ground.base(p[0], p[1])
export function body(m: Mesher, ctx: Ctx, near: boolean) {
  BODY.forEach((A, i) => { const B = BODY[(i + 1) % BODY.length]; if (i === 5) return; on(m, A, B, L => {
    m.look({ col: 0x8e9396, rough: 0.45, metal: 0.45, age: 0.15 }).quad([0, 35, 0], [L, 35, 0], [L, TOP, 0], [0, TOP, 0]); if (L < 3) { m.quad([0, foot(ctx, A) - 1, 0], [L, foot(ctx, B) - 1, 0], [L, 35, 0], [0, 35, 0]); return }
    if (near) { m.look({ tex: PATTERN.mesh, pitch: 0.42, fill: 0.3, col: 0xb6babb, rough: 0.4, metal: 0.4 }, BUCKET.CUT).quad([0, 35, 0.12], [L, 35, 0.12], [L, TOP, 0.12], [0, TOP, 0.12]); m.look({ col: 0x777c7f, rough: 0.5, metal: 0.4 }); for (let y = 35; y < TOP + 0.1; y += (TOP - 35) / 4) m.box(L / 2, y - 0.08, 0.1, L, 0.16, 0.2, 'n') }
    const h = Math.min(foot(ctx, A), foot(ctx, B)) - 1; m.glass(...GLASS.clear, 0.9, 90 + i, { rooms: ROOMS.shop, spandrel: 0.2, joints: 2 }).quad([0, h, -0.8], [L, h, -0.8], [L, 35, -0.8], [0, 35, -0.8], 0, 0, Math.round(L / 2), 2); m.look({ col: 0xd3d2cb, rough: 0.6 }).box(L / 2, 34.6, -0.35, L, 0.4, 1, 'n') }) })
}
/** Everything above: drawn along the front, x = q, z = -r. `back` of the gold front at x: its top there. */
export function terrace(m: Mesher, ctx: Ctx, near: boolean, crest: (x: number) => number) { on(m, S, E, L => {
  const box = ([a, b, r0, r1, y0, y1]: readonly [number, number, number, number, number, number], skip = '') => m.box((a + b) / 2, y0, -(r0 + r1) / 2, b - a, y1 - y0, r1 - r0, skip), flat = (a: number, b: number, r0: number, r1: number, y: number) => m.quad([a, y, -r0], [b, y, -r0], [b, y, -r1], [a, y, -r1])
  // floor, parapet inside, the gold front from behind
  m.look({ tex: TEX.granite_clad, col: 0x9a958b, rough: 0.8, age: 0.3 }).cap([[L, -0.32], [58.1, -14], [58.1, -16.2], [55.5, -16.2], [55.5, -47.8], [-3.8, -45.8], [-1, -14], [0, -0.32]], near ? FLOOR : TOP - 1.2)
  m.look({ col: 0x4a4d50, rough: 0.6, metal: 0.3 }).quad([L + 1.4, FLOOR, -0.3], [0, FLOOR, -0.3], [0, crest(0), -0.3], [L + 1.4, crest(L), -0.3])
  // the strip towards JPMorgan
  const g = Math.min(foot(ctx, qr(59.6, 24.4)), foot(ctx, qr(68.6, 34.2))) - 1; m.look({ tex: TEX.plaster_clean, col: 0x8b8a8a, rough: 0.8, age: 0.3 }); box([TOWER[0], TOWER[1], TOWER[2], TOWER[3], g, TOWER[5]], 'b'); m.look({ tex: TEX.acp_panel, col: 0x55585a, rough: 0.6, age: 0.3 }); box(COOL); m.look({ tex: TEX.concrete, col: 0x8d8b85, rough: 0.8, age: 0.4 }); box(LOW)
  m.look({ col: 0x3c4043, rough: 0.6 }); box([51, 51.35, 29, 47.8, FLOOR, TOP + 0.5], 'b')
  m.look({ col: 0xb0484a, rough: 0.8, age: 0.1 }); const y = near ? FLOOR + 0.03 : TOP - 1.17; for (const [a, b, c, d] of [[31.5, 43, 7.7, 26.4], [13, 29, 5.5, 15]]) flat(a, b, c, d, y); m.look({ col: 0x1f8a84, rough: 0.12, glow: 0.05, age: 0 }); flat(11, 29, 28, 42, near ? FLOOR + 0.3 : y)
  if (!near) { m.look({ col: 0xb5625c, rough: 0.6 }); box([34, 44, 34, 44, FLOOR, TOP + 0.5], 'b'); return }
  m.look({ tex: TEX.plaster_clean, col: 0xb9b8b1, rough: 0.7, age: 0.2 }); const R: P[] = [[57.9, 14], [57.9, 16.4], [55.3, 16.4], [55.3, 47.6], [-3.6, 45.6], [-0.8, 14]]; for (let i = 0; i < 5; i++) { const [a, b] = R[i], [c, d] = R[i + 1]; m.quad([c, FLOOR, -d], [a, FLOOR, -b], [a, TOP + 0.02, -b], [c, TOP + 0.02, -d]) }
  m.look({ col: 0xcfd0cb, rough: 0.6 }); for (const [a, b, c, d] of [[-4, 55.7, 45.3, 48], [55.25, 55.75, 16, 48], [-4.1, -0.7, 14, 46]]) if (b - a > 40) m.bar([a, TOP + 0.05, -46], [b, TOP + 0.05, -48], 0.25, 0.25, 4); else m.bar([a < 0 ? -1 : 55.5, TOP + 0.05, -c], [a < 0 ? -3.8 : 55.5, TOP + 0.05, -d], 0.25, 0.25, 4)
  m.look({ col: 0x8a7440, rough: 0.5, metal: 0.4 }); for (const x of [0.2, L + 0.6]) m.quad([x, FLOOR, -14], [x, FLOOR, -0.4], [x, crest(x > 1 ? L : 0) - 0.1, -0.4], [x, crest(x > 1 ? L : 0) - 0.1, -14]).quad([x, FLOOR, -0.4], [x, FLOOR, -14], [x, crest(x > 1 ? L : 0) - 0.1, -14], [x, crest(x > 1 ? L : 0) - 0.1, -0.4])
  // white lines and a net on the red courts (guess: a game with a net)
  m.look({ col: 0xf1efe9, rough: 0.8, age: 0.1 }); for (const [a, b, c, d] of [[32.7, 41.8, 9.2, 24.9], [14.5, 27.5, 6.9, 13.6]]) { for (const [p, q, r, s] of [[a, b, c, c + 0.08], [a, b, d - 0.08, d], [a, a + 0.08, c, d], [b - 0.08, b, c, d]]) flat(p, q, r, s, FLOOR + 0.045); const long = d - c > b - a; if (long) flat(a, b, (c + d) / 2 - 2.2, (c + d) / 2 - 2.12, FLOOR + 0.045); m.look({ tex: PATTERN.mesh, pitch: 0.12, fill: 0.4, col: 0x33383a, rough: 0.8 }, BUCKET.CUT); if (long) m.quad([a, FLOOR, -(c + d) / 2], [b, FLOOR, -(c + d) / 2], [b, FLOOR + 0.95, -(c + d) / 2], [a, FLOOR + 0.95, -(c + d) / 2]); else m.quad([(a + b) / 2, FLOOR, -c], [(a + b) / 2, FLOOR, -d], [(a + b) / 2, FLOOR + 0.95, -d], [(a + b) / 2, FLOOR + 0.95, -c]); m.look({ col: 0xf1efe9, rough: 0.8, age: 0.1 }) }
  // pool with a pale rim, the dark pavilion in it, white deck
  m.look({ tex: TEX.granite_clad, col: 0xd2cfc6, rough: 0.5, age: 0.15 }); for (const q of [[10.6, 29.4, 27.6, 28], [10.6, 29.4, 42, 42.4], [10.6, 11, 28, 42], [29, 29.4, 28, 42]] as const) box([q[0], q[1], q[2], q[3], FLOOR, FLOOR + 0.42], 'b'); m.look({ col: 0xe7e5de, rough: 0.7, age: 0.1 }); box([29.4, 48, 30, 35, FLOOR, FLOOR + 0.12], 'b')
  m.look({ col: 0x43474a, rough: 0.6, metal: 0.2 }); box([21, 31, 33, 39, TOP - 0.2, TOP]); m.look({ col: 0x5b5148, rough: 0.6 }); for (const x of [21.4, 26, 30.6]) for (const r of [33.4, 38.6]) m.box(x, FLOOR, -r, 0.2, TOP - 0.2 - FLOOR, 0.2, 'bt')
  // red barrel roof on six posts
  { const n = 8, A = (i: number): [number, number] => { const a = Math.PI * i / n; return [39 - Math.cos(a) * 5, TOP - 1 + Math.sin(a) * 1.5] }; for (let i = 0; i < n; i++) { const [a, h] = A(i), [b, k] = A(i + 1); m.look({ tex: TEX.corrugated, col: 0xb5625c, rough: 0.6, age: 0.3 }).quad([a, h, -34], [b, k, -34], [b, k, -44], [a, h, -44]); m.look({ col: 0x8d6f68, rough: 0.8 }).quad([b, k - 0.06, -34], [a, h - 0.06, -34], [a, h - 0.06, -44], [b, k - 0.06, -44]) } m.look({ col: 0xd8d6cf, rough: 0.5 }); for (const x of [34.1, 43.9]) for (const r of [34.2, 39, 43.8]) m.box(x, FLOOR, -r, 0.16, TOP - 1 - FLOOR, 0.16, 'bt') }
  for (const r of [19.6, 22, 24.4]) { m.look({ col: 0xd97b2c, rough: 0.8, age: 0.15 }).lathe(47.5, FLOOR + 2.2, -r, [[1.25, 0], [0.02, 0.55]], 8).lathe(47.5, FLOOR + 2.2, -r, [[0.02, 0.5], [1.24, -0.03]], 8); m.look({ col: 0xd8d6cf, rough: 0.5 }).bar([47.5, FLOOR, -r], [47.5, FLOOR + 2.7, -r], 0.03, 0.03, 5).lathe(47.5, FLOOR + 0.7, -r, [[0.45, 0], [0.45, 0.04], [0.01, 0.04]], 8) }
  m.look({ col: 0x2f5f9e, rough: 0.7, age: 0.2 }).quad([45.4, FLOOR + 2.5, -6], [48.3, FLOOR + 3, -6], [48.3, FLOOR + 3, -11], [45.4, FLOOR + 2.5, -11]).quad([48.3, FLOOR + 2.96, -6], [45.4, FLOOR + 2.46, -6], [45.4, FLOOR + 2.46, -11], [48.3, FLOOR + 2.96, -11]); m.look({ col: 0xd8d6cf, rough: 0.5 }); for (const [x, h] of [[45.5, 2.45], [48.2, 2.9]]) for (const r of [6.2, 10.8]) m.box(x, FLOOR, -r, 0.08, h, 0.08, 'bt')
  m.look({ tex: TEX.lawn, tri: true, col: 0x46662f, rough: 0.9, age: 0 }); for (const [a, b, c, d, h] of [[30, 30.8, 5, 26, 1], [12, 29, 16, 16.8, 1], [11, 43, 26.9, 27.5, 0.8], [44, 44.8, 7, 26, 1.1], [1, 2, 6, 44, 1.2], [4, 10, 43.8, 44.8, 1.2], [52.5, 54.6, 17.5, 26, 1.2]]) box([a, b, c, d, FLOOR, FLOOR + h], 'b')
  // air conditioners in two rows, rims of the strip's roofs, pale green glass canopy
  m.look({ col: 0xdcddd8, rough: 0.6, age: 0.25 }); for (let i = 0; i < 6; i++) for (const r of [18.4, 21.9]) { m.box(59.8 + i * 1.72, 59.5, -r, 1.35, 1.15, 1.6, 'b'); m.look({ col: 0x24282b, rough: 0.7 }).lathe(59.8 + i * 1.72, 60.66, -r, [[0.52, 0], [0.01, 0.02]], 10); m.look({ col: 0xdcddd8, rough: 0.6, age: 0.25 }) }
  m.look({ col: 0x6d7072, rough: 0.6 }); for (let h = 40.4; h < 59; h += 3.9) box([COOL[0], COOL[1] + 0.08, COOL[2] - 0.08, COOL[3], h, h + 0.28], 'btn'); m.look({ tex: PATTERN.slats, pitch: 0.24, fill: 0.62, col: 0x4a4d50, rough: 0.6, metal: 0.2 }, BUCKET.CUT); for (let h = 40.4; h < 56; h += 7.8) m.quad([60, h + 0.6, -15.86], [68.4, h + 0.6, -15.86], [68.4, h + 3.3, -15.86], [60, h + 3.3, -15.86])
  m.look({ col: 0x9fa09d, rough: 0.7 }); for (const q of [TOWER, LOW]) { const [a, b, c, d, , t] = q; for (const [e, f, h, i] of [[a - 0.05, b + 0.05, c - 0.05, c + 0.2], [a - 0.05, b + 0.05, d - 0.2, d + 0.05], [a - 0.05, a + 0.2, c + 0.2, d - 0.2], [b - 0.2, b + 0.05, c + 0.2, d - 0.2]]) box([e, f, h, i, t, t + 0.35], 'b') }
  m.glass(0xa9c9ae, 0.3, 0.4, 97, { rooms: ROOMS.dark, spandrel: 0, joints: 2 }).quad([56, 60, -34.3], [68, 60, -34.3], [68, 60, -40], [56, 60, -40], 0, 0, 8, 4).quad([68, 59.9, -34.3], [56, 59.9, -34.3], [56, 59.9, -40], [68, 59.9, -40], 0, 0, 8, 4); m.look({ col: 0xe3e4df, rough: 0.5 }); for (const x of [56.1, 62, 67.9]) m.box(x, 59.75, -37.1, 0.14, 0.15, 5.8, ''); m.box(62, 59.72, -39.9, 12, 0.2, 0.14, '')
  // columns under the block; the canopy hangs on struts from the tower
  m.look({ tex: TEX.concrete, col: 0xc0c0bb, rough: 0.6, age: 0.2 }); for (const [q, r] of [[69.3, 17], [61, 17]]) { const b = foot(ctx, qr(q, r)); m.bar([q, b - 1, -r], [q, BASE + 0.05, -r], 0.45, 0.45, 12) } m.look({ col: 0xe3e4df, rough: 0.5 }); for (const x of [60.4, 67.8]) m.bar([x, 63, -34.2], [x, 60, -39.8], 0.06, 0.06, 5)
}) }
