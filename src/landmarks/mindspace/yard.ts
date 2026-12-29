// What stands between the blocks: the fenced pit of Building 18, the gates of the blocks with cabins and blue number totems, finger post, Google stone.
import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { words } from '../../build/letters'
import { cabin, crane, fingers, gate, grow, hoarding, order, totem, type P } from './kit'
import { G, PIT, PIT_Y, type Draw } from './site'
/** The white sheets round the pit, 1.5 m outside its edge. */
export const FENCE: readonly P[] = grow(order(PIT), 1.5)
/**
 * Gates in the mouths of the service lanes: middle of the lane and its width from the ground raster, h looks out to the inner road, `cabin` metres to the right hand of somebody
 * who drives in (negative: left). Kind of gate, piers, lamps and that each block has one: dossier; guess: which mouth has a gate, a cabin, and that all stand open by day.
 */
export const GATES: readonly { no: string; x: number; z: number; h: number; w: number; cabin?: number; totem?: P }[] = [
  { no: '6', x: -488.1, z: -332.9, h: 202, w: 4.2, cabin: -4.6, totem: [-485.4, -321.6] },
  { no: '6', x: -361.9, z: -319.4, h: 118, w: 4.2 },
  { no: '5', x: -352.9, z: -339.2, h: 120, w: 4.2, cabin: -4.4, totem: [-348.2, -332] },
  { no: '5', x: -309.7, z: -407.6, h: 130, w: 4.2 },
  { no: '9', x: -233.8, z: -416.9, h: 8, w: 5, totem: [-229.6, -416.4] },
  { no: '9', x: -191.3, z: -404.8, h: 5, w: 4.2, cabin: -4.6 },
  { no: '4', x: -337, z: -521.4, h: 90, w: 4.2, cabin: 4.4, totem: [-332.9, -515.6] }, // seen: black gate, stone piers, dish lamps
  { no: '4', x: -337.8, z: -546.2, h: 100, w: 4.2 },
  { no: '2A', x: -264, z: -650, h: 135, w: 4.2, totem: [-262.4, -654.6] },
  { no: '2B', x: -361.6, z: -685.8, h: 185, w: 4.4, cabin: 4.6, totem: [-358.4, -689.2] },
]
/** Totem of the vanished Building 7 with the finger post over it, behind the kerb of the SE arm just outside the ring (photos 13352 and 20568, Nov 2025: seen under the ring between two of its columns; +-4 m). */
export const SEVEN: P = [-354, -230.8]
/** Bare white steel frame of a guard cabin beside the ring's column, same photos; +-3 m. guess: still there in December 2026. */
export const FRAME: P = [-363.6, -241.8]
/** "Google" stone at the N circle, by the NW corner of 9: brown and pink stone, about 4 x 2 m. */
export const GOOGLE = { at: [-262.5, -411] as P, h: 318 }
export const right = (h: number, d: number): P => { const r = h * Math.PI / 180; return [Math.cos(r + Math.PI) * d, Math.sin(r + Math.PI) * d] }
export const pit: Draw = (m, ctx, near) => {
  const g = G(ctx); hoarding(m, near, [...FENCE, FENCE[0]], g, 3.2, 0xe4e5e3); if (!near) return
  // Floor of the pit: first footings with starter bars, an excavator, a pile of soil. guess: how many and where.
  m.look({ tex: TEX.concrete, col: 0xb3aea4, rough: 0.95 }); for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { const x = -571 + i * 11, z = -290 + k * 18; if (i > 2 && k === 2) continue; m.look({ tex: TEX.concrete, col: 0xb3aea4, rough: 0.95 }).box(x, PIT_Y - 1, z, 3.2, 1.7, 3.2); const h = 0.6 + (i * 5 + k * 3) % 4 * 0.7; m.box(x, PIT_Y + 0.7, z, 0.9, h, 0.9); m.look({ tex: TEX.rust, col: 0x7a4a34, rough: 0.9 }); for (const a of [-0.3, 0.3]) for (const b of [-0.3, 0.3]) m.bar([x + a, PIT_Y + 0.7 + h, z + b], [x + a, PIT_Y + 2 + h, z + b], 0.03, 0.03, 3) }
  digger(m, -541, PIT_Y, -262, 235); crane(m, near, -566, -262, PIT_Y - 1, 78, 120, 45, 0xd8b23a) // crane: dossier (pit with hoarding and crane)
}
const gates = (a: number, b: number): Draw => (m, ctx, near) => {
  if (!near) return; const g = G(ctx); for (const s of GATES.slice(a, b)) { const y = g(s.x, s.z); gate(m, s.x, s.z, y, s.h, s.w, 1, g); if (s.cabin) { const [a, b] = right(s.h, s.cabin + Math.sign(s.cabin) * 0.4), r = s.h * Math.PI / 180, x = s.x + a - Math.sin(r) * 2.4, z = s.z + b + Math.cos(r) * 2.4; cabin(m, x, z, g(x, z), s.h, 2.4, 2) } if (s.totem) totem(m, s.totem[0], s.totem[1], g(...s.totem), s.h, s.no) }
}
export const gates1 = gates(0, 5), gates2 = gates(5, 10)
export const signs: Draw = (m, ctx, near) => {
  if (!near) return; const g = G(ctx); totem(m, SEVEN[0], SEVEN[1], g(...SEVEN), 312, '7'); fingers(m, SEVEN[0] - 0.75, SEVEN[1] + 0.75, g(...SEVEN), 312, ['Bldg. 10 to 20', 'Gate C', 'Bldg. 7'])
  { const [x, z] = FRAME, y = g(x, z); m.push().move(x, y, z).turn(312); m.look({ col: 0xdadcd8, rough: 0.55, age: 0.5 }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(a * 1.1, 0, b * 1.1, 0.14, 2.3, 0.14); for (const h of [0, 2.2]) for (const e of [-1, 1]) { m.box(0, h, e * 1.1, 2.34, 0.14, 0.14, ''); m.box(e * 1.1, h, 0, 0.14, 0.14, 2.34, '') } m.look({ tex: TEX.tarpaulin, col: 0x35a598, rough: 0.8 }).box(0.3, 0.14, -0.9, 1.2, 1.1, 0.35).box(-0.5, 0.14, 0.2, 0.9, 0.7, 0.9); m.look({ col: 0xe3b21c, rough: 0.6, age: 0.4 }).box(0.55, 0.14, 0.75, 0.75, 0.95, 0.06); m.pop() }
  const [x, z] = GOOGLE.at, y = g(x, z); m.push().move(x, y, z).turn(GOOGLE.h - 180); m.look({ tex: TEX.granite_clad, col: 0x8a5f52, rough: 0.5, age: 0.3 }).box(-0.5, -0.8, 0, 3, 2.8, 0.5); m.look({ tex: TEX.granite_clad, col: 0xc49a8e, rough: 0.5, age: 0.3 }).box(1.5, -0.8, 0.02, 1, 2.45, 0.6); m.look({ col: 0x6d6a66, rough: 0.8 }).box(0, -0.8, 0.1, 4.8, 0.95, 1.1); m.look({ col: 0xf2f2ef, rough: 0.45, glow: 0.6, age: 0.1 }); words(m, 'Google', -0.4, 1, 0.25, 0.52, { w: 0.17, d: 0.04, mid: true }); m.pop()
}
/** Yellow excavator, 7 m long with its arm down. */
function digger(m: Mesher, x: number, y: number, z: number, h: number) {
  const Y = { col: 0xe0a020, rough: 0.55, age: 0.5 }, D = { col: 0x2c2c2c, rough: 0.8, age: 0.5 }; m.push().move(x, y, z).turn(h); m.look(D); for (const e of [-1, 1]) m.box(e * 1.15, 0, 0, 0.6, 0.85, 3.8); m.look(Y).box(0, 0.95, 0.5, 2.6, 1.1, 2.9, ''); m.glass(0x5a6a6a, 0.4, 0, 3, { rooms: 5, spandrel: 0.05 }); for (const [a, b, c, d] of [[-1.25, -0.9, -0.35, -0.9], [-0.35, -0.9, -0.35, 0.4], [-0.35, 0.4, -1.25, 0.4], [-1.25, 0.4, -1.25, -0.9]] as const) m.quad([a, 1.6, b], [c, 1.6, d], [c, 2.95, d], [a, 2.95, b]).quad([c, 1.6, d], [a, 1.6, b], [a, 2.95, b], [c, 2.95, d]); m.look(Y).box(-0.8, 2.95, -0.25, 1, 0.1, 1.4, '')
  m.bar([0.4, 1.7, -0.8], [0.4, 4.4, -3.4], 0.24, 0.2, 4).bar([0.4, 4.4, -3.4], [0.4, 1.9, -5.6], 0.2, 0.16, 4); m.look(D).box(0.4, 0.9, -5.8, 1.1, 1, 0.9, ''); m.pop()
}
