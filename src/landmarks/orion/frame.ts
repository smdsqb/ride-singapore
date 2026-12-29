import { BUCKET, type Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
/**
 * World metres and world heights; index.ts moves every place to its own origin. Rings are the mapped outlines (OpenStreetMap, ids beside them),
 * turned so that a wall runs from left to right for somebody standing in front of it. Counts and heights: docs/research/landmarks/orion.md.
 */
export type P = readonly [number, number]
export type Draw = (m: Mesher, ctx: Ctx) => void
let full = true
/** far() draws the same walls without reveals, lines and small things. */
export const detail = (on: boolean) => { full = on }
export const near = () => full
const area = (r: readonly P[]) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return a }
export const outward = (r: readonly P[]): P[] => area(r) < 0 ? [...r] : [...r].reverse()
/** The ring moved inwards by d, corners mitred. */
export function inset(r: readonly P[], d: number): P[] {
  const n = r.length, N = r.map((p, i) => { const q = r[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l] as P })
  return r.map((p, i) => { const a = N[(i + n - 1) % n], b = N[i], k = Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] - (a[0] + b[0]) / k * d, p[1] - (a[1] + b[1]) / k * d] as P })
}
/** Draws on a wall from A (left end, seen from outside) to B: x runs along it, z comes out of it, y is world height. */
export function on(m: Mesher, A: P, B: P, f: (L: number) => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(Math.hypot(B[0] - A[0], B[1] - A[1])); m.pop() }
export const wallOf = (r: readonly P[], i: number): [P, P] => [r[i], r[(i + 1) % r.length]]
export const length = (r: readonly P[], i: number) => { const [a, b] = wallOf(r, i); return Math.hypot(b[0] - a[0], b[1] - a[1]) }
/** Upright sheet in the wall frame; uv are the wall's own metres, so that sheets in one plane share one pattern. */
export const sheet = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z = 0) => { if (x1 - x0 > 0.01 && y1 - y0 > 0.01) m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], x0, y0 % 40, x1, y0 % 40 + y1 - y0) }
/** Sheet with its under side and top reaching back to z1: a slab edge, parapet or band in front of a recess. */
export function ledge(m: Mesher, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, ends = false) {
  sheet(m, x0, x1, y0, y1, z0); if (!full) return
  m.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]).quad([x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0])
  if (ends) m.quad([x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]).quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0])
}
/** Upright pier standing out from z1 to z0, with its two sides. */
export function pier(m: Mesher, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, top = false) {
  sheet(m, x0, x1, y0, y1, z0); m.quad([x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]).quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]); if (top) m.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1])
}
/** Glass in the wall frame: u in bays, v in storeys counted from y = base. */
export const pane = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, bay: number, base: number, storey: number) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], x0 / bay, (y0 - base) / storey, x1 / bay, (y1 - base) / storey)
/**
 * A wall with small square windows as on the white ends: piers and bands in front of one sheet of glass. `slabs` are floor heights;
 * windows stand `sill` above each, `h` high and `w` wide, one every `pitch`. Rows and columns share their sheets, so a wall costs 3 (rows + columns) quads.
 */
