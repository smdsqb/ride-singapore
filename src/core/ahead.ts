// Phones and tablets start their systems one after another, for the sake of memory (registry.ts). Over mobile data that alone costs seconds, because each asks for its files only when its turn comes
// (12 Mbit/s: 30 s instead of 24, the line idle for 12 of them; 26 December). So the large files come ahead, a few at a time, in the order in which they are needed, while the systems work.
// The bytes wait here, in the page, until somebody asks Assets for the file: who asks first gets them, and then they are gone from here. The browser's own store is no help: Safari's engine
// keeps nothing there in a private tab, and elsewhere asks the server again for every file (a first try that relied on it took 40 s). Measured on 27 December with tools/phone-start.mjs, on a slowed-down Mac: 12 Mbit/s 38.7, 34.1, 35.3, 34.2 s without and 32.9, 32.9, 31.9, 31.3 s with it; 60 Mbit/s 16.9 and 16.0 s;
// the page needs no more memory at its peak. No three.js, no DOM: tests/ahead.test.ts asks it.

/** The order in which a phone starts: what works long and downloads little first, meanwhile the large files arrive. What a system needs (`after`) still goes before it. */
export const ORDER = ['ground', 'sky', 'landmarks', 'build', 'towers', 'water', 'props', 'traffic', 'bike', 'people', 'veg', 'audio', 'blast', 'game', 'ui']
const CARS = 'auto auto_cargo bicycle bike_classic bike_commuter bus_city bus_staff hatch_micro hatch_modern mini_truck mpv scooter sedan_city sedan_mid suv_box suv_ladder suv_soft tanker truck'.split(' ')
/** What the plants' worker reads besides its small list; `half`: Quality.small. */
export const VEG = (half: boolean) => ['models.bin.gz', ...['leaf', 'imp'].flatMap(n => ['col', 'cut', 'dat'].map(k => `${n}-${k}${half ? '.s' : ''}.webp`))].map(f => 'assets/veg/' + f)
/** Files of about 60 KB and more under public/, by the system that asks first. Only those that are read through Assets: a worker or a font that fetches for itself would load them a second time. */
export const files = (half: boolean): Record<string, string[]> => ({
  traffic: CARS.map(c => `assets/vehicles/${c}.glb`), bike: ['assets/people/rider.glb', 'assets/vehicles/player_bullet.glb'],
  people: ['assets/people/people-mesh.bin.gz', 'assets/people/people-anim.bin.gz', `assets/people/people-color${half ? '.s' : ''}.webp`, 'assets/people/animals-color.webp', 'assets/people/animals-anim.bin.gz'],
  veg: ['world/scatter/plants_all.bin', ...VEG(half)], audio: ['assets/audio/places.bin.gz'], ui: ['world/scatter/props.bin' /* the streets, right after the last system */],
})
export interface Early { bytes: ArrayBuffer; type: string }
export class Ahead {
  private waiting: string[]; private here = new Map<string, Promise<Early | null>>(); private over = false; private get: (p: string) => Promise<Early>; private line: number
  /** `line`: how many at once. */
  constructor(half: boolean, skip: string[], get: (p: string) => Promise<Early>, line = 4) { this.get = get; this.line = line; const all = files(half); this.waiting = ORDER.flatMap(s => skip.includes(s) ? [] : all[s] ?? []) }
  /** Once the map and the scripts are there, for nothing may slow those down. */
  start() { for (let i = 0; i < this.line; i++) void this.next() }
  private async next() { for (let p = this.waiting.shift(); p; p = this.waiting.shift()) { const f = this.get(p).catch(() => null); this.here.set(p, f); await f } }
  /** The file, if it is here or on its way; null: fetch it yourself. What has not begun yet is struck off, so that nobody waits in this line. A file that got lost comes as null too. */
  take(p: string): Promise<Early | null> | null { const at = this.waiting.indexOf(p); if (at >= 0) this.waiting.splice(at, 1); const f = this.here.get(p); this.here.delete(p); return this.over ? null : f ?? null }
  /** The game runs: whatever nobody asked for is let go. Returns the names. */
  end(): string[] { const left = [...this.here.keys(), ...this.waiting]; this.over = true; this.waiting.length = 0; this.here.clear(); return left }
}
