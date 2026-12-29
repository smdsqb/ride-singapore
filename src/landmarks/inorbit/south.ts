// Road side: cylinder with its gold drum, white convex wall with brand panels and posters, entrance under a sloping roof, curved wing.
// guess: may have changed. The convex wall stood behind scaffolding in August 2026; its boards hang here as in the owner's aerials 03 and 07, which are newer than photo 55908 of
// November 2025 (metres along the wall from the cylinder, metres below its top; both pictures agree within 0.3 m). Shoppers Stop, HomeTown and PVR Cinemas carry their real names
// because OpenStreetMap has them in this mall; the other names (Saral Bazaar, Lifeloom, R & V) and all campaigns are invented: a web search
// for each with "Hyderabad" on 25 December 2026 found no firm of that name here.
import { ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { letters } from '../../build/letters'
import { hoseBox } from './west'
import { AWNING, C, CONVEX, CORNER, CYL, DOOR, FRONT, GATES, LEFT, RECESS, RIGHT, SE, WING, along, band, even, face, length, offset, parapet, ribbon, smooth, world, type Lv, type P2, type V3 } from './site'
export const curve = smooth(CONVEX, 1.6), CURVE = length(curve), wing = smooth(WING, 1), WINGL = length(wing)
/** Panels on the convex wall: along [s0, s1], below the top [d0, d1], colour, thickness. `pic` marks printed posters, whose picture comes from art.ts. */
export interface Panel { id: string; s0: number; s1: number; d0: number; d1: number; col: number; t: number; pic?: 1 }
export const PANELS: Panel[] = [
  { id: 'red', s0: 3.6, s1: 10.8, d0: 3.6, d1: 8.25, col: 0xc01f2e, t: 0.45 }, { id: 'dark', s0: 12.2, s1: 22.3, d0: 4.25, d1: 8.05, col: 0x24272f, t: 0.3 }, { id: 'taupe', s0: 23.4, s1: 31.1, d0: 4.15, d1: 6.1, col: 0xa7a39d, t: 0.3 }, { id: 'nest', s0: 23.4, s1: 31.1, d0: 6.1, d1: 8.05, col: 0x1b1c20, t: 0.3 },
  { id: 'rv', s0: 33.5, s1: 35.8, d0: 1.95, d1: 3.5, col: 0xeceff0, t: 0.12 }, { id: 'pvr', s0: 38.4, s1: 43.4, d0: 1.15, d1: 6.35, col: 0x191a1c, t: 0.35 },
  { id: 'walk', s0: 3.6, s1: 10.8, d0: 8.3, d1: 15.6, col: 0x7d7b70, t: 0.25, pic: 1 }, { id: 'denim', s0: 13.1, s1: 21.2, d0: 8.7, d1: 16, col: 0x9fb2c2, t: 0.22, pic: 1 }, { id: 'save', s0: 23.4, s1: 31.3, d0: 8.7, d1: 16.1, col: 0xc2323c, t: 0.22, pic: 1 },
  { id: 'col1', s0: 31.65, s1: 37.5, d0: 6.9, d1: 10, col: 0xd9b7a4, t: 0.22, pic: 1 }, { id: 'col2', s0: 31.65, s1: 37.5, d0: 10.05, d1: 13.1, col: 0xe4e4e0, t: 0.22, pic: 1 }, { id: 'col3', s0: 31.65, s1: 37.5, d0: 13.15, d1: 16.3, col: 0x4a4448, t: 0.22, pic: 1 }, { id: 'turq', s0: 37.75, s1: 43.4, d0: 6.7, d1: 16.4, col: 0x2f9fc4, t: 0.25, pic: 1 },
]
/** Middle of each printed gift box of the festive garland, metres along the white wall (aerial 07), and two more on the wing's flank. */
const GIFTS = [1.35, 6.35, 11.3, 16.35, 21.4, 26.45, 31]
/** Frame flat against the convex wall over [s0, s1]; x from 0. Returns the width and how far the wall bulges past the chord. */
export function onCurve(m: Mesher, L: Lv, s0: number, s1: number) { const a = along(curve, s0), b = along(curve, s1), c = along(curve, (s0 + s1) / 2), w = face(m, L, [a.x, a.z], [b.x, b.z]), dx = (b.x - a.x) / w, dz = (b.z - a.z) / w; return { w, bulge: Math.max(0, (c.x - a.x) * -dz + (c.z - a.z) * dx) } }
/** Storeys of the wing: foot of the glass and its height, metres above F, from the lake photo (600 m away, 18.5 px a metre); the aerial agrees within 0.4 m on the upper two and puts the second 1.2 m higher. */
const ST: [number, number][] = [[0.35, 2.75], [5.3, 3.3], [10.9, 3.5], [16.1, 3.25]]
function cylinder(m: Mesher, L: Lv, near: boolean) {
  const { x, z, r } = CYL, g = L.g(x, z + r), n = near ? 40 : 14, top = L.R - 0.15, foot = L.D + 0.35; world(m, L)
  m.look({ col: 0x4d5053, rough: 0.8 }).lathe(x, 0, z, [[r + 0.55, g - 1.5], [r + 0.55, foot]], n)
  m.look({ tex: TEX.plaster_clean, col: C.white2, age: 0.35 }).lathe(x, 0, z, [[r + 0.12, foot + 0.2], [r, foot + 3], [r, top]], n)
  m.look({ tex: TEX.acp_panel, col: 0xb9ab8a, rough: 0.6, metal: 0.15, age: 0.35 }).lathe(x, 0, z, [[r, top], [r + 0.3, top], [r + 0.3, top + 0.4], [r + 0.04, top + 0.42], [r + 0.04, top + 2.8], [r + 0.5, top + 2.84], [r + 0.5, top + 3.4]], n)
  m.look({ tex: TEX.concrete, col: 0xc4c0b6, age: 0.6 }).lathe(x, 0, z, [[r + 0.5, top + 3.4], [0.05, top + 3.5]], n) // pale screed on its lid
  m.look({ col: 0x8b8f92, rough: 0.6 }).lathe(x, 0, z, [[r, foot - 0.05], [r + 1.3, foot + 0.04]], n); m.look({ tex: near ? TEX.concrete : 0, col: 0xd3c6ae, rough: 0.7, age: 0.5 }).lathe(x, 0, z, [[r + 1.3, foot + 0.04], [r + 1.3, foot + 0.2], [r, foot + 0.3]], n) // flat round canopy at the foot
  if (near) {
    m.look({ col: 0x6e6656, rough: 0.8, age: 0 }); for (const h of [1.2, 2]) m.lathe(x, 0, z, [[r + 0.05, top + h], [r + 0.05, top + h + 0.04]], n); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, c = Math.cos(a) * (r + 0.05), s = Math.sin(a) * (r + 0.05); m.bar([x + c, top + 0.42, z + s], [x + c, top + 2.8, z + s], 0.018, 0.018, 3) }
    for (let i = 0; i < 9; i++) { const a = -1.75 + i * 0.41, q = r + 0.58, w = 0.92; m.push().move(x + Math.sin(a) * q, 0, z + Math.cos(a) * q).turn(-a * 57.296); m.glass(0x1d2630, 0.55, 0.6, 70 + i, { rooms: ROOMS.shop, joints: 0 }).quad([-w, g + 0.5, 0], [w, g + 0.5, 0], [w, foot - 0.55, 0], [-w, foot - 0.55, 0], 0, 0, 1, 1); m.look({ col: 0x8f9396, rough: 0.5 }).box(0, foot - 0.55, 0.02, w * 2 + 0.1, 0.06, 0.06).box(w, g + 0.5, 0.02, 0.06, foot - g - 1.05, 0.06, 'bt').box(-w, g + 0.5, 0.02, 0.06, foot - g - 1.05, 0.06, 'bt'); m.look({ col: 0xffe3b0, glow: 1 }).box(0, foot - 0.07, 0.9, 0.16, 0.05, 0.16, 't'); m.pop() }
  }
  m.pop()
}
function convex(m: Mesher, L: Lv, near: boolean) {
  const p = near ? curve : CONVEX.filter((_, i) => i !== 1), g = L.g, dado = L.D, lo = (x: number, z: number) => g(x, z) - 1.5; world(m, L)
  m.look({ tex: TEX.plaster_stained, col: C.dado, age: 0.5 }); ribbon(m, p, lo, dado); m.look({ tex: TEX.plaster_clean, col: C.white2, age: 0.45 }); ribbon(m, p, dado, L.R)
  const e = p[p.length - 1], g1 = g(...e); ribbon(m, CORNER.slice(0, 2), lo, L.R);
  // Low awning on posts at the lane corner.
  m.look({ tex: near ? TEX.corrugated : 0, col: 0xc9c0ae, rough: 0.7, age: 0.6 }).cap(AWNING, L.D - 0.1).cap(AWNING, L.D - 0.24, false); ribbon(m, AWNING.slice(0, -1), L.D - 0.24, L.D - 0.1); if (near) { m.look({ col: 0x5a5e61 }); for (const [x, z] of AWNING.slice(1, 3)) { const q = [x + (326 - x) * 0.1, z - 0.2]; m.box(q[0], g(q[0], q[1]) - 0.3, q[1], 0.1, L.D - g(q[0], q[1]) + 0.1, 0.1, 'bt') } parapet(m, CORNER.slice(0, 2), L.R, 0.95) } m.look({ tex: TEX.plaster_clean, col: C.white2, age: 0.45 }); m.quad([e[0], g1 - 1.5, e[1]], [FRONT[0][0], g1 - 1.5, FRONT[0][1]], [FRONT[0][0], L.R, FRONT[0][1]], [e[0], L.R, e[1]]) // turns in to the glazed front
  if (near) {
    parapet(m, p, L.R, 0.95);
  }
  m.pop()
  for (const k of PANELS) {
    const { w, bulge } = onCurve(m, L, k.s0, k.s1), y0 = L.R - k.d1, h = k.d1 - k.d0, z = bulge + 0.06 + k.t, lit = !k.pic
    m.look({ tex: near && lit ? TEX.acp_panel : 0, col: k.col, rough: 0.45, age: 0.25, glow: lit ? 0.12 : 0.3 }); if (near) m.box(w / 2, y0, (z + bulge) / 2 + 0.02, w, h, z - bulge, 'n'); else m.quad([0, y0, z], [w, y0, z], [w, y0 + h, z], [0, y0 + h, z])
    if (near) {
      const cx = w / 2, say = (t: string, x: number, y: number, s: number, col: number, weight = 0.17) => { m.look({ col, rough: 0.4, glow: 0.62, age: 0.1 }); letters(m, t, x, y, z, s, 0.1, weight, 0.34) }
      if (k.id === 'red') { say('SARAL', cx, y0 + 1.75, 1.2, 0x1f3f9c, 0.2); say('BAZAAR', cx, y0 + 0.5, 0.95, 0xf4f4f0, 0.17); m.look({ col: 0xb7a6a4, age: 0 }); for (let i = 1; i < 6; i++) m.box(w * i / 6, y0, z + 0.004, 0.03, h, 0.01, 'n'); m.box(cx, y0 + h / 2, z + 0.004, w, 0.03, 0.01, 'n') }
      if (k.id === 'dark') { say('SHOPPERS STOP', cx, y0 + 0.75, 0.72, 0xf1f1ee, 0.15); m.look({ col: 0x3a3e46 }); for (let i = 1; i < 8; i++) m.box(w * i / 8, y0, z + 0.003, 0.02, h, 0.008, 'n') }
      if (k.id === 'taupe') say('LIFELOOM', cx, y0 + 0.45, 1, 0xffffff, 0.17); if (k.id === 'nest') say('HOMETOWN', cx, y0 + 0.55, 0.85, 0xf2f2ee, 0.17); if (k.id === 'rv') say('R & V', cx, y0 + 0.5, 0.62, 0xc62430, 0.17); if (k.id === 'pvr') { say('PVR', cx, y0 + 2.35, 1.7, 0xe2a83c, 0.15); m.look({ col: 0x8d6a2c, rough: 0.5, age: 0 }); for (const y of [0, h - 0.07]) m.box(cx, y0 + y, z + 0.004, w, 0.07, 0.012, 'n'); for (const x of [0.035, w - 0.035]) m.box(x, y0, z + 0.004, 0.07, h, 0.012, 'n') }
    } m.pop()
  }
  if (near) { for (const [i, q] of GIFTS.entries()) { let o = onCurve(m, L, q - 1.1, q + 1.1); gift(m, o.w / 2, L.R - 3.4, o.bulge + 0.02); m.pop(); if (i) { const a = GIFTS[i - 1] + 1, b = q - 1; o = onCurve(m, L, a, b); swag(m, o.w, L.R - 2.05, o.bulge + 0.02); m.pop() } } }
}
/** Printed gift box, 2 m wide: peach paper, two red ribbons, a bow of two loops. */
function gift(m: Mesher, x: number, y: number, z: number) {
  m.look({ col: 0xf0b98c, rough: 0.6, age: 0.1 }).quad([x - 0.95, y, z], [x + 0.95, y, z], [x + 0.95, y + 1.75, z], [x - 0.95, y + 1.75, z]).quad([x - 1.08, y + 1.45, z + 0.004], [x + 1.08, y + 1.45, z + 0.004], [x + 1.08, y + 2.05, z + 0.004], [x - 1.08, y + 2.05, z + 0.004])
  m.look({ col: 0xc4503f, rough: 0.6, age: 0.1 }); for (const [a, b, c, d] of [[-0.17, 0, 0.17, 2.05], [-0.95, 0.62, 0.95, 0.9], [-1.08, 1.4, 1.08, 1.47], [-0.62, 0, -0.55, 1.45], [0.55, 0, 0.62, 1.45]]) m.quad([x + a, y + b, z + 0.008], [x + c, y + b, z + 0.008], [x + c, y + d, z + 0.008], [x + a, y + d, z + 0.008])
  for (const s of [-1, 1]) { const at = (i: number, k: number): V3 => { const t = i / 7 * 6.2832; return [x + s * (0.5 - 0.5 * k * Math.cos(t) - (1 - k) * 0.06), y + 2.42 + 0.34 * k * Math.sin(t) + 0.3 * (0.5 - 0.5 * Math.cos(t)), z + 0.012] }; for (let i = 0; i < 7; i++) { const a = at(i, 1), b = at(i + 1, 1), c = at(i + 1, 0.74), d = at(i, 0.74); if (s < 0) m.quad(a, b, c, d); else m.quad(d, c, b, a) } }
}
/** Ribbon that hangs in a bow between two gift boxes. */
function swag(m: Mesher, w: number, y: number, z: number) { const f = (i: number) => y - 1.05 * (1 - (i / 4 - 1) ** 2), n = 8; m.look({ col: 0xc4503f, rough: 0.6, age: 0.1 }); for (let i = 0; i < n; i++) { const a = w * i / n, b = w * (i + 1) / n; m.quad([a, f(i) - 0.05, z], [b, f(i + 1) - 0.05, z], [b, f(i + 1) + 0.05, z], [a, f(i) + 0.05, z]) } }
/** Level canopy over the way in: its thin front edge follows the mapped outline from the white wall to the wing, 6.7 m above the gate (photo 55908). */
const WEND = CONVEX[CONVEX.length - 1], EDGE: P2[] = [WEND, [384.3, 483.9], [392.9, 480.6], [398.5, 479.9]]
/** Glazed front between two curved white walls: canopy with a timber underside, doors, wide piers, two rows of dark panes, a clad band with the Telugu
 *  sign, and above it a hollow grey roof that runs back 18 m to a low wall. All heights and widths from the aerial of 21 August 2026. */
