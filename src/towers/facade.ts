// Facade systems. Each draws one storey range of one wall and only the part that belongs to the asked level; levels add up:
//   FAR 0  coarse stand-in, alone          BASE 1  all planes, openings, balconies, fins, bands (up to about 900 m)
//   NEAR 2 reveals, slabs, rails, hoods    CLOSE 3 mullion caps, frames, joints, grilles, washing
import { BUCKET, GLASS, PATTERN, ROOMS, type Look, type Mesher } from '../core/mesh.ts'
import { block, face, jamb, ledge, post, rail, slant, setLid } from './wall.ts'
import { blend, hex, rnd, shade, type Recipe, type SideR, type Sys, type Tower, dusty } from './recipe.ts'
import { at, type Ring, type Run } from './poly.ts'
import { bush, hedge, TONES } from './green.ts'
export const FAR = 0, BASE = 1, NEAR = 2, CLOSE = 3
export interface Extra { /** aircraft warning lights: x y z phase */ lights: number[]; /** x y z(base of the slewing part) jib length phase */ cranes: number[] }
export interface K { m: Mesher; lv: number; seed: number; t: Tower; r: Recipe; gy: (x: number, z: number) => number; tex: Record<string, number>; lit: number; wash: number; out: Extra }
export interface Tier { ring: Ring; y0: number; y1: number; n: number; fh: number; /** number of the lowest floor, ground = 0 */ k0: number; /** height streaks are measured from */ top: number; last: boolean; /** more of the same wall follows above */ part?: boolean }
export type Mat = 'acp' | 'plaster' | 'stone' | 'concrete' | 'tile'
export interface Side {
  sys: Sys; tint: number; mirror: number; bay: number; mull: string; sp: number; col: number; trim: number; mat: Mat; win: [number, number, number]; pair: number; lit: number; rooms: number; frit: number; stair: boolean
  fins: { every: number; deep: number; col: number; w: number; stagger: boolean; at?: number[] } | null; crates: { share: number; deep: number; w: number; col: number } | null; boxes: SideR['boxes']; blades: { deep: number; col: number; h: number; n: number } | null; bands: { from: number; to: number; col: number; h: number; deep: number }[]
  vary: { share: number; col: number } | null; frame: { w: number; deep: number; col: number } | null; lattice: { w: number; floors: number; col: number } | null; led: { at: number[]; col: number } | null
  arch: { up: number; every: number; tint: number; col: number } | null; cornice: { every: number; h: number; deep: number; col: number } | null; hood: number; grille: number; ac: number; wash: number; zones: SideR['zones']; slash: SideR['slash']; cols: SideR['cols']; rep: number; wrap: boolean; scatter: { skip: number; share: number; cols: number[] } | null; rings: { r: number; col: number } | null; surround: number | null; weave: { every: number; w: number; col: number } | null; bal: { every: number; deep: number; rail: string; col: number; fin: boolean } | null
}
const NAME: Record<string, keyof typeof GLASS> = { bluegreen: 'blueGreen', blue: 'blue', darkblue: 'darkBlue', bronze: 'bronze', gold: 'bronze', brown: 'bronze', grey: 'grey', gray: 'grey', black: 'black', dark: 'black', silver: 'silver', clear: 'clear', green: 'green' }
export const pane = (s: string | undefined) => GLASS[NAME[(s ?? 'bluegreen').toLowerCase().replace(/[^a-z]/g, '')] ?? 'blueGreen']
/** Fills a side of the recipe with everything the drawing needs. */
export function resolve(s: SideR, r: Recipe, use: string): Side {
  const sys = s.sys ?? 'curtain', g = pane(s.glass), flat = use === 'apartments', f = s.fins, col = hex(s.col, sys === 'curtain' ? 0x9aa3a8 : 0xd8d4c8), trim = hex(s.trim, shade(col, -0.25)), sp = s.spandrel ?? (sys === 'curtain' ? 0.9 : 1.6)
  return {
    sys, tint: hex(s.tint, flat && sys !== 'curtain' ? 0xb2bcba : g[0]), mirror: flat && sys !== 'curtain' ? Math.min(0.22, s.mirror ?? g[1]) : s.mirror ?? g[1], bay: s.bay ?? (sys === 'curtain' ? 1.5 : flat ? 3.6 : 3), mull: s.mullion ?? 'none', sp, col, trim, mat: flat || use === 'school' ? 'plaster' : sys === 'punched' && use !== 'hospital' ? 'stone' : 'acp', win: s.win ?? (flat ? [1.8, 1.35, 0.95] : [2.2, 1.9, 0.8]), pair: s.pair ?? 1,
    lit: s.stair ? 1 : r.night?.lit ?? 0.45, stair: !!s.stair, rooms: s.stair ? ROOMS.lobby : flat || use === 'hotel' ? ROOMS.flat : ROOMS.office, frit: s.frit ?? 0,
    fins: f && f.dir !== 'h' ? { every: Math.max(1, Math.round(f.every ?? 1)), deep: f.deep ?? 0.4, col: hex(f.col, 0xc8ccce), w: f.w ?? 0.14, stagger: !!f.stagger, at: f.at } : null, crates: s.crates ? { ...s.crates, col: hex(s.crates.col, col) } : null, boxes: s.boxes, blades: f && f.dir === 'h' ? { deep: f.deep ?? 0.6, col: hex(f.col, 0xc8ccce), h: f.w ?? 0.14, n: Math.max(1, Math.round(f.n ?? 1)) } : null,
    bands: (s.bands ?? []).map(b => ({ from: b.from ?? 1, to: b.to ?? 999, col: hex(b.col, 0xd8d8d4), h: b.h ?? 0.8, deep: b.deep ?? 0.18 })), vary: s.vary ? { share: s.vary.share, col: hex(s.vary.col, 0x8a9296) } : null,
    frame: s.frame ? { w: s.frame.w, deep: s.frame.deep, col: hex(s.frame.col, 0xe0e0dc) } : null, lattice: s.lattice ? { w: s.lattice.w, floors: s.lattice.floors, col: hex(s.lattice.col, 0xc4c8c8) } : null, led: s.led ? { at: s.led.at, col: hex(s.led.col, 0xffb46a) } : null,
    arch: s.arch ? { up: s.arch.up, every: s.arch.every, tint: hex(s.arch.tint, 0x2c4658), col: hex(s.arch.col, 0xe8dcc4) } : null, cornice: s.cornice ? { every: s.cornice.every, h: s.cornice.h, deep: s.cornice.deep, col: hex(s.cornice.col, 0xe8dcc4) } : null, hood: s.hood ?? 0, grille: s.grille ?? 0, ac: s.ac ?? 0, wash: s.wash ?? 0, zones: s.zones, cols: s.cols, rep: s.rep ?? 0, wrap: !!s.wrap, scatter: s.scatter ? { ...s.scatter, cols: s.scatter.cols.map(c => hex(c, col)) } : null, rings: s.rings ? { r: s.rings.r, col: hex(s.rings.col, 0xe4e4de) } : null, surround: s.surround ? hex(s.surround, 0xf1eadb) : null, slash: s.slash ? [s.slash].flat() as SideR['slash'] : undefined, weave: s.weave ? { every: s.weave.every, w: s.weave.w, col: hex(s.weave.col, 0xf1f1ef) } : null, bal: null,
  }
}
export const solid = (k: K, col: number, rough = 0.6, metal = 0, o: Look = {}) => k.m.look({ col: o.glow ? col : dusty(col), rough, metal, ...o })
const TEXOF: Record<Mat, string> = { acp: 'acp_panel', plaster: 'plaster_clean', stone: 'granite_clad', concrete: 'concrete', tile: 'ceramic_tile' }, ROUGH: Record<Mat, number> = { acp: 0.55, plaster: 0.85, stone: 0.3, concrete: 0.92, tile: 0.25 }
export const clad = (k: K, col: number, mat: Mat, o: Look = {}) => k.m.look({ col: dusty(col), tex: k.tex[TEXOF[mat]] ?? 0, rough: ROUGH[mat], metal: 0, age: mat === 'plaster' ? 0.45 : 0.25, glow: k.wash, ...o })
export const metal = (k: K, col: number, o: Look = {}) => k.m.look({ col, rough: 0.35, metal: 0.7, age: 0.1, ...o })
const glassOf = (k: K, R: Run, S: Side, joints: number, sp = 0, rooms = S.rooms) => k.m.glass(S.tint, S.mirror, S.lit, k.seed + R.id * 37, { rooms, spandrel: sp, joints, frit: S.frit })

