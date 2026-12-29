// Signal controllers. Pure. The state is a function of time alone, so anything may ask at any moment and always agrees.
import { NODE } from '../core/roads.ts'
import type { Junction, Net } from './net.ts'
import { hash2 } from '../core/rng.ts'

export const LIGHT = { NONE: -1, RED: 0, AMBER: 1, GREEN: 2 } as const
/** Seconds, by number of arms: docs/research/street/traffic.md, "Signals". One arm goes at a time; Cyber Towers runs 170 s, others 110 to 130 s. */
export const TIMING = { amber: 3, allRed: 2, greenMin: 14, greenMax: 62, cycle: [0, 60, 110, 120, 130, 150], big: 170, ped: 16, /** flashing amber between these hours, but not at the biggest crossings */ flash: [23, 6] }

export interface Controller {
  id: number; junction: number; nodes: number[]; /** links that end at a stop line of this controller */ links: number[]; /** phase number of each link */ phase: number[]
  /** start of each phase's green and its length */ start: number[]; green: number[]; cycle: number; offset: number; /** state last announced */ last: number; /** goes to flashing amber at night */ sleeps: boolean; x: number; y: number; z: number
}
export class Signals {
  net: Net; list: Controller[] = []; /** controller of a link or -1 */ ofLink: Int32Array; /** phase of a link */ phaseOf: Int16Array; time = 0; hour = 12
  constructor(net: Net) {
    this.net = net; this.ofLink = new Int32Array(net.nLinks).fill(-1); this.phaseOf = new Int16Array(net.nLinks).fill(-1)
    for (const j of net.junctions) this.make(j)
  }
  private make(j: Junction) {
    const n = this.net, real = j.ins.filter(l => !(n.flag[l] & 1) && n.rank[l] >= 2); let ls = real.filter(l => n.marked[l])
    if (!ls.length && j.signal && !j.ring) ls = real.filter(l => n.rank[l] >= 2); if (!ls.length || j.ring && !ls.some(l => n.marked[l])) return
    // Arms by compass bearing: roads arriving from nearly the same side share a green.
    const dir = (l: number) => { const p = n.p0[l] + n.pn[l] - 1; return Math.atan2(n.tx[p], -n.tz[p]) }
    const arms: number[][] = []; for (const l of [...ls].sort((a, b) => dir(a) - dir(b))) { const a = arms.find(q => Math.abs(Math.atan2(Math.sin(dir(q[0]) - dir(l)), Math.cos(dir(q[0]) - dir(l)))) < 0.5); if (a) a.push(l); else arms.push([l]) }
    while (arms.length > 5) { arms.sort((a, b) => Math.max(...a.map(l => n.rank[l] * n.wide[l])) - Math.max(...b.map(l => n.rank[l] * n.wide[l]))); arms[1].push(...arms.shift()!) }
    const c: Controller = { id: this.list.length, junction: j.id, nodes: [], links: [], phase: [], start: [], green: [], cycle: 0, offset: 0, last: -9, sleeps: true, x: j.x, y: j.y, z: j.z }
    const need = arms.map(a => Math.max(...a.map(l => Math.sqrt(n.rank[l]) * Math.max(3, n.wide[l])))), sum = need.reduce((a, b) => a + b, 0), lost = TIMING.amber + TIMING.allRed
    let t = 0
    if (arms.length === 1) { c.start.push(0); c.green.push(TIMING.cycle[1] - TIMING.ped - lost); t = TIMING.cycle[1] } // a pedestrian crossing on one road
    else { const big = arms.length >= 4 && need.filter(v => v > 18).length >= 3; if (big) c.sleeps = false; const free = (big ? TIMING.big : TIMING.cycle[Math.min(5, arms.length)]) - lost * arms.length; arms.forEach((_, i) => { const g = Math.round(Math.max(TIMING.greenMin, Math.min(TIMING.greenMax, free * need[i] / sum))); c.start.push(t); c.green.push(g); t += g + lost }) }
    c.cycle = t; c.offset = hash2(j.id, 77) % Math.round(t); arms.forEach((a, i) => a.forEach(l => { c.links.push(l); c.phase.push(i); this.ofLink[l] = c.id; this.phaseOf[l] = i }))
    const nodes = new Set<number>(j.nodes.filter(i => n.g.nodes[i][3] & NODE.SIGNAL)); for (const l of c.links) { const m = n.chainInfo(l); for (const q of m.marks) if (Math.abs(m.len - q.s - m.t1) < 0.5) { if (q.node >= 0) nodes.add(q.node) } }
    if (!nodes.size) nodes.add(j.nodes[0]); c.nodes = [...nodes]; j.ctl = c.id; this.list.push(c)
  }
  /** Is this controller on flashing amber now? Then nobody has a light and all feel their way in. */
  flashing(c: Controller) { return c.sleeps && (this.hour >= TIMING.flash[0] || this.hour < TIMING.flash[1]) }
  /** Colour shown to a link now. */
  state(link: number) {
    const k = this.ofLink[link]; if (!(k >= 0)) return LIGHT.NONE; const c = this.list[k]; if (this.flashing(c)) return LIGHT.NONE; const p = this.phaseOf[link], t = (((this.time + c.offset) % c.cycle) + c.cycle) % c.cycle, d = t - c.start[p]
    return d < 0 || d >= c.green[p] + TIMING.amber ? LIGHT.RED : d < c.green[p] ? LIGHT.GREEN : LIGHT.AMBER
  }
  /** Seconds until the colour changes. For red: until green, which is what the countdown shows. */
  left(link: number) {
    const k = this.ofLink[link]; if (!(k >= 0)) return 0; const c = this.list[k]; if (this.flashing(c)) return 0; const p = this.phaseOf[link], t = (((this.time + c.offset) % c.cycle) + c.cycle) % c.cycle, d = t - c.start[p]
    return d < 0 ? -d : d < c.green[p] ? c.green[p] - d : d < c.green[p] + TIMING.amber ? c.green[p] + TIMING.amber - d : c.cycle - d
  }
  /** Running phase and its colour as one number: phase * 4 + colour. */
  code(c: Controller) { if (this.flashing(c)) return -1; const t = (((this.time + c.offset) % c.cycle) + c.cycle) % c.cycle; for (let p = 0; p < c.start.length; p++) { const d = t - c.start[p]; if (d >= 0 && d < c.green[p] + TIMING.amber + TIMING.allRed) return p * 4 + (d < c.green[p] ? 2 : d < c.green[p] + TIMING.amber ? 1 : 0) } return 0 }
}
