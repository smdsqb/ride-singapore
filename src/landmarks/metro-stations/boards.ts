import { ShapeUtils, Vector2 } from 'three/webgpu'
import type { Look, Mesher } from '../../core/mesh'
import { letters, textWidth } from '../../build/letters'
import { NAMES, type Word } from './names'
import { LOOK } from './shape'
import type { Spec } from './spec'
/** Boards: the station's name in four scripts, wayfinding boards, advertising panels. */
export type Name = keyof typeof NAMES
const tris = new Map<Word, number[][]>()
/** Outline with fewer points: a point goes when the edge that replaces it stays within 11 thousandths of the font size (5 mm on a wall). For the sides of letters, which are 9 cm deep. */
const coarse = (l: readonly number[]) => { const n = l.length / 2, o: number[] = []; let i = 0; while (i < n) { o.push(l[2 * i], l[2 * i + 1]); let j = i + 1; for (let q = i + 2; q <= n && q < i + 9; q++) { const ax = l[2 * i], ay = l[2 * i + 1], bx = l[2 * (q % n)], by = l[2 * (q % n) + 1], d = Math.hypot(bx - ax, by - ay) || 1; let ok = true; for (let t = i + 1; t < q; t++) if (Math.abs((l[2 * t] - ax) * (by - ay) - (l[2 * t + 1] - ay) * (bx - ax)) / d > 11) { ok = false; break } if (!ok) break; j = q } i = j } return o }
/** A word as raised letters on the plane facing +z: from x, base line at y, `em` metres of font size. `right` ends at x instead. `part`: the faces, or only the sides of the letters. */
export function word(m: Mesher, w: Word, x: number, y: number, z: number, em: number, depth: number, part: 'front' | 'sides', right = false) {
  const k = em / 1000, x0 = right ? x - w.w * k : x, y0 = y - w.b * k, X = (v: number) => x0 + v * k, Y = (v: number) => y0 + v * k
  if (part === 'sides') { for (const g of w.g) for (const l of g.map(coarse)) for (let j = 0, n = l.length; j < n; j += 2) { const a = [X(l[j]), Y(l[j + 1])], b = [X(l[(j + 2) % n]), Y(l[(j + 3) % n])]; m.quad([b[0], b[1], z], [a[0], a[1], z], [a[0], a[1], z + depth], [b[0], b[1], z + depth]) } return }
  let T = tris.get(w); if (!T) tris.set(w, T = w.g.map(g => { const v = g.map(l => { const o: Vector2[] = []; for (let i = 0; i < l.length; i += 2) o.push(new Vector2(l[i], l[i + 1])); return o }); return ShapeUtils.triangulateShape(v[0], v.slice(1)).flat() }))
  w.g.forEach((g, i) => { const id: number[] = []; for (const l of g) for (let j = 0; j < l.length; j += 2) id.push(m.v(X(l[j]), Y(l[j + 1]), z + depth, 0, 0, 1, l[j] * k, l[j + 1] * k)); const t = T![i]; for (let j = 0; j < t.length; j += 3) m.tri(id[t[j]], id[t[j + 1]], id[t[j + 2]]) })
}
const NAVY = { col: 0x2d3350, rough: 0.45, age: 0.15 }
export interface Lines { /** name, font size and base line */ left: readonly (readonly [Name, number, number])[]; right: readonly (readonly [Name, number, number])[]; /** the bar between the columns: from, to */ bar: readonly [number, number]; badge: number }
/** Name board on the plane facing +z round x = 0 (the bar), y = 0. */
export function names(m: Mesher, L: Lines, part: 'front' | 'sides') {
  m.look(NAVY); for (const [n, em, y] of L.left) word(m, NAMES[n], -0.28, y, 0, em, 0.09, part, true); for (const [n, em, y] of L.right) word(m, NAMES[n], 0.28, y, 0, em, 0.09, part)
  if (part === 'sides') return; m.box(0, L.bar[0], 0.05, 0.1, L.bar[1] - L.bar[0], 0.1); const y = L.bar[1] + 0.14 + L.badge, R = L.badge // plain round plate of the operator: ring, white field, three strokes
  const disc = (r0: number, r1: number, z: number, col: number) => { m.look({ col, rough: 0.4, age: 0.1 }); let a = -1, b = -1; for (let i = 0; i <= 28; i++) { const t = i / 28 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), p = m.v(c * r0, y + s * r0, z, 0, 0, 1, c, s), q = m.v(c * r1, y + s * r1, z, 0, 0, 1, c, s); if (i) m.tri(a, b, q).tri(a, q, p); a = p; b = q } }
  disc(0, R * 0.68, 0.1, 0xe9ebec); disc(R * 0.68, R, 0.11, 0x23335c); for (let i = 0; i < 28; i++) { const t = (j: number) => j / 28 * Math.PI * 2, a = [Math.cos(t(i)) * R, y + Math.sin(t(i)) * R], b = [Math.cos(t(i + 1)) * R, y + Math.sin(t(i + 1)) * R]; m.quad([b[0], b[1], 0], [a[0], a[1], 0], [a[0], a[1], 0.11], [b[0], b[1], 0.11]) }
  for (const [t, col] of [[100, 0xc23a34], [220, 0x2f6fb8], [340, 0x3a9a4c]] as const) { m.look({ col, rough: 0.4, age: 0.1 }); const c = Math.cos(t * Math.PI / 180), s = Math.sin(t * Math.PI / 180), r = R * 0.6, w = R * 0.055, z = 0.115; m.quad([-s * w, y + c * w, z], [s * w, y - c * w, z], [c * r + s * w, y + s * r - c * w, z], [c * r - s * w, y + s * r + c * w, z]) }
}
/** Puts a drawing that faces +z on the wall across the line at s (dir -1: outside of the first end) or on a side wall. */
export const across = (m: Mesher, s: number, dir: 1 | -1, v: number, h: number, f: () => void) => { m.push().move(v, h, -s).turn(dir < 0 ? 0 : 180); f(); m.pop() }
export const onSide = (m: Mesher, k: number, s: number, v: number, h: number, f: () => void) => { m.push().move(k * v, h, -s).turn(k > 0 ? 270 : 90); f(); m.pop() }
/** Spot lamps on arms over a board: drawn on the plane facing +z. */
export function spots(m: Mesher, x0: number, x1: number, y: number, n: number) { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * i / (n - 1 || 1); m.look(LOOK.steelDark); m.bar([x, y, 0], [x, y + 0.35, 0.95], 0.025, 0.025, 5); m.box(x, y + 0.24, 1.0, 0.3, 0.2, 0.22, ''); m.look({ col: 0xfff2d8, glow: 1, age: 0 }); m.quad([x - 0.12, y + 0.235, 0.92], [x + 0.12, y + 0.235, 0.92], [x + 0.12, y + 0.235, 1.09], [x - 0.12, y + 0.235, 1.09]) } }
/**
 * Light of the spot lamps on the wall behind a name: the wall once more, 3 cm in front of it, brightest just under the lamps. Glow is one value a face, so the light falls off in
 * many narrow rows; `ends` metres at both sides fade as well where the wall goes on, else the field runs from edge to edge. `top` is the top of the wall. By day it is plain wall.
 */