/** Glass from slab to slab. */
function curtain(k: K, R: Run, a: number, b: number, T: Tier, S: Side, d: number) {
  const m = k.m, W = b - a, n = Math.max(1, Math.round(W / S.bay)), bw = W / n, H = T.y1 - T.y0
  if (k.lv === BASE) {
    glassOf(k, R, S, S.mull === 'none' ? 1 : S.mull === 'horizontal' ? 3 : 2, Math.min(0.45, S.sp / T.fh)); face(m, R, a, b, T.y0, T.y1, d, 99, 0, 0, 1 / bw, 1 / T.fh)
    if (S.vary) { clad(k, S.vary.col, 'acp'); for (let f = 0; f < T.n; f++) for (let i = 0; i < n; i++) if (rnd(k.seed, (T.k0 + f) * 61 + R.id * 7, i) < S.vary.share) { let j = i + 1; while (j < n && rnd(k.seed, (T.k0 + f) * 61 + R.id * 7, j) < S.vary.share) j++; face(m, R, a + i * bw + 0.03, a + j * bw - 0.03, T.y0 + f * T.fh + 0.05, T.y0 + (f + 1) * T.fh - 0.05, d + 0.025); i = j } }
  } else if (k.lv === NEAR) {
    // A few top-hung vents stand open, as on every working tower.
    const q = Math.min(28, T.n * n * 0.012); for (let i = 0; i < q; i++) { const c = Math.floor(rnd(k.seed, 901 + R.id, i) * n), f = Math.floor(rnd(k.seed, 951 + R.id, i) * T.n), s0 = a + c * bw + 0.06, s1 = s0 + bw - 0.12, y0 = T.y0 + f * T.fh + 0.25, y1 = Math.min(y0 + 1.5, T.y0 + f * T.fh + T.fh - S.sp - 0.1); if (y1 - y0 < 0.7 || s1 <= s0) continue; vent(k, R, s0, s1, y0, y1, d, S) }
  } else if (k.lv === CLOSE) {
    const vert = S.mull === 'vertical' || S.mull === 'grid', hor = S.mull === 'horizontal' || S.mull === 'grid', c = blend(S.trim, 0x9aa0a4, 0.35); metal(k, c)
    if (S.mull !== 'none') { for (let i = 0; i <= n; i++) post(m, R, a + i * bw, vert ? 0.07 : 0.05, T.y0, T.y1, d, d + (vert ? 0.14 : 0.05)); for (let f = 0; f <= T.n; f++) { const y = T.y0 + f * T.fh; rail(m, R, a, b, y - 0.035, y + 0.035, d, d + (hor ? 0.13 : 0.045)); if (f < T.n && S.sp > 0.3) rail(m, R, a, b, y + T.fh - S.sp - 0.03, y + T.fh - S.sp + 0.03, d, d + (hor ? 0.1 : 0.04)) } }
    else for (let i = 0; i <= n; i += 1) { solid(k, 0x15181a, 0.5); post(m, R, a + i * bw, 0.022, T.y0, T.y1, d, d + 0.004) }
  } void H
}
/** One pane pushed open at the bottom, dark room behind. */
function vent(k: K, R: Run, s0: number, s1: number, y0: number, y1: number, d: number, S: Side) {
  const m = k.m, o = 0.32; k.m.look({ col: 0x0b0d0f, rough: 0.9, age: 0 }); face(m, R, s0, s1, y0, y1, d + 0.012); glassOf(k, R, S, 0, 0, ROOMS.dark); const n0 = m.b[1]; void n0
  // sloped pane: two offsets
  const g = R.segs.find(q => s0 >= q.s - 1e-6 && s1 <= q.s + q.L + 1e-6); if (!g) return; const p = (s: number, dd: number, y: number) => [g.ax + g.dx * (s - g.s) + g.nx * dd, y, g.az + g.dz * (s - g.s) + g.nz * dd] as const
  m.quad(p(s0, d + o, y0 + 0.03), p(s1, d + o, y0 + 0.03), p(s1, d + 0.03, y1), p(s0, d + 0.03, y1), 0, 0, 1, 1); metal(k, shade(S.trim, -0.2)); m.quad(p(s0, d + o + 0.03, y0), p(s1, d + o + 0.03, y0), p(s1, d + o + 0.03, y0 + 0.06), p(s0, d + o + 0.03, y0 + 0.06))
}

