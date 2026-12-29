import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * My Home Bhooja. World metres and world heights; index.ts moves everything to the landmark's origin.
 * Heights, three witnesses that agree within 0.4 m (docs/research/landmarks/bhooja.md): the laser of 4 February 2021 has the roof deck at y 138.2; the owners' listing gives 3.2 m from
 * floor to floor; the frontal photo of the gateway puts the ground floor at y 22.8. That is 36 storeys, as published. In the panorama of August 2026 all seven crowns lie at one height.
 */
export const AT: [number, number] = [-640, 668], R = 212
export const G0 = 23, FH = 3.2, TOP = 36, DECK = 138.2, FRIEZE = 140.4, CROWN = 141.6
export const fl = (f: number) => G0 + f * FH
export type P = readonly [number, number]
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) }
// Paints: tones sampled on Perspective_view_of_My_Home_Bhooja.jpg (July 2024, overcast) and scaled to our wall colour. It shows a caramel cornice, grey-teal strips and russet bars; the owner's pictures
// 24 and 26 have them paler still, so all three are kept a step duller than the photo, and the rim of the parapet is white.
export const C = { wall: 0xd9cdb3, back: 0xcfc2a6, stone: 0xd0ba98, tan: 0xc6b293, rim: 0xe2dccf, ledge: 0xc4ae8d, brown: 0x62453a, blue: 0x6d797a, recess: 0xa3998a, deck: 0xd6d2c8, slab: 0x77746e, dark: 0x2c2b2c, frame: 0xe6e7e6, glass: 0x8fa3ae, sheet: 0x4d6d80, white: 0xdedfdc, shade: 0xa79d8c } as const
export interface Tower { id: string; at: P; turn: number; plan: 'A' | 'B' | 'C' | 'D'; seed: number; /** which faces a rider sees: these get ledges as solids */ fine: string; /** big letters on the roof */ sign?: boolean }
/** Centres and angles fitted to the OpenStreetMap outlines, by the length of their edges; the four large ones are one plan, two of them turned by half a turn
 * and mirrored. 335 stands 8 m north of its outline on the map: drone panorama (-7.3 +- 2.1 m) and height raster (-10.1 m) agree, docs/research/towers-render.md. */
export const TOWERS: readonly Tower[] = [
  { id: 'w820206335', at: [-597.58, 560.74], turn: -8.7, plan: 'A', seed: 3, fine: 'EN', sign: true },
  { id: 'w820206337', at: [-689.44, 578.67], turn: 170.87, plan: 'D', seed: 17, fine: 'ES' },
  { id: 'w820206334', at: [-578.44, 669.63], turn: -8.98, plan: 'B', seed: 31, fine: 'E' },
  { id: 'w820206336', at: [-679.65, 684.8], turn: -8.94, plan: 'B', seed: 43, fine: 'W' },
  { id: 'w820206339', at: [-566.06, 768.65], turn: -8.71, plan: 'A', seed: 59, fine: 'ES' },
  { id: 'w820206338', at: [-659.63, 783.62], turn: 170.94, plan: 'D', seed: 71, fine: 'EN', sign: true },
  { id: 'w820206332', at: [-610.51, 828.73], turn: -7.45, plan: 'C', seed: 83, fine: 'SE' },
]
/** A point of a tower's own plan (u to its east, w to its south) in the world. */
export const out = (t: Tower, u: number, w: number): P => { const a = t.turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [t.at[0] + u * c - w * s, t.at[1] + u * s + w * c] }
export const world = (f: (m: Mesher, ctx: Ctx) => void) => (m: Mesher, ctx: Ctx, y: number) => { m.push().move(-AT[0], -y, -AT[1]); f(m, ctx); m.pop() }
/** Frame of a wall from a to b: x runs along it, seen from outside from left to right, z comes out of it. */
export const along = (m: Mesher, a: P, b: P, f: (length: number) => void) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); m.push().move(a[0], 0, a[1]).turn(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI); f(L); m.pop() }
/** The outline pushed outwards by d, with mitred corners. The ring runs as in plans.ts: outside is to the right of x in along(). */
export function grow(p: readonly P[], d: number): P[] {
  const n = p.length, o: P[] = []
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), n1: P = [-(b[1] - a[1]) / l1, (b[0] - a[0]) / l1], n2: P = [-(c[1] - b[1]) / l2, (c[0] - b[0]) / l2]
    const k = d / Math.max(0.3, 1 + n1[0] * n2[0] + n1[1] * n2[1]); o.push([b[0] + (n1[0] + n2[0]) * k, b[1] + (n1[1] + n2[1]) * k])
  } return o
}
