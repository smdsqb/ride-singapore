// The deep splayed slot that cuts the drum in two, NE (main door) and SW: bare stone walls with slit windows, curved glass, silver beam with the name.
import type { Mesher, V3 } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { letters } from '../../build/letters'
import { FH, LEDGE, mottled, p3, SLOTS, STONE, US, VS } from './kit'
import { serif } from './serif'
type Slot = typeof SLOTS[number]
/** Middle of each letter down the pier, metres above the podium: cast from the solved camera of cybertowers_hyd (2008), and 52853 (2025) agrees within 0.4 m. On the other pier they stand 0.8 m higher and nearer to the slot (52853). */
const LETTERS = [32.1, 31.35, 30.5, 29.55, 28.6, 27.1, 26.2, 25.25, 24.3, 23.4, 22.5]
const TIP = 45.3, INNER = 44.3, DARK = { col: 0x23282b, rough: 0.4, metal: 0.3, age: 0.2 }, SILVER = { tex: TEX.acp_panel, col: 0x8b949f, rough: 0.5, metal: 0.35, age: 0.25 }
const GL = (m: Mesher, s: Slot, joints: number) => m.glass(0x5f9cc0, 0.85, 0.5, s.ne ? 61 : 67, { rooms: ROOMS.office, joints, spandrel: 0.18 })
const bulge = (x: number, s: Slot) => s.bul * (1 - (x / s.hw) ** 2)
/** Runs `f` in the frame of each slot: +z out of the slot, +x to the right of somebody who faces it. */
export const each = (m: Mesher, f: (s: Slot) => void) => { for (const s of SLOTS) { m.push().turn(s.h + 180); f(s); m.pop() } }
export function slots(m: Mesher) { each(m, s => {
  for (const e of [-1, 1]) {
    const A: [number, number] = [e * s.ow, s.o], B: [number, number] = [e * s.hw, s.g], L = Math.hypot(A[0] - B[0], A[1] - B[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, at = (d: number, y: number, k = 0): V3 => [A[0] + ux * d - e * k * uz, y, A[1] + uz * d + e * k * ux]
    // k moves into the stone. Seen from inside the slot the left wall runs from the mouth to the glass, the right one the other way.
    const q = (d0: number, d1: number, y0: number, y1: number, k = 0, t0 = y1, t1 = y1) => { if (e < 0) m.quad(at(d0, y0, k), at(d1, y0, k), at(d1, t1, k), at(d0, t0, k), d0 * US, y0 * VS, d1 * US, y1 * VS); else m.quad(at(d1, y0, k), at(d0, y0, k), at(d0, t0, k), at(d1, t1, k), d0 * US, y0 * VS, d1 * US, y1 * VS) }
    const top = (d: number) => TIP + (INNER - TIP) * Math.min(1, d / (L - 2)), a = 1.78, b = 2.23; m.look(STONE); q(0, a, -1.5, TIP, 0, TIP, top(a)); mottled(m, 13, 17, (g, h) => { const d = b + (L - b) * g, y = -1.5 + (top(d) + 1.5) * h; return { p: at(d, y), u: d * US, v: y * VS, top: (top(d) + 1.5) * (1 - h) } }, [e * uz, 0, -e * ux], e > 0, s.h + e); let y = -1.5
    for (let f = 0; f <= 10; f++) { const s0 = f < 10 ? 7.05 + f * FH : 45; if (f < 10) q(a, b, y, s0); else q(a, b, y, TIP, 0, top(a), top(b)); y = s0 + 2.1; if (f < 10) for (const [d, w] of [[a, 1], [b, -1]]) { const p: V3[] = [at(d, s0, 0), at(d, s0, 0.09), at(d, y, 0.09), at(d, y, 0)]; if (w * e > 0) p.reverse(); m.quad(p[0], p[1], p[2], p[3]) } }
    m.look({ col: 0x15191c, rough: 0.6, age: 0 }); for (let f = 0; f < 10; f++) { const s0 = 7.05 + f * FH; q(a, b, s0, s0 + 2.1, 0.07) } // flush dark strips in every photo
    // The wall is a fin 0.45 m thick that rises above the roof: its top and its back.
    m.look(STONE); const K = 0.45, hi = [at(0, TIP), at(L, top(L)), at(L, top(L), K), at(0, TIP, K)] as V3[]; if (e < 0) m.quad(hi[0], hi[1], hi[2], hi[3]); else m.quad(hi[1], hi[0], hi[3], hi[2])
    const bk = [at(0, 43, K), at(L, 43, K), at(L, top(L), K), at(0, TIP, K)] as V3[]; if (e < 0) m.quad(bk[1], bk[0], bk[3], bk[2]); else m.quad(bk[0], bk[1], bk[2], bk[3])
    // Flush pier that faces outwards, 3 m wide, standing 1.9 m in front of the drum wall, with its return to the lattice.
    const r = Math.hypot(...A), t = Math.atan2(A[0], A[1]), w = 3.0 / r, P = (r1: number, g: number, y1: number): V3 => [r1 * Math.sin(t + e * g), y1, r1 * Math.cos(t + e * g)], face = (g0: number, g1: number, r0: number, r1: number, y0: number, y1: number) => { if (e > 0) m.quad(P(r0, g0, y0), P(r1, g1, y0), P(r1, g1, y1), P(r0, g0, y1)); else m.quad(P(r1, g1, y0), P(r0, g0, y0), P(r0, g0, y1), P(r1, g1, y1)) }
    face(0, K / r, r, r, -1.5, TIP); mottled(m, 3, 16, (g, h) => { const y = -1.5 + (LEDGE + 1.5) * h, p = P(r, K / r, y), q = P(r - 0.25, w, y); return { p: [p[0] + (q[0] - p[0]) * g, y, p[2] + (q[2] - p[2]) * g], u: (K + (3 - K) * g) * US, v: y * VS, top: (LEDGE + 1.5) * (1 - h) } }, P(1, w / 2, 0), e < 0, s.h + e * 2); face(w, w, r - 0.25, 42, -1.5, LEDGE) // the white ledge lies on top
    // CYBER TOWERS in green mosaic, one letter below the other, only on the main road side.
    if (s.ne) { m.push(); const wl = w * (e < 0 ? 0.55 : 0.36), up = e < 0 ? 0 : 0.8, c = P(r - 0.145, wl, 0); m.move(c[0], up, c[2]).turn(-(t + e * wl) * 180 / Math.PI); m.look({ col: 0x3f5148, rough: 0.7, age: 0.4 }); 'CYBERTOWERS'.split('').forEach((l, i) => letters(m, l, 0, LETTERS[i] - 0.3, 0, 0.6, 0.035, 0.18)); m.pop() }
  }
  glass(m, s); beam(m, s)
}) }
/** 18 columns and 22 rows of mirror glass on a shallow curve, thin dark joints, the door in the middle. */
function glass(m: Mesher, s: Slot) {
  const n = 18, P = (i: number, y: number, k = 0): V3 => { const x = -s.hw + 2 * s.hw * i / n; return [x, y, s.g + bulge(x, s) + k] }, y1 = s.y0 + 0.3, row = 40.2 / 22.2
  for (let i = 0; i < n; i++) { if (i === 3) GL(m, s, 0); else if (!i || i === 15) m.glass(0x101816, 0.1, 0.3, 63, { joints: 0, spandrel: 0.18 }) // the outer three columns turn away and mirror the stone walls: dark green to black in every photo
    m.quad(P(i, 0), P(i + 1, 0), P(i + 1, y1), P(i, y1), i / 3, -0.05, (i + 1) / 3, y1 / FH - 0.05) }
  m.look(DARK); for (let i = 0; i <= n; i++) { const a = P(i, 0, 0.03), d = 0.03; m.quad([a[0] - d, 0, a[2]], [a[0] + d, 0, a[2]], [a[0] + d, y1, a[2]], [a[0] - d, y1, a[2]]) }
  for (let r = 1; r <= 22; r++) for (let i = 0; i < n; i++) { const y = r * row; m.quad(P(i, y - 0.025, 0.025), P(i + 1, y - 0.025, 0.025), P(i + 1, y + 0.025, 0.025), P(i, y + 0.025, 0.025)) }
  // Under the beam the panes mirror its dark underside: a flat arch in every photo, cast from 52853 (38.7 m in the middle, 35.7 m at 7.3 m to the side).
  // On the other side one looks from the road beyond the trees, 150 m away and higher up, and only a narrow straight strip shows (34390).
  m.glass(0x101816, 0.1, 0.3, 64, { joints: 0, spandrel: 0.18 }); const ar = (x: number) => s.ne ? 38.7 - 0.0478 * x * x - 0.00016 * x ** 4 : 39.4; for (let i = 3; i < 15; i++) { const a = P(i, 0, 0.012), b = P(i + 1, 0, 0.012); m.quad([a[0], ar(a[0]), a[2]], [b[0], ar(b[0]), b[2]], [b[0], y1, b[2]], [a[0], y1, a[2]], i / 3, ar(a[0]) / FH, (i + 1) / 3, y1 / FH) }
  // Door: black portal four bays wide, the bright lobby behind it. The SW door is a guess.
  const z = s.g + s.bul - 0.05; m.look({ col: 0x17181a, rough: 0.35, age: 0.2 }).box(0, 3.1, z + 0.3, 5, 0.35, 1.1, '').box(-2.4, 0, z + 0.3, 0.2, 3.1, 1.1).box(2.4, 0, z + 0.3, 0.2, 3.1, 1.1); for (const x of [-1.15, 0, 1.15]) m.box(x, 0, z + 0.2, 0.07, 3.1, 0.08)
  m.glass(0x9a9484, 0.18, 1, 75, { rooms: ROOMS.lobby, joints: 0, spandrel: 0 }).quad([-2.3, 0, z + 0.15], [2.3, 0, z + 0.15], [2.3, 3.1, z + 0.15], [-2.3, 3.1, z + 0.15], 0, 0, 1, 0.85)
}
function beam(m: Mesher, s: Slot) { // heights from 52853 with the aerial 27 (NE) and 34390 (SW)
  const d = s.d, z = s.g + d, B = s.g - s.bk, w = s.hw + (s.ow - s.hw) * d / (s.o - s.g) + (s.ne ? 0.31 : 0.05), y0 = s.y0, y1 = s.y1, n = 20; m.look(SILVER).quad([-w, y0, z], [w, y0, z], [w, y1, z], [-w, y1, z]).quad([w, 43, B], [-w, 43, B], [-w, y1, B], [w, y1, B]).quad([w, 43, z], [w, 43, B], [w, y1, B], [w, y1, z]).quad([-w, 43, B], [-w, 43, z], [-w, y1, z], [-w, y1, B])
  m.look({ tex: TEX.acp_panel, col: 0xc3c6ca, rough: 0.6, age: 0.4 }).quad([-w, y1, z], [w, y1, z], [w, y1, B], [-w, y1, B]) // the lid is bright white sheet (aerial 27)
  m.look({ col: 0x5b6063, rough: 0.7 }).quad([-w, y0, s.g - 0.2], [w, y0, s.g - 0.2], [w, y0, z], [-w, y0, z])
  m.look({ col: 0x7c8292, rough: 0.6 }); for (let i = 1; i < n; i++) { const x = -w + 2 * w * i / n; m.quad([x - 0.02, y0, z + 0.012], [x + 0.02, y0, z + 0.012], [x + 0.02, y1, z + 0.012], [x - 0.02, y1, z + 0.012]) } m.look({ col: 0x9da2ae, rough: 0.5, metal: 0.4 }).box(0, y0 - 0.02, z, 2 * w, 0.1, 0.08, 'n').box(0, y1 - 0.06, z, 2 * w, 0.1, 0.1, '')
  m.look({ col: 0x1c1d20, rough: 0.55, age: 0.3 }); if (s.ne) serif(m, 'CYBER TOWERS', 0, 43.12, z + 0.06, 1.1, 10.3, 0.16); else serif(m, 'CYBER TOWERS', -0.85, 43.1, z + 0.06, 1.17, 10.6, 0.16)
}
/** Marks of age: rust below the letters, only on the main road side (Nov 2025); the upright joints of the bare walls (52853); broken slabs with grey mortar on the pier right of the SW slot (34390). */
export function rust(m: Mesher) {
  const s = SLOTS[0], z = s.g + s.d + 0.014, Y = 43.08; m.push().turn(s.h + 180); for (let i = 0; i < 26; i++) { const x = -5.3 + i * 0.42 + (i * 37 % 11) * 0.02, l = 0.5 + (i * 53 % 17) / 17 * 1.25, w = 0.025 + (i * 29 % 7) * 0.008; m.look({ col: i % 3 ? 0xa7a5a4 : 0x9c8f83, rough: 0.8, age: 0 }).quad([x - w, Y - l, z], [x + w, Y - l, z], [x + w * 1.6, Y, z], [x - w * 1.6, Y, z]) } m.pop()
  m.look({ col: 0x5f4b40, rough: 1, age: 0 }); each(m, s => { for (const e of [-1, 1]) for (const d of [8.7, 13.2]) { const L = Math.hypot(s.ow - s.hw, s.o - s.g), t = d / L, x = e * (s.ow + (s.hw - s.ow) * t) - e * 0.012, z = s.o + (s.g - s.o) * t, ux = -e * (s.ow - s.hw) / L * 0.02, uz = -(s.o - s.g) / L * 0.02, a: V3 = [x - ux, 0, z - uz], b: V3 = [x + ux, 0, z + uz], up = (p: V3): V3 => [p[0], 43.6, p[2]]; if (e < 0) m.quad(a, b, up(b), up(a)); else m.quad(b, a, up(a), up(b)) } })
  m.look({ tex: TEX.plaster_old, col: 0x85837f, rough: 1, age: 0.6 }); for (const P of BROKEN) for (let i = 1; i + 1 < P.length; i++) { const q = (k: number) => { const v = p3(46.95, P[k][0], P[k][1]); return m.v(v[0], v[1], v[2], v[0] / 46.95, 0, v[2] / 46.95, P[k][0], P[k][1]) }; m.tri(q(0), q(i), q(i + 1)) }
}
/** Heading and height of the corners of each patch. */
const BROKEN: readonly (readonly [number, number])[][] = [[[218.01, 41.05], [218.01, 39.74], [217.68, 39.77], [217.29, 40.56], [216.76, 40.86], [216.76, 41.15]], [[215.35, 41.38], [215.22, 40.83], [214.7, 40.68], [214.7, 41.45]], [[217.94, 38.42], [217.91, 37.19], [217.58, 37.26], [217.52, 38.45]], [[216.96, 38.73], [216.8, 38.5], [216.66, 38.53]], [[217.81, 35.97], [217.78, 35.12], [217.44, 35.19], [217.52, 35.99]]]
/** Far view: plain walls, one glass sheet with drawn joints, beam. */
export function farSlots(m: Mesher) { each(m, s => {
  m.look(STONE); for (const e of [-1, 1]) { const a: V3 = [e * s.ow, 0, s.o], b: V3 = [e * s.hw, 0, s.g], up = (p: V3, y: number): V3 => [p[0], y, p[2]], c: V3 = [e * (s.ow + 2.8), 0, s.o - 1.6]; if (e < 0) m.quad(a, b, up(b, INNER), up(a, TIP)).quad(c, a, up(a, TIP), up(c, LEDGE)); else m.quad(b, a, up(a, TIP), up(b, INNER)).quad(a, c, up(c, LEDGE), up(a, TIP)); const k: V3 = [a[0] + e * 0.4, 0, a[2]], l: V3 = [b[0] + e * 0.4, 0, b[2]]; if (e < 0) m.quad(up(l, 43), up(k, 43), up(k, TIP), up(l, INNER)); else m.quad(up(k, 43), up(l, 43), up(l, INNER), up(k, TIP)) }
  const y0 = s.y0, y1 = s.y1, t = y0 + 0.1; for (let i = 0; i < 6; i++) { if (i === 1) GL(m, s, 1); else if (!i || i === 5) m.glass(0x101816, 0.1, 0.3, 63, { joints: 1, spandrel: 0.18 }); const x = -s.hw + s.hw * i / 3, u = x + s.hw / 3; m.quad([x, 0, s.g + bulge(x, s)], [u, 0, s.g + bulge(u, s)], [u, t, s.g + bulge(u, s)], [x, t, s.g + bulge(x, s)], i, 0, i + 1, 11) }
  m.look(SILVER).box(0, y0, s.g + (s.d - s.bk) / 2, 22, y1 - y0, s.d + s.bk, 't').look({ col: 0xc3c6ca, rough: 0.6 }).quad([-11, y1, s.g + s.d], [11, y1, s.g + s.d], [11, y1, s.g - s.bk], [-11, y1, s.g - s.bk]); m.look({ col: 0x1c1d20 }).box(s.ne ? 0 : -0.85, 43.4, s.g + s.d + 0.1, s.ne ? 10 : 10.6, 0.5, 0.05, 'n')
}) }
