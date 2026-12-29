// Lettering for shop boards, name plates and notices: one texture, two channels (r = main text, g = second layer: rules, borders,
// sub-text). Colours come from the vertices, so one drawn name serves many boards. The browser shapes the Telugu.
import { cellHash } from './plan.ts'
import type { Trade } from './styles.ts'
export const AW = 4096, FIXED = 2048, BIG_COLS = 10, BIG_ROWS = 18, BIG = BIG_COLS * BIG_ROWS, SW = 16, SMALL_ROWS = 5, BW = 384, BH = 96
/** Real names lie below the fixed part, plain, one in the red channel and one in the green of each cell: fronts and buildings in cells of
 *  320 x 80, lines of tenant boards in cells of 256 x 64. The texture grows by the row, up to MAX_H. */
export const MAX_H = 5120, atlas = { h: FIXED, big: 0 }
export interface RealCell { x: number; y: number; w: number; h: number; ch: 1 | 2 }
export const realCell = (i: number): RealCell | null => {
  const rows = Math.ceil(atlas.big / 24), s = i >= atlas.big, k = s ? i - atlas.big : i, c = k >> 1, n = s ? 16 : 12, w = s ? 256 : 320, h = s ? 64 : 80, y = FIXED + (s ? rows * 80 : 0) + Math.floor(c / n) * h
  return y + h > MAX_H ? null : { x: c % n * w, y, w, h, ch: k & 1 ? 2 : 1 }
}
/** Sets the height for so many names in large and in small cells; returns how many find no room. */
export const setReal = (big: number, small: number) => { atlas.big = big; atlas.h = FIXED; let over = 0; for (let i = 0; i < big + small; i++) { const c = realCell(i); if (c) atlas.h = Math.max(atlas.h, c.y + c.h); else over++ } return over }
export interface Name { en: string; te: string; sub?: string; trade?: string; /** a real name on one line in a strip so many pixels high, for wide boards */ strip?: number }
/** What a board shows. ch 0: a designed cell with both layers; 1 or 2: a real name, plain, in that channel. */
export interface Face { uv: readonly number[]; ch: number; /** width by height of the field, 4 if absent */ asp?: number }
/** uv rectangle (0..1) of a big cell (384 x 96) or a small one (256 x 64), a little inside its edge. */
export const bigUv = (i: number) => { const c = i % BIG_COLS, r = Math.floor(i / BIG_COLS); return [(c * BW + 3) / AW, (r * BH + 3) / atlas.h, ((c + 1) * BW - 3) / AW, ((r + 1) * BH - 3) / atlas.h] as const }
export const realFace = (i: number, strip = 0): Face | null => { const c = realCell(i); if (!c) return null; const e = strip ? (c.h - Math.min(strip, c.h)) / 2 : 0, p = e ? 0 : 3; return { uv: [(c.x + 3) / AW, (c.y + e + p) / atlas.h, (c.x + c.w - 3) / AW, (c.y + c.h - e - p) / atlas.h], ch: c.ch, asp: c.w / (c.h - 2 * e) } }
/** Rough width of bold letters, in letter heights. Every worker must come to the same answer, so nothing is measured here. */
export const emOf = (t: string) => { let w = 0; for (const c of t) w += /[ilI1.,'| ]/.test(c) ? 0.32 : /[mwMW@&]/.test(c) ? 0.9 : /[A-Z]/.test(c) ? 0.72 : 0.58; return w }
/** Height of the strip for a name on boards at least W metres wide; 0: it uses the whole cell. */
export const stripOf = (name: string, W: number) => { const e = emOf(name); return W < 5.5 || e < 5.2 || e > 15 ? 0 : Math.max(40, Math.min(76, Math.ceil(304 / e / 0.7))) }
export const smallUv = (i: number) => { const c = i % SW, r = Math.floor(i / SW); return [(c * 256 + 2) / AW, (BIG_ROWS * BH + r * 64 + 2) / atlas.h, (c * 256 + 254) / AW, (BIG_ROWS * BH + r * 64 + 62) / atlas.h] as const }
/** Board colours seen here: ground, lettering, sRGB. */
export const BOARD: [number, number][] = [[0xc4171c, 0xffffff], [0xf2c811, 0xb01217], [0x0f3f94, 0xffffff], [0x0a6b38, 0xffffff], [0xf4f2ec, 0xb3161c], [0xf4f2ec, 0x123f8c], [0x16181b, 0xf0c33a], [0xe8661b, 0xffffff], [0x5b1f6e, 0xffe27a], [0xf0b400, 0x15181c], [0x0c7f9b, 0xffffff], [0x8c1230, 0xf6dfa4], [0x20242a, 0xf4f4f4], [0xd7e6c4, 0x175a2a], [0x2a6fc9, 0xfff04a], [0xb9d7ea, 0x14305f]]
/** Which names suit a trade; built once from the list that the atlas is drawn from. */
export const cellsFor = (names: readonly Name[]) => { const m = new Map<string, number[]>(); names.slice(0, BIG).forEach((n, i) => { const k = n.trade ?? 'any', l = m.get(k); if (l) l.push(i); else m.set(k, [i]) }); return m }
export const pickCell = (m: Map<string, number[]>, trade: Trade | string, h: number) => { const l = m.get(trade) ?? m.get('any') ?? [0]; return l[(h >>> 9) % l.length] }

/** Breaks a name into one to three lines so that the letters are as large as they can be. `width`: of a text at 1 px. */
export function layout(name: string, W: number, H: number, width: (t: string) => number): { px: number; lines: string[] } {
  const w = name.trim().split(/\s+/), n = w.length; let best = { px: 0, wide: 1e9, lines: [name.trim()] }
  // Larger letters win; more lines only if they gain something; among equals the most even break.
  const take = (lines: string[]) => { const wide = Math.max(...lines.map(width)), px = Math.min(H * [0.8, 0.45, 0.3][lines.length - 1], W / wide), more = lines.length > best.lines.length; if (px > best.px * (more ? 1.04 : 1.0001) || !more && px > best.px * 0.9999 && wide < best.wide) best = { px, wide, lines } }
  take([w.join(' ')]); for (let i = 1; i < n; i++) { take([w.slice(0, i).join(' '), w.slice(i).join(' ')]); for (let j = i + 1; j < n; j++) take([w.slice(0, i).join(' '), w.slice(i, j).join(' '), w.slice(j).join(' ')]) }
  return best
}

/** Paints the atlas; runs in a worker. Returns r and g bytes. */
export function drawAtlas(names: readonly Name[], small: readonly Name[], real: readonly Name[], scale = 1): { data: Uint8Array; w: number; h: number; telugu: boolean } {
  const AH = atlas.h, w = AW * scale, h = AH * scale, c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true })!; x.scale(scale, scale); x.fillStyle = '#000'; x.fillRect(0, 0, AW, AH); x.textAlign = 'center'; x.textBaseline = 'middle'; x.globalCompositeOperation = 'lighter'
  const TE = '"Noto Sans Telugu", "Kohinoor Telugu", "Telugu Sangam MN", "Nirmala UI", "Gautami", sans-serif', EN = ['"Arial Black", "Helvetica Neue", Arial, sans-serif', 'Impact, "Arial Narrow", sans-serif', '"Trebuchet MS", Verdana, sans-serif', 'Georgia, "Times New Roman", serif', '"Gill Sans", "Segoe UI", Arial, sans-serif']
  x.font = `48px ${TE}`; const a = x.measureText('క్షౌర').width, b = x.measureText('\uffff\uffff\uffff').width, telugu = a > 8 && Math.abs(a - b) > 0.5
  const fit = (t: string, font: string, px: number, max: number, cx: number, cy: number, col: string, weight = '700') => { let s = px; x.font = `${weight} ${s}px ${font}`; const m = x.measureText(t).width; if (m > max) { s = Math.max(9, s * max / m); x.font = `${weight} ${s}px ${font}` } x.fillStyle = col; x.fillText(t, cx, cy) }
  const R = '#f00', G = '#0f0'
  names.slice(0, BIG).forEach((n, i) => {
    const X = 0, Y = 0, q = cellHash(i, 3, 9), f = EN[q % EN.length], lay = q >>> 5 & 3, bar = (q >>> 9 & 3) === 0, u = bar ? 0.86 : 1; x.save(); x.translate(i % BIG_COLS * BW, Math.floor(i / BIG_COLS) * BH); x.scale(BW / 512, BH / 128); x.beginPath(); x.rect(X + 2, Y + 2, 508, 124); x.clip(); x.fillStyle = G
    if (q >>> 8 & 1) { x.fillRect(X + 4, Y + 4, 504, 5); x.fillRect(X + 4, Y + 119, 504, 5) } if (bar) x.fillRect(X + 4, Y + 92, 504, 30)
    // A plain disc or panel at the left stands where a real board has its picture.
    const pic = (q >>> 11 & 3) === 0, L = pic ? X + 118 : X + 14, W = X + 498 - L, cx = L + W / 2; if (pic) { x.beginPath(); x.arc(X + 62, Y + 60, 40, 0, 7); x.fill(); x.fillStyle = R; x.beginPath(); x.arc(X + 62, Y + 60, 25, 0, 7); x.fill() }
    if (telugu && n.te && lay < 2) { fit(n.te, TE, 50 * u, W, cx, Y + 34 * u, R); fit(n.en.toUpperCase(), f, 40 * u, W, cx, Y + (bar ? 71 : 78), R) }
    else if (telugu && n.te && lay === 2) { fit(n.en.toUpperCase(), f, 54 * u, W, cx, Y + 40 * u, R); fit(n.te, TE, bar ? 26 : 34, W, cx, Y + (bar ? 71 : 82), G) }
    else fit(n.en.toUpperCase(), f, 66, W, cx, Y + (n.sub || bar ? 49 : 62), R)
    if (n.sub) fit(n.sub, 'Arial, sans-serif', 21, W, cx, Y + 108, bar ? R : G, '600'); x.restore()
  })
  small.slice(0, SW * SMALL_ROWS).forEach((n, i) => { const X = i % SW * 256, Y = BIG_ROWS * BH + Math.floor(i / SW) * 64; x.save(); x.beginPath(); x.rect(X + 1, Y + 1, 254, 62); x.clip(); x.strokeStyle = G; x.lineWidth = 2; x.strokeRect(X + 4, Y + 4, 248, 56); if (telugu && n.te) { fit(n.te, TE, 24, 232, X + 128, Y + 20, R); fit(n.en, 'Georgia, serif', 22, 232, X + 128, Y + 44, R) } else fit(n.en, 'Georgia, serif', 30, 232, X + 128, Y + (n.sub ? 24 : 32), R); if (n.sub) fit(n.sub, 'Arial, sans-serif', 14, 232, X + 128, Y + 50, G, '600'); x.restore() })
  // Real names: exactly as mapped, plain, broken where the letters come out largest, never cut.
  real.forEach((n, i) => {
    const q = realCell(i); if (!q) return; const X = q.x, Y = q.y, col = q.ch === 2 ? G : R, font = `${EN[cellHash(i, 5, 9) % EN.length].replace(', sans-serif', '').replace(', serif', '')}, ${TE}`, W = q.w - 16, H = q.h - 10
    x.save(); x.beginPath(); x.rect(X + 2, Y + 2, q.w - 4, q.h - 4); x.clip(); x.fillStyle = col; const te = telugu && n.te && n.te !== n.en ? n.te : '', top = te ? q.h * 0.37 : 0
    x.font = `700 100px ${font}`; const wd = (t: string) => x.measureText(t).width / 100, l = n.strip ? { px: Math.min(n.strip * 0.78, W / wd(n.en)), lines: [n.en] } : layout(n.en, W, H - top, wd); x.font = `700 ${l.px}px ${font}`
    l.lines.forEach((t, k) => x.fillText(t, X + q.w / 2, Y + q.h / 2 + top / 2 + (k - (l.lines.length - 1) / 2) * l.px * 1.12)); if (te) fit(te, TE, q.h * 0.32, W, X + q.w / 2, Y + q.h * 0.26, col); x.restore()
  })
  const d = x.getImageData(0, 0, w, h).data, o = new Uint8Array(w * h * 2); for (let i = 0, j = 0; i < d.length; i += 4, j += 2) { o[j] = d[i]; o[j + 1] = d[i + 1] } return { data: o, w, h, telugu }
}
