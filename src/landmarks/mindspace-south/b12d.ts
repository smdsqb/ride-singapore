// Building 12D: blue glass, two corner stacks of white balcony slabs, a tall silver fin with the tenants' names between two bays of polygon lattice.
// measured: roof 92.2, parapet 94, plant to 99.5 (ICESat-2); storeys, fin and names from photos 73354 and 45520; E and SE sides from the aerial of 21 Aug 2026.
// The lean of the fin in the pictures is perspective: solved, its edges are upright.
import { detail } from '../mindspace/late'
import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { curtain, face, on, plant, punched, rnd, roof, shelf, sides, spot, type P, type Side } from '../mindspace/kit'
import { B12D, G, type Draw } from './site'
import { boxOn, C, oval, plaster, sign, sunk, tilted, volume, white } from './own'
const FH = 4.36, LOW = 49.6, TOP = 93.2, SOF = 27, GL = 0x3c8496, LINE = 0xb4c4cf
const set = (ctx: Ctx) => { const S = sides(B12D); return { g: G(ctx), S, F: S[0], E: S[1], SE: S[2], NE: S[3], NW: S[4], W: S[5] } }
const XW = 11.2, XE = 41.6, WL = 15.4, EL = 9.5, D = 3.6 // widths of the two stacks on the S front, on the W wall and on the E wall; depth of the balconies
const glass = (m: Mesher, near: boolean, s: Side, a: number, b: number, seed: number, z = 0) => { curtain(m, near, s, SOF, 5, (LOW - SOF) / 5, { tint: GL, mirror: 0.42, lit: 0.45, seed, bay: 1.5, caps: LINE, spandrel: 0.24, z }, 0, s.L); curtain(m, near, s, LOW, 10, FH, { tint: GL, mirror: 0.42, lit: 0.45, seed: seed + 1, bay: 1.5, caps: LINE, spandrel: 0.24, z }, a, b) }
/** Panes tilted open here and there, as on every photo. */
const open = (m: Mesher, s: Side, at: readonly (readonly [number, number])[]) => on(m, s.A, s.B, () => { for (const [x, k] of at) tilted(m, x, LOW + k * FH + 1.6, 0, 1.35, 1.7, GL) })
const walls: Draw = (m, ctx, near) => {
  const { W, E, NE, NW, SE } = set(ctx); on(m, W.A, W.B, () => glass(m, near, W, 0, W.L - WL, 201)); on(m, E.A, E.B, () => glass(m, near, E, EL, E.L, 203)); on(m, NW.A, NW.B, () => glass(m, near, NW, 0, NW.L, 205)) // guess: NW and most of NE copy the W wall
  on(m, NE.A, NE.B, () => { glass(m, near, NE, 11, NE.L, 207); punched(m, near, NE, LOW, 10, { fh: FH, at: [2.4, 4.6, 7.2, 9.2], w: 1.1, h: 1.5, sill: 1.4, deep: 0.35, col: C.white, seed: 209, glass: 0x2b3f55 }, 0, 11) })
  // SE wall: glass up to the ninth storey, then four storeys of long balconies and an open garden floor under the roof frame.
  on(m, SE.A, SE.B, () => { const L = SE.L, k5 = TOP - 5 * FH; curtain(m, near, SE, SOF, 5, (LOW - SOF) / 5, { tint: GL, mirror: 0.42, lit: 0.45, seed: 211, bay: 1.5, caps: LINE, spandrel: 0.24 }); curtain(m, near, SE, LOW, 5, FH, { tint: GL, mirror: 0.42, lit: 0.45, seed: 212, bay: 1.5, caps: LINE, spandrel: 0.24 })
    m.glass(C.deep, 0.6, 0.45, 213, { rooms: ROOMS.office, joints: 2 }); face(m, 0, L, k5, TOP - FH, -2.8, 0, 0, 18, 4); m.look({ col: C.white, rough: 0.5, age: 0.3 }); for (let k = 0; k < 5; k++) { const y = k5 + k * FH; face(m, 0, L, y - 0.35, y + (k === 4 ? 0.9 : 0.75), 0.03); if (near) { m.look({ col: 0xcfc6b8, rough: 0.7 }); shelf(m, [0, L], [0, L], y - 0.35, 0, -2.8, false); m.look({ col: C.white, rough: 0.5, age: 0.3 }); shelf(m, [0, L], [0, L], y, 0, -2.8, true) } }
    m.look({ col: 0x3f5a34, rough: 1, age: 0 }); face(m, 0.4, L - 0.4, TOP - FH + 0.4, TOP - 1.6, -2.4); if (near) { m.look({ col: C.white, rough: 0.5 }); for (let i = 0; i <= 4; i++) m.box(0.25 + (L - 0.5) * i / 4, TOP - FH, -0.25, 0.3, FH - 0.6, 0.3, 'tb') } m.look({ col: C.white, rough: 0.5 }); face(m, 0, L, TOP - 0.7, TOP + 0.4, 0) })
  roof(m, near, B12D, TOP + 0.6, { cope: 0xc6ccd2 }); if (near) { open(m, W, [[12, 1], [25, 5], [40, 3], [52, 0], [57, 0], [61, 1], [66, 2], [70, 6]]); open(m, E, [[22, 2], [30, 6], [47, 4], [60, 7]]) }
  // photo 45520: a band of grey panels, 0.9 m high, under the lowest glass, joints every 1.5 m; the soffit starts behind it.
  if (near) for (const s of [W, E, SE, NE, NW, sides(B12D)[0]]) on(m, s.A, s.B, l => { m.look({ tex: TEX.acp_panel, col: 0x8f929b, rough: 0.45, metal: 0.3, age: 0.2 }); for (const [a, b] of s.i ? [[-0.08, l + 0.08]] : [[-0.08, XW], [XE, l + 0.08]]) { face(m, a, b, SOF - 0.02, SOF + 0.9, 0.08); m.look({ col: 0x5b5e66, rough: 0.6 }); shelf(m, [a, b], [a, b], SOF - 0.02, 0.08, -0.02, false); m.look({ tex: TEX.acp_panel, col: 0x8f929b, rough: 0.45, metal: 0.3, age: 0.2 }) } })
  const c = spot(W.A, W.B, 46, -20); plant(m, near, c[0], c[1], W.face, 34, 14, TOP - (near ? 0.5 : 0), 5.4, 21)
}
/** Corner stack: ten open balconies on white slabs with glass rails, glass box below. `mirror` false = SW corner. */
const stack = (east: boolean): Draw => (m, ctx, near) => {
  const { F, W, E } = set(ctx), o = 0.55, L = F.L, side = east ? E : W, a = east ? XE : 0, b = east ? L : XW, sl = east ? EL : side.L - WL
  const cor = spot(F.A, F.B, east ? L + o : -o, o), inn = spot(F.A, F.B, east ? L - D : D, -D), f = (z: number) => spot(F.A, F.B, east ? XE : XW, z), w = (z: number) => spot(side.A, side.B, sl, z)
  on(m, F.A, F.B, () => curtain(m, near, F, SOF, 5, (LOW - SOF) / 5, { tint: GL, mirror: 0.42, lit: 0.45, seed: east ? 215 : 216, bay: 1.5, caps: LINE, spandrel: 0.24 }, east ? XE : 0, east ? L : XW)); void a; void b
  // Glass behind the balconies: along the side wall, along the front, and the two short returns.
  const run: [P, P][] = east ? [[f(0), f(-D)], [f(-D), inn], [inn, w(-D)], [w(-D), w(0)]] : [[w(0), w(-D)], [w(-D), inn], [inn, f(-D)], [f(-D), f(0)]]
  for (const [p, q] of run) on(m, p, q, l => { m.glass(0x2f6470, 0.4, 0.5, east ? 217 : 218, { rooms: ROOMS.office, joints: 2, spandrel: 0.1 }); face(m, 0, l, LOW, TOP, 0, 0, 0, Math.max(1, Math.round(l / 1.5)), 10) })
  const poly = [w(o), cor, f(o), f(-D), inn, w(-D)], edges: [P, P][] = east ? [[f(o), cor], [cor, w(o)]] : [[w(o), cor], [cor, f(o)]]
  for (let k = 0; k <= 10; k++) { const y = LOW + k * FH, t = k === 10 ? 1.5 : 0.95; if (!near) { m.look({ col: C.white, rough: 0.5 }); for (const [p, q] of edges) on(m, p, q, l => face(m, 0, l, y - t, y, 0)); if (k === 10) m.cap(poly, y); continue }
    m.look({ tex: TEX.acp_panel, col: 0xc6ccd4, rough: 0.4, metal: 0.2, age: 0.25 }).prism(poly, y - t, y, k < 3 || k === 10); m.look({ tex: TEX.acp_panel, col: k % 5 === 2 ? 0xc3cbc6 : 0xd5d9da, rough: 0.6, age: 0.2, glow: 0.04 }).cap(poly, y - t, false); if (k === 10) continue
    for (const [p, q] of edges) on(m, p, q, l => { m.glass(0xcfe3df, 0.25, 0, 2, { rooms: ROOMS.empty, joints: 1, spandrel: 0 }); face(m, 0.2, l - 0.2, y + 0.05, y + 1.05, -0.25, 0, 0, Math.round(l / 1.4), 1); m.quad([l - 0.2, y + 0.05, -0.27], [0.2, y + 0.05, -0.27], [0.2, y + 1.05, -0.27], [l - 0.2, y + 1.05, -0.27], 0, 0, Math.round(l / 1.4), 1); m.look({ col: 0xb9bfc4, rough: 0.35, metal: 0.8 }).box(l / 2, y + 1.05, -0.26, l - 0.4, 0.05, 0.07, '') }) }
}
/** Net of thin strips: a slightly shaken honeycomb, cut to the rectangle (photo 73354). */
function net(m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, w: number, seed: number) {
  const nx = Math.round((x1 - x0) / 0.8), ny = Math.round((y1 - y0) / 1.25), P = (i: number, r: number): [number, number] => { const e = (i === 0 || i === nx) ? 0 : 0.2, f = r === 0 || r === ny ? 0 : 0.2, up = r === 0 || r === ny ? 0 : (i + r) % 2 ? -0.17 : 0.17; return [x0 + (x1 - x0) * (i + e * (rnd(i * 13.7 + r * 91.3 + seed) * 2 - 1)) / nx, y0 + (y1 - y0) * (r + up + f * (rnd(i * 57.1 + r * 17.9 + seed) * 2 - 1)) / ny] }
  const high: [[number, number], [number, number]][] = [], strip = (m: Mesher, a: [number, number], b: [number, number]) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ex = dx / l * w * 0.4, ey = dy / l * w * 0.4, px = -dy / l * w / 2, py = dx / l * w / 2; m.quad([a[0] - ex - px, a[1] - ey - py, z], [b[0] + ex - px, b[1] + ey - py, z], [b[0] + ex + px, b[1] + ey + py, z], [a[0] - ex + px, a[1] - ey + py, z]) }
  const bar = (a: [number, number], b: [number, number]) => { if (Math.min(a[1], b[1]) > 62) high.push([a, b]); else strip(m, a, b) }
  for (let r = 0; r <= ny; r++) for (let i = 0; i <= nx; i++) { const p = P(i, r); if (i < nx) bar(p, P(i + 1, r)); if (r < ny && (i + r) % 2 === 0) bar(p, P(i, r + 1)) }
  detail(m, m => { m.look({ col: 0xc3c7ca, rough: 0.55, metal: 0.2, age: 0.35 }); for (const [a, b] of high) strip(m, a, b) }) // 30 m and more above the road
}
/** One of the two lattice bays beside the fin. */
const lattice = (east: boolean): Draw => (m, ctx, near) => {
  const { F, g } = set(ctx), y1 = TOP + 0.6; on(m, F.A, F.B, () => { const [a, b, s] = east ? [34.4, XE, 47] as const : [XW, 17.2, 31] as const; const p = spot(F.A, F.B, (a + b) / 2, 1), y0 = g(p[0], p[1]) - 0.3
    m.look({ col: near ? 0x55565a : 0x7e7f82, rough: 0.95, age: 0.1 }); face(m, a, b, y0 - 1.2, y1, near ? -1.3 : 0); if (!near) return
    m.look({ tex: TEX.concrete, col: 0x7f8084, rough: 0.9 }); for (let k = -5; k < 10; k++) m.box((a + b) / 2, LOW + k * FH - 0.5, -0.9, b - a, 0.5, 0.7, 'new'); { const p = a + 0.012, q = b - 0.012; m.quad([p, y0, 0], [p, y0, -1.3], [p, y1, -1.3], [p, y1, 0]).quad([q, y0, -1.3], [q, y0, 0], [q, y1, 0], [q, y1, -1.3]) }
    m.look({ tex: PATTERN.holes, pitch: 0.09, fill: 0.5, col: 0x737477, rough: 0.6, metal: 0.4 }, BUCKET.CUT); face(m, a, b, y0, y1, -0.05); m.look({ tex: PATTERN.mesh, pitch: 1.05, fill: 0.045, col: 0xa9adb0, rough: 0.55, metal: 0.2 }, BUCKET.CUT); face(m, a, b, y0, y1, 0.03); m.look({ col: 0xc3c7ca, rough: 0.55, metal: 0.2, age: 0.35 }); net(m, a, b, y0, y1, 0.06, 0.07, s); for (const x of [a, b]) m.box(x, y0, 0, 0.16, y1 - y0, 0.2, 'nbt') })
}
const fin: Draw = (m, ctx, near) => {
  const { F, g } = set(ctx), a = 17.2, b = 34.4, w = { ...white(near), col: 0xb7c3d4, metal: 0.35, rough: 0.35 }, lo = Math.min(g(...spot(F.A, F.B, a, 2)), g(...spot(F.A, F.B, b, 2))) - 1.5, hi = 96.8, ring = boxOn(F, a, b, 1.5, -2.5), side = (s: Side) => { m.look(w); face(m, 0, s.L, lo, hi) }
  volume(m, near, ring, hi, { 0: s => sunk(m, near, 0, s.L, lo, hi, 6.8, 8.6, 28, 92.4, 0.35, w, z => { m.glass(0x215a6c, 0.45, 0.35, 219, { joints: 2, spandrel: 0.15 }); face(m, 6.8, 8.6, 28, 92.4, z, 0, 0, 1, 15) }), 1: side, 2: side, 3: side }, { drop: 0.4, cope: 0xd9dee6 })
  on(m, ring[0], ring[1], () => { if (near) for (const k of [1, 3, 5, 6, 9, 11]) tilted(m, 7.7, 29.5 + k * 4.293, -0.33, 1.6, 1.5, 0x1f4a5e) })
}
const names: Draw = (m, ctx, near) => {
  const { F } = set(ctx); on(m, spot(F.A, F.B, 17.2, 1.5), spot(F.A, F.B, 34.4, 1.5), () => {
    // Names from the top down, middles and heights as solved. The second line, a small red name, cannot be read in any photo and is left out.
    const T: [string, number, number, number, number, number, number][] = [['tanla', 14.5, 90.2, 1.8, 0x1c1e22, 4.6, 0.17], ['IBM', 13.3, 76.3, 2.5, 0x3e444c, 7.2, 0.21], ['Model', 12.3, 68.6, 1.7, 0x173a63, 5.2, 0.12], ['N', 16.45, 68.6, 1.8, 0x0f6fc0, 1.1, 0.27], ['keyloop', 13.2, 64.6, 1.75, 0x16365c, 7.2, 0.19], ['LTIMindtree', 14.1, 60.4, 1.15, 0x142c50, 5.7, 0.21], ['vitech', 12.6, 55.7, 2.2, 0x16396e, 6.3, 0.18], ['thryve', 13.9, 51.7, 1.35, 0x173f72, 3.5, 0.21]]
    for (const [t, x, y, h, c, wide, weight] of T) sign(m, near, t, x, y, 0.03, h, c, { weight, wide, gap: t === 'IBM' ? 0.4 : undefined, depth: t === 'LTIMindtree' ? 0 : undefined })
    // The marks beside four of the names are trade marks: only their places, sizes and colours are kept, as plain discs and a square.
    if (near) { m.look({ col: 0x1c1e22, rough: 0.5, glow: 0.3 }).box(10.4, 90.3, 0.1, 1.5, 1.6, 0.2, 'nb'); oval(m, 10.2, 60.95, 0.02, 1.6, 1.6, 0x142c50, 0x142c50); oval(m, 10.9, 52.5, 0.02, 1.9, 1.9, 0x2f7d3c, 0x2f7d3c); m.look({ col: 0x5f9e33, rough: 0.5, glow: 0.3 }).quad([16.1, 55.8, 0.1], [16.6, 56.2, 0.1], [16.8, 58, 0.1], [16.2, 57.3, 0.1]) }
    if (near) oval(m, 13.6, 48.2, 0.02, 4.8, 2.1, 0x1b3580); sign(m, near, 'Carrier', 13.6, 47.8, 0.2, 1, 0xffffff, { depth: 0, wide: 3.7, weight: 0.18 })
    const board = (x: number, y: number, W: number, H: number) => { m.look({ col: 0xeff2f5, rough: 0.5, age: 0.15 }); if (near) m.box(x, y, 0.12, W, H, 0.24, 'n'); else face(m, x - W / 2, x + W / 2, y, y + H, 0.1) }
    board(15.05, 43, 4.1, 2.3); sign(m, near, 'Schneider', 15, 44.15, 0.25, 0.85, 0x0f6a3a, { depth: 0, wide: 3.7, weight: 0.22 }); sign(m, near, 'Electric', 15.75, 43.35, 0.25, 0.5, 0x1a5a3c, { depth: 0, wide: 2, weight: 0.2 }); board(13.4, 35.9, 5.9, 5); sign(m, near, 'wipro', 13.4, 38, 0.25, 1.5, 0x33363c, { depth: 0.06, weight: 0.17, fit: 5 }) })
}
/** Set-back ground floor behind round silver columns, lower decks where the ground falls to the N, the sign on the roof. */
const foot: Draw = (m, ctx, near) => {
  const { g, S, F, E } = set(ctx); if (near) m.look({ tex: TEX.acp_panel, col: 0xc7ccd1, rough: 0.4, metal: 0.4, glow: 0.05 }).cap(B12D, SOF, false)
  if (!near) { m.look({ col: 0x3a4247, rough: 0.8 }); for (const s of S) on(m, s.A, s.B, l => face(m, 0, l, Math.min(g(...s.A), g(...s.B)) - 1.5, SOF, -0.1)) } else for (const s of S) on(m, s.A, s.B, () => { const n = Math.max(1, Math.round(s.L / 8.4)), G0 = (x: number) => { const p = spot(s.A, s.B, x, 1); return g(p[0], p[1]) }; for (let i = 0; i < n; i++) { const a = s.L * i / n, b = s.L * (i + 1) / n, y = Math.min(G0(a), G0(b)); if (s.i === 0 && a > XW - 6 && b < XE + 6) continue
      if (SOF - y < (s.i === 5 ? 10.5 : 7.5)) { m.glass(0x30434c, 0.35, 0.95, 221, { rooms: ROOMS.lobby, joints: 2, spandrel: 0.06 }); face(m, a, b, y - 0.5, SOF, near ? -3.2 : -0.1, 0, 0, 5, 1) } else { /* open parking floors, the same levels all round the building; the sloping ground meets them as it comes */ m.look({ col: 0x2b2d30, rough: 0.95, age: 0 }); face(m, a, b, y - 1.5, SOF, near ? -2.6 : -0.1); m.look(plaster(near, 0xb7bcbf)); m.quad([a, y - 1.5, 0], [b, y - 1.5, 0], [b, G0(b) + 0.45, 0], [a, G0(a) + 0.45, 0]); for (let Y = SOF - 3.62; Y + 0.9 > y; Y -= 3.62) { face(m, a, b, Y - 0.2, Y + 1.05, 0); if (near) { shelf(m, [a, b], [a, b], Y - 0.2, 0, -2.6, false); if (Y > y + 1) shelf(m, [a, b], [a, b], Y + 1.05, 0, -0.15, true); if (i === 0 || i === n - 1) m.quad([b, Y - 0.2, -0.15], [a, Y - 0.2, -0.15], [a, Y + 1.05, -0.15], [b, Y + 1.05, -0.15]) /* seen from inside across the corner */ } } } }
    if (near && s.i === 0) { /* lobby glass goes on to the lattice bays, which close with a return */ const w = s.L / n, l = Math.ceil((XW - 6) / w) * w, r = Math.floor((XE + 6) / w) * w; m.glass(0x30434c, 0.35, 0.95, 221, { rooms: ROOMS.lobby, joints: 2, spandrel: 0.06 }); for (const [a, b] of [[l, XW], [XE, r]] as const) face(m, a, b, Math.min(G0(a), G0(b)) - 0.5, SOF, -3.2, 0, 0, 3, 1); m.look({ tex: TEX.concrete, col: 0x7f8084, rough: 0.9 }); m.quad([XW - 0.02, G0(XW) - 0.5, -3.2], [XW - 0.02, G0(XW) - 0.5, 0], [XW - 0.02, SOF, 0], [XW - 0.02, SOF, -3.2]).quad([XE + 0.02, G0(XE) - 0.5, 0], [XE + 0.02, G0(XE) - 0.5, -3.2], [XE + 0.02, SOF, -3.2], [XE + 0.02, SOF, 0]) }
    if (near) { m.look({ tex: TEX.acp_panel, col: 0xaeb4ba, rough: 0.35, metal: 0.6, age: 0.2 }); for (let i = 0; i < n; i++) { const x = s.L * (i + 0.5) / n; if (s.i === 0 && x > XW && x < XE) continue; m.bar([x, G0(x) - 1, -1.3], [x, SOF, -1.3], 0.8, 0.8, 10) } } })
  // Roof sign seen across the lake: plain capitals beside a plain blue ball (the real one is a trade mark, so only its place and size are kept).
  const c = spot(E.A, E.B, 14, -5); m.push().move(c[0], TOP + 0.6, c[1]).turn(F.face - 200); m.look({ col: 0x2f7fb4, rough: 0.35, metal: 0.1, glow: 0.25, age: 0.1 }); m.lathe(-3.4, 0.6, -3.4, Array.from({ length: near ? 9 : 5 }, (_, i) => { const n = near ? 8 : 4, t = Math.PI * i / n; return [Math.max(0.01, Math.sin(t) * 3.2), 3.2 - Math.cos(t) * 3.2] as [number, number] }), near ? 16 : 6); sign(m, near, 'MINDSPACE', 2.4, 2.9, 0.1, 1.7, 0xf0f4f6, { glow: 0.5, depth: 0.25 }); if (near) { m.look({ col: 0x7d858b, rough: 0.5, metal: 0.5 }); for (let i = 0; i < 8; i++) m.box(-3.6 + i * 1.75, 0, -0.1, 0.12, 2.95, 0.12, 'b'); m.box(2.5, 2.75, -0.1, 13, 0.1, 0.12, '') } m.pop()
}
/** What stands at eye level, for the collision walls: lobby glass 3.2 m behind the mapped line, breast walls of the open parking floors on it, lattice and fin on the S front, round columns. */
export function foot12D(g: (x: number, z: number) => number) {
  const walls: [P, P][] = [], posts: P[] = []
  for (const s of sides(B12D)) { const n = Math.max(1, Math.round(s.L / 8.4)), at = (x: number, z: number) => spot(s.A, s.B, x, z), G0 = (x: number) => g(...at(x, 1)); let last = NaN
    for (let i = 0; i < n; i++) { const a = s.L * i / n, b = s.L * (i + 1) / n, x = (a + b) / 2; if (s.i || x <= XW || x >= XE) posts.push(at(x, -1.3)); if (s.i === 0 && a > XW - 6 && b < XE + 6) continue
      const z = SOF - Math.min(G0(a), G0(b)) < (s.i === 5 ? 10.5 : 7.5) ? -3.2 : 0; walls.push([at(a, z), at(b, z)]); if (last === last && last !== z) walls.push([at(a, 0), at(a, -3.2)]); last = z }
    if (s.i === 0) { const w = s.L / n, l = Math.ceil((XW - 6) / w) * w, r = Math.floor((XE + 6) / w) * w; walls.push([at(l, -3.2), at(XW, -3.2)], [at(XW, -3.2), at(XW, 0)], [at(XW, 0), at(17.2, 0)], [at(17.2, 0), at(17.2, 1.5)], [at(17.2, 1.5), at(34.4, 1.5)], [at(34.4, 1.5), at(34.4, 0)], [at(34.4, 0), at(XE, 0)], [at(XE, 0), at(XE, -3.2)], [at(XE, -3.2), at(r, -3.2)]) } }
  return { walls, posts }
}
export const b12d: [string, Draw][] = [['12D glass', walls], ['12D SW balconies', stack(false)], ['12D SE balconies', stack(true)], ['12D W lattice', lattice(false)], ['12D E lattice', lattice(true)], ['12D fin', fin], ['12D names', names], ['12D foot', foot]]
