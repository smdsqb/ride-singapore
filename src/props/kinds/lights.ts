import type { Shape, Kit } from '../kit'
import { SLOT } from '../kit'
import { meta } from '../meta'
import { COL, G, led, plate, post } from './parts'
const arm = (k: Kit, x0: number, y0: number, x1: number, y1: number, r = 0.03) => { const n = 4; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, f = (t: number): [number, number, number] => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * Math.sin(t * Math.PI / 2), 0]; k.bar(f(a), f(b), r, r, 6) } return k }
const farLamp = (k: Kit, h: number, arms: number[], r = 0.06) => { k.c(COL.galv, 0.5, 0.5).bar([0, 0, 0], [0, h, 0], r * 1.3, r * 0.7, 3); for (const a of arms) { k.box(a / 2, h - 0.02, 0, Math.abs(a), 0.06, 0.05); k.c(0xfff1d6, 0.3, 0, { glow: 1 }).box(a + Math.sign(a) * 0.3, h, 0, 0.6, 0.07, 0.27, '').c(COL.galv, 0.5, 0.5) } }
const twin = (h: number, a: number): Shape => ({
  near: k => { post(k, h, 0.095, 0.05, 8); k.c(COL.dark, 0.6, 0.3).box(0, 0.75, 0.1, 0.13, 0.34, 0.03); k.c(COL.galv, 0.45, 0.6); for (const s of [1, -1]) { arm(k, 0, h - 0.35, s * a, h, 0.028); led(k, s * a, h - 0.03, 0, s) } k.c(COL.galv, 0.45, 0.6).bar([0, h, 0], [0, h + 0.12, 0], 0.055, 0.02, 8) },
  mid: k => { k.c(COL.concrete, 0.95).box(0, -0.1, 0, 0.5, 0.25, 0.5); k.c(COL.galv, 0.45, 0.6).bar([0, 0.1, 0], [0, h, 0], 0.095, 0.05, 5); for (const s of [1, -1]) { k.c(COL.galv, 0.45, 0.6).bar([0, h - 0.35, 0], [s * a * 0.6, h - 0.05, 0], 0.03, 0.03, 4).bar([s * a * 0.6, h - 0.05, 0], [s * a, h, 0], 0.03, 0.03, 4); k.c(0x6b7074, 0.45, 0.5).box(s * (a + 0.31), h - 0.03, 0, 0.62, 0.09, 0.27); k.c(0xfff1d6, 0.3, 0, { glow: 1 }).box(s * (a + 0.33), h - 0.085, 0, 0.5, 0.055, 0.23, 't') } },
  far: k => farLamp(k, h, [a, -a]),
})
const single = (h: number, a: number, r = 0.085): Shape => ({
  near: k => { post(k, h, r, r * 0.55, 8); k.c(COL.dark, 0.6, 0.3).box(0, 0.75, r, 0.13, 0.34, 0.03); k.c(COL.galv, 0.45, 0.6); arm(k, 0, h - 0.4, a, h, 0.027); led(k, a, h - 0.03, 0, 1, 0.55); k.c(COL.galv, 0.45, 0.6).bar([0, h - 0.02, 0], [0, h + 0.03, 0], r * 0.6, 0.02, 8) },
  mid: k => { k.c(COL.concrete, 0.95).box(0, -0.1, 0, 0.45, 0.25, 0.45); k.c(COL.galv, 0.45, 0.6).bar([0, 0.1, 0], [0, h, 0], r, r * 0.55, 5).bar([0, h - 0.4, 0], [a, h, 0], 0.03, 0.03, 4); k.c(0x6b7074, 0.45, 0.5).box(a + 0.28, h - 0.03, 0, 0.55, 0.09, 0.26); k.c(0xfff1d6, 0.3, 0, { glow: 1 }).box(a + 0.29, h - 0.085, 0, 0.46, 0.055, 0.22, 't') },
  far: k => farLamp(k, h, [a], r * 0.8),
})
/** Thin steel sheet in the x-y plane, seen from both sides. Corners counter-clockwise from the front, convex. */
const sheet = (k: Kit, p: [number, number][], t: number, edge: boolean) => {
  const face = (z: number, nz: number) => p.map(q => k.v(q[0], q[1], z, 0, 0, nz, q[0], q[1])), F = face(t, 1), B = face(-t, -1); for (let i = 1; i + 1 < p.length; i++) k.tri(F[0], F[i], F[i + 1]).tri(B[0], B[i + 1], B[i])
  if (edge) p.forEach((q, i) => { const r = p[(i + 1) % p.length]; k.quad([q[0], q[1], t], [q[0], q[1], -t], [r[0], r[1], -t], [r[0], r[1], t]) })
}
/**
 * The lamp of Knowledge City Road and Inorbit Mall Road: every arm is one curve from the lantern across the pole into a short tail with a folded triangle; two arms cross and carry a flat wing on
 * two rods, a single one has a curved brace. Measured on kv3277305_0156, _0159 and kv3322917_0111, _0114, with the lantern as the scale (0.62 m), about +-10 %. h: height of the lantern.
 */
