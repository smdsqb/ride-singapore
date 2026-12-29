// Lettering on towers: raised letters with accents, and the names OpenStreetMap has: shopfronts on their stretch of wall, tenants on a board
// at the gate or beside the door, with a line in Telugu where one is mapped.
import { letters, textWidth } from '../build/letters.ts'
import type { Mesher } from '../core/mesh.ts'
import { ROOMS } from '../core/mesh.ts'
import { BASE, clad, CLOSE, metal, NEAR, type K, type Side } from './facade.ts'
import { block, face, post, rail } from './wall.ts'
import { at, type Ring, type Run } from './poly.ts'
import { indic, latin, type Line } from './type.ts'
import { pick, rnd, type Front, type Tenant } from './recipe.ts'

const GAP = 0.24 * 0.68, SMALL: Record<string, number> = { ' ': 0.45 - GAP, "'": 0.1, ',': 0.14, '(': 0.2, ')': 0.2 }
/** One entry per letter: the plain capital and the marks above it. */
const cells = (s: string) => { const o: [string, string][] = []; for (const c of s.replace(/[’‘`]/g, "'").toUpperCase().normalize('NFD')) if (c >= '\u0300' && c <= '\u036f') { if (o.length) o[o.length - 1][1] += c } else o.push([c, '']); return o }
const wide = (c: string) => SMALL[c] ?? textWidth(c, 1)
/** Every firm sets its name in its own weight and spacing. */
const weightOf = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return { w: 580 + h % 5 * 55, t: 0.015 + (h >> 4) % 4 * 0.02 } }
const set = (s: string, fine: boolean) => { const q = weightOf(s); return latin(s, q.w, q.t, fine) }
/** Width of a line at cap height h. */
export const lineWidth = (s: string, h: number) => { const l = set(s, false); if (l) return l.w * h; let w = -GAP; for (const [c] of cells(s)) w += wide(c) + GAP; return Math.max(0, w) * h }
/** Traced letters centred on x = 0, standing on y = 0: their faces at z = depth, their cheeks behind them. */
function put(m: Mesher, q: Line, h: number, depth: number, faces: boolean, cheeks: boolean, cx = 0, y = 0, z = 0) {
  for (const { x, s } of q.g) { const p = s.p, X = cx + (x - q.w / 2) * h
    if (faces) { const id: number[] = []; for (let i = 0; i < p.length; i += 2) id.push(m.v(X + p[i] * h, y + p[i + 1] * h, z + depth, 0, 0, 1, 0, 0)); for (let i = 0; i < s.tri.length; i += 3) m.tri(id[s.tri[i]], id[s.tri[i + 1]], id[s.tri[i + 2]]) }
    if (cheeks) for (let l = 0; l + 1 < s.at.length; l++) for (let a = s.at[l], n = s.at[l + 1]; a < n; a++) { const b = a + 1 < n ? a + 1 : s.at[l], ax = X + p[a * 2] * h, ay = y + p[a * 2 + 1] * h, bx = X + p[b * 2] * h, by = y + p[b * 2 + 1] * h; m.quad([ax, ay, z], [bx, by, z], [bx, by, z + depth], [ax, ay, z + depth]) }
  }
}
/** Flat text in the current frame, facing +z, centred on x and no wider than `room`. False when there is no canvas to draw it. */
export function words(m: Mesher, s: string, x: number, y: number, z: number, h: number, room = 99, te = false) { const l = te ? indic(s) : set(s, false); if (!l) return false; put(m, l, Math.min(h, room / l.w), 0, true, false, x, y, z); return true }
type Pen = Pick<Mesher, 'quad'>
function stroke(m: Pen, ax: number, ay: number, bx: number, by: number, t: number, f: number) {
  const L = Math.hypot(bx - ax, by - ay) || 1e-3, dx = (bx - ax) / L * t, dy = (by - ay) / L * t, p = [[ax - dx + dy, ay - dy - dx], [bx + dx + dy, by + dy - dx], [bx + dx - dy, by + dy + dx], [ax - dx - dy, ay - dy + dx]]
  m.quad([p[0][0], p[0][1], f], [p[1][0], p[1][1], f], [p[2][0], p[2][1], f], [p[3][0], p[3][1], f]); for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4]; m.quad([a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], f], [a[0], a[1], f]) }
}
/** A line of capitals centred on x = 0, standing on y = 0. The stroke font has no accents, apostrophes or commas: they are added here. */
function write(m: Pen, s: string, h: number, depth: number, weight: number) {
  let x = -lineWidth(s, h) / 2; const t = weight * h / 2
  for (const [c, marks] of cells(s)) {
    const w = wide(c) * h; if (c === "'") stroke(m, x + w * 0.6, h * 0.95, x + w * 0.4, h * 0.74, t * 0.8, depth); else if (c === ',') stroke(m, x + w * 0.6, h * 0.05, x + w * 0.2, -h * 0.14, t * 0.8, depth); else if (c !== ' ' && !(c in SMALL)) letters(m as Mesher, c, x + w / 2, 0, 0, h, depth, weight)
    for (const q of marks) { const u = x + w / 2, y = h * 1.17, e = h * 0.13; if (q === '\u0301') stroke(m, u - e * 0.5, y - e * 0.4, u + e * 0.7, y + e * 0.6, t * 0.8, depth); else if (q === '\u0300') stroke(m, u - e * 0.7, y + e * 0.6, u + e * 0.5, y - e * 0.4, t * 0.8, depth); else if (q === '\u0308') { stroke(m, u - e * 1.2, y, u - e * 1.1, y, t, depth); stroke(m, u + e * 1.1, y, u + e * 1.2, y, t, depth) } else if (q !== '\u0327') stroke(m, u - e * 1.4, y, u + e * 1.4, y, t * 0.8, depth) }
    x += w + GAP * h
  }
}
/** Letters standing off a wall, centred at s. Front faces belong to BASE, the thickness to NEAR; far away they are left out. `room` = the width they must fit. */
export function sign(k: K, R: Run, s: number, y: number, h: number, text: string, col: number, lit: boolean, d: number, depth = 0.16, /** letters on a board: drawn whole on this level */ whole = false, room = 0) {
  if (k.lv !== BASE && k.lv !== NEAR) return; const w = lineWidth(text, h), most = room || R.L - 0.8; if (w > most) h *= most / w; if (h < (room ? 0.07 : 0.18)) return
  const [x, z, nx, nz] = at(R, Math.min(R.L - 0.05, Math.max(0.05, s)), d), m = k.m, front = k.lv === BASE, face1 = (Math.atan2(nx, -nz) * 180 / Math.PI + 360) % 360
  const dark = lit && ((col >> 16 & 255) + (col >> 8 & 255) + (col & 255)) < 330; if (dark && !front) m.look({ col: 0xffe2b4, rough: 0.35, glow: 1, age: 0 }); else m.look({ col, rough: 0.35, glow: lit && !dark ? 0.95 : 0, age: 0 }); /* dark letters are lit from behind: their cheeks shine */ m.push().move(x, y, z).turn(face1 - 180)
  const l = set(text, h < 1); if (l) { put(m, l, h, depth, front || whole, depth > 0.02 && (!front || whole)); m.pop(); return }
  const only = { quad: (a: any, b: any, c: any, e: any) => { const flat = a[2] === b[2] && b[2] === c[2] && c[2] === e[2]; if (whole ? flat : flat === front) m.quad(a, b, c, e) } } as unknown as Pen
  write(only, text, h, depth, 0.17); m.pop()
}

// --- Telugu ----------------------------------------------------------------------------------------------------------------
// The browser shapes the line (conjuncts and vowel signs); its outline becomes a flat shape.
function telugu(k: K, R: Run, s: number, y: number, h: number, text: string, col: number, lit: boolean, d: number, room: number) {
  if (k.lv !== NEAR) return; const t = indic(text); if (!t) return; const [x, z, nx, nz] = at(R, s, d), m = k.m; m.look({ col, rough: 0.35, glow: lit ? 0.95 : 0, age: 0 }); m.push().move(x, y, z).turn((Math.atan2(nx, -nz) * 180 / Math.PI + 360) % 360 - 180); put(m, t, Math.min(h, room / t.w), 0, true, false); m.pop()
}

// --- Shopfronts ------------------------------------------------------------------------------------------------------------
export interface Bay { a: number; b: number; n?: string; te?: string; blank?: boolean }
const PLACED = new WeakMap<Ring, Map<number, Bay[]>>(), NONE = new Map<number, Bay[]>()
/** Finds the wall and the stretch of every mapped shopfront. Two on the same spot stand side by side. */
export function frontsOn(g: Ring, list?: readonly Front[]): Map<number, Bay[]> {
  if (!list?.length) return NONE; const had = PLACED.get(g); if (had) return had; const o = new Map<number, Bay[]>()
  for (const f of list) { let best: Run | null = null, bs = 0, bd = 6; for (const R of g.runs) if (R.L > 2.6) for (const e of R.segs) { const t = Math.max(0, Math.min(e.L, (f.p[0] - e.ax) * e.dx + (f.p[1] - e.az) * e.dz)), d = Math.hypot(e.ax + e.dx * t - f.p[0], e.az + e.dz * t - f.p[1]); if (d < bd) { bd = d; best = R; bs = e.s + t } } if (!best) continue; const w = Math.min(Math.max(2.6, f.w), best.L - 0.4) / 2, s = Math.max(w + 0.2, Math.min(best.L - w - 0.2, bs)), l = o.get(best.id) ?? []; l.push({ a: s - w, b: s + w, n: f.n, te: f.te }); o.set(best.id, l) }
  for (const [id, l] of o) { const L = g.runs.find(R => R.id === id)!.L; l.sort((a, b) => a.a + a.b - b.a - b.b); for (let i = 1; i < l.length; i++) if (l[i].a < l[i - 1].b) { l[i].b = Math.min(L - 0.2, Math.max(l[i].b, l[i - 1].b + 2.2)); l[i].a = l[i - 1].b } o.set(id, l.filter(q => q.b - q.a > 1.6)) }
  PLACED.set(g, o); return o
}
/** Splits a wall into shops of about 5.4 m around the mapped ones. */
export function bays(L: number, real?: readonly Bay[]): Bay[] {
  const o: Bay[] = [], fill = (a: number, b: number) => { if (b - a < 0.02) return; if (real?.length && b - a < 2.4) { o.push({ a, b, blank: true }); return } const n = Math.max(1, Math.round((b - a) / 5.4)); for (let i = 0; i < n; i++) o.push({ a: a + (b - a) * i / n, b: a + (b - a) * (i + 1) / n }) }
  let s = 0; for (const q of real ?? []) { fill(s, q.a); o.push(q); s = q.b } fill(s, L); return o
}
/** The place nearest to s where `half` metres on both sides are free of shopfronts. */
export function clearSpot(real: readonly Bay[] | undefined, s: number, half: number, L: number): number | null {
  const ok = (x: number) => x - half >= 0.1 && x + half <= L - 0.1 && !(real ?? []).some(q => q.a < x + half && q.b > x - half); for (let e = 0; e < L; e += 0.5) for (const x of [s + e, s - e]) if (ok(x)) return x; return null
}
const TINT = [0xb3322b, 0x1d5fa0, 0x2d7a46, 0x5b2f7c, 0x1f2a33, 0xc2452e, 0x0f6f73, 0x8a1f3d]
/** English and, if mapped, Telugu on a lit board. */
export function named(k: K, R: Run, a: number, b: number, y: number, h: number, q: Bay, d: number) {
  const s = (a + b) / 2, room = b - a - 0.5, n = weightOf(q.n!).w % 2 ? q.n!.toUpperCase() : q.n!; if (!q.te) { sign(k, R, s, y + h * 0.28, h * 0.44, n, 0xffffff, true, d, 0.05, false, room); return } sign(k, R, s, y + h * 0.5, h * 0.34, n, 0xffffff, true, d, 0.05, false, room); telugu(k, R, s, y + h * 0.17, h * 0.23, q.te, 0xffffff, true, d + 0.02, room)
}
/** A mapped shop in a wall that is not a row of shops: its lit board, its window where the wall is closed, lamps. */
export function shopfront(k: K, R: Run, q: Bay, y0: number, y1: number, d: number, S: Side, glazed: boolean, i: number) {
  const m = k.m, a = q.a + 0.12, b = q.b - 0.12, h = Math.min(1.05, (y1 - y0) * 0.24), y = Math.min(y1 - h - 0.25, y0 + 3.15)
  if (k.lv === BASE) { if (!glazed) { m.glass(0xdfe9e6, 0.12, 0.95, k.seed + i, { rooms: ROOMS.shop, spandrel: 0, joints: 0 }); face(m, R, a, b, y0, y, d + 0.04, 99, i * 2, 0, 1 / Math.max(1.5, b - a), 1 / (y - y0)) } m.look({ col: pick(TINT, k.seed, 84, i), rough: 0.5, glow: 0.28, age: 0.15 }); rail(m, R, a, b, y, y + h, d, d + 0.24, true, true, true) }
  if (k.lv === NEAR) { clad(k, S.trim, 'acp', { tex: 0 }); post(m, R, a + 0.06, 0.12, y0, y, d, d + 0.16); post(m, R, b - 0.06, 0.12, y0, y, d, d + 0.16); metal(k, 0xb9bcbe); post(m, R, (a + b) / 2 - 0.55, 0.06, y0, y0 + 2.4, d, d + 0.1); post(m, R, (a + b) / 2 + 0.55, 0.06, y0, y0 + 2.4, d, d + 0.1) }
  if (k.lv === CLOSE) { m.look({ col: 0xfff3da, glow: 0.8, rough: 0.6, age: 0 }); for (let j = 0; j < 3; j++) post(m, R, a + (b - a) * (j + 0.5) / 3, 0.14, y + h + 0.05, y + h + 0.13, d + 0.3, d + 0.6) }
  named(k, R, a, b, y, h, q, d + 0.25)
}

// --- Tenants' board --------------------------------------------------------------------------------------------------------
/** One line, or two of about equal length when it would get too small to read. */
export function lines(n: string, W: number): { t: string; h: number }[] {
  const one = W / lineWidth(n, 1), w = n.split(' '); if (one >= 0.15 || w.length < 2) return [{ t: n, h: Math.min(0.24, one) }]; let best = [n, ''], bw = Infinity
  for (let i = 1; i < w.length; i++) { const p = [w.slice(0, i).join(' '), w.slice(i).join(' ')], v = Math.max(lineWidth(p[0], 1), lineWidth(p[1], 1)); if (v < bw) { bw = v; best = p } } const h = Math.min(0.19, W / bw); return best.map(t => ({ t, h }))
}
const PLATE = [0xf1f1ec, 0x1d3f73, 0xf1f1ec, 0x23282c, 0xf1f1ec, 0x0f6f73, 0x23282c, 0xb3322b], rowOf = (q: Tenant, W: number) => { const l = lines(q[0], W); return { l, te: q[1], h: 0.2 + l.reduce((s, v) => s + Math.max(0.17, v.h) * 1.35, 0) + (q[1] ? 0.3 : 0) } }
/** Size of a tenants' board: columns, width, height. */
export function boardSize(list: readonly Tenant[], w: number) { const cols = list.length > 4 ? 2 : 1, cw = w / cols, per = Math.ceil(list.length / cols), rows = list.map(q => rowOf(q, cw - 0.34)), H = Math.max(...Array.from({ length: cols }, (_, c) => rows.slice(c * per, (c + 1) * per).reduce((s, r) => s + r.h, 0))); return { cols, cw, per, rows, H: H + 0.12 } }
export function board(k: K, R: Run, s: number, y: number, w: number, list: readonly Tenant[], d: number, back = false) {
  if (k.lv !== NEAR || !list.length) return; const m = k.m, { cols, cw, per, rows, H } = boardSize(list, w); metal(k, 0x3a4044, { rough: 0.5 }); block(m, R, s - w / 2, s + w / 2, y, y + H, d, d + 0.14); if (back) face(m, R, s - w / 2, s + w / 2, y, y + H, d, 99, 0, 0, 1, 1, true)
  rows.forEach((r, i) => { const c = Math.floor(i / per), a = s - w / 2 + c * cw, top = y + H - 0.06 - rows.slice(c * per, i).reduce((v, q) => v + q.h, 0), col = PLATE[(Math.floor(rnd(k.seed, 870) * 8) + i) % 8], light = col === 0xf1f1ec, ink = light ? 0x1f2d44 : 0xffffff, mid = a + cw / 2; m.look({ col, rough: 0.4, glow: light ? 0.45 : 0.14, age: 0.1 }); face(m, R, a + 0.07, a + cw - 0.07, top - r.h + 0.05, top, d + 0.15)
    let v = top - 0.08; for (const l of r.l) { const h = Math.max(0.17, l.h); v -= h * 1.1; sign(k, R, mid, v + (h - l.h) / 2, l.h, l.t, ink, !light, d + 0.16, 0.012, true, cw - 0.34); v -= h * 0.25 } if (r.te) telugu(k, R, mid, v - 0.16, 0.15, r.te, ink, !light, d + 0.172, cw - 0.34) })
  void cols
}
