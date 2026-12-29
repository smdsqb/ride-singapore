import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import * as bank from './bank'
import * as gate from './gate'
import { level, type P, walk } from './kit'
import { FRAME } from './lake'
import * as north from './north'
import * as pen from './peninsula'
import * as pier from './pier'
import * as west from './west'
/**
 * Lamps of the lake for the shared lamp map: the white garden lamps of the north and west shore, the tall posts of the lake walk, the warm flood lights of the two
 * piers and the lights of the gate. Every one hangs where the model draws it. Night photos show about twelve lamps mirrored along the north shore and warm
 * light at both piers. guess: how bright each one is.
 */
export function lamps(g: Ground): Lamp[] {
  const out: Lamp[] = [], cool = [0.94, 0.97, 1] as const, warm = [1, 0.76, 0.45] as const, at = (p: P, h: number, q: number, rgb: readonly [number, number, number] = cool, more: Partial<Lamp> = {}) => { out.push({ x: p[0], z: p[1], y: g.base(p[0], p[1]) + h, h, p: q, rgb, ...more }) }
  for (const p of north.lampSpots(g)) at(p, 4.4, 0.6); for (const p of pen.LAMPS) at(p, 3.9, 0.5); for (const p of pen.POSTS) at(p, 6.7, 0.7)
  for (const [x, z, h] of west.lampSpots()) { const a = h * Math.PI / 180; at([x + Math.sin(a) * 1.7, z - Math.cos(a) * 1.7], 7.2, 0.75) }
  at([bank.MAST[0] + 6, bank.MAST[1] - 2], 16, 0.8, warm); at([pier.MAST[0] - 4, pier.MAST[1] - 3], 15, 0.8, warm); at([844, 654], 10.6, 0.9, warm); { const S = pier.SHED; for (const [x, z] of walk([[S.x - 1.2, S.z + 7], [S.x + 1.2, S.z - 7]], 7)) at([x, z], 2.8, 0.55, warm) }
  const W = gate.W; for (const x of [-2.6, 2.6]) at(W(x, -1.7), 5.9, 0.7, warm); for (const x of [-16.9, -12.5, -6.6, 7.6]) at(W(x, 0.9), 2.9, 0.35, warm, { along: gate.LOOK * Math.PI / 180 + Math.PI / 2, long: 2 }); for (const p of [W(-8, -8), W(8, -10), W(2, -15)]) at(p, 4.1, 0.5)
  void FRAME; void level; return out
}