/** A column of openings in a wall. Heights are above each floor line. */
export interface Open { a: number; b: number; lo: number; hi: number; panes: number; kind: 'win' | 'door' | 'small' | 'band' | 'loggia'; /** how far behind the wall, when not the same for all */ rec?: number }
/** Wall with openings: full-width bands and full-height piers over a recessed glass plane, so depth costs few triangles. */
export function openings(k: K, R: Run, a: number, b: number, T: Tier, S: Side, d: number, opens: Open[], rec = 0.2) {
  const m = k.m, n = T.n, fh = T.fh; if (!opens.length) { if (k.lv === BASE) { clad(k, S.col, S.mat); face(m, R, a, b, T.y0, T.y1, d, T.top) } return }
  let lo = 9, hi = 0; for (const o of opens) { lo = Math.min(lo, o.lo); hi = Math.max(hi, o.hi) } hi = Math.min(hi, fh - 0.12); const Y = (f: number) => T.y0 + f * fh
  if (k.lv === BASE) {
    let u = 0; for (const o of opens) { glassOf(k, R, S, o.kind === 'band' ? 1 : 0, 0); face(m, R, o.a, o.b, T.y0, T.y1, d - (o.rec ?? rec), 99, u, 0, o.panes / (o.b - o.a), 1 / fh); u += o.panes }
    clad(k, S.col, S.mat)
    for (let f = 0; f <= n; f++) { const y0 = f ? Y(f - 1) + hi : T.y0, y1 = f < n ? Y(f) + lo : T.y1; if (y1 > y0 + 0.01) face(m, R, a, b, y0, y1, d, T.top) }
    // Wall below and above the smaller openings; neighbours of one size share a strip (it runs over the pier between them, same plane, same look).
    for (let i = 0; i < opens.length;) { const o = opens[i]; let j = i; while (j + 1 < opens.length && Math.abs(opens[j + 1].lo - o.lo) < 0.02 && Math.abs(opens[j + 1].hi - o.hi) < 0.02) j++; const e = opens[j].b; for (let f = 0; f < n; f++) { if (o.lo > lo + 0.02) face(m, R, o.a, e, Y(f) + lo, Y(f) + o.lo, d, T.top); if (o.hi < hi - 0.02) face(m, R, o.a, e, Y(f) + o.hi, Y(f) + hi, d, T.top) } i = j + 1 }
    for (const o of opens) if (o.rec) loggia(k, R, o, T, S, d, hi)
    let s = a; for (const o of opens) { if (o.a > s + 0.01) face(m, R, s, o.a, T.y0, T.y1, d, T.top); s = o.b } if (b > s + 0.01) face(m, R, s, b, T.y0, T.y1, d, T.top)
  } else if (k.lv === NEAR) {
    clad(k, S.col, S.mat, { tex: 0 }); if (S.surround !== null) { clad(k, S.surround, 'plaster', { tex: 0 }); for (const o of opens) if (o.kind !== 'loggia') for (const s of [o.a - 0.17, o.b + 0.17]) if (s > a + 0.1 && s < b - 0.1) post(m, R, s, 0.16, T.y0, T.y1, d, d + 0.07); clad(k, S.col, S.mat, { tex: 0 }) }
    const one = opens.every(o => !o.rec && Math.abs(o.lo - lo) < 0.02 && Math.abs(o.hi - hi) < 0.02)
    if (one) for (let f = 0; f < n; f++) { ledge(m, R, a, b, Y(f) + lo, d - rec, d, true); ledge(m, R, a, b, Y(f) + hi, d - rec, d, false) }
    else for (const o of opens) if (o.rec) loggia(k, R, o, T, S, d, hi); else for (let f = 0; f < n; f++) { ledge(m, R, o.a, o.b, Y(f) + o.lo, d - rec, d, true); ledge(m, R, o.a, o.b, Y(f) + Math.min(hi, o.hi), d - rec, d, false) }
    clad(k, S.col, S.mat, { tex: 0 }); for (const o of opens) if (!o.rec) { jamb(m, R, o.a, T.y0, T.y1, d - rec, d, 1); jamb(m, R, o.b, T.y0, T.y1, d - rec, d, -1) }
    if (S.hood > 0.05) { clad(k, S.trim, 'plaster', { tex: 0 }); for (const o of opens) if (o.kind === 'win') for (let f = 0; f < n; f++) block(m, R, Math.max(a, o.a - 0.12), Math.min(b, o.b + 0.12), Y(f) + o.hi + 0.02, Y(f) + o.hi + 0.1, d, d + S.hood) }
    if (S.ac > 0) for (let i = 0; i < opens.length; i++) for (let f = 0; f < n; f++) if (opens[i].kind !== 'band' && rnd(k.seed, 300 + i + R.id * 31, f) < S.ac) acUnit(k, R, opens[i].b + 0.42 < b - 0.5 ? opens[i].b + 0.5 : Math.max(a + 0.5, opens[i].a - 0.5), Y(f) + (opens[i].kind === 'door' ? 1.5 : opens[i].lo - 0.72), d)
  } else if (k.lv === CLOSE) {
    const fr = S.mat === 'plaster' ? pickFrame(k.seed) : blend(S.trim, 0x4a5054, 0.5); metal(k, fr, { metal: 0.4, rough: 0.45 }); const z = d - rec
    for (const o of opens) { const c = Math.max(1, o.panes); for (let i = 0; i <= c; i++) { const s = o.a + (o.b - o.a) * i / c; post(m, R, Math.min(o.b - 0.03, Math.max(o.a + 0.03, s)), 0.06, T.y0, T.y1, z, z + 0.06) } }
    for (let f = 0; f < n; f++) { rail(m, R, a, b, Y(f) + lo, Y(f) + lo + 0.06, z, z + 0.07, false, true, false); rail(m, R, a, b, Y(f) + hi - 0.06, Y(f) + hi, z, z + 0.07, false, false, true) }
    if (S.mat === 'acp' && !k.tex.acp_panel) { solid(k, shade(S.col, -0.55), 0.8); const c = Math.max(1, Math.round((b - a) / 1.5)); for (let i = 1; i < c; i++) post(m, R, a + (b - a) * i / c, 0.018, T.y0, T.y1, d, d + 0.003) }
    if (S.grille > 0.4) { k.m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.14, col: fr, rough: 0.5 }, BUCKET.CUT); for (const o of opens) if (o.kind === 'win') for (let f = 0; f < Math.min(n, 7); f++) face(m, R, o.a, o.b, Y(f) + o.lo, Y(f) + o.hi, d - 0.04) }
    if (S.mat === 'plaster') { clad(k, S.trim, 'plaster', { tex: 0 }); for (const o of opens) if (o.kind === 'win') for (let f = 0; f < Math.min(n, 9); f++) block(m, R, o.a - 0.08, o.b + 0.08, Y(f) + o.lo - 0.07, Y(f) + o.lo, d, d + 0.07) }
  }
}
/** A balcony inside the wall: side walls, floor and ceiling, a flat arch over the opening, railing, sometimes washing. */
function loggia(k: K, R: Run, o: Open, T: Tier, S: Side, d: number, hi: number) {
  const m = k.m, r = o.rec!, g = R.segs.find(q => o.a >= q.s - 1e-6 && o.b <= q.s + q.L + 1e-6), hw = (o.b - o.a) / 2, c = (o.a + o.b) / 2, rise = Math.min(0.5, hw * 0.34), top = Math.min(hi, o.hi)
  if (k.lv === BASE) { clad(k, shade(S.col, -0.12), S.mat, { tex: 0 }); jamb(m, R, o.a, T.y0, T.y1, d - r, d, 1); jamb(m, R, o.b, T.y0, T.y1, d - r, d, -1); for (let f = 0; f < T.n; f++) { const y = T.y0 + f * T.fh; ledge(m, R, o.a, o.b, y + o.lo, d - r, d, true); ledge(m, R, o.a, o.b, y + top, d - r, d, false) } }
  if (!g) return; const N = k.lv === BASE ? 1 : 5, P = (s: number, y: number) => [g.ax + g.dx * (s - g.s) + g.nx * d, y, g.az + g.dz * (s - g.s) + g.nz * d] as const, V = (s: number, y: number) => { const p = P(s, y); return m.v(p[0], p[1], p[2], g.nx, 0, g.nz, s, y) }
  clad(k, S.col, S.mat); for (let f = 0; f < T.n; f++) { const y = T.y0 + f * T.fh + top, Y = (t: number) => y - rise * t * t
    for (const e of [-1, 1]) for (let i = 0; i < N; i++) { const t0 = N === 1 ? 0.4 : i / N, t1 = N === 1 ? 1 : (i + 1) / N, A = V(c + e * hw * t0, y), B = V(c + e * hw * t1, y), C = V(c + e * hw * t1, Y(t1)), D = V(c + e * hw * t0, N === 1 ? y : Y(t0)); if (e > 0) m.tri(A, D, C).tri(A, C, B); else m.tri(A, C, D).tri(A, B, C) } }
  if (k.lv !== NEAR) return; const z = d - 0.09; metal(k, 0x2a2c2e, { metal: 0.3 }); for (let f = 0; f < T.n; f++) { const y = T.y0 + f * T.fh + o.lo; for (const h of [0.12, 1.02]) rail(m, R, o.a, o.b, y + h, y + h + 0.05, z - 0.02, z + 0.02) }
  k.m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.2, col: 0x2a2c2e, rough: 0.5, metal: 0.3 }, BUCKET.CUT); for (let f = 0; f < T.n; f++) { const y = T.y0 + f * T.fh + o.lo; face(m, R, o.a, o.b, y + 0.14, y + 1.04, z) }
  for (let f = 0; f < T.n; f++) if (rnd(k.seed, 480 + R.id * 17 + Math.round(o.a), f) < S.wash) clothes(k, R, o.a + 0.3, o.b - 0.3, T.y0 + f * T.fh + 1.9, d - 0.5, f + R.id)
}
const pickFrame = (seed: number) => [0xe9e9e4, 0x5a4636, 0x33383c, 0xcfd2d2][seed & 3]
function acUnit(k: K, R: Run, s: number, y: number, d: number) { const m = k.m; if (s < 0.5 || s > R.L - 0.5) return; solid(k, 0xd9dad4, 0.55, 0.1, { age: 0.6 }); block(m, R, s - 0.42, s + 0.42, y, y + 0.58, d + 0.03, d + 0.36); solid(k, 0x3a3d3e, 0.8); face(m, R, s - 0.34, s + 0.1, y + 0.08, y + 0.5, d + 0.366); solid(k, 0x55585a, 0.6, 0.5); post(m, R, s + 0.3, 0.04, y - 0.5, y, d, d + 0.05) }

function ribbon(k: K, R: Run, a: number, b: number, T: Tier, S: Side, d: number) {
  const W = b - a, e = R.curve || W < 5 || S.wrap ? 0 : Math.min(1.2, W * 0.06), ea = a < 0.05 && R.endA > 0 ? e : 0, eb = b > R.L - 0.05 && R.endB > 0 ? e : 0, lo = Math.min(1.1, S.sp * 0.55), hi = T.fh - (S.sp - lo), n = Math.max(1, Math.round((W - ea - eb) / S.bay))
  openings(k, R, a, b, T, S, d, [{ a: a + ea, b: b - eb, lo, hi, panes: n, kind: 'band' }], 0.22)
}
function punched(k: K, R: Run, a: number, b: number, T: Tier, S: Side, d: number) {
  if (S.scatter && !S.cols) return scattered(k, R, a, b, T, S, d)
  if (S.cols) { const o: Open[] = [], hiL = T.fh - 0.42; for (let base = 0; base < (S.rep ? R.L : 1); base += S.rep || 2) for (const [p, w, t] of S.cols) { const c = p < 0 ? R.L + p : p + base, A = c - w / 2, B = c + w / 2; if (A < a + 0.3 || B > b - 0.3 || o.some(q => q.a < B + 0.3 && q.b > A - 0.3)) continue; o.push(t === 'l' ? { a: A, b: B, lo: 0.1, hi: hiL, panes: 2, kind: 'loggia', rec: 1.35 } : t === 's' ? { a: A, b: B, lo: S.win[2] + 0.35, hi: Math.min(hiL, S.win[2] + 1.1), panes: 1, kind: 'small' } : { a: A, b: B, lo: S.win[2], hi: Math.min(hiL, S.win[2] + S.win[1]), panes: w > 1.9 ? 3 : 2, kind: 'win' }) } o.sort((p, q) => p.a - q.a); return openings(k, R, a, b, T, S, d, o, 0.2) }
  const W = b - a, n = Math.floor((W - 0.5) / S.bay + 0.35); if (n < 1) return openings(k, R, a, b, T, S, d, W > 1.9 && R.id % 2 ? [{ a: a + W / 2 - 0.35, b: a + W / 2 + 0.35, lo: 1.3, hi: 2.0, panes: 1, kind: 'small' }] : [])
  const bw = W / n, w = Math.min(S.win[0], bw - 0.45), q = S.pair, o: Open[] = []; for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * bw; for (let j = 0; j < q; j++) { const ww = (w - (q - 1) * 0.35) / q, s = c - w / 2 + j * (ww + 0.35); o.push({ a: s, b: s + ww, lo: S.win[2], hi: S.win[2] + S.win[1], panes: ww > 1.3 ? Math.round(ww / 1.1) : 1, kind: 'win' }) } }
  openings(k, R, a, b, T, S, d, o, S.mat === 'plaster' ? 0.16 : 0.28)
}

