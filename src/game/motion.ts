// What the ride feels like to a cup of tea: pushes from braking and turning, read from the player state. Pure.
const G = 9.81
export interface PlayerView { x: number; y: number; z: number; /** degrees */ heading: number; /** m/s */ speed: number; /** rad */ lean: number; mode: string; vy: number }
export class Motion {
  /** forward push in g, smoothed over a tenth of a second; braking is negative */ long = 0
  /** sideways push in g */ lat = 0
  /** how fast it leans, rad/s */ roll = 0
  /** up and down shake in g */ jolt = 0
  /** just fell off */ crashed = false; /** set down somewhere else since the last look */ jumped = false; /** metres moved in this frame */ moved = 0
  private px = NaN; private pz = 0; private ps = 0; private ph = 0; private pl = 0; private pvy = 0; private pm = ''
  update(p: PlayerView, dt: number) {
    this.crashed = p.mode === 'crash' && this.pm !== 'crash' && this.pm !== ''; this.jumped = false; this.moved = 0
    if (dt <= 0) return
    const dx = p.x - this.px, dz = p.z - this.pz, d = Math.sqrt(dx * dx + dz * dz)
    if (d !== d || d > Math.max(6, Math.abs(p.speed) * dt * 3 + 3)) { this.jumped = true; this.long = this.lat = this.roll = this.jolt = 0 }
    else {
      const a = 1 - Math.exp(-dt / 0.1); let dh = p.heading - this.ph; dh -= Math.round(dh / 360) * 360
      this.moved = d; this.long += (clip((p.speed - this.ps) / dt / G, 1.6) - this.long) * a
      this.lat += (clip(p.speed * dh * Math.PI / 180 / dt / G, 1.6) - this.lat) * a
      this.roll += (clip((p.lean - this.pl) / dt, 8) - this.roll) * a
      this.jolt += (clip(Math.abs(p.vy - this.pvy) / dt / G, 3) - this.jolt) * a
    }
    this.px = p.x; this.pz = p.z; this.ps = p.speed; this.ph = p.heading; this.pl = p.lean; this.pvy = p.vy; this.pm = p.mode
  }
}
const clip = (v: number, m: number) => v > m ? m : v < -m ? -m : v
/** How badly a ride treats something that can slop over, per second. Gentle riding gives 0. A hard stop at 0.6 g gives about 0.35. */
export function slop(m: Motion, lean: number) {
  const brake = Math.max(0, Math.abs(m.long) - 0.3), tip = Math.max(0, Math.abs(lean) - 0.42), flick = Math.max(0, Math.abs(m.roll) - 1.6), bump = Math.max(0, m.jolt - 0.9)
  return brake * 1.15 + tip * 0.75 + flick * 0.12 + bump * 0.12
}
