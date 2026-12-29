import { BUCKET, GLASS, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { BACK, COPE, curve, D, E1, E2, E3, EDGE, even, G, HEAD, leaf, line, loft, NC, on, out, plaza, REST, rnd, sAt, SC, SILL, SOFFIT, stretch, type P, type Piece, type Pt, type V } from './frame'

const SKIN = { tex: TEX.acp_panel, col: 0xdcdedf, rough: 0.42, age: 0.35 }, WHITE = { col: 0xdfe1e2, rough: 0.45, age: 0.35 }, UNDER = { col: 0xb9bdc1, rough: 0.7, age: 0.2 }, SOIL = { tex: TEX.soil_red, rough: 1 }, STONE = { tex: TEX.stone_rubble, col: 0x898980, rough: 0.95, age: 0.6 }
/** Metres along the edge at a place in front of it. */
const at = (x: number, z: number) => sAt(EDGE, [x, z])
/** The wave: start, end, and the height of its crest between them. Read in the aerial view at five places and in the street photo; +-1 m. */
export const W0 = at(-452.8, 806), W1 = at(-441.6, 872)
const CREST = [[806, COPE], [811, 35.9], [816, 36.5], [820, 37.1], [826, 38.9], [832, 40.7], [837, 41.7], [842, 41.7], [850, 39.8], [858, 38.1], [866, 37.2], [873, 36.9]] as const
export const crest = (z: number) => curve(CREST, z)
/** Black picture wall in the ribbon of windows. */
const LED = [at(-441, 872.6), at(-440.4, 881)] as const
const grid = (q: readonly Pt[], rows: readonly (readonly [number, number])[]) => q.map(p => rows.map(r => out(p, r[0], r[1])))
const each = (s0: number, s1: number, step: number) => { const n = Math.max(1, Math.round((s1 - s0) / step)), q = stretch(EDGE, s0, s1), o: Pt[] = []; for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; let k = 0; while (k + 2 < q.length && q[k + 1].s < s) k++; const a = q[k], b = q[k + 1], t = (s - a.s) / (b.s - a.s || 1); o.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, nx: a.nx + (b.nx - a.nx) * t, nz: a.nz + (b.nz - a.nz) * t, s, u: s }) } return o }

