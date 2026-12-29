// The player's build. The model is a slim person; at load time shoulders, arms, chest, back and neck are drawn out by a smooth field of shifts around the
// joints at rest, so weights, texture and seams stay as they are. The straps of the backpack go through the same field and keep lying on the shirt.
// guess: how much; judged by eye in pictures from the front, the side and behind.
import { ARM, B } from './rig'
type V = [number, number, number]
/** shoulder joints this much further out, m */ const WIDE = .017
const bell = (d: number, r: number) => Math.exp(-(d * d) / (r * r))
/** on the trunk: centre, which way and how far, reach in x, y, z; mirrored */
const PUSH: readonly (readonly [V, V, V])[] = [
  [[.080, 1.292, -.155], [.004, .003, -.030], [.070, .056, .075]], [[.070, 1.365, -.125], [0, .002, -.015], [.085, .045, .07]], // chest
  [[.165, 1.245, .010], [.026, 0, .004], [.055, .105, .11]], [[.095, 1.330, .085], [.004, 0, .013], [.08, .10, .06]], // back
  [[.090, 1.440, .000], [.004, .020, .002], [.050, .040, .060]], [[.165, 1.035, .000], [-.009, 0, 0], [.05, .06, .15]], // neck to shoulder, waist
]
/** along a limb: joint, next joint, places on the way (0..1), how much thicker there, over what length */
type Limb = readonly [number, number, readonly (readonly [number, number, number])[]]
const ARMS: readonly Limb[] = [[B.uparm, B.fore, [[.08, .30, .30], [.56, .37, .30]]], [B.fore, B.hand, [[.24, .32, .32], [.62, .10, .30]]]]
const LEGS: readonly Limb[] = [[B.thigh, B.shin, [[.30, .10, .35]]], [B.shin, B.foot, [[.30, .10, .25]]]]

/** `rest`: joints at rest, three numbers each; changed. Returns the shift of a point with these shares of arm and leg, and its new normal. */
export function build(rest: Float64Array) {
  const old = rest.slice(); for (let b = B.uparm; b <= B.fing; b++) { rest[b * 3] -= WIDE; rest[(b + ARM) * 3] += WIDE }
  const limb = (o: V, p: V, s: number, L: readonly Limb[], step: number, w: number) => {
    let best = 9, bx = 0, by = 0, bz = 0; for (const [a, b, at] of L) {
      const i = (a + s * step) * 3, k = (b + s * step) * 3, ax = old[i], ay = old[i + 1], az = old[i + 2], dx = old[k] - ax, dy = old[k + 1] - ay, dz = old[k + 2] - az, t = ((p[0] - ax) * dx + (p[1] - ay) * dy + (p[2] - az) * dz) / (dx * dx + dy * dy + dz * dz), u = Math.max(-.25, Math.min(1, t)), rx = p[0] - ax - dx * u, ry = p[1] - ay - dy * u, rz = p[2] - az - dz * u, r = Math.hypot(rx, ry, rz) + Math.abs(t - u) * .2; if (r >= best) continue
      best = r; let g = 0; for (const [c, k, l] of at) g += k * bell(t - c, l); bx = rx * g; by = ry * g; bz = rz * g
    } o[0] += bx * w; o[1] += by * w; o[2] += bz * w
  }
  const shift = (p: V, arm: number, leg: number, strap: boolean): V => {
    const o: V = [0, 0, 0], m = p[0] < 0 ? -1 : 1, s = p[0] < 0 ? 0 : 1, X = Math.abs(p[0]), body = 1 - arm - leg
    if (arm > 0) { limb(o, p, s, ARMS, ARM, arm); o[0] += m * WIDE * arm }
    if (leg > 0) limb(o, p, s, LEGS, 4, leg)
    if (body > 0) {
      for (const [c, d, r] of PUSH) for (const q of [1, -1]) { const g = body * bell(X * q - c[0], r[0]) * bell(p[1] - c[1], r[1]) * bell(p[2] - c[2], r[2]); o[0] += m * q * d[0] * g; o[1] += d[1] * g; o[2] += d[2] * g }
      const n = strap ? 0 : body * .13 * bell(p[1] - 1.49, .04) * bell(X, .08); o[0] += p[0] * n; o[2] += (p[2] + .02) * n
      // the lower ends of the straps stood off the shirt
      if (strap && p[1] < 1.2 && X > .165 && p[2] < .12) { const f = Math.min(1, (1.2 - p[1]) / .05); o[0] -= m * (X - .165) * .72 * f }
    } return o
  }
  /** Moves point and normal; both arrays of three. */
  return (p: V, n: V, arm: number, leg: number, strap: boolean) => {
    const d = shift(p, arm, leg, strap), e = .002, c = [0, 1, 2].map(k => { const q: V = [p[0], p[1], p[2]]; q[k] += e; const f = shift(q, arm, leg, strap); return [(f[0] - d[0]) / e + (k === 0 ? 1 : 0), (f[1] - d[1]) / e + (k === 1 ? 1 : 0), (f[2] - d[2]) / e + (k === 2 ? 1 : 0)] })
    // a normal goes with the columns' cross products (the inverse transposed)
    const x = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], A = x(c[1], c[2]), F = x(c[2], c[0]), G = x(c[0], c[1]), nx = A[0] * n[0] + F[0] * n[1] + G[0] * n[2], ny = A[1] * n[0] + F[1] * n[1] + G[1] * n[2], nz = A[2] * n[0] + F[2] * n[1] + G[2] * n[2], l = 1 / (Math.hypot(nx, ny, nz) || 1)
    n[0] = nx * l; n[1] = ny * l; n[2] = nz * l; p[0] += d[0]; p[1] += d[1]; p[2] += d[2]
  }
}
