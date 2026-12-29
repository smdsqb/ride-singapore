// How a two-wheeler falls over when somebody hits it, how it is picked up again, and how a vehicle hops when it blows up. Pure, no three.js.
// A two-wheeler falls as a rigid body seen from behind: its outline (the convex hull of the model across its length) rolls over the ground, with
// gravity, friction and a little bounce, so that it comes to rest the way the model really lies, on foot board and handlebar. A car stands on four
// springs that are not fastened to the road.
// guess: centre of mass, radius of gyration, friction and what a wooden bat passes on are round figures, chosen so that it looks right.
import type { Library } from './library.ts'

const G = 9.81, STEP = 1 / 240
/** Corners of the outline across a model (x right, y up), wheels included, going round. */
export function outline(L: Library, sh: number): Float64Array {
  const l = L.shapes[sh].lods[0], V = L.verts, I = L.index, at = new Set<number>(); for (const [i0, n] of [[l.i0, l.ni], [l.g0, l.ng]] as const) for (let k = i0; k < i0 + n; k++) at.add(V[(I[k] + l.v0) * 4])
  return hull([...at].map(w => [((w & 65535) - 32768) / 2048, ((w >>> 16) - 32768) / 2048]))
}
/** Convex hull; points closer than 2 cm to their neighbour are left out. */
export function hull(p: number[][]): Float64Array {
  p = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = (q: number[][]) => { const o: number[][] = []; for (const c of q) { while (o.length > 1) { const a = o[o.length - 2], b = o[o.length - 1]; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 1e-9) break; o.pop() } o.push(c) } o.pop(); return o }
  const all = [...half(p), ...half(p.reverse())], out: number[][] = []; for (const c of all) { const b = out[out.length - 1]; if (!b || Math.hypot(b[0] - c[0], b[1] - c[1]) > .02) out.push(c) } return Float64Array.from(out.flat())
}
/** A two-wheeler on its way down, on the ground, or being lifted. `u` is measured to its right and `f` forwards from where it stood, y up from the ground there. */
export class Fall {
  /** roll, + to the right */ a: number; w = 0; /** where the line between the wheels is, for the drawing */ u = 0; f = 0; y = 0; yaw = 0; /** still moving */ live = false; /** it stands again */ up = false; /** the side it lies on or falls to: 1 right, -1 left */ side = 1; /** hardest knock on the ground since the last look, m/s */ knock = 0
  /** The next machine on the side it falls to: how far off, and how high it lies (Infinity: it stands). */ next: { at: number; up: number } | null = null; /** it has just touched it */ touch = false; private held = false
  private hull: Float64Array; private hc: number; private k2: number; /** centre of mass */ private cu = 0; private cy = 0; private vu = 0; private vy = 0; private vf = 0; private wy = 0; private quiet = 0; private left = 0; private from = 0; /** the ground beside it: height and fall */ private g0 = 0; private gs = 0; private stand: number
  /** `lean`: how it leans now, `stand`: how it stands when somebody has picked it up */ constructor(hull: Float64Array, lean: number, stand = lean) { this.hull = hull; this.a = lean; this.stand = stand; let top = 0; for (let k = 1; k < hull.length; k += 2) top = Math.max(top, hull[k]); this.hc = top * .4; this.k2 = .065; this.cu = Math.sin(lean) * this.hc; this.cy = Math.cos(lean) * this.hc; this.settle() }
  /** The ground under it: height where it stands and how it rises to the right. */
  floor(g0: number, slope: number) { this.g0 = g0; this.gs = Math.max(-.5, Math.min(.5, slope)) }
  /** A blow: which way (1 right, -1 left), how hard (1 = a full swing), how far before the middle it struck, and how much of it went along the machine. */
  hit(side: number, power: number, ahead: number, along: number) {
    if (this.lying) { this.vu += side * .7 * power; this.vy += .8 * power; this.wy += side * ahead * .8 * power; this.w -= this.side * .5 * power } else {
      this.side = side; this.up = false; this.w = side * (1.7 + .7 * power); this.vu = this.w * this.hc * Math.cos(this.a) + side * .95 * power; this.vy = 0; this.wy = Math.max(-2.2, Math.min(2.2, side * ahead * 2.2 * power)) }
    this.vf += along * .9 * power; this.live = true; this.quiet = this.from = this.age = 0
  }
  /** Thrown into the air by its own tank. */
  burst(side: number, up: number, spin: number) { this.side = side; this.up = false; this.vy = up; this.w = side * spin; this.vu = side * .8; this.wy = side * 1.7; this.live = true; this.quiet = this.from = 0 }
  /** On its side, or nearly. */
  get lying() { return Math.abs(this.a) > .9 }
  step(dt: number) { if (!this.live) return; this.left = Math.min(.1, this.left + dt); while (this.left >= STEP && this.live) { this.left -= STEP; this.sub() } this.settle() }
  private sub() {
    const h = STEP, H = this.hull, c = Math.cos(this.a), s = Math.sin(this.a); this.vy -= G * h; let deep = 0, on = 0; const N = this.next, e = this.side; this.held = false
    for (let n = 0; n < 3; n++) for (let k = 0; k < H.length; k += 2) {
      const dx = H[k], dy = H[k + 1] - this.hc, X = dx * c + dy * s, Y = dy * c - dx * s, out = (this.cu + X) * e
      if (N && N.up === Infinity && out > N.at && this.cy + Y < 1.1) { this.held = this.touch = true; const vn = (this.vu + this.w * Y) * e; if (vn > 0) { const j = -vn * (vn > .4 && !n ? 1.15 : 1) / (1 + Y * Y / this.k2) * e; this.vu += j; this.w += j * Y / this.k2 } if (!n) this.cu -= (out - N.at) * .1 * e }
      let gap = this.cy + Y - this.g0 - this.gs * (this.cu + X); if (N && N.up < 9 && out > N.at && gap > N.up - .08) gap -= N.up /* what slides in from below lies beside it */; if (gap > .002) continue; if (!n) { on++; deep = Math.max(deep, Math.min(.06, -gap)) }
      const vn = this.vy - this.w * X - this.gs * (this.vu + this.w * Y); if (vn < 0) { const hard = vn < -.5; if (!n) this.knock = Math.max(this.knock, -vn); const j = -vn * (hard && !n ? 1.22 : 1) / (1 + X * X / this.k2); this.vy += j; this.w -= j * X / this.k2
        // rubber holds, metal scrapes
        const mu = H[k + 1] < .06 ? .9 : .42, vt = this.vu + this.w * Y, t = Math.max(-mu * j, Math.min(mu * j, -vt / (1 + Y * Y / this.k2))); this.vu += t; this.w += t * Y / this.k2 }
    }
    this.a += this.w * h; this.cu += this.vu * h; this.cy += this.vy * h + Math.max(0, deep - .002) * .25;
    const rub = on ? 1 : 0, brake = (v: number, by: number) => Math.abs(v) <= by ? 0 : v - Math.sign(v) * by; this.f += this.vf * h; this.yaw += this.wy * h; this.vf = brake(this.vf, rub * (this.lying ? .42 : .05) * G * h) /* until then its wheels roll */; this.wy = brake(this.wy, rub * (this.lying ? 7 : 3) * h); if (rub && this.lying) this.w *= 1 - 1.5 * h
    if (on && (this.lying || this.held) && Math.abs(this.w) < .25 && Math.hypot(this.vu, this.vy, this.vf) < .12 && Math.abs(this.wy) < .1) { if ((this.quiet += h) > .15) { this.rest() } } else this.quiet = 0; if (on && (this.age += h) > 4) this.rest() // rocks to and fro on two corners
  }
  private age = 0
  private rest() { this.age = 0; { this.live = false; this.w = this.vu = this.vy = this.vf = this.wy = 0; this.side = this.a > 0 ? 1 : -1 } }
  /** From the centre of mass to the line between the wheels. */
  private settle() { this.u = this.cu - this.hc * Math.sin(this.a); this.y = this.cy - this.hc * Math.cos(this.a) }
  /** Somebody picks it up: 0 as it lies, 1 upright. It stays on the ground all the way. */
  lift(k: number) {
    k = Math.max(0, Math.min(1, k)); if (this.live) { this.live = false; this.w = this.vu = this.vy = this.vf = this.wy = 0 } if (this.up) return; if (!this.from) this.from = this.a - 2 * Math.PI * Math.round(this.a / (2 * Math.PI)); const e = k * k * (3 - 2 * k); this.a = this.from + (this.stand - this.from) * e
    const H = this.hull, c = Math.cos(this.a), s = Math.sin(this.a); let low = 1e9; for (let q = 0; q < H.length; q += 2) low = Math.min(low, H[q + 1] * c - H[q] * s - this.gs * (this.u + H[q] * c + H[q + 1] * s)); this.y = this.g0 - low; this.cu = this.u + this.hc * s; this.cy = this.y + this.hc * c
    if (k >= 1) { this.up = true; this.from = 0 }
  }
  /** It drives off: back onto its line, by so many metres. True when it is there. */
  home(by: number) { const go = (v: number, m: number) => Math.abs(v) <= m ? 0 : v - Math.sign(v) * m; this.u = go(this.u, by); this.f = go(this.f, by); this.yaw = go(this.yaw, by); this.y = go(this.y, by * .3); this.a = go(this.a, by); return !this.u && !this.f && !this.yaw && !this.y && !this.a }
}
/** A vehicle on four wheels that is thrown up. Everything is measured from how it stands. */
export class Hop {
  y = 0; pitch = 0; roll = 0; yaw = 0; live = false; knock = 0; private vy = 0; private wp = 0; private wr = 0; private wy = 0; private left = 0; private hl: number; private hw: number
  constructor(hl: number, hw: number) { this.hl = hl; this.hw = hw }
  burst(up: number, wp: number, wr: number, wy: number) { this.vy = up; this.wp = wp; this.wr = wr; this.wy = wy; this.live = true }
  step(dt: number) {
    if (!this.live) return; this.left = Math.min(.1, this.left + dt)
    while (this.left >= STEP) { this.left -= STEP; const h = STEP, K = 110, C = 4.5, l = this.hl * .7, w = this.hw * .8; let f = 0, tp = 0, tr = 0
      // four springs that push but never pull; at rest each carries a quarter of the weight
      for (const a of [-l, l]) for (const b of [-w, w]) { const d = -(this.y + a * this.pitch - b * this.roll), v = -(this.vy + a * this.wp - b * this.wr), p = K * d + C * v + G / 4; if (d < -G / 4 / K || p <= 0) continue; if (v > this.knock) this.knock = v; f += p; tp += p * a; tr -= p * b }
      this.vy += (f - G) * h; this.wp += tp / (this.hl * this.hl * .3) * h; this.wr += tr / (this.hw * this.hw * .75) * h; this.y += this.vy * h; this.pitch += this.wp * h; this.roll += this.wr * h; this.yaw += this.wy * h; if (f) this.wy *= 1 - 6 * h
      if (f && Math.abs(this.vy) + Math.abs(this.wp) + Math.abs(this.wr) + Math.abs(this.wy) < .02 && Math.abs(this.y) < .004) { this.live = false; return } }
  }
}