export function punched(m: Mesher, x0: number, x1: number, y0: number, y1: number, slabs: readonly number[], pitch: number, w: number, h: number, sill: number, wall: () => void, glass: () => void) {
  const n = Math.max(1, Math.floor((x1 - x0) / pitch)), P = (x1 - x0) / n, R = 0.32; wall(); let y = y0
  for (const s of slabs) { if (s + sill > y && s + sill + h < y1) { ledge(m, x0, x1, y, s + sill, 0, -R); y = s + sill + h } } ledge(m, x0, x1, y, y1, 0, -R)
  for (let i = 0; i <= n; i++) { const a = i ? x0 + (i - 0.5) * P + w / 2 : x0, b = i < n ? x0 + (i + 0.5) * P - w / 2 : x1; if (full) pier(m, a, b, y0, y1, 0, -R); else sheet(m, a, b, y0, y1) }
  glass(); pane(m, x0, x1, y0, y1, -R, P, slabs[0], slabs[1] - slabs[0])
}
export const steps = (from: number, storey: number, n: number) => Array.from({ length: n + 1 }, (_, i) => from + storey * i)
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Looks. Sunlit colours read off the drone panorama of August 2026 and the street frames of 2022 to 2025. */
export const paint = {
  white: (m: Mesher) => m.look({ tex: TEX.plaster_clean, col: 0xe9e8e2, rough: 0.8, age: 0.35 }), cream: (m: Mesher) => m.look({ tex: TEX.plaster_clean, col: 0xe6dfcb, rough: 0.8, age: 0.45 }),
  grey: (m: Mesher) => m.look({ tex: TEX.acp_panel, col: 0xb3b8bf, rough: 0.45, age: 0.3 }), band: (m: Mesher) => m.look({ tex: TEX.acp_panel, col: 0xaab0b6, rough: 0.5, age: 0.4 }), base: (m: Mesher) => m.look({ tex: TEX.acp_panel, col: 0x9d9fa2, rough: 0.55, age: 0.45 }),
  /** open parking decks and recesses seen from outside; a few tubes burn there at night */ dark: (m: Mesher) => m.look({ col: 0x26292d, rough: 0.9, glow: 0.05 }), concrete: (m: Mesher) => m.look({ tex: TEX.concrete, col: 0xb7ac9b, rough: 0.9, age: 0.6 }),
  roof: (m: Mesher) => m.look({ tex: TEX.plaster_stained, col: 0xd6d3ca, rough: 0.9, age: 0.7 }), plant: (m: Mesher) => m.look({ tex: TEX.galvanised, col: 0xa7abad, rough: 0.5, metal: 0.4, age: 0.5 }), tank: (m: Mesher) => m.look({ col: 0x3b7fc0, rough: 0.5, age: 0.5 }),
  /** Name bands: dull gold with white letters in the owner's aerial of 25 December 2026; red in every older picture, the last of August 2026. */ sign: (m: Mesher) => m.look({ col: 0x8a7d50, rough: 0.5, glow: 0.3, age: 0.1 }), brick: (m: Mesher) => m.look({ tex: TEX.plaster_clean, col: 0xa2583c, rough: 0.85, age: 0.6 }), letter: (m: Mesher) => m.look({ col: 0xf6f4ee, rough: 0.5, glow: 0.95, age: 0.1 }), metal: (m: Mesher) => m.look({ tex: TEX.galvanised, col: 0x8d9195, rough: 0.45, metal: 0.6 }),
}
/** Glass of the campus: grey blue with a strong sky in it. `lit` is a guess for a bank and IT campus that works through the night. */
export const glass = (m: Mesher, tint = 0x35566b, mirror = 0.72, lit = 0.42, seed = 1, joints = 1) => m.glass(tint, mirror, lit, seed, { joints, spandrel: 0.14 })
/** Black, unlit recess glass behind a band. */
export const slot = (m: Mesher, seed = 1, lit = 0.3) => m.glass(0x232d35, 0.5, lit, seed, { joints: 1, spandrel: 0 })
/** A round tank, a chiller with its fans, a plain roof box; `at` in world metres. */
export function tank(m: Mesher, x: number, y: number, z: number, r = 1.1, h = 2) { paint.tank(m); m.lathe(x, y, z, [[r, 0], [r, h], [r * 0.4, h + 0.35], [0, h + 0.4]], full ? 10 : 6) }
export function chiller(m: Mesher, x: number, y: number, z: number, turn: number, w = 7, d = 2.4) {
  m.push().move(x, y, z).turn(turn); paint.plant(m); m.box(0, 0.4, 0, w, 2.1, d); if (full) { m.look({ col: 0x2d3033, rough: 0.8 }); for (let i = 0; i < 4; i++) { const u = -w / 2 + (i + 0.5) * w / 4; m.quad([u - 0.7, 2.53, 0.8], [u + 0.7, 2.53, 0.8], [u + 0.7, 2.53, -0.8], [u - 0.7, 2.53, -0.8]) } } m.pop()
}
export const CUT = BUCKET.CUT
type Span = readonly [number, number]
/**
 * Wall from x0 to x1 with openings where a column (metres along it) meets a row (world heights): bands and piers `R` deep in front of one sheet of glass.
 * The piers stand 4 cm in front of the bands, so it costs 3 (rows + columns) quads and no two of them lie in one plane. No columns: strips over the whole length.
 */
