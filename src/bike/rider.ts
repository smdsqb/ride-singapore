// The rider's body on the machine: where hands, feet, hips and head go, every frame, from what the physics says. No clips: the pose is
// worked out by inverse kinematics, so hands stay on the grips and feet on the pedals whatever the bike does.
import { Vector3, type Vector4 } from 'three/webgpu'
import { B, Rig, SAVED } from './rig.ts'
import { PART, PARTS, type Model } from './cycle.ts'
import { Spring } from './camera.ts'
import { carry, type Pose } from './view.ts'
import type { BikeOut } from './physics.ts'
const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v, ease = (t: number) => t * t * (3 - 2 * t), mix = (a: number, b: number, k: number) => a + (b - a) * k
const G = new Vector3(), V = new Vector3(), O: number[] = [0, 0, 0]
export class RiderPose {
  /** 1 just beside the machine .. 0 in the saddle */ mount = 0; /** the side he gets on from: -1 left, 1 right */ from = -1; /** the pose he lay in after a fall, frame of the machine; used while `rise` > 0 */ readonly lying = new Float64Array(SAVED); rise = 0; readonly rig: Rig; /** eyes from the head joint: up, forward */ readonly eyeAt = [.078, .055]; /** eyes, in the frame of the machine */ readonly eye = { x: 0, y: 1.6, z: 0 }; /** height of the ground beside the foot that is down, machine frame */ step = 0; private t = 0
  private lean = -.2; private model!: Model; private bank = new Spring(); private dive = new Spring(); private look = new Spring(); private nod = new Spring(); private stand = new Spring(); private sway = new Spring(); private cyc = false
  constructor(rig = new Rig()) { this.rig = rig }
  /** Finds how far to bend forward so that the elbows stay a little bent. */
  fit(m: Model) { this.model = m; this.cyc = !!m.crank; const r = m.rider, s = r.seat; let best = 9; for (let a = 0; a > -.85; a -= .01) { this.rig.trunk(0, s[1] + .095, s[2], a * .55, 0, 0, a, 0, 0); const e = Math.abs(this.rig.reach(1, r.gripR[0], r.gripR[1], r.gripR[2]) - .9); if (e < best) { best = e; this.lean = a } } this.snap() }
  snap() { for (const s of [this.bank, this.dive, this.look, this.nod, this.stand, this.sway]) s.set(0) }

