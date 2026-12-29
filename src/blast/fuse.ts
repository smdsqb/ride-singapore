// How much a vehicle can take before it goes up, and how long it burns first: blow by blow it begins to smoke, the smoke turns black, flames come out of
// the bonnet, and a few seconds later the tank goes. Pure numbers, no three.js.
// guess: all amounts. They are chosen for the game (about ten full swings for a car, time enough to run), not taken from burning cars.
export const STAGE = { FINE: 0, SMOKE: 1, DARK: 2, FIRE: 3, GONE: 4 } as const
/** A full swing of the bat. */ export const SWING = .1
/** The shock wave: how far it reaches, m. */ export const REACH = 9
/** What a vehicle can take, a car = 1. Bicycles have no tank; a bus is full of people, so it smokes and no more. */
export const tough = (key: string, two: boolean, big: boolean) => key === 'cycle' ? Infinity : big ? 2.6 : two ? .6 : key === 'auto' ? .8 : 1
export const burns = (key: string) => key !== 'cycle' && key !== 'bus'
/** Strength of the wave at d metres from the middle, 1 close by, 0 at REACH. */
export const wave = (d: number) => { const k = Math.max(0, 1 - Math.max(0, d - 1.5) / (REACH - 1.5)); return k * k * (3 - 2 * k) }
/** What a blast does to a neighbour w (wave) away: the first may set off the next cars and scooters beside it, the third nobody any more, so a queue does not go up from end to end. */
export const passOn = (w: number, link: number) => 1.02 * w * [1, .3, 0][Math.min(2, link)]
export interface Fuse { ref: number; /** 0..1 and over */ hurt: number; stage: number; /** seconds in this stage */ t: number; /** seconds from the first flame to the blast */ burn: number; /** 0: set off by the bat, 1: by that blast, 2: by the next */ link: number }
export class Fuses {
  readonly list: Fuse[] = []; private rnd: () => number
  constructor(rnd: () => number = Math.random) { this.rnd = rnd }
  of(ref: number) { return this.list.find(f => f.ref === ref) }
  /** Damage to one vehicle; `points`: SWING is one blow at a car. `link`: the how-manieth in a chain of blasts; those go faster. */
  add(ref: number, points: number, key: string, two: boolean, big: boolean, link = 0): Fuse | null {
    const can = tough(key, two, big); if (!(points > 0) || can === Infinity) return null
    let f = this.of(ref); if (!f) this.list.push(f = { ref, hurt: 0, stage: STAGE.FINE, t: 0, burn: 0, link }); if (f.stage >= STAGE.FIRE) return f
    f.hurt += points / can; const top = burns(key) ? STAGE.FIRE : STAGE.DARK, s = Math.min(top, f.hurt > .999 ? STAGE.FIRE : f.hurt > .749 ? STAGE.DARK : f.hurt > .499 ? STAGE.SMOKE : STAGE.FINE)
    if (s > f.stage) { f.stage = s; f.t = 0; if (s === STAGE.FIRE) { f.link = link; f.burn = link ? 1.6 + 2.4 * this.rnd() : 5 + 1.5 * this.rnd() } } return f
  }
  /** Time passes; `go` is called for each one whose tank goes now. */
  step(dt: number, go: (f: Fuse) => void) { for (const f of [...this.list]) { f.t += dt; if (f.stage === STAGE.FIRE && f.t >= f.burn) { f.stage = STAGE.GONE; f.t = 0; go(f) } } }
  drop(f: Fuse) { const i = this.list.indexOf(f); if (i >= 0) this.list.splice(i, 1) }
}
