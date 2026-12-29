// Letterforms for every sign on a tower: outlines traced once from the open fonts the street furniture already loads (Anek and the Telugu face in
// public/assets/props, SIL Open Font License), kept as flat shapes with crisp edges. Without a canvas (tests, previews) there are none, and
// names.ts falls back to the plain stroke capitals.
import earcut from 'earcut'
/** One glyph or one shaped line. Cap height 1, y up, x from the pen. Loops run with the ink on their left. */
export interface Shape { p: number[]; /** first point of every loop, and the end */ at: number[]; tri: number[] }
export interface Line { w: number; /** x and shape of every glyph */ g: { x: number; s: Shape }[] }
const LATIN = 'HydEn, "Helvetica Neue", Arial, sans-serif', INDIC = 'HydTe, "Noto Sans Telugu", "Kohinoor Telugu", "Telugu Sangam MN", "Nirmala UI", sans-serif'
let C: OffscreenCanvasRenderingContext2D | null | undefined
const pen = () => { if (C === undefined) { C = null; if (typeof OffscreenCanvas !== 'undefined') try { C = new OffscreenCanvas(16, 16).getContext('2d', { willReadFrequently: true }) } catch { C = null } } return C }
/** Loads the two fonts. A font that does not come is replaced by one of the machine. */
export async function loadType(base: string) {
  const set = (globalThis as any).fonts as FontFaceSet | undefined; if (!set || typeof FontFace === 'undefined') return
  await Promise.race([Promise.all([['HydEn', 'en.woff2', '400 900'], ['HydTe', 'te.woff2', '400 800']].map(async ([n, f, weight]) => { try { set.add(await new FontFace(n, `url(${base}${f})`, { weight }).load()) } catch { /* a font of the machine does it */ } })), new Promise(f => setTimeout(f, 5000))])
}