/** Every floor has windows of its own, single, double or none, in a wall patched from panels of several tones. */
function scattered(k: K, R: Run, a: number, b: number, T: Tier, S: Side, d: number) {
  const q = S.scatter!, n = Math.max(1, Math.round((b - a - 0.4) / S.bay)), bw = (b - a) / n, c = Math.max(1, Math.round((b - a) / 1.35)), cw = (b - a) / c
  for (let f = 0; f < T.n; f++) {
    const F = T.k0 + f, y0 = T.y0 + f * T.fh, o: Open[] = []
    for (let i = 0; i < n; i++) { const e = rnd(k.seed, 1500 + R.id * 50 + F, i); if (e < q.skip || bw < 1.8) continue; const g = rnd(k.seed, 1501 + R.id * 50 + F * 3, i), big = g > 0.72 && bw > 2.9, w = big ? Math.min(2.5, bw - 0.7) : Math.min(S.win[0], bw - 0.7), h = g < 0.2 ? S.win[1] * 0.6 : S.win[1], s = a + (i + 0.5) * bw + (e * 13 % 1 - 0.5) * (bw - w - 0.6); o.push({ a: s - w / 2, b: s + w / 2, lo: S.win[2], hi: Math.min(T.fh - 0.4, S.win[2] + h), panes: big ? 2 : 1, kind: 'win' }) }
    openings(k, R, a, b, { ...T, y0, y1: y0 + T.fh, n: 1, k0: F, last: T.last && f === T.n - 1, part: f < T.n - 1 || T.part }, S, d, o, 0.2)
    if (k.lv === BASE) for (let i = 0; i < c; i++) { const e = rnd(k.seed, 1600 + R.id * 50 + F, i); if (e > q.share) continue; const s0 = a + i * cw + 0.02, s1 = s0 + cw - 0.04, hit = o.find(v => v.a < s1 + 0.1 && v.b > s0 - 0.1), t = e / q.share * 3 % 1; clad(k, q.cols[Math.floor(e * 97) % q.cols.length], S.mat, { tex: 0 }); const lo = hit ? hit.hi + 0.12 : t < 0.35 ? T.fh * 0.5 : 0, hi = !hit && t > 0.7 ? T.fh * 0.5 : T.fh; if (hi - lo > 0.3) face(k.m, R, s0, s1, y0 + lo, y0 + hi, d + 0.03, T.top) }
  }
}
/** Ring with a cross, one per storey, on a closed strip of wall. */
function ringsOn(k: K, R: Run, a: number, b: number, T: Tier, S: Side, d: number) {
  const q = S.rings!, c = (a + b) / 2, N = 12; if (k.lv !== NEAR) return; clad(k, q.col, 'acp', { tex: 0 })
  for (let f = 0; f < T.n; f++) { const y = T.y0 + (f + 0.5) * T.fh, r = Math.min(q.r, T.fh * 0.42, (b - a) * 0.45), P = (i: number, e = 1) => [c + Math.cos(i / N * Math.PI * 2) * r * e, y + Math.sin(i / N * Math.PI * 2) * r * e] as const; for (let i = 0; i < N; i++) { const p = P(i), v = P(i + 1); slant(k.m, R, p[0], p[1], v[0], v[1], 0.16, d + 0.16, true, d) } for (const i of [1.5, 4.5]) { const p = P(i), v = P(i + 6); slant(k.m, R, p[0], p[1], v[0], v[1], 0.13, d + 0.13, true, d) } }
}
/** Flats: a mirrored rhythm of balcony doors, bedroom windows, small toilet windows and pipe shafts. */
function flats(k: K, R: Run, a: number, b: number, T: Tier, S: Side, d: number) {
  const W = b - a, n = Math.floor(W / S.bay + 0.3); if (n < 1) return punched(k, R, a, b, T, S, d)
  const bw = W / n, bal = S.bal, o: Open[] = [], st: { a: number; b: number }[] = [], pipes: number[] = [], ph = k.seed >> 3 & 1
  for (let i = 0; i < n; i++) {
    const j = Math.min(i, n - 1 - i), c = a + (i + 0.5) * bw, near = i === 0 && R.endA < 0 || i === n - 1 && R.endB < 0
    if (bal && !near && (n < 3 ? i === 0 : j % (bal.every + 1) === (bal.every === 1 && n < 5 ? 0 : ph)) && bw > 2.6) { const w = Math.min(2.7, bw - 0.9); o.push({ a: c - w / 2, b: c + w / 2, lo: 0.06, hi: Math.min(2.35, T.fh - 0.4), panes: 2, kind: 'door' }); st.push({ a: Math.max(a + 0.02, c - bw / 2 + 0.12), b: Math.min(b - 0.02, c + bw / 2 - 0.12) }) }
    else if (rnd(k.seed, 41, j) < 0.24 && n > 3) { o.push({ a: c - 0.35, b: c + 0.35, lo: 1.35, hi: 2.05, panes: 1, kind: 'small' }); pipes.push(c + 0.75) }
    else { const w = Math.min(S.win[0], bw - 0.8); o.push({ a: c - w / 2, b: c + w / 2, lo: S.win[2], hi: S.win[2] + S.win[1], panes: w > 1.5 ? 3 : 2, kind: 'win' }) }
  }
  openings(k, R, a, b, T, S, d, o, 0.16)
  if (S.arch && R.segs.length === 1) for (const w of o) if (w.kind === 'win') arches(k, R, w.a, w.b, T, S, d)
  if (bal) for (let i = 0; i < st.length; i++) balconies(k, R, st[i].a, st[i].b, T, S, d, i)
  if (k.lv === NEAR) for (const s of pipes) { solid(k, 0xb9b6ac, 0.6, 0, { age: 0.7 }); post(k.m, R, s, 0.11, T.y0, T.y1, d, d + 0.12); post(k.m, R, s + 0.2, 0.08, T.y0, T.y1, d, d + 0.09) }
}
/** Window columns that end in a round arch: a small one under each cornice, a tall glazed strip over the last floors. */
function arches(k: K, R: Run, a: number, b: number, T: Tier, S: Side, d: number) {
  if (k.lv !== BASE && k.lv !== NEAR) return; const m = k.m, q = S.arch!, g = R.segs[0], r = (b - a) / 2, c = (a + b) / 2, co = S.cornice ? S.cornice.h + 0.15 : 0.5, N = k.lv === BASE ? 6 : 8
  const P = (s: number, y: number, o: number) => [g.ax + g.dx * s + g.nx * o, y, g.az + g.dz * s + g.nz * o] as const
  for (let f = 1; f <= T.n; f++) {
    const F = T.k0 + f, last = T.last && f === T.n; if (!last && F % q.every || !last && T.last && T.n - f < q.up || T.k0 + f < 2) continue
    const y1 = T.y0 + f * T.fh, y0 = last ? T.y0 + Math.max(0, f - q.up) * T.fh + 0.7 : y1 - T.fh + S.win[2], sp = y1 - co - r; if (sp < y0 + 0.2) continue
    if (k.lv === BASE) {
      clad(k, S.col, S.mat); face(m, R, a - 0.12, b + 0.12, last ? y0 - 0.1 : y0, Math.min(y1, sp + r + 0.1), d + 0.015, T.top)
      m.glass(q.tint, Math.max(0.5, S.mirror), S.lit, k.seed + 5, { rooms: S.rooms, spandrel: last ? 0.22 : 0, joints: 1 }); const v = 1 / T.fh; face(m, R, a, b, y0, sp, d + 0.03, 99, 0, 0, 2 / (b - a), v)
      for (let i = 0; i < N; i++) { const t0 = Math.PI * i / N, t1 = Math.PI * (i + 1) / N, x0 = c + Math.cos(t0) * r, x1 = c + Math.cos(t1) * r, h0 = sp + Math.sin(t0) * r, h1 = sp + Math.sin(t1) * r, V = (y: number) => (y - y0) * v; if (i === 0) continue; const o = P(b, sp, d + 0.03), p = P(x0, h0, d + 0.03), e = P(x1, h1, d + 0.03), w = (Q: readonly [number, number, number], s: number, y: number) => m.v(Q[0], Q[1], Q[2], g.nx, 0, g.nz, (s - a) * 2 / (b - a), V(y), 99); m.tri(w(o, b, sp), w(p, x0, h0), w(e, x1, h1)) }
    } else {
      clad(k, q.col, 'plaster', { tex: 0 }); const D = d + 0.16, R1 = r + 0.24; for (const s of [a - 0.12, b + 0.12]) post(m, R, s, 0.24, y0, sp, d, D)
      for (let i = 0; i < N; i++) { const t0 = Math.PI * i / N, t1 = Math.PI * (i + 1) / N, X = (t: number, z: number) => c + Math.cos(t) * z, Y = (t: number, z: number) => sp + Math.sin(t) * z; m.quad(P(X(t0, r), Y(t0, r), D), P(X(t0, R1), Y(t0, R1), D), P(X(t1, R1), Y(t1, R1), D), P(X(t1, r), Y(t1, r), D)); m.quad(P(X(t0, R1), Y(t0, R1), D), P(X(t0, R1), Y(t0, R1), d), P(X(t1, R1), Y(t1, R1), d), P(X(t1, R1), Y(t1, R1), D)) }
      if (last) { metal(k, S.trim); post(m, R, c, 0.07, y0, sp + r, d + 0.03, d + 0.08); for (let y = y0 + T.fh; y < sp; y += T.fh) rail(m, R, a, b, y, y + 0.08, d + 0.03, d + 0.08) }
    }
  }
}
const railGlass = (k: K) => k.m.glass(0x9fb4b2, 0.45, 0, k.seed, { rooms: ROOMS.dark, spandrel: 0, joints: 1 })
const railBars = (k: K, S: Side) => k.m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.16, col: S.trim, rough: 0.5, age: 0.3 }, BUCKET.CUT)
function balconies(k: K, R: Run, a: number, b: number, T: Tier, S: Side, d: number, id: number) {
  const m = k.m, q = S.bal!, D = d + q.deep, first = T.k0 === 0 ? 1 : 0, col = q.col, wall = q.rail === 'wall', bars = q.rail === 'bars', gl = !wall && !bars
  for (let f = first; f < T.n; f++) {
    const y = T.y0 + f * T.fh, lo = y - 0.16, up = y + (wall ? 0.95 : 0.06)
    if (k.lv === BASE) {
      clad(k, col, 'plaster', { tex: 0 }); face(m, R, a, b, lo, up, D, up); jamb(m, R, a, lo, up, d, D, -1, up); jamb(m, R, b, lo, up, d, D, 1, up); ledge(m, R, a, b, lo, d, D, false)
      if (gl) { railGlass(k); face(m, R, a + 0.03, b - 0.03, up, y + 1.05, D - 0.05, 99, 0, 0, 1 / 1.2, 1) }
      if (bars) { railBars(k, S); face(m, R, a, b, up, y + 1.05, D - 0.04) }
    } else if (k.lv === NEAR) {
      if (gl) { railGlass(k); jamb(m, R, a + 0.03, up, y + 1.05, d, D - 0.05, -1); jamb(m, R, b - 0.03, up, y + 1.05, d, D - 0.05, 1) }
      if (bars) { railBars(k, S); jamb(m, R, a + 0.02, up, y + 1.05, d, D - 0.04, -1); jamb(m, R, b - 0.02, up, y + 1.05, d, D - 0.04, 1) }
      solid(k, 0xb4aca0, 0.6, 0, { tex: k.tex.ceramic_tile ?? 0 }); ledge(m, R, a, b, y + 0.05, d, D, true)
      if (wall) { clad(k, col, 'plaster', { tex: 0 }); ledge(m, R, a, b, up, D - 0.12, D, true); face(m, R, a, b, y, up, D - 0.12, 99, 0, 0, 1, 1, true) }
      else { metal(k, gl ? 0xb8bcbe : S.trim); rail(m, R, a, b, y + 1.04, y + 1.1, D - 0.09, D + 0.0, true) ; for (const s of [a, b]) { const e = s === a ? s + 0.03 : s - 0.03; post(m, R, e, 0.06, y, y + 1.1, d, D - 0.02) } }
      const ac = rnd(k.seed, 700 + id + R.id * 13, f); if (ac < S.ac * 1.4) acUnit(k, R, ac < S.ac * 0.7 ? a + 0.55 : b - 0.55, y + (ac * 40 % 1 > 0.5 ? 1.75 : 0.1), d)
    } else if (k.lv === CLOSE) {
      if (gl || bars) { metal(k, gl ? 0xaab0b2 : S.trim); const c = Math.max(1, Math.round((b - a) / 1.2)); for (let i = 1; i < c; i++) post(m, R, a + (b - a) * i / c, 0.045, y + 0.05, y + 1.05, D - 0.05, D - 0.005) }
      const h = rnd(k.seed, 740 + id, f); if (f < 14 && h < S.wash) clothes(k, R, a + 0.3, b - 0.3, y + 1.85, D - 0.25, f * 9 + id)
      if (f < 14 && h > 0.55) for (let i = 0; i < 1 + (h * 90 % 3 | 0); i++) pot(k, R, a + 0.35 + (h * 37 * (i + 1) % 1) * (b - a - 0.7), y + 0.06, D - 0.32)
    }
  }
  if (q.fin && k.lv === BASE) { clad(k, S.trim, 'plaster', { tex: 0 }); for (const s of [a - 0.1, b + 0.1]) post(m, R, s, 0.2, T.y0 + first * T.fh - 0.16, T.y1, d, D + 0.12, T.top) }
}
function clothes(k: K, R: Run, a: number, b: number, y: number, d: number, i: number) { const C = [0xb23a48, 0xe8e2d2, 0x2f5d8a, 0xe0a030, 0x4f7f58, 0x8a5aa0, 0xf0f0ec, 0x3a3a44]; let s = a, j = 0; while (s < b - 0.4 && j < 6) { const w = 0.35 + rnd(k.seed, i, j) * 0.5, h = 0.5 + rnd(k.seed, i + 1, j) * 0.6; k.m.look({ col: C[Math.floor(rnd(k.seed, i + 2, j) * 8)], rough: 0.95, tex: k.tex.fabric ?? 0, age: 0 }); if (s + w < b) { face(k.m, R, s, s + w, y - h, y, d); face(k.m, R, s, s + w, y - h, y, d - 0.01, 99, 0, 0, 1, 1, true) } s += w + 0.08; j++ } }
function pot(k: K, R: Run, s: number, y: number, d: number) { if (y - k.t.y > 34) return /* a pot 0.3 m high is lost to the eye from the road up there */; const [x, z] = at(R, s, d), e = s * 7.3 + y; solid(k, Math.floor(e * 3) % 3 ? 0x9a5236 : 0xd8d4ca, 0.9); k.m.lathe(x, y, z, [[0.09, 0], [0.14, 0.26]], 7); bush(k, x, y + 0.2, z, 0.17 + e % 1 * 0.07, 0.36 + e % 0.7 * 0.4, e, TONES[Math.floor(e) % 3], { n: 5, rows: 3 }) }

