import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import { beam, cheek, type Draw, foot, type Hole, lowest, NCC, on, Path, type P, shelf, type UV, wall } from './frame'
import { chiller, type Col, every, paint, panel, punch, rail, room, sheet, sign, tank } from './looks'
/**
 * NCC House, head office of NCC Limited, E of Inorbit. S front and E end from two pictures and the open aerial photo of 21 August 2026. Storeys 3.87 m, solved from the staggered windows.
 * The W half goes up to 56, the E half to a garden terrace at 47.3 under an open white frame at 54.6 to 56.
 */
export const N = new Path(NCC, true), nE = N.S[1], nN = N.S[2], nW = N.S[3], FH = 3.87, TOP = 56, TER = 47.3, BASE = 9.2, HALF = 51.3
const GREY = 0x868e95, SLAB = 0xe3e7ea, uv: UV = { bay: 1.5, fh: FH, y: 1.55 }, down = (top: number, n: number): number[] => every(top - (n - 1) * FH, n, FH)
/** Sunk upright field of dark green glass with floor lines. */
type M = Parameters<Draw>[0]
const field = (m: M, near: boolean, s0: number, s1: number, y0: number, y1: number, d: number, seed: number, pane: readonly [number, number] = PANE.darkGreen) => { sheet(m, N, s0, s1, y0, y1, near ? -d : 0.03, { ...uv, o: s0, bay: (s1 - s0) / Math.max(1, Math.round((s1 - s0) / 1.45)) }, { pane, seed, lit: 0.4, spandrel: 0.24, joints: near ? 1 : 0 }); if (!near) return
  m.look({ col: 0x3d5254, rough: 0.5, metal: 0.3 }); for (let y = Math.ceil((y0 - 1.55) / FH) * FH + 1.55; y < y1; y += FH) wall(m, N, s0, s1, y - 0.06, y + 0.06, -d + 0.04) }
