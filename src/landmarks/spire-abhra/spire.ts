import { ROOMS, type Mesher } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import { BAND, DECK, face, FOOT, len, near, on, type P, PITCH, T100, T110, top, under } from './frame'
/** RMZ Spire. Every number about storeys, bays and gold lines is counted in the pictures named in docs/research/landmarks/spire-abhra.md; what is not says guess. */
export const GOLD = { tex: TEX.acp_panel, col: 0xb98f58, rough: 0.45, metal: 0.35, age: 0.15 }, FIN = { col: 0xc3c7ca, rough: 0.5, metal: 0.25, age: 0.2 }, WHITE = { tex: TEX.plaster_clean, col: 0xdedcd5, rough: 0.85, age: 0.35 }, GREY = { tex: TEX.acp_panel, col: 0x77797a, rough: 0.6, age: 0.2 }, DARK = { col: 0x202325, rough: 0.9 }
const [TINT, MIRROR] = PANE.ribbon, BAY = 2.36
/** Outer edge of the fins and depth of the terraces. */
const OUT = 0.5, DEEP = 3.2
interface Zone { a: number; b: number; y0: number; y1: number }
/** One long face: panes with fins and sunshades, open planted terraces, gold uprights [x, y0, y1]. All shares of the length, from the left end as seen from outside. */
interface Long { a: P; b: P; roof: number; zones: Zone[]; open: Zone[]; posts: [number, number, number][]; seed: number }
const Y = (k: number) => BAND + k * PITCH
/** South-east faces. Terraces and uprights: panorama of August 2026 and the owner's photo; both towers share the levels of their gold lines. */
export const SE100: Long = { a: T100.s, b: T100.e, roof: T100.roof, seed: 11, zones: [{ a: 0, b: 0.66, y0: Y(13), y1: T100.roof }, { a: 0.66, b: 1, y0: Y(12), y1: T100.roof }, { a: 0, b: 0.32, y0: Y(6), y1: Y(12) }, { a: 0.32, b: 1, y0: Y(7), y1: Y(12) }, { a: 0, b: 1, y0: Y(0), y1: Y(6) }],
  open: [{ a: 0, b: 0.66, y0: Y(12), y1: Y(13) }, { a: 0.32, b: 1, y0: Y(6), y1: Y(7) }], posts: [[0.66, Y(12), T100.roof], [0.32, Y(6), Y(12)], [0.65, Y(0), Y(6)]] }
export const SE110: Long = { a: T110.s, b: T110.e, roof: T110.roof, seed: 23, zones: [{ a: 0, b: 0.66, y0: Y(19), y1: T110.roof }, { a: 0.66, b: 1, y0: Y(18), y1: T110.roof }, { a: 0, b: 0.4, y0: Y(12), y1: Y(18) }, { a: 0.4, b: 1, y0: Y(13), y1: Y(18) }, { a: 0, b: 0.64, y0: Y(7), y1: Y(12) }, { a: 0.64, b: 1, y0: Y(6), y1: Y(12) }, { a: 0, b: 1, y0: Y(0), y1: Y(6) }],
  open: [{ a: 0, b: 0.66, y0: Y(18), y1: Y(19) }, { a: 0.4, b: 1, y0: Y(12), y1: Y(13) }, { a: 0, b: 0.64, y0: Y(6), y1: Y(7) }], posts: [[0.66, Y(18), T110.roof], [0.4, Y(12), Y(18)], [0.64, Y(6), Y(12)], [0.4, Y(0), Y(6)]] }
/**
 * North-west faces, counted in the aerial view 26: dark glass at both ends with a framed slot every fourth storey, two open service bays with a slab in each storey, and between them a core clad in
 * a chequer of light and dark grey panels, one row to a storey, that stands forward and a storey higher than the roof. cut: ends of the five fields as shares of the length; cols: widths of the
 * panels in the picture (any unit); slits: lines of narrow windows, shares of the core; deep: first slot below the roof. guess: 0.9 m forward, depth of the bays and of the core.
 */
