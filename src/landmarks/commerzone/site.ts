import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { words } from '../../build/letters'
import { apron, cabin } from '../mindspace/kit'
import { block, G, lerp, on, type P, type Piece, rnd } from './frame'
import { D2, P3 } from './podium'
/**
 * Gates, cabins, sheds, and the terrace of Windmills Craftworks. Places from solves of the owner's aerial pictures, +-1.5 m; the lanes are the mapped ones and stay free.
 * guess: booms (drawn raised), furniture on the terrace, which way windows and signs look.
 */
interface Hut { x: number; z: number; h: number; w: number; d: number; tall: number; roof: number }
const GREEN = 0x3e6b34
export const HUTS: readonly Hut[] = [{ x: -214.5, z: 873, h: 45, w: 3.4, d: 2.8, tall: 2.8, roof: GREEN }, { x: -208, z: 883, h: 225, w: 3, d: 2.6, tall: 2.7, roof: 0xd9dbd8 }, { x: -280, z: 1074, h: 142, w: 3.2, d: 2.6, tall: 2.8, roof: 0xeceeec }, { x: -272.5, z: 1064.5, h: 142, w: 2.8, d: 2.4, tall: 2.7, roof: 0xeceeec }, { x: -294, z: 1076.4, h: 38, w: 6.2, d: 2.7, tall: 3.1, roof: 0xd4d6d3 }, { x: -189.3, z: 966, h: 310, w: 10.2, d: 3.1, tall: 2.9, roof: GREEN }]
/** Umbrellas: place, radius, colour. */
const SHADES: readonly (readonly [number, number, number, number])[] = [[-202, 863, 1.5, 0xf0f1ef], [-215.2, 876.4, 1.4, 0xf0f1ef]]
/** Booms: foot of the post, heading of the arm across the lane. */
export const BOOMS: readonly (readonly [number, number, number])[] = [[-209.6, 873.2, 45], [-206.2, 850.4, 42], [-281.6, 1076.9, 142], [-270.4, 1070, 142]]
const huts: Piece = (m, ctx, near) => { for (const o of HUTS) { const y = Math.max(...[[-1, -1], [1, 1], [1, -1], [-1, 1]].map(q => G(ctx, o.x + q[0], o.z + q[1]))); if (!near) { m.push().move(o.x, y, o.z).turn(o.h); m.look({ col: 0xb9bcba, rough: 0.7 }).box(0, -0.6, 0, o.w, o.tall + 0.6, o.d, 'bt'); m.look({ col: o.roof, rough: 0.8 }).box(0, o.tall, 0, o.w + 0.9, 0.3, o.d + 0.9, 'b').pop(); continue }
  cabin(m, o.x, o.z, y, o.h, o.w, o.d, o.tall, 0x9da19f); m.push().move(o.x, y, o.z).turn(o.h); m.look({ tex: o.roof === GREEN ? TEX.lawn : TEX.acp_panel, col: o.roof === GREEN ? undefined : o.roof, rough: 0.8, age: 0.5 }).box(0, o.tall + 0.28, 0, o.w + 0.7, 0.08, o.d + 0.7, 'b').pop() } }
