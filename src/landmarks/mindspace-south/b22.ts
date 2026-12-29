// Building 22, The Westin HITEC City (2023): beige rough render, a thin dark roof edge, one tall blue glass slot per bay, a roof garden, WESTIN hung from the roof edge.
// Roof edge y 56.1 +-0.7 from its E corner on photo 65773 (camera solved on 20 edges); photo 96961 fits the same height. Slots 2.8 m wide, first one 7.3 m from the W end, last one 2.4 m from the E end,
// so 15 of them every 4 m (4.07 measured on the first two); heads 3.2 m under the roof edge; every second pair is a loggia at the top.
import { detail } from '../mindspace/late'
import { ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { curtain, face, on, plinth, rnd, shelf, sides, spot, type Side } from '../mindspace/kit'
import { B22, B22W, G, type Draw } from './site'
import { boxOn, sign, volume, type Look } from './own'
const TOP = 56.1, HEAD = TOP - 3.2, FH = 3.3, FOOT = HEAD - 6 * FH - 1.2, BLUE = 0x3a6fa8
const render = (near: boolean, col = 0xb9ab95): Look => ({ tex: near ? TEX.plaster_stained : 0, col, rough: 0.98, age: 0.4 })
const set = (ctx: Ctx) => { const S = sides(B22), by = (f: number) => S.reduce((a, b) => Math.abs(((b.face - f + 540) % 360) - 180) < Math.abs(((a.face - f + 540) % 360) - 180) ? b : a); return { N: by(22), W: by(295), SW: by(229), E: by(127), low: Math.min(...B22.map(p => ctx.ground.base(p[0], p[1]))) - 1.5 } }
/** Wall with tall slots cut into it. `at`: left edges; `open`: slots whose top storey is an open loggia. */
function slots(m: Mesher, near: boolean, s: Side, at: readonly number[], w: number, low: number, seed: number, open: (i: number) => boolean) {
  m.look(render(near)); let x = 0; for (const a of at) { face(m, x, a, low, TOP, 0, x, low); face(m, a, a + w, HEAD, TOP, 0, a, HEAD); face(m, a, a + w, low, FOOT, 0, a, low); x = a + w } face(m, x, s.L, low, TOP, 0, x, low)
  at.forEach((a, i) => { const d = near ? 0.55 : 0.02, o = near && open(i), t = o ? HEAD - 1.9 : HEAD; m.glass(BLUE, 0.5, 0.45, seed + i, { rooms: ROOMS.flat, joints: 1, spandrel: 0.12 }); face(m, a, a + w, FOOT, t, -d, 0, 0, 2, (t - FOOT) / FH * 2); if (!near) return
    m.look({ col: 0x33383e, rough: 0.5, metal: 0.3 }); m.quad([a, FOOT, 0], [a, FOOT, -d], [a, HEAD, -d], [a, HEAD, 0]); m.look(render(near, 0xa89a85)); m.quad([a + w, FOOT, -d], [a + w, FOOT, 0], [a + w, HEAD, 0], [a + w, HEAD, -d]); shelf(m, [a, a + w], [a, a + w], HEAD, 0, o ? -2.6 : -d, false); shelf(m, [a, a + w], [a, a + w], FOOT, 0, -d, true)
    if (o) { m.look({ col: 0x6b655c, rough: 0.9 }); face(m, a, a + w, t, HEAD, -2.6); m.look({ col: 0x9b9387, rough: 0.9 }); m.quad([a, t, -d], [a, t, -2.6], [a, HEAD, -2.6], [a, HEAD, -d]); shelf(m, [a, a + w], [a, a + w], t, -d, -2.6, true); m.look({ col: 0x4a4d50, rough: 0.4, metal: 0.6 }).box(a + w / 2, t + 0.55, -d - 0.05, w, 0.06, 0.06, 'n') } })
  if (near) { m.look({ col: 0x2f3236, rough: 0.5, metal: 0.3, age: 0.2 }).box(s.L / 2, TOP - 0.38, -0.02, s.L + 0.3, 0.45, 0.4, '') } else { m.look({ col: 0x2f3236, rough: 0.5 }); face(m, 0, s.L, TOP, TOP + 0.45, 0.1) }
}
const road: Draw = (m, ctx, near) => {
  const { N, W, low } = set(ctx), L = N.L, at = Array.from({ length: 15 }, (_, i) => 2.4 + i * (L - 12.5) / 14), n = at.length
  on(m, N.A, N.B, () => { slots(m, near, N, at, 2.8, low, 311, i => (n - 1 - i) % 6 === 1 || (n - 1 - i) % 6 === 2); sign(m, near, 'ESTIN', L - 2.7, TOP - 1.95, 0.35, 1.45, 0x24272b, { depth: 0.2, weight: 0.2, gap: 0.3, wide: 4.7 }); sign(m, near, 'W', L - 6, TOP - 2.4, 0.35, 1.9, 0x24272b, { depth: 0.2, weight: 0.17, wide: 1.45 }); if (near) { m.look({ col: 0x9aa0a4, rough: 0.4, metal: 0.6 }); for (let i = 0; i < 9; i++) m.box(L - 6.55 + i * 0.75, TOP - 0.5, 0.4, 0.07, 0.7, 0.07, 'b') } })
  on(m, W.A, W.B, () => slots(m, near, W, [], 1, low, 330, () => false))
}
const rest: Draw = (m, ctx, near) => {
  const { SW, E, N, low } = set(ctx), at = (l: number) => Array.from({ length: Math.floor((l - 9) / 4.1) }, (_, i) => 5 + i * 4.1)
  on(m, SW.A, SW.B, l => slots(m, near, SW, at(l), 3, low, 340, () => false)); on(m, E.A, E.B, l => slots(m, near, E, at(l), 3, low, 360, () => false)) // guess: same slots as on the road
  m.look({ tex: near ? TEX.concrete : 0, col: 0x9a958b, rough: 0.95 }).cap(B22, TOP); if (near) plinth(m, B22, G(ctx), { h: 0.5, out: 0.06 })
  // Roof garden: planter, glass rail, frangipani; behind it the plain plant tower with a creeper on one side. photo 96961
  // Solved with the camera of the photo: thin tower 9.9 m from the W end, 3 m behind the front, top TOP + 5.2; small block 3.9 m from the end, top TOP + 3.3.
  const hut = (a: number, b: number, z0: number, z1: number, hi: number, front: number) => { const f = (col: number) => (s: Side) => { m.look(render(near, col)); face(m, 0, s.L, TOP, hi) }; volume(m, near, boxOn(N, a, b, z0, z1), hi, { 0: f(front), 1: f(0xaaa497), 2: f(0xaaa497), 3: f(0xaaa497) }, { drop: 0.3 }) }
  hut(N.L - 11.1, N.L - 9.9, -3, -8.5, TOP + 5.2, 0x3c4a30); hut(N.L - 6.5, N.L - 3.9, -4, -7.5, TOP + 3.3, 0xaaa497)
  on(m, N.A, N.B, l => { m.look({ col: 0x2f4a22, rough: 1, age: 0 }); if (!near) { face(m, 6, l - 12, TOP + 0.4, TOP + 1.6, -0.8); return } m.look({ tex: TEX.lawn, col: 0x4a5d3c, rough: 1, age: 0 }).box((l - 6) / 2, TOP + 0.4, -1.1, l - 18, 0.85, 0.9, 'b'); m.glass(0xbfe0dc, 0.2, 0, 5, { rooms: ROOMS.empty, joints: 1 }); face(m, 6, l - 9.9, TOP + 0.4, TOP + 1.7, -1.9, 0, 0, 22, 1)
    for (let x = 7, i = 0; x < l - 12; i++) { const r = 0.45 + rnd(i * 3.3) * 0.4, h = 0.9 + rnd(i * 5.1) * 1.3 + (x > l - 24 ? 0.6 : 0); // Airy shrubs against the sky (plumeria): single leaves round a few bare stems, pink flowers at the tips.
      const z = -1.1 - rnd(i) * 0.4, card = (k: number, a: number, b: number, up: number, M = m) => { const m = M, q = rnd(i * 7.7 + k * 3.1), t = rnd(i * 2.9 + k * 5.7), R = r * (0.35 + 0.8 * Math.sqrt(q)) * (k % 2 ? 1 : -1); m.push().move(x + R, TOP + 0.6 + h * (up + (1.05 - up) * t), z + (rnd(k + i) - 0.3) * r).turn((rnd(k * 1.3 + i) - 0.5) * 80).tilt(-10 + (rnd(k * 2.1 + i) - 0.5) * 70).roll(rnd(k * 4.3 + i) * 180); m.quad([-a, -b, 0], [a, -b, 0], [a, b, 0], [-a, b, 0]).pop() }
      m.look({ col: 0x6b6152, rough: 1, age: 0 }); for (const e of [-0.5, 0.45]) m.bar([x, TOP + 0.5, z], [x + r * e, TOP + 0.6 + h * 0.85, z], 0.03, 0.015, 3); m.look({ col: i % 3 ? 0x4f7336 : 0x769552, rough: 0.95, age: 0 }); for (let k = 0; k < 8; k++) card(k, 0.2, 0.075, 0.25); detail(m, m => { m.look({ col: i % 3 ? 0x4f7336 : 0x769552, rough: 0.95, age: 0 }); for (let k = 8; k < 15; k++) card(k, 0.2, 0.075, 0.25, m) }); if (x > l - 34) { m.look({ col: 0xd8567a, rough: 0.8, age: 0 }); for (let k = 0; k < 4; k++) card(k + 40, 0.075, 0.06, 0.7) } x += r * 1.8 + rnd(i * 9.1) * 1.3 } })
  // Glass dome behind the letters, seen between the two huts.
  if (near) { const d = spot(N.A, N.B, N.L - 7.6, -5.5); m.glass(0xcfe3e6, 0.4, 0.2, 6, { rooms: ROOMS.empty, joints: 2, spandrel: 0 }).lathe(d[0], TOP + 0.6, d[1], [[1.5, 0], [1.5, 2.2], [1.1, 3.1], [0.01, 3.6]], 10) }
  // Low W wing. guess (raster: 14 to 20 m high)
  const lw = Math.min(...B22W.map(p => ctx.ground.base(p[0], p[1]))) - 1.5; volume(m, near, B22W, 38, Object.fromEntries(sides(B22W).map(s => [s.i, (q: Side) => { m.look(render(near)); face(m, 0, q.L, lw, 38); if (q.L > 9) curtain(m, near, q, 30.5, 2, 3.2, { tint: BLUE, mirror: 0.5, lit: 0.6, seed: 370, bay: 1.5, z: 0.04 }, 2, q.L - 2) }])), { cope: 0x2f3236 })
}
export const b22: [string, Draw][] = [['22 road front', road], ['22 rest', rest]]
