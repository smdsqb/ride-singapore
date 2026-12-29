// Where the camera goes: behind the bike on a spring arm, or in the rider's head. Pure numbers, no three.js.
// Call update() once a frame with the interpolated pose (Bike.pose) and the outputs (Bike.out); read `out`.
// Angles as in physics.ts: heading clockwise from north, pitch up positive, roll right positive. Smoothing uses exact
// solutions of critically damped springs, so it behaves the same at 30 and at 120 frames a second.
import { quat, type BikeOut, type GroundLike, type SolidsLike } from './physics.ts'
import type { VehicleId } from './params.ts'

export interface CamPose { x: number; y: number; z: number; heading: number; pitch: number; roll: number; crank: number; bob: number }
export interface CamWorld { ground: GroundLike; solids?: SolidsLike | null }
export interface CamOut { x: number; y: number; z: number; heading: number; pitch: number; roll: number; qx: number; qy: number; qz: number; qw: number; /** vertical field of view, degrees */ fov: number; /** 0 in the head .. 1 behind the bike; hide the rider's head below 0.3 */ blend: number; /** length of the arm behind the bike now, m; hide the rider when it is below 0.8 */ arm: number }

/** Eye point: above the road and behind (-) or ahead of the middle of the frame. Chase arm: length, height of the point looked at. */
const VIEW: Record<VehicleId, { eye: number; back: number; arm: number; aim: number; rise: number }> = {
  cycle: { eye: 1.62, back: -0.12, arm: 3.5, aim: 1.15, rise: 0.75 }, scooter: { eye: 1.48, back: -0.22, arm: 3.7, aim: 1.05, rise: 0.8 }, bullet: { eye: 1.5, back: -0.2, arm: 3.9, aim: 1.05, rise: 0.8 },
}
const PI2 = Math.PI * 2
const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v
const wrap = (a: number) => { a %= PI2; return a > Math.PI ? a - PI2 : a < -Math.PI ? a + PI2 : a }
const ease = (t: number) => t * t * (3 - 2 * t)
/** Critically damped spring, exact for a target that holds still during dt. */
class Spring {
  x = 0; v = 0
  to(target: number, w: number, dt: number) { const d = this.x - target, k = this.v + w * d, e = Math.exp(-w * dt); this.x = target + (d + k * dt) * e; this.v = (this.v - w * k * dt) * e; return this.x }
  set(x: number) { this.x = x; this.v = 0 }
}

export class CameraModel {
  readonly out: CamOut = { x: 0, y: 0, z: 0, heading: 0, pitch: 0, roll: 0, qx: 0, qy: 0, qz: 0, qw: 1, fov: 66, blend: 1, arm: 3.5 }
  /** 'ride' in the rider's head, 'chase' behind the bike */ mode: 'ride' | 'chase' = 'ride'
  /** settings: camera shake 0..1, how much the horizon tilts with the bike 0..1, field of view offset in degrees */ shake = 1; tilt = 1; fov = 0
  /** hold to look back */ back = false
  private yaw = new Spring(); private ys = new Spring(); private ps = new Spring(); private rs = new Spring(); private fs = new Spring(); private turn = new Spring(); private dist = new Spring(); private cy = new Spring(); private cr = new Spring(); private grade = new Spring()
  private lx = 0; private ly = 0; private idle = 9; private mix = 0; private t = 0; private px = 0; private pz = 0; private fresh = true; private backB = 0
  private riding = { x: 0, y: 0, z: 0, h: 0, p: 0, r: 0 }; private behind = { x: 0, y: 0, z: 0, h: 0, p: 0, r: 0 }

  /** Mouse, stick or finger: radians to turn. */
  look(dx: number, dy: number) { if (dx === 0 && dy === 0) return; this.lx = clamp(this.lx + dx, -3.1, 3.1); this.ly = clamp(this.ly - dy, -0.9, 0.8); this.idle = 0 }
  /** After a teleport: start again without gliding across the map. */
  snap() { this.fresh = true }