interface Back { a: P; b: P; roof: number; cut: readonly [number, number, number, number]; cols: readonly number[]; slits: readonly number[]; deep: number; seed: number }
export const NW100: Back = { a: T100.n, b: T100.w, roof: T100.roof, cut: [0.2, 0.29, 0.69, 0.78], cols: [20, 25, 30, 20, 23, 54, 18, 25, 20, 22, 18, 28, 47, 25, 15, 30, 15, 35], slits: [0.14, 0.425, 0.565, 0.855], deep: 10, seed: 37 }
export const NW110: Back = { a: T110.n, b: T110.w, roof: T110.roof, cut: [0.184, 0.286, 0.69, 0.8], cols: [30, 25, 22, 25, 24, 50, 25, 52, 30, 30, 30, 50, 25, 50, 30, 28, 22, 25, 22], slits: [0.106, 0.35, 0.639, 0.887], deep: 7.6, seed: 41 }
const bays = (w: number) => Math.max(1, Math.round(w / BAY))
/** Bays of a face in one storey: 27 on Tower 100, 30 on Tower 110. */
export const count = (f: Long, y = Y(1)) => f.zones.filter(z => z.y0 <= y && z.y1 > y).reduce((n, z) => n + bays((z.b - z.a) * len(f.a, f.b)), 0)
const rowsOf = (z: Zone) => Math.round((z.y1 - z.y0) / PITCH)
/** Glass and gold lines of a long face. */
export function skin(m: Mesher, f: Long) {
  const L = len(f.a, f.b)
  on(m, f.a, f.b, () => {
    for (const z of f.zones) {
      const x0 = z.a * L, x1 = z.b * L, n = bays(x1 - x0), v0 = Math.round((z.y0 - BAND) / PITCH), rows = rowsOf(z)
      m.glass(TINT, MIRROR, 0.42, f.seed + v0, { rooms: ROOMS.office, spandrel: 0.3, joints: near() ? 1 : 2 }); face(m, x0, x1, z.y0, z.y1, 0, 0, v0, n * (near() ? 2 : 1), v0 + rows)
    }
    // The relief runs up to a thin pale coping; the names stand in front of it (aerial view 07).
    m.look(WHITE); face(m, 0, L, f.roof - 0.45, f.roof, 0.06)
    m.look(GOLD)
    for (const y of new Set(f.zones.map(z => z.y0))) for (const z of f.zones) if (z.y0 === y) near() ? m.box((z.a + z.b) / 2 * L, y - 0.3, 0.1, (z.b - z.a) * L, 0.5, 1.2, 'n') : face(m, z.a * L, z.b * L, y - 0.35, y + 0.25, 0.3)
    for (const [u, y0, y1] of f.posts) near() ? m.box(u * L, y0, 0.15, 0.62, y1 - y0, 0.9, 'ntb') : face(m, u * L - 0.35, u * L + 0.35, y0, y1, 0.4)
    for (const z of f.open) terrace(m, z.a * L, z.b * L, z.y0, z.y1)
  })
}
export function back(m: Mesher, f: Back) {
  const L = len(f.a, f.b), [p, q, r, s] = f.cut.map(v => v * L), rows = Math.round((f.roof - BAND) / PITCH), n = near(), Y1 = f.roof + PITCH, Z = 0.9, D = 2.4, IN = -7
  on(m, f.a, f.b, () => {
    m.look(GOLD); n ? m.box(L / 2, BAND - 0.3, 0.1, L, 0.5, 1.2, 'n') : face(m, 0, L, BAND - 0.35, BAND + 0.25, 0.3); if (n) for (const x of [0.2, L - 0.2]) m.box(x, BAND, 0.12, 0.35, f.roof - BAND, 0.4, 'ntb')
    for (const [x0, x1] of [[0, p], [s, L]]) {
      m.glass(TINT, MIRROR, 0.42, f.seed + Math.round(x0), { rooms: ROOMS.office, spandrel: 0.27, joints: n ? 1 : 2 }); face(m, x0, x1, BAND, f.roof, 0, 0, 0, bays(x1 - x0) * (n ? 2 : 1), rows); m.look(GREY); face(m, x0, x1, f.roof - 0.5, f.roof, 0.05)
      if (n) { const w = (x1 - x0) * 0.62, c = (x0 + x1) / 2; for (let y = f.roof - f.deep; y > BAND + PITCH; y -= 4 * PITCH) { m.look({ ...GREY, col: 0x8d9293 }); m.box(c, y - 0.65, 0.06, w + 0.3, 1.3, 0.14, 'n'); m.look(DARK); face(m, c - w / 2, c + w / 2, y - 0.5, y + 0.5, 0.135) } }
    }
    // Service bays: slab, back wall and a machine in each storey.
    for (const [x0, x1, e] of [[p, q, 0], [r, s, 1]]) {
      const w = x1 - x0, c = (x0 + x1) / 2; m.look({ tex: TEX.concrete, col: n ? 0x777d7e : 0x50585a }); face(m, x0, x1, BAND, f.roof, n ? -D : 0); if (!n) continue
      if (e) m.quad([x1, BAND, -D], [x1, BAND, 0], [x1, f.roof, 0], [x1, f.roof, -D]); else m.quad([x0, BAND, 0], [x0, BAND, -D], [x0, f.roof, -D], [x0, f.roof, 0]); m.look({ ...GREY, col: 0xa4a9a9 }); m.box(e ? x1 : x0, BAND, 0.05, 0.25, f.roof - BAND, 0.3, 'ntb')
      m.look({ tex: TEX.concrete, col: 0x9ca1a1 }); under(m, x0, x1, -D, 0, f.roof - 1.12); m.box(c, f.roof - 1.12, -0.15, w, 1.12, 0.3, 'ewt')
      for (let k = 0; k < rows; k++) { const y = BAND + k * PITCH; m.look({ tex: TEX.concrete, col: 0x9ca1a1 }); m.box(c, y - 0.3, -D / 2, w, 0.4, D, 'new'); m.look({ col: k & 1 ? 0x34393b : 0x2a2e30, rough: 0.8 }); m.box(c - w * 0.18, y + 0.1, -1.5, w * 0.3, 1.7, 1, 'nb'); m.box(c + w * 0.24, y + 0.1, -1.6, w * 0.24, 1.3, 0.9, 'nb') }
    }
    // Core.
    const sum = f.cols.reduce((a, b) => a + b, 0), W = r - q, LIGHT = { tex: TEX.acp_panel, col: n ? 0xa7abac : 0x868d90, rough: 0.55, age: 0.2 }; m.look(LIGHT); face(m, q, r, BAND, Y1, Z); m.quad([q, BAND, IN], [q, BAND, Z], [q, Y1, Z], [q, Y1, IN]); m.quad([r, BAND, Z], [r, BAND, IN], [r, Y1, IN], [r, Y1, Z]); m.quad([r, f.roof - 1.1, IN], [q, f.roof - 1.1, IN], [q, Y1, IN], [r, Y1, IN]); top(m, q, r, IN, Z, Y1)
    if (!n) return
    m.look({ ...LIGHT, col: 0x64747a }); let u = q; f.cols.forEach((c, i) => { const v = u + c / sum * W; for (let k = i & 1; k <= rows; k += 2) face(m, u, v, BAND + k * PITCH, Math.min(Y1, BAND + (k + 1) * PITCH), Z + 0.02); u = v })
    m.look(DARK); for (const e of f.slits) for (let k = 0; k <= rows; k++) face(m, q + e * W - 0.35, q + e * W + 0.35, BAND + k * PITCH + 0.2, BAND + k * PITCH + 1.7, Z + 0.04)
  })
}
/** Lattice bridge that joins the towers at the level of the twelfth row (view 26). Seen from the north-west only; estimated: height +-3 m; guess: width, distance from the edge. */
export function bridge(m: Mesher) {
  const l = len(T100.w, T110.n), y = Y(12), H = 4.4, n = 7
  on(m, T100.w, T110.n, () => {
    m.look({ tex: TEX.concrete, col: 0x9da1a2 }); m.box(l / 2, y - 0.25, -3.5, l, 0.25, 4, 'ew'); m.look({ col: 0xc9cdce, rough: 0.5, metal: 0.3 })
    for (const z of [-1.6, -5.4]) { for (const h of [0, H]) m.box(l / 2, y + h, z, l, 0.22, 0.22, 'ew'); for (let i = 0; i < n; i++) { const a = l * i / n, b = l * (i + 1) / n, d = i & 1; m.bar([a, y + (d ? H : 0.2), z], [b, y + (d ? 0.2 : H), z], 0.09, 0.09, 4); if (i) m.bar([a, y, z], [a, y + H, z], 0.07, 0.07, 4) } }
  })
}
/** A storey left open: white back wall with glass, white columns, a slab that stands out. */
function terrace(m: Mesher, x0: number, x1: number, y0: number, y1: number) {
  if (!near()) { m.look({ col: 0x8d8b84, rough: 0.9 }); face(m, x0, x1, y0 + 1, y1, 0); m.look(WHITE); face(m, x0, x1, y0 - 0.35, y0 + 0.5, 0.5); m.look({ tex: TEX.lawn, col: 0x4c5d34 }); face(m, x0, x1, y0 + 0.5, y0 + 1, 0.3); return }
  m.glass(0x53686c, 0.3, 0.55, 5, { rooms: ROOMS.lobby, spandrel: 0, joints: 1 }); face(m, x0, x1, y0, y1, -DEEP, 0, 0, Math.round((x1 - x0) / 1.9), 1)
  m.look(WHITE); under(m, x0, x1, -DEEP, 0, y1); for (const [x, d] of [[x0, 1], [x1 - 0.25, -1]]) d > 0 ? m.quad([x, y0, 0], [x, y0, -DEEP], [x, y1, -DEEP], [x, y1, 0]) : m.quad([x, y0, -DEEP], [x, y0, 0], [x, y1, 0], [x, y1, -DEEP])
  m.look({ tex: TEX.footpath_tile, col: 0xb4aea2 }); top(m, x0, x1, -DEEP, 0.6, y0 + 0.02)
  m.look(WHITE); m.box((x0 + x1) / 2, y0 - 0.45, 0.35, x1 - x0, 0.45, 0.9, 'n'); const n = Math.max(2, Math.round((x1 - x0) / 9.4))
  for (let i = 0; i <= n; i++) m.box(x0 + 0.5 + (x1 - x0 - 1) * i / n, y0, -0.8, 0.95, y1 - y0, 0.95, 'tb')
}
/**
 * The relief: a silver fin at every bay and, in every bay and storey, a level blade between the fins. The blades of neighbouring bays lie a quarter of a storey apart (0.26, measured
 * in the owner's photo), so that no level line runs through. From far away the glass draws the grid instead (joints: 2), which does not flicker.
 */