/** Rolled white edge over the windows, from the window head up and round to the deck. */
const LIP = [[0.2, HEAD], [0.32, 33.4], [0.3, 34.7], [0.12, 35.25], [-0.28, COPE], [-0.75, COPE - 0.05]] as const
export const edge: Piece = (m, ctx, near) => {
  const step = near ? 1.45 : 6
  // solid white wall round the north-west, down to the drive
  m.look(SKIN); loft(m, each(E1, E2, step).map(p => [out(p, 0.2, G(ctx, p.x + p.nx * 0.2, p.z + p.nz * 0.2) - 0.3), ...LIP.slice(1).map(r => out(p, r[0], r[1]))]), E1)
  // north side: a white band over the open car park
  loft(m, each(0, E1, step).map(p => ([[0.2, 33.5], [0.3, 34.7], [0.12, 35.25], [-0.28, COPE], [-0.75, COPE - 0.05]] as const).map(r => out(p, r[0], r[1]))), 0)
  // glazed front either side of the wave
  const parts: [number, number][] = [[E2, W0], [W1, E3]]; for (const [a, b] of parts) loft(m, grid(each(a, b, step), LIP), a)
  if (near) { m.look(WHITE); for (const [a, b] of [[0, W0], [W1, E3]]) loft(m, grid(each(a, b, 2.9), [[-0.75, COPE - 0.05], [-0.75, D]]), a) }
  if (!near) return
  m.look(UNDER); const q = each(0, E1, 2.9); loft(m, grid(q, [[-6, 33.5], [0.2, 33.5]])); m.look({ col: 0x34373b, rough: 0.95 }); loft(m, q.map(p => [out(p, -6, G(ctx, p.x - p.nx * 6, p.z - p.nz * 6) - 0.3), out(p, -6, 33.5)]))
  m.look({ col: 0xc3c5c6, rough: 0.8 }); for (const p of each(3, E1 - 2, 8.2)) { const c = out(p, -1.4, G(ctx, p.x, p.z) - 0.3); m.bar(c, [c[0], 33.5, c[2]], 0.38, 0.38, 10) }
  m.look({ col: 0xfff3dc, glow: 0.7 }); for (const p of each(7, E1 - 6, 8.2)) { const c = out(p, -3.2, 33.44); m.box(c[0], c[1], c[2], 1.2, 0.05, 0.3, 't') }
}
/** The long white wave over the drop-off. */
export const wave = (t0: number, t1: number): Piece => (m, _c, near) => {
  const n = near ? 2 : 1, q = each(W0, W1, near ? 1.3 : 6), i0 = Math.round((q.length - 1) * t0), i1 = Math.round((q.length - 1) * t1), F = near ? 8 : 3, B = near ? 5 : 2
  const rib = (p: Pt): V[] => { const c = crest(p.z), h = (c - COPE) / 6.2, w = 2.2 + 6.8 * Math.max(0, h), back = 1.2 + 3.6 * Math.max(0, h), o: V[] = [out(p, 0.2, HEAD), out(p, 0.32, 33.3)]
    for (let i = n - 1; i <= F; i++) { const a = i / F * Math.PI / 2; o.push(out(p, 0.32 - w * (1 - Math.cos(a)), 33.9 + (c - 33.9) * Math.sin(a) ** 0.92)) } for (let i = 1; i <= B; i++) { const a = i / B * Math.PI / 2; o.push(out(p, 0.32 - w - back * Math.sin(a), D + (c - D) * Math.cos(a) ** 0.8)) } return o }
  m.look(SKIN); loft(m, q.slice(i0, i1 + 1).map(rib), q[i0].s)
  if (t1 === 1) { const r = rib(q[q.length - 1]), p = q[q.length - 1], c = out(p, -1.2, D + 0.3), nx = p.nz, nz = -p.nx; m.look(WHITE); const o = m.v(c[0], c[1], c[2], nx, 0, nz, 0, 0); let a = -1; for (const v of r) { const b = m.v(v[0], v[1], v[2], nx, 0, nz, 0, 0); if (a >= 0) m.tri(o, b, a); a = b } }
}
/** Windows of the podium with their white posts and teeth, the belly below them, the soffit with its lamps. */
export const ribbon: Piece = (m, ctx, near) => {
  const q = each(E2, E3, near ? 1.45 : 6), n = q.length - 1, R = -0.32
  const run = (a: number, b: number, f: (a: number, b: number) => void) => { if (b > a) f(a, b) }, i0 = q.findIndex(p => p.s >= LED[0]), i1 = q.findIndex(p => p.s >= LED[1])
  m.glass(0x2b4a4d, 0.46, 0.7, 81, { rooms: ROOMS.office, spandrel: 0.08, joints: near ? 1 : 2 })
  for (const [a, b] of [[0, i0], [i1, n]]) run(a, b, (a, b) => { for (let i = a; i < b; i++) { const p = out(q[i], R, 0), r = out(q[i + 1], R, 0); m.quad([p[0], SILL, p[2]], [r[0], SILL, r[2]], [r[0], HEAD, r[2]], [p[0], HEAD, p[2]], i, 0, i + 1, 1) } })
  m.look({ col: 0x1b1d20, rough: 0.35, glow: 0.04, age: 0.1 }); loft(m, grid(q.slice(i0, i1 + 1), [[0.24, SILL - 0.1], [0.24, HEAD + 0.1]]))
  m.look(WHITE); const belly = [[-1.7, SOFFIT], [-0.5, 26.75], [0.12, 27.25], [0.34, 27.95], [0.22, SILL], [R, SILL]] as const
  loft(m, q.map(p => { const g = G(ctx, p.x, p.z) - 0.3; return (near ? belly : [belly[0], belly[3], belly[4]]).map(([o, y]) => out(p, o, y)).map((v, i) => i === 0 && g > SOFFIT - 1.2 ? [v[0], Math.min(g, SOFFIT), v[2]] as V : v) }))
  if (!near) { m.look({ col: 0x2a2f33, rough: 0.8 }); loft(m, q.map(p => [out(p, -5, G(ctx, p.x, p.z) - 0.3), out(p, -5, SOFFIT + 0.1)])); return }
  m.look(UNDER); loft(m, grid(q, [[R, HEAD], [0.2, HEAD]])); { const s = q.filter(p => G(ctx, p.x, p.z) < SOFFIT - 1.1); loft(m, grid(s, [[-9.2, SOFFIT], [-1.7, SOFFIT]]))
    // glazed lobby and dark stone at the back of the drop-off
    for (let i = 0; i + 1 < s.length; i++) { const a = out(s[i], -9, G(ctx, s[i].x - s[i].nx * 9, s[i].z - s[i].nz * 9) - 0.1), b = out(s[i + 1], -9, G(ctx, s[i + 1].x - s[i + 1].nx * 9, s[i + 1].z - s[i + 1].nz * 9) - 0.1), z = s[i].z, lobby = z > 812 && z < 866 && i % 6 !== 5; if (lobby) m.glass(GLASS.clear[0], 0.2, 0.95, 83, { rooms: ROOMS.lobby, spandrel: 0.06 }).quad(a, b, [b[0], SOFFIT, b[2]], [a[0], SOFFIT, a[2]], i, 0, i + 1, 1); else m.look({ tex: TEX.granite_clad, col: 0x5d6063, rough: 0.6 }).quad(a, b, [b[0], SOFFIT, b[2]], [a[0], SOFFIT, a[2]]) }
    for (const e of [s[0], s[s.length - 1]]) { const f = e === s[0], a = out(e, -9.2, G(ctx, e.x, e.z) - 0.4), b = out(e, -1.5, G(ctx, e.x, e.z) - 0.4), [c, d] = f ? [b, a] : [a, b]; m.look({ tex: TEX.granite_clad, col: 0x6d7073, rough: 0.6 }).quad(c, d, [d[0], SOFFIT, d[2]], [c[0], SOFFIT, c[2]]) }
    m.look({ col: 0xfff0d2, glow: 0.85, age: 0 }); for (let i = 2; i < s.length; i += 3) for (const o of [-3, -6.2]) { const c = out(s[i], o, SOFFIT - 0.04); m.box(c[0], c[1], c[2], 0.32, 0.05, 0.32, 't') } }
  // white posts between the panes, some of them only teeth that hang from the head or stand on the sill
  const post = (a: number, w: number, y0: number, y1: number) => { const s = stretch(EDGE, a, a + w), e = [s[0], s[s.length - 1]]; m.quad(out(e[0], 0.26, y0), out(e[1], 0.26, y0), out(e[1], 0.26, y1), out(e[0], 0.26, y1)); m.quad(out(e[1], 0.26, y0), out(e[1], R, y0), out(e[1], R, y1), out(e[1], 0.26, y1)); m.quad(out(e[0], R, y0), out(e[0], 0.26, y0), out(e[0], 0.26, y1), out(e[0], R, y1)); if (y0 > SILL + 0.1) m.quad(out(e[0], R, y0), out(e[1], R, y0), out(e[1], 0.26, y0), out(e[0], 0.26, y0)); if (y1 < HEAD - 0.1) m.quad(out(e[0], 0.26, y1), out(e[1], 0.26, y1), out(e[1], R, y1), out(e[0], R, y1)) }
  m.look(WHITE); for (let s = E2 + 0.8, k = 0; s < E3 - 1.4; k++) { const inLed = s > LED[0] - 1 && s < LED[1] + 0.1; if (!inLed) { const r = rnd(k + 400), w = r < 0.6 ? 0.95 : 0.7; if (r < 0.52) post(s, w, SILL, HEAD); else if (r < 0.8) post(s, w, HEAD - 1.1, HEAD); else post(s, w, SILL, SILL + 0.9) } s += 2.4 + rnd(k + 440) * 3 }
  // thin mullions
  m.look({ col: 0x20262a, rough: 0.5 }); for (let i = 1; i < n; i += 1) if (i <= i0 - 1 || i > i1) { const p = q[i], a = out(p, R, 0), b = out(p, R + 0.09, 0), t: V = [-p.nz * 0, 0, 0]; void t; m.quad([a[0] + p.nz * -0.03, SILL, a[2] + p.nx * 0.03], [b[0] + p.nz * -0.03, SILL, b[2] + p.nx * 0.03], [b[0] + p.nz * -0.03, HEAD, b[2] + p.nx * 0.03], [a[0] + p.nz * -0.03, HEAD, a[2] + p.nx * 0.03]); m.quad([b[0] + p.nz * 0.03, SILL, b[2] - p.nx * 0.03], [a[0] + p.nz * 0.03, SILL, a[2] - p.nx * 0.03], [a[0] + p.nz * 0.03, HEAD, a[2] - p.nx * 0.03], [b[0] + p.nz * 0.03, HEAD, b[2] - p.nx * 0.03]); m.quad([b[0] - p.nz * 0.03, SILL, b[2] + p.nx * 0.03], [b[0] + p.nz * 0.03, SILL, b[2] - p.nx * 0.03], [b[0] + p.nz * 0.03, HEAD, b[2] - p.nx * 0.03], [b[0] - p.nz * 0.03, HEAD, b[2] + p.nx * 0.03]) }
}
/** Places of the curved blades that carry the front. Read in the aerial view, +-1.5 m. */
export const BLADES = [807, 814, 824, 835, 847, 858, 871, 881].map(z => { let b = E2; for (let s = E2; s < E3; s += 0.5) if (Math.abs(stretch(EDGE, s, s + 0.1)[0].z - z) < Math.abs(stretch(EDGE, b, b + 0.1)[0].z - z)) b = s; return b })
export const blades: Piece = (m, ctx, near) => {
  if (!near) return; m.look({ col: 0xd2d5d7, rough: 0.5, age: 0.3 })
  for (const s of BLADES) { const p = stretch(EDGE, s, s + 0.1)[0], g = G(ctx, p.x, p.z) - 0.3, N = 5, side = 0.19, f = (t: number) => { const y = g + (SOFFIT + 0.35 - g) * t; return [[-1.9 + 1.5 * t * t, y], [-2.9 - 1.2 * t ** 3, y]] as const }, P = (o: number, y: number, e: number): V => [p.x + p.nx * o + p.nz * side * e, y, p.z + p.nz * o - p.nx * side * e]
    for (let i = 0; i < N; i++) { const [a, b] = f(i / N), [c, d] = f((i + 1) / N); m.quad(P(a[0], a[1], -1), P(a[0], a[1], 1), P(c[0], c[1], 1), P(c[0], c[1], -1)); m.quad(P(a[0], a[1], 1), P(b[0], b[1], 1), P(d[0], d[1], 1), P(c[0], c[1], 1)); m.quad(P(b[0], b[1], -1), P(a[0], a[1], -1), P(c[0], c[1], -1), P(d[0], d[1], -1)); m.quad(P(b[0], b[1], 1), P(b[0], b[1], -1), P(d[0], d[1], -1), P(d[0], d[1], 1)) } }
}
/** Beds between the blades: kerb and soil. The plants come from data/dossier/clear/knowledge-park.json. */
export const BEDS = [[812, 822], [826, 833], [837, 845], [849, 856], [860, 869], [873, 879]].map(([a, b]) => [zs(a), zs(b)] as const)
function zs(z: number) { let b = E2; for (let s = E2; s < E3; s += 0.5) if (Math.abs(stretch(EDGE, s, s + 0.1)[0].z - z) < Math.abs(stretch(EDGE, b, b + 0.1)[0].z - z)) b = s; return b }
export const beds: Piece = (m, ctx, near) => {
  if (!near) return; for (const [a, b] of BEDS) { const q = each(a, b, 1.6), g = (p: Pt, o: number, h: number): V => { const v = out(p, o, 0); v[1] = G(ctx, v[0], v[2]) + h; return v }, r = [...q].reverse()
    m.look({ col: 0xcfd1d0, rough: 0.8, age: 0.5 }); loft(m, q.map(p => [g(p, -0.4, -0.2), g(p, -0.4, 0.42)])); loft(m, r.map(p => [g(p, -3.4, -0.2), g(p, -3.4, 0.42)])); loft(m, q.map(p => [g(p, -0.4, 0.42), g(p, -0.55, 0.42)])); for (const e of [q[0], r[0]]) { const [c, d] = e === q[0] ? [-3.4, -0.4] : [-0.4, -3.4]; m.quad(g(e, c, -0.2), g(e, d, -0.2), g(e, d, 0.42), g(e, c, 0.42)) }
    m.look(SOIL); loft(m, q.map(p => [g(p, -0.55, 0.36), g(p, -3.4, 0.36)])) }
}
/** Garden deck: floor, sloping plaza in the north-east, dark stone under Tower 2 where the plaza falls away, walls on the far sides. */
const BL = line(even([...BACK].reverse(), 6))
/** The way in from the north-east road stays without a wall. */
export const gateSide = (p: P) => p[1] < 789 && p[0] > -312
export const deck: Piece = (m, ctx, near) => {
  const X = -352, ring = [...EDGE.p.filter((_, i) => i % (near ? 2 : 8) === 0 || i === EDGE.p.length - 1), ...[...BACK].reverse()] as P[], west: P[] = [], n = ring.length
  for (let i = 0; i < n; i++) { const a = ring[i], b = ring[(i + 1) % n]; if (a[0] <= X) west.push(a); if ((a[0] - X) * (b[0] - X) < 0) { const t = (X - a[0]) / (b[0] - a[0]); west.push([X, a[1] + (b[1] - a[1]) * t]) } }
  m.look({ tex: TEX.granite_clad, col: 0x8b8e92, rough: 0.8, age: 0.5 }).cap(west, D)
  const cross = (x: number) => { let lo = 1e9, hi = -1e9; for (let i = 0; i < n; i++) { const a = ring[i], b = ring[(i + 1) % n]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) { const z = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); lo = Math.min(lo, z); hi = Math.max(hi, z) } } return [lo, hi] }
  const N = near ? 11 : 4, E = -286.1; for (let i = 0; i < N; i++) { const x0 = X + (E - X) * i / N, x1 = X + (E - X) * (i + 1) / N, a = cross(x0), b = cross(x1), y0 = plaza(x0), y1 = plaza(x1); m.quad([x0, y0, a[1]], [x1, y1, b[1]], [x1, y1, b[0]], [x0, y0, a[0]]) }
  m.look({ tex: TEX.granite_clad, col: 0x4b4e53, rough: 0.45 }); const F: P[] = [[-356, 798.2], [-368, 804.9]]; m.wall([REST[4], REST[5], REST[6], NC, [-330.9, 792.1], [-344.8, 795], ...F], 28, D + 0.02)
  m.look({ tex: TEX.plaster_clean, col: 0xb9b8b2, rough: 0.9, age: 0.7 }); const P0 = BL.p; for (let i = 0; i + 1 < P0.length; i++) { const a = P0[i], b = P0[i + 1]; if (gateSide(a) || gateSide(b)) continue; const g = (q: P) => Math.min(G(ctx, q[0], q[1]), plaza(q[0])) - 0.4, ya = plaza(a[0]) + 0.95, yb = plaza(b[0]) + 0.95; m.quad([a[0], g(a), a[1]], [b[0], g(b), b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]], BL.s[i], 0, BL.s[i + 1], 6)
    if (near) { const k = BL.n[i], l = BL.n[i + 1], o = 0.25, c: P = [a[0] - k[0] * o, a[1] - k[1] * o], d: P = [b[0] - l[0] * o, b[1] - l[1] * o]; m.quad([a[0], ya, a[1]], [b[0], yb, b[1]], [d[0], yb, d[1]], [c[0], ya, c[1]]); m.quad([d[0], plaza(b[0]), d[1]], [c[0], plaza(a[0]), c[1]], [c[0], ya, c[1]], [d[0], yb, d[1]]) } }
  void SC; void on
}
/** Lawns with pale kerbs, dark paving stripes, glass rail: only seen from windows and the sky. */
const LAWN: readonly (readonly P[])[] = [[[-436, 812], [-427, 818], [-431, 829], [-441, 824]], [[-424, 822], [-414, 827], [-417, 838], [-428, 834]], [[-434, 834], [-425, 840], [-429, 851], [-440, 846]], [[-411, 828], [-405, 833], [-411, 842], [-415, 838]]]
export const garden: Piece = (m, _c, near) => {
  if (!near) return; for (const l of LAWN) { m.look(WHITE).prism(l, D, D + 0.32); const c = l.reduce((a, p) => [a[0] + p[0] / l.length, a[1] + p[1] / l.length], [0, 0]); m.look({ tex: TEX.lawn, rough: 1 }).cap(l.map(p => [c[0] + (p[0] - c[0]) * 0.94, c[1] + (p[1] - c[1]) * 0.94] as P), D + 0.36) }
  m.look({ tex: TEX.granite_clad, col: 0x55585d, rough: 0.8 }); for (let i = 0; i < 12; i++) { const t = i / 12, x = -424 + t * 50, z = 842 - t * 50; m.quad([x - 2, D + 0.03, z - 5], [x + 3.4, D + 0.03, z + 0.4], [x + 4.2, D + 0.03, z - 0.4], [x - 1.2, D + 0.03, z - 5.8]) }
  // hedge troughs along the west edge and between the towers
  const trough = (p: readonly P[]) => { for (let i = 0; i + 1 < p.length; i++) on(m, p[i], p[i + 1], L => m.look({ col: 0xc9cbca, rough: 0.8 }).box(L / 2, D, 0, L, 0.55, 1.3)) }; trough([[-434.6, 871], [-437.6, 892], [-437.6, 908]]); trough([[-384, 799], [-368, 790.5], [-354, 784.5]])
  // white wall with plants on it beside the ramp at the south end, clipped green along the west edge
  on(m, [-427.6, 930.7], [-405, 934.8], L => { m.look({ col: 0xdcdfe0, rough: 0.6, age: 0.4 }).box(L / 2, D, 0, L, 1.7, 1); m.look(leaf(0x56703a)).box(L / 2, D + 1.7, 0, L - 0.2, 0.5, 0.8) }); const green = (p: readonly P[]) => { for (let i = 0; i + 1 < p.length; i++) on(m, p[i], p[i + 1], L => m.look(leaf(0x4f6b34)).box(L / 2, D + 0.5, 0, L - 0.1, 0.8, 1.05)) }; green([[-434.6, 871], [-437.6, 892], [-437.6, 908]]); green([[-384, 799], [-368, 790.5], [-354, 784.5]])
}
export const rail = (m: Mesher, a: P, b: P, y0: number, y1: number, h: number) => { m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.14, col: 0xc9cccd, rough: 0.4, metal: 0.5 }, BUCKET.CUT).quad([a[0], y0, a[1]], [b[0], y1, b[1]], [b[0], y1 + h, b[1]], [a[0], y0 + h, a[1]]); m.look({ col: 0xc9cccd, rough: 0.35, metal: 0.6 }).bar([a[0], y0 + h, a[1]], [b[0], y1 + h, b[1]], 0.025, 0.025, 4) }
export type { Ctx }
