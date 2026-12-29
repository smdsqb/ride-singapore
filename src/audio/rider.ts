import type { Bank } from './bank.ts'
import { Deck, Dial, Motor, type Desk } from './graph.ts'
import { MOTORS } from './emitters.ts'
import { SURFACES } from '../core/surfaces.ts'
import { clamp, freewheelRate, smooth, stepBox, windCut, windGain, type BoxState } from './math.ts'
import type { EngineKind } from './api.ts'
/** A loop that starts when it is first needed and stops after two quiet seconds. */
export class Layer {
  d: Deck; private quiet = 0; private i = -1; private bank: Bank; id: string
  constructor(desk: Desk, out: AudioNode, id: string) { this.bank = desk.bank; this.d = new Deck(desk.ac, desk.bank, out); this.id = id }
  to(g: number, rate: number, t: number, dt: number, tau = 0.05) {
    if (this.i === -1) { this.i = this.bank.has(this.id) ? this.bank.find(this.id) : -2 } if (this.i < 0) return
    if (g < 0.002) { this.d.g.to(0, t, tau); if (this.d.src && (this.quiet += dt) > 2) this.d.cut(0.05); return }
    this.quiet = 0; if (!this.d.src && !this.d.start(this.i, true, rate, Math.random())) return
    this.d.g.to(g * this.bank.all[this.i].gain, t, tau); this.d.rate!.to(rate, t)
  }
}
const ROUGH = SURFACES.map(s => smooth(0.0045, 0.014, s.rough)), WHEEL = 0.34, TEETH = 18
/** Everything the rider's own machine makes: engine, chain, freewheel, tyres, brakes, wind. Not placed in space: it is always here. */
export class Rider {
  /** the engine died in a fall; it comes back with the starter */ stalled = false; kind: EngineKind = 'cycle'; rpm = 0; load = 0; speed = 0; cadence = 0; coasting = false; brake = 0; surface = 1; slip = 0; told = -99; toldBike = -99
  private motor: Motor; private out: GainNode; private lp: BiquadFilterNode; private open: Dial; private vol: Dial; private box: BoxState = { gear: 0, rpm: 900, shift: 0 }; private desk: Desk; private jit = 0; private squealOn = 0; private squealWas = false; private steps = 0; private cur = ''
  private windLp: BiquadFilterNode; private windF: Dial; private road: Layer; private rough: Layer; private chain: Layer; private free: Layer; private squeal: Layer; private skid: Layer; private air: Layer; private wetTyre: Layer; private wetSend: GainNode; private rnd: () => number
  constructor(desk: Desk, rnd: () => number) {
    this.desk = desk; this.rnd = rnd; const ac = desk.ac; this.out = ac.createGain(); this.out.connect(desk.bus.vehicle); this.wetSend = ac.createGain(); this.wetSend.gain.value = 0.35; this.out.connect(this.wetSend); this.wetSend.connect(desk.rev)
    this.lp = ac.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.Q.value = 0.5; this.open = new Dial(this.lp.frequency, 4000, 0.06, 0.03); const g = ac.createGain(); this.vol = new Dial(g.gain, 0, 0.05); this.motor = new Motor(ac, desk.bank, this.lp); this.lp.connect(g); g.connect(this.out)
    this.windLp = ac.createBiquadFilter(); this.windLp.type = 'lowpass'; this.windLp.Q.value = 0.3; this.windF = new Dial(this.windLp.frequency, 400, 0.12, 0.03); this.windLp.connect(desk.bus.vehicle)
    const L = (id: string, o: AudioNode = this.out) => new Layer(desk, o, id); this.road = L('tyre_road'); this.rough = L('tyre_gravel'); this.chain = L('bike_chain'); this.free = L('bike_freewheel'); this.squeal = L('bike_squeal'); this.skid = L('tyre_skid'); this.wetTyre = L('tyre_wet'); this.air = L('wind_ride', this.windLp)
  }
  /** player: what the core knows, used while the bike system does not speak to us. */
  update(vehicle: EngineKind, mode: string, speed: number, acc: number, surface: number, wet: number, gust: number, frame: number, dt: number) {
    const t = this.desk.ac.currentTime, bank = this.desk.bank, riding = mode === 'ride'; if (frame - this.toldBike > 4) { this.speed = speed; this.surface = surface; this.slip = 0; this.brake = acc < -1.4 ? clamp(-acc / 5, 0, 1) : 0; this.coasting = acc < 0.03; this.cadence = this.coasting ? 0 : clamp(speed / WHEEL / 2.4, 0, 11) }
    const v = Math.abs(this.speed), k = frame - this.told > 4 ? vehicle : this.kind, m = riding && !this.stalled ? MOTORS[k] : undefined; if (this.stalled && riding && v > 0.6) this.stalled = false
    if (m && frame - this.told > 4) { this.load += (clamp(acc * 0.4 + 0.1 + v * 0.02, -0.5, 1) - this.load) * Math.min(1, dt * 6); this.rpm = stepBox(m.box, this.box, v, this.load, dt) }
    if (m) {
      if (this.cur !== m.set) { this.cur = m.set; this.motor.use(bank.group(m.set), bank) }
      // No engine holds its speed exactly: a slow drift, and a rougher beat at idle.
      this.jit += ((this.rnd() - 0.5) * 2 - this.jit) * Math.min(1, dt * 7); const idle = 1 - smooth(m.box.idle * 1.1, m.box.idle * 1.8, this.rpm), L = clamp(this.load, -1, 1), hi = clamp((this.rpm - m.box.idle) / (m.box.max - m.box.idle), 0, 1)
      this.motor.run(this.rpm, 1 + this.jit * (0.006 + 0.022 * idle), bank, t, 0.37)
      this.vol.to(m.gain * (0.5 - 0.14 * idle + 0.2 * hi + 0.42 * Math.max(0, L) - 0.12 * Math.max(0, -L)), t); this.open.to(900 + 2600 * hi + 6500 * Math.max(0, L) * (0.4 + 0.6 * hi), t)
    } else { this.vol.to(0, t); if (this.cur) { this.motor.off(); this.cur = '' } }
    const cyc = riding && k === 'cycle', ro = ROUGH[this.surface] ?? 0, heavy = m ? 1.5 : 1, on = riding ? 1 : 0, wetK = smooth(0.15, 0.7, wet)
    this.road.to(on * (1 - 0.7 * ro) * clamp(Math.pow(v / 9, 1.15), 0, 1.6) * (cyc ? 0.55 : 0.4), clamp(0.62 + v / 16, 0.6, 1.7) / Math.sqrt(heavy), t, dt)
    this.rough.to(on * ro * smooth(0.3, 5, v) * (cyc ? 0.8 : 0.7), clamp(0.6 + v / 12, 0.6, 1.5) / Math.sqrt(heavy), t, dt)
    this.wetTyre.to(on * wetK * (1 - 0.6 * ro) * clamp(v / 9, 0, 1.3) * 0.6, clamp(0.75 + v / 24, 0.7, 1.5), t, dt)
    this.chain.to(cyc && !this.coasting ? smooth(1, 7, this.cadence) * 0.5 : 0, clamp(this.cadence / 7, 0.45, 1.6), t, dt)
    this.free.to(cyc && this.coasting ? smooth(0.5, 2.5, v) * 0.55 : 0, clamp(freewheelRate(v, WHEEL, TEETH) / FREE_HZ, 0.3, 2.6), t, dt, 0.03)
    // Rim brakes squeal now and then, more often when wet, never at every stop.
    const hard = cyc && this.brake > 0.35 && v > 1.2; if (hard && !this.squealWas) this.squealOn = this.rnd() < 0.22 + 0.4 * wetK ? 1 : 0; this.squealWas = hard
    this.squeal.to(hard && this.squealOn ? smooth(0.35, 0.9, this.brake) * 0.5 : 0, 0.92 + 0.05 * clamp(v / 6, 0, 1.6), t, dt, 0.04)
    this.skid.to(riding ? smooth(0.25, 0.8, this.slip) * smooth(0.5, 3, v) * 0.9 : 0, clamp(0.85 + v / 40, 0.8, 1.3), t, dt, 0.03)
    const w = v + gust; this.air.to(windGain(w) * (riding ? 1 : 0.5) + 0.004 * gust, 0.9 + 0.012 * w, t, dt, 0.12); this.windF.to(windCut(w), t)
    if (mode === 'walk' && v > 0.3) { this.steps += v * dt; if (this.steps > 0.72 + 0.12 * v) { this.steps = 0; return ro > 0.5 ? 2 : 1 } }
    return 0
  }
}
/** Click rate of the freewheel loop as recorded (Hz); written by the asset build into the loop's rpm field, this is the fallback. */ let FREE_HZ = 30
export const setFreewheelHz = (h: number) => { if (h > 3) FREE_HZ = h }
