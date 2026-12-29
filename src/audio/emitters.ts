import type { Bank } from './bank.ts'
import type { EngineKind, PlayOpts } from './api.ts'
import type { Desk, Ear } from './graph.ts'
import { clamp, distGain, stepBox, type Box, type BoxState } from './math.ts'
/** Loudness and gearbox of each kind of vehicle. rpm per m/s in each gear: worked out from tyre size, gear ratios and top speed of common models (guess, within 15 %). */
export interface Motorised { set: string; gain: number; ref: number; max: number; box: Box; jitter: number }
export const MOTORS: Record<string, Motorised> = {
  auto: { set: 'eng_auto', gain: 0.8, ref: 3.5, max: 110, jitter: 0.05, box: { idle: 1450, per: [1050, 620, 410, 290], up: 4300, down: 2000, max: 5200 } },
  bike: { set: 'eng_bike', gain: 0.62, ref: 3, max: 95, jitter: 0.07, box: { idle: 1450, per: [1100, 690, 470, 330], up: 5400, down: 2700, max: 7500 } },
  scooter: { set: 'eng_scooter', gain: 0.55, ref: 3, max: 85, jitter: 0.06, box: { idle: 1700, per: [395], up: 0, down: 0, max: 8000, cvt: [4100, 6200] } },
  bullet: { set: 'eng_bullet', gain: 0.9, ref: 4, max: 140, jitter: 0.03, box: { idle: 1050, per: [660, 420, 300, 230, 185], up: 3600, down: 1700, max: 5200 } },
  car: { set: 'eng_car', gain: 0.62, ref: 4, max: 110, jitter: 0.06, box: { idle: 850, per: [150], up: 1e9, down: 0, max: 5000 } },
  bus: { set: 'eng_bus', gain: 1, ref: 6, max: 160, jitter: 0.04, box: { idle: 650, per: [430, 250, 155, 105, 80], up: 2000, down: 1000, max: 2500 } },
  truck: { set: 'eng_truck', gain: 1, ref: 6, max: 160, jitter: 0.05, box: { idle: 680, per: [470, 270, 165, 110, 84], up: 2050, down: 1050, max: 2500 } },
  metro: { set: 'metro_roll', gain: 0.85, ref: 14, max: 330, jitter: 0, box: { idle: 100, per: [70], up: 1e9, down: 0, max: 2000 } },
}
const N = 288
/** Everything that keeps sounding at a place: loops other systems asked for, and the engines of traffic. Far ones cost a few sums. */
export class Emitters {
  readonly type = new Uint8Array(N); readonly x = new Float32Array(N); readonly y = new Float32Array(N); readonly z = new Float32Array(N); readonly vx = new Float32Array(N); readonly vz = new Float32Array(N)
  readonly gain = new Float32Array(N); readonly rate = new Float32Array(N); readonly ref = new Float32Array(N); readonly max = new Float32Array(N); readonly prio = new Float32Array(N); readonly voice = new Int16Array(N).fill(-1)
  readonly set: (readonly number[])[] = []; readonly kind: string[] = []; readonly box: BoxState[] = []; private speed = new Float32Array(N); private load = new Float32Array(N); private seen = new Uint32Array(N); private jit = new Float32Array(N); private gen = new Uint16Array(N); /** the mover behind an engine */ private who = new Float64Array(N)
  private byMover = new Map<number, number>(); private told = new Map<number, EngineKind>(); private free: number[] = []; private desk: Desk; private bank: Bank; count = 0; engines = 0; /** engines whose vehicle came under another number, since the start */ renamed = 0; private burst = 0; private burstAt = 0; private warned = false; private sets = new Map<string, readonly number[]>()
  constructor(desk: Desk, bank: Bank) { this.desk = desk; this.bank = bank; for (let i = N - 1; i >= 0; i--) { this.free.push(i); this.set[i] = NONE; this.kind[i] = ''; this.box[i] = { gear: 0, rpm: 1000, shift: 0 } } desk.lost = o => { this.voice[o] = -1 } }
  private group(id: string) { let g = this.sets.get(id); if (!g) this.sets.set(id, g = this.bank.group(id)); return g }
  private open(type: number, x: number, y: number, z: number) { const i = this.free.pop(); if (i === undefined) return -1; this.type[i] = type; this.x[i] = x; this.y[i] = y; this.z[i] = z; this.vx[i] = this.vz[i] = 0; this.voice[i] = -1; this.gen[i]++; this.count++; return i }
  private close(i: number) { if (this.voice[i] >= 0) { this.desk.drop(this.voice[i]); this.voice[i] = -1 } this.type[i] = 0; this.free.push(i); this.count-- }
  loop(id: string, x: number, y: number, z: number, o?: PlayOpts) {
    const g = this.group(id); if (!g.length) return 0; const i = this.open(1, x, y, z); if (i < 0) return 0
    this.set[i] = g; this.kind[i] = id; this.gain[i] = o?.gain ?? 1; this.rate[i] = o?.rate ?? 1; this.ref[i] = o?.ref ?? 4; this.max[i] = o?.max ?? 70; this.prio[i] = o?.prio ?? 1; this.vx[i] = o?.vx ?? 0; this.vz[i] = o?.vz ?? 0; this.jit[i] = Math.random(); return i + 1 + this.gen[i] * 1024
  }
  /** Index behind a handle, or -1 if it is gone. */
  at(h: number) { const i = (h % 1024) - 1; return i >= 0 && this.type[i] && this.gen[i] === Math.floor(h / 1024) ? i : -1 }
  stop(h: number) { const i = this.at(h); if (i >= 0) this.close(i) }
  tell(id: number, k: EngineKind) { if (this.told.get(id) === k) return; if (this.told.size > 4000) this.told.clear(); this.told.set(id, k) }
  /** A box in ctx.movers this frame. Kind is taken from what traffic said, else from its size. hl, hw: half length and width (m). */
  mover(id: number, x: number, y: number, z: number, hl: number, hw: number, h: number, heading: number, vx: number, vz: number, ear: Ear, frame: number, dt: number) {
    // A long vehicle is heard from the part of it that is nearest.
    if (hl > 3) { const sx = Math.sin(heading), sz = -Math.cos(heading), q = clamp((ear.x - x) * sx + (ear.z - z) * sz, -hl, hl); x += sx * q; z += sz * q }
    let i = this.byMover.get(id) ?? this.sameAs(id, x - vx * dt, y, z - vz * dt, frame)
    if (i === undefined) {
      if (this.engines > 60) return
      const k = this.told.get(id) ?? guessKind(hl, hw, h), m = MOTORS[k]; if (!m) return; const g = this.group(m.set); if (!g.length) return
      i = this.open(2, x, y, z); if (i < 0) return; this.byMover.set(id, i); this.who[i] = id; this.engines++; const u = ((id * 2654435761) >>> 0) / 4294967296
      this.set[i] = g; this.kind[i] = k; this.jit[i] = u; this.rate[i] = 1 + (u - 0.5) * 2 * m.jitter; this.gain[i] = m.gain * (0.8 + 0.4 * ((u * 7) % 1)); this.ref[i] = m.ref; this.max[i] = m.max; this.prio[i] = k === 'metro' ? 2 : 1; this.box[i].gear = 0; this.box[i].rpm = m.box.idle; this.speed[i] = Math.hypot(vx, vz); this.load[i] = 0
    }
    const k = Math.min(1, dt * 12); this.vx[i] += (vx - this.vx[i]) * k; this.vz[i] += (vz - this.vz[i]) * k; this.x[i] = x; this.y[i] = y + 0.5; this.z[i] = z; this.seen[i] = frame
  }
  /**
   * A mover must keep its number for as long as it lives. If an unknown number stands exactly where an engine ran a frame ago, it is the same vehicle under a new number: its engine
   * runs on instead of starting anew. Now and then that is nothing; more than 40 in a second is a fault of whoever numbers the movers, and is said once in the console and counted in stats().
   */
  private sameAs(id: number, x: number, y: number, z: number, frame: number) {
    if (!this.engines) return undefined
    for (let i = 0; i < N; i++) {
      if (this.type[i] !== 2 || this.seen[i] !== frame - 1 || Math.abs(this.x[i] - x) > 0.6 || Math.abs(this.z[i] - z) > 0.6 || Math.abs(this.y[i] - 0.5 - y) > 1) continue
      this.byMover.delete(this.who[i]); this.byMover.set(id, i); this.who[i] = id; this.renamed++
      if (frame - this.burstAt > 60) { this.burstAt = frame; this.burst = 0 } if (++this.burst > 40 && !this.warned) { this.warned = true; console.warn(`[audio] ${this.burst} vehicles changed their number within ${frame - this.burstAt + 1} frames: movers must keep one id for life (src/core/movers.ts)`) }
      return i
    }
    return undefined
  }
  update(ear: Ear, frame: number, dt: number) {
    const D = this.desk, t = D.ac.currentTime; let fresh = 0
    for (let i = 0; i < N; i++) {
      const ty = this.type[i]; if (!ty) continue
      if (ty === 2 && frame - this.seen[i] > 24) { this.byMover.delete(this.who[i]); this.engines--; this.close(i); continue }
      const d = Math.hypot(this.x[i] - ear.x, this.y[i] - ear.y, this.z[i] - ear.z); let g = this.gain[i], r = this.rate[i], rpm = 0, vi = this.voice[i]
      if (d > this.max[i]) { if (vi >= 0) { D.drop(vi); this.voice[i] = -1 } continue }
      if (ty === 2) {
        const m = MOTORS[this.kind[i]], v = Math.hypot(this.vx[i], this.vz[i]), a = (v - this.speed[i]) / Math.max(dt, 1e-3); this.speed[i] = v
        this.load[i] += (clamp(0.12 + a * 0.55 + v * 0.02, -0.4, 1) - this.load[i]) * Math.min(1, dt * 5); rpm = stepBox(m.box, this.box[i], v, this.load[i], dt)
        g *= this.kind[i] === 'metro' ? clamp(v / 12, 0, 1.2) : 0.62 + 0.38 * clamp(this.load[i] + v * 0.02, 0, 1); r *= 1 + 0.008 * Math.sin(t * (2.1 + this.jit[i]) + this.jit[i] * 40)
      }
      if (vi < 0) { if (fresh >= 2 || ((i + frame) & 3)) continue; vi = D.claim(g, this.prio[i], d, this.ref[i], this.max[i]); if (vi < 0) continue; fresh++; this.voice[i] = vi; const v = D.voices[vi]; v.owner = i; v.motor.use(this.set[i], this.bank); v.ref = this.ref[i]; v.max = this.max[i]; v.prio = this.prio[i] }
      const v = D.voices[vi]; v.x = this.x[i]; v.y = this.y[i]; v.z = this.z[i]; v.vx = this.vx[i]; v.vz = this.vz[i]; v.gain = g
      const k = v.heard || 1; v.motor.run(ty === 2 ? rpm : this.bank.all[this.set[i][0]].rpm ?? 1000, r * k, this.bank, t, this.jit[i])
      if (distGain(d, this.ref[i], this.max[i]) * g < 0.0012) { D.drop(vi); this.voice[i] = -1 }
    }
  }
}
const NONE: readonly number[] = []
/** Kind of vehicle from its box. Sizes: two-wheelers 1.9 x 0.7 m, autos 2.6 x 1.3 m, cars 3.6-4.7 x 1.7 m, buses 11-12 m, trains 60 m. */
export function guessKind(hl: number, hw: number, h: number): EngineKind {
  if (hl > 14) return 'metro'; if (hl > 4.4) return 'bus'; if (hl > 2.75) return h > 2.4 ? 'truck' : 'car'; if (hw < 0.55) return hl < 0.95 ? 'scooter' : 'bike'; if (hl < 1.55) return 'auto'; return h > 2.3 ? 'truck' : 'car'
}
