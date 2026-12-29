import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
/**
 * What stands in the glass of the ground floors, close to people on foot and riders: uprights and rails that stick out, and entrances with a dark metal portal, two leaves with long handles, a mat and a thin canopy.
 * guess: places and shapes; the photos show clear glass with uprights every 1.5 m behind the columns, the doors are hidden by trees and the pavilion.
 */
const FRAME = { col: 0x3a4146, rough: 0.45, metal: 0.4, age: 0.15 }, STEEL = { col: 0xc6cacb, rough: 0.3, metal: 0.7, age: 0.1 }
/** Uprights 14 cm deep from x0 to x1 and rails at the heights `at`, on the wall whose glass lies at z. */
export function uprights(m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, step: number, at: readonly number[], free: readonly number[] = []) {
  m.look(FRAME); const n = Math.max(1, Math.round((x1 - x0) / step)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; if (free.some(f => Math.abs(f - x) < 1.75)) continue; m.box(x, y0, z + 0.07, 0.07, y1 - y0, 0.14, 'nbt') } 
  let a = x0; for (const f of [...free].sort((p, q) => p - q).concat(x1 + 1.8)) { const b = Math.min(x1, f - 1.8); if (b > a + 0.1) for (const y of at) m.box((a + b) / 2, y, z + 0.05, b - a, 0.09, 0.1, 'newb'); a = Math.max(a, f + 1.8) } // rails stop at the entrances
}
/** Entrance 3.4 m wide around x; y is the floor, z the glass, `out` how far the canopy reaches before it. */
export function entrance(m: Mesher, x: number, y: number, z: number, out = 2.6, name?: () => void) {
  const w = 3.4, h = 2.9, q = (a: number, b: number, c: number, d: number, e: number) => m.quad([a, c, e], [b, c, e], [b, d, e], [a, d, e])
  m.look({ col: 0x17191b, rough: 0.7, age: 0 }); q(x - w / 2, x + w / 2, y - 0.3, y + h, z + 0.075); m.look(FRAME).box(x - w / 2, y - 0.3, z + 0.25, 0.22, h + 0.3, 0.5, 'nb').box(x + w / 2, y - 0.3, z + 0.25, 0.22, h + 0.3, 0.5, 'nb').box(x, y + h - 0.1, z + 0.25, w + 0.22, 0.45, 0.5, 'n')
  m.glass(0x5f7177, 0.3, 0.9, 7, { rooms: ROOMS.lobby, spandrel: 0, joints: 0 }); for (const s of [-1, 1]) q(x + (s < 0 ? -1.52 : 0.05), x + (s < 0 ? -0.05 : 1.52), y + 0.06, y + h - 0.16, z + 0.1)
  m.look(FRAME).box(x, y, z + 0.11, 0.08, h - 0.1, 0.06, 'nbt'); for (const s of [-1, 1]) m.box(x + s * 1.5, y, z + 0.11, 0.07, h - 0.1, 0.06, 'nbt').box(x + s * 0.78, y, z + 0.11, 1.4, 0.14, 0.06, 'nbew')
  m.look(STEEL); for (const s of [-0.2, 0.2]) m.bar([x + s, y + 0.75, z + 0.2], [x + s, y + 2.05, z + 0.2], 0.022, 0.022, 6)
  m.look({ col: 0xd9dad6, rough: 0.5, metal: 0.2, age: 0.25 }).box(x, y + h + 0.4, z + out / 2, w + 1.6, 0.16, out, 'n'); m.look({ col: 0xfff1d8, rough: 0.5, glow: 0.9, age: 0 }).box(x, y + h + 0.36, z + out * 0.6, w, 0.03, 0.1, 't'); m.look(STEEL); for (const s of [-1.9, 1.9]) m.bar([x + s, y + h + 1.7, z + 0.05], [x + s, y + h + 0.5, z + out - 0.3], 0.025, 0.025, 5)
  m.look({ tex: TEX.asphalt_fresh, col: 0x2c2d2e, rough: 0.95, age: 0.3 }).box(x, y - 0.1, z + 1.1, 2.6, 0.125, 1.5, 'b'); name?.()
}
