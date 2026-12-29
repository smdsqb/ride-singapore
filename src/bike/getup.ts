// Up again after a fall, where the machine really lies: onto the knees (or sitting up), to the feet, round to the side the saddle points to,
// the machine lifted by bar and saddle, turned the way it is to go, and a leg over it (that last part is rider.ts). The people pack has no clip
// for it, so it is built from key poses and inverse kinematics, starting from whatever pose the ragdoll came to rest in. Pure numbers, no three.js.
// guess: poses and times are what looks right and what the task asked for (about two and a half seconds from the road to the saddle), not a measured film.
import { ARM, B, SAVED, type Rig } from './rig.ts'
import { quat, type GroundLike } from './physics.ts'
const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v, ease = (t: number) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t) }, mix = (a: number, b: number, k: number) => a + (b - a) * k, wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
/** A pose: hips y z, pitch of hips, chest, head; left and right foot x y z pitch (ball of the foot, floor = 0); left and right hand x y z; knees out. Forward is -z. */
type Key = readonly number[]
const STAND: Key = [.915, 0, -.02, -.05, 0, /**/ -.13, .004, -.135, 0, .13, .004, -.135, 0, /**/ -.24, .90, -.05, .24, .90, -.05, /**/ .12]
/** off the stomach: one knee on the road, hands on it, then a crouch */
const PRONE: Key[] = [[.38, .18, -.9, -1.15, .45, -.15, .004, -.20, 0, .13, .03, .60, -.9, -.22, .10, -.26, .22, .10, -.30, .12], [.53, .04, -.7, -.85, .4, -.14, .004, -.20, 0, .13, .004, -.08, 0, -.17, .50, -.28, .17, .47, -.22, .2]]
/** off the back: sitting, hands behind, then a crouch */
const BACK: Key[] = [[.14, .36, .15, -.05, -.1, -.14, .004, -.17, 0, .14, .004, -.11, 0, -.26, .07, .58, .26, .07, .58, .25], [.38, .10, -.75, -.95, .4, -.14, .004, -.17, 0, .14, .004, -.11, 0, -.2, .32, -.28, .2, .32, -.28, .25]]
/** when each key is reached, s; from GO on the legs may carry him */ const T1 = .42, T2 = .68, T3 = 1.0, GO = .84
export interface Lie { x: number; y: number; z: number; heading: number; pitch: number; roll: number }
/** what is drawn of the machine */ interface Shown extends Lie { steer: number; qx: number; qy: number; qz: number; qw: number }

