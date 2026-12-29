import type { Mesher } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { words } from '../../build/letters'
import { ground, mix, on, type P, SEEC, SEEC_ROOF, SEEC_TOP, shift } from './frame'
import { isNear, plain, ribbon, roof, white } from './ribbon'
/**
 * The low white building between Inorbit Mall Road and the dome: three glazed storeys over open parking decks, a very white roof. Counted and measured on the
 * aerials of 21 August 2026 and in the third camera; docs/research/landmarks/ilabs.md, section 5.
 */
const top = (k: number) => 25.9 - 3.6 * (3 - k), VIS = 1.8, R = { T: top, vis: VIS, top: 3, y1: SEEC_TOP, every: 2, age: 0.45, col: 0xe9ebea } as const
const [W0, , S, E] = SEEC
/** Share of the long side taken by the windowless stair box. */
const BOX = [0.36, 0.69] as const
export function long(m: Mesher, c: Ctx) {
  const a = mix(W0, S, BOX[0]), b = mix(W0, S, BOX[1]); ribbon(m, c, [W0, a], { ...R, seed: 101 }); ribbon(m, c, [b, S], { ...R, low: 1, foot: 16.4, seed: 103 }); decks(m, c, b, S, [[0.02, 0.32], [0.35, 0.65], [0.68, 0.98]])
  const o = shift([a, b], 1.1), g = Math.min(ground(c, a), ground(c, b)) - 0.5; white(m, 0.5, R.col); m.wall([a, o[0], o[1], b], g, SEEC_TOP + 0.4); m.cap([a, o[0], o[1], b], SEEC_TOP + 0.4); if (!isNear()) return
  on(m, o[0], o[1], w => { for (const [x, n] of [[1.2, 2], [5.4, 2]] as const) for (let k = 0; k < n; k++) m.glass(0x2f4a50, 0.45, 0.5, k * 7 + x, { spandrel: 0, rooms: ROOMS.office }).quad([x, 24.1 - k * 3.6, 0.02], [x + 1.6, 24.1 - k * 3.6, 0.02], [x + 1.6, 25.6 - k * 3.6, 0.02], [x, 25.6 - k * 3.6, 0.02], 0, 0, 1, 1); white(m, 0.5, R.col); m.box(w * 0.78, 16, 0.55, w * 0.44, SEEC_TOP + 0.4 - 16, 1.1, 'n'); m.look({ col: 0xc8cbca, rough: 0.6, age: 0.6 }).bar([w * 0.5, 15, 0.12], [w * 0.5, 28, 0.12], 0.08, 0.08, 6) })
}
/** Open parking storeys: dark slots with a parapet, x as shares of the wall. */
function decks(m: Mesher, c: Ctx, a: P, b: P, spans: readonly (readonly [number, number])[], from = 0) {
  const g = Math.min(ground(c, a), ground(c, b)), hi = Math.max(ground(c, a), ground(c, b)); on(m, a, b, w => { white(m, 0.65, R.col); const y = [16.4]; for (let k = 0; k > -4; k--) { const t = 14.9 - 3.4 * -k; if (t - 1.5 > hi + 0.2) y.push(t, t - 1.5) } y.push(g - 0.5)
    for (let i = 0; i + 1 < y.length; i++) { const y1 = y[i], y0 = y[i + 1]; if (i % 2 === 0) m.quad([0, y0, 0], [w, y0, 0], [w, y1, 0], [0, y1, 0]); else { let x = 0; for (const [u, v] of [...spans, [1, 1]] as const) { white(m, 0.65, R.col).quad([x, y0, 0], [u * w, y0, 0], [u * w, y1, 0], [x, y1, 0]); x = v * w; if (v > u) { plain(m, 0x17191a).quad([u * w, y0, -0.35], [v * w, y0, -0.35], [v * w, y1, -0.35], [u * w, y1, -0.35]); if (isNear()) { white(m, 0.7, 0xc9ccca); m.quad([u * w, y0, 0], [v * w, y0, 0], [v * w, y0, -0.35], [u * w, y0, -0.35]); m.look({ col: 0xfff2dc, rough: 0.5, glow: 0.7 }); const q = (u + v) / 2 * w; m.quad([q - 0.6, y1 - 0.22, -0.33], [q + 0.6, y1 - 0.22, -0.33], [q + 0.6, y1 - 0.14, -0.33], [q - 0.6, y1 - 0.14, -0.33]) } } } } }
  }); void from
}
/** South-east face: one small, one narrow and two wide windows a storey, seen in full in both aerials. */
export function lake(m: Mesher, c: Ctx) {
  const spans = [[0, 0.03], [0.07, 0.21], [0.26, 0.585], [0.635, 0.945]] as const; decks(m, c, S, E, spans.slice(1))
  on(m, S, E, w => { const d = isNear() ? -0.2 : 0.02; for (let k = 1; k <= 3; k++) { const y1 = top(k), y0 = y1 - VIS, up = k === 3 ? SEEC_TOP : top(k + 1) - VIS; white(m, R.age, R.col); m.quad([0, y1, 0], [w, y1, 0], [w, up, 0], [0, up, 0]); if (k === 1) m.quad([0, 16.4, 0], [w, 16.4, 0], [w, y0, 0], [0, y0, 0]); let x = 0
      for (const [u, v] of [...spans, [1, 1]] as const) { white(m, R.age, R.col); if (u * w > x) m.quad([x, y0, 0], [u * w, y0, 0], [u * w, y1, 0], [x, y1, 0]); if (v > u) { if (isNear()) { m.quad([u * w, y0, 0], [v * w, y0, 0], [v * w, y0, d], [u * w, y0, d]); m.quad([u * w, y1, d], [v * w, y1, d], [v * w, y1, 0], [u * w, y1, 0]); m.quad([u * w, y0, 0], [u * w, y0, d], [u * w, y1, d], [u * w, y1, 0]); m.quad([v * w, y0, d], [v * w, y0, 0], [v * w, y1, 0], [v * w, y1, d]) } const n = Math.max(1, Math.round((v - u) * w / 1.35)); m.glass(PANE.ribbon[0], PANE.ribbon[1], 0.5, 111 + k * 7 + Math.round(u * 20), { rooms: ROOMS.office, spandrel: 0, joints: 2 }).quad([u * w, y0, d], [v * w, y0, d], [v * w, y1, d], [u * w, y1, d], 0, k, n, k + 1) } x = v * w } } })
}
export function back(m: Mesher, c: Ctx) {
  const e = SEEC.slice(3, 7), n = [...SEEC.slice(6), SEEC[0]]; ribbon(m, c, e, { ...R, low: 1, foot: 16.4, seed: 121 }); for (let i = 0; i + 1 < e.length; i++) decks(m, c, e[i], e[i + 1], [[0.06, 0.94]]); ribbon(m, c, n, { ...R, low: 1, seed: 127 }); if (!isNear()) return
  on(m, e[0], e[1], w => { m.look({ col: 0xb9bcbb, rough: 0.6, age: 0.6 }); for (const x of [0.6, w * 0.52]) m.bar([x, ground(c, e[0]), 0.14], [x, SEEC_TOP, 0.14], 0.07, 0.07, 6) })
}
/**
 * Very white roof as in the owner's view 30: plant house over the stair box, a chiller of six fans on a low frame, four pipes to the north-west edge, a dozen vents. The aerials of 21 August 2026
 * show solar sheets over the middle of it (this file before commit "view 30" had them); the owner's picture decides.
 */
