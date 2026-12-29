// Signal posts show what the traffic system says; until it answers they run a believable cycle of their own.
import type { Ctx } from '../core/types'
import type { Field } from './field'
interface Post { i: number; x: number; z: number; h: number; node: number; edge: number }
type Ask = (node: number, edge: number) => any
let ask: Ask | null = null
export const findTraffic = async () => { const mods = import.meta.glob(['../traffic/index.ts', '../traffic/api.ts']); for (const k in mods) try { const m: any = await mods[k](); const f = m.signalState ?? m.default?.signalState; if (typeof f === 'function') { ask = f; return } } catch { /* traffic is missing or broken: keep the own cycle */ } }
const SEG7 = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f]
/** colour 0 red 1 amber 2 green and seconds left, as the bits the lamps read */
export const bits = (c: number, left: number) => { const n = Math.min(99, Math.max(0, Math.ceil(left))), t = Math.floor(n / 10), ped = c === 0 && left > 6 ? 16 : 8; let b = (c === 0 ? 1 : c === 1 ? 2 : 4) | (c === 0 && left > 6 ? ped : 8); if (c !== 1) b |= (t ? SEG7[t] << 5 : 0) | SEG7[n % 10] << 12; return b }
export class SignalPosts {
  private m = new Map<string, Post[]>(); private t = 0
  add(owner: string, p: Post[]) { this.m.set(owner, p) }
  drop(owner: string) { this.m.delete(owner) }
  update(dt: number, ctx: Ctx, F: Field) {
    if ((this.t += dt) < 0.2) return; this.t = 0; const { x, z } = ctx.player
    for (const l of this.m.values()) for (const p of l) {
      if ((p.x - x) ** 2 + (p.z - z) ** 2 > 90000) continue; let c = 0, left = 0, r: any = null; try { r = ask?.(p.node, p.edge) } catch { r = null }
      if (r !== null && r !== undefined && r !== -1 && r?.state !== -1) { if (typeof r === 'number') c = r; else { c = r.state ?? r.color ?? 0; left = r.left ?? r.seconds ?? 0 } }
      else { const cyc = 110, ph = Math.floor(((p.h + 45) % 360) / 90) % 4, g = cyc / 4 - 5, q = ((ctx.time + (Math.floor(p.x / 90) * 31 + Math.floor(p.z / 90) * 17)) % cyc + cyc) % cyc - ph * cyc / 4, d = (q + cyc) % cyc; c = d < g ? 2 : d < g + 3 ? 1 : 0; left = c === 2 ? g - d : c === 1 ? g + 3 - d : cyc - d }
      F.setState(p.i, c === 1 && left <= 0 ? ((ctx.time * 1.1) % 1 < 0.5 ? 2 : 0) : bits(c, left)) // late at night: amber blinks, no countdown
    }
  }
}