export class GetUp {
  on = false; /** 0 to his feet, 1 on the way, 2 lifts */ stage = 0; /** the side the saddle points to and he gets on from: 1 right, -1 left */ side = 1; /** seconds, faster with `rate` */ t = 0; rate = 1
  /** the body on the ground: world place and heading */ x = 0; y = 0; z = 0; yaw = 0; /** how far the machine is up again 0..1 */ up = 0
  private was: Lie = { x: 0, y: 0, z: 0, heading: 0, pitch: 0, roll: 0 }; private steer0 = 0; private keys = PRONE; /** the pose it starts from */ readonly saved = new Float64Array(SAVED); private K = new Float64Array(20); private at2 = [0, 0]
  private way: number[] = []; private leg = 0; private v = 0; private phase = 0; private pace = .5; private amp = 0; private mx = 0; private mz = -1; private lift = 0; private long = 1; private zb = 0; private zs = 0; private foot = [0, 0]; private turned = 0; private bend = 0
  /**
   * From the ragdoll's last pose (`rig` in a frame at ax, ay, az with the world's axes). was: the machine as it lies; heading: how it is to stand;
   * zb, zs: where along it he stands to lift and to get on (machine frame, z back).
   */
  start(rig: Rig, ax: number, ay: number, az: number, was: Lie, steer: number, heading: number, zb: number, zs: number, ground: GroundLike) {
    const P = rig.P, Q = rig.Q, c = B.chest * 4, fy = -2 * (Q[c + 1] * Q[c + 2] - Q[c] * Q[c + 3]) /* which way the chest looks */, prone = fy < 0, u = prone ? 1 : -1, w = this.was
    w.x = was.x; w.y = was.y; w.z = was.z; w.heading = was.heading; w.pitch = was.pitch; w.roll = was.roll; this.steer0 = steer; this.zb = zb; this.zs = zs; this.side = was.roll < 0 ? -1 : 1
    const dx = (P[B.neck * 3] - P[0]) * u, dz = (P[B.neck * 3 + 2] - P[2]) * u; this.yaw = Math.hypot(dx, dz) > .08 ? Math.atan2(dx, -dz) : was.heading; this.keys = prone ? PRONE : BACK; const f = this.keys[0][1]
    this.x = ax + P[0] + Math.sin(this.yaw) * f; this.z = az + P[2] - Math.cos(this.yaw) * f; this.y = ground.at(this.x, this.z, ay + .5).y; const h = -this.yaw / 2; rig.into(this.x - ax, this.y - ay, this.z - az, 0, Math.sin(h), 0, Math.cos(h)); rig.save(this.saved)
    this.long = .92 + .22 * Math.abs(wrap(heading - was.heading)); this.t = this.v = this.lift = this.up = this.leg = this.amp = this.phase = this.turned = this.bend = 0; this.stage = 0; this.on = true; this.foot[0] = this.foot[1] = 0
    // the way: straight there, or round the nearer wheel when the machine lies in between
    const s = Math.sin(was.heading), k = -Math.cos(was.heading), rx = this.x - was.x, rz = this.z - was.z, a = rx * s + rz * k, l = (-rx * k + rz * s) * this.side, e = this.spot(1, 0); this.way.length = 0
    if (l < .2 && Math.abs(a) < 1.25) { const g = a < 0 ? -1.35 : 1.35, n = this.side; if (l < -.1) this.way.push(was.x + s * g + k * .35 * n, was.z + k * g - s * .35 * n); this.way.push(was.x + s * g - k * .6 * n, was.z + k * g + s * .6 * n) } this.way.push(e[0], e[1])
  }
  /** Metres he has to walk. */
  get far() { let d = 0; for (let i = this.leg, x = this.x, z = this.z; i < this.way.length; i += 2) { d += Math.hypot(this.way[i] - x, this.way[i + 1] - z); x = this.way[i]; z = this.way[i + 1] } return d }
  /** Where he stands beside the machine while its top is r (0..1) of the way down; u leads from the place for lifting to the one for getting on. */
  private spot(r: number, u: number) { const h = this.was.heading + this.turned, s = Math.sin(h), k = -Math.cos(h), d = (.42 + .98 * Math.abs(Math.sin(this.was.roll * r))) * this.side, b = -mix(this.zb, this.zs, u), o = this.at2; o[0] = this.was.x + s * b - k * d; o[1] = this.was.z + k * b + s * d; return o }
  /** Seconds of game time; `to` is where the machine will stand. True once he has it upright and stands beside it. */
  step(dt: number, to: Lie, ground: GroundLike) {
    dt *= this.rate; this.t += dt; const ox = this.x, oz = this.z, W = this.way; let face = this.yaw
    if (this.stage === 0 && this.t > GO) this.stage = 1
    if (this.stage === 1) {
      const rest = this.far, dx = W[this.leg] - this.x, dz = W[this.leg + 1] - this.z, d = Math.hypot(dx, dz); this.v = Math.min(this.v + 8 * dt, clamp(rest * 1.5, 1.4, 2.7), Math.sqrt(12 * rest) + .25); const go = Math.min(d, this.v * dt); if (d > 1e-4) { this.x += dx / d * go; this.z += dz / d * go }
      if (d - go < .02) { if (this.leg + 2 < W.length) this.leg += 2; else { this.stage = 2; this.lift = 0 } } this.bend = Math.min(.45, this.bend + (rest < .45 && this.t > T3 ? dt / .42 : 0)); face = rest > .7 ? Math.atan2(dx, -dz) : this.was.heading - this.side * Math.PI / 2
    } else if (this.stage === 2) {
      this.lift += dt / this.long; this.bend = Math.min(1, this.bend + dt / .42); const L = Math.min(1, this.lift), u = ease((L - .54) / .35), k = 1 - Math.exp(-dt * 26); this.up = ease((L - .20) / .58); this.turned = wrap(to.heading - this.was.heading) * this.up; const e = this.spot(1 - this.up, u)
      this.x += (e[0] + (to.x - this.was.x) * this.up - this.x) * k; this.z += (e[1] + (to.z - this.was.z) * this.up - this.z) * k; face = this.was.heading + this.turned - this.side * Math.PI / 2 * (1 - u)
    }
    { const d = wrap(face - this.yaw) * (1 - Math.exp(-dt * (this.stage === 2 ? 16 : 9))), top = 6.5 * dt; this.yaw += clamp(d, -top, top) } const g = ground.at(this.x, this.z, this.y + .5).y; if (Math.abs(g - this.y) < .7) this.y += (g - this.y) * (1 - Math.exp(-dt * 18))
    // the legs follow the way the body really goes: forwards, sideways or back
    const mx = this.x - ox, mz = this.z - oz, m = Math.hypot(mx, mz), v = dt > 0 ? m / dt : 0, sn = Math.sin(this.yaw), c = Math.cos(this.yaw); this.amp += (Math.min(1, v / .9) - this.amp) * (1 - Math.exp(-dt * 12)); if (m > 1e-5) { const k = 1 - Math.exp(-dt * 13); this.mx += ((mx * c + mz * sn) / m - this.mx) * k; this.mz += ((-mx * sn + mz * c) / m - this.mz) * k } this.pace += (clamp(.30 + .15 * v, .32, .66) - this.pace) * (1 - Math.exp(-dt * 10)); this.phase = (this.phase + m / (2 * this.pace)) % 1
    for (let q = 0; q < 2; q++) { const s = q ? 1 : -1, h = ground.at(this.x + c * .13 * s + sn * .13, this.z + sn * .13 * s - c * .13, this.y + .3).y - this.y; this.foot[q] += ((Math.abs(h) < .3 ? h : 0) - this.foot[q]) * (1 - Math.exp(-dt * 16)) }
    return this.stage === 2 && this.lift >= 1
  }
  /** The machine between lying and standing: `p` comes in as it will stand. */
  machine(p: Shown) { const k = this.up, w = this.was; p.x = mix(w.x, p.x, k); p.y = mix(w.y, p.y, k); p.z = mix(w.z, p.z, k); p.heading = w.heading + wrap(p.heading - w.heading) * k; p.pitch = mix(w.pitch, p.pitch, k); p.roll = mix(w.roll, p.roll, k); p.steer = mix(this.steer0, p.steer, k); quat(p.heading, p.pitch, p.roll, p) }
  /** The body, in its own frame: at (x, y, z), turned by yaw. holds: world places of the grip on his side, the saddle, the other grip. */
  pose(g: Rig, holds: ArrayLike<number>) {
    const K = this.K, t = this.t, A = this.keys, a = t < T1 ? 0 : t < T2 ? 1 : 2, k = a === 0 ? 1 : ease(a === 1 ? (t - T1) / (T2 - T1) : (t - T2) / (T3 - T2)), from = a === 2 ? A[1] : A[0], to = a === 0 ? A[0] : a === 1 ? A[1] : STAND; for (let i = 0; i < 20; i++) K[i] = mix(from[i], to[i], k)
    if (a === 1) for (const i of [6, 10]) if (Math.abs(to[i + 1] - from[i + 1]) > .1) K[i] += Math.sin(k * Math.PI) * .07 // the foot that comes forward is lifted
    // walking: feet that stand still on the road, arms against the legs
    const w = this.amp * ease((t - GO) / .16), S = this.pace; K[0] -= w * (.055 + .012 * Math.cos(this.phase * 4 * Math.PI)); K[2] -= w * .05; K[3] -= w * .10
    for (let q = 0; q < 2; q++) {
      const o = 5 + q * 4, h = 13 + (1 - q) * 3, f = (this.phase + q * .5) % 1, down = f < .6, r = down ? mix(-.6, .6, f / .6) : mix(.6, -.6, ease((f - .6) / .4)), up = down ? 0 : Math.sin((f - .6) / .4 * Math.PI)
      K[o] = mix(K[o], (q ? .11 : -.11) - this.mx * r * S, w); K[o + 1] += this.foot[q] * Math.min(1, t / T2) + w * up * .11; K[o + 2] = mix(K[o + 2], -.135 - this.mz * r * S, w); K[o + 3] = mix(K[o + 3], down ? Math.min(0, .1 - r) * 1.1 : mix(-.55, 0, ease((f - .6) / .3)) - .1 * up, w)
      K[h + 1] += w * .03; K[h + 2] -= w * this.mz * r * S * .45
    }
    // lifting: down to what lies there, and up with it
    if (this.bend > 0) {
      const sn = Math.sin(this.yaw), cs = Math.cos(this.yaw), own = this.side > 0 ? 1 : 0, bend = ease(this.bend), u = ease((this.lift - .68) / .28), at = (i: number, c: number) => { const x = holds[i * 3] - this.x, z = holds[i * 3 + 2] - this.z; return c === 0 ? x * cs + z * sn : c === 1 ? holds[i * 3 + 1] - this.y : -x * sn + z * cs }
      const q = bend * clamp(1 - Math.min(at(0, 1), at(1, 1)) / .8, 0, 1); K[0] = mix(K[0], .42, q); K[1] = mix(K[1], .20, q); K[2] = mix(K[2], -.85, q); K[3] = mix(K[3], -1.32, q); K[4] = mix(K[4], .75, q); K[19] = mix(K[19], .3, q)
      for (let c = 0; c < 3; c++) { const o = 13 + own * 3 + c, e = 13 + (1 - own) * 3 + c, y = c === 1 ? .05 : 0; K[o] = mix(K[o], at(0, c) + y, bend); K[e] = mix(K[e], mix(at(1, c), at(2, c), u) + y, bend) }
    }
    g.trunk(0, K[0], K[1], K[2], 0, 0, K[3], 0, 0); g.head(K[3] * .35 + K[4], 0, 0)
    for (let s = 0; s < 2; s++) { const o = 5 + s * 4, h = 13 + s * 3; g.leg(s, K[o], K[o + 1], K[o + 2], K[o + 3], .1, K[19]); hand(g, s, K[h], K[h + 1], K[h + 2]) }
    if (t < T1) g.blend(this.saved, 1 - ease(t / T1))
  }
}
/** A free arm: the wrist on a point, elbow back and a little out (or towards px, py, pz, px outwards), the hand in line with the forearm; fist: fingers closed, 0..1. */
export function hand(g: Rig, s: number, x: number, y: number, z: number, px = .35, py = -.4, pz = .85, fist = 0) {
  const a = s * ARM; g.limb(B.uparm + a, B.fore + a, B.hand + a, x, y, z, s ? px : -px, py, pz, 1); g.copy(B.uparm + a, B.uptwist + a); g.hang(B.uptwist + a); g.copy(B.fore + a, B.fortwist + a); g.hang(B.fortwist + a); g.copy(B.fore + a, B.hand + a); g.copy(B.fore + a, B.fing + a); g.hang(B.fing + a); if (fist > 0) g.curl(B.fing + a, s, fist * 1.0)
}
