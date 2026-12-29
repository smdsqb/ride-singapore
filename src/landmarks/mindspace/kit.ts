// Facades of the Raheja Mindspace campus. Shared by src/landmarks/mindspace and src/landmarks/mindspace-south: keep the functions stable.
// Everything is drawn in the frame the caller has set, y = metres (both landmarks use world metres, y 0 = 560 m above sea).
// A wall is a Side of a ring; on a Side x runs along the wall (0..L, left to right seen from outside), z comes out of it. z = 0 is the
// outline of the map, glass lies behind it, so the footprint stays exact. `near` false gives the same picture for far() with flat quads.
import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { letters } from '../../build/letters'
import { detail } from './late'
export type P = readonly [number, number]
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Draws on a wall from A (left end, seen from outside) to B: x runs along it, z comes out of it. */
export function on(m: Mesher, A: P, B: P, f: (L: number) => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(Math.hypot(B[0] - A[0], B[1] - A[1])); m.pop() }
/** The ring in the order this kit wants: N, W, S, E, so that each side runs left to right seen from outside. */
export function order(r: readonly P[]): P[] { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return a < 0 ? [...r] : [...r].reverse() }
/** t0, t1: how much a plane one metre outside the wall grows at each end (negative at inner corners). */
export interface Side { A: P; B: P; L: number; /** compass direction it looks to */ face: number; t0: number; t1: number; i: number }
export function sides(ring: readonly P[]): Side[] {
  const n = ring.length, d = ring.map((A, i) => { const B = ring[(i + 1) % n], L = Math.hypot(B[0] - A[0], B[1] - A[1]); return [(B[0] - A[0]) / L, (B[1] - A[1]) / L, L] })
  const t = (a: number[], b: number[]) => { const s = b[0] * a[1] - b[1] * a[0], c = a[0] * b[0] + a[1] * b[1]; return Math.max(-3, Math.min(3, s / (1 + Math.max(-0.9, c)))) }
  return ring.map((A, i) => ({ A, B: ring[(i + 1) % n], L: d[i][2], face: (Math.atan2(-d[i][1], -d[i][0]) * 180 / Math.PI + 360) % 360, t0: t(d[(i + n - 1) % n], d[i]), t1: t(d[i], d[(i + 1) % n]), i }))
}
/** One wall that belongs to no ring. */
export const side = (A: P, B: P): Side => ({ A, B, L: Math.hypot(B[0] - A[0], B[1] - A[1]), face: (Math.atan2(-(B[1] - A[1]), -(B[0] - A[0])) * 180 / Math.PI + 360) % 360, t0: 0, t1: 0, i: 0 })
export const each = (m: Mesher, ring: readonly P[], f: (s: Side) => void) => { for (const s of sides(ring)) on(m, s.A, s.B, () => f(s)) }
/** Ends of the wall in a plane z metres in front of it (behind it when negative). */
export const span = (s: Side, z: number): [number, number] => [-z * s.t0, s.L + z * s.t1]
/** Ring moved outwards by d (inwards when negative). */
export const grow = (ring: readonly P[], d: number): P[] => sides(ring).map(s => { const ux = (s.B[0] - s.A[0]) / s.L, uz = (s.B[1] - s.A[1]) / s.L; return [s.A[0] - uz * d - ux * d * s.t0, s.A[1] + ux * d - uz * d * s.t0] as P })
/** Rectangle with its first side running from A to B (left to right from outside), reaching `deep` metres behind it. */
export const block = (A: P, B: P, deep: number): P[] => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[1] - A[1]) / L * deep, z = -(B[0] - A[0]) / L * deep; return [A, B, [B[0] + x, B[1] + z], [A[0] + x, A[1] + z]] }
/** Upright quad on the wall. */
export const face = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z = 0, u0 = 0, v0 = 0, u1 = NaN, v1 = NaN) => { if (x1 - x0 > 0.01 && y1 - y0 > 0.005) m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], u0, v0, u1, v1) }
/** Level quad between two planes, seen from above (up) or below. */
export function shelf(m: Mesher, a: readonly [number, number], b: readonly [number, number], y: number, za: number, zb: number, up: boolean) { /* a: ends at za (outer), b: ends at zb (inner) */ if (up) m.quad([a[0], y, za], [a[1], y, za], [b[1], y, zb], [b[0], y, zb]); else m.quad([b[0], y, zb], [b[1], y, zb], [a[1], y, za], [a[0], y, za]) }

/** Remember where the mesh stands, then move everything drawn since: y in the current frame becomes f(x, y). For sloping roofs and tall narrow letters. */
export const marks = (m: Mesher) => m.b.map(b => b.nv)
export function raise(m: Mesher, from: readonly number[], f: (x: number, y: number) => number) { const o = (m as unknown as { m: number[] }).m; m.b.forEach((B, i) => { for (let v = from[i] ?? 0; v < B.nv; v++) { const j = v * 3; B.pos[j + 1] = f(B.pos[j] - o[9], B.pos[j + 1] - o[10]) + o[10]; B.box[1] = Math.min(B.box[1], B.pos[j + 1]); B.box[4] = Math.max(B.box[4], B.pos[j + 1]) } }) }