const bow = (h: number, two: boolean): Shape => {
  const Y = h - 0.52, white = 0xd9d8d0, arms = two ? [1, -1] : [1], C: [number, number] = [0.86, -0.9], T: [number, number] = [1.24, -0.78]
  const curve: [number, number][] = [[-T[0], T[1]], [-0.84, -0.44], [-0.42, -0.17], [0, 0], [0.45, 0.24], [0.95, 0.42], [1.45, 0.51], [1.9, 0.52]]
  const wing: [number, number, number][] = [[0, -1.72, -1.4], [0.2, -1.6, -1.39], [0.45, -1.5, -1.36], [0.75, -1.45, -1.33], [1.12, -1.43, -1.3]]   // x, underside, top
  const fold = (k: Kit, s: number, edge: boolean) => {          // on the side away from the lantern: strut from the pole to the tip, sheet between strut and arm, open towards the pole
    const m = (x: number, y: number): [number, number] => [-s * x, Y + y], flip = (p: [number, number][]) => s > 0 ? p : [...p].reverse()
    k.c(white, 0.5, 0.2); sheet(k, flip([m(0.1, -0.12), m(C[0] + 0.02, C[1]), m(C[0] + 0.06, C[1] + 0.12), m(0.66, -0.55), m(0.1, -0.06)].reverse()), 0.012, edge); sheet(k, flip([m(C[0], C[1]), m(T[0], T[1]), m(0.95, -0.52), m(0.7, -0.6)]), 0.012, edge)
  }
  return {
    near: k => {
      post(k, Y + 0.92, 0.1, 0.06, 8); k.c(COL.dark, 0.6, 0.3).box(0, 0.75, 0.1, 0.13, 0.34, 0.03)
      for (const s of arms) { k.c(COL.galv, 0.45, 0.6); for (let i = 0; i + 1 < curve.length; i++) k.bar([s * curve[i][0], Y + curve[i][1], 0], [s * curve[i + 1][0], Y + curve[i + 1][1], 0], 0.03, 0.03, 6); k.box(0, Y - 0.07, 0, 0.17, 0.16, 0.17); fold(k, s, true); led(k, s * 1.88, Y + 0.49, 0, s) }
      if (two) { k.c(white, 0.5, 0.2); for (const s of [1, -1]) { for (let i = 0; i + 1 < wing.length; i++) { const [a, b, c] = wing[i], [d, e, f] = wing[i + 1], p: [number, number][] = [[s * a, Y + b], [s * d, Y + e], [s * d, Y + f], [s * a, Y + c]]; sheet(k, s > 0 ? p : p.reverse(), 0.03, true) } k.bar([s * C[0], Y + C[1] + 0.03, 0], [s * C[0], Y - 1.33, 0], 0.011, 0.011, 4) } }
      else { k.c(COL.galv, 0.45, 0.6); const b: [number, number][] = [[-C[0], C[1]], [-0.62, -0.95], [-0.36, -1.1], [-0.15, -1.38], [-0.05, -1.75]]; for (let i = 0; i + 1 < b.length; i++) k.bar([b[i][0], Y + b[i][1], 0], [b[i + 1][0], Y + b[i + 1][1], 0], 0.025, 0.025, 5) }
    },
    mid: k => {
      k.c(COL.concrete, 0.95).box(0, -0.1, 0, 0.5, 0.25, 0.5); k.c(COL.galv, 0.45, 0.6).bar([0, 0.1, 0], [0, Y + 0.92, 0], 0.1, 0.06, 5)
      for (const s of arms) { k.c(COL.galv, 0.45, 0.6); for (const [i, j] of [[0, 3], [3, 5], [5, 7]]) k.bar([s * curve[i][0], Y + curve[i][1], 0], [s * curve[j][0], Y + curve[j][1], 0], 0.032, 0.032, 3); fold(k, s, false); k.c(0x6b7074, 0.45, 0.5).box(s * 2.19, Y + 0.49, 0, 0.62, 0.09, 0.27); k.c(0xfff1d6, 0.3, 0, { glow: 1 }).box(s * 2.2, Y + 0.435, 0, 0.5, 0.055, 0.23, 't') }
      if (two) { k.c(white, 0.5, 0.2); for (const s of [1, -1]) { const p: [number, number][] = [[0, Y - 1.72], [s * 0.45, Y - 1.5], [s * 1.12, Y - 1.43], [s * 1.12, Y - 1.3], [0, Y - 1.4]]; sheet(k, s > 0 ? p : p.reverse(), 0.03, false) } }
      else k.c(COL.galv, 0.45, 0.6).bar([-C[0], Y + C[1], 0], [-0.3, Y - 1.15, 0], 0.025, 0.025, 3).bar([-0.3, Y - 1.15, 0], [-0.05, Y - 1.75, 0], 0.025, 0.025, 3)
    },
    far: k => { farLamp(k, h, arms.map(s => s * 1.9), 0.075); k.c(COL.galv, 0.5, 0.5).bar([0, h, 0], [0, Y + 0.92, 0], 0.05, 0.05, 3); k.c(white, 0.5, 0.2); for (const s of arms) sheet(k, s > 0 ? [[-T[0], Y + T[1]], [-C[0], Y + C[1]], [0, Y - 0.05]] : [[0, Y - 0.05], [C[0], Y + C[1]], [T[0], Y + T[1]]], 0.02, false); if (two) k.box(0, Y - 1.5, 0, 2.2, 0.16, 0.06) },
  }
}
const mast = (k: Kit, lv: number) => { const h = 22, n = lv ? 6 : 10; k.c(COL.concrete, 0.95, 0, { tex: G.concrete }).box(0, -0.4, 0, 1.5, 0.75, 1.5); k.c(COL.galv, 0.5, 0.55, { tex: G.zinc }); for (const [a, b, r0, r1] of [[0.3, 8, 0.27, 0.21], [8, 15.5, 0.2, 0.15], [15.5, h, 0.14, 0.1]]) k.bar([0, a, 0], [0, b, 0], r0, r1, lv ? 6 : 12); if (!lv) { k.c(COL.dark, 0.6).box(0, 0.7, 0.24, 0.26, 0.9, 0.06); k.c(0x55585a, 0.5, 0.7).lathe(0, 0.35, 0, [[0.42, 0], [0.42, 0.03], [0.28, 0.03]], 12) }
  k.c(COL.galv, 0.5, 0.6); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; k.bar([Math.cos(a) * 0.95, h - 0.4, Math.sin(a) * 0.95], [Math.cos(b) * 0.95, h - 0.4, Math.sin(b) * 0.95], 0.035, 0.035, 4); if (i % 2 === 0) k.bar([0, h - 0.4, 0], [Math.cos(a) * 0.95, h - 0.4, Math.sin(a) * 0.95], 0.025, 0.025, 4) }
  for (let i = 0; i < 8; i++) { k.push().turn(i * 45).move(0, h - 0.62, -1.12).tilt(28); k.c(0x5e6367, 0.5, 0.5).box(0, 0, 0, 0.46, 0.4, 0.14); k.c(0xf4f6ff, 0.3, 0, { glow: 1 }).quad([0.2, 0.03, -0.075], [-0.2, 0.03, -0.075], [-0.2, 0.37, -0.075], [0.2, 0.37, -0.075], 0, 0, 1, 1); k.pop() } k.c(COL.galv, 0.5, 0.6).bar([0, h, 0], [0, h + 1.1, 0], 0.02, 0.008, 4) }
