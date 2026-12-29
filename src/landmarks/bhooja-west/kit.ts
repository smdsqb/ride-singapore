import type { Look, Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { words } from '../../build/letters'
import { fine, on, type P, parapet, q, rnd, slab } from './frame'
/** Rows of windows in a wall: n bays, f floors from height y with fh each; every window w wide, h high, its sill s above the floor. */
export interface Win { n: number; f: number; y: number; fh: number; w: number; s: number; h: number; x0?: number; x1?: number; skip?: (i: number, k: number) => boolean; bal?: (i: number, k: number) => boolean; frame?: number; rim?: number; pane?: readonly [number, number]; seed?: number; rooms?: number; lit?: number; /** depth of the opening */ deep?: number; /** a side that only faces a gap between two houses: panes without depth */ flat?: boolean }
export const PLASTER = (col: number, age = 0.55, tex = 18): Look => ({ tex, col, rough: 0.86, age })
const mix = (a: number, b: number, t: number) => { const c = (s: number) => Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t); return c(16) << 16 | c(8) << 8 | c(0) }
/** Wall quad whose texture runs on in metres. */
export const face = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z = 0) => { if (x1 - x0 > 0.02 && y1 - y0 > 0.02) q(m, x0, x1, y0, y1, z, x0, y0, x1, y1) }
/** A wall from A to B (left to right, seen from outside) with openings that lie `deep` behind it: jambs, sill board, frame with a middle bar. */
export function wall(m: Mesher, A: P, B: P, y0: number, y1: number, c: Look, w?: Win, extra?: (L: number) => void) {
  on(m, A, B, L => {
    if (!w) { m.look(c); face(m, 0, L, y0, y1); extra?.(L); return }
    const a = w.x0 ?? 0, p = ((w.x1 ?? L) - a) / w.n, d = w.deep ?? 0.2, op: number[][][] = []
    for (let k = 0; k < w.f; k++) { const r: number[][] = []; for (let i = 0; i < w.n; i++) if (!w.skip?.(i, k)) { const x = a + (i + 0.5) * p, y = w.y + k * w.fh + w.s; r.push([x - w.w / 2, x + w.w / 2, y, y + w.h, i, k]) } if (r.length) op.push(r) }
    const pane = (o: number[], x0: number, x1: number, y0: number, y1: number, z: number) => q(m, x0, x1, y0, y1, z, o[4] + (x0 - o[0]) / w.w, o[5] + (y0 - w.y - o[5] * w.fh) / w.fh, o[4] + (x1 - o[0]) / w.w, o[5] + (y1 - w.y - o[5] * w.fh) / w.fh)
    // far away a row of windows is one band in the mixed colour of wall and glass
    if (!fine()) { m.look(c); face(m, 0, L, y0, y1); m.look({ col: mix(c.col ?? 0xffffff, 0x2b3135, Math.min(0.8, w.w / p)), rough: 0.6 }); for (const r of op) q(m, r[0][0], r[r.length - 1][1], r[0][2], r[0][3], 0.06); extra?.(L); return }
    m.look(c); const flat = !!w.flat; if (flat) face(m, 0, L, y0, y1); else { let low = y0; for (const r of op) { const [, , s, t] = r[0]; face(m, 0, L, low, s); let x = 0; for (const o of r) { face(m, x, o[0], s, t); x = o[1] } face(m, x, L, s, t); low = t } face(m, 0, L, low, y1)
      for (const r of op) for (const [x0, x1, s, t] of r) { m.quad([x0, s, 0], [x0, s, -d], [x0, t, -d], [x0, t, 0]); m.quad([x1, s, -d], [x1, s, 0], [x1, t, 0], [x1, t, -d]); m.quad([x0, t, -d], [x1, t, -d], [x1, t, 0], [x0, t, 0]) } }
    // the frame is one pale sheet, the panes lie 2 cm before it
    const z = flat ? 0.03 : -d; m.look({ col: w.frame ?? 0xd9d8d2, rough: 0.5 }); for (const r of op) for (const [x0, x1, s, t] of r) q(m, x0, x1, s, t, z)
    m.glass(...(w.pane ?? PANE.greyGreen), w.lit ?? 0.4, w.seed ?? 7, { spandrel: 0, rooms: w.rooms ?? ROOMS.flat, joints: 0 }); for (const r of op) for (const o of r) { const [x0, x1, s, t] = o, n = x1 - x0 > 2 && !flat ? 3 : 2, e = 0.06, g = (x1 - x0 - e) / n; for (let i = 0; i < n; i++) pane(o, x0 + e + i * g, x0 + (i + 1) * g, s + e, t - e, z + 0.02) }
    if (!flat) { m.look(w.rim === undefined ? { ...c, col: mix(c.col ?? 0xffffff, 0x8b877d, 0.35), age: 0.8 } : { col: w.rim, rough: 0.7, age: 0.4 }); for (const r of op) for (const [x0, x1, s, t] of r) { slab(m, x0 - 0.1, x1 + 0.1, s - 0.09, s + 0.02, w.rim === undefined ? 0 : -0.1, 0.12, 'newb'); if (w.rim !== undefined) slab(m, x0 - 0.12, x1 + 0.12, t, t + 0.14, 0, 0.32); else slab(m, x0 - 0.15, x1 + 0.15, t + 0.05, t + 0.13, 0, 0.42, 'newt') } }
    if (w.bal) for (const r of op) for (const [x0, x1, , , i, k] of r) if (w.bal(i, k)) { const y = w.y + k * w.fh; m.look(c); slab(m, x0 - 0.5, x1 + 0.5, y - 0.14, y, 0, 1.1); slab(m, x0 - 0.5, x1 + 0.5, y, y + 0.32, 1, 1.1); m.look({ col: 0x4a4c4e, rough: 0.5, metal: 0.4 }); slab(m, x0 - 0.5, x1 + 0.5, y + 0.95, y + 1, 1.02, 1.08, 'newb'); m.look({ tex: PATTERN.bars, pitch: 0.14, fill: 0.16, col: 0x4a4c4e }, BUCKET.CUT); q(m, x0 - 0.5, x1 + 0.5, y + 0.32, y + 0.95, 1.05) }
    extra?.(L)
  })
}
/** Curtain wall with modelled mullions: nb bays, nf floors. Works in the frame of `on`. */
export function curtain(m: Mesher, x0: number, x1: number, y0: number, y1: number, nb: number, nf: number, z: number, seed: number, o: { pane?: readonly [number, number]; bar?: number; rooms?: number; lit?: number; spandrel?: number } = {}) {
  m.glass(...(o.pane ?? PANE.petrol), o.lit ?? 0.5, seed, { spandrel: o.spandrel ?? 0.2, rooms: o.rooms ?? ROOMS.office, joints: 1 }); q(m, x0, x1, y0, y1, z, 0, 0, nb, nf); if (!fine()) return
  m.look({ col: o.bar ?? 0x3a3f42, rough: 0.45, metal: 0.4 }); for (let i = 0; i <= nb; i++) { const x = x0 + (x1 - x0) * i / nb; slab(m, x - 0.04, x + 0.04, y0, y1, z, z + 0.1, 'nbt') } for (let k = 0; k <= nf; k++) { const y = y0 + (y1 - y0) * k / nf; q(m, x0, x1, y - 0.05, y + 0.05, z + 0.06) }
}
/** Board with a thin edge; the name in raised plain letters. */
export function board(m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, col: number, text = '', ink = 0xf4f4f0, h = (y1 - y0) * 0.55) {
  m.look({ tex: 23, col, rough: 0.45, glow: text ? 0.12 : 0.05 }); if (fine()) slab(m, x0, x1, y0, y1, z, z + 0.16); else q(m, x0, x1, y0, y1, z + 0.1); if (text && fine()) { m.look({ col: ink, rough: 0.5, glow: 0.8 }); words(m, text, (x0 + x1) / 2, (y0 + y1) / 2 - h * 0.36, z + 0.17, h, { mid: true, d: 0.05, w: 0.17 }) }
}
const FASCIA = [0x2f5f8f, 0xc9c3b4, 0x8a2f2a, 0x2c2f33, 0xd2a63a, 0x3f6b4a, 0xe4e2da, 0x5a4a78]
/** Ground floor of shops on a wall of length L: piers, glass or a roller shutter in each bay, a plain fascia over it (no names: nobody has mapped them). */
export function shops(m: Mesher, L: number, y0: number, h: number, seed: number, c: Look, o: { bay?: number; x0?: number; x1?: number; shut?: number } = {}) {
  const a = o.x0 ?? 0, b = o.x1 ?? L, n = Math.max(1, Math.round((b - a) / (o.bay ?? 4))), p = (b - a) / n, top = y0 + h
  if (!fine()) { m.glass(...PANE.nearBlack, 0.6, seed, { rooms: ROOMS.shop }); q(m, a, b, y0, top - 0.9, 0.05, 0, 0, n, 1); return }
  for (let i = 0; i < n; i++) {
    const x0 = a + i * p + 0.18, x1 = a + (i + 1) * p - 0.18, shut = rnd(seed + i * 3.7) < (o.shut ?? 0.3)
    if (shut) { m.look({ tex: 26, col: [0x6f7f8c, 0x9a9c98, 0x586a5c][i % 3], rough: 0.5, age: 0.7 }); q(m, x0, x1, y0, top - 0.9, -0.3) } else { m.glass(...PANE.nearBlack, 0.85, seed + i, { rooms: ROOMS.shop, spandrel: 0, joints: 0 }); q(m, x0, x1, y0 + 0.1, top - 0.9, -0.35, i, 0.05, i + 1, 0.8); m.look({ col: 0x8d9092, rough: 0.4, metal: 0.5 }); for (let k = 1; k < 3; k++) { const x = x0 + (x1 - x0) * k / 3; q(m, x - 0.03, x + 0.03, y0, top - 0.9, -0.3) } q(m, x0, x1, y0, y0 + 0.12, -0.3) }
    m.look({ tex: 23, col: FASCIA[Math.floor(rnd(seed * 1.3 + i) * FASCIA.length)], rough: 0.5, age: 0.5, glow: 0.1 }); slab(m, x0 - 0.1, x1 + 0.1, top - 0.95, top - 0.12, 0.02, 0.22)
  }
  m.look(c); for (let i = 0; i <= n; i++) { const x = a + i * p; slab(m, Math.max(a + 0.01, x - 0.18), Math.min(b - 0.01, x + 0.18), y0 - 0.3, top - 0.95, -0.4, 0.04, 'nbt') } slab(m, a + 0.01, b - 0.01, top - 0.95, top - 0.01, -0.4, 0.02, 'nt')
  m.look({ tex: 22, col: 0x77736c, rough: 0.5, age: 0.6 }); m.quad([a, y0, 0], [b, y0, 0], [b, y0, -0.4], [a, y0, -0.4])
}
/** Places on a four-cornered roof: s along the first side, t away from it (0..1); things stand turned with the building. */
export function on4(m: Mesher, r: readonly P[], y: number, f: (at: (s: number, t: number, g: () => void) => void) => void) {
  const [A, B, C, D] = r, turn = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI, l = (a: P, b: P, k: number): P => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
  f((s, t, g) => { const p = l(l(A, B, s), l(D, C, s), t); m.push().move(p[0], y, p[1]).turn(turn); g(); m.pop() })
}
/** Black or white water tank on a small slab. */
export const tank = (m: Mesher, col = 0x1b1d1f, r = 0.72, h = 1.45) => { m.look({ tex: 20, rough: 0.9 }).box(0, 0, 0, r * 2.3, 0.35, r * 2.3); m.look({ col, rough: 0.55, age: 0.6 }).lathe(0, 0.35, 0, [[r, 0], [r, h * 0.8], [r * 0.45, h], [0, h * 1.08]], 9) }
/** Stair head: plastered box with a slab that stands over, a door and a window. */
export function stair(m: Mesher, w: number, d: number, h: number, c: Look) { m.look(c).box(0, 0, 0, w, h, d); if (!fine()) return; m.look({ tex: 20, rough: 0.9, age: 0.8 }).box(0, h, 0, w + 0.5, 0.14, d + 0.5, ''); m.look({ col: 0x5b4636, rough: 0.7 }); q(m, -0.45, 0.45, 0.05, 2.1, d / 2 + 0.03); m.look({ col: 0x3a4448, rough: 0.3 }); q(m, w / 2 - 1.1, w / 2 - 0.4, 1.2, 2, d / 2 + 0.03) }
/** Profiled sheet on posts with a slight fall, as put up over so many roofs here. */
export function shed(m: Mesher, w: number, d: number, h: number, col: number, fall = 0.4) {
  m.look({ tex: 25, col, rough: 0.5, age: 0.6 }); const a = h + fall; m.quad([-w / 2, h, d / 2], [w / 2, h, d / 2], [w / 2, a, -d / 2], [-w / 2, a, -d / 2]); if (!fine()) return
  m.look({ col: 0x8b8d8c, rough: 0.6 }); m.quad([-w / 2, a - 0.03, -d / 2], [w / 2, a - 0.03, -d / 2], [w / 2, h - 0.03, d / 2], [-w / 2, h - 0.03, d / 2]); m.look({ col: 0x5d6164, rough: 0.6, metal: 0.3 }); for (const x of [-w / 2 + 0.1, 0, w / 2 - 0.1]) { m.bar([x, 0, d / 2 - 0.1], [x, h, d / 2 - 0.1], 0.05, 0.05, 4); m.bar([x, 0, -d / 2 + 0.1], [x, a, -d / 2 + 0.1], 0.05, 0.05, 4) }
}
/** Outdoor unit of a split air conditioner on the roof or on a bracket. */
export const ac = (m: Mesher, z = 0) => { m.look({ col: 0xdcdcd6, rough: 0.5, age: 0.5 }).box(0, 0, z, 0.85, 0.6, 0.32, ''); m.look({ col: 0x4b4f52, rough: 0.6 }); q(m, -0.32, 0.18, 0.06, 0.54, z + 0.17) }
/** Roof floor with parapet; far away only a lid. */
export function top(m: Mesher, r: readonly P[], y: number, par: number, c: number, deck = 0xa3a09a) { if (fine()) parapet(m, r, y, y + par, 0.18, c, deck, c); else m.look({ tex: 20, col: deck, rough: 0.9 }).cap(r, y + par) }
/** Usual things on the roof of a house: stair head, tanks, some air conditioners, pipes. */
export function roofs(m: Mesher, r: readonly P[], y: number, seed: number, c: Look, o: { tanks?: number; acs?: number; s?: number; t?: number; col?: number } = {}) {
  on4(m, r, y, at => {
    const s = o.s ?? 0.3, t = o.t ?? 0.6; at(s, t, () => stair(m, 3.2, 4.2, 2.6, c)); if (!fine()) return
    for (let i = 0; i < (o.tanks ?? 2); i++) at(s, t, () => { m.push().move((i % 2 ? 0.8 : -0.8), 2.74, (i > 1 ? -1.1 : 1)); tank(m, i % 3 === 2 ? 0xd9d9d3 : o.col ?? 0x1b1d1f, 0.65, 1.3); m.pop() })
    for (let i = 0; i < (o.acs ?? 3); i++) at(0.15 + 0.7 * rnd(seed + i), 0.12 + 0.25 * rnd(seed + i * 5.1), () => ac(m))
    m.look({ col: 0xd6d6d0, rough: 0.6 }); at(0.5, 0.86, () => m.bar([-3, 0.2, 0], [3, 0.2, 0], 0.05, 0.05, 4))
  })
}
export { fine, on, q, slab, type P }
