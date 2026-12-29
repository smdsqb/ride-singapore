// The rider's skeleton: 32 bones as in docs/research/people-assets.md, posed by inverse kinematics from where the seat, the
// grips and the pedals are. Pure numbers, no three.js: safe in node tests. Nothing here allocates after the constructor.
//
// Space: the frame of the machine. x right, y up, z back; the origin is on the ground under the middle of the wheelbase.
// Every bone's rest rotation is the identity, so the "global rotation" of a bone is all there is to know about it.
export const BONES = ['hips', 'spine1', 'spine2', 'chest', 'neck', 'head', 'claviL', 'uparmL', 'uptwistL', 'foreL', 'fortwistL', 'handL', 'fingL', 'claviR', 'uparmR', 'uptwistR', 'foreR', 'fortwistR', 'handR', 'fingR', 'thighL', 'shinL', 'footL', 'toeL', 'thighR', 'shinR', 'footR', 'toeR', 'skirtF', 'skirtB', 'skirtL', 'skirtR'] as const
export const B = { hips: 0, spine1: 1, spine2: 2, chest: 3, neck: 4, head: 5, clavi: 6, uparm: 7, uptwist: 8, fore: 9, fortwist: 10, hand: 11, fing: 12, thigh: 20, shin: 21, foot: 22, toe: 23 } as const
/** Add to an arm bone for the right side; legs use LEG. */
export const ARM = 7, LEG = 4, NB = 32
export const PARENT = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 7, 9, 9, 11, 3, 13, 14, 14, 16, 16, 18, 0, 20, 21, 22, 0, 24, 25, 26, 0, 0, 0, 0]

/** Joints of the stand-in: a man of 1.74 m, arms 38 degrees out, facing -z. */
export function standRest(): Float64Array {
  const r = new Float64Array(NB * 3), put = (b: number, x: number, y: number, z: number) => { r[b * 3] = x; r[b * 3 + 1] = y; r[b * 3 + 2] = z }
  put(0, 0, .95, 0); put(1, 0, 1.04, .005); put(2, 0, 1.155, .012); put(3, 0, 1.285, .012); put(4, 0, 1.462, .022); put(5, 0, 1.548, .004)
  for (const s of [-1, 1]) {
    const a = s > 0 ? ARM : 0, l = s > 0 ? LEG : 0, sn = Math.sin(38 * Math.PI / 180), cs = Math.cos(38 * Math.PI / 180), X = (d: number) => s * (.176 + d * sn), Y = (d: number) => 1.405 - d * cs
    put(6 + a, s * .03, 1.42, .0); put(7 + a, X(0), Y(0), .016); put(8 + a, X(.14), Y(.14), .016); put(9 + a, X(.285), Y(.285), .016); put(10 + a, X(.41), Y(.41), .008); put(11 + a, X(.54), Y(.54), .0); put(12 + a, X(.63), Y(.63), -.008)
    put(20 + l, s * .092, .905, 0); put(21 + l, s * .1, .49, 0); put(22 + l, s * .105, .088, .028); put(23 + l, s * .112, .028, -.105)
  }
  put(28, 0, .9, -.1); put(29, 0, .9, .1); put(30, -.12, .9, 0); put(31, .12, .9, 0); return r
}

const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v

