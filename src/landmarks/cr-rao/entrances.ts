import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { letters } from '../../build/letters'
import type { Ctx } from '../../core/types'
import { K, ringOf } from './dsr'
import { AR, NE, NW, SE } from './arete'
import { along, dist, ground, on, type P, slab } from './frame'
/** Close-up pieces at the foot of the towers. guess throughout: no picture shows the ground floors of The First or the doors of Arete Hospitals; canopy, steps, planters and doors are the usual ones. */
const steel = (m: Mesher) => m.look({ tex: TEX.galvanised, col: 0xb9bfc1, rough: 0.3, metal: 0.7 }), stone = (m: Mesher, col = 0xa9a69f) => m.look({ tex: TEX.granite_clad, col, rough: 0.5, age: 0.4 }), white = (m: Mesher) => m.look({ tex: TEX.plaster_clean, col: 0xe7e8e4, rough: 0.6, age: 0.25 })
/** Canopy on two posts with doors behind it: x0..x1 on the wall, z out. */
function porch(m: Mesher, x0: number, x1: number, g: number, h: number, out: number, back: number, name: string, gold: boolean) {
  const c = (x0 + x1) / 2; white(m); slab(m, x0, x1, g + h, g + h + 0.5, back, out, ''); m.look({ col: 0xf4f1e6, rough: 0.6, glow: 0.9 }); for (let i = 0; i < 4; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / 4; m.quad([x - 0.35, g + h - 0.012, back + 0.9], [x + 0.35, g + h - 0.012, back + 0.9], [x + 0.35, g + h - 0.012, back + 1.6], [x - 0.35, g + h - 0.012, back + 1.6]) }
  stone(m, 0x8b8a86); for (const x of [x0 + 0.6, x1 - 0.6]) slab(m, x - 0.25, x + 0.25, g - 0.4, g + h, out - 0.9, out - 0.4, 'bt'); stone(m); for (let i = 0; i < 2; i++) slab(m, x0 + 0.9, x1 - 0.9, g - 0.4, g + 0.15 * (i + 1), back, out - 1.3 - i * 0.35, 'nb')
  if (!gold) { m.look({ tex: TEX.acp_panel, col: 0x26343f, rough: 0.4, age: 0.2 }); slab(m, x0 - 0.02, x1 + 0.02, g + h - 0.05, g + h + 0.55, out, out + 0.05, 'n') } m.look({ col: gold ? 0xb98a42 : 0xf4f5f4, rough: 0.4, metal: gold ? 0.4 : 0, glow: 1 }); letters(m, name, c, g + h + 0.07, out + (gold ? 0 : 0.05), 0.36, 0.05)
  steel(m); for (const x of [-1.9, -0.95, 0, 0.95, 1.9]) slab(m, c + x - 0.04, c + x + 0.04, g + 0.3, g + 2.7, back, back + 0.1, 'nb'); slab(m, c - 1.94, c + 1.94, g + 2.7, g + 2.8, back, back + 0.12, 'n'); for (const x of [-0.12, 0.12]) slab(m, c + x - 0.02, c + x + 0.02, g + 1, g + 1.9, back + 0.1, back + 0.16, 'n'); m.look({ tex: TEX.fabric, col: 0x3a3c3d, rough: 0.95 }); m.quad([c - 1, g + 0.315, back + 1.3], [c + 1, g + 0.315, back + 1.3], [c + 1, g + 0.315, back + 0.2], [c - 1, g + 0.315, back + 0.2])
  // rails of the steps
  steel(m); for (const x of [x0 + 1.4, x1 - 1.4]) { m.bar([x, g + 1.2, back + 0.6], [x, g + 0.95, out - 1.4], 0.03, 0.03, 5); m.bar([x, g + 0.3, back + 0.6], [x, g + 1.2, back + 0.6], 0.025, 0.025, 5); m.bar([x, g, out - 1.4], [x, g + 0.95, out - 1.4], 0.025, 0.025, 5) }
}
/** Middle of the porch, metres from the north end of the east side, for each tower. */
const PORCH = [8, 25.2] as const
export const DOORS: readonly P[] = [0, 1].flatMap(t => { const r = ringOf(t); return [-1, 1].map(s => along(r[1], r[0], PORCH[t] + s * 3.9, -3.35)) })
export const tower = (t: number) => (m: Mesher, ctx: Ctx) => { const r = ringOf(t), g = ground(ctx, along(r[1], r[0], PORCH[t], -2)); on(m, r[0], r[1], L => {
  const c = L - PORCH[t], h = Math.min(3.6, K(0) - 1.2 - g); if (h > 2.6) porch(m, c - 4.5, c + 4.5, g, h, 4, -1.5, 'THE FIRST', true)
  for (const [a, b] of [[c - 13, c - 5.4], [c + 5.4, Math.min(L - 1, c + 13)]]) { if (b - a < 2) continue; const y = ground(ctx, along(r[1], r[0], L - (a + b) / 2, -1)); stone(m, 0x77787a); slab(m, a, b, y - 0.5, y + 0.55, 0.1, 1.3, 'b'); m.look({ tex: TEX.leaf_litter, rough: 0.95 }); m.quad([a + 0.12, y + 0.56, 1.18], [b - 0.12, y + 0.56, 1.18], [b - 0.12, y + 0.56, 0.22], [a + 0.12, y + 0.56, 0.22]) }
}) }
/** Posts of the hospital's canopies: main door on the north front, emergency on the east side. */
const HN = 0.392, HE = 0.367 // middle of a bay between two piers of `foot`
export const HP: readonly P[] = [[NE, NW, dist(NE, NW) * HN, 3.9, 3.35], [SE, NE, dist(SE, NE) * HE, 3.4, 2.45]].flatMap(([a, b, x, w, z]) => [-1, 1].map(s => along(a as P, b as P, (x as number) + s * (w as number), z as number)))
export function hospital(m: Mesher, ctx: Ctx) {
  const side = (a: P, b: P, f: number, w: number, name: string, red: boolean) => { const L = dist(a, b), g = ground(ctx, along(a, b, L * f, 2)); on(m, a, b, () => {
    const c = L * f, h = Math.min(3.7, 7.2 - g); if (h < 2.6) return; porch(m, c - w, c + w, g, h, red ? 3.1 : 4, -1.3, name, false); if (red) { m.look({ tex: TEX.acp_panel, col: 0xb7201f, rough: 0.45, glow: 0.7 }); slab(m, c - w, c + w, g + h + 0.52, g + h + 1.25, 2.7, 2.9, ''); m.look({ col: 0xffffff, rough: 0.5, glow: 1 }); letters(m, 'EMERGENCY', c, g + h + 0.68, 2.9, 0.42, 0.05) }
  }) }
  side(NE, NW, HN, 4.5, 'ARETE HOSPITALS', false); side(SE, NE, HE, 4, 'ARETE HOSPITALS', true)
  // slabs of the stone strip end in a dark plinth; bollards before the north front
  const L = dist(NE, NW); for (let i = 0; i < 9; i++) { const p = along(NE, NW, 2 + i * (L - 4) / 8, 6.2), g = ground(ctx, p); m.look({ tex: TEX.galvanised, col: 0xc3c8ca, rough: 0.3, metal: 0.7 }); m.bar([p[0], g - 0.2, p[1]], [p[0], g + 0.8, p[1]], 0.07, 0.07, 7); m.look({ col: 0xd9a21b, rough: 0.5 }).lathe(p[0], g + 0.8, p[1], [[0.07, 0], [0.06, 0.05], [0, 0.07]], 7) }
  on(m, AR[0], AR[1], l => { stone(m, 0x3f4245); const n = 6; for (let i = 0; i < n; i++) { const x = l * (i + 0.5) / n; if (Math.abs(x - l * HE) < 6) continue; const g = ground(ctx, along(AR[0], AR[1], x, 1)); slab(m, x - 2.2, x + 2.2, g - 0.5, g + 0.5, 0.6, 1.6, 'b'); m.look({ tex: TEX.leaf_litter, rough: 0.95 }); m.quad([x - 2.1, g + 0.51, 1.5], [x + 2.1, g + 0.51, 1.5], [x + 2.1, g + 0.51, 0.7], [x - 2.1, g + 0.51, 0.7]); stone(m, 0x3f4245) } })
}