// Signals: red over amber over green, 300 mm lenses, hoods; a two-figure countdown under or beside the head.
const DIG: [number, number, number, number][] = [[0, 1, 1, 1], [1, 1, 1, 0.5], [1, 0.5, 1, 0], [0, 0, 1, 0], [0, 0.5, 0, 0], [0, 1, 0, 0.5], [0, 0.5, 1, 0.5]]
/** Slots 32..45: seven-segment figures, bits 5..18, red while red shows and green while green shows. */ export const SEG = 32
const digits = (k: Kit, x: number, y: number, z: number, w: number, h: number) => { for (let d = 0; d < 2; d++) { const x0 = x + (d - 1) * w * 1.35 + w * 0.17; DIG.forEach(([a, b, c, e], s) => { k.slot = SEG + d * 7 + s; k.c(0xffffff, 0.4); const t = w * 0.13, X0 = x0 + a * w, Y0 = y + b * h / 1, X1 = x0 + c * w, Y1 = y + e * h; if (Math.abs(b - e) < 0.01) k.quad([Math.min(X0, X1) + t * 0.6, Y0 - t, z], [Math.max(X0, X1) - t * 0.6, Y0 - t, z], [Math.max(X0, X1) - t * 0.6, Y0 + t, z], [Math.min(X0, X1) + t * 0.6, Y0 + t, z]); else k.quad([X0 - t, Math.min(Y0, Y1) + t * 0.6, z], [X0 + t, Math.min(Y0, Y1) + t * 0.6, z], [X0 + t, Math.max(Y0, Y1) - t * 0.6, z], [X0 - t, Math.max(Y0, Y1) - t * 0.6, z]) }) } k.slot = 0 }
const lens = (k: Kit, x: number, y: number, z: number, r: number, col: number, bit: number, n: number, hood = true) => { k.slot = SLOT.BIT + bit; k.c(col, 0.35); const c = k.v(x, y, z + 0.02, 0, 0, 1, 0, 0); let p = -1, f = -1; for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, v = k.v(x + Math.cos(a) * r, y + Math.sin(a) * r, z, 0, 0, 1, 0, 0); if (p >= 0) k.tri(c, p, v); else f = v; p = v } void f; k.slot = 0; if (hood) { k.c(0x141516, 0.7); const m = 7; for (let i = 0; i < m; i++) { const a = Math.PI * (-0.12 + 1.24 * i / m), b = Math.PI * (-0.12 + 1.24 * (i + 1) / m), R = r * 1.1, A: [number, number] = [x + Math.cos(a) * R, y + Math.sin(a) * R], B: [number, number] = [x + Math.cos(b) * R, y + Math.sin(b) * R]; k.quad([B[0], B[1], z], [A[0], A[1], z], [A[0], A[1], z + 0.2], [B[0], B[1], z + 0.2]).quad([A[0], A[1], z], [B[0], B[1], z], [B[0], B[1], z + 0.2], [A[0], A[1], z + 0.2]) } } }
const head = (k: Kit, x: number, y: number, z: number, lv: number, board = true, timer = true) => {
  if (board) k.c(0x141516, 0.75).box(x, y - 0.16, z - 0.06, 0.62, 1.42, 0.02, ''); k.c(0x1a1b1d, 0.6).box(x, y, z - 0.04, 0.36, 1.08, 0.18, ''); const n = lv ? 8 : 16
  lens(k, x, y + 0.9, z + 0.145, 0.145, 0xff2a1a, 0, n, !lv); lens(k, x, y + 0.54, z + 0.145, 0.145, 0xffab10, 1, n, !lv); lens(k, x, y + 0.18, z + 0.145, 0.145, 0x16e07a, 2, n, !lv)
  if (timer) { k.c(0x0d0d0e, 0.6).box(x + 0.62, y + 0.5, z - 0.02, 0.6, 0.52, 0.12, ''); k.c(0x26282a, 0.6).box(x + 0.31, y + 0.72, z - 0.01, 0.1, 0.06, 0.06); digits(k, x + 0.62, y + 0.6, z + 0.046, 0.19, 0.32) }
}
const ped = (k: Kit, x: number, y: number, z: number, lv: number) => { k.c(0x1a1b1d, 0.6).box(x, y, z, 0.28, 0.58, 0.16, ''); lens(k, x, y + 0.43, z + 0.165, 0.105, 0xff2a1a, 3, lv ? 7 : 12, !lv); lens(k, x, y + 0.15, z + 0.165, 0.105, 0x16e07a, 4, lv ? 7 : 12, !lv) }
const signalArm = (k: Kit, lv: number) => { const h = 6.2, L = 6.4
  if (!lv) post(k, h, 0.13, 0.09, 8, 0x84898c, 0.3); else k.c(0x84898c, 0.45, 0.6).bar([0, 0, 0], [0, h, 0], 0.13, 0.09, 5)
  k.c(0x84898c, 0.45, 0.6).bar([0, h - 0.35, 0], [L, h - 0.02, 0], 0.08, 0.05, lv ? 4 : 8); if (!lv) k.bar([0, h - 1.3, 0], [1.6, h - 0.3, 0], 0.03, 0.03, 5).box(0, 1.0, 0.13, 0.3, 0.5, 0.12)
  // yellow and black bands at the foot, as painted here
  for (let i = 0; i < 6; i++) k.c(i % 2 ? COL.yellow : COL.black, 0.6).bar([0, 0.22 + i * 0.3, 0], [0, 0.52 + i * 0.3, 0], 0.136 - i * 0.001, 0.135 - i * 0.001, lv ? 5 : 8)
  head(k, L - 0.3, h - 0.62, 0.12, lv); head(k, L - 3.2, h - 0.72, 0.12, lv, true, false); head(k, 0, 2.7, 0.18, lv, false, false); ped(k, -0.32, 2.3, 0, lv) }
