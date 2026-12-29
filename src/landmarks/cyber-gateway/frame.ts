import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * Cyber Gateway is two twin buildings. Each has two long office slabs that lean towards one another over an open court; a gate wall closes either end.
 * Frame of a building: x = metres along the slabs, 0 at the outer face of its east gate, negative to the west; z = metres from the middle line of the court, + south, - north;
 * y = world height. All numbers were read off photos rectified with solved cameras (docs/research/landmarks/cyber-gateway.md); the laser pass of 4 February 2021 crosses both buildings.
 */
export type V = readonly [number, number, number]
export type P = readonly [number, number]
export const AT: [number, number] = [-740, -968]
/** Storey height (stair landings repeat every 4.27 m), roof deck, top of the parapet and of the gate walls. */
export const ST = 4.267, ROOF = 66.4, TOP = 67.75, DECK = 45.07
/** Lean of glass, court walls and gate openings, metres sideways for one metre of height. */
export const LEAN = 0.34
/** The slabs run at heading 107.95; local north is 17.95. */
export const TURN = 17.95
const EU: P = [0.30826, -0.9513], EV: P = [0.9513, 0.30826]
export interface Block { id: 'E' | 'W'; /** south-east corner, world */ o: P; /** width over the gate walls */ w: number; /** x of the outer faces of the gates */ x0: number; x1: number; /** level of the court floor */ floor: number; /** storeys above it */ n: number; /** gate whose beam stands 4 m back, towards the garden between the buildings */ back: 'east' | 'west' }
export const EAST: Block = { id: 'E', o: [-647.6, -905.1], w: 90.5, x0: 0, x1: -107.9, floor: 36.53, n: 7, back: 'west' }
export const WEST: Block = { id: 'W', o: [-767.1, -941.9], w: 93.2, x0: 1, x1: -107.7, floor: 40.8, n: 6, back: 'east' }
export const BLOCKS = [EAST, WEST]
export const half = (b: Block) => b.w / 2
/** World place of a point of a building's frame. */
export const world = (b: Block, x: number, z: number): P => [b.o[0] + EU[0] * (b.w / 2 - z) + EV[0] * x, b.o[1] + EU[1] * (b.w / 2 - z) + EV[1] * x]
/** Draws in a building's frame. */
export const inBlock = (m: Mesher, b: Block, f: () => void) => { const c = world(b, 0, 0); m.push().move(c[0], 0, c[1]).turn(TURN); f(); m.pop() }
/** Gate depth along x, and the lines of the section as distance from the middle, at height y. `h` is half the width of the building. */
export const DEEP = 4.6
export const glassZ = (h: number, y: number) => h - 8.05 + LEAN * (66.1 - y)
export const courtZ = (y: number) => 8.6 + 0.334 * (ROOF - Math.max(y, 50.2))
export const gateZ = (y: number) => y > 66.4 ? 11.5 : y > 64.95 ? 11.5 + (66.4 - y) * 0.38 : 12.05 + 0.366 * (64.95 - Math.max(y, 50.2))
export const holeZ = (h: number, y: number) => h - 11 + LEAN * (66.05 - y)
export const stairOut = (h: number, y: number) => h - 20.9 + 0.342 * (TOP - y)
export const stairIn = (h: number, y: number) => h - 27 + 0.342 * (TOP - y)
/** Along the slabs: the gap with the drum, and the piers of the court. */
export const GAP: P = [-45.2, -61.4], MID = -53.3
export const PIERS = [-13.6, -22.13, -30.66, -39.2, -67.4, -75.93, -84.46, -93]
/** Openings of the wings, bottom and top. The lowest is only seen at its upper edge; guess: its bottom. */
export const HOLES: readonly P[] = [[59.05, 66.05], [50.8, 57.6], [42.3, 49.35]]
export const C = { clad: 0xd9d3c7, joint: 0x8d867a, conc: 0xa3a19b, dark: 0x8d8c87, glass: 0x2c6a92, green: 0x8fb0a6, rail: 0xdcdad4, navy: 0x1d2c4e } as const
/** A flat piece with corners in order either way round; `n` tells roughly where its front looks. uv per corner; `top` = height of the wall's upper edge for rain streaks. */
export function sheet(m: Mesher, p: readonly V[], n: V, uv: (q: V) => P = q => [q[0] - q[2], q[1]], top = NaN) {
  const [a, b, c] = p, e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
  let x = e[1] * f[2] - e[2] * f[1], y = e[2] * f[0] - e[0] * f[2], z = e[0] * f[1] - e[1] * f[0]; const l = Math.hypot(x, y, z); if (l < 1e-7) return
  const s = x * n[0] + y * n[1] + z * n[2] < 0 ? -1 : 1; x *= s / l; y *= s / l; z *= s / l
  const id = p.map(q => { const t = uv(q); return m.v(q[0], q[1], q[2], x, y, z, t[0], t[1], top === top ? Math.max(0, top - q[1]) : 99) })
  for (let i = 1; i + 1 < id.length; i++) s > 0 ? m.tri(id[0], id[i], id[i + 1]) : m.tri(id[0], id[i + 1], id[i])
}
/** Box from two corners. Skip letters as in Mesher.box. */
export const bx = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, skip = 'b') => m.box((x0 + x1) / 2, y0, (z0 + z1) / 2, Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0), skip)
export const ground = (ctx: Ctx, x: number, z: number) => ctx.ground.base(x, z)
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
