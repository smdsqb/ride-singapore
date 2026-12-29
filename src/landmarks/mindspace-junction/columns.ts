import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { bush } from './leaves'
import { COL, disc, ground, planks, rnd, trees, world, type P, type Part, type Tree } from './site'
/** Steel trees: a trunk of 0.5 m that splits at half height into four straight branches. */
const FORK = 0.45, SPREAD = 1.12
/** On the road islands of the N circle the foot stands in a round planter of beige stone with red-leaved shrubs (dossier, section 8). At the S circle the medians have stone walls of their own, drawn by the Mindspace landmark. */
export const planted = (t: Tree) => t.run === 'ringN' && [95, 197].includes(t.s)
/** Trunks that go straight into bed or paving: photos 94522 and 28923. */
const bare = (t: Tree) => t.run === 'ringS' && [7.25, 36, 66, 90, 130.3, 305].includes(t.s) || t.run === 'link'
export const tree = (m: Mesher, t: Tree, y0: number, fine: number) => {
  const h = t.top - y0, yf = y0 + h * FORK, trunk = fine > 1 ? 8 : 6, arm = fine > 1 ? 6 : 4
  m.look({ col: COL.trunk, rough: 0.36, age: 0.25 }); m.bar([t.x, y0 - 0.3, t.z], [t.x, yf + 0.35, t.z], 0.25, 0.25, trunk)
  for (let i = 0; i < 4; i++) { const a = (t.turn + 45 + i * 90) * Math.PI / 180, x = Math.sin(a), z = -Math.cos(a); m.bar([t.x + x * 0.1, yf - 0.1, t.z + z * 0.1], [t.x + x * SPREAD, t.top + 0.05, t.z + z * SPREAD], 0.165, 0.155, arm) }
}
/** From afar a tree is a trunk of two sheets and four arms of one sheet each. */
const farTree = (m: Mesher, t: Tree, y0: number) => {
  const yf = y0 + (t.top - y0) * FORK, strip = (a: V3, b: V3, x: number, z: number) => m.quad([a[0] - x, a[1], a[2] - z], [a[0] + x, a[1], a[2] + z], [b[0] + x, b[1], b[2] + z], [b[0] - x, b[1], b[2] - z], 0, 0, 0.3, 1)
  strip([t.x, y0, t.z], [t.x, yf, t.z], 0.25, 0); strip([t.x, y0, t.z], [t.x, yf, t.z], 0, 0.25); for (let i = 0; i < 4; i++) { const a = (t.turn + 45 + i * 90) * Math.PI / 180, x = Math.sin(a), z = -Math.cos(a); strip([t.x, yf - 0.1, t.z], [t.x + x * SPREAD, t.top, t.z + z * SPREAD], i % 2 ? 0.15 : 0.1, i % 2 ? 0.1 : 0.15) }
}
/** Weld collar at the fork, only near the S circle. */
export const collars: Part = (m, ctx, y) => { world(m, y); const g = ground(ctx); m.look({ col: 0x3f2a22, rough: 0.6 }); for (const t of trees()) { if (t.run !== 'ringS') continue; const y0 = g(t.x, t.z); m.lathe(t.x, y0 + (t.top - y0) * FORK - 0.06, t.z, [[0.25, 0], [0.268, 0.01], [0.268, 0.05], [0.25, 0.06]], 10)
  if (!bare(t) || t.s === 15) continue; const h = g(t.x, t.z); m.look({ col: 0x4a3028, rough: 0.55, age: 0.5 }).lathe(t.x, h, t.z, [[0.4, 0.02], [0.4, 0.045], [0.26, 0.05]], 11); m.look({ col: 0x6d655e, rough: 0.5, metal: 0.5 }); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.2, x = t.x + 0.335 * Math.sin(a), z = t.z + 0.335 * Math.cos(a); m.lathe(x, h + 0.045, z, [[0.026, 0], [0.022, 0.034], [0, 0.036]], 5) } }
  m.pop() }