/** Metal louvres in front of plant or parking. */
export function louvre(k: K, R: Run, a: number, b: number, y0: number, y1: number, d: number, col: number, back = 0x202427, pitch = 0.4) {
  const m = k.m; if (k.lv === BASE) { solid(k, back, 0.9, 0, { age: 0 }); face(m, R, a, b, y0, y1, d - 0.3); metal(k, col, { rough: 0.45 }); const n = Math.max(1, Math.round((y1 - y0) / pitch)); for (let i = 0; i < n; i++) { const y = y0 + (i + 0.15) * (y1 - y0) / n; face(m, R, a, b, y, y + (y1 - y0) / n * 0.55, d - 0.02) } }
  if (k.lv === NEAR) { metal(k, shade(col, -0.1), { rough: 0.45 }); const n = Math.max(1, Math.round((y1 - y0) / pitch)); for (let i = 0; i < n; i++) { const y = y0 + (i + 0.15) * (y1 - y0) / n; ledge(m, R, a, b, y + (y1 - y0) / n * 0.55, d - 0.2, d - 0.02, true) } const c = Math.max(1, Math.round((b - a) / 3)); for (let i = 0; i <= c; i++) post(m, R, a + (b - a) * i / c, 0.1, y0, y1, d - 0.3, d + 0.02) }
}
/** Closed panels with joints and a few slits. */
function panel(k: K, R: Run, a: number, b: number, T: Tier, S: Side, d: number) {
  const W = b - a, slit = W > 5 && S.win[0] < 1.3; if (slit) return punched(k, R, a, b, T, S, d)
  if (k.lv === BASE) { clad(k, S.col, S.mat); face(k.m, R, a, b, T.y0, T.y1, d, T.top) }
  // The joints are in the panel texture, which blurs with distance; lines of their own only where there is none.
  if (k.lv === CLOSE && !k.tex[TEXOF[S.mat]]) { solid(k, shade(S.col, -0.5), 0.8); const c = Math.max(1, Math.round(W / 1.5)); for (let i = 1; i < c; i++) post(k.m, R, a + W * i / c, 0.02, T.y0, T.y1, d, d + 0.004); for (let f = 1; f < T.n * 2; f++) face(k.m, R, a, b, T.y0 + f * T.fh / 2 - 0.01, T.y0 + f * T.fh / 2 + 0.01, d + 0.004) }
}
const DRAW: Record<string, (k: K, R: Run, a: number, b: number, T: Tier, S: Side, d: number) => void> = { curtain, ribbon, punched, balcony: flats, panel, louvre: (k, R, a, b, T, S, d) => louvre(k, R, a, b, T.y0, T.y1, d, S.col), frame: panel }

