// One petrol station: concrete, kerbed islands with columns and dispensers, canopy, sales office, price board, air and water post. Drawn in world metres.
import type { Mesher, Look, V3 } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { letters, textWidth } from '../../build/letters'
import { BRAND, columns, FASCIA, ISLAND, islands, length, pumps, spot, stand, topOf, uv, wide, type P, type Station } from './stations'
/** Blocks of a kerb between two bends of the island. */
const STEP = 16, /** grid of public/world/height.bin */ CELL = 4
const PALE: Look = { col: 0xe4e6e4, rough: 0.55, age: 0.35 }, STEEL: Look = { col: 0xb9bdbf, rough: 0.4, metal: 0.5, age: 0.3 }
/** Surfaces the concrete may lie on: lanes, plots, soil; or, for a raised forecourt, only the island inside the lane loop. */
const FLAT = [2, 3, 4, 5, 12, 13, 14, 15, 16, 17], RAISED = [8]
/** Local frame of a station: x along the front, z towards the road, y in world metres. */
const inside = (m: Mesher, s: Station, f: () => void) => { m.push().move(s.x, 0, s.z).turn(s.f + 180); f(); m.pop() }
/** Concrete as a fan of rays from the middle, each cut where the main road, a footpath or a kerb begins. Three centimetres above the ground of the physics, so nobody sinks in. */
function slab(m: Mesher, ctx: Ctx, s: Station) {
  const g = ctx.ground, ok = s.median ? RAISED : FLAT, c = s.median ?? [s.x, s.z] as const, N = 20, S = s.slab ?? [30, 30, 30], fx = Math.sin(s.f * Math.PI / 180), fz = -Math.cos(s.f * Math.PI / 180)
  const y = (x: number, z: number) => g.base(x, z) + (s.median ? 0.2 : 0) + 0.028, reach: number[] = []
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a), v = dx * fx + dz * fz, u = Math.abs(dx * fz - dz * fx), far = Math.min(S[0] / Math.max(1e-6, u), (v > 0 ? S[1] : S[2]) / Math.max(1e-6, Math.abs(v)))
    let r = 0.25; while (r < far && ok.includes(g.surfaceAt(c[0] + dx * r, c[1] + dz * r))) r += 0.25; reach.push(Math.min(far, Math.max(0.3, r - 0.2)))
  }
  // Cut into the four-metre cells of the height grid, so that the sheet follows the ground exactly and nothing of the earth comes through.
  const ring = reach.map((r, i): P => [c[0] + Math.cos(i / N * Math.PI * 2) * r, c[1] + Math.sin(i / N * Math.PI * 2) * r]), X = ring.map(p => p[0]), Z = ring.map(p => p[1]), F = (m as unknown as { m: number[] }).m, B = m.b[0], from = B.nv
  m.look({ tex: TEX.concrete_road, col: 0xa7a39a, rough: 0.85, age: 0.75 })
  for (let i = Math.floor(Math.min(...X) / CELL); i * CELL < Math.max(...X); i++) for (let j = Math.floor(Math.min(...Z) / CELL); j * CELL < Math.max(...Z); j++) {
    let q: P[] = ring; for (const [k, at, side] of [[0, i * CELL, 1], [0, (i + 1) * CELL, -1], [1, j * CELL, 1], [1, (j + 1) * CELL, -1]] as const) q = cut(q, k, at, side); if (q.length > 2) m.cap(q, 0)
  }
  for (let v = from; v < B.nv; v++) B.pos[v * 3 + 1] += y(B.pos[v * 3] - F[9], B.pos[v * 3 + 2] - F[11])
}
/** The part of a ring on one side of a line along x or z. */
function cut(r: readonly P[], k: 0 | 1, at: number, side: 1 | -1): P[] {
  const o: P[] = [], d = (p: P) => (p[k] - at) * side, put = (p: P) => { const l = o[o.length - 1]; if (!l || Math.hypot(p[0] - l[0], p[1] - l[1]) > 0.02) o.push(p) }
  r.forEach((a, i) => { const b = r[(i + 1) % r.length], x = d(a), y = d(b); if (x >= 0) put(a); if (x >= 0 !== y >= 0) { const t = x / (x - y); put([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } }); if (o.length > 2 && Math.hypot(o[0][0] - o[o.length - 1][0], o[0][1] - o[o.length - 1][1]) < 0.02) o.pop(); return o
}
/** Box given along the canopy's long side (a) and across it (b). */
const box = (m: Mesher, s: Station, a: number, y: number, b: number, la: number, h: number, lb: number, skip = 'b') => { const [u, v] = uv(s, a, b), [w, d] = uv(s, la, lb); m.box(u, y, v, w, h, d, skip) }
function dispenser(m: Mesher, s: Station, a: number, b: number, y: number) {
  const B = BRAND[s.brand], [u, v] = uv(s, a, b); m.push().move(u, y, v); if (!wide(s)) m.turn(90)
  m.look({ ...PALE, age: 0.2 }).box(0, 0, 0, 0.95, 1.62, 0.52, 'bt'); m.look({ col: B.main, rough: 0.45, age: 0.2 }).box(0, 1.62, 0, 1.02, 0.34, 0.58)
  for (const k of [1, -1]) {
    const q = (x0: number, x1: number, y0: number, y1: number, z: number) => { const Z = z * k; m.quad([k * x0, y0, Z], [k * x1, y0, Z], [k * x1, y1, Z], [k * x0, y1, Z]) }
    m.look({ col: B.second, rough: 0.5, age: 0.3 }); q(-0.46, 0.46, 0.12, 0.72, 0.272); m.look({ col: 0x20302c, rough: 0.2, glow: 0.45 }); q(-0.36, 0.36, 1.02, 1.42, 0.272)
    // One hose on each side: out of the head, down in a bow and up again to its nozzle.
    m.look({ col: 0x17181a, rough: 0.6 }); const h: V3[] = [[k * 0.47, 1.5, k * 0.1], [k * 0.66, 0.45, k * 0.18], [k * 0.52, 0.98, k * 0.18]]; for (let i = 0; i < 2; i++) m.bar(h[i], h[i + 1], 0.022, 0.022, 3)
    m.look({ col: k > 0 ? 0x2d8a4a : 0x23262a, rough: 0.5 }).box(k * 0.53, 0.96, k * 0.18, 0.1, 0.26, 0.07, k > 0 ? 'btw' : 'bte')
  } m.pop()
}
function canopy(m: Mesher, s: Station, top: number, near: boolean) {
  const B = BRAND[s.brand], L = s.L, W = s.W, y = top - FASCIA
  m.look({ tex: near ? TEX.corrugated : 0, col: 0xa9aeb0, rough: 0.6, age: 0.7 }).quad([-L / 2, top - 0.06, W / 2], [L / 2, top - 0.06, W / 2], [L / 2, top - 0.06, -W / 2], [-L / 2, top - 0.06, -W / 2])
  m.look({ col: 0xe9ebea, rough: 0.6, age: 0.25, glow: 0.12 }).quad([-L / 2, y, -W / 2], [L / 2, y, -W / 2], [L / 2, y, W / 2], [-L / 2, y, W / 2])
  m.look({ col: B.main, rough: 0.4, age: 0.3, glow: 0.18 }).box(0, y + 0.24, 0, L, FASCIA - 0.24, W, 'tb'); m.look({ col: B.second, rough: 0.4, age: 0.3, glow: 0.12 }).box(0, y, 0, L, 0.24, W, 'tb')
  if (!near) return
  const long = Math.max(L, W), short = Math.min(L, W), n = Math.max(2, Math.round(long / 6)); m.look({ col: 0xfdfdf6, rough: 0.4, glow: 1, age: 0 })
  for (let i = 0; i < n; i++) for (const b of [-short / 3.2, short / 3.2]) { const [u, v] = uv(s, (i + 0.5) / n * long - long / 2, b), [w, d] = uv(s, 0.6, 0.28); m.quad([u - w, y - 0.012, v - d], [u + w, y - 0.012, v - d], [u + w, y - 0.012, v + d], [u - w, y - 0.012, v + d]) }
  m.look({ col: B.ink, rough: 0.4, glow: 0.6, age: 0.1 }); const h = 0.44, fit = (w: number) => textWidth(B.name, h) < w - 1.5 ? B.name : s.brand
  letters(m, fit(L), 0, y + 0.37, W / 2 + 0.012, h, 0); m.push().turn(90); letters(m, s.brand, 0, y + 0.37, L / 2 + 0.012, h, 0); m.pop() // the end that the traffic of the near carriageway sees; it drives on the left
}
function office(m: Mesher, s: Station, y: number, near: boolean) {
  const o = s.office!, B = BRAND[s.brand], W = o.w, D = o.d, H = 3.1, z = D / 2; m.push().move(o.u, y, o.v)
  m.look({ tex: near ? TEX.plaster_stained : 0, col: 0xdedbd0, rough: 0.85, age: 0.5 }).box(0, -1.4, 0, W, H + 1.4, D, 'bt'); m.look({ col: 0xc9c7bf, rough: 0.85, age: 0.6 }).box(0, H, 0, W + 0.5, 0.18, D + 0.5, '')
  if (near) {
    const q = (x0: number, x1: number, y0: number, y1: number, d: number) => m.quad([x0, y0, z + d], [x1, y0, z + d], [x1, y1, z + d], [x0, y1, z + d]), a = -W / 2 + 0.35, b = W / 2 - 0.35
    m.look({ col: 0x9aa0a2, rough: 0.4, metal: 0.4 }); q(a, b, 0.02, 2.35, 0.012); m.look({ col: 0x2a3a3e, rough: 0.12, metal: 0.2, glow: 0.4, age: 0.1 }); const n = Math.max(2, Math.round((b - a) / 1.5)), w = (b - a) / n
    for (let i = 0; i < n; i++) q(a + i * w + 0.05, a + (i + 1) * w - 0.05, i === n - 1 ? 0.06 : 0.55, 2.28, 0.026)
    m.look({ col: 0x9aa0a2, rough: 0.35, metal: 0.6 }).box(b - w * 0.8, 1, z + 0.05, 0.04, 0.4, 0.06, 'bn'); m.look({ col: B.main, rough: 0.45, glow: 0.3 }).box(0, 2.45, z + 0.07, W - 0.3, 0.52, 0.14, 'n'); m.look({ col: B.ink, rough: 0.4, glow: 0.6 }); letters(m, s.brand, 0, 2.55, z + 0.155, 0.32, 0)
  } m.pop()
}
/** Figures of a lamp board: seven bars each, one quad a bar. */
const BARS: Record<string, string> = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' }
function figures(m: Mesher, t: string, x: number, y: number, z: number, h: number) {
  const w = h * 0.5, b = h * 0.12, q = (a: number, c: number, d: number, e: number) => m.quad([a, c, z], [a + d, c, z], [a + d, c + e, z], [a, c + e, z])
  for (const c of t) { if (c === '.') { q(x, y, b * 1.2, b * 1.2); x += b * 2.4; continue } for (const k of BARS[c]) k === 'a' ? q(x + b, y + h - b, w - 2 * b, b) : k === 'g' ? q(x + b, y + (h - b) / 2, w - 2 * b, b) : k === 'd' ? q(x + b, y, w - 2 * b, b) : q(k === 'b' || k === 'c' ? x + w - b : x, k === 'b' || k === 'f' ? y + h / 2 + b * 0.6 : y + b, b, h / 2 - b * 1.6); x += w + b * 1.6 }
}
/** Price board on edge to the road; the prices only on the face that the traffic of the near carriageway sees. guess: the prices, from memory for Hyderabad in 2025, not looked up. */
function board(m: Mesher, s: Station, g: (x: number, z: number) => number, near: boolean) {
  const [x, z] = s.board!, B = BRAND[s.brand], y = g(x, z); m.push().move(x, y, z).turn(s.f + 270); m.look(STEEL).box(0, -0.4, 0, 1.5, 1.6, 0.16, 'bt'); m.look(PALE).box(0, 1.2, 0, 1.9, 2.7, 0.26, 't'); m.look({ col: B.main, rough: 0.45, glow: 0.35 }).box(0, 3.9, 0, 2.05, 1.05, 0.34, '')
  if (near) for (const k of [0, 180]) {
    m.push().turn(k).look({ col: B.ink, rough: 0.4, glow: 0.7 }); letters(m, s.brand, 0, 4.14, 0.182, 0.56, 0)
    if (!k) { m.look({ col: 0x16191c, rough: 0.35, glow: 0.05 }).quad([-0.84, 1.5, 0.142], [0.84, 1.5, 0.142], [0.84, 3.6, 0.142], [-0.84, 3.6, 0.142]); m.look({ col: 0xf1f1ea, rough: 0.4, glow: 0.6 }); letters(m, 'P', -0.6, 2.8, 0.154, 0.36, 0); letters(m, 'D', -0.6, 1.88, 0.154, 0.36, 0); m.look({ col: 0xf4a53a, rough: 0.4, glow: 1 }); figures(m, '107.46', -0.33, 2.8, 0.154, 0.36); figures(m, '95.70', -0.33, 1.88, 0.154, 0.36) } m.pop()
  } m.pop()
}
function air(m: Mesher, s: Station, g: (x: number, z: number) => number) {
  const [x, z] = s.air!; m.push().move(x, g(x, z), z).turn(s.f + 180); m.look({ col: 0xc8261e, rough: 0.5, age: 0.5 }).box(0, 0, 0, 0.5, 1.25, 0.34); m.look({ col: 0xf2f3f0, rough: 0.5, glow: 0.2 }).quad([-0.2, 0.85, 0.182], [0.2, 0.85, 0.182], [0.2, 1.12, 0.182], [-0.2, 1.12, 0.182])
  m.look({ col: 0x17181a, rough: 0.6 }).bar([0.27, 0.95, 0], [0.4, 0.25, 0.05], 0.022, 0.022, 3); m.look({ col: 0x1f2937, rough: 0.5 }); letters(m, 'AIR', 0, 0.92, 0.194, 0.13, 0)
  // Tap for water beside it.
  m.look(STEEL).box(-0.75, 0, 0, 0.09, 0.95, 0.09).box(-0.75, 0.78, 0.1, 0.05, 0.05, 0.12, 'nb'); m.pop()
}
export function station(m: Mesher, ctx: Ctx, s: Station, near: boolean) {
  const g = (x: number, z: number) => stand(ctx.ground, x, z), top = topOf(s, ctx.ground), B = BRAND[s.brand], here = (a: number, b: number) => g(...spot(s, ...uv(s, a, b))); if (near) slab(m, ctx, s)
  inside(m, s, () => {
    canopy(m, s, top, near)
    for (const c of columns(s)) { const y = here(c.a, c.b) - 0.3; m.look(PALE); box(m, s, c.a, y, c.b, 0.36, top - FASCIA - y, 0.36, 'bt'); if (near) { m.look({ col: B.main, rough: 0.5, age: 0.4 }); box(m, s, c.a, y + 0.45, c.b, 0.4, 1.15, 0.4) } }
    if (near) {
      for (const i of islands(s)) {
        // Kerb in yellow and black blocks of half a metre along both long sides (docs/research/street/street-kit.md); the island follows the slope of the ground.
        const L = length(s), n = Math.round(L / 0.5), h = ISLAND / 2, Y = (k: number) => here(i.a - L / 2 + L * k / n, i.b) + 0.16, q = (a: number, b: number, y: number): V3 => { const [u, v] = uv(s, i.a + a, i.b + b); return [u, y, v] }, flip = !wide(s), four = (p: V3, r: V3, t: V3, w: V3) => { if (flip) m.quad(w, t, r, p); else m.quad(p, r, t, w) }
        const strip = (k: number, e: number, h: number) => { const a0 = -L / 2 + L * k / n, a1 = -L / 2 + L * e / n; for (const c of [h, -h]) { const [x0, x1] = c > 0 ? [a0, a1] : [a1, a0], [y0, y1] = c > 0 ? [Y(k), Y(e)] : [Y(e), Y(k)]; four(q(x0, c, y0 - 0.45), q(x1, c, y1 - 0.45), q(x1, c, y1), q(x0, c, y0)) } }
        m.look({ col: 0xe8b820, rough: 0.7, age: 0.6 }); for (let k = 0; k < n; k += STEP) strip(k, Math.min(n, k + STEP), h); m.look({ col: 0x1f2022, rough: 0.7, age: 0.6 }); for (let k = 1; k < n; k += 2) strip(k, k + 1, h + 0.006)
        m.look({ col: 0xe8b820, rough: 0.7, age: 0.6 }); four(q(L / 2, h, Y(n) - 0.45), q(L / 2, -h, Y(n) - 0.45), q(L / 2, -h, Y(n)), q(L / 2, h, Y(n))); four(q(-L / 2, -h, Y(0) - 0.45), q(-L / 2, h, Y(0) - 0.45), q(-L / 2, h, Y(0)), q(-L / 2, -h, Y(0)))
        m.look({ tex: TEX.concrete, col: 0xb9b6ad, rough: 0.85, age: 0.6 }); for (let k = 0; k < n; k += STEP) { const e = Math.min(n, k + STEP), a0 = -L / 2 + L * k / n, a1 = -L / 2 + L * e / n; four(q(a0, h, Y(k)), q(a1, h, Y(e)), q(a1, -h, Y(e)), q(a0, -h, Y(k))) }
      }
      for (const p of pumps(s)) dispenser(m, s, p.a, p.b, here(p.a, p.b) + 0.15)
    }
    if (s.office) office(m, s, officeFloor(ctx, s), near)
  })
  if (s.board) board(m, s, g, near); if (near && s.air) air(m, s, g)
}
/** Floor of the office: level with the highest ground at its walls. */
export function officeFloor(ctx: Pick<Ctx, 'ground'>, s: Station) { const o = s.office!; let y = -1e9; for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) y = Math.max(y, stand(ctx.ground, ...spot(s, o.u + u * o.w / 2, o.v + v * o.d / 2))); return y + 0.05 }
