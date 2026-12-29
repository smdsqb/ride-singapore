// Is the vehicle in place i still the one that was drawn last time? Pure, tested in tests/traffic-fresh.test.ts.
// Everything that marks a vehicle as known is written here, at once: when it was spread over the dressing code, an early return there made
// every car count as new in every frame (new id for the sounds, wheels that never rolled, doors that never opened).

/** What of the simulation this looks at. */
export interface Placed { born: ArrayLike<number>; fare: ArrayLike<number> }
export const KNOWN = 0, NEW = 1, SEATED = 2
export class Fresh {
  private born: Float64Array; private fare: Int16Array; private gen: Int32Array
  constructor(cap: number) { this.born = new Float64Array(cap).fill(-1); this.fare = new Int16Array(cap).fill(-1); this.gen = new Int32Array(cap) }
  /** NEW: another vehicle has this place now. SEATED: the same vehicle, somebody got in or out. KNOWN: nothing has changed. Answers once, then it is known. */
  ask(s: Placed, i: number): number {
    const b = s.born[i], f = s.fare[i]; if (this.born[i] !== b) { this.born[i] = b; this.fare[i] = f; this.gen[i] = (this.gen[i] + 1) % 1000; return NEW }
    if (this.fare[i] !== f) { this.fare[i] = f; return SEATED } return KNOWN
  }
  /** Number of this very vehicle for everybody else (sounds, near misses, people): stays as long as the vehicle does. */
  id(i: number) { return 10000 + this.gen[i] * 200 + i }
  /** The place of the vehicle with this number, -1 if it has gone. */
  place(id: number) { const i = (id - 10000) % 200; return id >= 10000 && i < this.gen.length && this.id(i) === id ? i : -1 }
}