/** Colours sampled in the photos (dossier section 3); `eye` ones are judged by eye. */
export const COL = { band: 0xdfe4e8, bandShade: 0xbdcde5, ribbon: 0x31517c, ribbonDark: 0x17375c, beige: 0xd7cac1, silver: 0xa3adc0, slate: 0x4a5160, pink: 0xa8979a, pinkGrey: 0x8f979e, porch: 0xa3472f, teal: 0x5b8a90, pale: 0xa9bccb, joint: 0x7f93a3, deck: 0xd9d5cc, bronze: 0x5b5a56, timber: 0x7a5638, kerbStone: 0x8b8a86 } as const

// ---------------------------------------------------------------- bands and ribbons
export interface Ribbon {
  /** storey height */ fh: number; /** glass starts and ends this far above the floor */ sill?: number; head?: number; /** glass lies this far behind the bands */ deep?: number
  band?: number; /** texture of the bands */ tex?: number; glass?: number; mirror?: number; lit?: number; seed?: number; /** width of a pane */ bay?: number; joints?: number; /** height of the first band when the wall starts below the first floor */ from?: number; /** the last band goes up to here (parapet) */ to?: number
  metal?: number; rough?: number; age?: number
}
/** Long ribbon windows between metal bands, n storeys from floor level y0. One sheet of glass runs behind all bands. */
export function ribbons(m: Mesher, near: boolean, s: Side, y0: number, n: number, r: Ribbon, x0 = 0, x1 = s.L) {
  const { fh } = r, sill = r.sill ?? 1, head = r.head ?? 2.9, d = r.deep ?? 0.28, q = (z: number): [number, number] => { const e = span(s, z); return [x0 <= 0.01 ? e[0] : x0, x1 >= s.L - 0.01 ? e[1] : x1] }, G = q(-d), F = q(0), bay = r.bay ?? 1.5, u = Math.max(1, Math.round((G[1] - G[0]) / bay))
  m.glass(r.glass ?? COL.ribbon, r.mirror ?? 0.62, r.lit ?? 0.4, r.seed ?? 1, { rooms: ROOMS.office, spandrel: 0.18, joints: r.joints ?? 2 }); face(m, G[0], G[1], y0 + sill - 0.05, y0 + (n - 1) * fh + head + 0.05, near ? -d : -0.02, 0, sill / fh, u, n - 1 + head / fh)
  m.look({ tex: near ? r.tex ?? TEX.acp_panel : 0, col: r.band ?? COL.band, rough: r.rough ?? 0.5, metal: r.metal ?? 0.15, age: r.age ?? 0.3 })
  for (let k = 0; k <= n; k++) { const a = k ? y0 + (k - 1) * fh + head : r.from ?? y0, b = k < n ? y0 + k * fh + sill : r.to ?? y0 + n * fh; if (b - a < 0.05) continue; face(m, F[0], F[1], a, b, 0); if (near) { if (k) shelf(m, F, G, a, 0, -d, false); if (k < n && k < 3) shelf(m, F, G, b, 0, -d, true) /* sills higher up are never seen from above */ } }
  if (near) for (const [x, e] of [[x0, 1], [x1, -1]] as const) if (x > 0.01 && x < s.L - 0.01) { const a = y0 + sill, b = y0 + (n - 1) * fh + head; m.quad(e > 0 ? [x, a, 0] : [x, a, -d], e > 0 ? [x, a, -d] : [x, a, 0], e > 0 ? [x, b, -d] : [x, b, 0], e > 0 ? [x, b, 0] : [x, b, -d]) }
}
/** Plain curtain wall, one pane per bay and storey. `every`: aluminium lines that stand proud, metres apart (0 none). */
export function curtain(m: Mesher, near: boolean, s: Side, y0: number, n: number, fh: number, o: { tint?: number; mirror?: number; lit?: number; seed?: number; bay?: number; joints?: number; spandrel?: number; z?: number; caps?: number; rooms?: number } = {}, x0 = 0, x1 = s.L) {
  const z = o.z ?? 0, e = span(s, z), a = x0 <= 0.01 ? e[0] : x0, b = x1 >= s.L - 0.01 ? e[1] : x1, bay = o.bay ?? 1.5, u = Math.max(1, Math.round((b - a) / bay))
  m.glass(o.tint ?? COL.pale, o.mirror ?? 0.75, o.lit ?? 0.35, o.seed ?? 1, { rooms: o.rooms ?? ROOMS.office, spandrel: o.spandrel ?? 0.22, joints: o.joints ?? 1 }); face(m, a, b, y0, y0 + n * fh, z, 0, 0, u, n)
  if (near && o.caps) { m.look({ col: o.caps, rough: 0.45, metal: 0.4, age: 0.2 }); for (let k = 0; k <= n; k++) face(m, a, b, y0 + k * fh - 0.07, y0 + k * fh + 0.07, z + 0.05) }
}
// ---------------------------------------------------------------- walls with single windows, stair and slab towers
export interface Punch { /** storey height */ fh: number; /** middles of the window columns, metres from the left end */ at: readonly number[]; w: number; h: number; sill?: number; deep?: number; col: number; tex?: number; glass?: number; mirror?: number; lit?: number; seed?: number; rough?: number; metal?: number; age?: number; /** panes per window */ panes?: number; to?: number; from?: number }
/** Flat wall with real window holes, n storeys from floor level y0. Cheap: one pane column runs behind all storeys. */
export function punched(m: Mesher, near: boolean, s: Side, y0: number, n: number, p: Punch, x0 = 0, x1 = s.L) {
  const sill = p.sill ?? 1, d = p.deep ?? 0.22, lo = p.from ?? y0, hi = p.to ?? y0 + n * p.fh, L: { tex?: number; col: number; rough: number; metal: number; age: number } = { tex: near ? p.tex ?? TEX.acp_panel : 0, col: p.col, rough: p.rough ?? 0.55, metal: p.metal ?? 0.1, age: p.age ?? 0.35 }, at = [...p.at].sort((a, b) => a - b)
  if (!near) { m.look(L); face(m, x0, x1, lo, hi, 0); m.glass(p.glass ?? COL.ribbon, p.mirror ?? 0.6, p.lit ?? 0.3, p.seed ?? 1, { spandrel: 0.45, joints: 3 }); for (const c of at) face(m, c - p.w / 2, c + p.w / 2, y0 + sill, y0 + (n - 1) * p.fh + sill + p.h, 0.03, 0, sill / p.fh, 1, n - 1 + (sill + p.h) / p.fh); return }
  m.look(L); let x = x0; for (const c of at) { face(m, x, c - p.w / 2, lo, hi, 0, x); x = c + p.w / 2 } face(m, x, x1, lo, hi, 0, x)
  for (const c of at) { const a = c - p.w / 2, b = c + p.w / 2, top = y0 + (n - 1) * p.fh + sill + p.h; for (let k = 0; k <= n; k++) { const ya = k ? y0 + (k - 1) * p.fh + sill + p.h : lo, yb = k < n ? y0 + k * p.fh + sill : hi; face(m, a, b, ya, yb, 0, a, ya); if (k) shelf(m, [a, b], [a, b], ya, 0, -d, false); if (k < n && k < 3) shelf(m, [a, b], [a, b], yb, 0, -d, true) } m.quad([a, y0 + sill, 0], [a, y0 + sill, -d], [a, top, -d], [a, top, 0]).quad([b, y0 + sill, -d], [b, y0 + sill, 0], [b, top, 0], [b, top, -d]) }
  m.glass(p.glass ?? COL.ribbon, p.mirror ?? 0.6, p.lit ?? 0.3, p.seed ?? 1, { spandrel: 0.12, joints: 2 }); for (const c of at) face(m, c - p.w / 2, c + p.w / 2, y0 + sill, y0 + (n - 1) * p.fh + sill + p.h, -d, 0, sill / p.fh, p.panes ?? 1, n - 1 + (sill + p.h) / p.fh)
}
/** Middles of c window columns spread evenly over a wall between two margins. */
export const spread = (L: number, c: number, margin = 2) => Array.from({ length: c }, (_, i) => c === 1 ? L / 2 : margin + (L - 2 * margin) * i / (c - 1))
/** Stair or slab tower on its own ring: metal or plaster panels, small windows on the sides you name (index of side -> window columns). */
export function tower(m: Mesher, near: boolean, ring: readonly P[], foot: number, y0: number, n: number, top: number, o: { fh: number; col: number; win?: Record<number, readonly number[]>; w?: number; h?: number; sill?: number; tex?: number; seed?: number; age?: number }) {
  each(m, ring, s => punched(m, near, s, y0, n, { fh: o.fh, at: o.win?.[s.i] ?? [], w: o.w ?? 0.9, h: o.h ?? 1, sill: o.sill ?? 1.2, col: o.col, tex: o.tex, seed: o.seed, from: foot, to: top, age: o.age })); m.look({ tex: near ? TEX.concrete : 0, col: 0xb9b6ae, rough: 0.9 }).cap(ring, top - (near ? 0.5 : 0))
  if (near) { m.look({ col: o.col, rough: 0.6 }); each(m, ring, s => m.quad([s.L, top - 0.5, 0], [0, top - 0.5, 0], [0, top, 0], [s.L, top, 0])) }
}
/** Shaft of level metal louvres with slab lines, for plant and toilets. */
export function louvres(m: Mesher, near: boolean, x0: number, x1: number, y0: number, y1: number, o: { col?: number; dark?: number; pitch?: number; fh?: number; z?: number; frame?: number } = {}) {
  const z = o.z ?? 0, c = o.col ?? 0xe6e9ec; m.look({ col: o.dark ?? 0x4a525c, rough: 0.8, age: 0.2 }); face(m, x0, x1, y0, y1, z + 0.02); if (!near) { m.look({ col: c, rough: 0.5 }); const n = Math.max(1, Math.round((y1 - y0) / 4)); for (let k = 0; k < n; k++) face(m, x0, x1, y0 + (k + 0.2) * (y1 - y0) / n, y0 + (k + 0.8) * (y1 - y0) / n, z + 0.05); return }
  m.look({ tex: PATTERN.slats, pitch: o.pitch ?? 0.22, fill: 0.55, col: c, rough: 0.5, metal: 0.3 }, BUCKET.CUT); face(m, x0, x1, y0, y1, z + 0.1); m.look({ col: o.frame ?? c, rough: 0.5, metal: 0.2 }); for (const x of [x0, x1]) m.box(x, y0, z + 0.09, 0.14, y1 - y0, 0.18, 'nb'); const f = o.fh ?? 0; if (f) for (let y = y0; y <= y1 + 0.01; y += f) m.box((x0 + x1) / 2, y - 0.12, z + 0.09, x1 - x0, 0.24, 0.17, 'new')
}
// ---------------------------------------------------------------- open parking decks
export interface Decks { fh: number; /** height of the white edge beam */ beam?: number; col?: number; /** metres between columns */ every?: number; /** how far you look in */ deep?: number; column?: number; lights?: boolean; cars?: boolean; seed?: number; /** surface of beams and columns, default bare concrete */ tex?: number }
/** Open parking decks round a ring: edge beams, slabs seen from below, square columns, dark core, lamps, parked cars. y0 is the first deck. */
export function decks(m: Mesher, near: boolean, ring: readonly P[], y0: number, n: number, o: Decks, only?: (s: Side) => boolean) {
  const b = o.beam ?? 1.2, D = o.deep ?? 7, col = o.col ?? COL.deck, seed = o.seed ?? 1
  each(m, ring, s => {
    if (only && !only(s)) return; const F = span(s, 0), I = span(s, -D), top = y0 + n * o.fh; if (s.L < 2 * D * Math.max(0, s.t0, s.t1) + 1) { I[0] = Math.max(I[0], 0); I[1] = Math.min(I[1], s.L) }
    m.look({ col: 0x2a2a2b, rough: 0.95, age: 0 }); if (!near) { face(m, 0, s.L, y0, top, -0.3); m.look({ col, rough: 0.85 }); for (let k = 0; k < n; k++) face(m, 0, s.L, y0 + k * o.fh, y0 + k * o.fh + b, 0); return }
    face(m, I[0], I[1], y0, top, -D)
    for (let k = 0; k < n; k++) { const y = y0 + k * o.fh, wear = { tex: o.tex ?? TEX.concrete, col, rough: 0.85, age: 0.25 }; m.look(wear); face(m, F[0], F[1], y - 0.25, y + b, 0); m.quad([F[1], y, -0.18], [F[0], y, -0.18], [F[0], y + b, -0.18], [F[1], y + b, -0.18]); shelf(m, F, F, y + b, 0, -0.18, true)
      m.look({ col: 0x8f8c85, rough: 0.9, age: 0.1, glow: 0.05 }); shelf(m, F, I, y - 0.25, 0, -D, false)
      if (o.lights !== false) { m.look({ col: 0xf3f0e4, glow: 0.8 }); for (let x = 4; x < s.L - 2; x += 8.4) if (rnd(x + k * 7.7 + seed) > 0.25) m.quad([x, y - 0.3, -4.2], [x + 1.2, y - 0.3, -4.2], [x + 1.2, y - 0.3, -4], [x, y - 0.3, -4]) }
      if (o.cars && k < n) for (let x = 3; x < s.L - 3; x += 2.6) if (rnd(x * 3.1 + k * 17 + s.i * 5 + seed) > 0.5) { m.look({ col: [0xe4e5e6, 0xb7babd, 0x33363b, 0x6d2420, 0x2c3c58][Math.floor(rnd(x + k + seed) * 5)], rough: 0.35, metal: 0.3, age: 0.2 }); m.box(x, y + 0.75, -1.9, 1.7, 0.65, 0.9, 'bnew'); m.box(x, y + 1.38, -2.6, 1.45, 0.42, 0.6, 'bnew') } }
    m.look({ tex: o.tex ?? TEX.concrete, col, rough: 0.85, age: 0.25 }); const w = o.column ?? 0.8, c = Math.max(1, Math.round((s.L - 2) / (o.every ?? 8.4))); for (let i = 0; i <= c; i++) m.box(1 + (s.L - 2) * i / c, y0 - 0.25, -0.75, w, n * o.fh, w, 'nbt')
  })
}
// ---------------------------------------------------------------- roofs
/** Roof sunk behind the parapet, coping on top. */
export function roof(m: Mesher, near: boolean, ring: readonly P[], y: number, o: { drop?: number; col?: number; cope?: number } = {}) {
  const d = near ? o.drop ?? 1.1 : 0; m.look({ tex: near ? TEX.concrete : 0, col: o.col ?? 0xa9a59b, rough: 0.9, age: 0.6 }).cap(ring, y - d); if (!near) return
  m.look({ col: o.cope ?? 0xcfd3d6, rough: 0.55, age: 0.4 }); each(m, ring, s => { const F = span(s, 0), I = span(s, -0.25); shelf(m, F, I, y, 0, -0.25, true); m.quad([I[1], y - d, -0.25], [I[0], y - d, -0.25], [I[0], y, -0.25], [I[1], y, -0.25]) })
}
/** Flat slab: roof canopy, porch, flying white slab. y is its underside, t its thickness. */
export function slab(m: Mesher, ring: readonly P[], y: number, t: number, col: number, under = col, o: { tex?: number; rough?: number; glow?: number } = {}) { m.look({ tex: o.tex ?? 0, col, rough: o.rough ?? 0.5, metal: 0.1, age: 0.35 }).prism(ring, y, y + t); m.look({ tex: o.tex ?? 0, col: under, rough: 0.6, age: 0.2, glow: o.glow ?? 0 }).cap(ring, y, false) }
/** Lift room, cooling towers, tanks and ducts on a roof. Middle (x, z), turned to heading h, w along, d deep. */
export function plant(m: Mesher, near: boolean, x: number, z: number, h: number, w: number, d: number, y: number, tall = 3.6, seed = 0) {
  m.push().move(x, 0, z).turn(h); m.look({ tex: near ? TEX.corrugated : 0, col: 0xc9cac6, rough: 0.6, age: 0.45 }).box(0, y, 0, w, tall, d)
  if (near) { m.look({ tex: PATTERN.slats, pitch: 0.25, fill: 0.5, col: 0x7c858a, rough: 0.6 }, BUCKET.CUT); for (const e of [1, -1]) m.quad([-w * 0.4 * e, y + 0.6, e * (d / 2 + 0.05)], [w * 0.4 * e, y + 0.6, e * (d / 2 + 0.05)], [w * 0.4 * e, y + tall - 0.6, e * (d / 2 + 0.05)], [-w * 0.4 * e, y + tall - 0.6, e * (d / 2 + 0.05)])
    const c = Math.max(1, Math.floor(w / 6)); for (let i = 0; i < c; i++) { const X = w / 2 + 2.4 + i * 3.4, Z = -d * 0.2; m.look({ col: 0xd4d7d6, rough: 0.55, age: 0.5 }).box(X, y, Z, 2.8, 2.7, 2.8); m.look({ col: 0x353b40, rough: 0.7 }); m.lathe(X, y + 2.7, Z, [[1.1, 0], [1.1, 0.5], [0.95, 0.5], [0.95, 0.1]], 7) }
    m.look({ col: 0x20242a, rough: 0.6 }); for (let i = 0; i < 2; i++) m.lathe(-w / 2 - 2.2, y, (i - 0.5) * 2.8, [[1.1, 0], [1.1, 1.7], [0.9, 2], [0.3, 2.1], [0.3, 2.2], [0, 2.2]], 8); m.look({ tex: TEX.galvanised, col: 0xa9b0b2, rough: 0.5, metal: 0.8 }).box(0, y + 0.3, d / 2 + 1.6 + rnd(seed), w * 0.9, 0.7, 0.9) }
  m.pop()
}
/** Rows of tilted solar panels on a roof: from A to B, `deep` metres back from that line, one row every 2.6 m, on the deck height y. Only from near: no road sees them. */
export function solar(m: Mesher, near: boolean, A: P, B: P, deep: number, y: number) {
  if (near) on(m, A, B, l => { m.look({ col: 0x2b3542, rough: 0.35, metal: 0.35, age: 0.2 }); for (let z = 0; z < deep - 1; z += 2.6) m.quad([0, y + 0.25, -z], [l, y + 0.25, -z], [l, y + 0.75, -z - 1.7], [0, y + 0.75, -z - 1.7]) })
}
// ---------------------------------------------------------------- feet, gates, signs
/** Stone foot under a ring, down into the ground. `g` gives the ground height. The top edge is level at y1, or follows the ground at `h` above it. */
export function plinth(m: Mesher, ring: readonly P[], g: (x: number, z: number) => number, o: { y1?: number; h?: number; col?: number; tex?: number; out?: number; /** false: without the 8 cm ledge on top, for far() */ lip?: boolean } = {}) {
  m.look({ tex: o.tex ?? TEX.granite_clad, col: o.col ?? 0x8b8a86, rough: 0.45, age: 0.45 }); const z = o.out ?? 0.08
  each(m, ring, s => { const n = Math.max(1, Math.ceil(s.L / 8)), e = span(s, z), G = (t: number) => g(s.A[0] + (s.B[0] - s.A[0]) * t, s.A[1] + (s.B[1] - s.A[1]) * t); if (o.y1 !== undefined) { let lo = o.y1; for (let i = 0; i <= n; i++) lo = Math.min(lo, G(i / n)); face(m, e[0], e[1], lo - 1.5, o.y1, z); if (o.lip !== false) shelf(m, e, [0, s.L], o.y1, z, 0, true); return }
    for (let i = 0; i < n; i++) { const a = e[0] + (e[1] - e[0]) * i / n, b = e[0] + (e[1] - e[0]) * (i + 1) / n, ya = G(i / n), yb = G((i + 1) / n), h = o.h ?? 0.6; m.quad([a, ya - 1.5, z], [b, yb - 1.5, z], [b, yb + h, z], [a, ya + h, z]); m.quad([a, ya + h, z], [b, yb + h, z], [b, yb + h, 0], [a, ya + h, 0]) } })
}
/** The blue number totem at a block's gate: a slab that narrows towards the foot, big white number top right. (x, z) its foot, y ground, h the way it looks. */
export function totem(m: Mesher, x: number, z: number, y: number, h: number, no: string) {
  m.push().move(x, y, z).turn(h - 180); const lean = (a: number, b: number, c: number, d: number, y0: number, y1: number, t: number) => { for (const e of [1, -1]) { const q = [[a, y0], [b, y0], [d, y1], [c, y1]] as const, r = e > 0 ? q : [q[1], q[0], q[3], q[2]]; m.quad([r[0][0], r[0][1], e * t], [r[1][0], r[1][1], e * t], [r[2][0], r[2][1], e * t], [r[3][0], r[3][1], e * t]) } m.quad([b, y0, t], [b, y0, -t], [d, y1, -t], [d, y1, t]).quad([a, y0, -t], [a, y0, t], [c, y1, t], [c, y1, -t]).quad([c, y1, t], [d, y1, t], [d, y1, -t], [c, y1, -t]) }
  m.look({ col: 0x9da2a6, rough: 0.5, metal: 0.5 }); lean(-0.34, 0.36, -0.36, 0.37, -0.3, 0.28, 0.09); m.look({ col: 0x1f7fd0, rough: 0.4, age: 0.2, glow: 0.12 }); lean(-0.36, 0.37, -0.52, 0.42, 0.28, 2.6, 0.09)
  detail(m, m => { m.look({ col: 0xffffff, rough: 0.5, glow: 0.35, age: 0.1 }); for (const e of [0, 180]) { m.push().turn(e); const w = no.length > 1 ? 0 : 0.14; letters(m, no, e ? -w : w, 1.35, 0.09, no.length > 2 ? 0.5 : 0.85, 0.012, 0.17); m.box(0.2, 2.38, 0.1, 0.22, 0.035, 0.02).push().move(0.11, 2.397, 0.1).roll(45).box(0.05, -0.0175, 0, 0.1, 0.035, 0.02, '').pop().push().move(0.11, 2.397, 0.1).roll(-45).box(0.05, -0.0175, 0, 0.1, 0.035, 0.02, '').pop(); m.pop() } })
  m.pop()
}
/** Finger post: navy blades with yellow arrow ends, red speed plate below. Lines from top to bottom. */
export function fingers(m: Mesher, x: number, z: number, y: number, h: number, lines: readonly string[], limit = '20') {
  m.push().move(x, y, z).turn(h - 180); m.look({ col: 0x5d6268, rough: 0.5, metal: 0.6 }).bar([0, -0.4, 0], [0, 3.3, 0], 0.045, 0.045, 8); lines.forEach((t, i) => { const Y = 3 - i * 0.36, w = 1.5; m.look({ col: 0x1d4680, rough: 0.45, age: 0.2 }); m.box(-w / 2 + 0.12, Y, 0.07, w, 0.29, 0.04, ''); m.look({ col: 0xf0ac1a, rough: 0.45 }).box(0.03, Y + 0.01, 0.075, 0.27, 0.27, 0.045, ''); m.look({ col: 0xffffff, rough: 0.5, glow: 0.2 }); letters(m, t, -0.82, Y + 0.085, 0.09, 0.12, 0.008, 0.18); m.look({ col: 0x1a1d22 }).box(0.03, Y + 0.06, 0.1, 0.03, 0.17, 0.01, '') })
  if (limit) { m.look({ col: 0xa3212c, rough: 0.45, age: 0.2 }).box(0, 1.5, 0.07, 0.42, 0.75, 0.04, ''); m.look({ col: 0xffffff, rough: 0.5, glow: 0.2 }); m.lathe(0, 0, 0, [], 3); letters(m, limit, 0, 1.97, 0.09, 0.13, 0.006, 0.18); letters(m, 'SPEED', 0, 1.74, 0.09, 0.075, 0.006, 0.18); letters(m, 'LIMIT', 0, 1.62, 0.09, 0.075, 0.006, 0.18) } m.pop()
}
/** Pier of rough stone with a white coping and a dish lamp. */
export function pier(m: Mesher, x: number, z: number, y: number, h: number, w = 0.9, tall = 2.1, lamp = true) {
  m.push().move(x, y, z).turn(h); m.look({ tex: TEX.stone_rubble, col: 0x8d857a, rough: 0.95 }).box(0, -0.8, 0, w, tall + 0.8, w); m.look({ col: 0xdad6cc, rough: 0.8, age: 0.5 }).box(0, tall, 0, w + 0.14, 0.12, w + 0.14, ''); if (lamp) { m.look({ col: 0x3a3d40, rough: 0.5 }).bar([0, tall + 0.1, 0], [0, tall + 0.5, 0], 0.03, 0.03, 6); m.look({ col: 0xfff3da, glow: 0.8 }).lathe(0, tall + 0.5, 0, [[0.05, 0], [0.26, 0.06], [0.26, 0.12], [0, 0.16]], 8) } m.pop()
}
/** Black gate of upright slats, w wide between two stone piers; `open` 0..1 swings the leaves inwards. Middle (x, z), h looks out to the street. */
export function gate(m: Mesher, x: number, z: number, y: number, h: number, w: number, open = 1, sill?: (x: number, z: number) => number) {
  const r = h * Math.PI / 180, ux = -Math.cos(r), uz = -Math.sin(r), g = (d: number) => sill ? sill(x + ux * d, z + uz * d) : y; for (const e of [-1, 1]) pier(m, x + ux * e * (w / 2 + 0.45), z + uz * e * (w / 2 + 0.45), g(e * (w / 2 + 0.45)), h)
  for (const e of [-1, 1]) { m.push().move(x + ux * e * (w / 2 - 0.04), g(e * w / 2), z + uz * e * (w / 2 - 0.04)).turn(h - 180 + e * open * 88); const k = -e, W = w / 2 - 0.06; m.look({ col: 0x17181a, rough: 0.5, metal: 0.3 }); for (const Y of [0.12, 1.82]) m.box(k * W / 2, Y, 0, W, 0.07, 0.05, ''); for (const X of [0.04, W - 0.04]) m.box(k * X, 0.08, 0, 0.07, 1.8, 0.05, ''); detail(m, m => { m.look({ col: 0x17181a, rough: 0.5, metal: 0.3 }); for (let i = 1; i < Math.round(W / 0.17); i++) m.box(k * i * 0.17, 0.19, 0, 0.085, 1.63, 0.025, 'tb') }); m.pop() }
}
/** Guard cabin: clad wall to the sill, sliding windows in dark frames in front and at both sides, flat roof that hangs over. One looks into a real room, plain and lit by one tube:
 *  desk with the visitors' book under the front window, plastic chair, calendar. h: the way its front window looks. guess: what stands inside, as in most such cabins. */
