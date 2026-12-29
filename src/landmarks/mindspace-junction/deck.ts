import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { BRIDGE_N, COL, D, LANDING, LANDING_N, N, PLATFORM, rnd, runs, SAILS_S, type P, world, type Part, type Run, type Span, type St } from './site'
/** Decks of the skywalk: two overlapping steps of planks, plank soffit with downlights, fins, posts, rails, bow-tie sails. */
const H = D.half, LIP = 0.06, IN = H - D.lean
const pt = (a: St, b: St, t: number, side: number, o: number, y: number): V3 => { const k = side * o, u = 1 - t; return [a.x * u + b.x * t + k * (a.nx * u + b.nx * t), a.y * u + b.y * t + y, a.z * u + b.z * t + k * (a.nz * u + b.nz * t)] }
/** Upright (or leaning) face on one side of a bay, front outwards; uv in metres along the deck, so that joints run through. */
const face = (m: Mesher, a: St, b: St, s: Span, side: number, o0: number, y0: number, o1: number, y1: number, grain = false) => {
  const [t0, t1] = s, u0 = a.s + (b.s - a.s) * t0, u1 = a.s + (b.s - a.s) * t1, h = Math.hypot(y1 - y0, o1 - o0)
  // planks: the grain runs up, so u is the height and v runs along the deck
  if (grain) { const A = pt(a, b, side > 0 ? t0 : t1, side, o0, y0), B = pt(a, b, side > 0 ? t1 : t0, side, o0, y0), C = pt(a, b, side > 0 ? t1 : t0, side, o1, y1), E = pt(a, b, side > 0 ? t0 : t1, side, o1, y1); m.quad(B, C, E, A, 0, 0, h, u1 - u0); return }
  if (side > 0) m.quad(pt(a, b, t0, side, o0, y0), pt(a, b, t1, side, o0, y0), pt(a, b, t1, side, o1, y1), pt(a, b, t0, side, o1, y1), u0, 0, u1, h)
  else m.quad(pt(a, b, t1, side, o0, y0), pt(a, b, t0, side, o0, y0), pt(a, b, t0, side, o1, y1), pt(a, b, t1, side, o1, y1), u1, 0, u0, h)
}
const level = (m: Mesher, a: St, b: St, o: number, y: number, up: boolean) => up ? m.quad(pt(a, b, 0, 1, o, y), pt(a, b, 1, 1, o, y), pt(a, b, 1, -1, o, y), pt(a, b, 0, -1, o, y), a.s, 0, b.s, 2 * o) : m.quad(pt(a, b, 0, -1, o, y), pt(a, b, 1, -1, o, y), pt(a, b, 1, 1, o, y), pt(a, b, 0, 1, o, y), a.s, 0, b.s, 2 * o)
export const LOOKS = {
  clad: { tex: TEX.plywood, col: COL.clad, rough: 0.62, age: 0.35 }, low: { tex: TEX.plywood, col: COL.cladLow, rough: 0.62, age: 0.3 }, soffit: { tex: TEX.plywood, col: COL.soffit, rough: 0.7, age: 0.1 },
  steel: { col: COL.frame, rough: 0.45, metal: 0.5, age: 0.3 }, floor: { tex: TEX.footpath_tile, col: 0x8b8378, rough: 0.9 },
}
/** Joints between the planks: faint on the upper step and the soffit, none to be seen on the lower step (photo 28923). */
const joints = (m: Mesher, col: number = COL.joint) => m.look({ tex: PATTERN.bars, pitch: D.plank, fill: 0.07, col, rough: 0.9 }, BUCKET.CUT)
/** The body: planks, soffit, walkway, plank joints. */
export const body = (r: Run): Part => (m, _c, y) => {
  world(m, y); const n = r.st.length - 1, each = (f: (a: St, b: St, i: number) => void) => { for (let i = 0; i < n; i++) f(r.st[i], r.st[i + 1], i) }, sides = (f: (a: St, b: St, s: Span, side: number, i: number) => void) => each((a, b, i) => { for (const side of [-1, 1]) { const s = r.skin(i, side); if (s) f(a, b, s, side, i) } })
  m.look(LOOKS.clad); sides((a, b, s, k) => { face(m, a, b, s, k, H, -D.upper, H, 0, true); face(m, a, b, s, k, H, 0, H - 0.14, 0.001) })
  m.look(LOOKS.low); sides((a, b, s, k) => { face(m, a, b, s, k, IN, -D.edge, H - LIP, -D.upper, true); face(m, a, b, s, k, H - LIP, -D.upper + 0.001, H, -D.upper) })
  const own = (i: number) => r.closed || !!(r.edge(i, -1) || r.edge(i, 1)); m.look(LOOKS.soffit); each((a, b, i) => { if (own(i)) level(m, a, b, IN, -D.edge, false) }); m.look(LOOKS.floor); each((a, b) => level(m, a, b, H - 0.13, -0.1, true))
  joints(m); sides((a, b, s, k) => face(m, a, b, s, k, H + 0.012, -D.upper, H + 0.012, 0)); joints(m, 0x5a493d); const free = (i: number) => [-1, 1].every(k => { const e = r.edge(i, k); return !!e && e[1] - e[0] > 0.999 }); each((a, b, i) => { if (r.closed || free(i)) level(m, a, b, IN, -D.edge - 0.012, false) })
  m.pop()
}
/** Places of the round warm downlights in the soffit, every second bay: measured spacing 5 to 6 m. */
export const downlights = (list: readonly Run[]): V3[] => { const o: V3[] = []; for (const r of list) for (let i = 0; i < r.st.length - 1; i += 5 - i % 5 > 2 ? 2 : 1) if (r.closed || r.edge(i, -1) && r.edge(i, 1)) o.push(pt(r.st[i], r.st[i + 1], 0.5, 1, 0, -D.edge - 0.02)); return o }
export const lights = (list: readonly Run[]): Part => (m, _c, y) => {
  world(m, y); m.look({ col: 0xffdca4, glow: 1, rough: 0.5, age: 0 })
  for (const c of downlights(list)) { const ids = Array.from({ length: 5 }, (_, k) => m.v(c[0] + 0.13 * Math.cos(k * 1.2566), c[1], c[2] + 0.13 * Math.sin(k * 1.2566), 0, -1, 0, 0, 0)); for (let k = 1; k < 4; k++) m.tri(ids[0], ids[k], ids[k + 1]) }
  m.pop()
}
/** Close up: a round glass with a dark bronze ring under each lamp of the S ring. */
export const rims = (r: Run): Part => (m, _c, y) => {
  world(m, y); for (const c of downlights([r])) { const at = (a: number, e: number, u: number) => m.v(c[0] + e * Math.cos(a), c[1] - u, c[2] + e * Math.sin(a), 0, -1, 0, 0, 0), N = 11, A = (k: number) => k / N * 6.2832; m.look({ col: 0xffdca4, glow: 1, rough: 0.5, age: 0 }); const ids = Array.from({ length: N }, (_, k) => at(A(k), 0.125, 0.012)); for (let k = 1; k < N - 1; k++) m.tri(ids[0], ids[k], ids[k + 1]); m.look({ col: 0x3a302a, rough: 0.4, metal: 0.5, age: 0 }); for (let k = 0; k < N; k++) { const a = at(A(k), 0.115, 0.016), b = at(A(k + 1), 0.115, 0.016), d = at(A(k + 1), 0.16, 0.014), e = at(A(k), 0.16, 0.014); m.tri(a, e, d).tri(a, d, b) } }
  m.pop()
}
/** Flat fins one by one: 0.2 m apart, tops cut slanted, each turned a little. */
export const fins = (r: Run, only = 0): Part => (m, _c, y) => {
  world(m, y); m.look({ tex: PATTERN.bars, pitch: 1, fill: 1, col: COL.fin, rough: 0.5, metal: 0.1, age: 0.3 }, BUCKET.CUT)
  for (let i = 0; i < r.st.length - 1; i++) for (const side of only ? [only] : [-1, 1]) {
    const e = r.edge(i, side); if (!e) continue; const a = r.st[i], b = r.st[i + 1], L = b.s - a.s, n = Math.round(L / D.fins)
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n; if (t < e[0] || t > e[1]) continue
      const c = pt(a, b, t, side, H - 0.07, 0.03), g = rnd(i * 31 + k + side * 7), w = 0.075, turn = 0.35 + (g - 0.5) * 0.5, dx = (b.x - a.x) / L, dz = (b.z - a.z) / L, ox = side * a.nx, oz = side * a.nz, ex = (dx * Math.cos(turn) + ox * Math.sin(turn)) * w, ez = (dz * Math.cos(turn) + oz * Math.sin(turn)) * w, nx = -ez / w, nz = ex / w, hi = D.fin - 0.03
      const A = m.v(c[0] - ex, c[1], c[2] - ez, nx, 0, nz, 0, 0), B = m.v(c[0] + ex, c[1], c[2] + ez, nx, 0, nz, 0.1, 0), C = m.v(c[0] + ex, c[1] + hi, c[2] + ez, nx, 0, nz, 0.1, 1), E = m.v(c[0] - ex, c[1] + hi - 0.12, c[2] - ez, nx, 0, nz, 0, 1); m.tri(A, B, C).tri(A, C, E)
    }
  } m.pop()
}
/** The same railing as one ribbon with the bars cut out: for the legs. */
export const ribbon = (r: Run, only = 0): Part => (m, _c, y) => { world(m, y); m.look({ tex: PATTERN.bars, pitch: D.fins, fill: 0.68, col: COL.fin, rough: 0.5, metal: 0.1, age: 0.3 }, BUCKET.CUT); for (let i = 0; i < r.st.length - 1; i++) for (const side of only ? [only] : [-1, 1]) { const e = r.edge(i, side); if (e) face(m, r.st[i], r.st[i + 1], e, side, H - 0.07, 0, H - 0.07, D.fin) } m.pop() }
/** Away from the S ring the order of the colours is a guess in the manner of the ring; photo 28923 shows both on the E leg. */
const ORDER = [0, 1, 1, 1, 0, 0, 1, 1]
/** c lies within 1.5 cm of the straight line through a and b. */
const straight = (a: St, b: St, c: St) => { const L = Math.hypot(b.x - a.x, b.z - a.z), dx = (b.x - a.x) / L, dz = (b.z - a.z) / L, x = c.x - a.x, z = c.z - a.z, s = x * dx + z * dz; return Math.abs(x * dz - z * dx) < 0.015 && Math.abs(a.y + (b.y - a.y) * s / L - c.y) < 0.015 }
/** Posts on both sides, two thin rails, and two sails in each bay, pulled in at the sides and twisted. */
export const frame = (r: Run, from = 0, to = 1e9): Part => (m, _c, y) => {
  world(m, y); const n = Math.min(to, r.st.length - 1), P = H - 0.2; m.look(LOOKS.steel)
  const has = (i: number, side: number) => { if (r.closed) i = (i + r.st.length - 1) % (r.st.length - 1); if (i < 0 || i >= r.st.length - 1 || !r.roof(i)) return false; const e = r.edge(i, side); return !!e && e[1] - e[0] > 0.6 }
  for (let i = from; i < n; i++) { const a = r.st[i], b = r.st[i + 1], last = !r.closed && i === r.st.length - 2
    for (const side of [-1, 1]) { const me = has(i, side); if (me || has(i - 1, side)) m.bar(pt(a, b, 0, side, P, -0.1), pt(a, b, 0, side, P, D.frame), 0.055, 0.055, 3); if (last && me) m.bar(pt(a, b, 1, side, P, -0.1), pt(a, b, 1, side, P, D.frame), 0.055, 0.055, 3) }
  }
  // where the deck runs straight one rail spans many bays
  const long = (side: number, f: (a: St, b: St) => void) => { for (let i = from; i < n;) { if (!has(i, side)) { i++; continue } let j = i + 1; while (j < n && has(j, side) && !r.closed && straight(r.st[i], r.st[i + 1], r.st[j + 1])) j++; f(r.st[i], r.st[j]); i = j } }
  for (const side of [-1, 1]) long(side, (a, b) => m.bar(pt(a, b, 0, side, P, D.frame), pt(a, b, 1, side, P, D.frame), 0.045, 0.045, 3))
  m.look({ tex: PATTERN.bars, pitch: 1, fill: 1, col: COL.frame, rough: 0.45, metal: 0.4 }, BUCKET.CUT); for (const side of [-1, 1]) long(side, (a, b) => face(m, a, b, [0, 1], side, P + 0.02, D.frame - D.rail2 - 0.03, P - 0.02, D.frame - D.rail2 + 0.03))
  for (const red of [0, 1]) { m.look({ tex: PATTERN.bars, pitch: 1, fill: 1, col: red ? COL.red : COL.brown, rough: 0.85, age: 0.3, glow: 0 }, BUCKET.CUT)
    for (let i = from; i < n; i++) if (r.roof(i) && (has(i, -1) || has(i, 1))) for (const k of [0, 1]) if ((r.id === 'ringS' ? +(SAILS_S[i][k] === 'R') : ORDER[(i * 2 + k) % 8]) === red) sail(m, r.st[i], r.st[i + 1], k * 0.5 + 0.02, k * 0.5 + 0.48, -1, P, r.closed ? 4 : 2) }
  m.pop()
}
/** Four corners at the rails; the two long edges run in towards each other; corners one high, one low. */
function sail(m: Mesher, a: St, b: St, t0: number, t1: number, tw: number, w: number, N: number) {
  const ids: number[][] = [], c = (t0 + t1) / 2, h = (t1 - t0) / 2, len = b.s - a.s, up = 0.18
  for (let i = 0; i <= N; i++) { const q = i / N * 2 - 1, pull = 0.5 + 0.5 * q * q, row: V3[] = [-1, 1].map(e => pt(a, b, c + e * h * pull, q < 0 ? -1 : 1, Math.abs(q) * w, D.frame - 0.18 - 0.08 * (1 - q * q) + e * q * tw * up)); const A = row[0], B = row[1], e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], x = a.nx, z = a.nz, sl = tw * up / w * (q || 0) * 0, nx = e[1] * z - e[2] * sl, ny = e[2] * x - e[0] * z, nz = e[0] * sl - e[1] * x, l = Math.sign(ny) * Math.hypot(nx, ny, nz) || 1; ids.push(row.map((p, k) => m.v(p[0], p[1], p[2], nx / l, ny / l, nz / l, q * w, k * h * 2 * len))) }
  for (let i = 0; i < N; i++) m.tri(ids[i][0], ids[i + 1][0], ids[i + 1][1]).tri(ids[i][0], ids[i + 1][1], ids[i][1])
}
/** A flat deck beside the ring: soffit, edge planks, light grey railing of upright bars (photo 94522). `edges`: the sides that are free, `rail` those of them with a railing. */
export const slab = (poly: readonly P[], edges: readonly number[], rail: readonly number[], top = 36.9, roof = 0): Part => (m, _c, y) => {
  world(m, y)
  m.look(LOOKS.soffit).cap(poly, top - D.edge + 0.012, false); m.look(LOOKS.floor).cap(poly, top - 0.104)
  for (const i of edges) { const p = poly[i], q = poly[(i + 1) % poly.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L, a: St = { x: p[0], z: p[1], y: top, nx: -dz, nz: dx, s: 0 }, b: St = { ...a, x: q[0], z: q[1], s: L }, s: Span = [0, 1]
    m.look(LOOKS.low); face(m, a, b, s, -1, 0, -D.edge, 0, 0); m.look({ tex: PATTERN.bars, pitch: 0.9, fill: 0.07, col: COL.joint, rough: 0.9 }, BUCKET.CUT); face(m, a, b, s, -1, 0.012, -D.edge, 0.012, 0)
    if (rail.includes(i)) { m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.22, col: 0xb9bcba, rough: 0.5, metal: 0.3 }, BUCKET.CUT); face(m, a, b, s, -1, -0.1, 0, -0.1, 1.15); m.look({ col: 0xb9bcba, rough: 0.5, metal: 0.3 }); m.bar(pt(a, b, 0, -1, -0.1, 1.15), pt(a, b, 1, -1, -0.1, 1.15), 0.035, 0.035, 5) } }
  if (roof) { const e = 0.14; m.look({ col: 0x85888a, rough: 0.6, metal: 0.3 }).cap(poly, top + roof + e); m.look({ col: 0x5c5f61, rough: 0.7 }).cap(poly, top + roof, false); for (const i of edges) { const p = poly[i], q = poly[(i + 1) % poly.length]; m.quad([q[0], top + roof, q[1]], [p[0], top + roof, p[1]], [p[0], top + roof + e, p[1]], [q[0], top + roof + e, q[1]]) } m.look({ col: 0x4a4c4e, rough: 0.5, metal: 0.4 }); for (const p of poly) m.bar([p[0], top, p[1]], [p[0], top + roof, p[1]], 0.045, 0.045, 3) }
  m.pop()
}
export const landingN = slab(LANDING_N, [0, 1, 2, 3], [1, 3], N.top), bridgeN = slab(BRIDGE_N, [0, 1, 3, 4], [0, 1, 3, 4], N.top, 2.75)
export const platform = slab(PLATFORM, [0, 1, 2], [0, 1]), landing = slab(LANDING, [1, 2, 3, 4], [3])
/** The far shape: body as a box of three faces every fourth or fifth bay, one sheet of fins, sails as plain patches. */
export const farDeck = (m: Mesher, y: number) => {
  world(m, y)
  for (const r of runs()) {
    const step = r.closed ? 4 : 5, st = r.st.filter((_, i) => i % step === 0 && r.st.length - 1 - i > 1 || i === r.st.length - 1), pairs = st.slice(1).map((b, i) => [st[i], b] as const), full: Span = [0, 1]
    m.look({ col: COL.clad, rough: 0.7 }); for (const [a, b] of pairs) { face(m, a, b, full, 1, IN, -D.edge, H, 0); face(m, a, b, full, -1, IN, -D.edge, H, 0) } m.look({ col: COL.soffit, rough: 0.8 }); for (const [a, b] of pairs) level(m, a, b, IN, -D.edge, false)
    m.look({ tex: PATTERN.bars, pitch: D.fins, fill: 0.5, col: COL.fin }, BUCKET.CUT); for (const [a, b] of pairs) for (const k of [-1, 1]) face(m, a, b, full, k, H - 0.07, 0, H - 0.07, D.fin)
    pairs.forEach(([a, b], i) => { if (!r.roof(Math.min(r.st.length - 2, i * step + 1))) return; m.look({ tex: PATTERN.bars, pitch: 1.8, fill: 0.7, col: i % 3 === 1 ? COL.brown : COL.red, rough: 0.85 }, BUCKET.CUT); level(m, a, b, H - 0.3, D.frame - 0.2, true) })
  } m.pop()
}