export function wash(m: Mesher, look: Look, x0: number, x1: number, y0: number, y1: number, top = 0, ends = 0, peak = 0.24, z = 0.03) {
  const rows = ends ? 12 : 30, X = ends ? [0, 1, 2, 3, 4].map(i => x0 + ends * i / 4).concat([4, 3, 2, 1, 0].map(i => x1 - ends * i / 4)) : [x0, x1], n = X.length - 1, col = (i: number) => ends ? Math.min(1, (Math.min(i, n - 1 - i) + 0.5) / 4) : 1
  for (let j = 0; j < rows; j++) { const t = (j + 0.5) / rows, a = y1 - (y1 - y0) * (j + 1) / rows, b = y1 - (y1 - y0) * j / rows, g = t < 0.12 ? 0.6 + t / 0.3 : ((1 - t) / 0.88) ** 1.4
    for (let i = 0; i < n; i++) { m.look({ ...look, glow: peak * g * col(i) }); const p = m.v(X[i], a, z, 0, 0, 1, X[i], a, top - a), q = m.v(X[i + 1], a, z, 0, 0, 1, X[i + 1], a, top - a), r = m.v(X[i + 1], b, z, 0, 0, 1, X[i + 1], b, top - b), u = m.v(X[i], b, z, 0, 0, 1, X[i], b, top - b); m.tri(p, q, r).tri(p, r, u) } }
}
/** Four lamps over a name on an end wall and their light on it, from the corner to the opening of the girder; `w` is the blue frame. */
export const lit = (m: Mesher, S: Spec, w = 0) => { spots(m, -2.1, 2.1, 0.02, 4); wash(m, S.wall ?? LOOK.wall, -2.65 + w, 2.73 - w, -3.5, -Math.max(w, 0.28)) }
/** Board with words in plain capitals, lit at night. */
export function sign(m: Mesher, x: number, y: number, z: number, w: number, h: number, lines: readonly (readonly [string, number])[], col = 0x23407a, ink = 0xf3f5f6, glow = 0.35, rim = true) {
  m.look({ col, glow, rough: 0.45, age: 0.15 }); m.box(x, y, z, w, h, 0.12, ''); if (rim) m.look({ col: 0xb9bfc2, rough: 0.4, metal: 0.6, age: 0.1 }).box(x, y - 0.05, z, w + 0.08, 0.05, 0.16, '').box(x, y + h, z, w + 0.08, 0.05, 0.16, '')
  m.look({ col: ink, glow: Math.min(1, glow * 1.8), rough: 0.5, age: 0 }); const t = lines.reduce((s, l) => s + l[1], 0), gap = (h - t) / (lines.length + 1); let c = y + h; for (const [s, e] of lines) { c -= gap + e; const f = Math.min(1, w * 0.9 / textWidth(s, e)); letters(m, s, x, c + e * (1 - f) / 2, z + 0.068, e * f, 0, 0.17) }
}
/** Advertising: all brands left out on purpose. Colour fields and plain words, lit from inside. */
const ADS = [[0xf0ead8, 0x7a1f3d, 'ADVERTISE HERE'], [0x1d6f8c, 0xf3e27a, 'FESTIVE OFFER'], [0xe9b52c, 0x1c2430, 'HOMES FROM 65 LAKH'], [0xece9e4, 0x1f7a52, 'ADMISSIONS OPEN'], [0xc9442f, 0xfaf1df, 'BIRYANI TILL 2 AM'], [0x3a3f8f, 0xf4f4f8, 'LEARN AI IN 90 DAYS'], [0xf4f4f0, 0xd2622a, 'YOUR AD HERE'], [0x2d8a5b, 0xfdf6d8, 'GOLD LOAN TODAY']] as const
/** Picture of an advertisement in a field of r x r round (x, y): star, houses, graduate's cap, pot of rice, screen, ring, a telephone or TO LET on the empty ones. All invented. */
function motif(m: Mesher, id: number, x: number, y: number, z: number, r: number, bg: number, ink: number, glow: number) {
  let e = z; const set = (col: number) => { m.look({ col, glow, rough: 0.5, age: 0 }); e += 0.002 }, fan = (P: readonly (readonly [number, number])[]) => { const I = P.map(p => m.v(x + p[0] * r, y + p[1] * r, e, 0, 0, 1, p[0], p[1])); for (let i = 1; i + 1 < I.length; i++) m.tri(I[0], I[i], I[i + 1]) }, box = (x0: number, y0: number, x1: number, y1: number) => fan([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), arc = (R: number, n: number, a0 = 0, a1 = Math.PI * 2, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => { const t = a0 + (a1 - a0) * i / (a1 - a0 > 6 ? n : n - 1); return [cx + Math.cos(t) * R, cy + Math.sin(t) * R] as const })
  set(ink)
  if (id === 1) { for (let i = 0; i < 3; i++) fan(arc(0.5, 4, i * Math.PI / 6, i * Math.PI / 6 + Math.PI * 2)); set(0xc83a2e); fan(arc(0.34, 10)); set(0xffffff); fan([[-0.19, -0.2], [-0.1, -0.2], [0.19, 0.2], [0.1, 0.2]]); box(-0.22, 0.05, -0.08, 0.19); box(0.08, -0.19, 0.22, -0.05) }
  else if (id === 2) { box(-0.46, -0.46, -0.14, 0.2); box(-0.1, -0.46, 0.2, 0.48); box(0.24, -0.46, 0.46, 0.04); set(bg); for (const [a, b] of [[-0.3, 0.12], [0.05, 0.4]] as const) for (let j = 0; j < 3; j++) box(a - 0.1, b - 0.1 - j * 0.17, a + 0.1, b - j * 0.17); box(0.3, -0.2, 0.4, -0.08) }
  else if (id === 3) { box(-0.26, -0.22, 0.26, 0.08); set(0x23405f); fan([[0, -0.1], [0.5, 0.12], [0, 0.34], [-0.5, 0.12]]); set(0xe0a526); box(0.36, -0.24, 0.4, 0.1); box(0.33, -0.36, 0.43, -0.22) }
  else if (id === 4) { fan(arc(0.4, 8, Math.PI, Math.PI * 2, 0, 0.02)); box(-0.46, 0.0, 0.46, 0.09); set(0xe9b13a); fan([[-0.34, 0.09], [0.34, 0.09], [0.14, 0.24], [-0.14, 0.24]]); set(ink); for (const a of [-0.2, 0, 0.2]) fan([[a - 0.025, 0.28], [a + 0.025, 0.28], [a + 0.07, 0.46], [a + 0.02, 0.46]]) }
  else if (id === 5) { box(-0.46, -0.2, 0.46, 0.42); box(-0.07, -0.34, 0.07, -0.2); box(-0.24, -0.42, 0.24, -0.34); set(0x1b2350); box(-0.41, -0.15, 0.41, 0.37); set(0x59d0c0); box(-0.34, 0.2, 0.08, 0.27); box(-0.24, 0.07, 0.28, 0.14); box(-0.24, -0.06, 0.0, 0.01) }
  else if (id === 7) { set(0xf0c33c); fan(arc(0.36, 14, 0, Math.PI * 2, 0, -0.1)); set(bg); fan(arc(0.26, 14, 0, Math.PI * 2, 0, -0.1)); set(0xeaf4ff); fan([[0, 0.18], [0.17, 0.34], [0.09, 0.46], [-0.09, 0.46], [-0.17, 0.34]]) }
  else if (id === 6) { box(-0.48, -0.17, 0.48, 0.17); m.look({ col: bg, glow, rough: 0.5, age: 0 }); letters(m, 'TO LET', x, y - 0.09 * r, e + 0.003, 0.18 * r, 0, 0.2) }
  else { box(-0.2, -0.4, 0.2, 0.4); set(bg); box(-0.165, -0.29, 0.165, 0.33); set(ink); for (const v of [0.18, 0.05, -0.08]) box(-0.11, v, 0.11, v + 0.06); set(0x2f9a56); box(-0.11, -0.24, 0.11, -0.15) }
}
/** Panel in a steel frame facing +z, bottom at y, middle at x. */
export function panel(m: Mesher, x: number, y: number, z: number, w: number, h: number, i: number, glow = 0.55, what: 'all' | 'field' | 'words' = 'all') {
  const id = ((i % ADS.length) + ADS.length) % ADS.length, [bg, ink, text] = ADS[id]; const f = z + 0.125, a = x - w / 2 + 0.06, b = x + w / 2 - 0.06, c = y + 0.06, d = y + h - 0.06, q = (x0: number, y0: number, x1: number, y1: number, e = 0) => m.quad([x0, y0, f + e], [x1, y0, f + e], [x1, y1, f + e], [x0, y1, f + e])
  const W = b - a, H = d - c; if (what !== 'words') { m.look(LOOK.steelDark); m.box(x, y, z + 0.06, w, h, 0.12, ''); m.look({ col: bg, glow, rough: 0.5, age: 0.15 }); q(a, c, b, d); m.look({ col: ink, glow: glow * 0.8, rough: 0.5, age: 0.15 })
  if (H > W) { q(a, c, b, c + H * 0.12, 0.004); q(a + W * 0.12, c + H * 0.3, b - W * 0.12, c + H * 0.62, 0.004); m.look({ col: bg, glow, rough: 0.5, age: 0 }); } else { q(a, c, a + W * 0.28, d, 0.004); m.look({ col: bg, glow, rough: 0.5, age: 0 }); motif(m, id, a + W * 0.14, c + H * 0.5, f + 0.004, Math.min(W * 0.24, H * 0.8), ink, bg, glow) } }
  if (what === 'field') return; if (H > W) { m.look({ col: bg, glow, rough: 0.5, age: 0.1 }); q(a + W * 0.05, c + H * 0.27, b - W * 0.05, c + H * 0.65, 0.007); motif(m, id, x, c + H * 0.455, f + 0.007, W * 0.86, bg, ink, glow * 0.9) } m.look({ col: ink, glow: glow * 0.8, rough: 0.5, age: 0 }); const words = text.split(' '), rows = H > W ? words.length > 3 ? [words.slice(0, 2).join(' '), words.slice(2).join(' ')] : [words[0], words.slice(1).join(' ')] : [text], ch = H > W ? W * 0.13 : H * 0.3, cx = H > W ? x : a + W * 0.64, rw = H > W ? W * 0.86 : W * 0.66
  rows.forEach((s, j) => { if (!s) return; const e = Math.min(ch, ch * rw / textWidth(s, ch)); letters(m, s, cx, H > W ? d - H * 0.12 - j * ch * 1.5 - e : y + H / 2 - e / 2, f + 0.008, e, 0, 0.18) })
}
/** Number plate of a pier: blue with white letters. */
export function plate(m: Mesher, x: number, y: number, z: number, text: string) { m.look({ col: 0x1f56a8, rough: 0.4, age: 0.2, glow: 0.12 }); m.box(x, y, z + 0.015, 0.72, 0.28, 0.03, ''); m.look({ col: 0xf4f6f7, rough: 0.5, age: 0.1, glow: 0.2 }); letters(m, text, x, y + 0.06, z + 0.036, 0.16, 0, 0.18) }
/** Panels and number plates on the piers, both ways. The words can only be read from near by: they are a piece of their own. */
export const pierBoards = (S: Spec, at: readonly number[], first: number, step: number, what: 'field' | 'words', prefix = 'C') => (m: Mesher) => at.forEach((s, i) => { for (const d of [-1, 1] as const) { const g = S.f.low(s + d * 1.6, 0), y = Math.min(g + 1.55, -14.7); across(m, s + d * 1.45, d, 0, 0, () => { panel(m, 0, y, 0, 1.34, 2.85, i * 3 + (d > 0 ? 1 : 0), 0.55, what); if (first && what === 'words') plate(m, 0, Math.min(-11.7, y + 3.2), 0, prefix + (first + i * step)) }) } })
