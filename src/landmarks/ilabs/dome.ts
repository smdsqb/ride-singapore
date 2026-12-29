import type { Mesher, V3 } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { words } from '../../build/letters'
import { dome, domeWalls, foot, type DomeR } from './oval.ts'
import type { K } from '../../towers/facade.ts'
/**
 * iLabs Oval Office, the glass dome on its side: 25 m high, five storeys of flat panes with white zigzag tubes behind them. The shell, the deck, its parapet, hedge and tents come from
 * oval.ts; the sizes were measured (docs/research/towers-render.md, "The dome"; same numbers as pipeline/towers_bake.py). New here, from the CC0 close-up
 * data/raw/photos/durgam-lake/ilabs_16089.jpg: glass porch with a curved roof, three rounded marble steps, turquoise plinth, clamps, blinds.
 */
export const DOME: DomeR = {
  at: [572.5, 660.6], axis: 85.5, y: 12.2, a: 29, b: 11.4, close: 22.3, rings: [0, 3.5, 7, 10.4, 13.9, 17.2, 18.45], bays: 33, mid: [19.75, 11.9, 5], roof: [20.96, 7.5, 3.4],
  deck: [[591.4, 661], [590.6, 669.5], [588.4, 679], [584.8, 688], [580.4, 694.6], [575, 699.2], [569.6, 701.6], [564.8, 700.8], [561, 696.6], [558.6, 690], [557.8, 682], [558, 672], [558.4, 661], [559.3, 648], [561, 636], [560.4, 628], [558.6, 618], [555.4, 608.6], [549.6, 599.2], [545.2, 591], [543.8, 584.8], [545.8, 580.2], [545, 573.6], [550.4, 573], [556.6, 582.4], [571.4, 605], [577.6, 614.6], [583.8, 626], [587.6, 634.8], [590.2, 643], [591.2, 650]],
  tents: { from: [579.6, 622.4], to: [571.1, 609.4], n: 4, reach: 3.4, shoulder: 4.1, top: 5.6, tip: 3.8, half: 2.9 }, doors: [[12, 3.3]],
}
const layer = (lv: number) => (m: Mesher, c: Ctx) => dome({ m, lv, seed: 31648, t: null as never, r: null as never, gy: (x, z) => c.ground.base(x, z), tex: TEX as unknown as Record<string, number>, lit: 0.5, wash: 0, out: { lights: [], cranes: [] } } satisfies K, DOME)
export const far = layer(0), base = layer(1), middle = layer(2), fine = layer(3)
export const walls = (low: number) => domeWalls(DOME, low)
const A = DOME.axis * Math.PI / 180, C = Math.cos(A), Q = Math.sin(A), PORCH = Math.PI
/** Point of the oval at angle t, grown by g, height h over the deck. */
const oval = (t: number, g: number, h: number): V3 => { const u = (DOME.a + g) * Math.cos(t), w = (DOME.b + g) * Math.sin(t); return [DOME.at[0] + u * C - w * Q, DOME.y + h, DOME.at[1] + u * Q + w * C] }
/** Porch at the north point, towards the tents: x across, z outwards from the skin. */
export function porch(m: Mesher) {
  const p = oval(PORCH, 0, 0), n: [number, number] = [-C, -Q], y = DOME.y, w = 2.5, d = 3.1, h = 3; m.push().move(p[0], y, p[2]).turn(Math.atan2(-n[0], n[1]) * 180 / Math.PI)
  // steps: three rounded slabs of pale marble
  m.look({ col: 0xddd6c8, tex: TEX.granite_clad, rough: 0.25, age: 0.25 }); for (let i = 0; i < 3; i++) { const r = w + 1.5 - i * 0.42, N = 16, y0 = 0, y1 = 0.15 * (i + 1); for (let k = 0; k < N; k++) { const a = k / N * Math.PI, b = (k + 1) / N * Math.PI, f = (t: number, yy: number): V3 => [Math.cos(t) * r, yy, d - 0.6 + Math.sin(t) * r * 0.55], c: V3 = [0, y1, d - 0.6]; m.quad(f(b, y0), f(a, y0), f(a, y1), f(b, y1)); m.quad(c, f(b, y1), f(a, y1), c) } }
  // glass box
  const g = 0.45; m.glass(0xcfe0dc, 0.25, 0.95, 77, { rooms: ROOMS.lobby, spandrel: 0, joints: 1 }); m.quad([-w, g, d], [w, g, d], [w, h, d], [-w, h, d], 0, 0, 4, 1).quad([w, g, d], [w, g, -0.6], [w, h, -0.6], [w, h, d], 0, 0, 3, 1).quad([-w, g, -0.6], [-w, g, d], [-w, h, d], [-w, h, -0.6], 0, 0, 3, 1)
  m.look({ col: 0xf0f0ec, rough: 0.5, age: 0.2 }).box(0, g, d + 0.03, 1.15, 2.3, 0.09, 'nb'); m.look({ col: 0x4a5458, rough: 0.5 }); words(m, 'iLabs', 0, 1.9, d + 0.08, 0.2, { mid: true })
  // curved glass roof with a white rim
  const R = 3.7, H = 3.05, N = 12, q = (k: number, r: number, yy: number): V3 => { const t = k / N * Math.PI; return [Math.cos(t) * r, yy, d * 0.45 + Math.sin(t) * r * 0.9] }; m.glass(0xbfd6d2, 0.4, 0.2, 78, { spandrel: 0, joints: 0 }); for (let k = 0; k < N; k++) m.quad([0, H + 0.34, 0], q(k + 1, R, H), q(k, R, H), [0, H + 0.34, 0], 0, 0, 1, 1)
  m.look({ col: 0xf2f2ee, rough: 0.45, age: 0.2 }); for (let k = 0; k < N; k++) { m.quad(q(k + 1, R + 0.09, H - 0.14), q(k, R + 0.09, H - 0.14), q(k, R + 0.09, H + 0.12), q(k + 1, R + 0.09, H + 0.12)); m.quad(q(k + 1, R + 0.09, H + 0.12), q(k, R + 0.09, H + 0.12), q(k, R - 0.1, H + 0.12), q(k + 1, R - 0.1, H + 0.12)); m.quad(q(k, R + 0.09, H - 0.14), q(k + 1, R + 0.09, H - 0.14), q(k + 1, R - 0.1, H - 0.14), q(k, R - 0.1, H - 0.14)) } for (const k of [3, 6, 9]) m.bar([0, H + 0.3, 0], q(k, R, H), 0.05, 0.05, 5)
  m.look({ col: 0xc3c8c8, rough: 0.3, metal: 0.8, age: 0.1 }); for (const s of [-1, 1]) { m.bar([s * 2.7, 0, d + 1], [s * 2.7, H, d + 0.9], 0.05, 0.05, 8); m.bar([s * 0.45, 1.1, d + 0.12], [s * 0.45, 1.9, d + 0.12], 0.02, 0.02, 6) } m.look({ col: 0xfff0d8, rough: 0.5, glow: 0.9 }).box(0, h - 0.08, d - 1, 1.2, 0.05, 0.3, 't'); m.pop()
}
/** Plinth of pale turquoise panels round the foot of the glass, white lines in the paving, blinds behind some panes of the lowest storeys. */
export function plinth(m: Mesher) {
  const N = 66; for (let i = 0; i < N; i++) { const t = -i / N * Math.PI * 2, u = -(i + 0.94) / N * Math.PI * 2; if (Math.abs(((t + Math.PI * 4) % (Math.PI * 2)) - PORCH) < 0.2 || Math.abs(((t + Math.PI * 4) % (Math.PI * 2)) - 0.21) < 0.17) continue; const a = oval(t, 0.2, 0), b = oval(u, 0.2, 0), c = oval(u, 0.2, 0.42), d = oval(t, 0.2, 0.42), e = oval(u, 0.02, 0.5), f = oval(t, 0.02, 0.5); m.look({ col: 0xa9cdc9, rough: 0.35, age: 0.3 }).quad(a, b, c, d).quad(d, c, e, f) }
  m.look({ col: 0xf0efe9, rough: 0.8, age: 0.4 }); for (let i = 0; i < 22; i++) { const t = i / 22 * Math.PI * 2, a = oval(t - 0.006, 1.4, 0.035), b = oval(t + 0.006, 1.4, 0.035), c = oval(t + 0.005, 3.6, 0.035), d = oval(t - 0.005, 3.6, 0.035); if (inside(DOME.deck, c[0], c[2]) && inside(DOME.deck, d[0], d[2])) m.quad(a, b, c, d) }
}
const inside = (r: readonly (readonly [number, number])[], x: number, z: number) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c }
export const outline = (n: number, g = 0) => foot(DOME, n, g)