function entrance(m: Mesher, L: Lv, near: boolean) {
  const G = L.F + 10.25, T = L.F + 16.5, K = L.F + 6.7, B = K - 0.42; world(m, L)
  const n = near ? 10 : 3, k = near ? 8 : 3, Q = (a: P2[], v: number): P2 => { const q = along(a, length(a) * (1 - v)); return [q.x, q.z] }, pt = (i: number, j: number): V3 => { const v = j / k, a = Q(LEFT, v), b = Q(RIGHT, v), t = i / n; return [a[0] + (b[0] - a[0]) * t + (j ? 0 : 0.1), T + 0.5 * v * v - 0.35 * Math.sin(Math.PI * v), a[1] + (b[1] - a[1]) * t + (j ? 0 : 0.35)] }
  m.look({ tex: near ? TEX.corrugated : 0, col: 0x8b8782, rough: 0.65, age: 0.45 }); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) m.quad(pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1))
  m.look({ tex: TEX.plaster_clean, col: C.white2, age: 0.4 }); const back = T - 1; const in1 = near ? smooth([...LEFT].reverse(), 2) : [...LEFT].reverse(), in2 = near ? smooth(RIGHT, 2) : RIGHT; ribbon(m, in1, back, L.R); ribbon(m, in2, back, L.R)
  if (near) { parapet(m, in1, L.R, 0.9); parapet(m, in2, L.R, 0.9) }
  const a = FRONT[1], b = WING[0], lo0 = L.g(...b) - 1.5; m.look({ tex: TEX.plaster_clean, col: C.white2, age: 0.4 }).quad([a[0], lo0, a[1]], [b[0], lo0, b[1]], [b[0], L.R, b[1]], [a[0], L.R, a[1]])
  // Floor of the porch between the doors and the mapped line, 3 cm over the ground, which is level before the doors and falls 0.6 m to the wing's corner; and the canopy over it.
  { const out: P2[] = [WEND, DOOR[0], DOOR[1], WING[0]], c = near ? 14 : 4, A = even(FRONT, 0, length(FRONT), c), D = even(out, 0, length(out), c), fl = (x: number, z: number) => L.g(x, z) + 0.03, at = (i: number, t: number): V3 => { const x = A[i][0] + (D[i][0] - A[i][0]) * t, z = A[i][1] + (D[i][1] - A[i][1]) * t; return [x, fl(x, z), z] }
    m.look({ tex: near ? TEX.granite_clad : 0, col: 0xa19c92, age: 0.5 }); for (let i = 0; i < c; i++) for (const [t, u] of near ? [[0, 0.5], [0.5, 1]] : [[0, 1]]) m.quad(at(i, u), at(i + 1, u), at(i + 1, t), at(i, t)); ribbon(m, D, (x, z) => L.g(x, z) - 0.3, fl) }
  const slab: P2[] = [...EDGE, WING[0], FRONT[1], FRONT[0]]; m.look({ tex: near ? TEX.concrete : 0, col: 0xb4b3ae, age: 0.6 }).cap(slab, K); m.look({ tex: near ? TEX.plywood : 0, col: 0xb08d67, rough: 0.75, age: 0.25 }).cap(slab, B, false); m.look({ col: 0xaeb1b4, rough: 0.5, metal: 0.3, age: 0.35 }); ribbon(m, EDGE, B - 0.02, K + 0.02)
  if (near) { m.look({ tex: TEX.plywood, col: 0x8f6f50, rough: 0.8 }); for (let i = 1; i < 8; i++) { const t = i / 8, f: V3 = [FRONT[0][0] + (FRONT[1][0] - FRONT[0][0]) * t, B - 0.09, FRONT[0][1] + (FRONT[1][1] - FRONT[0][1]) * t], e = along(EDGE, length(EDGE) * (0.03 + 0.9 * t)); m.bar(f, [e.x, B - 0.09, e.z], 0.09, 0.09, 4) } m.look({ col: 0xffe6bd, glow: 1 }); for (let i = 0; i < 6; i++) { const e = along(EDGE, 2.4 + i * 3.5); m.box(e.x - 0.55, B - 0.03, e.z - 1.5, 0.2, 0.04, 0.2, 't') } }
  m.pop(); const w = face(m, L, ...FRONT), lo = L.E - 1.2
  m.glass(0x272d31, 0.42, 0.75, 90, { rooms: ROOMS.lobby, spandrel: 0.04, joints: 0 }).quad([0, K - 0.4, 0], [w, K - 0.4, 0], [w, G, 0], [0, G, 0], 0, 0, 5, 2); m.glass(0x1b2124, 0.5, 0.8, 91, { rooms: ROOMS.shop, spandrel: 0, joints: 0 }).quad([0, lo, 0], [w, lo, 0], [w, K - 0.4, 0], [0, K - 0.4, 0], 0, 0, 5, 1)
  m.look({ tex: near ? TEX.acp_panel : 0, col: 0x9e978c, rough: 0.6, age: 0.4 }).box(w / 2, G, 0.1, w, T - G - 1.1, 0.5, 'n'); m.look({ col: 0xaba69c, rough: 0.6, age: 0.4 }).box(w / 2, T - 1.1, 0.2, w, 1.12, 0.75, 'n') // clad band and the deeper eaves above it
  m.look({ tex: near ? TEX.acp_panel : 0, col: 0x1d2060, rough: 0.4, glow: 0.25 }).box(9.6, L.F + 11.15, 0.42, 12.7, 3.2, 0.2, near ? 'n' : '')
  m.look({ tex: near ? TEX.acp_panel : 0, col: 0xb7b8b5, rough: 0.55, age: 0.4 }); for (const x of [0.45, 4.25, 8.05, 11.9, 15.8, w - 0.5]) m.box(x, lo, 0.22, 1.1, G - lo, 0.45, 'bn')
  if (near) {
    m.look({ col: 0xa8aaa8, rough: 0.5, metal: 0.4 }); for (const y of [L.F + 8.35, L.F + 6.35]) m.box(w / 2, y, 0.06, w, 0.12, 0.14, 'n'); m.look({ col: 0x8c867c, age: 0 }); for (let i = 1; i < 13; i++) m.box(i * w / 13, G, 0.352, 0.02, T - G - 1.12, 0.01, 'n'); m.box(w / 2, L.F + 14.6, 0.352, w, 0.02, 0.01, 'n')
    m.look({ tex: TEX.plywood, col: 0x9a8063, rough: 0.75 }).box(w / 2, B - 0.72, 0.3, w, 0.74, 0.55, 'n') // timber beam over the doors, 55908
    // Three pairs of glass doors on one level sill, fixed dark panes beside them.
    m.look({ tex: TEX.granite_clad, col: 0x8c8a86, age: 0.4 }).box(7.6, lo, 0.6, 15.2, L.E - lo + 0.012, 1.5, 'n').box((w + 15.2) / 2, lo, 0.25, w - 15.2, L.E - lo + 0.012, 0.8, 'nw') // the deep sill ends beside the last door, where the ground begins to fall
    for (const x of GATES) { const y = L.E; m.look({ col: 0xc9cccd, rough: 0.3, metal: 0.8 }).box(x - 1.32, y, 0.2, 0.09, 2.75, 0.3).box(x + 1.32, y, 0.2, 0.09, 2.75, 0.3).box(x, y + 2.55, 0.2, 2.72, 0.2, 0.3); m.glass(0xaebfbf, 0.18, 1, 93, { rooms: ROOMS.lobby, spandrel: 0, joints: 0 }).quad([x - 1.27, y + 0.02, 0.24], [x + 1.27, y + 0.02, 0.24], [x + 1.27, y + 2.55, 0.24], [x - 1.27, y + 2.55, 0.24], 0, 0, 2, 1); m.look({ col: 0xb9bdbf, rough: 0.3, metal: 0.8 }).box(x, y, 0.25, 0.07, 2.55, 0.06, 'nb').box(x, y, 0.25, 2.54, 0.1, 0.06, 'nb'); m.look({ col: 0xe3e5e4, metal: 1, rough: 0.2 }); for (const s of [-0.17, 0.17]) m.bar([x + s, y + 0.75, 0.34], [x + s, y + 1.65, 0.34], 0.018, 0.018, 6) }
  } m.pop()
  const bw = face(m, L, ...RECESS); m.look({ tex: near ? TEX.plaster_clean : 0, col: 0xd9d6cc, age: 0.5 }).quad([0, back, 0], [bw, back, 0], [bw, L.R, 0], [0, L.R, 0]); m.glass(0x232a2e, 0.35, 0.4, 96, { rooms: ROOMS.empty, spandrel: 0, joints: 0 }).quad([bw * 0.48, T + 0.9, 0.03], [bw * 0.97, T + 0.9, 0.03], [bw * 0.97, L.R - 1.2, 0.03], [bw * 0.48, L.R - 1.2, 0.03], 0, 0, 4, 1); m.look({ col: 0xe6e5e0 }).box(bw / 2, T + 0.42, 0.12, bw, 0.3, 0.24, 'nb').box(bw / 2, L.R - 0.1, -0.12, bw, 0.14, 0.3, 'b'); m.pop()
}
function curvedWing(m: Mesher, L: Lv, near: boolean) {
  const g = L.g, p = near ? wing : WING.filter((_, i) => i % 2 === 0 || i === WING.length - 1), lo = (x: number, z: number) => g(x, z) - 1.5; world(m, L)
  m.look({ tex: TEX.plaster_stained, col: C.dado, age: 0.45 }); ribbon(m, p, lo, L.F + 0.2); m.look({ tex: TEX.plaster_clean, col: C.white, age: 0.4 })
  if (!near) { ribbon(m, p, L.F + 0.2, L.R); const q = offset(p, 0.05).slice(1); for (let k = 0; k < 4; k++) { m.glass(0x5f8088, 0.4, 0.85, 80 + k, { rooms: ROOMS.shop, spandrel: 0 }); ribbon(m, q, L.F + ST[k][0], L.F + ST[k][0] + ST[k][1], 0.8, 1) } m.pop(); return }
  const cut = 4.4, solid = even(wing, 0, cut, 4), win = even(wing, cut, WINGL, 27), inner = offset(win, -0.28), bays = win.length - 1; ribbon(m, solid, L.F + 0.2, L.R); parapet(m, wing, L.R, 0.9)
  m.look({ col: 0x8b8c8c, age: 0 }); for (let i = 0; i < 6; i++) for (const d of [1.75, 2.4]) ribbon(m, offset(solid, 0.012), L.R - d - i * 2.92, L.R - d - i * 2.92 + 0.05)
  m.look({ tex: TEX.plaster_clean, col: C.white, age: 0.4 }); ribbon(m, win, L.F + 0.2, L.F + ST[0][0])
  for (let k = 0; k < 4; k++) {
    const y = L.F + ST[k][0], h = ST[k][1], up = k === 3 ? L.R : L.F + ST[k + 1][0]; m.look({ col: 0xd2c6ad, rough: 0.7, age: 0.3 }); ribbon(m, offset(win, -0.1), y + h, y + h + 0.5); m.look({ tex: TEX.plaster_clean, col: C.white, age: 0.4 }); ribbon(m, win, y + h + 0.48, up)
    m.glass([0x5f6f76, 0x6b7d82, 0x7f969d, 0xa3bdc0][k], 0.32, 0.9, 80 + k, { rooms: k ? ROOMS.shop : ROOMS.lobby, spandrel: 0, joints: 0 }); for (let i = 0; i < bays; i++) m.quad([inner[i][0], y, inner[i][1]], [inner[i + 1][0], y, inner[i + 1][1]], [inner[i + 1][0], y + h + 0.02, inner[i + 1][1]], [inner[i][0], y + h + 0.02, inner[i][1]], i, 0, i + 1, 1)
    m.look({ col: 0x5b5f60, rough: 0.5, metal: 0.4 }); for (let i = 0; i <= bays; i++) { const d = win[Math.min(bays, i + 1)], c = win[Math.max(0, i - 1)], q = Math.atan2(d[1] - c[1], d[0] - c[0]) * 57.296, col = i % 9 === 0, z = y + h + 0.5; m.push().move(win[i][0], 0, win[i][1]).turn(q); if (col) m.look({ tex: TEX.plaster_clean, col: C.white, age: 0.4 }).box(0, y, -0.12, 0.62, h, 0.3, 'bt').look({ col: 0x5b5f60, rough: 0.5, metal: 0.4 }); else m.box(0, y, -0.2, 0.07, h, 0.12, 'bt'); m.quad([0.03, z, 0], [0.03, z + 0.2, 0.75], [0.03, z + 0.38, 0.75], [0.03, z + 0.38, 0]).quad([-0.03, z + 0.38, 0], [-0.03, z + 0.38, 0.75], [-0.03, z + 0.2, 0.75], [-0.03, z, 0]); m.pop() }
    m.look({ col: 0x9ba3a8, rough: 0.5, metal: 0.4, age: 0.4 }); band(m, win, y + h + 0.84, y + h + 1, 0.8) // sun ledge on struts
  }
  m.pop()
  for (const [i, q] of [1.15, 3.5].entries()) { const a = along(wing, q - 0.9), b = along(wing, q + 0.9), w = face(m, L, [a.x, a.z], [b.x, b.z]); gift(m, w / 2, L.R - 3.4 - i * 0.25, 0.05); m.pop() }
  const e = along(wing, WINGL - 8.6), w = face(m, L, [e.x, e.z], SE), y = L.F + ST[1][0] + 0.1; m.look({ col: 0x2c3036, rough: 0.45 }).box(w / 2, y, 0.05, w * 0.86, 2.8, 0.1, 'n').look({ col: 0xf4f4f0, glow: 0.7 }); letters(m, 'CENTRO', w / 2 + 0.6, y + 1.35, 0.1, 0.95, 0.08, 0.17, 0.42); m.look({ col: 0xb9a878, glow: 0.4 }).box(w / 2 + 0.6, y + 1.02, 0.12, 4.6, 0.05, 0.04, 'n'); m.pop() // the shoe shop's board as the lake photo and pictures 03 and 30 show it
}
export const SOUTH = [cylinder, convex, entrance, curvedWing]
export function south(m: Mesher, L: Lv, near: boolean) { for (const f of SOUTH) f(m, L, near) }
/** Level joints, hose cabinet and poster spotlights of the white wall, drawn when somebody is close. */
export function southFine(m: Mesher, L: Lv) {
  const p = curve, g = L.g; world(m, L); m.look({ col: 0xa9abac, rough: 0.9, age: 0 }); const q = offset(p, 0.012); for (let k = 0; k < 5; k++) for (const d of [1.75, 2.4]) { const y = L.R - d - k * 2.92; ribbon(m, q, y, y + 0.05) } // paired level joints
    for (const s of [12, 22.8, 31.45]) { const a = along(q, s); m.push().move(a.x, 0, a.z).turn(Math.atan2(a.dz, a.dx) * 57.296); m.box(0, L.R - 15.5, 0.005, 0.05, 15.4, 0.012, 'n'); m.pop() } // upright expansion joints, 54057
    const h = along(q, 41.6); m.push().move(h.x, 0, h.z).turn(Math.atan2(h.dz, h.dx) * 57.296); hoseBox(m, 0, g(h.x, h.z) + 0.5, false); m.pop() // fire hose cabinet
  m.pop()
  for (const k of PANELS) { const { w, bulge } = onCurve(m, L, k.s0, k.s1), y0 = L.R - k.d1, h = k.d1 - k.d0, z = bulge + 0.06 + k.t, lit = !k.pic
      if (!lit) { m.look({ col: 0x34383b, rough: 0.6 }); const n = Math.max(2, Math.round(w / 1.6)); m.box(-0.07, y0, z - 0.12, 0.1, h, 0.2, 'n').box(w + 0.07, y0, z - 0.12, 0.1, h, 0.2, 'n'); for (let i = 0; i < n; i++) { const x = w * (i + 0.5) / n; for (const [y, u] of [[y0 - 0.3, 1]]) { m.look({ col: 0x6b6f72, rough: 0.5 }).bar([x, y, bulge], [x, y + u * 0.05, z + 1.05], 0.018, 0.018, 4); m.look({ col: 0x2b2e30 }).box(x, y - 0.06, z + 1.08, 0.26, 0.12, 0.18); m.look({ col: 0xfff0d2, glow: 1 }).box(x, y + (u > 0 ? 0.06 : -0.08), z + 1.06, 0.2, 0.02, 0.13) } } }
    m.pop() }
}
