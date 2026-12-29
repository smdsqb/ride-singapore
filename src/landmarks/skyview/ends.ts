// North and south ends (glass, louvred stair core, chequered strip, balconies) and the east face (metal panels with single windows).
// x on an end is measured from the west corner. The core is read off the south end of Skyview 20 in air picture 20, 17.5 to 31 m; the other three ends are drawn alike.
import { PANE } from '../../core/glass'
import { ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { BAND, block, COL, COPE, face, flat, FLOORS, FOOT, IN, lev, on, ST, TERRACE, tone, type Tower, WALL } from './frame'
export type End = 'N' | 'S'
export const CORE: readonly [number, number] = [17.5, 31], CORE_OUT = 1.8, CHEQUER = 33.6, LEDGES = [4, 8, 12, 16, 20]
/** Frame of an end; `X` turns metres from the west corner into x. */
export function end(m: Mesher, t: Tower, e: End, f: (box: (a: number, b: number, y0: number, y1: number, z0: number, z1: number, skip?: string) => void, wall: (a: number, b: number, y0: number, y1: number, z: number, bays?: number, r0?: number, r1?: number) => void, X: (x: number) => number) => void) {
  const X = (x: number) => e === 'S' ? x : t.W - x
  on(m, e === 'S' ? t.sw : t.ne, e === 'S' ? t.se : t.nw, () => f((a, b, y0, y1, z0, z1, skip = 'b') => { const [p, q] = X(a) < X(b) ? [X(a), X(b)] : [X(b), X(a)]; block(m, p, q, y0, y1, z0, z1, skip) },
    (a, b, y0, y1, z, bays, r0 = 0, r1 = 0) => { const [p, q] = X(a) < X(b) ? [X(a), X(b)] : [X(b), X(a)]; if (bays) face(m, p, q, y0, y1, z, p / bays, r0, q / bays, r1); else face(m, p, q, y0, y1, z) }, X))
}
const TOP = (COPE - FOOT) / ST
const pane = (m: Mesher, seed: number, lit = 0.42) => m.glass(...PANE.greyGreen, lit, seed, { rooms: ROOMS.office, spandrel: 0.27, joints: 2 })
export function ends(m: Mesher, t: Tower, e: End, near = true) {
  const W = t.W, s = t.seed + (e === 'N' ? 11 : 31)
  end(m, t, e, (box, wall, X) => {
    pane(m, s); wall(-WALL, CORE[0], FOOT, COPE, 0, 1.36, 0, TOP); wall(CHEQUER, W, FOOT, COPE, 0, 1.36, 0, TOP)
    // Core: louvres between upright ribs; it stands forward and reaches down to the ground and a little over the coping.
    m.look({ tex: TEX.shutter, col: tone(COL.louvre, near ? 0.9 : 1), rough: 0.55, metal: 0.2, age: 0.35 }); box(CORE[0], CORE[1], TERRACE, 106.2, -0.5, CORE_OUT, 'bn')
    if (!near) return
    const n = 11, w = (CORE[1] - CORE[0]) / n; m.look({ col: 0xb0b1ab, rough: 0.5, metal: 0.2, age: 0.35 }); for (let i = 0; i <= n; i++) { const x = CORE[0] + i * w; box(x - 0.11, x + 0.11, TERRACE, 106.4, CORE_OUT, CORE_OUT + 0.22, 'bn') }
    m.look({ col: 0x26282a, rough: 0.7 }); wall(CORE[1], CHEQUER, FOOT, COPE, 0.05)
    // Chequered strip: a grey box a storey with a dark gap; opposite, dark glass with a small balcony every fourth storey.
    m.look({ col: 0xa7a8a2, rough: 0.55, age: 0.35 }); for (let r = 0; r < FLOORS; r++) box(CORE[1], CHEQUER, lev(r) + 0.55, Math.min(COPE, lev(r + 1) - 0.05), 0.05, 0.75, 'n')
    m.look({ col: 0x34393a, rough: 0.5 }); wall(13.1, 13.4, FOOT, COPE, 0.04)
    for (const r of LEDGES) { m.look({ col: 0xb9b8b2, rough: 0.6 }); box(13.4, CORE[0], lev(r) - 0.3, lev(r), 0, 1.5, 'n'); m.look({ col: 0xd2d0c9, rough: 0.5 }); box(13.4, CORE[0], lev(r), lev(r) + 1.05, 1.42, 1.5); box(13.4, 13.48, lev(r), lev(r) + 1.05, 0, 1.42) }
    // Where the screen stops, a slanting bracket at every gangway.
    m.look({ col: COL.steel, rough: 0.6, metal: 0.4 }); for (let r = 0; r < FLOORS; r++) { const y = lev(r), a = X(-WALL), b = X(-IN), q = X(-WALL) < X(-IN); const A = [a, y - 1.25, 0.03] as const, B = [a, y - 0.95, 0.03] as const, C = [b, y - 0.05, 0.03] as const, D = [b, y - 0.35, 0.03] as const; if (q) m.quad(A, D, C, B); else m.quad(D, A, B, C) }
  })
}
/** Ground storey of an end: granite frame, glazing with white mullions, a door in the core. */
export function endFoot(m: Mesher, t: Tower, e: End) {
  end(m, t, e, (box, wall) => {
    const W = t.W
    for (const [a, b] of [[1.2, 12.6], [13.8, CORE[0]], [CORE[1], 33.4], [34.6, W - 1.2]] as const) { m.glass(0xc3cdc9, 0.35, 0.75, t.seed + a, { rooms: ROOMS.lobby, spandrel: 0.02, joints: 0 }); wall(a, b, TERRACE + 0.25, BAND, -0.45, 1.4, 0, 1)
      m.look({ col: 0xe9e8e2, rough: 0.5 }); const n = Math.max(1, Math.round((b - a) / 1.4)); for (let i = 1; i < n; i++) { const x = a + (b - a) * i / n; box(x - 0.04, x + 0.04, TERRACE + 0.25, BAND, -0.45, -0.33, 'bnt') } wall(a, b, TERRACE + 3.3, TERRACE + 3.42, -0.32) }
    m.look({ tex: TEX.granite_clad, col: COL.granite, rough: 0.4, age: 0.3 }); for (const [a, b] of [[0, 1.2], [12.6, 13.8], [33.4, 34.6], [W - 1.2, W]] as const) box(a, b, TERRACE, BAND, -0.5, 0, 'bnt')
    box(0, CORE[0], BAND, FOOT - 0.25, -0.5, 0.02, 'n'); box(CORE[1], W, BAND, FOOT - 0.25, -0.5, 0.02, 'n'); box(0, CORE[0], TERRACE, TERRACE + 0.25, -0.5, 0.04, 'bn'); box(CORE[1], W, TERRACE, TERRACE + 0.25, -0.5, 0.04, 'bn')
    m.look({ col: 0x222426, rough: 0.8 }); wall(0, W, FOOT - 0.25, FOOT, -0.2)
    m.look({ col: 0x3b3d3e, rough: 0.5 }); wall(23.5, 25.3, TERRACE, TERRACE + 2.4, CORE_OUT + 0.24)
  })
}
/** Single windows of the east face: pitch 3.65 m, moved by one panel from storey to storey, every second one with an orange reveal on its left. */
export const GLASS_END = 11.7, STEP = 3.65
export function east(m: Mesher, t: Tower, part: 0 | 1 | 2, near = true) {
  const L = t.L, a = GLASS_END, b = L - GLASS_END, topBand = lev(21)
  on(m, t.se, t.ne, () => {
    if (part === 0) {
      pane(m, t.seed + 51); for (const [x0, x1] of [[0, a], [b, L]] as const) face(m, x0, x1, FOOT, COPE, 0, x0 / 1.46, 0, x1 / 1.46, TOP); face(m, a, b, topBand + 0.5, COPE, 0, a / 1.46, 21, b / 1.46, 22)
      m.look({ tex: TEX.acp_panel, col: COL.metal, rough: 0.34, metal: 0.25, age: 0.25 }); face(m, a, b, FOOT, topBand + 0.5, 0)
      if (near) { m.look({ col: tone(COL.metal, 0.5), rough: 0.6 }); for (let r = 1; r <= 21; r++) face(m, a, b, lev(r) - 0.03, lev(r) + 0.02, 0.015) }
      return
    }
    const n = Math.floor((b - a - 1) / STEP), r0 = part === 1 ? 0 : 11, r1 = part === 1 ? 11 : 21
    for (let r = r0; r < r1; r++) for (let i = 0; i < n; i++) { const x = a + 1.1 + i * STEP + (r & 1) * 1.22, y = lev(r) + 0.35
      m.glass(...PANE.greyGreen, 0.4, t.seed + r * 5 + i, { rooms: ROOMS.office, spandrel: 0, joints: 0 }); face(m, x, x + 1.2, y, y + 3.2, 0.02, i * 2 + (r & 1), r, i * 2 + (r & 1) + 1, r + 1)
      if (near && i & 1) { m.look({ col: COL.reveal, rough: 0.5 }); face(m, x - 0.17, x, y, y + 3.2, 0.03) } }
  })
}
/** East ground storey: glazing between granite piers, two long beige canopies at the middle. guess: doors and the depth of the canopies. */
export function eastFoot(m: Mesher, t: Tower, near = true) {
  const L = t.L
  on(m, t.se, t.ne, () => {
    m.glass(0xa9b6b4, 0.4, 0.7, t.seed + 71, { rooms: ROOMS.lobby, spandrel: 0.04, joints: 2 }); face(m, 0, L, TERRACE, BAND, -0.4, 0, 0, L / 1.5, 1)
    m.look({ tex: TEX.granite_clad, col: COL.granite, rough: 0.4, age: 0.3 }); block(m, 0, L, BAND, FOOT - 0.2, -0.5, 0.02, 'n'); for (let i = 0; i <= 14; i++) { const x = Math.min(L - 1.2, i * L / 14); block(m, x, x + 1.2, TERRACE, BAND, -0.45, 0, 'nbt') }
    m.look({ col: 0x222426, rough: 0.8 }); face(m, 0, L, FOOT - 0.2, FOOT, 0)
    for (const c of [L / 2 - 14, L / 2 + 14]) { m.look({ tex: TEX.acp_panel, col: 0xcfc3ad, rough: 0.45, age: 0.35 }); block(m, c - 10, c + 10, TERRACE + 3.6, TERRACE + 4.5, 0, 4.2, 'n'); if (!near) continue
      m.look({ col: 0xfff0d2, glow: 0.9 }); for (let i = 0; i < 5; i++) flat(m, c - 8.4 + i * 4, c - 7.9 + i * 4, 2, 2.5, TERRACE + 3.59, false); m.look({ col: 0xb9ae9b, rough: 0.5 }); for (const x of [c - 9.4, c + 9.4]) block(m, x - 0.2, x + 0.2, TERRACE, TERRACE + 3.6, 3.5, 3.9, 'bt')
      m.look({ col: 0x2f3233, rough: 0.4, metal: 0.4 }); for (let i = 0; i < 4; i++) block(m, c - 3 + i * 2 - 0.05, c - 3 + i * 2 + 0.05, TERRACE, TERRACE + 2.6, -0.4, -0.28, 'bn'); face(m, c - 3.05, c + 3.05, TERRACE + 2.6, TERRACE + 2.75, -0.27) }
  })
}
