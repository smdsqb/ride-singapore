// Small things that only matter within some 60 m (door leaves, slats of a gate, the room in a guard cabin, studs on a wall) are written where they belong, inside detail().
// A landmark that asks for nothing gets them at once; one that draws its pieces with without() leaves them out of near() and adds them in close() with only().
import { Mesher } from '../../core/mesh'
let to: Mesher | 'none' | undefined
const frame = (m: Mesher) => (m as unknown as { m: number[] }).m
/** Draws `f` now, later or on its own, as the piece round it was asked for. `f` sets its own look; the look after it is the caller's again only if he sets it. */
export function detail(m: Mesher, f: (m: Mesher) => void) { if (to === 'none') return; if (!to) return f(m); const t = to; t.push(); frame(t).splice(0, 12, ...frame(m)); try { f(t) } finally { t.pop() } }
/** The piece without its small things. */
export function without(f: () => void) { to = 'none'; try { f() } finally { to = undefined } }
/** Keeps the frames of a piece and draws nothing. */
class Mute extends Mesher {
  override look() { return this } override glass() { return this } override v() { return 0 } override tri() { return this } override quad() { return this } override box() { return this } override wall() { return this }
  override cap() { return this } override prism() { return this } override bar() { return this } override lathe() { return this } override sweep() { return this }
}
let mute: Mute | undefined
/** Only the small things of the piece `f` draws, into m. */
export function only(m: Mesher, f: (m: Mesher) => void) { const q = mute ??= new Mute(); q.push(); frame(q).splice(0, 12, ...frame(m)); to = m; try { f(q) } finally { to = undefined; q.pop() } }
