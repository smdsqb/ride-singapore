import { Group, Vector3 } from 'three/webgpu'
import { Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { coveredBoat, dinghy, pedalBoat, speedboat } from './boats'
import { GONE, Jets } from './jets'
import { ease, type Gr, level, mix, on, type P, rnd } from './kit'
/**
 * Out on the water: the long floating frame of the fountain near the north shore with its nozzles, lamps and evening jets (aerials of 2020 and jetty photo; put
 * 4 m west of the measured place so that it floats inside the mapped shore), and the boats that go round while the boat club is open.
 */
export const FRAME = { x: 904.3, z: 274.5, h: 174, L: 58, W: 10.4 }
export function fountain(m: Mesher, g: Gr) {
  const { L, W } = FRAME; on(m, FRAME.x, level(g), FRAME.z, FRAME.h, () => {
    const pipe = (a: V3, b: V3, r = 0.17) => m.look({ col: 0x1b1d1f, rough: 0.45 }).bar(a, b, r, r, 7, true); for (const x of [-W / 2, -W / 2 + 0.9, 0, W / 2 - 0.9, W / 2]) pipe([x, 0.06, -L / 2], [x, 0.06, L / 2], x ? 0.17 : 0.22); for (let i = 0; i <= 10; i++) pipe([-W / 2, 0.1, -L / 2 + i * L / 10], [W / 2, 0.1, -L / 2 + i * L / 10], 0.12)
    for (const x of [-W / 2 + 0.45, W / 2 - 0.45]) for (let i = 0; i < 30; i++) { const z = -L / 2 + 0.7 + i * (L - 1.4) / 29; m.look({ col: 0xe9ecea, rough: 0.4 }).lathe(x, 0.05, z, [[0.06, 0], [0.045, 0.34], [0.01, 0.42]], 4); m.look({ col: 0xffcf7a, glow: 1, rough: 0.3 }).box(x + (x < 0 ? -0.42 : 0.42), 0.24, z + 0.3, 0.13, 0.1, 0.13, 'b') } // a warm light beside every nozzle, as counted at dusk: one to two metres apart
    for (const [x, z] of JETS) m.look({ col: 0x2a2d30, rough: 0.5 }).lathe(x, 0.15, z, [[0.4, 0], [0.4, 0.25], [0.18, 0.36], [0.08, 0.7], [0.05, 0.85]], 7) })
}
/** Feet of the big jets on the frame. */
const JETS: P[] = [[0, -24], [-2, 6], [2.5, 22], [-1, 15], [3, -8]]
/** Somebody who sits in a boat, in an orange life jacket; low detail, nobody comes nearer than ten metres. */
export function sitter(m: Mesher, x: number, y: number, z: number, h: number, o: { shirt: number; skin?: number; hair?: number; legs?: number; vest?: boolean; oar?: boolean }) {
  const skin = o.skin ?? 0x8a5a3c; m.push().move(x, y, z).turn(h); m.look({ tex: TEX.fabric, col: o.legs ?? 0x2c3442, rough: 0.9 }); for (const s of [-1, 1]) m.bar([s * 0.1, 0.09, 0.02], [s * 0.11, 0.12, -0.42], 0.075, 0.06, 5).bar([s * 0.11, 0.12, -0.42], [s * 0.11, -0.26, -0.48], 0.055, 0.045, 5)
  m.look({ tex: TEX.fabric, col: o.shirt, rough: 0.9 }).lathe(0, 0, 0, [[0.15, 0], [0.165, 0.2], [0.18, 0.42], [0.09, 0.53], [0.05, 0.56]], 7); for (const s of [-1, 1]) m.bar([s * 0.19, 0.44, 0], [s * 0.23, 0.2, -0.14], 0.05, 0.042, 5); m.look({ col: skin, rough: 0.7 }); for (const s of [-1, 1]) m.bar([s * 0.23, 0.2, -0.14], [s * 0.12, 0.2, -0.38], 0.038, 0.032, 5); m.bar([0, 0.52, 0], [0, 0.6, -0.01], 0.05, 0.05, 5)
  m.lathe(0, 0.58, -0.015, [[0.045, 0], [0.085, 0.07], [0.088, 0.14], [0.06, 0.22], [0.01, 0.245]], 8); m.look({ col: o.hair ?? 0x17120f, rough: 0.8 }).lathe(0, 0.68, 0.012, [[0.092, 0], [0.096, 0.07], [0.068, 0.145], [0.01, 0.168]], 8); if (o.vest !== false) m.look({ tex: TEX.fabric, col: 0xe8641c, rough: 0.8 }).box(0, 0.12, -0.02, 0.38, 0.34, 0.3); m.pop()
}
const crew = (m: Mesher, seats: readonly (readonly [number, number, number, number?])[], seed: number) => seats.forEach(([x, y, z, h], i) => sitter(m, x, y, z, h ?? 0, { shirt: [0x3f6fa3, 0xb84a4a, 0xe3dccb, 0x4f8a5a, 0xd1a23c, 0x6b4a86][Math.floor(rnd(seed + i * 3) * 6)], legs: [0x2c3442, 0x4b3f38, 0x7a7466][i % 3], skin: [0x8a5a3c, 0x9b6a48, 0x6f452d][Math.floor(rnd(seed + i) * 3)] }))
/** One moving craft: closed way through points, metres per second, where on it to start. Points lie at least 12 m from the mapped shore, away from pylons and island. */
export interface Trip { way: P[]; v: number; from: number; bob: number; build(m: Mesher): void }
const TOUR: P[] = [[800, 602], [748, 592], [704, 546], [694, 462], [716, 378], [766, 296], [828, 278], [860, 326], [850, 398], [842, 470], [846, 540], [836, 590]], FAST: P[] = [[794, 582], [758, 572], [724, 534], [714, 464], [734, 390], [778, 316], [820, 300], [840, 336], [830, 398], [822, 466], [826, 536], [816, 572]], SAIL: P[] = [[796, 506], [768, 520], [742, 496], [736, 456], [758, 426], [788, 432], [804, 468]], SOUTH: P[] = [[790, 640], [752, 660], [735, 720], [722, 790], [690, 860], [640, 905], [668, 950], [742, 935], [778, 860], [782, 780], [788, 710]], CLUB: P[] = [[902, 500], [880, 494], [868, 512], [870, 540], [888, 554], [908, 536]]
export const TRIPS: Trip[] = [
  { way: TOUR, v: 2.4, from: 0.1, bob: 1, build: m => { coveredBoat(m, 0xeceae4, 0x2d5f94); crew(m, [[0.35, 0.42, 1.95], [-0.5, 0.42, 0.95], [0.45, 0.42, 0.95], [-0.45, 0.42, -0.1], [0.4, 0.42, -0.1]], 3) } },
  { way: SOUTH, v: 2.7, from: 0.35, bob: 1, build: m => { coveredBoat(m, 0xeceae4, 0x8f3a32); crew(m, [[0.35, 0.42, 1.95], [-0.5, 0.42, 0.95], [0.45, 0.42, -0.1]], 11) } },
  { way: [...FAST].reverse(), v: 7.5, from: 0.55, bob: 1.6, build: m => { speedboat(m, 0x2f8f6f, false); crew(m, [[0.35, 0.44, 0.1], [-0.35, 0.44, 0.1], [0.3, 0.44, 1.3]], 21) } },
  { way: CLUB, v: 0.9, from: 0.2, bob: 0.8, build: m => { pedalBoat(m, 0xe0b52a); crew(m, [[-0.4, 0.46, 0.2], [0.4, 0.46, 0.2]], 31) } }, { way: CLUB, v: 0.9, from: 0.7, bob: 0.8, build: m => { pedalBoat(m, 0xc8372c, 0xe9e6da); crew(m, [[-0.4, 0.46, 0.2], [0.4, 0.46, 0.2]], 41) } },
  ...([[0x2f9a52, 0.02], [0xe6c02a, 0.17], [0x2f62b8, 0.41], [0xc8322c, 0.68]] as const).map(([c, from], i): Trip => ({ way: SAIL, v: 0.9, from, bob: 1.8, build: m => { dinghy(m, c); crew(m, [[-0.2, 0.22, 0.9]], 51 + i) } })) // coloured sails, June 2025
]
interface Path { x: Float32Array; z: Float32Array; L: number }
export const round = (p: readonly P[], n = 512): Path => { const k = p.length, at = (t: number): P => { const i = Math.floor(t), f = t - i, [a, b, c, d] = [0, 1, 2, 3].map(q => p[(i + q - 1 + k) % k]), h = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f * f * f); return [h(0), h(1)] }
  const F = Array.from({ length: 1601 }, (_, i) => at(i / 1600 * k)), s = [0]; for (let i = 1; i < F.length; i++) s.push(s[i - 1] + Math.hypot(F[i][0] - F[i - 1][0], F[i][1] - F[i - 1][1])); const L = s[1600], x = new Float32Array(n), z = new Float32Array(n); let j = 0; for (let i = 0; i < n; i++) { const d = i / n * L; while (s[j + 1] < d) j++; const f = (d - s[j]) / (s[j + 1] - s[j] || 1); x[i] = F[j][0] + (F[j + 1][0] - F[j][0]) * f; z[i] = F[j][1] + (F[j + 1][1] - F[j][1]) * f } return { x, z, L } }
