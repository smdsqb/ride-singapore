import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { boxSolid, type Flight } from './access'
import { frame, type Frame, type Site } from './line'
import { farBody } from './far'
import { arches, overhead, purlins, skin, tubes } from './roof'
import { backRail, ends, fittings, furniture, hall, hangings, slab, stairs, wells } from './platform'
import { cables, pierSmall } from './small'
import type { Spec } from './spec'
import { fascia, pierAt, piers, ribs, soffitLamps, spine } from './under'
import { gutter, side } from './walls'
/** One station: what is common comes from here, what is its own from its file. */
export type Draw = (S: Spec) => (m: Mesher) => void
export interface Station { site: Site; /** the ways down to the footpath, for lamps */ ways?: readonly Flight[]; spec(f: Frame): Spec; near: Draw[]; close: Draw[]; far: Draw[]; solids(S: Spec, s: Solids): void; /** places of drain pipes on both sides */ drains?: [number[], number[]] }
const both = (f: (S: Spec, k: number) => (m: Mesher) => void): Draw[] => [S => f(S, 1), S => f(S, -1)]
const kit = (T: Station): Draw[] => [
  S => piers(S, 0, 5), S => piers(S, 5, 12), spine, ...[0, 1, 2].flatMap(i => both((S, k) => ribs(S, k, i, 3))), ...both(fascia), soffitLamps, ...both(side), ...both((S, k) => gutter(S, k, T.drains?.[k > 0 ? 1 : 0])), hall, ...both(stairs),
  ...both(slab), ...both(backRail), ends, ...both(wells), ...[0, 1, 2, 3].map((i): Draw => S => arches(S, Math.floor((S.bays + 1) * i / 4), Math.floor((S.bays + 1) * (i + 1) / 4))), ...both(skin), ...both(purlins), tubes,
]
const kitClose: Draw[] = [fittings, hangings, furniture, overhead, pierSmall, cables]
const specs = new WeakMap<Frame, Spec>()
export const specOf = (T: Station, ctx: Pick<Ctx, 'ground' | 'params'>) => { const f = frame(T.site, ctx as Ctx); let S = specs.get(f); if (!S) specs.set(f, S = T.spec(f)); return S }
/** Pieces of a station for a landmark that stands at `at`. */
const parts = (T: Station, at: [number, number], d: readonly Draw[]): Part[] => d.map(g => (m, ctx, y) => { const S = specOf(T, ctx); S.f.draw(m, at, y, () => g(S)(m)) })
const solid = (T: Station, s: Solids, ctx: Ctx) => { const S = specOf(T, ctx); for (const p of pierAt(S)) boxSolid(S, s, 1, p - 1.68, p + 1.68, -1.23, 1.23, S.f.y(p, -10)); T.solids(S, s) }
export const near = (T: Station) => [...kit(T), ...T.near], close = (T: Station) => [...kitClose, ...T.close]
export function landmark(T: Station): Landmark {
  const { a, b } = T.site, at: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = parts(T, at, near(T)), c = parts(T, at, close(T)), f = parts(T, at, [farBody, ...T.far])
  return { id: T.site.id, name: T.site.name, at, r: 95, reach: 450, closeReach: 60, far(m, ctx, y) { for (const p of f) p(m, ctx, y) }, near: n[0], parts: n.slice(1), close: c[0], closeParts: c.slice(1), solids(s, ctx) { solid(T, s, ctx) } }
}
/** All stations as one landmark, for tools/accuracy.mjs and as the folder's default. */
export function together(id: string, name: string, all: readonly Station[]): Landmark {
  const xs = all.flatMap(t => [t.site.a[0], t.site.b[0]]), zs = all.flatMap(t => [t.site.a[1], t.site.b[1]]), at: [number, number] = [Math.round((Math.min(...xs) + Math.max(...xs)) / 2), Math.round((Math.min(...zs) + Math.max(...zs)) / 2)], r = Math.ceil(Math.max(...xs.map((x, i) => Math.hypot(x - at[0], zs[i] - at[1])))) + 50
  const n = all.flatMap(t => parts(t, at, near(t))), c = all.flatMap(t => parts(t, at, close(t))), f = all.flatMap(t => parts(t, at, [farBody, ...t.far]))
  return { id, name, at, r, far(m, ctx, y) { for (const p of f) p(m, ctx, y) }, near: n[0], parts: n.slice(1), close: c[0], closeParts: c.slice(1), solids(s, ctx) { for (const t of all) solid(t, s, ctx) } }
}
