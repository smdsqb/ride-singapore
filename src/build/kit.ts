// Parts of a facade, all placed in a wall's own frame: x along the wall from its left end, y up from the ground floor, z out of it.
import type { Mesher } from '../core/mesh.ts'
import { BALC, cellHash, opening, VENT, type Plan, type Wall, WIN, OPEN, RECESS } from './plan.ts'
import { paint } from './city.ts'
import { MODE, type Skin } from './skin.ts'
import type { Face } from './signs.ts'
export const hex = (s: string) => parseInt(s.slice(1), 16)
/** A colour made darker or lighter, in sRGB steps. */
export const shade = (c: number, f: number) => { const q = (v: number) => Math.max(0, Math.min(255, Math.round(v * f))); return q(c >> 16 & 255) << 16 | q(c >> 8 & 255) << 8 | q(c & 255) }
export const at01 = (h: number, k: number) => (h >>> k * 4 & 255) / 255
export const frame = (m: Mesher, pl: Plan, w: Wall) => m.push().move(w.ax, pl.yb, w.az).turn(Math.atan2(w.dz, w.dx) * 180 / Math.PI)
/** Point of a wall frame in world metres. */
export const pt = (pl: Plan, w: Wall, s: number, y: number, z: number): [number, number, number] => [w.ax + w.dx * s + w.nx * z, pl.yb + y, w.az + w.dz * s + w.nz * z]
export const FRAME = [0xdcdad4, 0x5c3a24, 0x3b3d40, 0x8b9094]
export const METAL = [0x1c1d1f, 0xd6d4cc, 0x5a3a26, 0x2f4a63, 0x8a8f93]