export const lights: Record<string, Shape> = {
  lamp_twin: twin(9.5, 1.5), lamp_single: single(9, 1.6), lamp_lane: single(6.5, 0.9, 0.06), lamp_mast: { near: k => mast(k, 0), mid: k => mast(k, 1), far: k => { k.c(COL.galv, 0.5, 0.5).bar([0, 0, 0], [0, 22, 0], 0.27, 0.1, 4); k.c(0xf4f6ff, 0.3, 0, { glow: 1 }).box(0, 21.4, 0, 2.2, 0.35, 2.2, '') } },
  lamp_bow2: bow(9.5, true), lamp_bow1: bow(9, false),
  // Promenade lamp: 4 m fluted black pole with one globe lantern.
  lamp_garden: { near: k => { k.c(0x23282a, 0.45, 0.4).lathe(0, 0, 0, [[0.17, -0.1], [0.17, 0.12], [0.11, 0.2], [0.09, 0.55], [0.05, 0.7], [0.042, 3.5], [0.07, 3.55], [0.11, 3.7]], 10); k.c(0xfff0d0, 0.3, 0, { glow: 0.9 }).lathe(0, 3.7, 0, [[0.1, 0], [0.17, 0.12], [0.18, 0.3], [0.14, 0.42]], 12); k.c(0x23282a, 0.45, 0.4).lathe(0, 4.12, 0, [[0.2, 0], [0.12, 0.09], [0.02, 0.16], [0.015, 0.26]], 12) }, mid: k => { k.c(0x23282a, 0.45, 0.4).bar([0, 0, 0], [0, 3.7, 0], 0.06, 0.045, 5); k.c(0xfff0d0, 0.3, 0, { glow: 0.9 }).bar([0, 3.7, 0], [0, 4.12, 0], 0.15, 0.15, 6); k.c(0x23282a, 0.45, 0.4).bar([0, 4.12, 0], [0, 4.32, 0], 0.2, 0.02, 6) } },
  signal_arm: { near: k => signalArm(k, 0), mid: k => signalArm(k, 1), far: k => { k.c(0x84898c, 0.5, 0.5).bar([0, 0, 0], [0, 6.2, 0], 0.12, 0.09, 3).bar([0, 5.85, 0], [6.4, 6.18, 0], 0.07, 0.05, 3); for (const [x, y] of [[6.1, 5.58], [3.2, 5.48], [0, 2.7]]) { k.c(0x141516, 0.7).box(x, y, 0.1, 0.6, 1.1, 0.16, ''); for (const [d, c, b] of [[0.9, 0xff2a1a, 0], [0.54, 0xffab10, 1], [0.18, 0x16e07a, 2]]) { k.slot = SLOT.BIT + b; k.c(c, 0.4).quad([x - 0.14, y + d - 0.14, 0.2], [x + 0.14, y + d - 0.14, 0.2], [x + 0.14, y + d + 0.14, 0.2], [x - 0.14, y + d + 0.14, 0.2]); k.slot = 0 } } } },
  signal_post: { near: k => { post(k, 3.9, 0.075, 0.06, 8, 0x84898c, 0.24); for (let i = 0; i < 5; i++) k.c(i % 2 ? COL.yellow : COL.black, 0.6).bar([0, 0.17 + i * 0.3, 0], [0, 0.47 + i * 0.3, 0], 0.08, 0.079, 8); head(k, 0, 2.75, 0.1, 0, false, true); ped(k, -0.3, 2.2, 0, 0) }, mid: k => { k.c(0x84898c, 0.45, 0.6).bar([0, 0, 0], [0, 3.9, 0], 0.075, 0.06, 5); head(k, 0, 2.75, 0.1, 1, false, true); ped(k, -0.3, 2.2, 0, 1) } },
  signal_blinker: { near: k => { post(k, 3.4, 0.05, 0.045, 7, 0x84898c, 0.2); k.c(0x1a1b1d, 0.6).box(0, 2.75, 0.03, 0.36, 0.4, 0.16, ''); lens(k, 0, 2.95, 0.195, 0.145, 0xffab10, 1, 14); k.c(0x1a2c4a, 0.3, 0.3).push().move(0, 3.42, 0).tilt(-20).box(0, 0, 0, 0.5, 0.03, 0.35, '').pop() } },
  cctv_pole: { near: k => { post(k, 6.5, 0.08, 0.06, 8, 0xd4d6d6, 0.24); k.c(0xd4d6d6, 0.45, 0.4).bar([0, 6.2, 0], [1.3, 6.35, 0], 0.03, 0.03, 6); k.c(0xeceeee, 0.4).box(0.0, 1.5, 0.16, 0.42, 0.62, 0.22, ''); for (const [x, h] of [[1.25, 40], [0.7, 160], [0.2, 280]]) { k.push().move(x, 6.12, 0).turn(h).tilt(-14); k.c(0xeef0f0, 0.35).box(0, 0, 0, 0.09, 0.09, 0.3, ''); k.c(0x101214, 0.1).disc(0, 0.045, -0.155, 0.035, 0.012, 'z', 8); k.pop() } k.c(0xf1f1ef, 0.35).ball(1.05, 6.05, 0, 0.09, 0.09, 0.09, 8, 5); k.sign('cctv', 0, 2.5, 0.075, 0.42, 0.31) } },
}
void plate
const sig = { solid: [[0, 0, 0.17, 6]] } as const
meta({
  lamp_twin: { solid: [[0, 0, 0.13, 9.5]], lamp: { h: 9.4, p: 0.95, at: [[1.8, 0], [-1.8, 0]], long: 1.35 } }, lamp_single: { solid: [[0, 0, 0.12, 9]], lamp: { h: 9, p: 0.95, at: [[1.9, 0]], long: 1.35 } }, lamp_lane: { solid: [[0, 0, 0.09, 6.5]], lamp: { h: 6.5, p: 0.75, at: [[1.1, 0]], long: 1.2 } },
  lamp_bow2: { solid: [[0, 0, 0.13, 9.8]], lamp: { h: 9.4, p: 0.95, at: [[2.2, 0], [-2.2, 0]], long: 1.35 } }, lamp_bow1: { solid: [[0, 0, 0.12, 9.3]], lamp: { h: 8.9, p: 0.95, at: [[2.2, 0]], long: 1.35 } },
  lamp_mast: { solid: [[0, 0, 0.75, 22]], range: [70, 220, 700], lamp: { h: 21, p: 1, c: [0.92, 0.96, 1] } }, lamp_garden: { solid: [[0, 0, 0.14, 4]], lamp: { h: 3.8, p: 0.7, c: [1, 0.86, 0.62] } }, signal_arm: { ...sig, range: [50, 150, 420] }, signal_post: { solid: [[0, 0, 0.13, 3.9]], range: [40, 260, 261] }, signal_blinker: { solid: [[0, 0, 0.1, 3.4]] }, cctv_pole: { solid: [[0, 0, 0.13, 6.5]], range: [35, 180, 181] },
})
