// The rider thrown off: fifteen points held together by sticks (Verlet), pulled along by the body that physics.ts throws, so that it falls,
// tumbles, slides and comes to rest like a body and never like a statue. World coordinates. Pure numbers, no three.js.
import { ARM, B, LEG, PARENT, type Rig } from './rig.ts'
import type { GroundLike } from './physics.ts'
const N = 15, HIP = 0, CHEST = 1, HEAD = 2, SH = 3, EL = 5, HA = 7, TH = 9, KN = 11, FT = 13
/** bone whose joint a point follows */ const JOINT = [B.hips, B.neck, B.head, B.uparm, B.uparm + ARM, B.fore, B.fore + ARM, B.hand, B.hand + ARM, B.thigh, B.thigh + LEG, B.shin, B.shin + LEG, B.foot, B.foot + LEG]
const RAD = [.12, .11, .13, .07, .07, .045, .045, .045, .045, .11, .11, .065, .065, .06, .06]
/** pairs that keep their distance; the second list only keeps a least distance (joints that do not fold flat) */
const STICK = [[HIP, CHEST], [CHEST, HEAD], [CHEST, SH], [CHEST, SH + 1], [SH, SH + 1], [HIP, SH], [HIP, SH + 1], [SH, EL], [SH + 1, EL + 1], [EL, HA], [EL + 1, HA + 1], [HIP, TH], [HIP, TH + 1], [TH, TH + 1], [CHEST, TH], [CHEST, TH + 1], [TH, KN], [TH + 1, KN + 1], [KN, FT], [KN + 1, FT + 1]] as const
const APART = [[SH, HA, .24], [SH + 1, HA + 1, .24], [TH, FT, .36], [TH + 1, FT + 1, .36], [HIP, HEAD, .56], [CHEST, KN, .42], [CHEST, KN + 1, .42], [KN, KN + 1, .14], [FT, FT + 1, .12], [HEAD, HA, .17], [HEAD, HA + 1, .17], [HEAD, SH, .17], [HEAD, SH + 1, .17]] as const
export class Ragdoll {
  readonly p = new Float64Array(N * 3); private q = new Float64Array(N * 3); private o = new Float64Array(N * 3); private len = new Float64Array(STICK.length); on = false; /** seconds since the fall */ t = 0; still = 0
  constructor(rig: Rig) { STICK.forEach(([a, b], i) => { const j = JOINT[a] * 3, k = JOINT[b] * 3, R = rig.R; this.len[i] = Math.hypot(R[j] - R[k], R[j + 1] - R[k + 1], R[j + 2] - R[k + 2]) }) }
  /** From the riding pose. M: column-major matrix of the machine; velocity of the bike before the blow; dt of the steps to come. */
  start(rig: Rig, M: ArrayLike<number>, vx: number, vy: number, vz: number, dt: number) {
    const cx = M[12], cy = M[13], cz = M[14], sp = Math.hypot(vx, vz)
    for (let i = 0; i < N; i++) { const o = JOINT[i] * 3, x = rig.P[o], y = rig.P[o + 1], z = rig.P[o + 2], k = i * 3; this.p[k] = M[0] * x + M[4] * y + M[8] * z + cx; this.p[k + 1] = M[1] * x + M[5] * y + M[9] * z + cy; this.p[k + 2] = M[2] * x + M[6] * y + M[10] * z + cz; const up = (y - .9) * .32, a = .4 * Math.sin(i * 7.3); this.q[k] = this.p[k] - (vx * (1 + up) + a) * dt; this.q[k + 1] = this.p[k + 1] - (vy + .5 + sp * .05) * dt; this.q[k + 2] = this.p[k + 2] - (vz * (1 + up) - a) * dt }
    this.on = true; this.t = 0; this.still = 0
  }
  // ---- the machine on its side: he comes to lie beside it, not in it
  private mx = 0; private mz = 0; private fs = 0; private fc = 1; private sd = 1
  /** Where the fallen machine is: middle, heading, and the side its saddle points to (1 right, -1 left). */
  beside(x: number, z: number, heading: number, side: number) { this.mx = x; this.mz = z; this.fs = Math.sin(heading); this.fc = -Math.cos(heading); this.sd = side }
  /** How far a body there has to move sideways (along the machine's right) to lie clear of it. */
  clear(x: number, z: number) { const dx = x - this.mx, dz = z - this.mz, along = dx * this.fs + dz * this.fc, lat = (-dx * this.fc + dz * this.fs) * this.sd; if (Math.abs(along) > 1.5 || lat > 1.5 || lat < -.45) return 0; return ((lat < -.15 ? -.45 : 1.5) - lat) * this.sd * Math.min(1, this.t * 2) }
  private apart(dt: number, floor: number) {
    if (this.t < .35) return; const p = this.p, q = this.q, most = 3 * dt
    for (let k = 0; k < N * 3; k += 3) { if (p[k + 1] > floor + .4) continue; const dx = p[k] - this.mx, dz = p[k + 2] - this.mz, a = dx * this.fs + dz * this.fc, l = (-dx * this.fc + dz * this.fs) * this.sd; if (Math.abs(a) > .95 || l < 0 || l > 1) continue
      const out = Math.min(1 - l, .95 - Math.abs(a), l + .3); let ma = 0, ml = 0; if (out === 1 - l) ml = Math.min(most, out); else if (out === l + .3) ml = -Math.min(most, out); else ma = Math.sign(a) * Math.min(most, out); ml *= this.sd; const x = ma * this.fs - ml * this.fc, z = ma * this.fc + ml * this.fs; p[k] += x; q[k] += x; p[k + 2] += z; q[k + 2] += z }
  }
  step(dt: number, tx: number, ty: number, tz: number, g: GroundLike) {
    const p = this.p, q = this.q; this.t += dt; const damp = Math.exp(-dt * (this.t > .8 && this.still < 1 ? 9 : .35)), late = Math.min(1, this.t * 2.5); let mx = 0, my = 0, mz = 0
    for (let k = 0; k < N * 3; k += 3) { mx += p[k]; my += p[k + 1]; mz += p[k + 2] } mx = tx - mx / N; my = ty - .02 - my / N; mz = tz - mz / N; const pull = .02 + .10 * late
    for (let k = 0; k < N * 3; k++) { const v = (p[k] - q[k]) * damp, c = k % 3; this.o[k] = q[k] = p[k]; p[k] += v + (c === 1 ? -9.81 * dt * dt : 0); const d = (c === 0 ? mx : c === 1 ? Math.max(my - .3, 0) * .4 : mz) * pull; p[k] += d; q[k] += d * .85 }
    for (let it = 0; it < 5; it++) {
      for (let i = 0; i < STICK.length; i++) this.pull(STICK[i][0] * 3, STICK[i][1] * 3, this.len[i], false); for (const [a, b, d] of APART) this.pull(a * 3, b * 3, d, true)
      if (it === 2 || it === 4) for (let i = 0; i < N; i++) { const k = i * 3, h = g.at(p[k], p[k + 2], ty + .5).y + RAD[i], d = h - p[k + 1]; if (d > 0 && d < 1.2) { p[k + 1] = h; if (it === 4) { q[k + 1] = h + (p[k + 1] - q[k + 1]) * .1; const f = 1 - Math.min(1, dt * 14); q[k] = p[k] - (p[k] - q[k]) * f; q[k + 2] = p[k + 2] - (p[k + 2] - q[k + 2]) * f } } }
    }
    this.apart(dt, ty - .24); this.rest(dt)
  }
  private rest(dt: number) { let s = 0; for (let k = 0; k < N * 3; k++) s += (this.p[k] - this.o[k]) ** 2; this.still = Math.sqrt(s / N) / dt }
  private pull(a: number, b: number, L: number, least: boolean) { const p = this.p, x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6; if (least && d >= L) return; const k = (d - L) / d * .5; p[a] += x * k; p[a + 1] += y * k; p[a + 2] += z * k; p[b] -= x * k; p[b + 1] -= y * k; p[b + 2] -= z * k }
  /** Pose of the bones between the last two steps, in a frame that stands at (ax, ay, az) with the world's axes. */
  pose(rig: Rig, alpha: number, ax: number, ay: number, az: number) {
    const G = (i: number, c: number) => { const k = i * 3 + c; return this.q[k] + (this.p[k] - this.q[k]) * alpha - (c === 0 ? ax : c === 1 ? ay : az) }, P = rig.P, R = rig.R
    const dir = (a: number, b: number) => [G(b, 0) - G(a, 0), G(b, 1) - G(a, 1), G(b, 2) - G(a, 2)], up = dir(HIP, CHEST), sH = dir(TH, TH + 1), sC = dir(SH, SH + 1); P[0] = G(HIP, 0); P[1] = G(HIP, 1); P[2] = G(HIP, 2)
    rig.aim(0, 0, 1, 0, 1, 0, 0, up[0], up[1], up[2], sH[0], sH[1], sH[2]); rig.aim(3, 0, 1, 0, 1, 0, 0, up[0], up[1], up[2], sC[0], sC[1], sC[2]); rig.mix(0, 3, .33, 1); rig.mix(0, 3, .67, 2)
    for (const b of [1, 2, 3, 4, 6, 6 + ARM]) rig.hang(b); rig.copy(3, 6); rig.copy(3, 6 + ARM); const hd = dir(CHEST, HEAD); rig.aim(5, 0, 1, -.1, 1, 0, 0, hd[0], hd[1], hd[2], sC[0], sC[1], sC[2]); rig.mix(3, 5, .5, 4); rig.hang(5)
    for (let s = 0; s < 2; s++) {
      const a = s * ARM, l = s * LEG; rig.hang(B.uparm + a); const e = EL + s, h = HA + s, m = (c: number) => G(e, c) - (G(SH + s, c) + G(h, c)) / 2; rig.limb(B.uparm + a, B.fore + a, B.hand + a, G(h, 0), G(h, 1), G(h, 2), m(0), m(1), m(2), 1); rig.copy(B.uparm + a, B.uptwist + a); rig.hang(B.uptwist + a); rig.copy(B.fore + a, B.fortwist + a); rig.hang(B.fortwist + a); rig.copy(B.fore + a, B.hand + a); rig.copy(B.fore + a, B.fing + a); rig.hang(B.fing + a)
      rig.hang(B.thigh + l); const k = KN + s, f = FT + s, n = (c: number) => G(k, c) - (G(TH + s, c) + G(f, c)) / 2; rig.limb(B.thigh + l, B.shin + l, B.foot + l, G(f, 0), G(f, 1), G(f, 2), n(0), n(1), n(2), -1); rig.copy(B.shin + l, B.foot + l); rig.copy(B.shin + l, B.toe + l); rig.hang(B.toe + l)
    }
    for (let b = 28; b < 32; b++) { rig.copy(0, b); rig.hang(b) } void PARENT; void R
  }
}
