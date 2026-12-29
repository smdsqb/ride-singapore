import type { Bank } from './bank.ts'
import { VoiceTable, airCutoff, blendRpm, clamp, dB, distGain, doppler, nearestSlots, panOf, rearShade, rpmMix, scoreOf, smooth, type Room } from './math.ts'
import type { BusName } from './api.ts'

type Any = BaseAudioContext
/** An audio parameter that is only touched when it really changes: calls into Web Audio are what costs main-thread time. */
export class Dial {
  p: AudioParam; v: number; tau: number; eps: number; abs: number
  constructor(p: AudioParam, v: number, tau = 0.03, eps = 0.012, abs = 1e-4) { this.p = p; this.v = v; this.tau = tau; this.eps = eps; this.abs = abs; p.value = v }
  to(v: number, t: number, tau = this.tau) { const d = v > this.v ? v - this.v : this.v - v; if (d <= this.eps * (this.v > 0 ? this.v : -this.v) + this.abs) return; this.v = v; this.p.setTargetAtTime(v, t, tau); Dial.calls++ }
  jump(v: number, t: number) { this.v = v; this.p.cancelScheduledValues(t); this.p.setValueAtTime(v, t); Dial.calls++ }
  static calls = 0
}
/** One playing buffer with its own gain. Buffer sources can be started only once, so each start makes a new one. */
export class Deck {
  g: Dial; gn: GainNode; src: AudioBufferSourceNode | null = null; rate: Dial | null = null; sound = -1; ends = 0
  private ac: Any; private bank: Bank
  constructor(ac: Any, bank: Bank, out: AudioNode) { this.ac = ac; this.bank = bank; this.gn = ac.createGain(); this.g = new Dial(this.gn.gain, 0); this.gn.connect(out) }
  /** Starts sound i. `at` 0..1 chooses the place in a loop to start from. False while the sound is not decoded yet. */
  start(i: number, loop: boolean, rate = 1, at = 0, when = 0) {
    const b = this.bank.get(i); if (!b) return false
    if (this.src) this.cut(0.02)
    const s = this.bank.all[i], n = this.ac.createBufferSource(), t = Math.max(when, this.ac.currentTime); n.buffer = b
    let off = 0; if (loop) { const l = s.l ?? [0, b.duration]; n.loop = true; n.loopStart = l[0]; n.loopEnd = l[1]; off = l[0] + (l[1] - l[0]) * at; this.ends = Infinity } else this.ends = t + b.duration / rate + 0.02
    n.playbackRate.value = rate; n.connect(this.gn); n.start(t, off); this.src = n; this.rate = new Dial(n.playbackRate, rate, 0.025, 0.0025); this.sound = i; s.uses++; return true
  }
  /** Fades out and lets go. */
  cut(fade = 0.05) {
    if (!this.src) return; const t = this.ac.currentTime, n = this.src; this.bank.all[this.sound].uses--
    if (fade > 0.021) this.g.to(0, t, fade / 3); try { n.stop(t + fade) } catch {} this.src = null; this.rate = null; this.sound = -1; this.ends = 0
  }
}
/** Two decks that together play an engine at any speed out of a row of steady loops. */
export class Motor {
  a: Deck; b: Deck; private mix = rpmMix(); private set: readonly number[] = []; private base: number[] = []
  constructor(ac: Any, bank: Bank, out: AudioNode) { this.a = new Deck(ac, bank, out); this.b = new Deck(ac, bank, out) }
  use(set: readonly number[], bank: Bank) { if (set === this.set) return; this.off(); this.set = set; this.base = set.map(i => bank.all[i].rpm ?? 1000) }
  off() { this.a.cut(0.12); this.b.cut(0.12) }
  /** pitch: Doppler and small variations. u: a random number for the starting point. Returns false while nothing can sound. */
  run(rpm: number, pitch: number, bank: Bank, t: number, u: number) {
    const s = this.set; if (!s.length) return false
    const m = blendRpm(rpm, this.base, this.mix), i = s[m.a], j = s[m.b]
    // Each loop keeps the deck it already has; the other deck takes the newcomer.
    let da = this.a.sound === i ? this.a : this.b.sound === i ? this.b : null, dj = this.a.sound === j ? this.a : this.b.sound === j ? this.b : null
    if (!da && m.ga > 0.02) { da = dj === this.a ? this.b : this.a; if (!da.start(i, true, m.ra * pitch, u)) da = null; else da.g.jump(0, t) }
    if (!dj && m.gb > 0.02) { dj = da === this.a ? this.b : this.a; if (!dj.start(j, true, m.rb * pitch, u)) dj = null; else dj.g.jump(0, t) }
    const idle = da !== this.a && dj !== this.a ? this.a : da !== this.b && dj !== this.b ? this.b : null; if (idle && idle.src && (da || dj)) idle.cut(0.08)
    // While a loop is still loading, the one that is there carries the whole sound.
    const ka = bank.all[i].gain, kb = bank.all[j].gain
    if (da) { da.g.to((dj ? m.ga : 1) * ka, t, 0.04); da.rate!.to(m.ra * pitch, t) }
    if (dj && dj !== da) { dj.g.to((da ? m.gb : 1) * kb, t, 0.04); dj.rate!.to(m.rb * pitch, t) }
    if (!da && !dj && s.length > 1) { const q = s[0]; if (this.a.sound < 0 && bank.all[q].buf && this.a.start(q, true, 1, u)) this.a.g.to(bank.all[q].gain, t) }
    return !!(da || dj)
  }
}
/** One place in the world that sounds: source(s), low-pass for distance and walls, level, stereo place, share of reverberation. */
export class Voice {
  motor: Motor; lp: BiquadFilterNode; cut: Dial; vol: GainNode; level: Dial; pan: StereoPannerNode; side: Dial; flat: GainNode; flatG: Dial; wet: GainNode; wetG: Dial
  x = 0; y = 0; z = 0; vx = 0; vz = 0; gain = 1; rate = 1; ref = 4; max = 120; prio = 1; shot = false; until = 0; owner = -1; heard = 0; wall = 0; hrtf = -1; dying = 0; echo = 1
  constructor(ac: Any, bank: Bank, dry: AudioNode, rev: AudioNode) {
    this.lp = ac.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.Q.value = 0.4; this.cut = new Dial(this.lp.frequency, 18000, 0.05, 0.05)
    this.vol = ac.createGain(); this.level = new Dial(this.vol.gain, 0, 0.03); this.motor = new Motor(ac, bank, this.lp)
    this.pan = ac.createStereoPanner(); this.side = new Dial(this.pan.pan, 0, 0.03, 0, 0.015); this.flat = ac.createGain(); this.flatG = new Dial(this.flat.gain, 1, 0.03); this.wet = ac.createGain(); this.wetG = new Dial(this.wet.gain, 0, 0.1, 0.08)
    this.lp.connect(this.vol); this.vol.connect(this.flat); this.flat.connect(this.pan); this.pan.connect(dry); this.vol.connect(this.wet); this.wet.connect(rev)
  }
}
/** The ear: position, direction and speed of the camera. */
export interface Ear { x: number; y: number; z: number; /** unit vector ahead */ fx: number; fz: number; vx: number; vz: number }
export const VOICES = 22, NEAR = 6
/** The whole mixing desk. Works on a live AudioContext and on an OfflineAudioContext (tests). */
export class Desk {
  readonly ac: Any; readonly bank: Bank; readonly table = new VoiceTable(VOICES); readonly voices: Voice[] = []; readonly bus: Record<BusName, GainNode>
  readonly master: GainNode; private duckG: Dial; private duckA: Dial; private duckUntil = 0; private vols: Record<string, number> = { master: 0.9, world: 1, ambience: 1, vehicle: 1, ui: 0.8, music: 0.6 }
  private slots: { p: PannerNode; g: GainNode; d: Dial; X: Dial; Y: Dial; Z: Dial }[] = []; private slot = new Int16Array(NEAR).fill(-1); private want = new Int16Array(NEAR).fill(-1)
  private dist = new Float32Array(VOICES).fill(1e9); private on = new Uint8Array(VOICES); readonly rev: GainNode; private revOut: GainNode
  private dl: DelayNode; private dr: DelayNode; private tl: Dial; private tr: Dial; private slapG: Dial; private hallG: Dial; private deckG: Dial; private airWet: Dial; private muted = false; readonly limiter: DynamicsCompressorNode; useHrtf: boolean
  constructor(ac: Any, bank: Bank, seed: () => number, hrtf = true) {
    this.ac = ac; this.bank = bank; this.useHrtf = hrtf; const G = (v = 1) => { const g = ac.createGain(); g.gain.value = v; return g }
    // Master: gain, limiter (its automatic make-up gain is taken back), and a soft ceiling just under full scale.
    this.master = G(0.9); const lim = this.limiter = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 14; lim.attack.value = 0.003; lim.release.value = 0.16
    const back = G(0.62), clip = ac.createWaveShaper(); const c = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1, a = Math.abs(x); c[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.2 * Math.tanh((a - 0.7) / 0.2)) } clip.curve = c
    this.master.connect(lim); lim.connect(back); back.connect(clip); clip.connect(ac.destination)
    const dW = G(), dA = G(); this.duckG = new Dial(dW.gain, 1, 0.06); this.duckA = new Dial(dA.gain, 1, 0.06); dW.connect(this.master); dA.connect(this.master)
    this.bus = { world: G(), ambience: G(), vehicle: G(), ui: G(0.8), music: G(0.6) }; const dk = G(), aw = G(0); this.deckG = new Dial(dk.gain, 1, 0.5); this.airWet = new Dial(aw.gain, 0, 0.5); this.bus.world.connect(dk); dk.connect(dW); this.bus.ambience.connect(dA); this.bus.vehicle.connect(dW); this.bus.ui.connect(this.master); this.bus.music.connect(dA)
    // Reflections. Slap: one echo from the left walls and one from the right, repeating weakly. Hall: concrete overhead.
    this.rev = G(); this.bus.ambience.connect(aw); aw.connect(this.rev); this.revOut = G(0.9); this.revOut.connect(dW); const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 160; this.rev.connect(hp)
    this.dl = ac.createDelay(0.3); this.dr = ac.createDelay(0.3); this.tl = new Dial(this.dl.delayTime, 0.05, 0.6, 0.03); this.tr = new Dial(this.dr.delayTime, 0.06, 0.6, 0.03)
    const sg = G(0), lpf = ac.createBiquadFilter(), fbL = G(0.32), fbR = G(0.32), m = ac.createChannelMerger(2); lpf.type = 'lowpass'; lpf.frequency.value = 3400; this.slapG = new Dial(sg.gain, 0, 0.4)
    hp.connect(lpf); lpf.connect(this.dl); lpf.connect(this.dr); this.dl.connect(fbL); fbL.connect(this.dr); this.dr.connect(fbR); fbR.connect(this.dl); this.dl.connect(m, 0, 0); this.dr.connect(m, 0, 1); m.connect(sg); sg.connect(this.revOut)
    const cv = ac.createConvolver(), hg = G(0); cv.normalize = true; cv.buffer = hallIR(ac, seed); this.hallG = new Dial(hg.gain, 0, 0.25); hp.connect(cv); cv.connect(hg); hg.connect(this.revOut)
    for (let i = 0; i < VOICES; i++) this.voices.push(new Voice(ac, bank, this.bus.world, this.rev))
    if (hrtf) for (let i = 0; i < NEAR; i++) { const p = ac.createPanner(), g = G(0); p.panningModel = 'HRTF'; p.distanceModel = 'linear'; p.rolloffFactor = 0; p.positionZ.value = -1; g.connect(p); p.connect(this.bus.world); this.slots.push({ p, g, d: new Dial(g.gain, 0, 0.03), X: new Dial(p.positionX, 0, 0.03, 0, 0.02), Y: new Dial(p.positionY, 0, 0.03, 0, 0.02), Z: new Dial(p.positionZ, -1, 0.03, 0, 0.02) }) }
  }
  volume(b: string, v?: number) { if (v !== undefined) { this.vols[b] = clamp(v, 0, 1.5); this.applyVol(b) } return this.vols[b] ?? 1 }
  private applyVol(b: string) { const g = b === 'master' ? this.master : this.bus[b as BusName]; g?.gain.setTargetAtTime(b === 'master' && this.muted ? 0 : this.vols[b], this.ac.currentTime, 0.05) }
  mute(on?: boolean) { if (on !== undefined) { this.muted = on; this.applyVol('master') } return this.muted }
  duck(db: number, s: number) { const t = this.ac.currentTime; this.duckG.to(dB(-db * 0.7), t); this.duckA.to(dB(-db), t); this.duckUntil = Math.max(this.duckUntil, t + s) }
  room(r: Room, t: number) { this.tl.to(r.slapL, t); this.tr.to(r.slapR, t); this.slapG.to(0.55 * r.slap, t); this.hallG.to(1.5 * r.hall, t)
    // Between road and deck sound cannot leave upwards: about 3 dB more of everything, and the air of the place itself echoes.
    this.deckG.to(1 + 0.45 * r.hall, t); this.airWet.to(0.5 * r.hall, t) }

  /** Takes a voice for a newcomer if it is loud and important enough. -1 otherwise. */
  claim(gain: number, prio: number, d: number, ref: number, max: number) {
    const e = gain * distGain(d, ref, max); if (e < 0.0025) return -1
    const i = this.table.take(scoreOf(e, prio), this.ac.currentTime); if (i < 0) return -1
    const v = this.voices[i]; if (v.owner >= 0) { this.lost(v.owner); v.owner = -1 } v.motor.a.cut(0.03); v.motor.b.cut(0.03); v.dying = 0; v.shot = false; v.wall = 0; v.echo = 1; v.heard = 0; this.table.locked[i] = 0; return i
  }
  /** Called with the owner number when a voice is stolen from it. */ lost: (owner: number) => void = () => {}
  drop(i: number, fade = 0.12) { const v = this.voices[i]; v.motor.a.cut(fade); v.motor.b.cut(fade); v.owner = -1; v.dying = this.ac.currentTime + fade + 0.02 }

  /** Everything that must follow the ear, for half of the voices each frame. */
  update(ear: Ear, frame: number, wind: number) {
    const t = this.ac.currentTime, V = this.voices, T = this.table
    if (this.duckUntil && t > this.duckUntil) { this.duckUntil = 0; this.duckG.to(1, t, 0.35); this.duckA.to(1, t, 0.5) }
    for (let i = 0; i < VOICES; i++) {
      const v = V[i]; if (!T.used[i]) { this.on[i] = 0; this.dist[i] = 1e9; continue }
      if (v.dying) { if (t > v.dying) { v.dying = 0; T.release(i); v.level.jump(0, t) } this.on[i] = 0; continue }
      if (v.shot && t > v.until) { v.motor.a.cut(0); T.release(i); this.on[i] = 0; v.level.jump(0, t); continue }
      const dx = v.x - ear.x, dy = v.y - ear.y, dz = v.z - ear.z, h = Math.hypot(dx, dz), d = Math.hypot(h, dy); this.dist[i] = d; this.on[i] = 1
      if (((i + frame) & 1) && v.heard) continue
      const ih = 1 / Math.max(h, 0.5), nx = dx * ih, nz = dz * ih, fwd = nx * ear.fx + nz * ear.fz, right = nx * -ear.fz + nz * ear.fx
      const slot = v.hrtf, g = v.gain * distGain(d, v.ref, v.max) * (1 - 0.62 * v.wall); T.score[i] = scoreOf(g, v.prio)
      v.level.to(g * (slot >= 0 ? 1 : rearShade(right, fwd)), t, v.heard ? 0.03 : 0.004); v.cut.to(Math.min(airCutoff(d), 18000 - 17000 * smooth(0, 1, v.wall)), t, v.heard ? 0.05 : 0.002)
      v.side.to(panOf(right, fwd, d), t); v.wetG.to(v.echo * clamp(0.22 + d / 90, 0.2, 0.75), t)
      const k = doppler(nx, nz, v.vx, v.vz, ear.vx, ear.vz); v.heard = k
      if (v.shot && v.motor.a.rate) v.motor.a.rate.to(v.rate * k, t)
      if (slot >= 0) { const s = this.slots[slot], up = clamp(dy / Math.max(d, 1), -0.9, 0.9), q = d < 1.5 ? d / 1.5 : 1; s.X.to(right * q, t); s.Y.to(up, t); s.Z.to(-fwd * q - 0.02, t) }
    }
    if (this.useHrtf && (frame & 7) === 3) this.reslot(t)
  }
  /** The six nearest voices go through head-related filters. A change fades over about 0.1 s. */
  private reslot(t: number) {
    const w = this.want; for (let s = 0; s < NEAR; s++) w[s] = this.slot[s]; nearestSlots(this.dist, this.on, VOICES, w, NEAR)
    for (let s = 0; s < NEAR; s++) {
      if (w[s] === this.slot[s]) continue
      const S = this.slots[s], o = this.slot[s]
      if (o >= 0) { const v = this.voices[o]; S.d.to(0, t, 0.02); v.flatG.to(1, t, 0.03); v.hrtf = -1; const vol = v.vol, g = S.g; this.slot[s] = -1; this.later.push({ at: t + 0.12, vol, g, s }); continue }
      if (this.later.some(l => l.s === s)) continue
      const v = this.voices[w[s]]; v.vol.connect(S.g); S.d.to(1, t, 0.03); v.flatG.to(0, t, 0.03); v.hrtf = s; this.slot[s] = w[s]
    }
    while (this.later.length && this.later[0].at < t) { const l = this.later.shift()!; try { l.vol.disconnect(l.g) } catch {} }
  }
  private later: { at: number; vol: GainNode; g: GainNode; s: number }[] = []
  slotVoice(s: number) { return this.slot[s] }
}
/** Impulse response of a concrete deck overhead: a few early hits from deck and piers, then about a second of darkening noise. */
export function hallIR(ac: Any, rnd: () => number) {
  const sr = ac.sampleRate, n = Math.floor(sr * 1.15), b = ac.createBuffer(2, n, sr)
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c); let lp = 0
    for (let i = 0; i < n; i++) { const t = i / sr, k = 0.75 * Math.exp(-t * 2.2) + 0.03; lp += ((rnd() * 2 - 1) - lp) * k; d[i] = lp * Math.exp(-t * 5.6) * smooth(0, 0.018, t) }
    for (let e = 0; e < 9; e++) { const i = Math.floor(sr * (0.021 + 0.013 * e + 0.006 * rnd())); if (i < n) d[i] += (rnd() > 0.5 ? 1 : -1) * 1.6 * Math.pow(0.78, e) }
  }
  return b
}
