import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { words } from '../../build/letters'
import { along, dist, fine, ground, hip, inset, on, type P, q, ring, rnd, slab } from './frame'
import { MAROON, PINK } from './gate'
/** Plan of the bazaar read off the height raster of 2023 (good to 1.5 m), rings with the inside on their left; y = level of the shop floor. */
export const NORTH: readonly P[] = [[-511, -1815], [-513, -1845], [-527.5, -1845], [-526.5, -1813.5]]
export const MID: readonly P[] = [[-477, -1791], [-486, -1808], [-496, -1815], [-511, -1815], [-526.5, -1813.5], [-526, -1790]]
export const LOW: readonly P[] = [[-474, -1779], [-477, -1791], [-505, -1791], [-505, -1779]]
export const SOUTH: readonly P[] = [[-506, -1738], [-505, -1757], [-508, -1779], [-510, -1790], [-526, -1790], [-523.5, -1738]]
export const ARC: readonly P[] = [[-446, -1736], [-439.5, -1743], [-445, -1754], [-452, -1764], [-461, -1769.5], [-473, -1766], [-487, -1757], [-500, -1751], [-500, -1737], [-490, -1735], [-482, -1742], [-470, -1749], [-460, -1749], [-452, -1744]]
export const Y = { north: 19.1, mid: 20, low: 20.3, south: 20.95, arc: 20.8 }, G = 3.85
const CREAM = 0xd9c7ad, WHITE = 0xe8e6df, STONE = 0xb9bcc0, SIGN = [0x9b3b34, 0x2f6b62, 0xc08a2e, 0x35507f, 0x7a3f63, 0xb65a32]
const paint = (m: Mesher, col = WHITE) => m.look({ tex: 17, col, rough: 0.8, age: 0.35 })
/** Pointed arch as a figure: foot y0, springing y1, tip y2. */
const point = (x: number, hw: number, y0: number, y1: number, y2: number, n = 3): P[] => { const r: P[] = []; for (let i = 0; i <= n; i++) { const t = i / n; const a = t * Math.PI / 3; r.push([x + hw * (2 * Math.cos(a) - 1), y1 + (y2 - y1) * Math.sin(a) / 0.866]) } return [[x - hw, y0], [x + hw, y0], ...r, ...r.slice(0, -1).reverse().map(([a, b]) => [2 * x - a, b] as P)] }
const flat = (m: Mesher, p: readonly P[], z: number) => { m.push().tilt(90); m.cap(p.map(([a, b]) => [a, -b] as const), z); m.pop() }
/** One bay of shops: pilaster with bracket capital, grey shutter, name strip. The names are left out: nobody has mapped the shops. */
function shop(m: Mesher, x: number, w: number, k: number, z = 0) {
  m.look({ tex: 22, col: STONE, rough: 0.7, age: 0.35 }); slab(m, x - 0.21, x + 0.21, 0, 2.85, z, z + 0.3, 'ntb'); m.look({ col: 0x3b7d7a, rough: 0.7, age: 0.5 }); slab(m, x - 0.27, x + 0.27, 0, 0.42, z, z + 0.37, 'nbt'); m.look({ tex: 22, col: STONE, rough: 0.7, age: 0.35 }); slab(m, x - 0.45, x + 0.45, 2.85, 3.15, z, z + 0.5, 'n');
  const open = rnd(k * 7.7) > 0.45; m.look({ tex: 26, col: open ? 0x8d9194 : 0x7d8286, rough: 0.6, metal: 0.3, age: 0.4 }); if (open) { q(m, x + 0.24, x + w - 0.24, 2.1, 2.5, z + 0.05); m.look({ col: 0x3a2d22, rough: 0.9, glow: 0.35 }); q(m, x + 0.24, x + w - 0.24, 0.1, 2.1, z + 0.02); m.look({ tex: 31, col: SIGN[(k * 5 + 2) % 6], rough: 0.95 }); slab(m, x + 0.4, x + w - 0.4, 0, 0.75, z + 0.03, z + 0.5, 'nb') } else q(m, x + 0.24, x + w - 0.24, 0.05, 2.5, z + 0.05)
  m.look({ col: SIGN[k % 6], rough: 0.6, glow: 0.15 }); q(m, x + 0.24, x + w - 0.24, 2.52, 3.08, z + 0.12)
}
/** Balustrade with small pointed openings. */
let holes = false
function rail(m: Mesher, L: number, y: number, z: number) { if (!holes) { paint(m); if (!fine()) { q(m, 0, L, y, y + 0.95, z); return } slab(m, 0, L, y, y + 0.95, z - 0.16, z, 'b'); slab(m, 0, L, y + 0.95, y + 1.05, z - 0.22, z + 0.06, ''); return } const n = Math.max(1, Math.floor(L / 0.72)); m.look({ col: 0x6d6a63, rough: 0.9 }); for (let i = 0; i < n; i++) { const x = (i + 0.5) * L / n; m.quad([x - 0.25, y + 0.14, z + 0.006], [x + 0.25, y + 0.14, z + 0.006], [x + 0.25, y + 0.55, z + 0.006], [x - 0.25, y + 0.55, z + 0.006]); m.quad([x - 0.25, y + 0.55, z + 0.006], [x + 0.25, y + 0.55, z + 0.006], [x, y + 0.82, z + 0.006], [x, y + 0.82, z + 0.006]) } }
/** Upper-storey bay: scalloped white arch with a dark opening or a brown fan window. */
function upper(m: Mesher, x: number, w: number, y: number, k: number) {
  const c = x + w / 2, hw = Math.min(1.05, w * 0.33); paint(m, CREAM); flat(m, point(c, hw + 0.2, y, y + 1.55, y + 2.75), 0.02); if (k % 3 === 1) { m.look({ tex: 29, col: 0x6b4128, rough: 0.6, age: 0.3 }); flat(m, point(c, hw, y, y + 1.5, y + 2.5), 0.03); m.look({ col: 0xd9cdb4, rough: 0.6 }); for (const t of [40, 65, 90, 115, 140]) { const a = t * Math.PI / 180; m.quad([c, y + 1.4, 0.04], [c + 0.05, y + 1.4, 0.04], [c + Math.cos(a) * hw * 0.85 + 0.04, y + 1.4 + Math.sin(a) * 0.8, 0.04], [c + Math.cos(a) * hw * 0.85, y + 1.4 + Math.sin(a) * 0.8, 0.04]) } q(m, c - hw, c + hw, y + 1.36, y + 1.42, 0.041) } else { m.look({ col: 0x47433d, rough: 0.9, glow: 0.12 }); flat(m, point(c, hw, y, y + 1.5, y + 2.5), 0.03) }
  paint(m); slab(m, x - 0.16, x + 0.16, y, y + 2.95, 0, 0.14, 'nbt')
}
/** Two storeys on a straight piece of wall: shops, stone cornice, first floor, roof balustrade. `shops` false = plain back wall. */
function face(m: Mesher, A: P, B: P, y: number, h: number, seed: number, shops = true, step = 0) {
  on(m, A, B, L => {
    m.push().move(0, y, 0); if (holes) { rail(m, L, step > 0 ? G : h, step > 0 ? 0.7 : 0.16); m.pop(); return } paint(m, shops ? CREAM : WHITE); q(m, 0, L, -1.6, G, 0); if (!fine()) { if (shops) { m.look({ col: 0x6d6f70, rough: 0.7 }); q(m, 0.3, L - 0.3, 0.1, 2.7, 0.03) } paint(m); if (step > 0) q(m, 0, L, G, G + 0.95, 0.02); else q(m, 0, L, G, h + 0.95, 0); m.pop(); return } const n = Math.max(1, Math.round(L / 3.5)), w = L / n; m.look({ tex: 22, col: CREAM, rough: 0.75, age: 0.4 }); if (shops || fine()) slab(m, -0.1, L + 0.1, 3.2, G, 0, shops ? 0.75 : 0.15, 'n')
    if (shops && fine()) for (let i = 0; i < n; i++) shop(m, i * w, w, seed + i * 3); if (step > 0) { rail(m, L, G, 0.7); m.pop(); return }
    paint(m); q(m, 0, L, G, h, 0); if (shops && fine()) for (let i = 0; i < n; i++) upper(m, i * w, w, G + 0.15, seed + i); else if (fine()) { m.look({ col: 0x4a4e50, rough: 0.6 }); for (let i = 0; i < n; i += 2) for (const b of [1, 4.9]) q(m, (i + 0.35) * w, (i + 0.35) * w + 1.2, b, b + 1.1, 0.02) }
    slab(m, 0, L, h - 0.35, h, 0, 0.3, 'n'); rail(m, L, h, 0.16); m.pop()
  })
}
const deck = (m: Mesher, r: readonly P[], y: number) => m.look({ tex: 20, col: 0xb4aea2, rough: 0.9, age: 0.7 }).cap(r, y)
/** Small white bulb dome on a drum, for the roof corners. */
function dome(m: Mesher, [x, z]: P, y: number, r = 0.85) { if (holes) return; paint(m, 0xf0efec); const n = fine() ? 9 : 4; m.lathe(x, y, z, fine() ? [[r * 1.15, 0], [r * 1.15, 0.5], [r * 0.95, 0.55], [r * 0.92, 1.15], [r * 1.08, 1.55], [r, 2], [r * 0.6, 2.5], [r * 0.15, 2.85], [0.03, 3.3]] : [[r, 0], [r, 1.7], [0, 3.1]], n) }
const all = (m: Mesher, r: readonly P[], y: number, h: number, seed: number, open: readonly number[], skip: readonly number[] = []) => { for (let i = 0; i < r.length; i++) if (!skip.includes(i)) face(m, r[i], r[(i + 1) % r.length], y, h, seed + i * 11, open.includes(i)); if (!holes) deck(m, r, y + h - 0.02) }
export const wingSouth = (m: Mesher, _c: Ctx) => { all(m, SOUTH, Y.south, 7.3, 3, [0, 1, 2, 5], [3]); for (const p of [[-507, -1739.4], [-522.5, -1739.4], [-509, -1788]] as P[]) dome(m, p, Y.south + 7.3) }
export const wingMid = (m: Mesher, _c: Ctx) => { all(m, MID, Y.mid, 7, 17, [0, 1], [3, 5]); for (const p of [[-479, -1791.6], [-487, -1806.6], [-497, -1813]] as P[]) dome(m, p, Y.mid + 7) }
export const wingNorth = (m: Mesher, _c: Ctx) => { all(m, NORTH, Y.north, 7.4, 29, [0], [3]); for (const p of [[-514.4, -1843.6], [-526, -1843.6]] as P[]) dome(m, p, Y.north + 7.4) }
export const wingLow = (m: Mesher, _c: Ctx) => { for (const i of [0, 3]) face(m, LOW[i], LOW[(i + 1) % 4], Y.low, G, 41 + i * 5, true, 1); if (!holes) deck(m, LOW, Y.low + G + 0.01) }
/** Curved wing: a row of shops with a terrace on it and the upper storey set back. */
export const arcShops = (m: Mesher, _c: Ctx) => { for (let i = 0; i < ARC.length; i++) face(m, ARC[i], ARC[(i + 1) % ARC.length], Y.arc, G, 53 + i * 7, true, 1); if (!holes) deck(m, ARC, Y.arc + G + 0.01) }
export const arcUpper = (m: Mesher, _c: Ctx) => {
  const r = inset(ARC, 2.9), y = Y.arc + G; for (let i = 0; i < r.length; i++) on(m, r[i], r[(i + 1) % r.length], L => { m.push().move(0, y, 0); if (holes) { rail(m, L, 3.4, 0.14); m.pop(); return } paint(m); q(m, 0, L, 0, 3.4, 0); const n = Math.max(1, Math.round(L / 3.2)); if (fine() && L > 1.6) for (let k = 0; k < n; k++) upper(m, k * L / n, L / n, 0.1, i * 3 + k); if (fine()) slab(m, 0, L, 3.1, 3.4, 0, 0.3, 'n'); rail(m, L, 3.4, 0.14); m.pop() }); if (holes) return; deck(m, r, y + 3.38)
  for (const i of [1, 4, 7]) dome(m, r[i], y + 3.4, 0.8)
}
/** Mural of a blue disc tree and half-round fan on the end of the south wing, as in the pictures of November 2025. guess: which wall carries them. */
export function mural(m: Mesher, _c: Ctx) {
  const e = SOUTH[5], f = SOUTH[0]; on(m, e, f, L => { m.push().move(0, Y.south, 0); m.look({ tex: 17, col: 0x7a5236, rough: 0.9 }); const c = L * 0.5, z = 0.16; q(m, c - 0.12, c + 0.12, G + 0.2, G + 1.5, z); for (let i = 0; i < 9; i++) { const a = (i * 40 + 10) * Math.PI / 180, r = i % 2 ? 0.95 : 0.6; m.look({ tex: 17, col: [0x2f6fa8, 0x5a9bc9, 0x1f4d86][i % 3], rough: 0.8 }); ring(m, c + Math.cos(a) * r, G + 2 + Math.sin(a) * r * 0.75, z + 0.004 + i * 0.002, 0, 0.34, 7) } m.pop() })
}
/** Garden of the plaza: raised bed in the south-west, planted island, ribbed skylights of the car park, canopy, lamp posts. guess: exact places of canopy, skylights and posts; the raster only shows the bed and the island. */
export const BED: readonly P[] = [[-501, -1701], [-505.5, -1735.5], [-521, -1735.5], [-520, -1699]], ISLE: readonly P[] = [[-441, -1739], [-431, -1735.5], [-425, -1726], [-424, -1718], [-428, -1717], [-436, -1723], [-442, -1732]], STAGE: P = [-468, -1722], VENTS: readonly P[] = [[-486, -1716], [-478, -1708], [-455, -1708], [-447, -1716]], POSTS: readonly P[] = [[-452, -1727], [-484, -1730], [-466, -1700], [-440, -1700], [-466, -1777]]
export function garden(m: Mesher, ctx: Ctx) {
  paint(m, CREAM); m.prism(BED, 19.5, 23.35, false); m.look({ tex: 13, col: 0x5f7a3a, rough: 0.95 }).cap(BED, 23.32); if (!fine()) return
  paint(m, 0xcabba4); for (let i = 0; i < ISLE.length; i++) { const a = ISLE[i], b = ISLE[(i + 1) % ISLE.length], h = Math.max(ground(ctx, a), ground(ctx, b)); on(m, a, b, L => slab(m, 0, L, h - 0.5, h + 0.42, -0.3, 0, 'b')) }
  for (const v of VENTS) { const y = ground(ctx, v); paint(m, 0xe2d3ba); m.lathe(v[0], y - 0.1, v[1], [[1.25, 0], [1.25, 0.45], [1.1, 0.5], [1, 0.95], [0.7, 1.35], [0.25, 1.58], [0, 1.95]], 10); }
  { const [x, z] = STAGE, y = ground(ctx, STAGE); m.push().move(x, y, z).turn(-15); paint(m, CREAM); m.box(0, -0.4, 0, 9.4, 0.85, 7.4); for (const a of [-1, 1]) for (const b of [-1, 0, 1]) { paint(m); m.box(a * 4.1, 0.45, b * 3.1, 0.42, 3.3, 0.42) } m.look({ tex: 31, col: 0xb8474f, rough: 0.8, age: 0.3 }); hip(m, -5, 5, -4, 4, 3.75, 5.3, 2.6); m.pop() }
  for (const v of POSTS) { const y = ground(ctx, v); m.look({ col: 0x23282a, rough: 0.5, metal: 0.5 }); m.lathe(v[0], y - 0.1, v[1], [[0.16, 0], [0.14, 0.5], [0.06, 0.65], [0.045, 3]], 5); for (const a of [0, 1, 2]) { const t = a * 2.094, x = v[0] + Math.cos(t) * 0.42, z = v[1] + Math.sin(t) * 0.42; m.look({ col: 0x23282a, rough: 0.5, metal: 0.5 }).bar([v[0], y + 2.75, v[1]], [x, y + 2.9, z], 0.02, 0.02, 3); m.look({ col: 0xf6edd6, rough: 0.4, glow: 1 }).lathe(x, y + 2.9, z, [[0.05, 0], [0.15, 0.13], [0, 0.36]], 6) } }
}
/** Tourist office beside the arch, way down to the car park at the end of the sett road, wall on the north corner. */
export const DESK = { at: [-401.5, -1692.5] as P, turn: -127 }, DOWN = { A: [-441, -1677] as P, B: [-441, -1684.4] as P }, CORNER: readonly P[] = [[-497, -1830], [-515.6, -1846.2], [-529.6, -1839.8]]
export function service(m: Mesher, ctx: Ctx) {
  { const y = ground(ctx, DESK.at); m.push().move(DESK.at[0], y, DESK.at[1]).turn(DESK.turn); paint(m, 0xe6e4dc); m.box(0, -0.5, 0, 6.4, 3.5, 4.2, 'b'); paint(m, 0xd8d5cb); m.box(0, 3, 0.4, 7.4, 0.28, 5.6, ''); if (fine()) { m.look({ col: 0x2a5b94, rough: 0.55, glow: 0.2 }); slab(m, -2.9, 2.9, 2.2, 2.95, 2.1, 2.18); m.look({ col: 0xf4f4f0, rough: 0.5, glow: 0.35 }); words(m, 'TELANGANA TOURISM', 0, 2.62, 2.185, 0.2, { mid: true, w: 0.19 }); words(m, 'INFORMATION & RESERVATION OFFICE', 0, 2.34, 2.185, 0.13, { mid: true, w: 0.18 }); m.look({ col: 0x2c3a40, rough: 0.3, glow: 0.25 }); q(m, -2.7, -0.2, 0.9, 2.05, 2.115); m.look({ tex: 29, col: 0x5c4634, rough: 0.7 }); q(m, 0.6, 1.6, 0, 2.05, 2.115); m.look({ col: 0xb8b7b0, rough: 0.6 }); q(m, -2.8, -0.1, 0.82, 0.9, 2.125) } m.pop() }
  { const y = ground(ctx, DOWN.A); on(m, DOWN.A, DOWN.B, L => { paint(m, PINK); slab(m, -0.5, 0, y - 0.6, y + 3.6, -5, 0.2, 'b'); slab(m, L, L + 0.5, y - 0.6, y + 3.6, -5, 0.2, 'b'); slab(m, -0.5, L + 0.5, y + 2.7, y + 3.6, -5, 0.2, 'n'); m.look({ col: 0x191a1b, rough: 0.95 }); q(m, 0, L, y - 0.6, y + 2.7, -2.4); if (!fine()) return; m.look({ col: 0xf1f0ea, rough: 0.5, glow: 0.3 }); slab(m, L / 2 - 1.3, L / 2 + 1.3, y + 2.85, y + 3.45, 0.2, 0.26); m.look({ col: 0xb3251f, rough: 0.5, glow: 0.3 }); words(m, 'PARKING', L / 2, y + 3, 0.265, 0.32, { mid: true, w: 0.2 }) }) }
  for (let i = 0; i < 2; i++) { const a = CORNER[i], b = CORNER[i + 1], n = Math.max(1, Math.round(dist(a, b) / 8)); on(m, a, b, L => { for (let k = 0; k < n; k++) { const h = Math.max(ground(ctx, along(a, b, L * k / n)), ground(ctx, along(a, b, L * (k + 1) / n))); m.look({ tex: 17, col: 0x8f3a3c, rough: 0.9, age: 0.5 }); slab(m, L * k / n, L * (k + 1) / n, h - 0.6, h + 2.4, -0.25, 0, 'b'); if (fine()) { m.look({ tex: 17, col: MAROON }); slab(m, L * k / n, L * (k + 1) / n, h + 2.4, h + 2.5, -0.3, 0.05, '') } } }) }
}
/** Ribs of the skylights: only close by. */
export function ribs(m: Mesher, ctx: Ctx) { m.look({ col: 0x8d7f68, rough: 0.8 }); for (const v of VENTS) { const y = ground(ctx, v); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; m.bar([v[0] + Math.cos(a) * 1.12, y + 0.42, v[1] + Math.sin(a) * 1.12], [v[0] + Math.cos(a) * 0.26, y + 1.5, v[1] + Math.sin(a) * 0.26], 0.035, 0.025, 3) } } }
/** Pointed openings of all balustrades: only close by. */
export const pierced = [[wingSouth, wingMid], [wingNorth, wingLow, arcShops], [arcUpper]].map(l => (m: Mesher, c: Ctx) => { holes = true; try { for (const f of l) f(m, c) } finally { holes = false } })