export function shade(m: Mesher, x: number, y: number, z: number, r: number, col: number) { m.look({ col: 0xd8dad8, rough: 0.5, metal: 0.3 }).bar([x, y, z], [x, y + 2.75, z], 0.03, 0.03, 6).lathe(x, y - 0.05, z, [[0.28, 0], [0.28, 0.1], [0, 0.12]], 10); m.look({ tex: TEX.fabric, col, rough: 0.85, age: 0.4 }).lathe(x, y, z, [[r, 2.1], [r * 0.5, 2.5], [0, 2.75]], 8).lathe(x, y, z, [[r, 1.9], [r, 2.1]], 8).lathe(x, y, z, [[0, 2.72], [r * 0.5, 2.47], [r - 0.01, 1.9]], 8) }
const gates: Piece = (m, ctx, near) => { if (!near) return; for (const [x, z, r, c] of SHADES) shade(m, x, G(ctx, x, z), z, r, c)
  for (const [x, z, h] of BOOMS) { const y = G(ctx, x, z); m.push().move(x, y, z).turn(h); m.look({ col: 0xe0a21e, rough: 0.5, age: 0.4 }).box(0, -0.2, 0, 0.32, 1.25, 0.28, 'b'); m.move(0, 0.95, 0.18).roll(-82); for (let i = 0; i < 7; i++) m.look({ col: i % 2 ? 0xeeeeea : 0xb3231f, rough: 0.5, age: 0.3 }).box(0.3 + i * 0.5, -0.045, 0, 0.5, 0.09, 0.04, i && i < 6 ? 'ew' : ''); m.pop() }
  // red and white barricade beside the south gate's cabin
  m.push().move(-277.6, G(ctx, -277.6, 1072), 1072).turn(38); for (let i = 0; i < 6; i++) for (const y of [0.45, 0.85]) m.look({ col: (i + (y > 0.6 ? 1 : 0)) % 2 ? 0xeeeeea : 0xb3231f, rough: 0.6, age: 0.5 }).box(-0.92 + i * 0.37, y, 0, 0.37, 0.22, 0.03, ''); m.look({ col: 0xb3231f, rough: 0.6 }); for (const e of [-0.95, 0.95]) m.box(e, 0, 0, 0.06, 1.15, 0.06, 'b').box(e, 0.02, 0, 0.06, 0.05, 0.6, 'b'); m.pop() }
