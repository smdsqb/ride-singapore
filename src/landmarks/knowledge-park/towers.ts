import { BUCKET, GLASS, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { chord, D, FH, FRONT, N1, N2, NC, PANE, REST, ROOF1, ROOF2, SC, T1, clamp, even, fin, lerp, line, on, pane, rnd, stretch, type Line, type P, type Piece, type Pt } from './frame'

/** Blue sky glass of both towers. guess: tint. The aerial views of 2026 (13, 14, 15) show dark teal grey, three phone photos under cloud a vivid blue: the pane is dark, the sky in it gives the blue. */
const BLUE = [0x2b4a63, 0.76] as const, NIGHT = [0x223a52, 0.72] as const, FIN = { col: 0xc6c3cd, rough: 0.35, metal: 0.4, age: 0.15 }, WHITE = { col: 0xe4e5e4, rough: 0.5, age: 0.35 }, DARK = { col: 0x3b3f45, rough: 0.8, age: 0.2 }
const Q = (m: Mesher, a: Pt, b: Pt, o0: number, y0: number, o1: number, y1: number) => { const p = (q: Pt, o: number, y: number) => [q.x + q.nx * o, y, q.z + q.nz * o] as const; m.quad(p(a, o0, y0), p(b, o0, y0), p(b, o1, y1), p(a, o1, y1)) }
const xz = (q: Pt): P => [q.x, q.z]

/** Terrace cut into the front between s0 and s1: opening from y0 to y1, `front` metres of solid parapet below it. */
function slot(m: Mesher, l: Line, s0: number, s1: number, y0: number, y1: number, o: { front: number; col: number; depth: number; posts?: number; seed: number }) {
  const q = stretch(l, s0, s1), n = q.length - 1, d = -o.depth
  m.glass(...NIGHT, 0.5, o.seed, { spandrel: 0.05 }); for (let i = 0; i < n; i++) { const a = q[i], b = q[i + 1]; pane(m, [a.x + a.nx * d, a.z + a.nz * d], [b.x + b.nx * d, b.z + b.nz * d], y0 - o.front, y1, y0 - o.front, y1, a.u, b.u) }
  m.look({ col: 0x6d7074, rough: 0.8, age: 0.3 }); for (let i = 0; i < n; i++) { Q(m, q[i], q[i + 1], d, y1, 0, y1); Q(m, q[i], q[i + 1], 0, y0 - o.front, d, y0 - o.front) }
  for (const [e, a] of [[q[0], 1], [q[n], -1]] as const) { const A = [e.x, e.z] as const, B = [e.x + e.nx * d, e.z + e.nz * d] as const, [f, g] = a > 0 ? [A, B] : [B, A]; m.quad([f[0], y0 - o.front, f[1]], [g[0], y0 - o.front, g[1]], [g[0], y1, g[1]], [f[0], y1, f[1]]) }
  m.look({ col: o.col, rough: 0.5, age: 0.35 }); for (let i = 0; i < n; i++) { Q(m, q[i], q[i + 1], 0.08, y0 - o.front - 0.1, 0.08, y0); Q(m, q[i], q[i + 1], 0.08, y0, -0.16, y0) }
  if (o.posts) { m.look({ col: 0x8a8c8e, rough: 0.7 }); for (let k = 0; k < o.posts; k++) { const p = stretch(l, lerp(s0, s1, (k + 0.5) / o.posts), s1)[0]; m.bar([p.x - p.nx * 1.3, y0 - o.front, p.z - p.nz * 1.3], [p.x - p.nx * 1.3, y1, p.z - p.nz * 1.3], 0.3, 0.3, 6) } }
}

// ---- Tower 1
const S0 = T1.l.s, side1 = (kind: 'side' | 'corner', id: number) => { const z = T1.z.find(q => q.kind === kind && q.id === id)!; return [S0[z.a], z.b < S0.length ? S0[z.b] : T1.l.L] as const }
/** Storeys of the curved terraces at the south and east corner. Counted: the top one lies in the last storey, the others three apart. */
const SLOTS1 = [18, 15, 12, 9, 6, 3], IN1 = 0.9, UP1 = 3.35
/** Arched way into the lobby on the south-west side: the panes left out for it. Read in an aerial view: middle 17.6 m from the west end of the side, 5.4 m wide. */
const DOOR1 = (() => { const l = T1.l, i = l.s.findIndex((s, k) => s <= 17.6 && l.s[k + 1] > 17.6); return [l.s[i - 1], l.s[i + 2]] as const })()
export const skin1: Piece = (m, _c, near) => {
  const l = T1.l, n = l.p.length
  if (!near) { m.glass(...BLUE, 0.45, 41, { spandrel: 0.24, joints: 2 }); for (let i = 0; i < n; i += 2) pane(m, l.p[i], l.p[(i + 2) % n], D, ROOF1, D, ROOF1, i * 2, i * 2 + 4)
    m.look({ col: 0x20262e, rough: 0.6 }); for (const c of [0, 1]) for (const f of SLOTS1) { const [a, b] = side1('corner', c), q = stretch(l, a + 1, b - 1), y = D + f * FH; for (let i = 0; i + 2 < q.length; i += 2) Q(m, q[i], q[i + 2], 0.12, y + IN1, 0.12, y + UP1) } return }
  const cut = (i: number) => T1.z.some(z => z.kind === 'corner' && z.id < 2 && i >= z.a && i < z.b), door = (i: number) => l.s[i] > DOOR1[0] - 0.1 && l.s[i] < DOOR1[1] - 0.1
  m.glass(...BLUE, 0.45, 41, { spandrel: 0.24 })
  for (let i = 0; i < n; i++) { const a = l.p[i], b = l.p[(i + 1) % n], u = i * 2
    if (cut(i)) { let y = D; for (const f of [...SLOTS1].reverse()) { pane(m, a, b, y, D + f * FH, y, D + f * FH, u, u + 2); y = D + f * FH + UP1 } pane(m, a, b, y, ROOF1, y, ROOF1, u, u + 2) }
    else pane(m, a, b, door(i) ? D + FH + 0.6 : D, ROOF1, door(i) ? D + FH + 0.6 : D, ROOF1, u, u + 2) }
}
export const fins1: Piece = (m, _c, near) => {
  if (!near) return; const l = T1.l; m.look(FIN)
  T1.z.forEach(z => { for (let i = z.a; i < z.b; i++) { const p = l.p[i], w = l.n[i], q = Math.hypot(w[0], w[1]), nx = w[0] / q, nz = w[1] / q, door = l.s[i] > DOOR1[0] + 0.1 && l.s[i] < DOOR1[1] - 0.1
    if (z.kind === 'corner' && z.id < 2 && i > z.a) { let y = D; for (const f of [...SLOTS1].reverse()) { fin(m, p[0], p[1], nx, nz, y, D + f * FH); y = D + f * FH + UP1 } fin(m, p[0], p[1], nx, nz, y, ROOF1) }
    // the fins are broken every four or five storeys, not all at the same one
    else for (let f = door ? 2 : 0, k = 0; f < N1;) { const g = Math.min(N1, f + 4 + (rnd(i * 3 + k++) > 0.5 ? 1 : 0)), y1 = g === N1 ? ROOF1 : D + g * FH - 0.35; fin(m, p[0], p[1], nx, nz, D + f * FH, y1); f = g } } })
}
export const slots1: Piece = (m, _c, near) => { if (!near) return; for (const c of [0, 1]) { const [a, b] = side1('corner', c); for (const f of SLOTS1) slot(m, T1.l, a, b, D + f * FH + IN1, D + f * FH + UP1, { front: IN1, col: 0x9aa0a8, depth: 2.2, posts: 3, seed: 43 + f }) } }
/** Two columns of grey louvres on the north-west side, one per storey. */
export const louvres1: Piece = (m, _c, near) => {
  const [a, b] = side1('side', 3), mid = (a + b) / 2, l = T1.l
  for (const e of [-1, 1]) for (let f = near ? 1 : 0; f < N1; f++) { const c = mid + e * 12.35, q = stretch(l, c - 3.35, c + 3.35), y = D + f * FH + 0.75; if (!near && f) continue
    if (!near) { m.look({ col: 0x5c6672, rough: 0.7 }); Q(m, q[0], q[q.length - 1], 0.5, D + FH, 0.5, ROOF1 - 1); continue }
    for (let i = 0; i + 1 < q.length; i++) { m.look({ col: 0x33363b, rough: 0.9 }); Q(m, q[i], q[i + 1], 0.05, y, 0.05, y + 2.3); m.look({ tex: PATTERN.slats, pitch: 0.17, fill: 0.62, col: 0x85837f, rough: 0.6 }, BUCKET.CUT); Q(m, q[i], q[i + 1], 0.16, y, 0.16, y + 2.3) }
    m.look({ col: 0xaaa9a6, rough: 0.5 }); for (const h of [0, 2.3]) for (let i = 0; i + 1 < q.length; i++) { Q(m, q[i], q[i + 1], 0.18, y + h - 0.05, 0.18, y + h + 0.05) } }
}
/** The arched entrance at the foot of the south-west side. */
export const door1: Piece = (m, _c, near) => {
  const [A, B] = chord(T1.l, DOOR1[0], DOOR1[1]); if (!near) return
  on(m, A, B, L => {
    const top = FH + 0.6, N = 12, W = 2.7, arch = (t: number): readonly [number, number] => { const p = Math.PI * (1 - t); return [L / 2 + Math.cos(p) * W, D + 4 * Math.max(0, Math.sin(p)) ** 0.6] }
    m.glass(GLASS.clear[0], 0.16, 0.95, 47, { rooms: ROOMS.lobby, spandrel: 0.04 }).quad([L / 2 - 3, D, -2.4], [L / 2 + 3, D, -2.4], [L / 2 + 3, D + top, -2.4], [L / 2 - 3, D + top, -2.4], 0, 0, 5, 1)
    m.look({ col: 0x54585d, rough: 0.6 }); let p = arch(0), o = [0, D] as readonly [number, number]
    for (let i = 1; i <= N; i++) { const q = arch(i / N), e = (i === 1 ? [0, D + top] : i === N ? [L, D] : [lerp(0, L, (i - 1) / (N - 2)), D + top]) as readonly [number, number]; m.quad([p[0], p[1], -2.4], [q[0], q[1], -2.4], [q[0], q[1], 0.35], [p[0], p[1], 0.35]); m.quad([q[0], q[1], 0.35], [e[0], e[1], 0.35], [o[0], o[1], 0.35], [p[0], p[1], 0.35]); p = q; o = e }
    m.look(WHITE).box(L / 2, D + top - 0.05, 0.2, L + 0.3, 0.14, 0.5, ''); m.look({ col: 0xfff0d0, glow: 0.7 }).box(L / 2, D + 3.7, -1.2, 2.4, 0.05, 0.5, '')
  })
}

// ---- Tower 2: the long front
const FL = FRONT.L, STEP = FL / (FRONT.p.length - 1)
/** Lower end of the plain glass at s metres along the front: outside the two slanting white lines. Read in two aerial views: they meet roof and deck at these lengths. */
const LINES = [[26.4, 3.6], [160.6, 183.6]] as const
export const split = (s: number) => { let y = ROOF2; for (const [t, b] of LINES) { const k = (s - t) / (b - t); if (k > 0) y = Math.min(y, lerp(ROOF2, D, k)) } return Math.max(D, y) }
/** Strips of the mosaic, one pane wide and about four storeys tall. Shares counted on the photo of the front: 35 % pale, 38 % blue, 15 % grey, the rest violet. */
const TINT = [[0xa9bfc4, 0.5, 3], [0x557387, 0.72, 0], [0x2c4152, 0.72, 0], [0x4d5c7c, 0.74, 0]] as const
const pick = (i: number, g: number) => { const own = (j: number) => { const r = rnd(j * 7.3 + g * 31.7); return r < 0.36 ? 0 : r < 0.72 ? 1 : r < 0.87 ? 2 : 3 }, c = own(i); return c === 0 && own(i - 1) === 0 && i % 2 ? 1 : c }
/** The strips step up and down by a storey every few panes. */
const shift = (i: number) => Math.floor(rnd(Math.floor(i / 5) + 0.5) * 4)
export const BASE2 = [[79.9, 88.2, 4.2, 'lobby'], [92.9, 101.4, 4.2, 'lobby'], [149.5, 178.6, 3.4, 'dark']] as const
const holeAt = (s: number) => BASE2.find(b => s > b[0] && s < b[1])
export const mosaic = (k0: number, k1: number): Piece => (m, _c, near) => {
  const n = FRONT.p.length - 1, by = near ? 1 : 3, I0 = Math.round(n * k0), I1 = Math.round(n * k1)
  for (let c = 0; c < 4; c++) { m.glass(TINT[c][0], TINT[c][1], 0.42, 61, { spandrel: 0.22, frit: TINT[c][2], joints: near ? 1 : 3 })
    for (let i = I0; i < I1; i += by) { const j = Math.min(n, i + by), a = FRONT.p[i], b = FRONT.p[j], ya = split(FRONT.s[i]), yb = split(FRONT.s[j]), h = near ? holeAt((FRONT.s[i] + FRONT.s[j]) / 2) : undefined, y0 = h ? D + h[2] : D
      for (let g = 0; ; g++) { const f0 = g ? g * 4 - shift(i) : 0, f1 = (g + 1) * 4 - shift(i), l = Math.max(y0, D + f0 * FH), t = D + f1 * FH; if (l >= Math.max(ya, yb)) break; if (pick(i, g) === c && t > l) pane(m, a, b, l, Math.max(l, Math.min(t, ya)), l, Math.max(l, Math.min(t, yb)), i, j) } } }
  // plain glass outside the lines
  m.glass(...BLUE, 0.45, 61, { spandrel: 0.24, joints: near ? 1 : 2 }); for (let i = I0; i < I1; i += by) { const j = Math.min(n, i + by), ya = split(FRONT.s[i]), yb = split(FRONT.s[j]); if (ya < ROOF2 - 0.01 || yb < ROOF2 - 0.01) pane(m, FRONT.p[i], FRONT.p[j], ya, ROOF2, yb, ROOF2, i, j) }
}
export const fins2: Piece = (m, _c, near) => {
  if (!near) return; m.look(FIN); for (let i = 0; i < FRONT.p.length; i += 2) { const y = split(FRONT.s[i]); if (y > ROOF2 - 2) continue; const [nx, nz] = FRONT.n[i], q = Math.hypot(nx, nz); fin(m, FRONT.p[i][0], FRONT.p[i][1], nx / q, nz / q, y, ROOF2, 0.07, 0.2) }
  // small windows that stand open, as in the photo of June 2025; guess: which ones
  for (let k = 0; k < 22; k++) { const i = 4 + Math.floor(rnd(k + 90) * (FRONT.p.length - 8)), f = 2 + Math.floor(rnd(k + 140) * (N2 - 4)), a = FRONT.p[i], b = FRONT.p[i + 1], [nx, nz] = FRONT.n[i], y = D + f * FH + 1.9, q = 0.28
    m.look(DARK).quad([a[0] + nx * 0.03, y, a[1] + nz * 0.03], [b[0] + nx * 0.03, y, b[1] + nz * 0.03], [b[0] + nx * 0.03, y + 0.95, b[1] + nz * 0.03], [a[0] + nx * 0.03, y + 0.95, a[1] + nz * 0.03]); m.glass(...BLUE, 0, 5, { rooms: ROOMS.dark, joints: 2 }).quad([a[0] + nx * q, y, a[1] + nz * q], [b[0] + nx * q, y, b[1] + nz * q], [b[0] + nx * 0.05, y + 0.95, b[1] + nz * 0.05], [a[0] + nx * 0.05, y + 0.95, a[1] + nz * 0.05], 0, 0, 1, 1) }
}
/** The two slanting white lines over the front. Lit at night (guess: how brightly). */
export const lines2: Piece = (m, _c, near) => {
  m.look({ col: 0xeeeeec, rough: 0.45, glow: 0.3, age: 0.2 }); const w = 0.45, o = 0.22
  for (const [t, b] of LINES) { const n = near ? 16 : 5, at = (k: number) => { const s = lerp(t, b, k / n), p = stretch(FRONT, clamp(s, 0, FL - 0.01), FL)[0]; return { ...p, y: lerp(ROOF2, D + 0.4, k / n) } }, len = Math.hypot(b - t, ROOF2 - D), ds = w * (ROOF2 - D) / len, dy = w * (b - t) / len
    for (let k = 0; k < n; k++) { const p = at(k), q = at(k + 1), P = (c: typeof p, side: number, d: number) => [c.x + c.nx * d + c.nz * ds * side, c.y + dy * side, c.z + c.nz * d - c.nx * ds * side] as const // along the front lies (nz, -nx)
      m.quad(P(q, -1, o), P(q, 1, o), P(p, 1, o), P(p, -1, o)); if (near) { m.quad(P(q, 1, o), P(q, 1, 0), P(p, 1, 0), P(p, 1, o)); m.quad(P(q, -1, 0), P(q, -1, o), P(p, -1, o), P(p, -1, 0)) } } }
}
/** Lobby recesses, the picture board of the food court and the long dark opening at the foot of the front. */
export const base2: Piece = (m, _c, near) => {
  if (!near) return
  for (const [a, b, h, kind] of BASE2) { const [A, B] = chord(FRONT, Math.round(a / STEP) * STEP, Math.round(b / STEP) * STEP); on(m, A, B, L => { const z = kind === 'lobby' ? -2.4 : -1.6
    if (kind === 'lobby') m.glass(GLASS.clear[0], 0.16, 0.95, 71, { rooms: ROOMS.lobby, spandrel: 0.05 }); else m.glass(GLASS.black[0], 0.4, 0.3, 72, { rooms: ROOMS.shop, spandrel: 0.1 }); m.quad([0, D, z], [L, D, z], [L, D + h, z], [0, D + h, z], 0, 0, Math.round(L / 1.45), 1)
    m.look({ col: 0x4a4e54, rough: 0.6 }).quad([0, D, 0], [0, D, z], [0, D + h, z], [0, D + h, 0]).quad([L, D, z], [L, D, 0], [L, D + h, 0], [L, D + h, z]).quad([0, D + h, z], [L, D + h, z], [L, D + h, 0], [0, D + h, 0]).box(L / 2, D + h - 0.1, 0.6, L + 0.8, 0.32, 1.5, '')
    m.look({ col: 0xfff1d4, glow: 0.65 }); for (let x = 1.5; x < L; x += 3) m.box(x, D + h - 0.13, -0.6, 0.5, 0.04, 0.2, 't') }) }
  // food pictures, 12 m long; the dishes are invented
  { const [A, B] = chord(FRONT, 131.7, 143.8, 0.12); on(m, A, B, L => { m.look({ col: 0x2a211c, rough: 0.5, glow: 0.15 }).box(L / 2, D + 0.7, 0.05, L, 2.7, 0.1, 'n'); m.look(WHITE).box(L / 2, D + 0.6, 0.05, L + 0.2, 0.1, 0.16, '').box(L / 2, D + 3.4, 0.05, L + 0.2, 0.1, 0.16, '')
    const disc = (x: number, y: number, r: number, col: number, z: number) => { m.look({ col, rough: 0.6, glow: 0.2, age: 0 }); const N = 12, c = m.v(x, y, z, 0, 0, 1, 0, 0); let p = 0; for (let i = 0; i <= N; i++) { const t = i / N * Math.PI * 2, v = m.v(x + Math.cos(t) * r, y + Math.sin(t) * r * 0.85, z, 0, 0, 1, 0, 0); if (i) m.tri(c, p, v); p = v } }
    ;[[0xd9772b, 0xf0c04a], [0x9a3b22, 0xe9d8a8], [0xc9a24a, 0x5f8a34], [0xb5522a, 0xf2e6c8]].forEach((c, i) => { const x = L * (i + 0.5) / 4, y = D + 2.05; disc(x, y, 1.05, 0xe9e6de, 0.12); disc(x, y, 0.82, c[0], 0.135); disc(x - 0.25, y + 0.2, 0.3, c[1], 0.15); disc(x + 0.3, y - 0.15, 0.22, c[1], 0.15) }) }) }
  { const [A, B] = chord(FRONT, 145.2, 147.4, 0.1); on(m, A, B, L => { m.look(WHITE).box(L / 2, D, 0.02, L, 2.9, 0.12, 'nb'); m.look(DARK).box(L / 2, D, 0.1, 1, 2.2, 0.03, 'nb') }) }
}

// ---- Tower 2: ends and back
/** Storeys of the terraces on both ends, counted on the photo (south-west) and an aerial view (north-east): seven, three apart. */
const SLOTS2 = [21, 18, 15, 12, 9, 6, 3], IN2 = 1.05, UP2 = 3.4
interface End { l: Line; cols: readonly (readonly [number, number])[]; grey: readonly [number, number]; fins: number; seed: number }
const endLine = (a: P, b: P) => line(even([a, b], PANE)), snap = (l: Line, s: number) => { const t = l.L / (l.p.length - 1); return Math.round(s / t) * t }
const SW: End = { l: endLine(SC, REST[1]), cols: [[7.2, 20.2], [29, 42]], grey: [22.5, 27], fins: 1, seed: 65 }, NE: End = { l: endLine(REST[6], NC), cols: [[5.5, 17], [23, 36.5]], grey: [17.6, 22.2], fins: 2, seed: 67 }
const end = (e: End): Piece => (m, _c, near) => {
  const l = e.l, n = l.p.length - 1, cols = e.cols.map(([a, b]) => [snap(l, a), snap(l, b)] as const), g = e.grey.map(s => snap(l, s))
  if (!near) { m.glass(...BLUE, 0.45, e.seed, { spandrel: 0.24, joints: 2 }); pane(m, l.p[0], l.p[n], D, ROOF2, D, ROOF2, 0, n); for (const [a, b] of cols) for (const f of SLOTS2) { const [q, r] = [stretch(l, a, b)[0], stretch(l, b, b + 1)[0]], y = D + f * FH; m.look({ col: 0x20262e, rough: 0.6 }); Q(m, q, r, 0.12, y + IN2, 0.12, y + UP2); m.look(WHITE); Q(m, q, r, 0.14, y - 0.1, 0.14, y + IN2) } m.look({ col: 0x8d9196, rough: 0.7 }); const [q, r] = [stretch(l, g[0], g[1])[0], stretch(l, g[1], g[1] + 1)[0]]; Q(m, q, r, 0.14, D, 0.14, ROOF2); return }
  const inCol = (i: number) => cols.some(([a, b]) => l.s[i] >= a - 0.01 && l.s[i] < b - 0.01), inGrey = (i: number) => l.s[i] >= g[0] - 0.01 && l.s[i] < g[1] - 0.01
  m.glass(...BLUE, 0.45, e.seed, { spandrel: 0.24 })
  const run = (i0: number, i1: number, y0: number, y1: number) => pane(m, l.p[i0], l.p[i1], y0, y1, y0, y1, i0, i1)
  for (let i = 0; i < n;) { let j = i + 1; const t = inCol(i) ? 1 : inGrey(i) ? 2 : 0; while (j < n && (inCol(j) ? 1 : inGrey(j) ? 2 : 0) === t) j++; if (t === 1) { let y = D; for (const f of [...SLOTS2].reverse()) { run(i, j, y, D + f * FH); y = D + f * FH + UP2 } run(i, j, y, ROOF2) } else if (!t) run(i, j, D, ROOF2); i = j }
  m.look(FIN); for (let i = 0; i <= n; i += e.fins) { const p = l.p[i], [nx, nz] = l.n[i]; if (i < n && inGrey(i) && l.s[i] > g[0] + 0.1) continue
    if (i && inCol(i) && inCol(i - 1)) { let y = D; for (const f of [...SLOTS2].reverse()) { fin(m, p[0], p[1], nx, nz, y, D + f * FH - 0.12); y = D + f * FH + UP2 } fin(m, p[0], p[1], nx, nz, y, ROOF2) } else fin(m, p[0], p[1], nx, nz, D, ROOF2) }
  cols.forEach(([a, b], k) => { for (const f of SLOTS2) slot(m, l, a + 0.02, b - 0.02, D + f * FH + IN2, D + f * FH + UP2, { front: IN2, col: 0xd9dbdc, depth: 2, seed: e.seed + f + k }) })
  // grey strip of narrow windows between the terraces
  const [A, B] = [stretch(l, g[0], g[1])[0], stretch(l, g[1], g[1] + 1)[0]]; on(m, xz(A), xz(B), L => {
    m.look({ tex: TEX.acp_panel, col: 0x9b9fa4, rough: 0.5 }).quad([0, D, 0.05], [L, D, 0.05], [L, ROOF2, 0.05], [0, ROOF2, 0.05]); for (let f = 0; f < N2; f++) { m.glass(...NIGHT, 0.6, e.seed + 9, { spandrel: 0 }).quad([0.5, D + f * FH + 1, 0.07], [L - 0.5, D + f * FH + 1, 0.07], [L - 0.5, D + f * FH + 2.7, 0.07], [0.5, D + f * FH + 2.7, 0.07], 0, 0, 3, 1); m.look({ col: 0xb9bcc0, rough: 0.5 }).box(L / 2, D + f * FH + 0.9, 0.12, L, 0.1, 0.14, 'n') } })
}
export const swEnd = end(SW), neEnd = end(NE)
/** Concave south-east side and the two cut corners with their folded white balconies. */
export const back2: Piece = (m, _c, near) => {
  const R = REST; m.glass(...NIGHT, 0.42, 69, { spandrel: 0.22, joints: near ? 1 : 2 }); let u = 0; for (let i = 1; i < 6; i++) { const L = Math.hypot(R[i + 1][0] - R[i][0], R[i + 1][1] - R[i][1]), k = Math.round(L / PANE); pane(m, R[i], R[i + 1], D, ROOF2, D, ROOF2, u, u + k); u += k }
  for (const [A, B] of [[R[1], R[2]], [R[5], R[6]]] as const) on(m, A, B, L => { for (const f of SLOTS2) { const y = D + f * FH - 0.1, h = 1.25, pts: [number, number][] = [[-0.6, 0], [-0.6, 0.8], [L * 0.32, 1.9], [L * 0.55, 0.9], [L * 0.8, 2], [L + 0.6, 0.7], [L + 0.6, 0]], q = near ? pts : [pts[0], pts[2], pts[4], pts[6]]
    m.look({ col: 0x23272d, rough: 0.7 }).quad([0, y + h, 0.05], [L, y + h, 0.05], [L, y + 3.4, 0.05], [0, y + 3.4, 0.05]); m.look(WHITE); for (let i = 0; i + 1 < q.length; i++) { const a = q[i], b = q[i + 1]; m.quad([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]]); if (near) m.quad([b[0], y, b[1] - 0.14], [a[0], y, a[1] - 0.14], [a[0], y + h, a[1] - 0.14], [b[0], y + h, b[1] - 0.14]) }
    if (near) { for (let i = 1; i + 2 < q.length; i++) { const a = q[i], b = q[i + 1]; m.quad([a[0], y, 0], [b[0], y, 0], [b[0], y, b[1]], [a[0], y, a[1]]); m.quad([a[0], y + h, a[1]], [b[0], y + h, b[1]], [b[0], y + h, b[1] - 0.14], [a[0], y + h, a[1] - 0.14]) } } else m.quad([q[0][0], y + h, 0], [q[1][0], y + h, q[1][1]], [q[2][0], y + h, q[2][1]], [q[3][0], y + h, 0]) } })
}
/** Seen from outside, left to right, for the signs. */
export const SWEND = SW.l, NEEND = NE.l, NW1 = (() => { const [a, b] = side1('side', 3); return (a + b) / 2 })(), NE1 = side1('side', 2)[0]
