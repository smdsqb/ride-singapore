export interface Events {
  horn: { x: number; y: number; z: number; kind: string; by: 'player' | 'traffic' }
  bell: { x: number; y: number; z: number }
  crash: { x: number; y: number; z: number; force: number; with: string }
  /** the player falls: x,y,z is the place at the moment of the crash; the rider slides on and comes to rest up to 15 m from the machine; `lies` seconds until getting up unless a key is pressed */ fall: { x: number; y: number; z: number; force: number; lies: number }
  /** the player is on their feet again (riding false), then back in the saddle (riding true) */ up: { x: number; y: number; z: number; riding: boolean }
  signal: { node: number; state: number }
  splash: { x: number; y: number; z: number; force: number }
  place: { id: string; name: string }
  chat: { x: number; y: number; z: number; text: string; roman?: string; mean?: string; /** who speaks, when it matters: 'You', 'Driver' */ who?: string }
  /** the player on foot hits something with the bat or a fist: a vehicle's number, a person's number, or neither */ bat: { x: number; y: number; z: number; dx: number; dz: number; car?: number; /** the vehicle's handle, parked ones too: spotOf() in src/traffic/api.ts */ ref?: number; person?: number; /** how high and how hard, 1 = a full swing */ power?: number; /** with the bare hand: 1 straight left, 2 straight right, 3 hook */ fist?: number; /** who was thrown off a two-wheeler (Thrown in src/traffic/api.ts) */ thrown?: unknown[] }
  /** a vehicle blows up; `reach`: where the shock wave ends, m */ blast: { x: number; y: number; z: number; reach: number }
  weather: { wet: number }
  tile: { i: number; j: number; on: boolean }
  vehicle: { id: string }
  /** __hyd.set({ view }): 'free' or one of the bike's views */ view: { mode: string }
  toast: { text: string; sub?: string }
  quality: { level: number; /** the game's own step, because frames ran long: nothing may be compiled for it */ auto?: boolean }
  sound: { id: string; x?: number; y?: number; z?: number; gain?: number }
}
type Fn<T> = (e: T) => void
export class Bus {
  private m = new Map<string, Fn<any>[]>()
  on<K extends keyof Events>(k: K, f: Fn<Events[K]>) { const a = this.m.get(k) ?? []; a.push(f); this.m.set(k, a); return () => { const i = a.indexOf(f); if (i >= 0) a.splice(i, 1) } }
  emit<K extends keyof Events>(k: K, e: Events[K]) { const a = this.m.get(k); if (a) for (let i = 0; i < a.length; i++) try { a[i](e) } catch (err) { console.error(`[bus] ${k}`, err) } }
}
