import { BUCKET, type Mesher, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { crane, hoarding } from '../mindspace/kit'
import { block, face, mode, on, type P, rnd } from './frame'
/**
 * The building site between Galaxy, the pale tower, the rotary and the flyover, October 2026: sheet hoarding, two bare frames under green nets, yellow tower cranes, orange silos.
 * Feet of frames, cranes and hoarding come from two solved aerial cameras; along the rotary road the hoarding is set 1.5 m behind the footpath of our ground, up to 20 m inside the solved line.
 * Our ground has no pit here, so the frames start at street level and show the 7 storeys that the street survey counts above the hoarding.
 * guess: storey height, 6 storeys for the second frame, which bays carry nets, tops of cranes 2 and 3 (they stood at 65 when the frames were still in the pit), jib directions, place of the silos.
 */
export const FRAMES: readonly { ring: readonly P[]; n: number; y: number }[] = [{ ring: [[-662, 36], [-634, -13], [-647, -54], [-712, -21]], n: 7, y: 36.2 }, { ring: [[-625, -26], [-584, -28], [-606, -75], [-636, -60]], n: 6, y: 36.4 }]
export const CRANES = [{ x: -636.3, z: 130.1, top: 70.9, h: 35, jib: 45 }, { x: -614.5, z: -14, top: 78, h: 250, jib: 48 }, { x: -641.5, z: -66.5, top: 80, h: 160, jib: 50 }] as const
/** White along the rotary road, grey along the flyover and Dallas Road. */
export const SHEETS: readonly { p: readonly P[]; tall: number; col: number }[] = [
  { p: [[-729, 4], [-721, -11], [-701.8, -28.6], [-678, -49], [-656.7, -69], [-645.2, -80], [-632.7, -92.5], [-618, -105], [-600, -126], [-580.2, -118.5], [-561.8, -110.5], [-546, -98.5]], tall: 6.4, col: 0xdfe1df },
  { p: [[-546, -98.5], [-503.5, -62.2], [-464.1, -28], [-431, 9], [-430, 17], [-496, 100.5], [-530.7, 129.7], [-575.8, 180], [-611.4, 221]], tall: 5.5, col: 0xa9adae },
]
const FL = 3.9, NET = { tex: PATTERN.net, col: 0x2a6a58, pitch: 0.05, fill: 0.55, rough: 0.9 }, CONC = { tex: TEX.concrete, col: 0xaaa79f, rough: 0.9, age: 0.55 }
export const bare = (i: number) => (m: Mesher, ctx: Ctx) => {
  const f = FRAMES[i], near = mode.near, top = f.y + f.n * FL
  f.ring.forEach((a, s) => on(m, a, f.ring[(s + 1) % 4], l => {
    const lo = Math.min(ctx.ground.base(a[0], a[1]), f.y) - 3, bays = Math.round(l / 7.6), w = l / bays
    if (!near) { m.look({ col: 0x56705f, rough: 0.9 }); face(m, 0, l, lo, top, 0); m.look({ col: 0xaaa79f, rough: 0.9 }); for (let k = 1; k <= f.n; k++) face(m, 0, l, f.y + k * FL - 0.35, f.y + k * FL + 0.2, 0.12); return }
    m.look({ col: 0x34332f, rough: 0.95 }); face(m, 3, l - 3, lo, top - 0.3, -6)
    m.look(CONC); for (let k = 1; k <= f.n; k++) { const y = f.y + k * FL; block(m, 0, l, -6, 0.1, y - 0.22, y, k === f.n ? 'newt' : 'new'); face(m, 0, l, y - 0.55, y - 0.22, -0.25) }
    for (let b = 0; b <= bays; b++) { const x = Math.min(l - 0.35, Math.max(0.35, b * w)); block(m, x - 0.3, x + 0.3, -0.75, -0.1, lo, top + (rnd(b + s * 7) < 0.6 ? 1.3 : -0.05), 'n') }
    for (let k = 0; k < f.n; k++) for (let b = 0; b < bays; b++) { const r = rnd(k * 9.7 + b * 3.1 + s * 17 + i), y = f.y + k * FL
      if (r < 0.62) { m.look(NET, BUCKET.CUT); face(m, b * w, (b + 1) * w, y - 0.1, y + FL - 0.1, 0.22) } else if (r < 0.74) { m.look({ tex: TEX.concrete, col: 0x9d958a, rough: 0.95, age: 0.4 }); face(m, b * w + 0.3, (b + 1) * w - 0.3, y, y + FL - 0.55, -0.4) }
      else if (r < 0.9) { m.look({ col: 0xb08a3a, rough: 0.7, metal: 0.2 }); for (const h of [0.55, 1.05]) face(m, b * w, (b + 1) * w, y + h, y + h + 0.05, 0.02) } }
    // scaffold and starter bars above the last slab
    m.look({ tex: PATTERN.mesh, col: 0x8b6b4a, pitch: 1.1, fill: 0.07, rough: 0.7 }, BUCKET.CUT); face(m, 0, l, top, top + 1.9, -0.3)
  }))
  m.look(CONC).cap(f.ring, top)
}
export const cranes = (i: number) => (m: Mesher, ctx: Ctx) => { const c = CRANES[i]; crane(m, mode.near, c.x, c.z, ctx.ground.base(c.x, c.z) - 0.3, c.top, c.h, c.jib, 0xd9a52a) }
export const sheets = (i: number) => (m: Mesher, ctx: Ctx) => { const s = SHEETS[i]; hoarding(m, mode.near, s.p, (x, z) => ctx.ground.base(x, z), s.tall, s.col) }
/**
 * Red formwork deck and grey slab beside Dallas Road, one storey over our ground (in the pictures they lie in the pit, tops at y 17 to 19), rebar standing in rows; it stands where the height raster made six sheds and houses of
 * the machines, which therefore go (ids.ts). Long blue-white shed behind it. guess: rows of rebar, place moved up to 12 m towards the road.
 */
export const DECK: readonly P[] = [[-641.6, 170.3], [-602.8, 205.4], [-573.8, 172], [-612.6, 136.9]], DECKY = 31.2
export const deck = (m: Mesher, ctx: Ctx) => { const near = mode.near; DECK.forEach((a, s) => on(m, a, DECK[(s + 1) % 4], l => { const lo = ctx.ground.base(a[0], a[1]) - 4; m.look({ col: 0x3b3833, rough: 0.95 }); face(m, near ? 2 : 0, near ? l - 2 : l, lo, DECKY, near ? -2 : 0); if (!near) return; m.look(CONC); block(m, 0, l, -0.8, 0, DECKY - 0.5, DECKY, 't'); for (let x = 0.4; x < l; x += (l - 0.8) / Math.round(l / 6.5)) block(m, x - 0.25, x + 0.25, -0.9, -0.2, lo, DECKY - 0.5, 'nbt') }))
  m.look({ tex: near ? TEX.plywood : 0, col: 0x8f3b30, rough: 0.85, age: 0.5 }).cap(DECK, DECKY); if (!near) return
  on(m, DECK[0], DECK[1], l => { m.look({ tex: TEX.concrete, col: 0x9b9990, rough: 0.9, age: 0.4 }); m.quad([l * 0.62, DECKY + 0.03, -1], [l - 1, DECKY + 0.03, -1], [l - 1, DECKY + 0.03, -30], [l * 0.62, DECKY + 0.03, -30]); m.look({ tex: PATTERN.bars, col: 0x7a4a32, pitch: 0.3, fill: 0.14, rough: 0.8 }, BUCKET.CUT); for (let z = -6; z > -42; z -= 7) face(m, 2, l - 2, DECKY, DECKY + 1.3, z) })
  const y = ctx.ground.base(-632, 15); m.look({ tex: TEX.corrugated, col: 0x9fb4c4, rough: 0.55, age: 0.5 }); m.push().move(-636, y, 82).turn(-42); m.box(0, -0.5, 0, 28, 3.4, 5.5, 'b'); m.pop() }
/** Two cement silos of the batching plant: orange, on four legs. */
export const SILOS: readonly P[] = [[-624, -84], [-617, -88]]
export const silos = (m: Mesher, ctx: Ctx) => { for (const [x, z] of SILOS) { const y = ctx.ground.base(x, z), n = mode.near ? 14 : 6; m.look({ col: 0xd8691f, rough: 0.55, metal: 0.2, age: 0.5 }).lathe(x, y + 3.2, z, [[0.35, 0], [1.6, 2], [1.6, 11], [0.9, 11.9], [0.02, 12]], n); if (!mode.near) continue
  m.look({ col: 0x6f7376, rough: 0.6, metal: 0.4 }); for (const a of [-1.2, 1.2]) for (const b of [-1.2, 1.2]) m.box(x + a, y - 0.5, z + b, 0.2, 6, 0.2, 'b'); m.bar([x + 1.75, y, z], [x + 1.75, y + 15.4, z], 0.06, 0.06, 4); for (const h of [6, 9, 12]) m.lathe(x, y + h, z, [[1.62, 0], [1.68, 0.06], [1.62, 0.12]], n) } }
