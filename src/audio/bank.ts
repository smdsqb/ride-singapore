import { dB } from './math.ts'
/** One line of public/assets/audio/audio.json, written by tools/assets-audio/build.py. */
export interface SoundInfo { /** file */ f: string; /** class */ c: string; ch: number; /** decode at this rate */ sr: number; dur: number; /** trim, dB */ g: number; /** loop from, to (s) */ l?: [number, number]; /** engine speed of the loop */ rpm?: number; kb: number }
export interface Sound extends SoundInfo { id: string; i: number; gain: number; buf: AudioBuffer | null; state: 0 | 1 | 2 | 3; /** voices playing it */ uses: number; last: number; mem: number }
/** Fetches and decodes sounds when first wanted, and forgets the ones not heard for longest when memory runs out. */
export class Bank {
  readonly all: Sound[] = []; readonly limit: number; mem = 0; peak = 0; fetched = 0; evicted = 0; failed = 0; private byId = new Map<string, number>(); private groups = new Map<string, number[]>(); private turn = new Map<string, number>()
  private queue: number[] = []; private busy = 0; private load: (f: string) => Promise<ArrayBuffer>; private decoders = new Map<number, OfflineAudioContext>(); clock = 0
  constructor(table: Record<string, SoundInfo>, load: (f: string) => Promise<ArrayBuffer>, limitMB = 54) {
    this.load = load; this.limit = limitMB * 1048576
    for (const id in table) {
      const s = table[id], i = this.all.length; this.all.push({ ...s, id, i, gain: dB(s.g), buf: null, state: 0, uses: 0, last: 0, mem: 0 }); this.byId.set(id, i)
      const m = /^(.*)_\d+$/.exec(id); if (m) { const l = this.groups.get(m[1]); if (l) l.push(i); else this.groups.set(m[1], [i]) }
    }
  }
  /** Number of a sound, or of the next variant when the name stands for several. -1 if there is none. */
  find(id: string) {
    const i = this.byId.get(id); if (i !== undefined) return i
    const g = this.groups.get(id); if (!g) return -1
    const t = ((this.turn.get(id) ?? -1) + 1 + (g.length > 2 ? (Math.random() * (g.length - 1) | 0) : 0)) % g.length; this.turn.set(id, t); return g[t]
  }
  group(id: string): readonly number[] { const i = this.byId.get(id); return i !== undefined ? [i] : this.groups.get(id) ?? [] }
  has(id: string) { return this.byId.has(id) || this.groups.has(id) }
  /** The decoded sound, or null while it is on its way. */
  get(i: number) { const s = this.all[i]; s.last = this.clock; if (s.buf) return s.buf; if (s.state === 0) { s.state = 1; this.queue.push(i); this.pump() } return null }
  want(id: string) { for (const i of this.group(id)) this.get(i) }
  private pump() { while (this.busy < 3 && this.queue.length) this.take(this.queue.shift()!) }
  private async take(i: number) {
    const s = this.all[i]; this.busy++; s.state = 2
    try {
      const b = await this.load(s.f); this.fetched += b.byteLength
      let d = this.decoders.get(s.sr); if (!d) this.decoders.set(s.sr, d = new OfflineAudioContext(1, 1, s.sr))
      s.buf = await d.decodeAudioData(b); s.mem = s.buf.length * s.buf.numberOfChannels * 4; this.mem += s.mem; s.state = 3; this.trim(); if (this.mem > this.peak) this.peak = this.mem
    } catch (e) { this.failed++; s.state = 2; console.warn(`[audio] ${s.id}`, e) }
    this.busy--; this.pump()
  }
  private trim() {
    while (this.mem > this.limit) {
      let old: Sound | null = null; for (const s of this.all) if (s.buf && !s.uses && (!old || s.last < old.last)) old = s
      if (!old || old.last === this.clock) return
      this.mem -= old.mem; old.buf = null; old.state = 0; old.mem = 0; this.evicted++
    }
  }
}
