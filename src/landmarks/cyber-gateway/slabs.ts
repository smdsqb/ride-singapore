import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { clad } from './gate'
import { type Block, bx, C, courtZ, DECK, DEEP, GAP, glassZ, half, MID, type P, PIERS, ROOF, sheet, ST, TOP, type V, world } from './frame'
/** Ends of the slabs between their gates, and the two glass bays left and right of the drum. */
const ends = (b: Block): P => [b.x0 - DEEP + 0.02, b.x1 + DEEP - 0.02]
export const bays = (b: Block): P[] => [[ends(b)[0], GAP[0]], [GAP[1], ends(b)[1]]]
const conc = (m: Mesher) => m.look({ tex: TEX.plaster_stained, col: C.conc, rough: 0.95, age: 0.7 }), white = (m: Mesher) => m.look({ tex: TEX.plaster_stained, col: 0xcfcabf, rough: 0.9, age: 0.6 })
const UV = (q: V): P => [q[0] * 0.845, q[1] * 1.69]
export const under = (ctx: Ctx, b: Block, x0: number, x1: number, z: number) => { let y = 1e9; for (let i = 0; i <= 6; i++) { const p = world(b, x0 + (x1 - x0) * i / 6, z); y = Math.min(y, ctx.ground.base(p[0], p[1])) } return y - 0.4 }
/** Leaning mirror glass from the white band over the second floor up to the parapet, five storeys, panes 1.42 m square. */
export function glass(m: Mesher, b: Block, near = true) {
  const h = half(b), Z = (y: number) => glassZ(h, y), lo = DECK + 0.95, hi = 66.05
  for (const s of [1, -1]) for (const [k, [a, e]] of bays(b).entries()) {
    const wall = (y0: number, y1: number, o = 0) => [[a, y0, s * (Z(y0) + o)], [e, y0, s * (Z(y0) + o)], [e, y1, s * (Z(y1) + o)], [a, y1, s * (Z(y1) + o)]] as V[]
    m.glass(C.glass, 0.6, 0.4, (b.id === 'E' ? 7 : 40) + k * 9 + s * 3, { joints: 1, spandrel: 0.24 }); sheet(m, wall(lo, hi), [0, 0.3, s], q => [(q[0] - a) / 1.42, (q[1] - DECK) / ST])
    clad(m); sheet(m, wall(hi, TOP - 0.05, 0.06), [0, 0.3, s], UV, TOP); sheet(m, wall(DECK, lo, 0.06), [0, 0.3, s], UV, lo)
    white(m); sheet(m, [[a, DECK, s * (Z(DECK) + 0.06)], [e, DECK, s * (Z(DECK) + 0.06)], [e, DECK, s * (Z(DECK) - 1.7)], [a, DECK, s * (Z(DECK) - 1.7)]], [0, -1, 0])
    // end walls of the bays towards the drum
    const x = k ? e === a ? a : a : e, n = k ? 1 : -1; clad(m); sheet(m, [[x, DECK, s * (h - 12)], [x, DECK, s * (Z(DECK) + 0.06)], [x, TOP - 0.05, s * (Z(TOP - 0.05) + 0.06)], [x, TOP - 0.05, s * (h - 12)]], [n, 0, 0], q => [q[2] * 0.845, q[1] * 1.69], TOP)
    if (near) { m.look({ col: 0x2a5268, rough: 0.35, metal: 0.4 }); for (let y = DECK + ST / 3; y < hi; y += ST / 3) { if (y < lo + 0.2) continue; sheet(m, [[a, y - 0.02, s * (Z(y - 0.02) + 0.015)], [e, y - 0.02, s * (Z(y - 0.02) + 0.015)], [e, y + 0.02, s * (Z(y + 0.02) + 0.015)], [a, y + 0.02, s * (Z(y + 0.02) + 0.015)]], [0, 0.3, s]) } }
  }
}
/** Below the white band: a plain wall set back in the shade with a row of windows on each floor. guess: the windows, only the first of them is seen in the photo of 2010. */
export function base(m: Mesher, ctx: Ctx, b: Block, near = true) {
  const h = half(b), z = glassZ(h, DECK) - 1.7
  for (const s of [1, -1]) for (const [a, e] of bays(b)) {
    const y0 = under(ctx, b, a, e, s * z), row = [40.8, 36.53].filter(f => f + 1 > y0 + 0.4), cut = [DECK, ...row.flatMap(f => [f + 3.1, f + 1])]
    white(m); for (let i = 0; i < cut.length; i += 2) { const y1 = cut[i], y2 = cut[i + 1] ?? y0; if (y1 > y2) sheet(m, [[a, y2, s * z], [e, y2, s * z], [e, y1, s * z], [a, y1, s * z]], [0, 0, s], undefined, DECK) }
    for (const f of row) { m.glass(0x5b7f84, 0.5, 0.5, 11 + s, { joints: 2, spandrel: 0 }); sheet(m, [[a, f + 1, s * (z - 0.2)], [e, f + 1, s * (z - 0.2)], [e, f + 3.1, s * (z - 0.2)], [a, f + 3.1, s * (z - 0.2)]], [0, 0, s], q => [q[0] / 1.42, (q[1] - f - 1) / 2.1])
      if (!near) continue; white(m); for (const [y, n] of [[f + 1, 1], [f + 3.1, -1]]) sheet(m, [[a, y, s * z], [e, y, s * z], [e, y, s * (z - 0.2)], [a, y, s * (z - 0.2)]], [0, n, 0]); for (let x = a - 4.26; x > e + 1; x -= 8.53) bx(m, x - 0.3, x + 0.3, f + 1, f + 3.1, s * (z - 0.2), s * z + s * 0.02, 'tb') } }
}
/** The court side: grey plastered bands leaning over the court, a ribbon of windows 1.63 m high on every floor, slanted piers. */
export function court(m: Mesher, ctx: Ctx, b: Block, s: number, near = true) {
  const [a, e] = ends(b), R = 0.38, floors = Array.from({ length: b.n - 1 }, (_, k) => ROOF - (k + 1) * ST), xs = [[a, GAP[0]], [GAP[1], e]] as const, top = ROOF + 0.9, y0 = Math.min(b.floor, under(ctx, b, a, e, s * 14)) - 0.3
  const band = (x0: number, x1: number, u: number, v: number, o = 0) => sheet(m, [[x0, u, s * (courtZ(u) + o)], [x1, u, s * (courtZ(u) + o)], [x1, v, s * (courtZ(v) + o)], [x0, v, s * (courtZ(v) + o)]], [0, 0, -s], undefined, top)
  for (const [p, q] of xs) {
    const piers = PIERS.filter(x => x < p && x > q), f1 = b.floor + 3.1
    conc(m); let v = top; for (const f of floors) { band(p, q, f + 2.63, v); v = f + 1 } band(p, q, f1, v); band(p, q, y0, b.floor + 0.12)
    for (const f of floors) { conc(m); for (const x of piers) band(x + 0.43, x - 0.43, f + 1, f + 2.63)
      if (near) for (const [y, n] of [[f + 1, 1], [f + 2.63, -1]]) sheet(m, [[p, y, s * courtZ(y)], [q, y, s * courtZ(y)], [q, y, s * (courtZ(y) + R)], [p, y, s * (courtZ(y) + R)]], [0, n, 0])
      if (near) for (const x of piers) for (const n of [1, -1]) sheet(m, [[x + n * 0.43, f + 1, s * courtZ(f + 1)], [x + n * 0.43, f + 1, s * (courtZ(f + 1) + R)], [x + n * 0.43, f + 2.63, s * (courtZ(f + 2.63) + R)], [x + n * 0.43, f + 2.63, s * courtZ(f + 2.63)]], [n, 0, 0]) }
    for (const f of floors) { m.glass(0x4d6f6c, 0.35, 0.55, Math.round(f) + (s > 0 ? 0 : 60) + (b.id === 'E' ? 0 : 120), { joints: 2, spandrel: 0 }); const o = near ? R : 0.03; sheet(m, [[p, f + 1, s * (courtZ(f + 1) + (near ? o : -o))], [q, f + 1, s * (courtZ(f + 1) + (near ? o : -o))], [q, f + 2.63, s * (courtZ(f + 2.63) + (near ? o : -o))], [p, f + 2.63, s * (courtZ(f + 2.63) + (near ? o : -o))]], [0, 0, -s], t => [t[0] / 1.42, (t[1] - f - 1) / 1.63]) }
    // ground floor. guess: glazed fronts between the piers, no photo shows them clear of the plants
    m.glass(0x9fb7b0, 0.25, 0.7, 5 + s, { rooms: 3, joints: 2, spandrel: 0.1 }); band(p, q, b.floor + 0.12, f1, 0.5); conc(m); if (near) { for (const x of piers) bx(m, x - 0.45, x + 0.45, b.floor + 0.12, f1, s * courtZ(40), s * (courtZ(40) + 0.55), 'tb'); sheet(m, [[p, f1, s * courtZ(f1)], [q, f1, s * courtZ(f1)], [q, f1, s * (courtZ(f1) + 0.5)], [p, f1, s * (courtZ(f1) + 0.5)]], [0, -1, 0]) }
  }
  // the core between the two halves stands 1.3 m further out, without windows
  conc(m); const K = (y: number) => courtZ(y) - 1.3; for (const [u, v] of [[y0, 50.2], [50.2, top + 1.2]]) { sheet(m, [[GAP[0], u, s * K(u)], [GAP[1], u, s * K(u)], [GAP[1], v, s * K(v)], [GAP[0], v, s * K(v)]], [0, 0, -s], undefined, top); for (const [x, n] of [[GAP[0], 1], [GAP[1], -1]]) sheet(m, [[x, u, s * K(u)], [x, u, s * (courtZ(u) + 0.6)], [x, v, s * (courtZ(v) + 0.6)], [x, v, s * K(v)]], [n, 0, 0], undefined, top) }
}
/** Beams across the court at every pier, each an open frame of two rails. */
export function pergola(m: Mesher, near = true) {
  white(m); const w = courtZ(66) - 0.05
  for (const x of PIERS) { bx(m, x - 0.35, x + 0.35, 66.55, 67.3, -w, w, near ? 'ns' : 'nsb'); bx(m, x - 0.35, x + 0.35, 64.8, 65.55, -w, w, near ? 'ns ' : 'nst'); if (near) bx(m, x - 0.35, x + 0.35, 65.55, 66.55, -0.85, 0.85, 'tb') }
}
/** Drum between the glass bays: panelled, flat cheeks, a bowed front with a tall bowed window, a row of fins and a second window. */
export const drumPlan = (h: number): P[] => { const o: P[] = [[GAP[0] - 0.25, h - 12], [GAP[0] - 0.6, h - 4.3]]; for (let i = 1; i < 10; i++) { const a = Math.PI * i / 10; o.push([MID + 7.5 * Math.cos(a), h - 4.3 + 2.2 * Math.sin(a)]) } o.push([GAP[1] + 0.6, h - 4.3], [GAP[1] + 0.25, h - 12]); return o }
export function drum(m: Mesher, ctx: Ctx, b: Block, near = true) {
  const h = half(b), q = drumPlan(h), T = 71.2
  for (const s of [1, -1]) {
    const y0 = under(ctx, b, GAP[0], GAP[1], s * (h - 3)); clad(m); let u = 0
    for (let i = 0; i + 1 < q.length; i++) { const [a, c] = [q[i], q[i + 1]], L = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = (c[1] - a[1]) / L * -1, u0 = u; u += L; sheet(m, [[a[0], y0, s * a[1]], [c[0], y0, s * c[1]], [c[0], T, s * c[1]], [a[0], T, s * a[1]]], [i === 0 ? 1 : i === q.length - 2 ? -1 : nx * 0, 0, i === 0 || i === q.length - 2 ? 0 : s], t => [(u0 + Math.hypot(t[0] - a[0], t[2] * s - a[1])) * 0.845, t[1] * 1.69], T) }
    m.look({ tex: TEX.concrete, col: 0x9b968c, age: 0.7 }); m.push(); sheet(m, q.map(p => [p[0], T, s * p[1]] as V), [0, 1, 0]); m.pop()
    // windows follow the bow, from the third to the eighth side
    const win = (y1: number, y2: number, k0: number, k1: number, v: number) => { for (let i = k0; i < k1; i++) { const a = q[i], c = q[i + 1], o = 0.04; sheet(m, [[a[0], y1, s * (a[1] + o)], [c[0], y1, s * (c[1] + o)], [c[0], y2, s * (c[1] + o)], [a[0], y2, s * (a[1] + o)]], [0, 0, s], t => [i + (t[0] - a[0]) / (c[0] - a[0]), (t[1] - y1) / v]) } }
    m.glass(0x5f8f94, 0.6, 0.35, 21, { joints: 1, spandrel: 0.1 }); win(58.5, 65.5, 3, 8, 3.5); win(51.2, 55.8, 4, 8, 4.6); win(67.3, 69.2, 5, 6, 1.9); if (y0 < 46) win(46.2, 49.6, 4, 8, 3.4)
    if (near) { m.look({ col: 0x31504f, rough: 0.5 }); win(56.7, 57.8, 3, 8, 1); clad(m); for (let k = 0; k < 9; k++) { const x = MID + 3.6 - k * 0.9, z = h - 4.3 + 2.2 * Math.sqrt(1 - ((x - MID) / 7.5) ** 2); bx(m, x - 0.16, x + 0.16, 56.6, 57.9, s * z, s * (z + 0.32)) } }
  }
}
/** Roof decks, low parapet on the court side, stair and lift rooms over the drum, flues, cooling units, tanks. */
export function roof(m: Mesher, b: Block, near = true) {
  const h = half(b), [a, e] = ends(b), g = glassZ(h, ROOF)
  for (const s of [1, -1]) {
    m.look({ tex: TEX.concrete, col: 0x9f9a8f, age: 0.8 }); sheet(m, [[a, ROOF, s * 8.6], [e, ROOF, s * 8.6], [e, ROOF, s * g], [a, ROOF, s * g]], [0, 1, 0])
    white(m); for (const [z, y] of [[8.6, ROOF + 0.9], [g - 0.55, TOP - 0.05]] as const) { for (const [p, q] of z < 9 ? [[a, e]] : bays(b)) { bx(m, q, p, y - 0.02, y, s * z, s * (z + (z < 9 ? 0.25 : 0.3))); sheet(m, [[p, ROOF, s * (z < 9 ? z + 0.25 : z)], [q, ROOF, s * (z < 9 ? z + 0.25 : z)], [q, y - 0.02, s * (z < 9 ? z + 0.25 : z)], [p, y - 0.02, s * (z < 9 ? z + 0.25 : z)]], [0, 0, z < 9 ? s : -s]) } }
    // the block behind the drum: laser 70.7 to 70.9
    bx(m, GAP[1] + 0.25, GAP[0] - 0.25, ROOF, 70.8, s * (h - 12), s * (h - 24)); bx(m, GAP[1] + 3, GAP[0] + 4, ROOF, 70, s * (h - 14.5), s * (h - 21))
    if (!near) continue
    // rail behind the parapet over the glass (2010: north side; guess: the others)
    m.look({ col: 0xc9c7c1, rough: 0.5, metal: 0.4 }); for (const [p, q] of bays(b)) { const z = s * (g - 0.9); for (const y of [TOP + 0.35, TOP + 0.75]) m.bar([p, y, z], [q, y, z], 0.025, undefined, 3); for (let x = p - 0.2; x > q; x -= 2.4) m.bar([x, ROOF, z], [x, TOP + 0.75, z], 0.025, undefined, 3) }
    // two steel flues on the north side (2010 and 2020)
    if (s < 0 && b.id === 'E') { m.look({ col: 0xb9b6ae, rough: 0.35, metal: 0.8 }); for (const x of [-43.2, -45]) { m.bar([x, 69, s * (h - 13)], [x, 76.3, s * (h - 13)], 0.32, 0.32, 10); m.look({ col: 0x3b3835 }); m.lathe(x, 76.3, s * (h - 13), [[0.45, 0], [0.5, 0.25], [0, 0.55]], 10); m.look({ col: 0xb9b6ae, rough: 0.35, metal: 0.8 }) } }
    // cooling units in rows, tanks. guess: how many; seen in 2010 on the north side and over the north wing
    for (let k = 0; k < 14; k++) { const x = (k < 7 ? -9 : -66) - (k % 7) * 4.6, z = s * (g - 4.2); m.look({ tex: TEX.acp_panel, col: 0xc9c4b6, rough: 0.6, age: 0.6 }); bx(m, x - 0.9, x + 0.9, ROOF + 0.15, ROOF + 1.65, z - 0.45, z + 0.45); m.look({ col: 0x3d3b38 }); m.bar([x, ROOF + 0.95, z + s * 0.44], [x, ROOF + 0.95, z + s * 0.47], 0.52, 0.52, 10, true) }
    m.look({ col: 0x202225, rough: 0.6 }); for (let k = 0; k < 4; k++) m.lathe(GAP[1] - 5 - k * 2.6, ROOF + 0.4, s * 15, [[1.05, 0], [1.05, 1.5], [0.75, 1.75], [0.25, 1.85], [0, 1.85]], 12)
  }
}
/** Cooling units behind a rail on top of the gate to the main road, right of its northern stairs (2010). guess: that all seven are still there. */
export function crown(m: Mesher, b: Block) {
  const h = half(b), x = b.x0 - 2.2; for (let k = 0; k < 7; k++) { const z = -(h - 3.2 - k * 2.2); m.look({ tex: TEX.acp_panel, col: 0xc9c4b6, rough: 0.6, age: 0.6 }); bx(m, x - 0.5, x + 0.5, TOP + 0.12, TOP + 1.5, z - 0.85, z + 0.85); m.look({ col: 0x3d3b38 }); m.bar([x + 0.49, TOP + 0.85, z], [x + 0.52, TOP + 0.85, z], 0.52, 0.52, 10, true) }
  m.look({ col: 0xc9c7c1, rough: 0.5, metal: 0.4 }); const X = b.x0 - 0.35, a = -h + 0.5, e = -h + 19; for (const y of [TOP + 0.4, TOP + 0.75, TOP + 1.1]) m.bar([X, y, a], [X, y, e], 0.025, undefined, 3); for (let z = a; z <= e; z += 1.85) m.bar([X, TOP, z], [X, TOP + 1.1, z], 0.025, undefined, 3)
}