export function relief(m: Mesher, f: Long, y0: number, y1: number) {
  const L = len(f.a, f.b)
  on(m, f.a, f.b, () => {
    m.look(FIN)
    for (const z of f.zones) {
      const lo = Math.max(z.y0, y0), hi = Math.min(z.y1, y1); if (hi - lo < 1) continue
      const xa = z.a * L, n = bays((z.b - z.a) * L), w = (z.b - z.a) * L / n, end = Math.min(hi, f.roof - 0.45)
      for (let i = 0; i <= n; i++) if (i > 0 && i < n || (i ? z.b === 1 : z.a === 0)) m.box(xa + i * w, lo, OUT / 2 + 0.05, 0.13, end - lo, OUT, 'ntb')
      for (let y = z.y0; y < hi - 0.5; y += PITCH) for (let i = 0; i < n; i++) {
        const h = y + (i & 1 ? 1.04 : 0) + 0.08; if (h < lo || h > end || h < z.y0 + 0.5) continue
        const a = xa + i * w + 0.065, b = a + w - 0.13
        m.quad([a, h + 0.14, 0.02], [b, h + 0.14, 0.02], [b, h, OUT], [a, h, OUT]); face(m, a, b, h, h + 0.13, OUT); m.quad([a, h + 0.13, OUT], [b, h + 0.13, OUT], [b, h + 0.27, 0.02], [a, h + 0.27, 0.02])
      }
    }
  })
}
/** Small brackets half-way up between two blades, on both sides of a fin. Seen from near by only. */
export function brackets(m: Mesher, f: Long, y0: number, y1: number) {
  const L = len(f.a, f.b)
  on(m, f.a, f.b, () => { m.look(FIN); for (const z of f.zones) { const n = bays((z.b - z.a) * L), w = (z.b - z.a) * L / n; for (let y = Math.max(z.y0, y0); y < Math.min(z.y1, y1) - 2; y += PITCH) for (let i = 1; i < n; i++) { const x = z.a * L + i * w, h = y + (i & 1 ? 2.6 : 2.1); m.quad([x + 0.065, h, 0.05], [x + 0.35, h + 0.05, 0.05], [x + 0.065, h + 0.12, OUT], [x + 0.065, h + 0.02, OUT]) } } })
}
/** Fields of the front on the road, from the left (east) corner: 10 bays, gold upright, 12 bays. The left field runs down to the ground floor, 21 rows of windows; the right one stops at the gold band, 18 rows. */
export const FRONT = { split: 0.442, left: 10, right: 12 }
export function front(m: Mesher) {
  const L = len(T100.e, T100.n), xs = FRONT.split * L, R = T100.roof
  on(m, T100.e, T100.n, () => {
    const nl = near() ? 2 : 1
    m.glass(TINT, MIRROR, 0.42, 3, { rooms: ROOMS.office, spandrel: 0.27, joints: near() ? 1 : 2 }); face(m, 0, xs, BAND, R, 0, 0, 0, FRONT.left * nl, 19); face(m, xs, L, BAND, R, 0, FRONT.left * nl, 0, (FRONT.left + FRONT.right) * nl, 19); face(m, 0, xs, FOOT, BAND, 0, 0, 0, FRONT.left * nl, 3)
    m.look({ ...GREY, col: 0x484d4f }); face(m, 0, L, R - 2.6, R, 0.05)
    // Grey panels in front of the floors, a quarter of each storey.
    if (near()) { for (let k = 0; k < 18; k++) face(m, 0, L, BAND + k * PITCH - 0.35, BAND + k * PITCH + 0.72, 0.04); for (let k = 0; k < 3; k++) face(m, 0, xs, FOOT + k * DECK - 0.3, FOOT + k * DECK + 0.6, 0.04) }
    m.look(GOLD); for (const [x, y0] of [[0.3, FOOT], [xs, FOOT], [L - 0.3, BAND]]) near() ? m.box(x, y0, 0.2, 0.7, R - y0, 0.8, 'ntb') : face(m, x - 0.35, x + 0.35, y0, R, 0.4)
    near() ? m.box((xs + L) / 2, BAND - 0.35, 0.2, L - xs, 0.6, 0.9, 'n') : face(m, xs, L, BAND - 0.35, BAND + 0.25, 0.4)
    near() ? m.box(xs / 2, FOOT - 0.35, 0.2, xs, 0.6, 0.9, 'n') : face(m, 0, xs, FOOT - 0.35, FOOT + 0.25, 0.4)
    if (near()) { m.look(FIN); for (let i = 1; i < FRONT.left; i++) m.box(xs * i / FRONT.left, FOOT, 0.22, 0.12, R - 0.3 - FOOT, 0.42, 'ntb'); for (let i = 1; i < FRONT.right; i++) m.box(xs + (L - xs) * i / FRONT.right, BAND, 0.22, 0.12, R - 0.3 - BAND, 0.42, 'ntb') }
  })
}
/** The faces that look at each other across the gap and the south-west end: flat glass in ribbons, a gold line in the middle, no fins. */
export function flat(m: Mesher) {
  for (const [a, b, roof, seed, mid] of [[T110.e, T110.n, T110.roof, 51, 0.5], [T110.w, T110.s, T110.roof, 53, 0.5], [T100.w, T100.s, T100.roof, 57, 0.5]] as const) {
    const L = len(a, b), rows = Math.round((roof - BAND) / PITCH), n = bays(L)
    on(m, a, b, () => {
      m.glass(TINT, MIRROR, 0.42, seed, { rooms: ROOMS.office, spandrel: 0.38, joints: 1 }); face(m, 0, L, BAND, roof, 0, 0, 0, n * 2, rows); m.look(GREY); face(m, 0, L, roof - 0.6, roof, 0.05)
      m.look(GOLD); for (const x of [0.3, mid * L, L - 0.3]) near() ? m.box(x, BAND, 0.12, 0.7, roof - BAND, 0.5, 'ntb') : face(m, x - 0.35, x + 0.35, BAND, roof, 0.3)
      if (near()) { m.look({ col: 0x8c8f90, rough: 0.5 }); for (let k = 1; k < rows; k++) face(m, 0, L, BAND + k * PITCH - 0.05, BAND + k * PITCH + 0.12, 0.05) }
    })
  }
}
/** The strip between the towers, its garden on top, and the three open decks for cars all round both towers. */
const RUNS: readonly { a: P; b: P }[] = [{ a: T110.s, b: T100.e }, { a: T100.n, b: T110.w }, { a: T110.w, b: T110.s }]
export function decks(m: Mesher) {
  const L = len(T100.e, T100.n), xs = FRONT.split * L
  RUNS.forEach((r, i) => on(m, r.a, r.b, () => band(m, 0, len(r.a, r.b), i === 1 ? 0.35 : 5, i === 0 ? 0.35 : 5)))
  on(m, T100.e, T100.n, () => { const x1 = xs + (L - xs) * 0.53, lo = FOOT - 0.3, hi = BAND - 0.3; band(m, xs, x1, 0, 0); if (!near()) return
    m.look({ tex: TEX.concrete, col: 0x9d9b95 }); m.quad([xs + 0.02, lo, 0], [xs + 0.02, lo, -5], [xs + 0.02, hi, -5], [xs + 0.02, hi, 0]); m.quad([x1, lo, -5], [x1, lo, -0.4], [x1, hi, -0.4], [x1, hi, -5])
    // Backs of the front where the decks of the two long sides end behind it.
    for (const [a, b, z, y0, y1] of [[0, 5, -0.12, lo, hi], [L - 5, L, -0.12, lo, FOOT + 7.8], [L - 5, L, -0.45, FOOT + 7.8, hi]]) m.quad([b, y0, z], [a, y0, z], [a, y1, z], [b, y1, z]) })
  // The smooth pale board on the right part of the front that carries two names, round the corner by one bay.
  on(m, T100.e, T100.n, () => { m.look({ tex: TEX.acp_panel, col: 0xc9cbca, rough: 0.55, age: 0.15 }); const x0 = xs + (L - xs) * 0.53; near() ? m.box((x0 + L) / 2, FOOT - 0.42, 0.35, L - x0, 8.22, 0.9, 'n') : face(m, x0, L, FOOT, FOOT + 7.8, 0.6); m.look(DARK); face(m, x0, L, FOOT + 7.8, BAND, -0.4) })
  m.look({ tex: TEX.lawn, col: 0x55703a }); m.cap([T100.w, T100.s, T110.e, T110.n], BAND - 0.05)
  m.look(WHITE); for (const [a, b] of [[T100.w, T110.n], [T110.e, T100.s]] as const) on(m, a, b, () => { const l = len(a, b); near() ? m.box(l / 2, BAND - 0.35, -0.1, l, 1.35, 0.4, 'ew') : face(m, 0, l, BAND - 0.35, BAND + 1, 0.1) })
}
/** Planter boxes that stand out of the deck parapets, in metres from the corner at the road [from, to]: read off view 31 for Tower 100 (+-1.5 m). guess: that Tower 110 and the north-west side repeat them. */
export const BOXES = [0, 70].flatMap(o => [[1.5, 10.8], [16.8, 22.6], [28.7, 46], [52.4, 58.4]].map(([a, b]) => [a + o, b + o] as const))
export const boxes = (m: Mesher) => { for (const [r, turn] of [[RUNS[0], true], [RUNS[1], false]] as const) { const L = len(r.a, r.b); on(m, r.a, r.b, () => { for (const [p, q] of BOXES) for (let k = 0; k < 3; k++) { const y = FOOT + k * DECK, a = turn ? L - q : p, b = turn ? L - p : q; m.look(WHITE); m.box((a + b) / 2, y + 0.15, 0.78, b - a, 0.75, 0.76, 'nt'); m.look({ tex: TEX.leaf_litter, col: 0x5f5a38, rough: 0.95 }); top(m, a, b, 0.4, 1.16, y + 0.86) } }) } }
/** Parapets of the decks, dark between them. The dark wall stops `in0` and `in1` before the ends: 5 m where decks go on round the corner. */
function band(m: Mesher, x0: number, x1: number, in0: number, in1: number) {
  const D = near() ? 5 : 0
  m.look(DARK); face(m, D ? x0 + in0 : x0, D ? x1 - in1 : x1, FOOT, BAND - 0.3, -D)
  if (near()) { m.look({ tex: TEX.concrete, col: 0x9d9b95 }); for (let k = 1; k <= 3; k++) { under(m, x0, x1, -D, 0, FOOT + k * DECK - 0.31); top(m, x0, x1, -D, 0, FOOT + (k - 1) * DECK) } }
  for (let k = 0; k < 3; k++) {
    const y = FOOT + k * DECK
    m.look(WHITE); near() ? m.box((x0 + x1) / 2, y - 0.35, 0.05, x1 - x0, 1.35, 0.7, '') : face(m, x0, x1, y - 0.35, y + 1, 0.1)
    if (near()) { m.look(GOLD); face(m, x0, x1, y + 0.92, y + 1.04, 0.42) }
  }
  if (!near()) return
  m.look(WHITE); const n = Math.max(1, Math.round((x1 - x0) / 11.5)); for (let i = 0; i <= n; i++) m.box(x0 + 1.9 + (x1 - x0 - 3.8) * i / n, FOOT - 0.3, -1.1, 1.2, BAND - FOOT, 1.2, 'tb')
}
/** Tall ground floor: square pale columns on the outline, glass with a white grid behind them. The front has five columns, 11.5 m apart. */
export const COLS = { front: 5, size: 1.5, back: 4.2 }
export function foot(m: Mesher, y0: number) {
  const runs = [[T110.s, T100.e, 13], [T100.e, T100.n, 4], [T100.n, T110.w, 13], [T110.w, T110.s, 4]] as const, B = near() ? COLS.back : 1.6
  for (const [a, b, n] of runs) { const L = len(a, b); on(m, a, b, () => {
    const lane = a === T110.s, d0 = lane ? L - 46.2 : L - B, d1 = L - 12.1 /* three bays on the lane are wide dark doorways without a grid (view 31) */
    m.glass(0x5e7b7c, 0.35, 0.7, 7, { rooms: ROOMS.lobby, spandrel: 0.12, joints: 2 }); face(m, B, d0, y0, FOOT, -B, 0, 0, Math.round((d0 - B) / 1.9), 2); if (lane) { face(m, d1, L - B, y0, FOOT, -B, 0, 0, Math.round((L - B - d1) / 1.9), 2); m.glass(0x171b1d, 0.2, 0.5, 9, { rooms: ROOMS.lobby, spandrel: 0, joints: 0 }); face(m, d0, d1, y0, FOOT, -B, 0, 0, 6, 1) }
    m.look({ tex: TEX.concrete, col: 0xb7b4ad }); if (near()) { under(m, 0, L, -B, 0, FOOT - 0.36); m.look(FIN); m.box(B, y0, -B, 0.5, FOOT - y0, 0.5, 'tb') }
    m.look({ tex: TEX.granite_clad, col: 0xc9c4b9, rough: 0.6 }); for (let i = 0; i <= n; i++) { const x = COLS.size / 2 + (L - COLS.size) * i / n; near() ? m.box(x, y0, -COLS.size / 2, COLS.size, FOOT - 0.3 - y0, COLS.size, 'tb') : face(m, x - 0.75, x + 0.75, y0, FOOT, 0) }
  }) }
}
/** Roof slabs and parapets. */
export function roofs(m: Mesher) {
  for (const T of [T100, T110]) {
    const ring = [T.e, T.n, T.w, T.s]; m.look({ tex: TEX.concrete, col: 0xb9b7b0, rough: 0.9 }); m.cap(ring, T.roof - 1.1)
    m.look({ ...WHITE, col: 0xd9d5c9 }); ring.forEach((a, i) => { const b = ring[(i + 1) % 4], L = len(a, b); on(m, a, b, () => { top(m, 0, L, -0.4, 0.08, T.roof); if (near()) m.quad([L, T.roof - 1.1, -0.4], [0, T.roof - 1.1, -0.4], [0, T.roof, -0.4], [L, T.roof, -0.4]) }) })
  }
}
/** Roof plant as in the aerial views 01, 02, 06 and 07: solar roof on white columns that open like trees along the south-east edge, a steel trellis beside it, four green cooling towers in a row
 *  along the south-west edge, crowded plant rooms and ducts, a mast at the east corner; the north-east end of Tower 110 is bare. Rooms: share of the length, z, width, height, depth, good to about 3 m; guess: the small ones. */