export const ncc: readonly (readonly [string, Draw])[] = [
  ['S front, W half', (m, ctx, near) => {
    const G = ctx.ground.base.bind(ctx.ground), g = lowest(G, N, 0, HALF) - 1, cols: Col[] = [{ s: 5.1, w: 2.1, h: 1.5, y: [52.6] }, { s: 8.9, w: 1.7, h: 1.45, y: down(52.6, 11) }, { s: 12.4, w: 1, h: 1.05, y: down(52.9, 11) }, { s: 16.6, w: 1.3, h: 1.4, y: [52.6] }, { s: 19.6, w: 0.6, h: 0.75, y: [53] }, { s: 21.2, w: 0.6, h: 0.75, y: [53] }]
    // From the W: two upright glass strips and small windows in grey panels, white rib, sunk grey, white slab with staggered windows.
    const a: Hole = [3.8, 6.4, 14.4, 50], b: Hole = [15, 21.9, 10.4, 50.2]; punch(m, near, N, 0, 28, g, TOP, cols, panel(near, GREY), 300, 0, 0.3, [a, b]); field(m, near, a[0], a[1], a[2], a[3], 0.3, 301); field(m, near, b[0], b[1], b[2], b[3], 0.3, 303)
    m.look(paint(near, 0xeef0f1, { age: 0.25 })); beam(m, N, 27.35, 28.6, g, TOP + 0.6, near ? -0.5 : 0, 0.55, near ? 'b' : 'tb'); m.look(panel(near, 0x7a8289)); wall(m, N, 28.6, 33, g, TOP - 0.4, near ? -0.5 : 0); if (near) cheek(m, N, 33, g, TOP - 0.4, 0.7, -0.5, false)
    const st = (s: number, top: number): Col => ({ s, w: 1.15, h: 1.25, y: down(top, 11) }); punch(m, near, N, 33, 46.6, g, TOP + 0.25, [st(36.9, 51.7), st(39.8, 49.2), st(43.9, 47.4)], paint(near, SLAB, { age: 0.25 }), 310, near ? 0.7 : 0.02, 0.3)
    if (near) { cheek(m, N, 46.6, g, TOP + 0.25, 0.7, -0.5, true); shelf(m, N, 33, 46.6, TOP + 0.25, 0.7, -0.4) } m.look({ col: 0x2a3034, rough: 0.8 }); wall(m, N, 46.6, 48.1, g, TOP - 2, near ? -0.5 : 0); punch(m, near, N, 48.1, HALF, g, TER + 4, [{ s: 50, w: 1.1, h: 1.25, y: down(47.6, 10) }], panel(near, GREY), 315); m.look(panel(near, GREY)); if (near) cheek(m, N, 48.1, g, TER + 4, 0, -0.5, false); wall(m, N, 46.6, HALF, TER + 4, TOP, near ? -0.45 : 0); if (near) { shelf(m, N, 46.6, HALF, TER + 4, 0, -0.5); foot(m, N, G, 0, 27, 0.6, 0.05) }
  }],
  ['S front, E half', (m, ctx, near) => {
    const G = ctx.ground.base.bind(ctx.ground), g = lowest(G, N, HALF, nE) - 1, big: Hole = [54.5, 75.4, BASE, 44.9], third: Hole = [77.4, 85.9, BASE, 44.9], low: Hole = [79, 85.2, 3.6, 7.6]
    m.look(paint(near, 0xeef0f1, { age: 0.25 })); beam(m, N, HALF, 52.6, g, TER + 4.2, 0, 0.55, near ? 'b' : 'tb')
    punch(m, near, N, 52.6, nE, g, TER, [{ s: 90.6, w: 1.75, h: 1.45, y: down(42.8, 10) }], panel(near, GREY), 320, 0, 0.35, [big, third, low]); field(m, near, big[0], big[1], big[2], big[3], 0.35, 321); field(m, near, third[0], third[1], third[2], third[3], 0.35, 325)
    if (near) { sheet(m, N, low[0], low[1], low[2], low[3], -0.35, { bay: 1.5, o: 79, fh: 4, y: 3.5 }, { lit: 0.8, seed: 327, rooms: ROOMS.lobby }); m.look({ col: 0x2d3336, rough: 0.8 }); for (let i = 0; i < 6; i++) wall(m, N, 55.6 + i * 3.3, 57.4 + i * 3.3, 5, 7.6, 0.02) }
    // White service ledge near the top of the third field, square end posts, a short stair pole.
    m.look(paint(near, 0xf0f1f1)); beam(m, N, 75.6, 87.1, 40.6, 41.25, near ? -0.3 : 0, 1.35, near ? '' : 'tblr'); if (!near) return; rail(m, N, 75.8, 87, 41.25, 1.25, 0.9); m.look({ col: 0xe4e6e6, rough: 0.5, metal: 0.3 }); const p = N.at(77.6, 0.5); m.bar([p[0], 41.2, p[1]], [p[0], 44, p[1]], 0.12, 0.12, 6); foot(m, N, G, 52.6, 78.6, 0.6, 0.05)
  }],
  ['E end', (m, ctx, near) => {
    // Corner strip of glass, white slab with the letters and a dark slot, then glass between white ledges.
    const G = ctx.ground.base.bind(ctx.ground), g = lowest(G, N, nE, nN) - 1, e = (d: number) => nE + d; m.look(paint(near, 0xeef0f1, { age: 0.25 })); wall(m, N, nE, e(0.9), g, TER); field(m, near, e(0.9), e(6.3), 2.6, TER - 2, 0.25, 330, PANE.ribbon); m.look(paint(near, 0xeef0f1)); wall(m, N, e(0.9), e(6.3), TER - 2, TER); wall(m, N, e(0.9), e(6.3), g, 2.6)
    punch(m, near, N, e(6.3), e(20.5), g, 53.8, [{ s: e(8), w: 0.9, h: 1, y: down(43.5, 10) }], paint(near, 0xf3f4f4, { age: 0.2 }), 333, near ? 1.1 : 0.05, 0.3, [[e(13.6), e(15.1), 6, 46.5]]); m.look({ col: 0x1b2023, rough: 0.9 }); wall(m, N, e(13.6), e(15.1), 6, 46.5, near ? 0.8 : 0.08); if (near) { m.look(paint(near, 0xe6e8e9)); cheek(m, N, e(6.3), g, 53.8, 1.1, -0.4, false); cheek(m, N, e(20.5), g, 53.8, 1.1, -0.4, true); shelf(m, N, e(6.3), e(20.5), 53.8, 1.1, 0); const a = N.at(e(6.3), 0), b = N.at(e(20.5), 0); m.quad([b[0], TER, b[1]], [a[0], TER, a[1]], [a[0], 53.8, a[1]], [b[0], 53.8, b[1]]) }
    field(m, near, e(20.5), e(37.4), 2.6, TER - 0.4, 0.3, 336, PANE.ribbon); m.look(paint(near, 0xe9ebec)); wall(m, N, e(20.5), e(37.4), g, 2.6); wall(m, N, e(20.5), e(37.4), TER - 0.4, TER); for (const [y, o] of [[42.3, 0.5], [37.6, 1.9], [28.6, 0.5], [24, 1.9], [13.2, 0.5]] as const) beam(m, N, e(20.5), e(o > 1 ? 39.6 : 37.4), y, y + (o > 1 ? 0.75 : 1.1), -0.3, o, near ? '' : 'tblr'); m.look(panel(near, GREY)); wall(m, N, e(37.4), nN, g, TOP - 3); if (!near) return; foot(m, N, G, nE, nN, 0.5, 0.05)
    // Reveals of the two sunk glass fields.
    m.look(paint(near, 0xe2e5e6)); cheek(m, N, e(37.4), g, TER, 0, -0.3, false); cheek(m, N, e(0.9), g, TER, 0, -0.25, true); for (const [a, b, d, top] of [[0.9, 6.3, 0.25, TER - 2], [20.5, 37.4, 0.3, TER - 0.4]] as const) { shelf(m, N, e(a), e(b), top, 0, -d, false); shelf(m, N, e(a), e(b), 2.6, 0, -d) }
  }],
  // guess: N side and W end. No picture shows them: grey panels, the same storeys, two glass fields as on the S side.
  ['N side', (m, ctx, near) => { const g = lowest(ctx.ground.base.bind(ctx.ground), N, nN, nW) - 1, a: Hole = [nN + 12, nN + 30, BASE, 44.9], b: Hole = [nN + 58, nN + 65, 10.4, 50.2], mid = nN + 45; punch(m, near, N, nN, mid, g, TER, [8, 35, 39.5].map(d => ({ s: nN + d, w: 1.5, h: 1.45, y: down(42.8, 9) })), panel(near, GREY), 340, 0, 0.3, [a]); punch(m, near, N, mid, nW, g, TOP, [51, 54.5, 70, 75, 80, 85, 90].map(d => ({ s: nN + d, w: 1.5, h: 1.45, y: down(51.7, 11) })), panel(near, GREY), 350, 0, 0.3, [b]); field(m, near, a[0], a[1], a[2], a[3], 0.3, 341); field(m, near, b[0], b[1], b[2], b[3], 0.3, 343) }],
  ['W end', (m, ctx, near) => { const g = lowest(ctx.ground.base.bind(ctx.ground), N, nW, N.L - 0.1) - 1; punch(m, near, N, nW, N.L, g, TOP, [{ s: nW + 3.2, w: 1.5, h: 1.45, y: down(51.7, 11) }], panel(near, GREY), 360, 0, 0.3, [[nW + 6.5, nW + 11.5, 14.4, 50]]); field(m, near, nW + 6.5, nW + 11.5, 14.4, 50, 0.3, 361) }],
  ['roofs', (m, _c, near) => {
    const w: P[] = [N.at(0.001, -0.1), N.at(HALF, -0.1), N.at(nN + 45, -0.1), N.at(nW, -0.1)], d = near ? 0.9 : 0; m.look({ tex: near ? TEX.concrete : 0, col: 0x9b968c, rough: 0.95, age: 0.7 }).cap(w, TOP - d); m.look({ tex: near ? TEX.lawn : 0, col: near ? 0x5f7143 : 0x7b8066, rough: 1 }).cap([N.at(HALF, -0.1), N.at(nE, -0.1), N.at(nN, -0.1), N.at(nN + 45, -0.1)], TER - (near ? 0.6 : 0))
    m.look(panel(near, 0x8b9299)); const a = w[1], b = w[2]; m.quad([a[0], TER - 0.6, a[1]], [b[0], TER - 0.6, b[1]], [b[0], TOP, b[1]], [a[0], TOP, a[1]]); const F = N.face(20); room(m, near, 520, 181, F, 16, 9, TER - d, 4.6, 0xb4bbc1, 0xa7a49c); room(m, near, 482, 184.5, F, 12, 7, TOP - d, 3.2, 0xb4b9bd, 0xa7a49c); if (!near) return
    m.look(panel(near, GREY)); for (const [s, e] of [[0, HALF], [nN + 45, N.L - 0.001]] as const) shelf(m, N, s, e, TOP, 0.05, -0.3); m.look({ col: 0x9aa1a5, rough: 0.6 }); shelf(m, N, HALF, nE, TER, 0.05, -0.4)
    m.glass(...PANE.ribbon, 0.5, 371, { joints: 2, rooms: ROOMS.office }); wall(m, N, 55, 74, TER - 0.6, TER + 4.4, -5); wall(m, N, 74.5, 86, TER - 0.6, TER + 4.4, -7)
    // Solar panels, tilted to the S; chillers.
    for (let i = 0; i < 9; i++) for (const z of [182.6, 188.4]) { const x = 465 + i * 3.7 + (z > 185 ? 0 : 5), h = TOP + 1.3; if (x > 501 || (x > 474 && x < 490 && z < 185)) continue; m.look({ col: 0x222a35, rough: 0.35, metal: 0.3 }).quad([x, h - 0.5, z + 1.9], [x + 3.4, h - 0.5, z + 1.9], [x + 3.4, h + 0.5, z - 1.9], [x, h + 0.5, z - 1.9]); m.look({ col: 0x9da2a4, rough: 0.5, metal: 0.5 }); for (const u of [0.3, 3.1]) m.box(x + u, TOP - d, z, 0.08, 1.9, 0.08, 'tb') } chiller(m, near, 494.5, 191.5, F, 6, 2.4, TOP - d + 0.2, 2.2); for (const z of [176, 179]) tank(m, 498, z + 5, TOP - d, 0.9, 1.6)
    for (let i = 0; i < 7; i++) { m.look({ col: 0x222a35, rough: 0.35, metal: 0.3 }); const x = 512 + i * 4.4; m.quad([x, TER + 5.1, 175], [x + 4, TER + 5.1, 175], [x + 4, TER + 6, 171], [x, TER + 6, 171]) }
  }],
  ['roof frame', (m, _c, near) => {
    // Open frame over the garden terrace: broad beam on the S side, broader one with square holes at the E end, narrow one in the N; pier at the SE corner with an opening.
    const y0 = 54.6, y1 = TOP, w = near ? '' : 'b', L = paint(near, 0xeceded, { age: 0.3 }); m.look(L); beam(m, N, 47, nE + 3, y0, y1 + 0.03, -3.2, 0.9, w + 'r', true); beam(m, N, nE - 1, nN + 0.5, y0 - 0.04, y1 + 0.06, -8.5, 1.6, w, true); beam(m, N, nN, nN + 53, y0, y1 + 0.03, -2.6, 0.6, w, true)
    m.look(panel(near, GREY)); beam(m, N, 86.2, nE, TER, y0, -1.1, 0, 'tb', true); if (!near) return
    m.look({ col: 0x20292a, rough: 0.8 }); wall(m, N, 89.2, 92, TER + 1.8, y0 - 1, 0.03); for (const s of [6, 14, 22, 30]) { m.look({ col: 0x555b5f, rough: 0.8 }); shelf(m, N, nE + s, nE + s + 4, y1 + 0.08, -2, -5.6) }
    m.look(L); for (const s of [57, 64.6, 72.2, 80]) { const p = N.at(s, -0.7); m.box(p[0], TER - 0.4, p[1], 0.4, y0 - TER + 0.4, 0.4, 'tb') } for (const s of [21, 29.5, 38]) { const p = N.at(nE + s, -0.7); m.box(p[0], TER - 0.4, p[1], 0.4, y0 - TER + 0.4, 0.4, 'tb') } for (const s of [10, 22, 34, 45]) { const p = N.at(nN + s, -0.7); m.box(p[0], TER - 0.6, p[1], 0.4, y0 - TER + 0.6, 0.4, 'tb') } rail(m, N, 52.8, 86, TER, -0.3, 1); rail(m, N, nE + 20.6, nN - 0.2, TER, -0.3, 1)
  }],
  ['mast', (m, ctx, near) => {
    // Lattice mast before the big glass field, a working platform half way up: it stands in the picture and in the photo of August 2026.
    const p = N.at(73, 2.6), g = ctx.ground.base(p[0], p[1]), top = 50; m.look({ col: 0x9c968a, rough: 0.7, metal: 0.3, age: 0.6 }); m.push().move(p[0], 0, p[1]).turn(N.face(73)); if (!near) { m.box(0, g, 0, 1, top - g, 1, 'b'); m.pop(); return }
    for (const a of [-0.8, 0.8]) for (const b of [-0.8, 0.8]) m.box(a, g - 0.3, b, 0.13, top - g + 0.3, 0.13, 'tb'); m.look({ tex: PATTERN.net, pitch: 0.9, fill: 0.22, col: 0x9c968a, rough: 0.7 }, BUCKET.CUT); for (let e = 0; e < 4; e++) { m.push().turn(e * 90); m.quad([-0.8, g, 0.8], [0.8, g, 0.8], [0.8, top, 0.8], [-0.8, top, 0.8]); m.pop() }
    m.look({ col: 0x9c968a, rough: 0.7, metal: 0.3, age: 0.6 }); const n = Math.round((top - g) / 1.9); for (let k = 0; k < n; k++) for (let e = 0; e < 2; e++) { const y = g + k * (top - g) / n, q = k % 2 ? 1 : -1; m.bar([-0.8 * q, y, e ? 0.8 : -0.8], [0.8 * q, y + (top - g) / n, e ? 0.8 : -0.8], 0.045, 0.045, 3) } m.box(0, 21.6, 0, 4.6, 0.16, 2.6, '').box(0, 22.6, 1.25, 4.6, 0.06, 0.06, ''); m.pop()
  }],
  ['letters', (m, _c, near) => {
    // Four times NCC, dark blue: on the roof in the W, on the terrace, on the slab at the E end, faint on the SE pier.
    on(m, N, 21, () => sign(m, near, 'NCC', 0, TOP + 0.9, -2, 3.1, 0x26365f, 8.2, 0.8, 0.22, 0.4)); if (!near) return; m.look({ col: 0x8d9296, rough: 0.6, metal: 0.4 }); on(m, N, 21, () => { for (const x of [-3.4, -0.6, 2.6]) m.box(x, TOP - 0.9, -2.3, 0.1, 2.2, 0.1, 'tb') })
    on(m, N, 82.4, () => { m.look({ col: 0xf2f3f3, rough: 0.6, glow: 0.35 }).box(0, TER + 0.4, -0.55, 6.2, 2.5, 0.12, ''); sign(m, near, 'NCC', 0, TER + 0.85, -0.48, 1.55, 0x26365f, 4.6, 0.5, 0.22) }); on(m, N, nE + 13.4, () => sign(m, near, 'NCC', 0, 48.4, 1.1, 1.9, 0x2c3a52, 5.6, 0.8, 0.19)); on(m, N, 90.6, () => sign(m, near, 'NCC', 0, 45.2, 0.02, 0.85, 0x9aa1a7, 3, 0.1))
  }],
]