export function grid(m: Mesher, x0: number, x1: number, y0: number, y1: number, cols: readonly Span[], rows: readonly Span[], wall: () => void, back: () => void, bay = 1.5, storey = 4.27, R = 0.35) {
  if (x1 - x0 < 0.05) return; if (!full) { rows = rows.filter(([a, b]) => b - a > 1.25); if (!rows.length) { wall(); return sheet(m, x0, x1, y0, y1) } } wall(); let y = y0; const C = cols.map(([a, b]) => [Math.max(a, x0), Math.min(b, x1)] as const).filter(([a, b]) => b - a > 0.2); if (cols.length && !C.length) return sheet(m, x0, x1, y0, y1)
  for (const [a, b] of [...rows].sort((p, q) => p[0] - q[0])) if (a > y && b < y1) { ledge(m, x0, x1, y, a, 0, -R); y = b } ledge(m, x0, x1, y, y1, 0, -R)
  let x = x0; for (const [a, b] of [...C, [x1, x1] as const]) { if (C.length && a - x > 0.01) { if (full) pier(m, x, a, y0, y1, 0.04, -R, true); else sheet(m, x, a, y0, y1, 0.04) } x = b }
  const p = x0 + 0.05, q = x1 - 0.05; if (full && !C.length) m.quad([p, y0, 0], [p, y0, -R], [p, y1, -R], [p, y1, 0]).quad([q, y0, -R], [q, y0, 0], [q, y1, 0], [q, y1, -R]) // cheeks: the glass of the next wall has no back
  back(); pane(m, x0, x1, y0, y1, -R, bay, rows.length ? Math.min(...rows.map(r => r[0])) - 0.9 : y0, storey)
}
/** n rows of height h round centres that step down from `top`. */
export const down = (top: number, step: number, n: number, h: number): Span[] => Array.from({ length: n }, (_, k) => [top - step * k - h / 2, top - step * k + h / 2] as const)
/** Window columns of width w, one every `pitch` or so, from x0 to x1. */
export const every = (x0: number, x1: number, pitch: number, w: number): Span[] => { const n = Math.max(1, Math.round((x1 - x0) / pitch)), P = (x1 - x0) / n; return Array.from({ length: n }, (_, i) => [x0 + (i + 0.5) * P - w / 2, x0 + (i + 0.5) * P + w / 2] as const) }
/** Roof behind a parapet: rim, inner side, deck. */
export function top(m: Mesher, r: readonly P[], y: number, par: () => void, h = 1.2) {
  if (full) { y += 0.05; h += 0.05 } // clear of the upper side of the wall's last band
  const I = inset(r, 0.35); paint.roof(m); m.cap(full ? I : r, full ? y - h : y); if (!full) return
  par(); m.wall([...I].reverse(), y - h, y, true); r.forEach((a, i) => { const j = (i + 1) % r.length, b = r[j]; m.quad([a[0], y, a[1]], [b[0], y, b[1]], [I[j][0], y, I[j][1]], [I[i][0], y, I[i][1]]) })
}
const turn = (a: P, b: P) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI
/** World place u along the wall a-b and v behind it. */
export const inside = (a: P, b: P, u: number, v: number): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; return [a[0] + x * u + z * v, a[1] + z * u - x * v] }
/** Box on a roof, u along and v behind the wall a-b, w long and d deep. */
export function hut(m: Mesher, a: P, b: P, u: number, v: number, y: number, w: number, d: number, h: number, look: () => void) {
  if (!full && h < 6) return
  const c = inside(a, b, u, v); m.push().move(c[0], y, c[1]).turn(turn(a, b)); look(); m.box(0, 0, 0, w, h, d)
  if (full) { paint.roof(m); m.box(0, h, 0, w + 0.4, 0.25, d + 0.4, ''); paint.dark(m); m.quad([-0.6, 0.05, d / 2 + 0.03], [0.6, 0.05, d / 2 + 0.03], [0.6, 2.2, d / 2 + 0.03], [-0.6, 2.2, d / 2 + 0.03]) } m.pop()
}
/** Coolers in a row beside each other. */
export function coolers(m: Mesher, a: P, b: P, u: number, v: number, y: number, n: number, step = 4.6) { if (full) for (let i = 0; i < n; i++) { const c = inside(a, b, u + i * step, v); chiller(m, c[0], y, c[1], turn(a, b) + 90, 6, 2.6) } }
/** Slatted light roof over the edge of a building, on posts; z0 in front of the wall, z1 behind it. */
export function louvre(m: Mesher, x0: number, x1: number, y: number, z0: number, z1: number, foot: number) {
  m.look({ tex: TEX.plaster_clean, col: 0xdedcd3, rough: 0.7, age: 0.5 }); ledge(m, x0, x1, y, y + 0.35, z0, z1); if (!full) { m.quad([x0, y + 0.35, z0], [x1, y + 0.35, z0], [x1, y + 0.35, z1], [x0, y + 0.35, z1]); return }
  m.quad([x1, y, z1], [x0, y, z1], [x0, y + 0.35, z1], [x1, y + 0.35, z1]).quad([x0, y, z1], [x0, y, z0], [x0, y + 0.35, z0], [x0, y + 0.35, z1]).quad([x1, y, z0], [x1, y, z1], [x1, y + 0.35, z1], [x1, y + 0.35, z0])
  paint.metal(m); const n = Math.max(1, Math.round((x1 - x0) / 7)); for (let i = 0; i <= n; i++) { const x = x0 + 0.4 + (x1 - x0 - 0.8) * i / n; m.box(x, foot, (z0 + z1) / 2, 0.3, y - foot, 0.3, 'tb') }
}
/** Outlines from public/world/buildings/all.json, OpenStreetMap contributors, ODbL. `y` is the lowest ground at the walls. */
export const RINGS = {
  w1299545984: { y: 0.4, p: [[-580, 1384.6], [-635.6, 1461.9], [-632.2, 1464.7], [-639.4, 1474.4], [-638.5, 1475.5], [-606.7, 1498.7], [-605.4, 1497.9], [-591.2, 1478.7], [-586.9, 1481.1], [-580.7, 1472.5], [-578.8, 1472.8], [-570.2, 1460.4], [-567.9, 1461.2], [-558.6, 1449.1], [-555.7, 1450.7], [-546.6, 1438.6], [-543.3, 1440.3], [-529, 1422.5]] },
  w630932401: { y: 2.54, p: [[-489.5, 1516.3], [-523, 1481.6], [-548.8, 1506.2], [-549.1, 1506.5], [-554.1, 1511.4], [-554.2, 1511.5], [-556.6, 1513.6], [-575.9, 1532], [-542.3, 1566.7]] },
  w630932400: { y: 3.41, p: [[-534.5, 1571.1], [-502.4, 1602.7], [-455.8, 1556], [-461.8, 1542.5], [-465.9, 1535.3], [-479.8, 1516.9], [-483.1, 1520.2], [-483.2, 1520.6], [-483.6, 1521.4], [-484.6, 1522.7]] },
  w630932398: { y: 2.9, p: [[-464, 1652.7], [-448.5, 1638.5], [-444.1, 1624.7], [-444.3, 1613.1], [-440.9, 1605.4], [-440.9, 1592], [-443.5, 1577.1], [-446.9, 1569.4], [-499.2, 1615.7]] },
  w297099095: { y: 7.7, p: [[-625.1, 1617.2], [-581.9, 1666.5], [-534.5, 1623.4], [-583.2, 1569.4]] },
  'g-630_1678': { y: 9.94, p: [[-583.4, 1681.3], [-631, 1629.1], [-677.9, 1676], [-623.3, 1719.6]] },
  w715656771: { y: 3.4, p: [[-607.6, 1720.6], [-558.5, 1762.8], [-476.7, 1690.4], [-524.3, 1637.6]] },
  w771251606: { y: 7.51, p: [[-922.7, 1781.6], [-885.2, 1784.6], [-886.4, 1799.8], [-922.7, 1797], [-926.7, 1853.5], [-855.6, 1857.7], [-851.3, 1819.8], [-843.4, 1820.4], [-841.5, 1763.1], [-849.2, 1761.8], [-848.3, 1750], [-919.1, 1744.5]] },
  w356275103: { y: 14.38, p: [[-795.8, 1814.9], [-795.6, 1802.5], [-746.5, 1802.9], [-746.2, 1786.7], [-737.4, 1786.7], [-737, 1763.2], [-778.2, 1761.7], [-778, 1756.4], [-794, 1755.8], [-794.2, 1761.1], [-828.8, 1759.9], [-829.8, 1785.7], [-836.6, 1785.4], [-838.4, 1834.8], [-831.6, 1835.1], [-832.6, 1863.4], [-780.7, 1865.4], [-752.1, 1815.9]] },
  r5317949: { y: 21.8, p: [[-743.2, 1444.3], [-744.8, 1434.8], [-755, 1432], [-757.8, 1435.6], [-757.8, 1429.2], [-780.3, 1429.2], [-780.3, 1442.2], [-776.3, 1442.2], [-782.1, 1447.6], [-759.7, 1471.8], [-755.8, 1468.2], [-743.3, 1468.8], [-742.2, 1449.3], [-748.4, 1449]] },
  w356275112: { y: 1.1, p: [[-556, 1400.2], [-552.4, 1395.4], [-575.4, 1378.2], [-579, 1383.2]] },
  w1461906011: { y: -2.94, p: [[-291.6, 1604.4], [-339.6, 1564.8], [-356.6, 1585.1], [-309.2, 1624.4]] },
} as const satisfies Record<string, { y: number; p: readonly P[] }>
export const ring = (id: keyof typeof RINGS) => outward(RINGS[id].p)
/** Finds the wall whose left end lies at a mapped corner. */
export const at = (r: readonly P[], x: number, z: number) => { let b = 0; r.forEach((p, i) => { if (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(r[b][0] - x, r[b][1] - z)) b = i }); return b }