/** White gabled shed for two-wheelers, open on both sides, its roof climbing with the ground; and the corrugated shed at the south gate. */
export const SHED: readonly [P, P] = [[-242, 1038], [-222, 1017]], TIN = { x: -287, z: 1087, w: 14, d: 9, h: 38 }
const sheds: Piece = (m, ctx, near) => {
  const [A, B] = SHED; on(m, A, B, L => { const n = near ? 7 : 1, g = (t: number) => G(ctx, lerp(A[0], B[0], t), lerp(A[1], B[1], t)), y = (x: number) => lerp(g(0), g(1), x / L) + 2.7; for (let i = 0; i < n; i++) { const a = L * i / n - (i ? 0 : 0.4), b = L * (i + 1) / n + (i === n - 1 ? 0.4 : 0); for (const e of [1, -1]) { const q = [[a, y(a), e * 3.3], [b, y(b), e * 3.3], [b, y(b) + 1.25, 0], [a, y(a) + 1.25, 0]] as const, r = e > 0 ? q : [q[1], q[0], q[3], q[2]] as const; m.look({ tex: near ? TEX.corrugated : 0, col: 0xeef0ee, rough: 0.55, age: 0.5 }).quad(r[0], r[1], r[2], r[3]); const d = (p: readonly [number, number, number]) => [p[0], p[1] - 0.05, p[2]] as const; m.look({ col: 0xb9bdbb, rough: 0.7 }).quad(d(r[1]), d(r[0]), d(r[3]), d(r[2])) } }
    if (near) { m.look({ col: 0x8f979b, rough: 0.5, metal: 0.4, age: 0.4 }); for (let i = 0; i <= n; i++) { const x = L * i / n; for (const e of [-2.9, 2.9]) m.box(x, y(x) - 3.4, e, 0.1, 3.5, 0.1, 'tb'); m.bar([x, y(x) - 0.05, -3.1], [x, y(x) - 0.05, 3.1], 0.04, 0.04, 4); m.bar([x, y(x) - 0.05, 0], [x, y(x) + 1.18, 0], 0.03, 0.03, 4) } } })
  const y = Math.max(...[[-6, -4], [6, 4], [-6, 4], [6, -4]].map(q => G(ctx, TIN.x + q[0], TIN.z + q[1]))); m.push().move(TIN.x, y, TIN.z).turn(TIN.h); const X = TIN.w / 2, Z = TIN.d / 2; m.look({ tex: near ? TEX.corrugated : 0, col: 0xa9b1b4, rough: 0.55, metal: 0.2, age: 0.6 }).box(0, -2.5, 0, TIN.w, 6.1, TIN.d, 'bt'); m.quad([-X - 0.4, 3.55, Z + 0.4], [X + 0.4, 3.55, Z + 0.4], [X + 0.4, 4.9, 0], [-X - 0.4, 4.9, 0]).quad([X + 0.4, 3.55, -Z - 0.4], [-X - 0.4, 3.55, -Z - 0.4], [-X - 0.4, 4.9, 0], [X + 0.4, 4.9, 0])
  for (const e of [1, -1]) { const p = ([[-Z, 3.6], [Z, 3.6], [0, 4.85]] as const).map(([z, h]) => [e * X, h, z] as const), q = e > 0 ? [p[1], p[0], p[2]] : p; m.quad(q[0], q[1], q[2], q[2]) } if (near) { m.look({ tex: TEX.shutter, col: 0x7f878a, rough: 0.5, metal: 0.4 }); m.quad([-2, 0, Z + 0.03], [2, 0, Z + 0.03], [2, 3, Z + 0.03], [-2, 3, Z + 0.03]) } m.pop()
}
/** Windmills Craftworks: red paving under the garden wall, tables, one blue umbrella. x from P3 towards D2, z out of the wall. */
export const TERRACE = { x0: 3, x1: 28, z0: 0.4, z1: 8 }
export const TABLES: readonly (readonly [number, number])[] = [[6, 2.6], [10, 5.6], [13.6, 2.4], [17.4, 5.4], [21, 2.6], [24.8, 5.6]]
const at = (x: number, z: number): P => { const l = Math.hypot(D2[0] - P3[0], D2[1] - P3[1]), c = (D2[0] - P3[0]) / l, s = (D2[1] - P3[1]) / l; return [P3[0] + c * x - s * z, P3[1] + s * x + c * z] }
export const terraceAt = at
const terrace: Piece = (m, ctx, near) => { if (!near) return; const T = TERRACE; m.look({ tex: TEX.footpath_tile, col: 0x9a5244, rough: 0.85, age: 0.5 }); apron(m, P3, D2, T.x0, T.x1, T.z0, T.z1, (x, z) => G(ctx, x, z) + 0.018, 1.5)
  on(m, P3, D2, () => { const g = (x: number, z: number) => { const p = at(x, z); return G(ctx, p[0], p[1]) }
    // low planted edge towards the lane, open in the middle
    for (const [a, b] of [[3, 13.5], [17.5, 28]] as const) for (let x = a; x < b - 0.1; x += 3.5) { const y = Math.min(g(x, 8), g(x + 3.5, 8)); m.look({ tex: TEX.plaster_stained, col: 0x8a4a3b, rough: 0.85, age: 0.5 }); block(m, x, x + 3.5, y - 0.4, y + 0.55, 7.8, 8.4, 'b'); m.look({ tex: TEX.soil_red, rough: 1 }); m.quad([x + 0.08, y + 0.56, 8.3], [x + 3.42, y + 0.56, 8.3], [x + 3.42, y + 0.56, 7.9], [x + 0.08, y + 0.56, 7.9]) }
    TABLES.forEach(([x, z], i) => { const y = g(x, z); m.look({ tex: TEX.plywood, col: 0x7a4b2c, rough: 0.6 }).lathe(x, y + 0.7, z, [[0, 0], [0.45, 0], [0.45, 0.05], [0, 0.05]], 12); m.look({ col: 0x2a2c2e, rough: 0.5, metal: 0.4 }).bar([x, y, z], [x, y + 0.7, z], 0.035, 0.035, 6).lathe(x, y, z, [[0.24, 0], [0.24, 0.03], [0, 0.04]], 10)
      const n = 3 + i % 2; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + rnd(i) * 3, X = x + Math.cos(a) * 0.85, Z = z + Math.sin(a) * 0.85; m.push().move(X, g(X, Z), Z).turn(a * 180 / Math.PI + 90); m.look({ col: 0x2a2c2e, rough: 0.5, metal: 0.4 }); for (const e of [-0.19, 0.19]) for (const f of [-0.19, 0.19]) m.box(e, 0, f, 0.03, f > 0 ? 0.44 : 0.86, 0.03, 'tb'); m.look({ tex: TEX.plywood, col: 0x8a5b38, rough: 0.6 }).box(0, 0.43, 0, 0.42, 0.04, 0.42, '').box(0, 0.62, -0.2, 0.42, 0.22, 0.03, ''); m.pop() } })
    for (const i of [1, 3]) { const [x, z] = TABLES[i]; shade(m, x + 0.55, g(x, z), z + 0.55, 1.5, 0x2f6fb5) } }) }