const potted = (m: Mesher, x: number, z: number, y: number) => { for (let i = 0; i < 5; i++) { const a = i * 1.257 + x, r = 0.68; bush(m, x + r * Math.sin(a), y + 0.55, z + r * Math.cos(a), 0.4, 0.5 + 0.2 * rnd(i + x), i % 3 ? 0x7a2f2c : 0x4f6a2a, 5) } }
/** The planting of the round planters once more, for the leaves; only the N ring has planters. */
export const planters: Part = (m, ctx, y) => { world(m, y); const g = ground(ctx); for (const t of trees()) if (planted(t)) potted(m, t.x, t.z, g(t.x, t.z)); m.pop() }
export const planter = (m: Mesher, x: number, z: number, y: number) => {
  m.look({ tex: TEX.granite_clad, col: COL.beige, rough: 0.7 }).lathe(x, y - 0.2, z, [[1.15, 0], [1.15, 0.8], [1.22, 0.8], [1.22, 0.92], [1, 0.92]], 12); m.look({ tex: TEX.soil_red, col: 0x5a4030 }).cap(disc(x, z, 1.02, 10), y + 0.6)
  potted(m, x, z, y)
}
export const columns = (run: readonly string[]): Part => (m, ctx, y) => {
  world(m, y); const g = ground(ctx)
  for (const t of trees()) { if (!run.includes(t.run)) continue; const y0 = g(t.x, t.z), ring = t.run.startsWith('ring'); tree(m, t, y0, ring ? 2 : 1); if (planted(t)) planter(m, t.x, t.z, y0); else if (t.run === 'ringS' && t.s === 15) m.look({ tex: TEX.granite_clad, col: COL.granite, rough: 0.5 }).lathe(t.x, y0 - 0.2, t.z, [[0.62, 0], [0.62, 0.34], [0.25, 0.36]], 14); else if (!bare(t)) m.look({ tex: TEX.granite_clad, col: ring ? COL.granite : 0x8d877c, rough: 0.6 }).lathe(t.x, y0 - 0.2, t.z, ring ? [[0.42, 0], [0.42, 0.66], [0.25, 0.66]] : [[0.42, 0], [0.42, 0.55], [0.25, 0.55]], ring ? 12 : 7) }
  m.pop()
}
/** Square posts clad in brown planks under platform and landing: solved on photo 94522, +-1 m. */
export const POSTS: readonly (readonly [number, number, number?])[] = [[-385, -280.9], [-383.2, -279.55], [-381.9, -279.05], [-377.4, -284.6], [-380, -281.8], [-355.8, -260], [-356.6, -256], [-315.2, -431.6, 27.1]]
export const posts: Part = (m, ctx, y) => { world(m, y); const g = ground(ctx); m.look({ tex: TEX.plywood, col: COL.cladLow, rough: 0.62, age: 0.3 }); for (const [x, z, t] of POSTS) { m.push().move(x, 0, z).turn(35); planks(m, 0, 0, 0.65, 0.65, g(x, z) - 0.2, t ?? 35.1); m.pop() }; m.pop() }
/** Thin drain pipe beside the trees on the medians: photos 28923, 20568, 94522. */
export const pipes: Part = (m, ctx, y) => { world(m, y); const g = ground(ctx); m.look({ col: 0x4a2f26, rough: 0.5 }); for (const t of trees()) if (t.run === 'ringS' && [36, 130.3, 305].includes(t.s)) { const x = t.x + 0.5, z = t.z + 0.25; m.bar([x, g(x, z), z], [x, t.top, z], 0.075, 0.075, 5) } m.pop() }
export const farColumns = (m: Mesher, ctx: Ctx, y: number) => { world(m, y); const g = ground(ctx); m.look({ tex: PATTERN.bars, pitch: 1.8, fill: 1, col: COL.trunk, rough: 0.5 }, BUCKET.CUT); for (const t of trees()) farTree(m, t, g(t.x, t.z)); m.pop() }
export const columnSolids = (s: Solids, ctx: Ctx) => { const g = ground(ctx); for (const t of trees()) { const y0 = g(t.x, t.z); if (planted(t)) s.addCircle(t.x, t.z, 1.2, y0 - 1, y0 + 0.75); s.addCircle(t.x, t.z, bare(t) ? 0.27 : 0.43, y0 - 1, t.top) } for (const [x, z, t] of POSTS) s.addCircle(x, z, 0.45, g(x, z) - 1, t ?? 35) }