/** Closed outlines of everything darker than half, as x y pairs in pixels; the ink is on the left hand as one sees it. */
export function trace(a: ArrayLike<number>, W: number, H: number): number[][] {
  const v = (x: number, y: number) => a[(y * W + x) * 4 + 3], next = new Map<number, number>(), T = (x: number, y: number) => (y * W + x) * 2, L = (x: number, y: number) => (y * W + x) * 2 + 1
  for (let y = 0; y + 1 < H; y++) for (let x = 0; x + 1 < W; x++) {
    const c = +(v(x, y) > 127) | +(v(x + 1, y) > 127) << 1 | +(v(x + 1, y + 1) > 127) << 2 | +(v(x, y + 1) > 127) << 3; if (!c || c === 15) continue
    const t = T(x, y), b = T(x, y + 1), l = L(x, y), r = L(x + 1, y)
    for (const [p, q] of ({ 1: [[l, t]], 2: [[t, r]], 3: [[l, r]], 4: [[r, b]], 5: [[l, t], [r, b]], 6: [[t, b]], 7: [[l, b]], 8: [[b, l]], 9: [[b, t]], 10: [[t, r], [b, l]], 11: [[b, r]], 12: [[r, l]], 13: [[r, t]], 14: [[t, l]] } as Record<number, number[][]>)[c]) next.set(p, q)
  }
  const pt = (e: number): [number, number] => { const i = e >> 1, x = i % W, y = (i - x) / W, a0 = v(x, y); if (e & 1) { const b = v(x, y + 1); return [x, y + (127.5 - a0) / (b - a0)] } const b = v(x + 1, y); return [x + (127.5 - a0) / (b - a0), y] }
  const o: number[][] = []; while (next.size) { const s = next.keys().next().value as number, l: number[] = []; let e: number | undefined = s; while (e !== undefined && next.has(e)) { l.push(...pt(e)); const n: number = next.get(e)!; next.delete(e); e = n } if (l.length > 11) o.push(l) } return o
}
/** Keeps the points that matter: nothing moves by more than `tol`. */
export function thin(l: number[], tol: number): number[] {
  const n = l.length / 2; let cx = 0, cy = 0; for (let i = 0; i < n; i++) { cx += l[i * 2] / n; cy += l[i * 2 + 1] / n } const far = (x: number, y: number) => { let b = 0, bd = -1; for (let i = 0; i < n; i++) { const d = Math.hypot(l[i * 2] - x, l[i * 2 + 1] - y); if (d > bd) { bd = d; b = i } } return b }
  const s = far(cx, cy), e = (far(l[s * 2], l[s * 2 + 1]) - s + n) % n, P = (i: number): [number, number] => { const j = (i + s) % n; return [l[j * 2], l[j * 2 + 1]] }, keep = new Set([0, e]), go: [number, number][] = [[0, e], [e, n]]
  while (go.length) { const [a, b] = go.pop()!; if (b - a < 2) continue; const [ax, ay] = P(a), [bx, by] = P(b), L = Math.hypot(bx - ax, by - ay) || 1e-6; let m = -1, md = tol; for (let i = a + 1; i < b; i++) { const [x, y] = P(i), d = Math.abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / L; if (d > md) { md = d; m = i } } if (m > 0) { keep.add(m); go.push([a, m], [m, b]) } }
  return [...keep].sort((a, b) => a - b).flatMap(P)
}
const area = (l: ArrayLike<number>) => { let a = 0; for (let n = l.length, i = 0, j = n - 2; i < n; j = i, i += 2) a += l[j] * l[i + 1] - l[i] * l[j + 1]; return a / 2 }
const holds = (l: number[], x: number, y: number) => { let c = false; for (let n = l.length, i = 0, j = n - 2; i < n; j = i, i += 2) if (l[i + 1] > y !== l[j + 1] > y && x < (l[j] - l[i]) * (y - l[i + 1]) / (l[j + 1] - l[i + 1]) + l[i]) c = !c; return c }
/** Outlines in pixels to a shape: y upwards, scaled, holes joined to their letter, cut into triangles. */
export function shape(loops: number[][], ox: number, base: number, cap: number, tol: number): Shape {
  const ls = loops.map(l => thin(l, tol)).filter(l => l.length >= 6 && Math.abs(area(l)) > 2).map(l => { const o: number[] = []; for (let i = 0; i < l.length; i += 2) o.push((l[i] - ox) / cap, (base - l[i + 1]) / cap); return o }), outer = ls.filter(l => area(l) > 0), holes = ls.filter(l => area(l) < 0), s: Shape = { p: [], at: [0], tri: [] }
  for (const u of outer) {
    const mine = holes.filter(h => holds(u, h[0], h[1]) && !outer.some(q => q !== u && Math.abs(area(q)) < Math.abs(area(u)) && holds(q, h[0], h[1]))), from = s.p.length / 2, all = [...u], cut: number[] = []; for (const h of mine) { cut.push(all.length / 2); all.push(...h) }
    const t = earcut(all, cut.length ? cut : undefined, 2); for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [t[i], t[i + 1], t[i + 2]], k = (all[b * 2] - all[a * 2]) * (all[c * 2 + 1] - all[a * 2 + 1]) - (all[b * 2 + 1] - all[a * 2 + 1]) * (all[c * 2] - all[a * 2]); if (k > 0) s.tri.push(from + a, from + b, from + c); else s.tri.push(from + a, from + c, from + b) }
    let q = from; for (const l of [u, ...mine]) { q += l.length / 2; s.at.push(q) } s.p.push(...all)
  } return s
}
const KEPT = new Map<string, Line | null>(), GLYPH = new Map<string, Shape>()
function draw(c: OffscreenCanvasRenderingContext2D, font: string, text: string, px: number, cap: number, tol: number): Shape {
  c.font = font; const m = c.measureText(text), l = Math.ceil(m.actualBoundingBoxLeft) + 3, W = l + Math.ceil(m.actualBoundingBoxRight) + 3, up = Math.ceil(m.actualBoundingBoxAscent) + 3, H = up + Math.ceil(m.actualBoundingBoxDescent) + 3; if (W < 6 || H < 6 || W > 4000) return { p: [], at: [0], tri: [] }
  if (c.canvas.width < W || c.canvas.height < H) { c.canvas.width = Math.max(W, c.canvas.width); c.canvas.height = Math.max(H, c.canvas.height) } else c.clearRect(0, 0, W, H); c.font = font; c.fillStyle = '#000'; c.fillText(text, l, up); void px; return shape(trace(c.getImageData(0, 0, W, H).data, W, H), l, up, cap, tol)
}
/** A line of Latin letters; `fine` for letters that people stand in front of. Null without a canvas. */
export function latin(text: string, weight: number, track: number, fine: boolean): Line | null {
  const c = pen(); if (!c) return null; const key = `${weight} ${track} ${+fine} ${text}`, had = KEPT.get(key); if (had !== undefined) return had; const px = fine ? 128 : 88, font = `${weight} ${px}px ${LATIN}`
  c.font = font; const cap = c.measureText('H').actualBoundingBoxAscent || px * 0.7, g: Line['g'] = [], ch = [...text]; let before = '', w = 0
  ch.forEach((q, i) => { before += q; c.font = font; const x = c.measureText(before).width - c.measureText(q).width; w = c.measureText(before).width / cap + track * i; if (q === ' ') return; const k = `${weight} ${+fine} ${q}`; let s = GLYPH.get(k); if (!s) GLYPH.set(k, s = draw(c, font, q, px, cap, fine ? 0.6 : 0.75)); g.push({ x: x / cap + track * i, s }) })
  const r: Line = { w, g }; KEPT.set(key, r); return r
}
/** A line of Telugu, shaped as a whole by the browser. Height 1 is a plain letter without its signs. */
export function indic(text: string): Line | null {
  const c = pen(); if (!c) return null; const key = 'te ' + text, had = KEPT.get(key); if (had !== undefined) return had; const px = 84, font = `600 ${px}px ${INDIC}`; let r: Line | null = null
  c.font = font; const a = c.measureText('క్షౌర').width, b = c.measureText('\uffff\uffff\uffff').width; if (a > 8 && Math.abs(a - b) > 0.5) r = { w: c.measureText(text).width / (px * 0.72), g: [{ x: 0, s: draw(c, font, text, px, px * 0.72, 0.7) }] }
  KEPT.set(key, r); return r
}
