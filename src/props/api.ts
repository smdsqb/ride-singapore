// What other systems may ask of the street furniture. Import from '../props/api'; safe before props has started (empty lists).
//   stalls(), gates(), seats(), stops()   what stands in the loaded tiles; compare `version()` to notice changes
//   onHit(f)                              the rider ran into a stall: the vendor may complain
export interface Place { x: number; y: number; z: number; /** compass degrees a person there looks */ heading: number }
export interface Stall {
  id: string; kind: string; x: number; y: number; z: number; /** direction from the road to the stall; customers look this way */ heading: number
  /** local hours, end may pass 24 */ hours: readonly [number, number]; /** open at this moment */ open: boolean
  /** where the seller stands, looking at the customers */ vendor: Place; /** a stall with walls (pan shop): just inside its side door and just outside; sellers come and go this way, and once `open` is false they have 7 s before the shutter comes down */ door?: readonly [Place, Place]; /** where customers stand, looking at the seller */ customers: Place[]; /** stools and chairs out now */ stools: Place[]
}
/** All booms and bus stops of the area with road edge and direction, also those not loaded: world/scatter/props_places.json (see the end of pipeline/scatter_props.py). */
export interface Gate { /** from its place, the same in every visit and in props_places.json */ id: string; x: number; y: number; z: number; /** direction going in */ heading: number; /** where the guard stands, facing arriving traffic */ guard: Place; /** 0 down .. 1 up */ up: number; /** the guard lifts when a vehicle waits; call to lift it for some seconds */ lift(seconds?: number): void }
export interface Seat extends Place { kind: string }
const S = new Map<string, Stall[]>(), G = new Map<string, Gate[]>(), B = new Map<string, Seat[]>(), T = new Map<string, Seat[]>(), hits: ((s: Stall, speed: number) => void)[] = []; let ver = 0
const flat = <V>(m: Map<string, V[]>) => { const o: V[] = []; for (const l of m.values()) for (const v of l) o.push(v); return o }
export const version = () => ver
export const stalls = (): Stall[] => flat(S), gates = (): Gate[] => flat(G), /** benches, sitters look to their heading */ seats = (): Seat[] => flat(B), /** bus shelters */ stops = (): Seat[] => flat(T)
export const onHit = (f: (s: Stall, speed: number) => void) => { hits.push(f); return () => { const i = hits.indexOf(f); if (i >= 0) hits.splice(i, 1) } }
/** For src/props only. */
export const own = { set(tile: string, s: Stall[], g: Gate[], b: Seat[], t: Seat[]) { S.set(tile, s); G.set(tile, g); B.set(tile, b); T.set(tile, t); ver++ }, drop(tile: string) { S.delete(tile); G.delete(tile); B.delete(tile); T.delete(tile); ver++ }, touch() { ver++ }, hit(s: Stall, v: number) { for (const f of hits) try { f(s, v) } catch (e) { console.error('[props] onHit', e) } } }
