// From where the thumbs are to what the bike is told. Numbers only, no DOM: tests/touch.test.ts asks it.
export interface Box { left: number; right: number; top: number; bottom: number }
export interface Point { x: number; y: number }
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
/** Pixels the left thumb moves from where it landed for the full lean, and those that do not count yet: a thumb never lies quite still. */
export const REACH = 62, STILL = 3
export const steerOf = (dx: number) => { const a = lim((Math.abs(dx) - STILL) / (REACH - STILL), 0, 1); return a ? Math.sign(dx) * a ** 1.4 : 0 }
/** A thumb may leave a pedal by this much before the pedal lets go; it takes hold again when the thumb comes back. */
export const SLIP = 36
/** 0 off the pedal; on it from 0.35 at the foot to 1 in the upper part. */
export const pedalOf = (b: Box, p: Point) => p.x < b.left - SLIP || p.x > b.right + SLIP || p.y < b.top - SLIP || p.y > b.bottom + SLIP ? 0 : lim((b.bottom - p.y) / (b.bottom - b.top) * 1.25, .35, 1)
/** Every thumb counts for the one pedal it is nearer to, so it can roll from "Ride" over to "Brake" without being lifted, and two thumbs can hold both. */
export function pedalsOf(thumbs: Iterable<Point>, stop: Box, go: Box): { brake: number; throttle: number } {
  const o = { brake: 0, throttle: 0 }, middle = (stop.right + go.left) / 2
  for (const p of thumbs) if (p.x < middle) o.brake = Math.max(o.brake, pedalOf(stop, p)); else o.throttle = Math.max(o.throttle, pedalOf(go, p))
  return o
}

// ---- one thumb, anywhere: nothing lies on the glass until it is touched, and then only a thin ring under the thumb
/** Pixels up for full throttle, and down for the full brake; so far down it lets the throttle go before the brake bites. */ export const UP = 46, DOWN = 52, EASE = 14
/** how much a thumb that just lies there gives */ export const CRUISE = .62
/** A touch shorter than this (s) that moves less than this (px) is a tap. */ export const TAP = .2, TAP_FAR = 10
/** How hard the machine brakes by itself once the thumb is off the glass: with one thumb, letting go means stop. */ export const LETGO = .2
export interface Told { throttle: number; brake: number; steer: number }
/** Where the ring is, where the thumb is in it, and what that means. The ring trails a thumb that leaves it, so turning back answers at once. */
export class Stick {
  /** middle of the ring */ x0 = 0; y0 = 0; /** thumb */ x = 0; y = 0; private far = 0; private t0 = 0
  down(x: number, y: number, t: number) { this.x = this.x0 = x; this.y = this.y0 = y; this.far = 0; this.t0 = t }
  move(x: number, y: number) {
    this.x = x; this.y = y; this.far = Math.max(this.far, Math.hypot(x - this.x0, y - this.y0)); const dx = x - this.x0, dy = y - this.y0
    if (Math.abs(dx) > REACH) this.x0 = x - Math.sign(dx) * REACH; if (dy < -UP) this.y0 = y + UP; else if (dy > DOWN) this.y0 = y - DOWN
  }
  /** lifted at time t: was it only a tap? */ tap(t: number) { return t - this.t0 < TAP && this.far < TAP_FAR }
  /** it moved, or lies there long enough to mean it */ meant(t: number) { return this.far >= TAP_FAR || t - this.t0 >= TAP * .6 }
  /** On the machine: lying still rides on, up is faster, down brakes (and then goes back). */
  ride(o: Told) { const up = this.y0 - this.y; o.steer = steerOf(this.x - this.x0); o.throttle = up >= 0 ? CRUISE + (1 - CRUISE) * lim(up / UP, 0, 1) : CRUISE * lim(1 + up / EASE, 0, 1); o.brake = up < -EASE ? lim((-up - EASE) / (DOWN - EASE), .15, 1) : 0 }
  /** On foot: the way he walks, up is away from the camera; pushed right up he runs. */
  walk(o: Told) { const x = (this.x - this.x0) / UP, y = (this.y0 - this.y) / UP, l = Math.hypot(x, y), k = l < .16 ? 0 : l > 1 ? 1 / l : 1; o.steer = x * k; o.throttle = Math.max(0, y * k); o.brake = Math.max(0, -y * k) }
  /** the thumb in the ring, -1..1 */ get kx() { return lim((this.x - this.x0) / REACH, -1, 1) } get ky() { const d = this.y - this.y0; return d < 0 ? d / UP : d / DOWN }
}