export function deck(m: Mesher) {
  roof(m, SEEC, SEEC_ROOF, SEEC_TOP, 0xf4f5f3, [], 0); const L: P = [0.82, 0.572], X: P = [0.572, -0.82], turn = Math.atan2(L[1], L[0]) * 180 / Math.PI, put = (u: number, v: number, f: () => void) => { m.push().move(476.5 + L[0] * u + X[0] * v, SEEC_ROOF, 545.4 + L[1] * u + X[1] * v).turn(turn); f(); m.pop() }, GREY = 0xb4b8b8
  put(35.4, 3.4, () => { plain(m, GREY, 0.7, 0.6).box(0, 0, 0, 9.4, 2.5, 5); if (!isNear()) return; plain(m, 0x8f9596, 0.7, 0.6).box(-2.6, 2.5, 0.2, 3, 0.7, 2.6); m.box(2.2, 2.5, -0.4, 2.2, 0.5, 2.2); plain(m, 0x3a3f41).quad([-3.4, 0.3, 2.52], [3.4, 0.3, 2.52], [3.4, 1.9, 2.52], [-3.4, 1.9, 2.52]); m.look({ tex: PATTERN.slats, pitch: 0.16, fill: 0.6, col: 0x9aa0a0 }, BUCKET.CUT).quad([-3.4, 0.3, 2.56], [3.4, 0.3, 2.56], [3.4, 1.9, 2.56], [-3.4, 1.9, 2.56]) }); put(43, 1.8, () => plain(m, 0xc6caca, 0.7, 0.6).box(0, 0, 0, 2.2, 2, 2))
  put(14.6, 14, () => { plain(m, 0x9ba1a2, 0.7, 0.6).box(0, 0.35, 0, 7.6, 0.25, 6); plain(m, GREY, 0.6, 0.5).box(0, 0.6, 0, 5.6, 2, 3.8); if (!isNear()) return; for (const x of [-3.4, 0, 3.4]) for (const z of [-2.6, 2.6]) m.box(x, 0, z, 0.2, 0.35, 0.2); m.look({ tex: PATTERN.slats, pitch: 0.12, fill: 0.55, col: 0x5d6466 }, BUCKET.CUT); for (const s of [-1, 1]) m.quad([-2.7 * s, 0.8, 1.93 * s], [2.7 * s, 0.8, 1.93 * s], [2.7 * s, 2.3, 1.93 * s], [-2.7 * s, 2.3, 1.93 * s]); for (const x of [-1.85, 0, 1.85]) for (const z of [-0.95, 0.95]) { plain(m, 0xcfd3d2, 0.5, 0.4); m.bar([x, 2.6, z], [x, 2.85, z], 0.82, 0.82, 12); plain(m, 0x2b2f30).bar([x, 2.6, z], [x, 2.78, z], 0.72, 0.72, 12, true) } })
  if (!isNear()) return; for (let i = 0; i < 4; i++) put(13 + i * 0.9, 6, () => { m.look({ col: 0xd3d6d5, rough: 0.5, metal: 0.3, age: 0.4 }).bar([0, 0.4, 5.4], [0, 0.4, -5], 0.09, 0.09, 6); for (const z of [-4, 0, 4]) m.box(0, 0, z, 0.3, 0.32, 0.12) })
  for (const [u, v] of [[24, 11], [30, 12], [36, 11.5], [42, 10], [22, 17], [28, 18], [34, 17], [40, 16], [21, 22], [26, 23.5], [31, 23], [19.5, 26]] as const) put(u, v, () => { plain(m, 0xc3c7c6, 0.7, 0.6).bar([0, 0, 0], [0, 0.45, 0], 0.13, 0.13, 6); m.box(0, 0.45, 0, 0.42, 0.1, 0.42, '') }); put(27, 26, () => plain(m, 0x7d8384, 0.7, 0.6).box(0, 0, 0, 2.6, 0.55, 0.7))
}
/** guess: place of the name. The data for this building carries "Ceipal", the parapet towards the dome is blank in 2026; so it hangs over the stair box, towards iLabs. */
export const sign = (m: Mesher) => { const a = mix(SEEC[0], S, BOX[0]), b = mix(SEEC[0], S, BOX[1]), o = shift([a, b], 1.1); on(m, o[0], o[1], w => { m.look({ col: 0x1f6fb5, rough: 0.5, glow: 0.85 }); words(m, 'CEIPAL', w * 0.78, 25.6, 1.12, 1.3, { d: 0.14, mid: true, w: 0.2 }) }) }