const FANS = [-25, -30.5, -36, -41.5], ROOMS_UP = [[0.24, -38, 10, 5.5, 9], [0.72, -43, 11, 4.6, 7], [0.5, -36, 4.4, 3.4, 4], [0.62, -33, 5, 3.8, 4], [0.4, -43, 5, 3, 5], [0.55, -44, 4, 2.6, 4], [0.46, -29, 4, 2.4, 3.4], [0.34, -30, 3.6, 3.2, 3.6], [0.8, -34, 4, 2.8, 5], [0.62, -26.5, 6, 1.8, 2.4], [0.88, -42, 3.4, 2.2, 4], [0.74, -28, 5, 2, 2.6]] as const
export function plant(m: Mesher) {
  for (const [T, six, k] of [[T100, 6, 1], [T110, 6, 0.86]] as const) {
    const L = len(T.s, T.e), y = T.roof - 1.1, S = y + 4.9
    on(m, T.s, T.e, () => { // z runs outward, so the roof lies at negative z
      m.look({ col: 0x2b3440, rough: 0.3, metal: 0.3, age: 0.2 }); const a = 4, b = L - 9, c = -4, d = -19
      m.quad([a, S, c], [b, S, c], [b, S + 0.5, d], [a, S + 0.5, d]); m.look({ ...WHITE, tex: TEX.none, col: 0xd5d6d4 }); m.quad([a, S + 0.45, d], [b, S + 0.45, d], [b, S - 0.08, c], [a, S - 0.08, c]); face(m, a, b, S - 0.25, S + 0.02, c + 0.02); m.quad([b, S - 0.25, c], [b, S + 0.3, d], [b, S + 0.52, d], [b, S + 0.02, c]); m.quad([a, S + 0.3, d], [a, S - 0.25, c], [a, S + 0.02, c], [a, S + 0.52, d])
      if (near()) { m.look({ col: 0xc4c9cc, rough: 0.5 }); for (let i = 1; i < 6; i++) { const z = c + (d - c) * i / 6, h = S + 0.5 * i / 6 + 0.03; const e = i === 3 ? 0.2 : 0.05; m.quad([a, h, z + e], [b, h, z + e], [b, h, z - e], [a, h, z - e]) }
        m.look({ ...WHITE, tex: TEX.none }); for (let i = 0; i < six; i++) for (const z of [c - 0.6, d + 1.4]) { const x = a + 1.2 + (b - a - 2.4) * i / (six - 1); m.lathe(x, y, z, [[0.62, 0], [0.34, 0.9], [0.3, 2.6], [0.5, 3.8], [1.2, 4.8]], 6) }
        m.look({ col: 0xb9bdbf, rough: 0.5 }); for (let i = 0; i <= 5; i++) m.box(a + (b - a) * i / 5, S - 0.1, d - 5, 0.18, 0.2, 9.5, 'b'); for (let i = 0; i < 4; i++) m.box((a + b) / 2, S + 0.12, d - 1.5 - i * 2.4, b - a, 0.14, 0.14, 'bew') }
      m.look({ ...WHITE, col: 0xcfd0cc }); for (const [u, z, w, h, e] of near() ? ROOMS_UP : ROOMS_UP.slice(0, 4)) m.box(u * k * L, y, z, w, h, e)
      m.look({ col: 0x6f9a7c, rough: 0.7 }); if (near()) for (const z of FANS) m.box(6, y + 0.6, z, 4.4, 4, 4.4, ''); else m.box(6, y, -33, 4.4, 4.6, 21)
      if (near()) {
        m.look({ col: 0x3c4a42, rough: 0.8 }); for (const z of FANS) for (const q of [-1.1, 1.1]) m.lathe(6, y + 4.6, z + q, [[0.95, 0], [0.95, 0.5], [0.2, 0.3]], 8); m.look({ col: 0xb8bcbc, metal: 0.5, rough: 0.45 }); for (const u of [0.31, 0.57]) m.box(u * k * L, y + 2.1, -32.5, 1.3, 1, 17, '')
        m.look({ col: 0x2f86b5, rough: 0.6 }); m.box(0.2 * k * L, y, -31.6, 4, 2.9, 2.6); m.look({ ...WHITE, tex: TEX.none }); for (const z of [-27, -39]) m.lathe(L - 5, y, z, [[0.32, 0], [0.28, 4.9], [0.01, 4.95]], 6)
        m.look({ col: 0xd8d8d4, rough: 0.6 }); m.bar([L - 3.5, y, -3.5], [L - 3.5, y + 5.4, -3.5], 0.12, 0.08, 6); m.bar([L - 3.5, y + 4.4, -3.5], [L - 1, y + 5, -1.6], 0.09, 0.07, 5); m.box(L - 4.6, y, -4.6, 1.8, 1.6, 1.8) }
    })
  }
}
