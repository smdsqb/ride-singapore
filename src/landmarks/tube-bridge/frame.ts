// The frame of the bridge and everything that was measured. All parts are drawn in one frame: x = s, metres to the south-east of the deck line; y = height
// in the world; z = -a, a = metres along the deck from its south end. Dossier: docs/research/landmarks/tube-bridge.md
import type { Look, Mesher, V3 } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
export const AT: [number, number] = [184.96, 467.02]
/** The walking surfaces as they stand in public/world/decks.json. The game's own list is read first, so that a new bake of the ground is followed. */
const DECK: V3[] = [[173.78, 36.699, 481.46], [196.14, 36.733, 452.58]], STAIRS: V3[][] = [[[174.92, 36.699, 482.45], [183.29, 30.264, 489.72]], [[197.27, 36.733, 453.56], [205.72, 30.245, 460.9]]]
/** Rings along the deck, metres from its south end; the tube between them is round. */
export const RING = { s: 2.4, m: 19.1 }, R = 1.82, CY = 37.78, /** outer radius of a ring rib */ RO = 2.11
/** Level of the billboards. */
export const BOARD = { lo: 40.42, hi: 44.72, out: 0.45, thick: 0.13 }
/** Rings of a stair tube: metres from the deck line, level of the middle, half width, half height (both to the outer edge), lean of the ring in degrees; the plate of the ring stands DEPTH out of the sheets. */
export const HEAD = [3.55, 36.65, 2.46, 3.1, 18] as const, MID = [11.2, 32.8, 2.48, 2.87, 14] as const, MOUTH = [19.1, 30.6, 2.1, 2.75, 11] as const
export const DEPTH = { head: 0.34, mid: 0.37, mouth: 0.14 }
export type P2 = readonly [number, number]
/** A cross-section of a tube: middle, unit vector to the side, unit vector up in the ring, half width, half height. */
export interface St { c: V3; r: V3; u: V3; w: number; h: number; /** below its middle the sides go straight down, as on the lower stair tube */ leg?: boolean }
export interface Stair {
  /** -1 south, 1 north */ e: -1 | 1; /** place t metres down the stair, r metres towards the road */ p: (t: number, r: number, y: number) => V3; /** the same in the world */ w: (t: number, r: number) => P2
  /** course of the walking surface: metres from the deck line, level */ way: P2[]; top: P2; foot: P2; /** ground at the mouth and beside the stair */ g: (t: number, r: number) => number; /** direction down the stair and to the road, in the frame */ d: V3; out: V3; heading: number
  head: St; mid: St; mouth: St
}
export interface Frame { len: number; n: number; floor: (a: number) => number; ground: (a: number, s: number) => number; world: (a: number, s: number) => P2; stairs: [Stair, Stair]; draw: (m: Mesher, y0: number, f: () => void) => void }
const made = new WeakMap<object, Frame>(), hyp = Math.hypot
export function frame(ctx: Pick<Ctx, 'ground'>): Frame {
  const G = ctx.ground as Ctx['ground'], old = made.get(G); if (old) return old
  const near = (p: V3, q: V3) => hyp(p[0] - q[0], p[2] - q[2]), foot = (G.decks ?? []).filter(d => d.kind === 'foot' && near(d.pts[0], AT_()) < 40).map(d => d.pts as V3[])
  const dk = foot.find(p => near(p[0], DECK[0]) < 6 && near(p[p.length - 1], DECK[1]) < 6) ?? DECK, S = dk[0], N = dk[dk.length - 1], len = near(S, N), ux = (N[0] - S[0]) / len, uz = (N[2] - S[2]) / len, vx = -uz, vz = ux // v: 90 degrees clockwise of u, the south-east side
  const world = (a: number, s: number): P2 => [S[0] + ux * a + vx * s, S[2] + uz * a + vz * s], ground = (a: number, s: number) => { const [x, z] = world(a, s); return G.base(x, z) }
  const cum: P2[] = dk.map(p => [(p[0] - S[0]) * ux + (p[2] - S[2]) * uz, p[1]])
  const stair = (e: -1 | 1): Stair => {
    const o = e < 0 ? S : N, a0 = e < 0 ? 0 : len, run = foot.find(p => p !== dk && near(p[0], o) < 4 && p[0][1] - p[p.length - 1][1] > 3) ?? foot.map(p => [...p].reverse()).find(p => near(p[0], o) < 4 && p[0][1] - p[p.length - 1][1] > 3) ?? STAIRS[e < 0 ? 0 : 1]
    const q = run[run.length - 1], l = near(run[0], q), dx = (q[0] - run[0][0]) / l, dz = (q[2] - run[0][2]) / l, ds = dx * vx + dz * vz, da = dx * ux + dz * uz, way = run.map((p): P2 => [(p[0] - o[0]) * dx + (p[2] - o[2]) * dz, p[1]])
    // To the road: square to the stair, on the side of the deck.
    const rs = da * e, ra = -ds * e, p = (t: number, r: number, y: number): V3 => [t * ds + r * rs, y, -(a0 + t * da + r * ra)], w = (t: number, r: number): P2 => world(a0 + t * da + r * ra, t * ds + r * rs)
    const d: V3 = [ds, 0, -da], out: V3 = [rs, 0, -ra], st = ([t, y, hw, hh, lean]: readonly [number, number, number, number, number], out0: number): St => { const k = lean * Math.PI / 180, s = Math.sin(k), c = Math.cos(k); return { c: p(t, 0, y), r: out, u: [d[0] * s, c, d[2] * s], w: hw - out0, h: hh - out0 } }
    return { e, p, w, way, top: way[0], foot: way[way.length - 1], g: (t, r) => G.base(...w(t, r)), d, out, heading: Math.atan2(ds, da) * 180 / Math.PI, head: st(HEAD, DEPTH.head), mid: st(MID, DEPTH.mid), mouth: st(MOUTH, DEPTH.mouth) }
  }
  const F: Frame = {
    len, n: len - RING.s, floor: a => { let i = 0; while (i < cum.length - 2 && a > cum[i + 1][0]) i++; const [p, q] = [cum[i], cum[i + 1]], t = Math.max(0, Math.min(1, (a - p[0]) / (q[0] - p[0]))); return p[1] + (q[1] - p[1]) * t }, ground, world, stairs: [stair(-1), stair(1)],
    draw: (m, y0, f) => { m.push().move(S[0] - AT[0], -y0, S[2] - AT[1]).turn(Math.atan2(ux, -uz) * 180 / Math.PI); try { f() } finally { m.pop() } },
  }
  made.set(G, F); return F
}
const AT_ = (): V3 => [AT[0], 0, AT[1]]
/** Ring of the deck tube. */
export const deckSt = (a: number, w = R, h = R): St => ({ c: [0, CY, -a], r: [1, 0, 0], u: [0, 1, 0], w, h })
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
export const blend = (a: St, b: St, t: number): St => { const u = mix(a.u, b.u, t), r = mix(a.r, b.r, t), n = (v: V3): V3 => { const l = hyp(...v); return [v[0] / l, v[1] / l, v[2] / l] }; return { c: mix(a.c, b.c, t), r: n(r), u: n(u), w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t, leg: b.leg } }
/** Landing at one end of the deck: the tube goes round a corner of a rounded square from the ring over the kerb to the head of the stair. k = 0 at the ring, 1 at the head. */
export function elbow(F: Frame, e: -1 | 1): (k: number) => St {
  const T = F.stairs[e < 0 ? 0 : 1], a1 = e < 0 ? RING.s : F.n, s1 = 0.2 + R, IN = 0.2, OS = 0.2 + 2 * R, OA = 4.46, n = 3.6
  const at = (f: number): St => { const c = Math.cos(f), s = Math.sin(f), r = (Math.abs(c / OS) ** n + Math.abs(s / OA) ** n) ** (-1 / n), q = f / (Math.PI / 2), mid = (IN + r) / 2, d: V3 = [-c, 0, -s * e], y = CY - 0.45 * q * q, lean = 10 * q * Math.PI / 180, dn: V3 = [s, 0, -c * e]; return { c: [s1 + d[0] * mid, y, -a1 + d[2] * mid], r: d, u: [dn[0] * Math.sin(lean), Math.cos(lean), dn[2] * Math.sin(lean)], w: (r - IN) / 2, h: R + 0.72 * q * q } }
  const end: St = { ...T.head, r: [-T.out[0], 0, -T.out[2]] }, B = 0.86
  return k => k <= B ? at(k / B * Math.PI / 2) : blend(at(Math.PI / 2), end, (k - B) / (1 - B))
}
// ---- looks ----
// The steel is blue-grey: light in the sun of November 2020, deep blue in the shade and in May 2019. The sheets are blue seen through, dusty grey from outside; the lattice is a light net on them (pipes about four times as bright).
// Calibrated on 25 December 2026: patches of kv3277305_145 against the same patches of the game's own picture v145 of 24 December, road, paving and pier as the measure of exposure.
export const LOOK = {
  steel: { col: 0x748f96, rough: 0.5, metal: 0.05, age: 0.75 }, pipe: { col: 0x9eaeb0, rough: 0.5, metal: 0.05, age: 0.5 }, deep: { col: 0x3f6076, rough: 0.55, metal: 0.05, age: 0.6 }, rail: { col: 0x2c4a63, rough: 0.5, metal: 0.05, age: 0.5 }, fascia: { col: 0x84908f, rough: 0.6, metal: 0.05, age: 0.8 },
  sheet: { col: 0x5e656e, rough: 0.42, age: 0.8 }, blue: { col: 0x3068a4, rough: 0.5, age: 0.3, glow: 0.03 }, dim: { col: 0x27507f, rough: 0.6, age: 0.5 }, panel: { col: 0x5f5f5c, rough: 0.6, age: 0.8 }, belly: { tex: TEX.corrugated, col: 0x505350, rough: 0.6, age: 0.7 }, dark: { col: 0x20262b, rough: 0.8, age: 0.5 },
  rib: { col: 0xa3adb0, rough: 0.55, age: 0.6 }, rust: { tex: TEX.rust, col: 0x8f4f2c, rough: 0.9, age: 0.8 }, edge: { col: 0x9d978a, rough: 0.7, age: 0.9 }, stone: { tex: TEX.granite_clad, col: 0xcdbfa2, rough: 0.8, age: 0.6 }, concrete: { tex: TEX.concrete, col: 0xa5a096, age: 0.8 }, floor: { tex: TEX.ceramic_tile, col: 0xa8a297, rough: 0.6, age: 0.6 },
  white: { tex: TEX.kerb_paint, col: 0xdeddd3, rough: 0.8, age: 0.7 }, green: { tex: TEX.kerb_paint, col: 0x24402f, rough: 0.8, age: 0.7 }, black: { col: 0x17191b, rough: 0.7, age: 0.4 }, chrome: { col: 0xb9bdbe, rough: 0.28, metal: 0.9, age: 0.2 },
} satisfies Record<string, Look>