  pose(dq: Vector4[], p: Pose, o: BikeOut, dt: number, glance: number) {
    const m = this.model, r = m.rider, g = this.rig, cyc = this.cyc, S = r.seat; this.t += dt; if (this.mount > 0 && this.rise < .3) this.mount = Math.max(0, this.mount - dt / (Math.abs(o.speed) > .8 || o.throttle > .1 ? .35 : .95))
    const on = ease(clamp(this.mount * 1.25, 0, 1)), sw = clamp((1 - this.mount) / .85, 0, 1), down = Math.max(o.footBlend * +(o.foot !== 0), 0), side = o.foot < 0 ? 0 : 1, sd = side ? 1 : -1
    // weight: against the lean of the machine, forward under brakes, down behind the bars against the wind
    const bank = this.bank.to(clamp(-p.roll * (cyc ? .22 : .14) + clamp(o.leanWish - p.roll, -.3, .3) * .25, -.3, .3), 8, dt), dive = this.dive.to(clamp(-o.gLong * .10 - Math.max(0, o.airSpeed - 9) * (cyc ? .012 : .005), -.28, .12), 7, dt), breath = Math.sin(this.t * 1.7) * .005
    const pump = o.pedalling ? clamp(o.power / 500, 0, 1) : 0, rock = this.sway.to(cyc ? Math.sin(p.crank) * pump * .05 : 0, 14, dt), up = this.stand.to(cyc ? clamp((o.power - 330) / 250, 0, 1) * +o.pedalling : clamp(o.air * 5, 0, .5), 6, dt)
    const off = cyc ? ease(down) : 0, hy = S[1] + .095 + clamp(p.bob, -.08, .1) + up * .085 - off * .055, hz = S[2] - up * .13 - off * .17, hx = rock * .35 - bank * .10 + sd * off * .02, pitch = this.lean + dive - up * .16 + off * .10
    g.trunk(mix(hx, this.from * .40, on), mix(hy, .93, on), mix(hz, S[2] - .12, on), pitch * .55, on * -.35 * this.from, bank * .5 - p.roll * .02 + rock * .5, pitch + breath, -p.steer * .12, bank - rock * .6)
    // the head stays nearly level and looks where the bike will be
    const see = this.look.to(clamp(o.yawRate * .42 + o.steerWish * .16, -.65, .65) + clamp(glance, -1.1, 1.1) * .8, 6, dt), nod = this.nod.to(clamp(-p.pitch * .5 - o.gLong * .03, -.2, .2), 7, dt); g.head(nod - .05, see, -p.roll * .62 + bank * .2)
    for (let s = 0; s < 2; s++) {
      const q = s ? 1 : -1, grip = s ? r.gripR : r.gripL; carry(dq, PART.steer, grip, G); O[0] = grip[0] + r.bar[0] * q; O[1] = grip[1] + r.bar[1]; O[2] = grip[2] + r.bar[2]; carry(dq, PART.steer, O, V).sub(G).normalize(); g.arm(s, G.x, G.y, G.z, V.x, V.y, V.z, .06)
      // feet: on the pedal, the peg or the floorboard, or on the road
      let bx, by, bz, tilt, out = .10, knee = cyc ? .10 : .26; const pg = s ? r.pegR : r.pegL
      if (m.crank) { const k = s ? PART.pedR : PART.pedL, c = m.pivot[k]; carry(dq, k, c, V); bx = V.x; by = V.y + .013; bz = V.z - .008; const a = p.crank + (s ? 0 : Math.PI); tilt = -.10 + .20 * Math.cos(a - .7) } else { bx = pg[0]; by = pg[1] + .012; bz = pg[2] - .07; tilt = r.pegR[0] < .16 ? .12 : -.04 }
      if (s === side && down > 0) { const e = ease(clamp(down, 0, 1)), gx = q * (cyc ? .24 : .34), gz = S[2] - (cyc ? .22 : .16), gy = this.step + gx * Math.tan(p.roll) + gz * Math.tan(p.pitch); bx = mix(bx, gx, e); bz = mix(bz, gz, e); by = mix(by, gy + .004, e) + Math.sin(e * Math.PI) * .07; tilt = mix(tilt, cyc ? -.42 : -.05, e); out = mix(out, .28, e); knee = mix(knee, .25, e) }
      // getting on: the near foot stands, the far leg swings over the back
      if (this.mount > 0) { const w = this.from, gy = w * .36 * Math.tan(p.roll) + .004; if (q === w) { bx = mix(bx, w * .36, on); by = mix(by, gy, on); bz = mix(bz, S[2] - .16, on) } else { const a = clamp((sw - .1) / .75, 0, 1), arc = Math.sin(a * Math.PI), e = ease(a); bx = mix(w * .30, bx, e); by = mix(gy, by, e) + arc * (S[1] + .12 - .3); bz = mix(S[2] + .05, bz, e) + arc * .55; out = mix(.5, out, e); tilt = tilt - arc * .5 } }
      g.leg(s, bx, by, bz, tilt, out, knee)
    }
    if (this.rise > 0) { this.rise = Math.max(0, this.rise - dt / .75); g.blend(this.lying, ease(this.rise)) }
    g.write(dq, PARTS * 2); const P = g.P, h = B.head * 3, k = dt === 0 ? 1 : 1 - Math.exp(-dt * 9), E = this.eye; E.x += (P[h] * .8 - E.x) * k; E.y += (P[h + 1] + this.eyeAt[0] - E.y) * k; E.z += (P[h + 2] - this.eyeAt[1] - E.z) * k
  }
}