/** Does this part belong on a wall of this length? Without `len`: on walls over 9 m, and everywhere if it covers the whole wall. */
const fits = (z: { u: [number, number]; len?: [number, number] }, L: number) => z.len ? L >= z.len[0] && L < z.len[1] : L > 9 || L > 0.9 && z.u[0] <= 0 && z.u[1] >= 1
/** One wall of one tier: zones, then everything that runs over them. */
export function wall(k: K, R: Run, T: Tier, S: Side, use: string) { const was = setLid(k.lv === NEAR || k.lv === CLOSE ? k.t.y + 45 : Infinity); try { front(k, R, T, S, use) } finally { setLid(was) } }
function front(k: K, R: Run, T: Tier, S: Side, use: string) {
  if (k.lv === FAR) return coarse(k, R, T, S, use); const m = k.m
  if (S.boxes?.some(b => fits(b, R.L)) && T.n > 0) { // storeys with boxes or terraces are drawn as tiers of their own
    const cut = new Set([0, T.n]); for (const b of S.boxes) if (fits(b, R.L)) for (const f of b.f) cut.add(Math.max(0, Math.min(T.n, f - T.k0))); const c = [...cut].sort((p, q) => p - q)
    for (let i = 0; i + 1 < c.length; i++) { const on = S.boxes.filter(b => fits(b, R.L) && b.f[0] - T.k0 <= c[i] && b.f[1] - T.k0 >= c[i + 1]), free = (S.zones ?? []).filter(z => !on.some(b => b.u[0] < z.u[1] - 0.01 && b.u[1] > z.u[0] + 0.01)); wall(k, R, { ...T, y0: T.y0 + c[i] * T.fh, y1: T.y0 + c[i + 1] * T.fh, n: c[i + 1] - c[i], k0: T.k0 + c[i], last: T.last && c[i + 1] === T.n, part: c[i + 1] < T.n || T.part }, { ...S, boxes: undefined, zones: [...free, ...on] }, use) } return
  }
  if (R.L < 0.9) { if (k.lv === BASE) { if (S.sys === 'curtain') { glassOf(k, R, S, 1, Math.min(0.45, S.sp / T.fh)); face(m, R, 0, R.L, T.y0, T.y1, 0, 99, 0, 0, 1 / Math.max(0.5, R.L), 1 / T.fh) } else { clad(k, S.col, S.mat); face(m, R, 0, R.L, T.y0, T.y1, 0, T.top) } } return }
  const zs = (S.zones ?? []).filter(z => z.u[1] > z.u[0] && fits(z, R.L)).sort((p, q) => p.u[0] - q.u[0]), cuts: { a: number; b: number; S: Side; d: number; z?: NonNullable<SideR['boxes']>[0] }[] = []; let s = 0
  for (const z of zs) { const a = Math.max(s, z.u[0] * R.L), b = Math.min(R.L, z.u[1] * R.L); if (b - a < 0.8) continue; if (a > s + 0.3) cuts.push({ a: s, b: a, S, d: 0 }); else s = a; cuts.push({ a: s < a ? a : s, b, S: { ...resolve({ ...plain(S), ...z }, k.r, use), bal: z.sys === 'balcony' ? S.bal : null, ...(z.stair ? {} : { lit: S.lit }) }, d: z.d ?? 0, z: 'f' in z ? z as NonNullable<SideR['boxes']>[0] : undefined }); s = b }
  if (R.L - s > 0.02) cuts.push({ a: s, b: R.L, S, d: 0 })
  for (let i = 0; i < cuts.length; i++) { const c = cuts[i]; (DRAW[c.S.sys] ?? curtain)(k, R, c.a, c.b, T, c.S, c.d); over(k, R, c.a, c.b, T, c.S, c.d)
    const p = cuts[i - 1]; if (p && Math.abs(p.d - c.d) > 0.01 && k.lv === BASE) { clad(k, shade(c.d > p.d ? c.S.col : p.S.col, -0.1), 'acp', { tex: 0 }); jamb(m, R, c.a, T.y0, T.y1, Math.min(p.d, c.d), Math.max(p.d, c.d), c.d > p.d ? -1 : 1); }
    if (k.lv === BASE && c.d > 0.01) { clad(k, c.S.col, 'acp', { tex: 0 }); ledge(m, R, c.a, c.b, T.y1, 0, c.d, true); ledge(m, R, c.a, c.b, T.y0, 0, c.d, false) }
    if (k.lv === BASE && c.d < -0.01) { clad(k, c.z?.edge ? hex(c.z.edge, 0) : S.trim, 'acp', { tex: 0 }); ledge(m, R, c.a, c.b, T.y1, c.d, 0, false); solid(k, 0xa8a196, 0.85); ledge(m, R, c.a, c.b, T.y0, c.d, 0, true) }
    if (c.z?.open) terraceOf(k, R, c.a, c.b, T, c.S, hex(c.z.edge, S.trim), -c.d)
    if (c.S.frame && c.z && k.lv === BASE) { const f = c.S.frame; clad(k, f.col, 'acp', { tex: 0 }); for (const s of [c.a + f.w / 2, c.b - f.w / 2]) post(m, R, s, f.w, T.y0, T.y1, Math.min(0, c.d), c.d + f.deep); for (const y of [T.y0, T.y1 - f.w]) rail(m, R, c.a, c.b, y, y + f.w, c.d, c.d + f.deep, true) } }
  // Corner posts close the joint between two glass walls.
  if (S.sys === 'curtain' && !R.closed && k.lv === BASE) { metal(k, S.trim); const A = cuts[0]?.d ?? 0, B = cuts[cuts.length - 1]?.d ?? 0; if (R.endA > 0 && A === 0) post(m, R, 0.09, 0.18, T.y0, T.y1, 0, 0.05); if (R.endB > 0 && B === 0) post(m, R, R.L - 0.09, 0.18, T.y0, T.y1, 0, 0.05) }
  if (S.slash && R.segs.length === 1 && R.L > 12 && k.lv === BASE) for (const q of S.slash) slash(k, R, T, S, 0.06, q)
  if (S.frame && R.L > 6) { const f = S.frame, w = Math.min(f.w, R.L * 0.2); if (k.lv === BASE) { clad(k, f.col, 'acp', { tex: 0 }); post(m, R, w / 2, w, T.y0, T.y1, 0, f.deep, T.y1); post(m, R, R.L - w / 2, w, T.y0, T.y1, 0, f.deep, T.y1); if (T.last) rail(m, R, 0, R.L, T.y1 - w, T.y1, 0, f.deep, false, true, true, T.y1); if (T.k0 <= 3) rail(m, R, 0, R.L, T.y0, T.y0 + w * 0.7, 0, f.deep) } }
}
/** Open terrace cut into the block: slab edges, a rail of glass, columns and planting. */
function terraceOf(k: K, R: Run, a: number, b: number, T: Tier, S: Side, edge: number, deep: number) {
  const m = k.m; void S
  if (k.lv === BASE) { clad(k, edge, 'acp', { tex: 0 }); rail(m, R, a, b, T.y0 - 0.45, T.y0 + 0.12, -0.2, 0.08, true); rail(m, R, a, b, T.y1 - 0.12, T.y1 + 0.3, -0.2, 0.08, true); railGlass(k); face(m, R, a, b, T.y0 + 0.12, T.y0 + 1.25, -0.06, 99, 0, 0, 1 / 1.5, 1); clad(k, 0xd8d8d2, 'acp', { tex: 0 }); const c = Math.max(1, Math.round((b - a) / 9)); for (let i = 1; i < c; i++) post(m, R, a + (b - a) * i / c, 0.55, T.y0, T.y1, -1.1, -0.55); for (let i = 0; i < c; i++) { const w = (b - a) / c, s = a + i * w + 1.2, h = 0.7 + rnd(k.seed, 880 + R.id, i + T.k0) * 0.9; hedge(k, R, s, Math.min(b - 0.4, s + w * 0.55), T.y0, h, -Math.min(1.9, deep * 0.6), -0.35, i + k.seed % 41, TONES[i % 3], { step: 1.1 }) } }
  if (k.lv === NEAR) { metal(k, 0xb9bdbf); rail(m, R, a, b, T.y0 + 1.22, T.y0 + 1.28, -0.1, -0.02); const n = Math.floor((b - a) / 3.2); for (let i = 0; i < n; i++) if (rnd(k.seed, 881 + R.id, i) > 0.45) { const s = a + (i + 0.5) * (b - a) / n, h = 1.4 + rnd(k.seed, 882, i) * 1.6; const [x, z] = at(R, s, -1.25); solid(k, 0x7a6650, 0.95); m.bar([x, T.y0, z], [x, T.y0 + 1.1, z], 0.05, 0.04, 5); bush(k, x, T.y0 + 0.7, z, 0.62, Math.min(T.y1 - T.y0 - 1.1, h), i * 3.1 + k.seed % 31, TONES[i % 3], { n: 7, rows: 4 }) } }
}
/** Slanting strip of glass laid over a wall, with a metal edge on both sides. */
function slash(k: K, R: Run, T: Tier, S: Side, d: number, q: NonNullable<SideR['slash']>[0]) {
  const m = k.m, g = R.segs[0], t = k.t, H = t.h, u = (y: number, i: 0 | 1) => { const f = Math.max(0, Math.min(1, (y - t.y) / H)); return (q.foot[i] + (q.top[i] - q.foot[i]) * f) * R.L }, P = (s: number, y: number, o: number) => [g.ax + g.dx * s + g.nx * o, y, g.az + g.dz * s + g.nz * o] as const
  const a0 = u(T.y0, 0), b0 = u(T.y0, 1), a1 = u(T.y1, 0), b1 = u(T.y1, 1), n = T.n / (k.lv === FAR ? 3 : 1); m.glass(hex(q.tint, S.tint), Math.max(0.5, S.mirror), S.lit, k.seed + 3, { rooms: S.rooms, spandrel: Math.min(0.4, S.sp / T.fh), joints: 1 }); m.quad(P(a0, T.y0, d), P(b0, T.y0, d), P(b1, T.y1, d), P(a1, T.y1, d), a0 / 1.5, 0, b0 / 1.5, n)
  if (k.lv === BASE) { metal(k, 0x5c656b); for (const [s0, s1] of [[a0, a1], [b0, b1]]) m.quad(P(s0 - 0.14, T.y0, d + 0.1), P(s0 + 0.14, T.y0, d + 0.1), P(s1 + 0.14, T.y1, d + 0.1), P(s1 - 0.14, T.y1, d + 0.1)) }
}
const plain = (S: Side): SideR => ({ sys: S.sys, bay: S.bay, spandrel: S.sp, col: '#' + S.col.toString(16).padStart(6, '0'), trim: '#' + S.trim.toString(16).padStart(6, '0'), tint: '#' + S.tint.toString(16).padStart(6, '0'), mirror: S.mirror, win: S.win, pair: S.pair, mullion: S.mull as SideR['mullion'], cols: S.cols, rep: S.rep, wrap: S.wrap, surround: S.surround === null ? undefined : '#' + S.surround.toString(16).padStart(6, '0') })
/** Where the fins or ribs of a wall stand; ribs at its ends lie fully on it. */
export function finsAt(S: Side, a: number, b: number): number[] {
  const q = S.fins!, W = b - a, n = Math.max(1, Math.round(W / S.bay)), e = q.w > 0.5 ? q.w / 2 : 0, o = q.at ? q.at.map(u => a + u * W) : Array.from({ length: Math.floor(n / q.every) + 1 }, (_, i) => a + i * q.every * W / n); return o.map(s => Math.max(a + e, Math.min(b - e, s)))
}
/** Fins, blades, bands, diamonds, light lines and ledges over a facade. */
function over(k: K, R: Run, a: number, b: number, T: Tier, S: Side, d: number) {
  const m = k.m, W = b - a, n = Math.max(1, Math.round(W / S.bay)), bw = W / n
  if (S.fins?.stagger) { if (k.lv === BASE || k.lv === NEAR) { const q = S.fins, D = d + q.deep; metal(k, q.col, { rough: 0.5, metal: 0.3 }); for (let f = 0; f < T.n; f++) { const y0 = T.y0 + f * T.fh + 0.12, y1 = y0 + T.fh - 0.24, sh = (T.k0 + f) % 2 * 0.5 * q.every * bw; for (let i = 0; i <= n; i += q.every) { const s = a + i * bw + sh, u = Math.max(a, s - q.w / 2), v = Math.min(b, s + q.w / 2); if (v - u < 0.04) continue; if (k.lv === BASE) face(m, R, u, v, y0, y1, D); else { jamb(m, R, u, y0, y1, d, D, -1); jamb(m, R, v, y0, y1, d, D, 1) } } } } }
  else if (S.fins && k.lv === BASE) { const q = S.fins; if (q.w > 0.5) clad(k, q.col, S.mat, { tex: 0, age: 0.3 }); else metal(k, q.col, { rough: 0.45, metal: 0.4 }); for (const s of finsAt(S, a, b)) post(m, R, s, q.w, T.y0, T.y1, d, d + q.deep, T.top) }
  if (S.blades && k.lv === BASE) { metal(k, S.blades.col, { rough: 0.45, metal: 0.4 }); for (let f = 0; f < T.n; f++) { const y = T.y0 + (f + 1) * T.fh - S.sp * 0.75; rail(m, R, a, b, y, y + S.blades.h, d, d + S.blades.deep, true) } }
  if (S.blades && S.blades.n > 1 && k.lv === NEAR) { const q = S.blades; metal(k, q.col, { rough: 0.45, metal: 0.4 }); for (let f = 0; f < T.n; f++) for (let i = 1; i < q.n; i++) { const y = T.y0 + (f + 1) * T.fh - S.sp * 0.75 - i * T.fh / q.n; rail(m, R, a, b, Math.max(T.y0, y), Math.max(T.y0, y) + q.h, d, d + q.deep, true) } }
  if (S.blades && k.lv === CLOSE) { metal(k, shade(S.blades.col, -0.2)); for (let f = 0; f < T.n; f++) { const y = T.y0 + (f + 1) * T.fh - S.sp * 0.75; for (let i = 0; i <= n; i += 2) post(m, R, a + i * bw, 0.05, y - 0.16, y, d, d + S.blades.deep * 0.8) } }
  for (const q of S.bands) if (k.lv === BASE) { clad(k, q.col, 'acp', { tex: 0 }); for (let f = 0; f <= T.n; f++) { const F = T.k0 + f; if (F < q.from || F > q.to || f === 0 && T.k0 > 1) continue; const y = T.y0 + f * T.fh; rail(m, R, a, b, Math.max(T.y0, y - q.h * 0.62), Math.min(T.y1, y + q.h * 0.38), d, d + q.deep, true) } }
  if (S.cornice && k.lv === BASE) { clad(k, S.cornice.col, 'plaster', { tex: 0 }); for (let f = 1; f <= T.n; f++) if ((T.k0 + f) % S.cornice.every === 0 || f === T.n && !T.part) { const y = T.y0 + f * T.fh, q = S.cornice; if (S.fins && S.fins.w > 0.5) { clad(k, q.col, S.mat, { tex: 0, age: 0.3 }); rail(m, R, a, b, y - q.h, y, d, d + q.deep, true); continue } rail(m, R, a, b, y - q.h, y - q.h * 0.4, d, d + q.deep * 0.6, true); rail(m, R, a, b, y - q.h * 0.4, y, d, d + q.deep, true) } }
  if (S.lattice && (k.lv === BASE || k.lv === CLOSE)) { const q = S.lattice, c = Math.max(1, Math.round(W / q.w)), r = Math.max(1, Math.round(T.n / q.floors)), w = W / c, h = (T.y1 - T.y0) / r; if (k.lv === BASE) { metal(k, q.col, { rough: 0.5, metal: 0.4 }); for (let i = 0; i < c; i++) for (let j = 0; j < r; j++) { const s = a + i * w, y = T.y0 + j * h; slant(m, R, s, y, s + w, y + h, 0.16, d + 0.24); slant(m, R, s, y + h, s + w, y, 0.16, d + 0.24) } } }
  if (S.weave && k.lv === BASE && W > S.weave.every) { const q = S.weave, D = d + (S.bal ? S.bal.deep : 0.3) + 0.05; clad(k, q.col, 'plaster', { tex: 0 }); for (let f = 0; f < T.n; f++) { const y = T.y0 + f * T.fh; rail(m, R, a, b, y - q.w * 0.6, y + q.w * 0.4, D - 0.3, D, true); for (let s = a + 0.4 + (f % 3) * q.every / 3; s + 3.2 < b; s += q.every) slant(m, R, s, y, s + 3.2, y + T.fh, q.w, D + 0.02) } }
  if (S.crates && (k.lv === BASE || k.lv === NEAR)) { const q = S.crates, N = Math.max(1, Math.floor((W - 0.5) / S.bay + 0.35)), w = W / N; clad(k, q.col, S.mat, { tex: 0 }); for (let f = 0; f < T.n; f++) { const F = T.k0 + f, y0 = T.y0 + f * T.fh + 0.06, y1 = y0 + T.fh - 0.1; for (let i = 0; i < N;) { const e = rnd(k.seed, 1200 + R.id * 40 + F, i), two = e * 7 % 1 > 0.45 && i + 1 < N ? 2 : 1; if (e < q.share) { const s0 = a + i * w + 0.02, s1 = a + (i + two) * w - 0.02, D = d + q.deep
      if (k.lv === BASE) { face(m, R, s0, s0 + q.w, y0, y1, D); face(m, R, s1 - q.w, s1, y0, y1, D); face(m, R, s0, s1, y0, y0 + q.w, D); face(m, R, s0, s1, y1 - q.w, y1, D) } else { jamb(m, R, s0, y0, y1, d, D, -1); jamb(m, R, s1, y0, y1, d, D, 1); jamb(m, R, s0 + q.w, y0, y1, d - 0.2, D, 1); jamb(m, R, s1 - q.w, y0, y1, d - 0.2, D, -1); ledge(m, R, s0, s1, y0, d, D, false); ledge(m, R, s0, s1, y1, d, D, true); ledge(m, R, s0 + q.w, s1 - q.w, y0 + q.w, d - 0.2, D, true); ledge(m, R, s0 + q.w, s1 - q.w, y1 - q.w, d - 0.2, D, false) } } i += two } } }
  if (S.rings) ringsOn(k, R, a, b, T, S, d)
  if (S.led && k.lv === BASE) { m.look({ col: S.led.col, rough: 0.5, glow: 0.9, age: 0 }); for (const u of S.led.at) post(m, R, a + W * u, 0.1, T.y0, T.y1, d, d + 0.16) }
}

