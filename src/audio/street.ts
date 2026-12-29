import type { AudioApi } from './api.ts'
import type { Ear } from './graph.ts'
/** Small events of the street that no system announces, read from what traffic and people already publish. Looked at a few times a second. */
export interface Door { x: number; y: number; z: number; left: number; id: number }
export interface Cab extends Door { front: boolean; auto: boolean }
export interface Stall { kind: number; x: number; y: number; z: number; who: Int16Array; manned?: boolean; crew?: number }
export interface Sources {
  buses(x: number, z: number, r: number, out: Door[]): Door[]; cabs(x: number, z: number, r: number, out: Cab[]): Cab[]
  /** manned tea stalls: their anchors, and whether person i is pouring now */ stalls(): readonly Stall[]; pouring(i: number): boolean; tea: number
}
const NEAR = 70
export class Street {
  /** Places in the traffic's table whose driver waits at a stand with the engine off. */ readonly off = new Set<number>()
  private bus = new Map<number, { left: number; seen: number; x: number; y: number; z: number }>(); private cab = new Map<number, { seen: number; x: number; y: number; z: number; auto: boolean }>(); private b: Door[] = []; private c: Cab[] = []; private n = 0; /** who was pouring a moment ago; weak, because stalls go with their tile and come back as new objects */ private pour = new WeakMap<Stall, boolean>(); private stove = 0; private at: Stall | null = null; private src: Sources; private a: AudioApi
  constructor(src: Sources, a: AudioApi) { this.src = src; this.a = a }
  update(e: Ear) {
    const n = ++this.n; if (n % 3 === 1) this.buses(e, n, n === 1); else if (n % 3 === 2) this.cabs(e, n, n === 2); else this.tea(e)
  }
  private buses(e: Ear, n: number, first: boolean) {
    for (const q of this.src.buses(e.x, e.z, NEAR, this.b)) {
      const k = this.bus.get(q.id); if (!k) { this.bus.set(q.id, { left: q.left, seen: n, x: q.x, y: q.y, z: q.z }); if (!first && q.left > 3) { this.a.playAt('air_brake', q.x, q.y + 0.6, q.z, { gain: 0.7, ref: 5, max: 90, prio: 1 }); this.a.playAt('bus_door', q.x, q.y + 1.4, q.z, { gain: 0.7, ref: 4, max: 60, prio: 1, delay: 0.7 }) } continue }
      if (k.left > 1.6 && q.left <= 1.6) this.a.playAt('bus_door', q.x, q.y + 1.4, q.z, { gain: 0.7, ref: 4, max: 60, prio: 1, rate: 0.95 }); k.left = q.left; k.seen = n
    }
    for (const [id, k] of this.bus) if (n - k.seen > 8) this.bus.delete(id)
  }
  private cabs(e: Ear, n: number, first: boolean) {
    for (const q of this.src.cabs(e.x, e.z, NEAR, this.c)) { const k = this.cab.get(q.id); if (k) { k.seen = n; k.x = q.x; k.y = q.y; k.z = q.z } else this.cab.set(q.id, { seen: n, x: q.x, y: q.y, z: q.z, auto: q.auto }); this.off.add(q.id) }
    for (const [id, k] of this.cab) if (n - k.seen > 1) {
      this.cab.delete(id); this.off.delete(id); if (!first && k.auto && Math.hypot(k.x - e.x, k.z - e.z) < NEAR - 8) this.a.playAt('start_auto', k.x, k.y + 0.5, k.z, { gain: 0.6, ref: 3.5, max: 70, prio: 1 })
    }
  }
  private tea(e: Ear) {
    let best: Stall | null = null, bd = 34; for (const s of this.src.stalls()) {
      if (s.kind !== this.src.tea || s.who.length === 0) continue; const d = Math.hypot(s.x - e.x, s.z - e.z); if (d > 34) { this.pour.delete(s); continue } const man = s.who[0]; if (man < 0) continue; if (d < bd) { bd = d; best = s }
      const now = this.src.pouring(man), was = this.pour.get(s) ?? now; if (now && !was) this.a.playAt('tea_pour', s.x, s.y + 1.1, s.z, { gain: 0.7, ref: 2.2, max: 28, prio: 1 }); if (!now && was) this.a.playAt('cup', s.x, s.y + 1, s.z, { gain: 0.5, ref: 2.5, max: 30, prio: 1 }); this.pour.set(s, now)
    }
    // A night man on a bicycle carries his tea in a can: no stove.
    if (best && (!best.manned || best.crew)) best = null; if (best !== this.at) { this.a.stop(this.stove); this.stove = 0; this.at = best; if (best) this.stove = this.a.loopAt('stove', best.x, best.y + 0.9, best.z, { gain: 0.5, ref: 2, max: 26, prio: 0 }) }
  }
}