export class Rig {
  /** rest joints, posed joints (x y z), global rotations (x y z w) */ readonly R: Float64Array; readonly P = new Float64Array(NB * 3); readonly Q = new Float64Array(NB * 4)
  /** where the middle of a gripped bar is, from the wrist, in the rest pose: left, right */ readonly grip = new Float64Array(6)
  /** which rest direction the knuckles run along (little finger to forefinger) */ readonly knuckle = new Float64Array(6)
  private t = new Float64Array(24); private len = new Float64Array(NB)
  constructor(rest = standRest()) {
    this.R = rest; for (let b = 1; b < NB; b++) { const p = PARENT[b] * 3, o = b * 3; this.len[b] = Math.hypot(rest[o] - rest[p], rest[o + 1] - rest[p + 1], rest[o + 2] - rest[p + 2]) }
    for (let s = 0; s < 2; s++) {
      const h = (B.hand + s * ARM) * 3, f = (B.fing + s * ARM) * 3, L = this.len[B.fing + s * ARM] || 1, dx = (rest[f] - rest[h]) / L, dy = (rest[f + 1] - rest[h + 1]) / L, dz = (rest[f + 2] - rest[h + 2]) / L
      // forefinger forward (-z), palm towards the body
      let kx = dz * dx, ky = dz * dy, kz = -1 + dz * dz; const k = Math.hypot(kx, ky, kz); kx /= k; ky /= k; kz /= k; this.knuckle.set([kx, ky, kz], s * 3)
      const m = s ? 1 : -1, px = m * (dy * kz - dz * ky), py = m * (dz * kx - dx * kz), pz = m * (dx * ky - dy * kx); this.grip.set([dx * .082 + px * .03, dy * .082 + py * .03, dz * .082 + pz * .03], s * 3)
    }
    this.Q.fill(0); for (let b = 0; b < NB; b++) { this.Q[b * 4 + 3] = 1; for (let k = 0; k < 3; k++) this.P[b * 3 + k] = rest[b * 3 + k] }
  }
  /** Global rotation of a bone from pitch (nose up), yaw (to the right) and roll (to the right), radians. */
  euler(b: number, pitch: number, yaw: number, roll: number) {
    const c1 = Math.cos(pitch / 2), s1 = Math.sin(pitch / 2), c2 = Math.cos(-yaw / 2), s2 = Math.sin(-yaw / 2), c3 = Math.cos(-roll / 2), s3 = Math.sin(-roll / 2), q = this.Q, o = b * 4
    q[o] = s1 * c2 * c3 + c1 * s2 * s3; q[o + 1] = c1 * s2 * c3 - s1 * c2 * s3; q[o + 2] = c1 * c2 * s3 - s1 * s2 * c3; q[o + 3] = c1 * c2 * c3 + s1 * s2 * s3
  }
  copy(from: number, to: number) { const q = this.Q; for (let k = 0; k < 4; k++) q[to * 4 + k] = q[from * 4 + k] }
  /** Rotation of `to` a share of the way from bone a to bone b. */
  mix(a: number, b: number, k: number, to: number) {
    const q = this.Q, i = a * 4, j = b * 4, o = to * 4, d = q[i] * q[j] + q[i + 1] * q[j + 1] + q[i + 2] * q[j + 2] + q[i + 3] * q[j + 3], s = d < 0 ? -k : k, m = 1 - k
    const x = q[i] * m + q[j] * s, y = q[i + 1] * m + q[j + 1] * s, z = q[i + 2] * m + q[j + 2] * s, w = q[i + 3] * m + q[j + 3] * s, l = 1 / Math.hypot(x, y, z, w); q[o] = x * l; q[o + 1] = y * l; q[o + 2] = z * l; q[o + 3] = w * l
  }
  /** Places a joint from its parent: P = parent + parent rotation * rest offset. */
  hang(b: number) {
    const p = PARENT[b], R = this.R, o = b * 3, i = p * 3, x = R[o] - R[i], y = R[o + 1] - R[i + 1], z = R[o + 2] - R[i + 2]; this.turn(p, x, y, z, o); const P = this.P; P[o] += P[i]; P[o + 1] += P[i + 1]; P[o + 2] += P[i + 2]
  }
  /** Rotates a vector by bone b and writes it into P at offset o. */
  private turn(b: number, x: number, y: number, z: number, o: number, to: Float64Array = this.P) {
    const q = this.Q, i = b * 4, qx = q[i], qy = q[i + 1], qz = q[i + 2], w = q[i + 3], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x)
    to[o] = x + w * tx + qy * tz - qz * ty; to[o + 1] = y + w * ty + qz * tx - qx * tz; to[o + 2] = z + w * tz + qx * ty - qy * tx
  }
  /**
   * Rotation that carries the rest direction (a) with its side axis (h) onto the direction (d) with side axis (g).
   * h and g need not be square to a and d; only the part that is counts.
   */
  aim(b: number, ax: number, ay: number, az: number, hx: number, hy: number, hz: number, dx: number, dy: number, dz: number, gx: number, gy: number, gz: number) {
    let l = 1 / (Math.hypot(ax, ay, az) || 1); ax *= l; ay *= l; az *= l; l = 1 / (Math.hypot(dx, dy, dz) || 1); dx *= l; dy *= l; dz *= l
    let k = hx * ax + hy * ay + hz * az; hx -= ax * k; hy -= ay * k; hz -= az * k; l = 1 / (Math.hypot(hx, hy, hz) || 1); hx *= l; hy *= l; hz *= l
    k = gx * dx + gy * dy + gz * dz; gx -= dx * k; gy -= dy * k; gz -= dz * k; l = 1 / (Math.hypot(gx, gy, gz) || 1); gx *= l; gy *= l; gz *= l
    const cx = ay * hz - az * hy, cy = az * hx - ax * hz, cz = ax * hy - ay * hx, ex = dy * gz - dz * gy, ey = dz * gx - dx * gz, ez = dx * gy - dy * gx
    // M = [d g e] [a h c]^T
    const m00 = dx * ax + gx * hx + ex * cx, m01 = dx * ay + gx * hy + ex * cy, m02 = dx * az + gx * hz + ex * cz, m10 = dy * ax + gy * hx + ey * cx, m11 = dy * ay + gy * hy + ey * cy, m12 = dy * az + gy * hz + ey * cz, m20 = dz * ax + gz * hx + ez * cx, m21 = dz * ay + gz * hy + ez * cy, m22 = dz * az + gz * hz + ez * cz
    const q = this.Q, o = b * 4, tr = m00 + m11 + m22; let x, y, z, w
    if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; w = s / 4; x = (m21 - m12) / s; y = (m02 - m20) / s; z = (m10 - m01) / s }
    else if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; w = (m21 - m12) / s; x = s / 4; y = (m01 + m10) / s; z = (m02 + m20) / s }
    else if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; w = (m02 - m20) / s; x = (m01 + m10) / s; y = s / 4; z = (m12 + m21) / s }
    else { const s = Math.sqrt(1 + m22 - m00 - m11) * 2; w = (m10 - m01) / s; x = (m02 + m20) / s; y = (m12 + m21) / s; z = s / 4 }
    l = 1 / Math.hypot(x, y, z, w); q[o] = x * l; q[o + 1] = y * l; q[o + 2] = z * l; q[o + 3] = w * l
  }
  /**
   * Bends the limb a -> m -> e (three joints) so that e lands on the target, the middle joint pushed towards the pole.
   * `side` is the rest hinge: +1 elbows (flex turns about +x), -1 knees. Returns how far the target is out of reach, m.
   */
  limb(a: number, m: number, e: number, tx: number, ty: number, tz: number, px: number, py: number, pz: number, side: number) {
    const P = this.P, R = this.R, i = a * 3, j = m * 3, k = e * 3, l0 = Math.hypot(R[j] - R[i], R[j + 1] - R[i + 1], R[j + 2] - R[i + 2]), l1 = Math.hypot(R[k] - R[j], R[k + 1] - R[j + 1], R[k + 2] - R[j + 2])
    let dx = tx - P[i], dy = ty - P[i + 1], dz = tz - P[i + 2]; const D = Math.hypot(dx, dy, dz) || 1e-6; dx /= D; dy /= D; dz /= D; const top = (l0 + l1) * .9985, d = clamp(D, Math.abs(l0 - l1) + .02, top)
    const q = px * dx + py * dy + pz * dz; px -= dx * q; py -= dy * q; pz -= dz * q; const pl = 1 / (Math.hypot(px, py, pz) || 1e-6); px *= pl; py *= pl; pz *= pl
    const u = (l0 * l0 - l1 * l1 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l0 * l0 - u * u))
    P[j] = P[i] + dx * u + px * h; P[j + 1] = P[i + 1] + dy * u + py * h; P[j + 2] = P[i + 2] + dz * u + pz * h
    P[k] = P[i] + dx * d; P[k + 1] = P[i + 1] + dy * d; P[k + 2] = P[i + 2] + dz * d
    // hinge = pole x direction
    const hx = py * dz - pz * dy, hy = pz * dx - px * dz, hz = px * dy - py * dx
    this.aim(a, R[j] - R[i], R[j + 1] - R[i + 1], R[j + 2] - R[i + 2], side, 0, 0, P[j] - P[i], P[j + 1] - P[i + 1], P[j + 2] - P[i + 2], hx, hy, hz)
    this.aim(m, R[k] - R[j], R[k + 1] - R[j + 1], R[k + 2] - R[j + 2], side, 0, 0, P[k] - P[j], P[k + 1] - P[j + 1], P[k + 2] - P[j + 2], hx, hy, hz); return D - d
  }
  /** Hips at a point with pitch, yaw, roll; the back bends evenly up to the chest's own angles. */
  trunk(x: number, y: number, z: number, hp: number, hy: number, hr: number, cp: number, cy: number, cr: number) {
    const P = this.P; P[0] = x; P[1] = y; P[2] = z; this.euler(0, hp, hy, hr); this.hang(1); this.euler(1, hp + (cp - hp) * .3, hy + (cy - hy) * .3, hr + (cr - hr) * .3); this.hang(2)
    this.euler(2, hp + (cp - hp) * .68, hy + (cy - hy) * .68, hr + (cr - hr) * .68); this.hang(3); this.euler(3, cp, cy, cr); this.hang(4); this.hang(6); this.hang(13); this.copy(3, 6); this.copy(3, 13); this.hang(7); this.hang(14); this.hang(20); this.hang(24)
    for (let b = 28; b < 32; b++) { this.copy(0, b); this.hang(b) }
  }
  head(pitch: number, yaw: number, roll: number) { this.euler(5, pitch, yaw, roll); this.mix(3, 5, .5, 4); this.hang(5) }
  /** Arm s (0 left, 1 right) to a bar: middle of the grip and the way the bar points outwards. */
  arm(s: number, gx: number, gy: number, gz: number, ox: number, oy: number, oz: number, drop: number) {
    const a = s * ARM, R = this.R, P = this.P, h = B.hand + a, f = B.fing + a, sh = (B.uparm + a) * 3, m = s ? 1 : -1
    // fingers point the way the arm comes, pressed down over the bar
    let fx = gx - P[sh], fy = gy - P[sh + 1], fz = gz - P[sh + 2]; const l = 1 / (Math.hypot(fx, fy, fz) || 1); fx *= l; fy *= l; fz *= l; fx *= .5; fy = fy * .5 - .18 - drop; fz = fz * .6 - .5
    // the bar is the master: the knuckles lie exactly along it, the fingers as near as they can to the wanted direction
    const k = s * 3
    this.aim(h, this.knuckle[k], this.knuckle[k + 1], this.knuckle[k + 2], R[f * 3] - R[h * 3], R[f * 3 + 1] - R[h * 3 + 1], R[f * 3 + 2] - R[h * 3 + 2], -ox, -oy, -oz, fx, fy, fz)
    this.turn(h, this.grip[k], this.grip[k + 1], this.grip[k + 2], 0, this.t); const T = this.t, far = this.limb(B.uparm + a, B.fore + a, h, gx - T[0], gy - T[1], gz - T[2], m * .16, -.94, .30, 1)
    this.copy(B.uparm + a, B.uptwist + a); this.hang(B.uptwist + a); this.mix(B.fore + a, h, .5, B.fortwist + a); this.hang(B.fortwist + a); this.copy(h, f); this.hang(f); return far
  }
  /** Turns the fingers of hand s (bone b) about the line of the knuckles, radians: closes the fist. */
  curl(b: number, s: number, a: number) {
    const Q = this.Q, i = b * 4, k = s * 3, S = Math.sin(a / 2) * (s ? 1 : -1), x = this.knuckle[k] * S, y = this.knuckle[k + 1] * S, z = this.knuckle[k + 2] * S, w = Math.cos(a / 2), X = Q[i], Y = Q[i + 1], Z = Q[i + 2], W = Q[i + 3]
    Q[i] = W * x + X * w + Y * z - Z * y; Q[i + 1] = W * y - X * z + Y * w + Z * x; Q[i + 2] = W * z + X * y - Y * x + Z * w; Q[i + 3] = W * w - X * x - Y * y - Z * z
  }
  /** Leg s: ball of the foot on a point, sole tilted (pitch, toes up positive) and turned out. */
  leg(s: number, bx: number, by: number, bz: number, pitch: number, out: number, kneeOut: number) {
    const l = s * LEG, R = this.R, f = B.foot + l, t = B.toe + l, m = s ? 1 : -1; this.euler(f, pitch, m * out, 0)
    // the ball of the foot sits on the toe joint, sole below it
    this.turn(f, R[t * 3] - R[f * 3], -R[f * 3 + 1] + .004, R[t * 3 + 2] - R[f * 3 + 2], 0, this.t); const T = this.t, far = this.limb(B.thigh + l, B.shin + l, f, bx - T[0], by - T[1], bz - T[2], m * kneeOut, .25, -1, -1)
    this.copy(f, t); this.hang(t); return far
  }
  /** Shoulder to middle of the grip, as a share of the straight arm (posture fitting). */
  reach(s: number, gx: number, gy: number, gz: number) { const o = (B.uparm + s * ARM) * 3, P = this.P; return Math.hypot(gx - P[o], gy - P[o + 1], gz - P[o + 2]) / (this.len[B.fore + s * ARM] + this.boneLen(B.fore + s * ARM, B.hand + s * ARM) + .06) }
  boneLen(a: number, b: number) { const R = this.R; return Math.hypot(R[a * 3] - R[b * 3], R[a * 3 + 1] - R[b * 3 + 1], R[a * 3 + 2] - R[b * 3 + 2]) }
  /** Two vectors of four numbers a bone (real and dual part), as the shader wants them. */
  write(out: { x: number; y: number; z: number; w: number }[], first = 0) {
    const Q = this.Q, P = this.P, R = this.R, T = this.t
    for (let b = 0; b < NB; b++) {
      const i = b * 4, o = b * 3, x = Q[i], y = Q[i + 1], z = Q[i + 2], w = Q[i + 3]; this.turn(b, R[o], R[o + 1], R[o + 2], 0, T); const tx = P[o] - T[0], ty = P[o + 1] - T[1], tz = P[o + 2] - T[2], a = out[first + b * 2], d = out[first + b * 2 + 1]
      a.x = x; a.y = y; a.z = z; a.w = w; d.x = .5 * (tx * w + ty * z - tz * y); d.y = .5 * (ty * w + tz * x - tx * z); d.z = .5 * (tz * w + tx * y - ty * x); d.w = -.5 * (tx * x + ty * y + tz * z)
    }
  }
  /** The whole pose seen from a frame that is turned by the quaternion (x, y, z, w) and stands at (px, py, pz). */
  into(px: number, py: number, pz: number, x: number, y: number, z: number, w: number) {
    x = -x; y = -y; z = -z; const P = this.P, Q = this.Q
    for (let b = 0; b < NB; b++) {
      const o = b * 3, i = b * 4, vx = P[o] - px, vy = P[o + 1] - py, vz = P[o + 2] - pz, tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx); P[o] = vx + w * tx + y * tz - z * ty; P[o + 1] = vy + w * ty + z * tx - x * tz; P[o + 2] = vz + w * tz + x * ty - y * tx
      const a = Q[i], c = Q[i + 1], d = Q[i + 2], e = Q[i + 3]; Q[i] = w * a + x * e + y * d - z * c; Q[i + 1] = w * c - x * d + y * e + z * a; Q[i + 2] = w * d + x * c - y * a + z * e; Q[i + 3] = w * e - x * a - y * c - z * d
    }
  }
  /** Copy of the pose, for blending: joints then rotations. */
  save(to: Float64Array) { to.set(this.P, 0); to.set(this.Q, NB * 3) }
  /** This pose moved a share k towards a saved one (0 = stay). */
  blend(from: Float64Array, k: number) {
    if (k <= 0) return; const P = this.P, Q = this.Q, m = 1 - k; for (let i = 0; i < NB * 3; i++) P[i] = P[i] * m + from[i] * k
    for (let b = 0, o = NB * 3; b < NB; b++, o += 4) { const i = b * 4, s = Q[i] * from[o] + Q[i + 1] * from[o + 1] + Q[i + 2] * from[o + 2] + Q[i + 3] * from[o + 3] < 0 ? -k : k; const x = Q[i] * m + from[o] * s, y = Q[i + 1] * m + from[o + 1] * s, z = Q[i + 2] * m + from[o + 2] * s, w = Q[i + 3] * m + from[o + 3] * s, l = 1 / (Math.hypot(x, y, z, w) || 1); Q[i] = x * l; Q[i + 1] = y * l; Q[i + 2] = z * l; Q[i + 3] = w * l }
  }
}
export const SAVED = NB * 7