/** Far away: the same planes and colours with three storeys drawn as one, so that nothing flickers. */
function coarse(k: K, R: Run, T: Tier, S: Side, use: string) {
  const m = k.m, H = T.y1 - T.y0, nf = Math.max(1, Math.round(H / 11)), FH = H / nf, L = R.L; if (L < 0.5) return; void use
  if (S.sys === 'curtain') {
    glassOf(k, R, S, 1, Math.min(0.35, S.sp / T.fh)); face(m, R, 0, L, T.y0, T.y1, 0, 99, 0, 0, Math.max(1, Math.round(L / 10)) / L, 1 / FH); const b = S.bands[0]; if (b) { clad(k, b.col, 'acp', { tex: 0 }); for (let f = 0; f <= nf; f++) face(m, R, 0, L, Math.max(T.y0, T.y0 + f * FH - b.h * 1.5), Math.min(T.y1, T.y0 + f * FH + b.h * 1.5), 0.15) }
    if (S.fins) { metal(k, S.fins.col); const n = Math.max(1, Math.round(L / 8)), w = Math.min(4, 8 * S.fins.w * 2 / (S.fins.every * S.bay)); for (let i = 0; i <= n; i++) post(m, R, L * i / n, w, T.y0, T.y1, 0, 0.12) }
    if (S.vary) { clad(k, S.vary.col, 'acp', { tex: 0 }); const n = Math.max(1, Math.round(L / 8)); for (let f = 0; f < nf; f++) for (let i = 0; i < n; i++) if (rnd(k.seed, f * 61 + R.id, i) < S.vary.share) face(m, R, L * i / n, L * (i + 1) / n, T.y0 + f * FH + 1, T.y0 + (f + 1) * FH - 1, 0.1) }
    for (const z of S.zones ?? []) { if (!fits(z, L)) continue; const Z = resolve({ ...plain(S), ...z }, k.r, use); if (Z.sys === 'curtain') { glassOf(k, R, Z, 1, 0.2); face(m, R, z.u[0] * L, z.u[1] * L, T.y0, T.y1, 0.12, 99, 0, 0, 1 / ((z.u[1] - z.u[0]) * L), 1 / FH) } else { clad(k, Z.sys === 'louvre' ? shade(Z.col, -0.4) : Z.col, 'acp', { tex: 0 }); face(m, R, z.u[0] * L, z.u[1] * L, T.y0, T.y1, 0.12) } }
  } else if (S.sys === 'panel' || S.sys === 'louvre' || S.sys === 'frame' || L < 3) { const z = (S.zones ?? []).find(z => z.u[0] <= 0 && z.u[1] >= 1 && fits(z, L)); if (z) S = resolve({ ...plain(S), ...z }, k.r, use); clad(k, S.sys === 'louvre' ? shade(S.col, -0.35) : S.col, S.mat, { tex: 0 }); face(m, R, 0, L, T.y0, T.y1, 0, T.top); if (S.fins && S.fins.w > 0.5 && L > 3) { clad(k, S.fins.col, S.mat, { tex: 0 }); for (const s of finsAt(S, 0, L)) post(m, R, s, S.fins.w * 1.3, T.y0, T.y1, 0, S.fins.deep); if (S.cornice) for (let f = 1; f <= T.n; f++) face(m, R, 0, L, T.y0 + f * T.fh - S.cornice.h * 1.2, T.y0 + f * T.fh, S.cornice.deep) } if (S.slash && R.segs.length === 1 && L > 12) for (const q of S.slash) slash(k, R, T, S, 0.13, q); return }
  else {
    const rib = S.sys === 'ribbon', open = rib ? 1 : Math.min(0.85, S.win[0] / S.bay) * (S.sys === 'balcony' ? 1.1 : 1), v = rib ? 1 - S.sp / T.fh : Math.min(0.8, (S.sys === 'balcony' ? S.win[1] * 1.15 : S.win[1]) / T.fh), n = Math.max(1, Math.round(L / (rib ? 12 : 9))), bw = L / n
    glassOf(k, R, S, 0, 0); face(m, R, 0, L, T.y0, T.y1, -0.2, 99, 0, 0, 1 / bw, 1 / FH); clad(k, S.col, S.mat, { tex: 0 }); for (let f = 0; f <= nf; f++) face(m, R, 0, L, Math.max(T.y0, T.y0 + f * FH - FH * (1 - v) * 0.6), Math.min(T.y1, T.y0 + f * FH + FH * (1 - v) * 0.4), 0, T.top)
    if (!rib) for (let i = 0; i <= n; i++) face(m, R, Math.max(0, (i - (1 - open) / 2) * bw), Math.min(L, (i + (1 - open) / 2) * bw), T.y0, T.y1, 0, T.top)
    if (S.arch && T.last && L > 6) { m.glass(S.arch.tint, 0.5, S.lit, k.seed + 5, { rooms: S.rooms, spandrel: 0.2, joints: 1 }); for (let i = 0; i < n; i++) face(m, R, (i + 0.32) * bw, (i + 0.68) * bw, T.y1 - Math.min(T.n, S.arch.up) * T.fh, T.y1 - 1.6, 0.06, 99, 0, 0, 1 / (0.36 * bw), 1 / FH) }
    if (S.bal && L > 6) { clad(k, S.bal.col, 'plaster', { tex: 0 }); for (let i = 0; i < n; i++) if (i % 2 === (k.seed >> 3 & 1) || n < 3) for (let f = 0; f < nf; f++) face(m, R, (i + 0.15) * bw, (i + 0.85) * bw, T.y0 + f * FH - 0.4, T.y0 + f * FH + FH * 0.3, S.bal.deep * 0.8) }
  }
  if (S.frame && L > 6) { const w = Math.min(S.frame.w * 1.4, L * 0.2); clad(k, S.frame.col, 'acp', { tex: 0 }); face(m, R, 0, w, T.y0, T.y1, S.frame.deep); face(m, R, L - w, L, T.y0, T.y1, S.frame.deep); if (T.last) face(m, R, 0, L, T.y1 - w, T.y1, S.frame.deep) }
}
export { BUCKET }
