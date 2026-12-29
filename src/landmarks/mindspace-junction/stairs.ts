import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { COL, D, ground, planks, paint, runs, world, type P, type Part } from './site'
/** Ways down from the skywalk. `a` head, `b` foot (middle of the flight), w width. */
interface Flight { a: P; b: P; top: number; w: number; kind: 'stair' | 'escalator'; /** flat grey roof over the flight, this wide and this far to the right of its middle: seen from above */ roof?: readonly [number, number] }
/**
 * E: open steel stair along Building 8's white fence, head and foot solved on photo 94522 (+-1.5 m).
 * W: escalators under the platform at Building 6; the photo shows their pale steel undersides and the heads, the foot is a guess (30 degrees, along the footpath). Seen from above they lie close to the W side of the link, under one roof.
 * S: escalator at Building 10's end of the SE leg, place from the dossier (-250,-110), direction a guess.
 */
export const FLIGHTS: readonly Flight[] = [
  { a: [-354.7, -261], b: [-348.3, -272.4], top: 36.8, w: 2.2, kind: 'stair', roof: [2.7, 0] },
  { a: [-379.8, -286.5], b: [-369.2, -304.4], top: 36.8, w: 1, kind: 'escalator' }, { a: [-378.7, -285.85], b: [-368.1, -303.75], top: 36.8, w: 1, kind: 'escalator', roof: [2.7, -0.64] },
  { a: [-251.6, -118.2], b: [-239.8, -132.6], top: 36.8, w: 1.5, kind: 'escalator', roof: [2.1, 0] },
  { a: [-314.2, -434.3], b: [-320.7, -445.3], top: 28.8, w: 1.8, kind: 'stair', roof: [2.5, 0] },
]
/** Lift core E of the ring: brown block from the footpath to 5 m above the deck, photos 94522 and mindspace_hyderabad_b. +-1.5 m; the depth E is a guess, kept off the drive of Building 8 */
export const CORE = { x0: -359.5, x1: -356.85, z0: -253.1, z1: -249.6, top: 42 } as const
const frameOf = (f: Flight, g: (x: number, z: number) => number) => { const L = Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]), dx = (f.b[0] - f.a[0]) / L, dz = (f.b[1] - f.a[1]) / L, foot = g(f.b[0], f.b[1]); return { L, dx, dz, nx: -dz, nz: dx, foot, H: f.top - foot } }
export const flights: Part = (m, ctx, y) => {
  world(m, y); const g = ground(ctx)
  for (const f of FLIGHTS) {
    const q = frameOf(f, g), at = (t: number, o: number, up: number): V3 => [f.a[0] + q.dx * q.L * t + q.nx * o, f.top - q.H * t + up, f.a[1] + q.dz * q.L * t + q.nz * o], h = f.w / 2, esc = f.kind === 'escalator', slab = (o0: number, y0: number, o1: number, y1: number) => m.quad(at(0, o0, y0), at(1, o0, y0), at(1, o1, y1), at(0, o1, y1)), flip = (o0: number, y0: number, o1: number, y1: number) => m.quad(at(1, o0, y0), at(0, o0, y0), at(0, o1, y1), at(1, o1, y1)), n = Math.round(q.H / 0.165)
    // underside in pale steel sheets, dark side girders
    m.look({ tex: TEX.acp_panel, col: 0xb8b2a6, rough: 0.35, metal: 0.4 }); m.quad(at(0, -h, -0.75), at(1, -h, -0.75), at(1, h, -0.75), at(0, h, -0.75)); m.look({ col: 0x3b3f42, rough: 0.5, metal: 0.4 }); slab(h + 0.12, -0.75, h + 0.12, 0.35); flip(-h - 0.12, -0.75, -h - 0.12, 0.35); flip(h, 0, h, 0.35); slab(-h, 0, -h, 0.35); m.quad(at(0, h, 0.35), at(0, h + 0.12, 0.35), at(1, h + 0.12, 0.35), at(1, h, 0.35)); m.quad(at(0, -h - 0.12, 0.35), at(0, -h, 0.35), at(1, -h, 0.35), at(1, -h - 0.12, 0.35))
    m.look({ col: esc ? 0x3f4346 : 0x8d8a84, rough: 0.6, metal: esc ? 0.5 : 0 }); if (esc) m.quad(at(0, h, 0.02), at(1, h, 0.02), at(1, -h, 0.02), at(0, -h, 0.02)); else for (let i = 0; i < n; i += 2) { const t = i / n, u = (i + 2) / n, y0 = -q.H * t, A = at(t, h, 0), B = at(u, h, q.H * (u - t)), C = at(u, -h, q.H * (u - t)), E = at(t, -h, 0); void y0; m.quad(A, B, C, E); m.quad(B, [B[0], B[1] - q.H * (u - t), B[2]], [C[0], C[1] - q.H * (u - t), C[2]], C) }
    // sides: glass and a black hand belt on the escalators, upright bars on the stair
    m.look(esc ? { tex: PATTERN.bars, pitch: 1.3, fill: 0.07, col: 0x9fa6a8, rough: 0.4 } : { tex: PATTERN.bars, pitch: 0.16, fill: 0.2, col: 0x9ba1a3, rough: 0.5 }, BUCKET.CUT); for (const o of [h + 0.06, -h - 0.06]) slab(o, 0.35, o, 1.15); m.look({ col: esc ? 0x1b1c1e : 0xa9adaf, rough: 0.5, metal: esc ? 0 : 0.6 }); for (const o of [h + 0.06, -h - 0.06]) m.bar(at(0, o, 1.17), at(1, o, 1.17), 0.045, 0.045, 4)
    if (f.roof) { const [w, o] = f.roof, l = o - w / 2, r = o + w / 2, up = 2.75, e = 0.14; m.look({ col: 0x85888a, rough: 0.6, metal: 0.3 }); flip(l, up + e, r, up + e); m.look({ col: 0x5c5f61, rough: 0.7 }); slab(l, up, r, up); slab(r, up, r, up + e); flip(l, up, l, up + e); for (const t of [0, 1]) m.quad(at(t, t ? l : r, up), at(t, t ? r : l, up), at(t, t ? r : l, up + e), at(t, t ? l : r, up + e)); m.look({ col: 0x4a4c4e, rough: 0.5, metal: 0.4 }); for (const t of [0.04, 0.5, 0.96]) for (const s of [l + 0.05, r - 0.05]) m.bar(at(t, s, 0.3), at(t, s, up), 0.045, 0.045, 3) }
    if (esc) m.look({ col: 0x9aa0a2, rough: 0.4, metal: 0.6 }).push().move(f.b[0] + q.dx, q.foot, f.b[1] + q.dz).turn(Math.atan2(q.dx, -q.dz) * 180 / Math.PI).box(0, 0, 0, f.w + 0.5, 0.06, 2).pop()
  }
  m.pop()
}
/** Lift tower on the W side of the N ring: brown block, about 2.7 m square, as high as the sails. guess: lift doors on the plaza side. */
const TOWER = { x: -312.6, z: -425.55, w: 2.7, top: 33 } as const
export const tower: Part = (m, ctx, y) => {
  world(m, y); const g = ground(ctx), { x, z, w, top } = TOWER, lo = g(x, z), F = x - w / 2; m.look({ tex: TEX.plywood, col: COL.cladLow, rough: 0.62, age: 0.3 }); planks(m, x, z, w, w, lo - 0.4, top); m.look({ col: 0x6f7274, rough: 0.6, metal: 0.3 }).box(x, top, z, w + 0.1, 0.12, w + 0.1, 'b')
  m.look({ tex: TEX.granite_clad, col: 0x2f2c2a, rough: 0.3 }).box(F - 0.02, lo - 0.2, z, 0.1, 2.75, 1.9, 'eb'); m.look({ tex: TEX.galvanised, col: 0xb4b8ba, rough: 0.28, metal: 0.8, age: 0.2 }).box(F - 0.07, lo, z, 0.05, 2.2, 1.35, 'eb'); m.look({ col: 0x17191a, rough: 0.6 }).box(F - 0.1, lo, z, 0.02, 2.2, 0.022, 'eb'); m.look({ col: 0xffe2b0, glow: 0.7, rough: 0.5, age: 0 }).box(F - 0.08, lo + 2.32, z, 0.03, 0.07, 0.3, 'e'); m.pop()
}
export const core: Part = (m, ctx, y) => {
  world(m, y); const g = ground(ctx), { x0, x1, z0, z1, top } = CORE, lo = g(x0, (z0 + z1) / 2) - 0.3, X = (x0 + x1) / 2, Z = (z0 + z1) / 2
  m.look({ tex: TEX.plywood, col: COL.cladLow, rough: 0.62, age: 0.3 }); planks(m, X, Z, x1 - x0, z1 - z0, lo, top); m.look({ col: 0x2a2320 }).box(X, top, Z, x1 - x0 + 0.3, 0.15, z1 - z0 + 0.3, 'b')
  // low wall with a grey roller door N of the core, glass lift doors on the footpath side; lit
  m.look({ tex: TEX.plywood, col: COL.cladLow, rough: 0.62 }).box(x0 + 0.6, lo, z0 - 1.6, 0.4, 3.2, 3.2, 'b'); m.look({ tex: TEX.shutter, col: 0x8c8a85, rough: 0.6 }).box(x0 + 0.38, lo + 0.4, z0 - 1.6, 0.06, 2.3, 1.9, 'eb')
  // guess: lift front. Two brushed steel leaves in a dark stone surround, call plate, lit floor display, a small sign, a stone apron on the footpath
  const F = x0 - 0.03, d = g(x0 - 0.6, Z) + 0.03; m.look({ tex: TEX.granite_clad, col: 0x2f2c2a, rough: 0.3 }).box(F - 0.03, d, Z - 0.86, 0.12, 2.5, 0.3, 'eb').box(F - 0.03, d, Z + 0.86, 0.12, 2.5, 0.3, 'eb').box(F - 0.03, d + 2.2, Z, 0.12, 0.3, 1.42, 'e'); m.look({ tex: TEX.galvanised, col: 0xb4b8ba, rough: 0.28, metal: 0.8, age: 0.2 }); for (const e of [-1, 1]) m.box(F + 0.01, d + 0.02, Z + e * 0.355, 0.05, 2.18, 0.69, 'eb'); m.look({ col: 0x17191a, rough: 0.6 }).box(F + 0.02, d + 0.02, Z, 0.04, 2.18, 0.022, 'eb').box(F - 0.1, d + 2.27, Z, 0.03, 0.16, 0.34, 'e'); m.look({ col: 0xff7a3a, glow: 0.8, rough: 0.5, age: 0 }).box(F - 0.118, d + 2.31, Z - 0.02, 0.006, 0.08, 0.02, 'e').box(F - 0.118, d + 2.31, Z + 0.04, 0.006, 0.08, 0.05, 'e')
  m.look({ col: 0xb9bdbf, rough: 0.3, metal: 0.7 }).box(F - 0.1, d + 0.95, Z + 0.86, 0.02, 0.3, 0.12, 'e'); m.look({ col: 0xffe2b0, glow: 0.7, rough: 0.5, age: 0 }).box(F - 0.115, d + 1.12, Z + 0.86, 0.01, 0.035, 0.035, 'e'); m.look({ col: 0xd8d9d6, rough: 0.4 }).box(F - 0.1, d + 2.62, Z, 0.03, 0.22, 0.7, 'e'); m.look({ col: 0x1f2a33, rough: 0.6 }).push().move(F - 0.118, d + 2.67, Z).turn(90); paint(m, 'LIFT', 0, 0, 0.003, 0.12, 0.17); m.pop()
  m.look({ tex: TEX.granite_clad, col: 0x9a948a, rough: 0.6, age: 0.5 }).box(x0 - 1.1, d - 0.4, Z - 0.7, 2.2, 0.4, 5, 'b'); m.pop()
}
/** Foot of the ramp on the footpath: a low stone box beside it with a shrub (seen from above). guess: three short steel posts across the way in. */
export const rampFoot: Part = (m, ctx, y) => {
  world(m, y); const g = ground(ctx), a = runs().find(r => r.id === 'ramp')!.st[0], dx = -a.nz, dz = a.nx, X = a.x + a.nx * 1.2 + dx * -1.2, Z = a.z + a.nz * 1.2 + dz * -1.2
  m.push().move(X, g(X, Z), Z).turn(-Math.atan2(dz, dx) * 180 / Math.PI); m.look({ tex: TEX.granite_clad, col: COL.beige, rough: 0.7 }).box(0, -0.2, 0, 1.9, 1.05, 1.2, 'b').pop()
  m.look({ col: 0x8b8f90, rough: 0.4, metal: 0.6 }); for (const o of [-1.2, -0.3, 0.6]) { const x = a.x + a.nx * o, z = a.z + a.nz * o, h = g(x, z); m.bar([x, h - 0.1, z], [x, h + 0.9, z], 0.06, 0.06, 6) }
  m.pop()
}
export const stairSolids = (s: Solids, ctx: Ctx) => {
  const g = ground(ctx), ramp = runs().find(r => r.id === 'ramp')!.st
  // Sides of the ramp as far as a rider's head would touch its underside, and both ends: the way up is for people on foot.
  let k = 0; while (k < ramp.length - 1 && ramp[k].y - D.edge - g(ramp[k].x, ramp[k].z) < 2.2) k++
  const at = (i: number, o: number): P => [ramp[i].x + ramp[i].nx * o, ramp[i].z + ramp[i].nz * o], wall = (a: P, b: P, y0: number, y1: number) => s.addWall(a[0], a[1], b[0], b[1], y0, y1), low = ramp[0].y - 1.5
  for (const o of [-D.half, D.half]) for (let i = 0; i < k; i++) wall(at(i, o), at(i + 1, o), low, ramp[i].y + D.fin); wall(at(0, -D.half), at(0, D.half), low, low + 2.4); wall(at(k, -D.half), at(k, D.half), low, ramp[k].y); { const p = ramp[0], x = p.x + p.nx * 1.2 + p.nz * 1.2, z = p.z + p.nz * 1.2 - p.nx * 1.2; s.addCircle(x, z, 0.8, low, low + 2.2) }
  s.addWall(CORE.x0, CORE.z0 - 3.2, CORE.x0, CORE.z1, 25, CORE.top); s.addWall(CORE.x0, CORE.z1, CORE.x1, CORE.z1, 25, CORE.top); s.addWall(CORE.x1, CORE.z1, CORE.x1, CORE.z0, 25, CORE.top); s.addWall(CORE.x1, CORE.z0, CORE.x0, CORE.z0, 25, CORE.top)
  { const { x, z, w, top } = TOWER, h = w / 2, c: P[] = [[x - h, z - h], [x + h, z - h], [x + h, z + h], [x - h, z + h]]; c.forEach((p, i) => { const q = c[(i + 1) % 4]; s.addWall(p[0], p[1], q[0], q[1], 19, top) }) }
  // Walls along both sides as far as a rider's head (2.2 m) would touch the slope; nobody rides up: the foot is closed too.
  for (const f of FLIGHTS) { const q = frameOf(f, g), h = f.w / 2 + 0.12, t0 = Math.max(0, 1 - 3 / q.H), A = (o: number, t: number): P => [f.a[0] + q.dx * q.L * t + q.nx * o, f.a[1] + q.dz * q.L * t + q.nz * o]; for (const o of [h, -h]) { const a = A(o, t0), b = A(o, 1); s.addWall(a[0], a[1], b[0], b[1], q.foot - 1, q.foot + 4) } for (const t of [t0, 1]) { const a = A(h, t), b = A(-h, t); s.addWall(a[0], a[1], b[0], b[1], q.foot - 1, q.foot + (t === 1 ? 1.2 : 4)) } }
}