export function pane(k: Skin, pl: Plan, w: Wall, s0: number, s1: number, y0: number, y1: number, off: number, h16: number, type: number) {
  k.attr(pl.si | w.kind << 5, pl.pal | pl.scheme << 3 | pl.age << 6, h16 & 255, h16 >> 8 & 255, 0, (s1 - s0) * 32, (y1 - y0) * 32, type)
  k.quad(pt(pl, w, s0, y0, off), pt(pl, w, s1, y0, off), pt(pl, w, s1, y1, off), pt(pl, w, s0, y1, off), MODE.PANE, 0, 0, 1, 1, true)
}
/** Lettered board face from the atlas. uv = [left, top, right, bottom]. */
export function board(k: Skin, pl: Plan, w: Wall, s0: number, s1: number, y0: number, y1: number, z0: number, z1: number, uv: readonly number[], col: readonly [number, number], glow: number, second = 0.6, ch = 0) {
  const c = (h: number) => [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => { v /= 255; return Math.round(Math.sqrt(v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * 255) }), a = c(col[0]), b = c(col[1])
  k.attr(a[0], a[1], a[2], glow * 255, b[0], b[1], b[2], ch ? 215 + ch * 20 : second * 199); k.quad(pt(pl, w, s0, y0, z0), pt(pl, w, s1, y0, z0), pt(pl, w, s1, y1, z1), pt(pl, w, s0, y1, z1), MODE.SIGN, uv[0], uv[3], uv[2], uv[1], true)
}
/** A board of any shape with a face on it. Real names are plain letters in a field of their own shape (4:1, wider for one long line): the rest of the board stays bare instead of stretching them. */
export function lettered(k: Skin, pl: Plan, w: Wall, s0: number, s1: number, y0: number, y1: number, z0: number, z1: number, f: Face, col: readonly [number, number], glow: number, second = 0.6) {
  if (!f.ch) { board(k, pl, w, s0, s1, y0, y1, z0, z1, f.uv, col, glow, second); return }
  const W = s1 - s0, H = y1 - y0, A = f.asp ?? 4, h = Math.min(H * 0.96, W / (0.8 * A)), b = Math.min(W * 0.98, h * 1.1 * A), a0 = s0 + (W - b) / 2, a1 = s1 - (W - b) / 2, b0 = y0 + (H - h) / 2, b1 = y1 - (H - h) / 2, z = (y: number) => z0 + (z1 - z0) * (y - y0) / H, bare = [0, 0, 0, 0]
  const part = (a: number, c: number, y: number, e: number, uv: readonly number[]) => { if (c - a > 0.004 && e - y > 0.004) board(k, pl, w, a, c, y, e, z(y), z(e), uv, col, glow, 0, f.ch) }
  part(s0, a0, y0, y1, bare); part(a1, s1, y0, y1, bare); part(a0, a1, y0, b0, bare); part(a0, a1, b1, y1, bare); part(a0, a1, b0, b1, f.uv)
}
/** The four faces of an opening set back into the wall. */
export function reveal(m: Mesher, s0: number, s1: number, y0: number, y1: number, d: number) {
  m.quad([s0, y0, 0], [s1, y0, 0], [s1, y0, -d], [s0, y0, -d]); m.quad([s0, y1, -d], [s1, y1, -d], [s1, y1, 0], [s0, y1, 0]); m.quad([s0, y0, 0], [s0, y0, -d], [s0, y1, -d], [s0, y1, 0]); m.quad([s1, y0, -d], [s1, y0, 0], [s1, y1, 0], [s1, y1, -d])
}
/** Habits of one building: partly its own, mostly those of its street. */
export interface Taste { chajja: number; grille: number; rail: number; wall: number; trim: number; accent: number; metal: number; frame: number; sill: boolean; r: (n: number) => number }
export function taste(pl: Plan): Taste {
  const own = (n: number) => (cellHash(pl.seed, n, 700) >>> 7 & 0xffff) / 65536, st = (n: number) => (cellHash(pl.street, n, 701) >>> 7 & 0xffff) / 65536, mix = (n: number) => own(n) < 0.6 ? st(n) : own(n + 40), p = pl.st.palettes[pl.pal], id = pl.st.id
  const c = mix(1), rich = id === 'apt_tower' || id === 'villa' || id === 'hotel' || id === 'hospital', chajja = rich ? (c < 0.5 ? 2 : 3) : id === 'brick_bare' ? (c < 0.6 ? 0 : 3) : id === 'institute' ? 1 : c < 0.5 ? 0 : c < 0.7 ? 1 : c < 0.88 ? 2 : 3
  const q = mix(2), rail = id === 'apt_tower' ? (q < 0.55 ? 3 : 0) : id === 'villa' || id === 'hotel' ? (q < 0.4 ? 3 : 2) : q < 0.42 ? 0 : q < 0.76 ? 1 : 2
  return { chajja, grille: Math.floor(mix(3) * 3), rail, wall: hex(p.wall), trim: hex(p.trim), accent: hex(p.accent), metal: METAL[Math.floor(mix(4) * 5)], frame: [0, 0, 0, 1, 1, 2, 2, 3][pl.seed & 7], sill: own(5) < 0.7, r: own }
}
/** Bars over a window, flush with the wall. */
function grille(m: Mesher, t: Taste, s0: number, s1: number, y0: number, y1: number, z: number) {
  m.look({ col: t.metal, rough: 0.5, metal: 0.3 }); const W = s1 - s0, H = y1 - y0, b = 0.008, bar = (a: number, c: number, d: number, e: number) => m.quad([a, c, z], [d, c, z], [d, e, z], [a, e, z])
  if (t.grille === 0) { const n = Math.max(3, Math.round(W / 0.12)); for (let i = 1; i < n; i++) { const x = s0 + W * i / n; bar(x - b, y0, x + b, y1) } for (const f of [0.04, 0.5, 0.96]) bar(s0, y0 + H * f - b, s1, y0 + H * f + b) }
  else if (t.grille === 1) { const n = Math.max(3, Math.round(H / 0.13)); for (let i = 1; i < n; i++) { const y = y0 + H * i / n; bar(s0, y - b, s1, y + b) } for (const f of [0.02, 0.35, 0.65, 0.98]) bar(s0 + W * f - b, y0, s0 + W * f + b, y1) }
  else { const nx = Math.max(2, Math.round(W / 0.3)), ny = Math.max(2, Math.round(H / 0.3)); for (let i = 0; i <= nx; i++) { const x = Math.min(s1 - b, Math.max(s0 + b, s0 + W * i / nx)); bar(x - b, y0, x + b, y1) } for (let j = 0; j <= ny; j++) { const y = Math.min(y1 - b, Math.max(y0 + b, y0 + H * j / ny)); bar(s0, y - b, s1, y + b) }
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if ((i + j) % 2 === 0) { const x = s0 + W * (i + 0.5) / nx, y = y0 + H * (j + 0.5) / ny, r = 0.07; m.quad([x - r, y, z], [x, y - r, z], [x + r, y, z], [x, y + r, z], 0, 0, 1, 1) } }
}
/** Outdoor unit of a split air conditioner on brackets. */
export function acUnit(m: Mesher, s: number, y: number, lod: number, h: number) {
  const w = 0.8, d = 0.28, z = 0.16 + d / 2; m.look({ col: at01(h, 1) < 0.6 ? 0xd9d7cf : 0xc3beb0, rough: 0.5, age: 0.8 } as any).box(s, y, z, w, 0.54, d, lod === 2 ? 'n' : 'nb'); if (lod < 2) return
  const cx = s - 0.12, cy = y + 0.27, f = z + d / 2 + 0.006; m.look({ col: 0x2a2c2e, rough: 0.6 }); const N = y > 9.5 ? 7 : 10, c = m.v(cx, cy, f, 0, 0, 1, 0, 0); let p = 0; for (let i = 0; i <= N; i++) { const a = i / N * 6.2832, q = m.v(cx + Math.cos(a) * 0.21, cy + Math.sin(a) * 0.21, f, 0, 0, 1, 0, 0); if (i) m.tri(c, p, q); p = q }
  m.look({ col: 0x777a7a, rough: 0.5, metal: 0.5 }).box(s - 0.3, y - 0.04, 0.24, 0.04, 0.04, 0.46, 'n').box(s + 0.3, y - 0.04, 0.24, 0.04, 0.04, 0.46, 'n'); m.look({ col: 0xc9c7bf, rough: 0.7 }).bar([s + 0.38, y + 0.16, 0.26], [s + 0.55, y + 0.2, 0], 0.025, 0.025, 3); if (y < 9.5) m.look({ col: 0x9da3a3, rough: 0.7 }).bar([s + 0.32, y, 0.09], [s + 0.36, y - 0.35 - at01(h, 2) * 0.5, 0.02], 0.012, 0.012, 3) // pipes into the wall, a drip hose down it
}
const CLOTHS = [0xb23a48, 0x2f5d8a, 0xe8e2d2, 0xd7a13b, 0x3c7a57, 0x6b3f7c, 0xe07a5f, 0x9fb8c9, 0x30333a, 0xf1c6cf, 0x7a8f3c, 0x174a6b]
/** Washing on a line from s0 to s1; the cloths hang in the shared wind (see facade.ts, CLOTH). */
export function washing(k: Skin, pl: Plan, w: Wall, s0: number, s1: number, y: number, z: number, h: number) {
  let s = s0 + 0.1, i = 0; while (s < s1 - 0.35 && i < 9) { const q = cellHash(h & 0xffff, i++, 31), wd = 0.32 + at01(q, 0) * 0.5, ln = 0.5 + at01(q, 1) * 0.75, e = Math.min(s1 - 0.05, s + wd); if (at01(q, 2) < 0.8) { const c = CLOTHS[(q >>> 20) % CLOTHS.length]; paint(k, c); k.quad(pt(pl, w, s, y - ln, z), pt(pl, w, e, y - ln, z), pt(pl, w, e, y, z), pt(pl, w, s, y, z), MODE.CLOTH, at01(q, 3), 0, at01(q, 3) + 0.004, 1, true) } s = e + 0.05 }
}
/** Balcony in front of a door: slab, rail, and what people keep there. */
export function balcony(k: Skin, m: Mesher, pl: Plan, w: Wall, t: Taste, sc: number, bw: number, y: number, D: number, h: number, lod: number, H: number) {
  const W = Math.min(bw - 0.12, 4.2), a = sc - W / 2, b = sc + W / 2, r = t.rail, c = pl.st.id === 'brick_bare' ? 0x9d978c : t.trim
  if (lod === 0) { m.look({ col: r === 1 ? c : shade(t.wall, 0.96), rough: 0.9 }).box(sc, y - 0.13, D / 2, W, r === 1 ? 0.99 : 0.16, D, 'nt'); return }
  m.look({ col: shade(t.wall, 0.96), rough: 0.9 }).box(sc, y - 0.13, D / 2, W, 0.13, D, 'n')
  const high = y > 9.5 // seen from below and from afar: no finery, no hidden faces
  if (lod === 2 && !high) {
    // Drip edge, a stained underside, rust below the feet of a steel rail, and a spout for the rain.
    m.look({ col: shade(t.wall, 0.82), rough: 0.92 }).box(sc, y - 0.17, D - 0.035, W, 0.05, 0.07, 't'); const k0 = at01(h, 5), dk = shade(pl.age > 1 ? 0x8f897c : 0xb1aa9b, 0.7 + k0 * 0.25); m.look({ col: dk, rough: 0.95 }).quad([a + 0.05, y - 0.134, 0.01], [b - 0.05, y - 0.134, 0.01], [b - 0.05, y - 0.134, D - 0.08], [a + 0.05, y - 0.134, D - 0.08])
    m.look({ col: shade(dk, 0.87), rough: 0.95 }).quad([a + W * 0.1 * k0 + 0.05, y - 0.138, D * 0.45], [a + W * (0.35 + 0.4 * k0), y - 0.138, D * 0.62], [a + W * (0.3 + 0.4 * k0), y - 0.138, D - 0.09], [a + 0.08, y - 0.138, D - 0.09])
    if (r !== 1 && r !== 3) { m.look({ col: 0x7a4526, rough: 0.95 }); for (const u of [0.035, 0.33, 0.66, 0.965]) { const x = a + W * u, l = 0.05 + at01(h, Math.floor(u * 5)) * 0.08; m.quad([x - 0.008, y - l, D + 0.003], [x + 0.008, y - l, D + 0.003], [x + 0.022, y, D + 0.003], [x - 0.022, y, D + 0.003]) } }
    const x = k0 < 0.5 ? a + 0.12 : b - 0.12; m.look({ col: 0xb9b6ac, rough: 0.6 }).bar([x, y - 0.05, D - 0.05], [x, y - 0.09, D + 0.17], 0.024, 0.024, 5)
  }
  if (r === 1) {
    m.look({ col: at01(h, 0) < 0.8 ? c : t.accent, rough: 0.88 }); const T = 0.1, ht = 0.86; m.box(sc, y, D - T / 2, W, ht, T, 'b').box(a + T / 2, y, (D - T) / 2, T, ht, D - T, 'nbs').box(b - T / 2, y, (D - T) / 2, T, ht, D - T, 'nbs')
    if (lod === 2) { m.look({ col: t.metal, rough: 0.4, metal: 0.5 }).box(sc, y + ht + 0.12, D - T / 2, W, 0.035, 0.035, 'b'); for (let i = 0; i <= 3; i++) m.box(a + 0.08 + (W - 0.16) * i / 3, y + ht, D - T / 2, 0.025, 0.12, 0.025, 'tb') }
  } else if (r === 3) { m.look({ col: 0x6f8c94, rough: 0.08, metal: 0.35 }); m.quad([a, y + 0.04, D], [b, y + 0.04, D], [b, y + 0.98, D], [a, y + 0.98, D]); m.quad([b, y + 0.04, D - 0.02], [a, y + 0.04, D - 0.02], [a, y + 0.98, D - 0.02], [b, y + 0.98, D - 0.02]); m.quad([a, y + 0.04, 0], [a, y + 0.04, D], [a, y + 0.98, D], [a, y + 0.98, 0]); m.quad([b, y + 0.04, D], [b, y + 0.04, 0], [b, y + 0.98, 0], [b, y + 0.98, D]); m.look({ col: 0xb9bdbf, rough: 0.3, metal: 0.8 }).box(sc, y + 0.98, D - 0.02, W, 0.05, 0.06, 'b') }
  else {
    m.look({ col: r === 2 ? 0xb4b8ba : t.metal, rough: 0.38, metal: r === 2 ? 0.8 : 0.35 }); const n = r === 2 ? [0.25, 0.5, 0.75, 1] : [0.08, 1]
    if (lod === 1) { for (const f of [0.1, 0.4, 0.7, 1]) m.box(sc, y + f - 0.03, D - 0.03, W, 0.05, 0.03, 'nbew') } else for (const f of n) { const up = y > 2.5 ? 't' : ''; m.box(sc, y + f - 0.02, D - 0.03, W, 0.04, 0.04, 'new' + up).box(a + 0.02, y + f - 0.02, D / 2, 0.04, 0.04, D, 'nse' + up).box(b - 0.02, y + f - 0.02, D / 2, 0.04, 0.04, D, 'nsw' + up) }
    if (r === 0 && lod === 2) { const q = Math.round(W / 0.12); for (let i = 0; i <= q; i++) { const x = a + W * i / q; m.quad([x - 0.008, y, D - 0.03], [x + 0.008, y, D - 0.03], [x + 0.008, y + 1, D - 0.03], [x - 0.008, y + 1, D - 0.03]) } const e = Math.round(D / 0.13); for (let i = 1; i < e; i++) { const z = D * i / e; m.quad([a + 0.02, y, z - 0.008], [a + 0.02, y, z + 0.008], [a + 0.02, y + 1, z + 0.008], [a + 0.02, y + 1, z - 0.008]); m.quad([b - 0.02, y, z + 0.008], [b - 0.02, y, z - 0.008], [b - 0.02, y + 1, z - 0.008], [b - 0.02, y + 1, z + 0.008]) } }
    if (lod === 2) for (const x of [a + 0.03, b - 0.03]) m.box(x, y, D - 0.03, 0.05, 1, 0.05, high ? 'btn' : 'b')
  }
  if (at01(h, 2) < pl.st.clutter.wash * 1.6) washing(k, pl, w, a + 0.15, b - 0.15, y + Math.min(2.05, H - 0.5), D * 0.72, h)
  if (lod < 2 || y > 9) return
  // Pots, a bucket, a folded cot against the wall.
  for (let i = 0; i < 4; i++) { const q = cellHash(h & 0xffff, i, 41); if (at01(q, 0) > 0.42) continue; const x = a + 0.3 + (W - 0.6) * at01(q, 1), z = D - 0.26; if (at01(q, 2) < 0.7) { m.look({ col: at01(q, 3) < 0.6 ? 0x9a5233 : 0xe4e0d6, rough: 0.9 }).lathe(x, y, z, [[0.08, 0], [0.13, 0.24]], 6); m.look({ col: at01(q, 4) < 0.5 ? 0x3f6b2e : 0x5d8038, rough: 0.9 }).lathe(x, y + 0.24, z, [[0.11, 0], [0.2, 0.16], [0.13, 0.36], [0, 0.48]], 6) } else m.look({ col: 0x2a62a8, rough: 0.5 }).lathe(x, y, z, [[0.11, 0], [0.15, 0.28]], 7) }
}
/** One opening with everything round it. `lod` 1 adds only what stands out of the wall. */
export function windowAt(k: Skin, m: Mesher, pl: Plan, w: Wall, t: Taste, type: number, sc: number, y: number, H: number, h: number, lod: number, bw: number) {
  const [ww, wh, sill] = opening(pl.st, type, bw, H); if (ww < 0.3 || wh < 0.3) return
  if (lod === 0) return
  const s0 = sc - ww / 2, s1 = sc + ww / 2, y0 = y + sill, y1 = y0 + wh, d = RECESS
  if (lod === 2) {
    m.look({ col: shade(pl.st.id === 'brick_bare' ? 0x9d978c : t.wall, 0.9), rough: 0.9 }); reveal(m, s0, s1, y0, y1, d); pane(k, pl, w, s0, s1, y0, y1, -d, h & 0xfff8 | w.seed & 7, type)
    if (type !== BALC && t.sill) m.look({ col: type === VENT ? shade(t.wall, 0.95) : at01(h, 5) < 0.0 ? 0 : 0x8d8a84, rough: 0.6 }).box(sc, y0 - 0.05, 0.035, ww + 0.14, 0.05, 0.07, 'n')
    if (type === 0 && y < 9 && at01(h, 3) < pl.st.clutter.grille) grille(m, t, s0, s1, y0, y1, -0.03)
    if (type === BALC && y < 9 && at01(h, 4) < 0.3 * pl.st.clutter.grille) grille(m, t, s0, s1, y0, y1, -0.03)
  }
  // guess: one window in thirteen stands open on the street side, one in twenty-five has a desert cooler on brackets.
  if (type === WIN && lod === 2 && pl.st.balcony[1] + pl.st.clutter.wash > 0.05) {
    const e = cellHash(h & 0xffff, 3, 733), v = at01(e, 0), f = [0xcbc8be, 0x5b2c18, 0x5b5f63, 0x94999c][t.frame]
    if (v > 0.96 && y > 1 && w.gap > 1.3) { const c = at01(e, 2) < 0.5 ? 0xb9c3c6 : 0xd6d0bd, cy = y0 - 0.12; m.look({ col: c, rough: 0.5, metal: 0.2, age: 0.8 } as any).box(sc, cy, 0.3, 0.64, 0.7, 0.56, ''); m.look({ col: 0x3c4448, rough: 0.7 }); for (let i = 0; i < 4; i++) m.box(sc, cy + 0.12 + i * 0.13, 0.585, 0.5, 0.05, 0.02, 'nbew').box(sc + 0.325, cy + 0.12 + i * 0.13, 0.3, 0.02, 0.05, 0.42, 'nsb').box(sc - 0.325, cy + 0.12 + i * 0.13, 0.3, 0.02, 0.05, 0.42, 'nsb'); m.look({ col: 0x6a6e70, rough: 0.6, metal: 0.4 }); for (const u of [-0.25, 0.25]) m.bar([sc + u, cy - 0.45, 0.02], [sc + u, cy, 0.5], 0.02, 0.02, 3) }
    else if (v < 0.075 && y > 1 && w.kind <= OPEN && w.gap > 1.2 && !(y < 9 && at01(h, 3) < pl.st.clutter.grille)) { // a leaf cannot open through a grille
      // One leaf, hinged at the frame and turned out 80 to 125 degrees. Clear glass from the side is nothing but its frame; some have a milky lower pane.
      const s = v < 0.035 ? -1 : 1, L = Math.min(ww > 1.75 ? ww / 3 : ww / 2, 0.55), a = 80 + at01(e, 1) * 45, g = wh - 0.04, c = s < 0 ? s0 + L / 2 : s1 - L / 2, B = 0.035; m.look({ col: 0x0f1011, rough: 0.9 }).quad([c - L / 2 + 0.02, y0 + 0.03, 0.02 - d], [c + L / 2, y0 + 0.03, 0.02 - d], [c + L / 2, y1 - 0.03, 0.02 - d], [c - L / 2 + 0.02, y1 - 0.03, 0.02 - d])
      m.push().move(s < 0 ? s0 + 0.02 : s1 - 0.02, y0 + 0.02, -0.01).turn(s < 0 ? a : 180 - a); if (at01(e, 2) < 0.5) m.look({ col: 0xa9b4b3, rough: 0.35 }).quad([B, B, 0.002], [L - B, B, 0.002], [L - B, g * 0.6, 0.002], [B, g * 0.6, 0.002]).quad([L - B, B, -0.002], [B, B, -0.002], [B, g * 0.6, -0.002], [L - B, g * 0.6, -0.002])
      m.look({ col: f, rough: 0.5 }).box(B / 2, 0, 0, B, g, 0.028, 'b').box(L - B / 2, 0, 0, B, g, 0.028, 'b').box(L / 2, 0, 0, L - 2 * B, B, 0.028, 'ew').box(L / 2, g - B, 0, L - 2 * B, B, 0.028, 'ew').box(L / 2, g * 0.6, 0, L - 2 * B, 0.022, 0.024, 'ew'); m.pop()
    }
  }
  if (type === VENT) { if (lod === 2 && t.chajja < 2) m.look({ col: t.trim, rough: 0.9 }).box(sc, y1 + 0.06, 0.13, ww + 0.2, 0.05, 0.26, 'n'); return }
  if (type === BALC) return
  const skip = lod === 2 ? 'n' : 'new'
  if (t.chajja === 0) m.look({ col: pl.st.id === 'brick_bare' ? 0x9d978c : t.trim, rough: 0.9 }).box(sc, y1 + 0.08, 0.24, ww + 0.3, 0.07, 0.48, skip)
  else if (t.chajja === 2) { m.look({ col: shade(t.trim, 0.94), rough: 0.88 }); const f = 0.07, o = 0.1, e = lod === 2; m.box(sc, y1, o / 2, ww + 2 * f, f, o, e ? 'n' : 'newtb').box(sc, y0 - f, o / 2, ww + 2 * f, f, o, e ? 'n' : 'newtb').box(s0 - f / 2, y0, o / 2, f, wh, o, e ? 'ntb' : 'newtb').box(s1 + f / 2, y0, o / 2, f, wh, o, e ? 'ntb' : 'newtb') }
}
/** Rain and waste pipes down a wall, with branches to the bathroom vents. */
export function pipes(m: Mesher, pl: Plan, w: Wall, s: number, top: number, h: number, branch: number[], lod: number) {
  const col = at01(h, 0) < 0.55 ? 0xb9b7b0 : at01(h, 0) < 0.8 ? 0x8f8d88 : 0x6d4a38, n = lod === 2 ? 6 : 3, foot = pl.foot - pl.yb; m.look({ col, rough: 0.55, age: 0.7 } as any)
  m.bar([s, foot, 0.09], [s, top + 0.25, 0.09], 0.055, 0.055, n); if (at01(h, 1) < 0.6) m.bar([s + 0.2, foot, 0.07], [s + 0.2, top - 0.3, 0.07], 0.04, 0.04, n); if (lod < 2) return
  for (const y of branch) m.bar([s, y, 0.09], [s + (at01(h, 2) < 0.5 ? -0.7 : 0.7), y + 0.12, 0.06], 0.035, 0.035, 4); m.look({ col: shade(col, 0.8), rough: 0.6 }); for (let y = 1.4; y < top; y += 2.1) m.box(s, y, 0.08, 0.15, 0.05, 0.15, 'n')
}