export function cabin(m: Mesher, x: number, z: number, y: number, h: number, w = 2.6, d = 2.2, tall = 2.6, col = 0x6b6d6e) {
  const X = w / 2, Z = d / 2, S = 0.85; m.push().move(x, y, z).turn(h - 180); m.look({ tex: TEX.granite_clad, col: 0x77756f, rough: 0.5 }).box(0, -0.6, 0, w, 0.6 + S, d, 'bt').quad([X, S, -Z], [-X, S, -Z], [-X, tall, -Z], [X, tall, -Z])
  // Inside: back wall, low walls under the windows, floor, ceiling. They carry the light of the tube themselves.
  m.look({ col: 0xc9c3b2, rough: 0.9, glow: 0.34, age: 0.4 }).quad([-X, 0, -Z + 0.06], [X, 0, -Z + 0.06], [X, tall, -Z + 0.06], [-X, tall, -Z + 0.06]).quad([-X + 0.05, 0, Z], [-X + 0.05, 0, -Z], [-X + 0.05, S, -Z], [-X + 0.05, S, Z]).quad([X - 0.05, 0, -Z], [X - 0.05, 0, Z], [X - 0.05, S, Z], [X - 0.05, S, -Z]).quad([X, 0, Z - 0.05], [-X, 0, Z - 0.05], [-X, S, Z - 0.05], [X, S, Z - 0.05])
  m.look({ col: 0xb9b5aa, rough: 0.9, glow: 0.3 }).quad([-X, tall - 0.01, -Z], [X, tall - 0.01, -Z], [X, tall - 0.01, Z], [-X, tall - 0.01, Z]); m.look({ col: 0x8b857b, rough: 0.8, glow: 0.24, age: 0.4 }).quad([-X, 0.03, Z], [X, 0.03, Z], [X, 0.03, -Z], [-X, 0.03, -Z])
  detail(m, m => { m.look({ col: 0xf4f7ff, glow: 1, age: 0 }).box(0.1, tall - 0.36, -Z + 0.11, 1.2, 0.045, 0.045, ''); m.look({ col: 0xe8e6de, glow: 0.4 }).box(0.1, tall - 0.31, -Z + 0.09, 1.26, 0.05, 0.05, 'n'); m.look({ col: 0xb5493a, rough: 0.8, glow: 0.25 }).quad([-0.85, 1.72, -Z + 0.07], [-0.5, 1.72, -Z + 0.07], [-0.5, 1.88, -Z + 0.07], [-0.85, 1.88, -Z + 0.07]); m.look({ col: 0xece9df, rough: 0.8, glow: 0.3 }).quad([-0.85, 1.38, -Z + 0.07], [-0.5, 1.38, -Z + 0.07], [-0.5, 1.72, -Z + 0.07], [-0.85, 1.72, -Z + 0.07])
  m.look({ tex: TEX.plywood, col: 0x8a6446, rough: 0.6, glow: 0.2 }).box(-0.1, 0.74, Z - 0.36, w - 0.7, 0.04, 0.5, ''); for (const e of [-1, 1]) m.box(-0.1 + e * (w / 2 - 0.4), 0.03, Z - 0.36, 0.04, 0.71, 0.46, 'tb'); m.look({ col: 0xdedbd0, rough: 0.8, glow: 0.3 }).box(-0.3, 0.78, Z - 0.38, 0.42, 0.03, 0.28); m.look({ col: 0x8f2f2a, rough: 0.5, glow: 0.2 }).box(0.35, 0.78, Z - 0.42, 0.2, 0.05, 0.28)
  m.look({ col: 0x2f5f9a, rough: 0.45, glow: 0.22, age: 0.2 }).box(0.05, 0.4, -0.12, 0.46, 0.04, 0.44, '').box(0.05, 0.44, -0.34, 0.44, 0.44, 0.04, 'b'); for (const e of [-1, 1]) m.box(0.05 + e * 0.2, 0.03, -0.12, 0.05, 0.62, 0.42, 'b') })
  // Frames: corner posts, sill and head rail, and the bars where the two sliding panes meet.
  m.look({ col: 0x2b2d30, rough: 0.5, metal: 0.4 }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(a * (X - 0.03), S, b * (Z - 0.03), 0.08, tall - S, 0.08, 'tb'); for (const [r, L, e] of [[0, w, Z], [90, d, X], [-90, d, X]] as const) { m.push().turn(r); m.box(0, S - 0.02, e - 0.03, L, 0.06, 0.09, 'ew').box(0, tall - 0.12, e - 0.03, L, 0.12, 0.07, 'ewt').box(0.03, S, e - 0.03, 0.05, tall - S - 0.1, 0.05, 'tb'); m.pop() }
  m.look({ col, rough: 0.45, metal: 0.2, age: 0.3 }).box(0, tall, 0, w + 0.9, 0.28, d + 0.9, ''); m.pop()
}
/** Corrugated sheet fence on posts along a path, following the ground. */
export function hoarding(m: Mesher, near: boolean, path: readonly P[], g: (x: number, z: number) => number, tall = 3, col = 0xe2e3e1) {
  for (let i = 0; i + 1 < path.length; i++) { const A = path[i], B = path[i + 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(L / (near ? 6 : 24))); let u = 0; for (let k = 0; k < n; k++) { const p = [A[0] + (B[0] - A[0]) * k / n, A[1] + (B[1] - A[1]) * k / n], q = [A[0] + (B[0] - A[0]) * (k + 1) / n, A[1] + (B[1] - A[1]) * (k + 1) / n], a = g(p[0], p[1]), b = g(q[0], q[1]); m.look({ tex: near ? TEX.corrugated : 0, col, rough: 0.6, age: 0.55 }); m.quad([p[0], a - 0.4, p[1]], [q[0], b - 0.4, q[1]], [q[0], b + tall, q[1]], [p[0], a + tall, p[1]], u, 0, u + L / n, tall + 0.4).quad([q[0], b - 0.4, q[1]], [p[0], a - 0.4, p[1]], [p[0], a + tall, p[1]], [q[0], b + tall, q[1]], u, 0, u + L / n, tall + 0.4); u += L / n; if (near) { m.look({ col: 0x7e8488, rough: 0.6, metal: 0.4 }).box(p[0], a - 0.4, p[1], 0.09, tall + 0.5, 0.09) } } }
}
/** Tower crane: lattice mast, cab, jib that points to `h`, counter jib, hook, red lamps. */
export function crane(m: Mesher, near: boolean, x: number, z: number, y: number, top: number, h: number, jib = 55, col = 0xd8d2c0) {
  m.push().move(x, 0, z).turn(h); const c = { col, rough: 0.6, age: 0.5 }; if (!near) { m.look(c); m.box(0, y, 0, 1.2, top - y, 1.2, 'bt'); m.box(0, top, -jib / 2 + 7, 0.7, 0.9, jib + 14, ''); m.pop(); return }
  m.look(c); const lat = (w: number, L: number, step: number) => { for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(a * w / 2, 0, b * w / 2, 0.16, L, 0.16, 'tb'); const n = Math.ceil(L / step); for (let k = 0; k < n; k++) for (let e = 0; e < 4; e++) { m.push().turn(e * 90); const s = k % 2 ? 1 : -1; m.bar([-s * w / 2, k * L / n, w / 2], [s * w / 2, (k + 1) * L / n, w / 2], 0.05, 0.05, 3); m.pop() } }
  m.push().move(0, y, 0); lat(1.9, top - y, 3); m.pop(); m.push().move(0, top + 0.6, -1).tilt(-90); lat(1.3, jib, 2.4); m.pop(); m.push().move(0, top + 0.6, 1).tilt(90); lat(1.3, 13, 2.4); m.pop()
  m.box(0, top - 0.3, 0, 2.4, 0.6, 2.4, ''); m.look({ col: 0xf0f0ea, rough: 0.5 }).box(1.7, top - 1.6, -1.2, 1.4, 2.1, 1.8, ''); m.look({ tex: TEX.concrete, col: 0x8e8b84 }).box(0, top - 1.4, 11.8, 1.7, 2.4, 3, ''); m.look({ col: 0x24272a, rough: 0.7 }).bar([0, top + 0.4, -jib * 0.62], [0, top - 24, -jib * 0.62], 0.03, 0.03, 3).box(0, top - 25, -jib * 0.62, 0.7, 1, 0.4, ''); m.look({ col: 0xff2a1a, glow: 1 }); for (const q of [-jib, 0, 13]) m.box(0, top + 1.3, q, 0.3, 0.3, 0.3); m.pop()
}
/** Ring moved outwards by its own distance on every side. */
export function growBy(ring: readonly P[], d: (s: Side) => number): P[] {
  const S = sides(ring), n = S.length, l = S.map(s => { const x = (s.B[0] - s.A[0]) / s.L, z = (s.B[1] - s.A[1]) / s.L, k = d(s); return [s.A[0] - z * k, s.A[1] + x * k, x, z] })
  return S.map((_, i) => { const a = l[(i + n - 1) % n], b = l[i], k = a[2] * b[3] - a[3] * b[2]; if (Math.abs(k) < 0.02) return [b[0], b[1]] as P; const t = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / k; return [a[0] + a[2] * t, a[1] + a[3] * t] as P })
}
/** Points of a flat arc from A towards B (B left out), its middle `sag` metres out of the wall (inwards when negative). */
export function arc(A: P, B: P, sag: number, n: number): P[] { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), x = -(B[1] - A[1]) / L, z = (B[0] - A[0]) / L; return Array.from({ length: n }, (_, i) => { const t = i / n, k = 4 * sag * t * (1 - t); return [A[0] + (B[0] - A[0]) * t + x * k, A[1] + (B[1] - A[1]) * t + z * k] as P }) }
/** Point on a wall: x metres along it, z metres in front of it. */
export const spot = (A: P, B: P, x: number, z: number): P => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L; return [A[0] + ux * x - uz * z, A[1] + uz * x + ux * z] }
/** Paving under a porch, drawn on a wall's frame from (x0, z0) to (x1, z1), that follows the ground `y` people stand on: nobody sinks into it. */
export function apron(m: Mesher, A: P, B: P, x0: number, x1: number, z0: number, z1: number, y: (x: number, z: number) => number, step = 1.5) {
  const n = Math.ceil((x1 - x0) / step), k = Math.ceil((z1 - z0) / step), at = (i: number, j: number) => { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * j / k; return [x, y(...spot(A, B, x, z)), z] as const }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) m.quad(at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j))
}