/** The water of the fountain is made once and kept: a new material on every visit would be compiled anew each time. The registry frees only its buffers when the rider leaves; they come back by themselves. */
let water: Jets | null = null
/** Boats and jets as own groups with the shared materials; `at` and `y` are the place of the landmark. */
export class Afloat {
  readonly all = new Group(); private at: P; private y: number; private craft: { g: Group; p: Path; s: number; t: Trip; on: boolean }[] = []; private jets: Jets | null = null; private water = 0; private time = 0
  constructor(ctx: Ctx, at: P, y: number) {
    this.at = at; this.y = y
    this.water = level(ctx.ground); this.all.name = 'durgam-lake:afloat'
    TRIPS.forEach((t, i) => { const m = new Mesher(); t.build(m); const g = new Group(); g.name = 'boat' + i; for (const k of ctx.mats.meshes(m.out(), 'durgam-lake:boat' + i)) g.add(k); const p = round(t.way); this.craft.push({ g, p, s: t.from * p.L, t, on: true }); this.all.add(g) })
    // Trial: the water of the fountain has not been looked at in the game yet, so it only comes with `?jets=1`. The frame and its lamps are always there.
    if (ctx.params.get('jets') === '1') { const J = this.jets = water ??= new Jets(ctx, JETS, FRAME.h * Math.PI / 180); J.mesh.position.set(FRAME.x - at[0], this.water - y, FRAME.z - at[1]); J.at = new Vector3(FRAME.x, this.water, FRAME.z); this.all.add(J.mesh) }
    this.step(0, ctx)
  }
  step(dt: number, ctx: Ctx) {
    const hour = ctx.env.hour, open = hour > 9.5 && hour < 18.6, show = hour > 18.4 && hour < 21.6, T = this.time += Math.min(dt, 0.1), p = ctx.player
    for (const c of this.craft) {
      const n = c.p.x.length; c.s = (c.s + c.t.v * Math.min(dt, 0.1) * (0.85 + 0.15 * Math.sin(T * 0.11 + c.t.v))) % c.p.L; const f = c.s / c.p.L * n, i = Math.floor(f) % n, j = (i + 1) % n, q = f - Math.floor(f), x = c.p.x[i] + (c.p.x[j] - c.p.x[i]) * q, z = c.p.z[i] + (c.p.z[j] - c.p.z[i]) * q, a = (i + 6) % n, b = (i + 7) % n, dx = c.p.x[a] + (c.p.x[b] - c.p.x[a]) * q - x, dz = c.p.z[a] + (c.p.z[b] - c.p.z[a]) * q - z
      if (c.on !== open && (dt === 0 || Math.hypot(p.x - x, p.z - z) > 170)) c.on = open; c.g.visible = c.on; if (!c.on) continue // they come and go only far from the rider
      c.g.position.set(x - this.at[0], this.water - this.y + 0.02 * c.t.bob * Math.sin(T * 1.7 + i), z - this.at[1]); c.g.rotation.set((c.t.v > 5 ? 0.05 : 0) + 0.012 * c.t.bob * Math.sin(T * 1.3 + c.t.from * 20), Math.atan2(-dx, -dz), 0.02 * c.t.bob * Math.sin(T * 1.05 + c.t.from * 31), 'YXZ')
    }
    if (this.jets) { const far = Math.hypot(p.x - FRAME.x, p.z - FRAME.z), beat = (k: number) => show ? ease(0.15, 0.6, Math.sin((T / 9 + k * 0.31) * 2.1 + k * 2) * 0.5 + 0.5) * (1 + 0.012 * Math.sin(T * 7 + k)) : 0; if (show && far < GONE) this.jets.set(beat(0), beat(1), 0.75 + 0.25 * Math.sin(T * 0.8), far); else this.jets.set(0, 0, 0) }
  }
}