/** Entrance lane of the restaurant: slatted steel frames with terracotta battens over the lane, 4.9 m clear; rust-brown sign wall. The real wall has the names in Telugu as well: our letters have no Telugu yet. */
export const FRAMES: readonly [P, P] = [[-185, 911], [-160, 891]], SIGN = { x: -163, z: 900, h: 51 }
const entrance: Piece = (m, ctx, near) => { const [A, B] = FRAMES; if (near) on(m, A, B, () => { const y = Math.max(G(ctx, -178, 905), G(ctx, -170, 899)) + 4.9; for (let i = 0; i < 6; i++) { const x = 6 + i * 2.8; m.look({ col: 0x4a4038, rough: 0.5, metal: 0.4, age: 0.4 }); for (const e of [-3.5, 3.5]) { m.box(x, y - 6, e, 0.16, 6.2, 0.16, 'b'); m.look({ tex: PATTERN.slats, pitch: 0.16, fill: 0.5, col: 0x9c5a3c, rough: 0.8 }, BUCKET.CUT); if (i < 5) for (const f of [1, -1]) m.quad([x + (f > 0 ? 0 : 2.8), y - 4.2, e], [x + (f > 0 ? 2.8 : 0), y - 4.2, e], [x + (f > 0 ? 2.8 : 0), y - 0.6, e], [x + (f > 0 ? 0 : 2.8), y - 0.6, e]); m.look({ col: 0x4a4038, rough: 0.5, metal: 0.4, age: 0.4 }) } m.box(x, y, 0, 0.16, 0.26, 7.6, '') }
    m.look({ col: 0xa4583a, rough: 0.8, age: 0.4 }); for (let i = 0; i < 14; i++) m.box(13, y + 0.26, -3.6 + i * 7.2 / 13, 15, 0.12, 0.07, '') })
  if (!near) return; const y = G(ctx, SIGN.x, SIGN.z); m.push().move(SIGN.x, y, SIGN.z).turn(SIGN.h); m.look({ tex: near ? TEX.rust : 0, col: near ? undefined : 0x6b3a22, rough: 0.8, age: 0.4 }).box(0, -0.5, 0, 6.2, 3, 0.45); if (near) { m.look({ col: 0xf1e7d2, rough: 0.5, glow: 0.7 }); words(m, 'Windmills Craftworks', 0, 1.55, 0.24, 0.4, { mid: true, d: 0.04, w: 0.17 }); words(m, 'Oota', 0, 0.75, 0.24, 0.45, { mid: true, d: 0.04, w: 0.17 }) } m.pop() }
export const site: readonly Piece[] = [huts, gates, sheds, terrace, entrance]
/** World corners of a turned rectangle. */
export const rect = (x: number, z: number, w: number, d: number, h: number): P[] => { const a = h * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]) => [x + c * i * w / 2 - s * j * d / 2, z + s * i * w / 2 + c * j * d / 2]) }
