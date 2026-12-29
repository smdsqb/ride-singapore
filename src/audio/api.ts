// What the rest of the game may ask of the sound engine. Import { audio } anywhere; every call is safe before sound has started
// (the browser allows sound only after the first key or touch) and does nothing when the audio system is switched off.
//   import { audio } from '../audio/api'
//   audio.playAt('crash', x, y, z, { gain: 0.8 })          one-shot; a name with variants (crash_1, crash_2...) picks one
//   const h = audio.loopAt('gen', x, y, z); audio.move(h, x, y, z, vx, vz); audio.stop(h)
//   audio.setEngine('bullet', rpm, load)                    the rider's own machine, every frame
//   audio.setBike(speed, cadence, coasting, brake, surface) the rider's bicycle, every frame (speed m/s, cadence rad/s)
//   audio.mover(id, 'auto')                                 what a box in ctx.movers is; guessed from its size if nobody says
// Bus events `horn, bell, crash, splash, sound` are played by themselves: do not also call playAt for them.
export type BusName = 'world' | 'ambience' | 'vehicle' | 'ui' | 'music'
export type EngineKind = 'auto' | 'bike' | 'scooter' | 'bullet' | 'car' | 'bus' | 'truck' | 'metro' | 'cycle' | 'none'
export interface PlayOpts {
  /** 0..2, 1 = as recorded and levelled */ gain?: number
  /** playback speed and so pitch */ rate?: number
  /** distance in metres with full loudness, and distance where it is gone */ ref?: number; max?: number
  /** 0 background .. 3 must be heard */ prio?: number
  /** m/s, for the Doppler effect */ vx?: number; vz?: number
  /** seconds to wait */ delay?: number
}
export interface AudioApi {
  /** true once the browser lets us play */ readonly running: boolean
  /** Plays a sound that has no place: interface ticks, jingles. */ play(id: string, gain?: number, rate?: number, bus?: BusName): void
  playAt(id: string, x: number, y: number, z: number, o?: PlayOpts): void
  /** A lasting sound at a place. Costs nothing while out of earshot. Returns a handle, 0 if the table is full. */
  loopAt(id: string, x: number, y: number, z: number, o?: PlayOpts): number
  move(h: number, x: number, y: number, z: number, vx?: number, vz?: number): void
  level(h: number, gain: number, rate?: number): void
  stop(h: number): void
  /** A horn of a kind of vehicle ('auto', 'bike', 'car', 'bus'...) or one exact horn ('horn_car_2'). */
  horn(kind: string, x: number, y: number, z: number, vx?: number, vz?: number): void
  /** rpm of the crank, load -1 (engine braking) .. 1 (full throttle). Kind 'none' switches it off. */
  setEngine(kind: EngineKind, rpm: number, load: number): void
  /** surface: id from core/surfaces.ts; slip 0..1 = tyre sliding; hit = strength of a bump this frame, m/s (0 = none). */
  setBike(speed: number, cadence: number, coasting: boolean, brake: number, surface: number, slip?: number, hit?: number): void
  mover(id: number, kind: EngineKind): void
  /** Turns the world down for a moment so that something else is understood. */ duck(db: number, seconds: number): void
  volume(bus: BusName | 'master', v?: number): number
  mute(on?: boolean): boolean
  /** Names of all sounds, for tools and tests. */ list(): string[]
}
const nothing: AudioApi = {
  running: false, play() {}, playAt() {}, loopAt: () => 0, move() {}, level() {}, stop() {}, horn() {}, setEngine() {}, setBike() {}, mover() {}, duck() {},
  volume: () => 1, mute: () => false, list: () => [],
}
let real: AudioApi = nothing
export const connect = (a: AudioApi | null) => { real = a ?? nothing }
export const audio: AudioApi = {
  get running() { return real.running },
  play: (i, g, r, b) => real.play(i, g, r, b), playAt: (i, x, y, z, o) => real.playAt(i, x, y, z, o), loopAt: (i, x, y, z, o) => real.loopAt(i, x, y, z, o),
  move: (h, x, y, z, vx, vz) => real.move(h, x, y, z, vx, vz), level: (h, g, r) => real.level(h, g, r), stop: h => real.stop(h),
  horn: (k, x, y, z, vx, vz) => real.horn(k, x, y, z, vx, vz), setEngine: (k, r, l) => real.setEngine(k, r, l),
  setBike: (s, c, f, b, u, sl, h) => real.setBike(s, c, f, b, u, sl, h), mover: (i, k) => real.mover(i, k), duck: (d, s) => real.duck(d, s),
  volume: (b, v) => real.volume(b, v), mute: o => real.mute(o), list: () => real.list(),
}