  /** Moves a point 22 cm away from walls and posts, so that the near plane never cuts them. */
  private clear(S: SolidsLike, e: { x: number; y: number; z: number }) {
    const n = S.query(e.x, e.z, 0.5), d = S.data
    for (let it = 0; it < 2; it++) for (let i = 0; i < n.n; i++) {
      const o = n.idx[i] * 10; if (d[o + 6] > e.y || d[o + 7] < e.y) continue
      const ax = d[o + 1], az = d[o + 2], ex = d[o + 3] - ax, ez = d[o + 4] - az, l = ex * ex + ez * ez, k = l > 0 ? clamp(((e.x - ax) * ex + (e.z - az) * ez) / l, 0, 1) : 0, dx = e.x - ax - ex * k, dz = e.z - az - ez * k, q = Math.sqrt(dx * dx + dz * dz), g = 0.22 + (d[o] === 1 ? d[o + 5] : 0)
      if (q < g && q > 1e-6) { e.x += dx / q * (g - q); e.z += dz / q * (g - q) }
    }
  }
  update(dt: number, p: CamPose, o: BikeOut, w: CamWorld) {
    dt = clamp(dt, 0, 0.1); if (dt === 0 && !this.fresh) return this.out
    const V = VIEW[o.vehicle], v = Math.abs(o.speed), sh = Math.sin(p.heading), ch = Math.cos(p.heading)
    if (Math.abs(p.x - this.px) + Math.abs(p.z - this.pz) > 4 + v * dt * 3) this.fresh = true; this.px = p.x; this.pz = p.z
    this.t += dt; this.idle += dt; const crash = o.riderOff
    // look around: comes back by itself once the hand rests and the bike moves
    if (this.idle > 1.1) { const k = Math.exp(-dt * (v > 1.5 ? 3 : 0)); this.lx *= k; this.ly *= k }
    this.backB = clamp(this.backB + (this.back ? dt : -dt) * 5, 0, 1); const glance = this.lx + ease(this.backB) * Math.PI * (this.lx < 0 ? -1 : 1)
    if (this.fresh) { this.yaw.set(p.heading); this.ys.set(p.y); this.grade.set(p.pitch); this.ps.set(p.pitch * 0.5); this.rs.set(0); this.fs.set(0); this.turn.set(0); this.dist.set(V.arm); this.cy.set(p.y); this.cr.set(0); this.mix = this.mode === 'chase' ? 1 : 0; this.fresh = false }

    // ---- in the head: neck and back take out most of the lean, the kerb and the buzz
    const e = this.riding, climb = v * Math.sin(this.grade.to(p.pitch, 2.5, dt)), lag = this.ys.to(p.y + climb * 0.2, 10, dt) - p.y, ry = p.y + 0.15 * Math.tanh(lag / 0.15) // legs and back give up to 15 cm
    const roll = this.rs.to(crash ? 0 : p.roll, 16, dt), lean = roll * 0.9, up = V.eye, into = this.turn.to(clamp(o.yawRate * 0.22, -0.3, 0.3), 5, dt)
    let side = Math.sin(lean) * up; const nod = this.ps.to(p.pitch * 0.45 - clamp(o.gLong, -0.9, 0.5) * -0.022, 9, dt)
    const rough = clamp(Math.abs(o.gVert - 1) * 0.5, 0, 0.6) + Math.min(v, 20) * 0.006 + (o.rpm > 900 && o.vehicle !== 'cycle' ? 0.12 : 0), a = this.shake * rough * (crash ? 0 : 1)
    const bx = Math.sin(this.t * 71) * 0.6 + Math.sin(this.t * 113 + 1) * 0.4, by = Math.sin(this.t * 83 + 2) * 0.6 + Math.sin(this.t * 131) * 0.4
    if (o.pedalling) side += Math.sin(p.crank) * 0.012 * clamp(o.power / 400, 0, 1)
    // a wall beside the road also stops the head: first it may not lean through it, then it keeps a hand's breadth away
    if (w.solids && Math.abs(side) > 0.01) { const s = Math.sign(side), free = w.solids.ray(p.x + sh * V.back, p.y + 1.4, p.z - ch * V.back, ch * s, sh * s, Math.abs(side) + 0.1) - 0.1; if (Math.abs(side) > free) side = s * Math.max(0, free) }
    if (crash) { e.x += (o.riderX - e.x) * (1 - Math.exp(-dt * 12)); e.y += (o.riderY + 0.35 - e.y) * (1 - Math.exp(-dt * 10)); e.z += (o.riderZ - e.z) * (1 - Math.exp(-dt * 12)); e.p += (-0.12 - e.p) * (1 - Math.exp(-dt * 4)); e.r *= Math.exp(-dt * 4) } else {
      e.x = p.x + sh * V.back + ch * side; e.z = p.z - ch * V.back + sh * side; e.y = ry + up * Math.cos(lean) + clamp(p.bob, -0.12, 0.12) * 0.6 + a * by * 0.004; if (w.solids) this.clear(w.solids, e)
      e.h = p.heading + into + glance; e.p = nod - 0.05 + this.ly + a * bx * 0.0016; e.r = roll * 0.42 * this.tilt * Math.cos(glance)
    }

    // ---- behind the bike: an arm that swings round after it, shortened by walls
    const O = this.out, c = this.behind, tx = crash ? (o.riderX + p.x) / 2 : p.x, tz = crash ? (o.riderZ + p.z) / 2 : p.z
    let to = p.heading; if (v > 2.5 && !crash) { const course = Math.atan2(o.vx, -o.vz); to = p.heading + clamp(wrap(course - p.heading), -0.6, 0.6) * 0.5 }
    this.yaw.x = to + wrap(this.yaw.x - to); this.yaw.to(to, crash ? 1.5 : 3.2 + 3 * Math.min(1, v / 8), dt)
    const h = this.yaw.x + glance, low = clamp(this.ly, -0.5, 0.55), ty = this.cy.to(p.y, 9, dt) + V.aim, want = V.arm * (1 + 0.012 * v) + (crash ? 1 : 0), tilt = Math.atan2(V.rise, V.arm) - low * 0.9, flat = Math.cos(tilt), rise = Math.sin(tilt), dx = -Math.sin(h), dz = Math.cos(h)
    let free = want + 0.45
    if (w.solids) { const S = w.solids, q = want * flat + 0.5
      // three rays, a hand's breadth apart. A wall counts if it is still there at the height where the arm passes it.
      for (let i = -1; i <= 1; i++) { const ox = tx - dz * 0.22 * i, oz = tz + dx * 0.22 * i; let r = S.ray(ox, ty, oz, dx, dz, q); if (r < q) { const y2 = ty + rise / flat * r; r = Math.min(S.ray(ox, y2, oz, dx, dz, q), S.ray(ox, y2 - 0.25, oz, dx, dz, q)) } else r = S.ray(ox, ty + rise * want * 0.8, oz, dx, dz, q); if (r < q) free = Math.min(free, r / flat) } }
    const reach = clamp(free - 0.45, 0.08, want); if (reach < this.dist.x) this.dist.set(reach); else this.dist.to(reach, 3.5, dt); const d = this.dist.x
    c.x = tx + dx * flat * d; c.z = tz + dz * flat * d; c.y = ty + rise * d + 0.85 * ease(clamp(1 - d / 1.3, 0, 1)); O.arm = d; const gy = w.ground.at(c.x, c.z, Math.max(p.y, c.y - 0.9)).y; if (gy < p.y + 3 && c.y < gy + 0.35) c.y = gy + 0.35
    c.h = h; c.p = Math.atan2(ty - c.y, Math.max(0.3, flat * d)) + 0.06; c.r = this.cr.to(crash ? 0 : p.roll * 0.13 * this.tilt, 6, dt) * Math.cos(glance)

    // ---- blend and lens
    this.mix = clamp(this.mix + (this.mode === 'chase' || crash ? dt : -dt) / 0.45, 0, 1); const k = ease(this.mix)
    if (!crash) { const s = this.behind; s.h = e.h + wrap(s.h - e.h) }
    O.x = e.x + (c.x - e.x) * k; O.y = e.y + (c.y - e.y) * k; O.z = e.z + (c.z - e.z) * k; O.heading = wrap(e.h + wrap(c.h - e.h) * k); O.pitch = e.p + (c.p - e.p) * k; O.roll = e.r + (c.r - e.r) * k; O.blend = k
    const fast = clamp((v - 4) / 28, 0, 1); O.fov = 70 - 8 * k + this.fov + this.fs.to(13 * fast * (2 - fast) * (1 - 0.25 * k), 2.2, dt); quat(O.heading, O.pitch, O.roll, O)
    return O
  }
}
