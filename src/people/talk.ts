// Picks what someone says. Lines come from docs/research/street/chatter.md (made into lines.json by bake/lines.mjs). Pure.
import { ACT, SAY, ST, type Crowd } from './sim.ts'
import { ROLE } from './day.ts'
export type Line = [id: string, who: string, when: string, text: string, roman: string, mean: string]
const WHEN: Record<number, string[]> = { [SAY.NEAR]: ['close'], [SAY.HIT]: ['close'], [SAY.FOOTPATH]: ['footpath'], [SAY.HORN]: ['horn'], [SAY.HELP]: ['fall'], [SAY.SPLASH]: ['splash'], [SAY.CHEER]: ['cycle'], [SAY.VENDOR]: ['chai', 'sell'], [SAY.STALL]: ['stall'], [SAY.WHISTLE]: ['footpath'], [SAY.CROSS]: ['idle'], [SAY.RAIN]: ['rain'] }
/** least seconds between two bubbles for each kind, so that nothing is ever repeated at once */
const GAP: Record<number, number> = { [SAY.HELP]: 3, [SAY.HIT]: 2.5, [SAY.STALL]: 3, [SAY.WHISTLE]: 4 }
export class Talk {
  private lines: Line[]; private at = new Map<string, number>(); private quiet = 0; private last = ''; private next = 6; private lastWho = -1; private lastKind = -1
  constructor(lines: Line[]) { this.lines = lines }
  /** A line for a trigger that person i could say, not heard within five minutes; null if there is none. */
  pick(c: Crowd, i: number, when: string[], now: number): Line | null {
    const vendor = c.role[i] === ROLE.VENDOR, guard = c.role[i] === ROLE.GUARD, kid = !!c.child[i], ok: Line[] = []
    for (const l of this.lines) {
      if (!when.includes(l[2]) || l[0] === this.last || now - (this.at.get(l[0]) ?? -1e9) < 300) continue; const w = l[1]
      if (/seller|keeper/.test(w) !== vendor && l[2] !== 'dog') continue; if (/guard/.test(w) !== guard && l[2] !== 'night') continue; if (/child/.test(w) !== kid && l[2] !== 'cycle') continue
      if (/auto|driver|rider|marshal|new joiner|sweeper/.test(w) && !(w === 'sweeper' && c.role[i] === ROLE.SWEEPER) && l[2] !== 'rain') continue
      if (/IT worker/.test(w) && c.role[i] !== ROLE.OFFICE) continue; if (/parent/.test(w) && c.role[i] !== ROLE.FAMILY) continue; if (/jogger/.test(w) !== (c.role[i] === ROLE.JOGGER)) continue; ok.push(l)
    }
    // office people mix in more English; vendors and workers more Telugu
    if (!ok.length) return null; const en = c.role[i] === ROLE.OFFICE ? 1.3 : c.role[i] === ROLE.STUDENT ? 0.9 : 0.3; let t = 0; const w = (l: Line) => l[0][0] === 'E' ? en : l[0][0] === 'T' ? 1.1 : 0.9; for (const l of ok) t += w(l); let r = c.rnd() * t; for (const l of ok) { r -= w(l); if (r <= 0) return l } return ok[0]
  }
  /** Reads what the simulation wants said and, now and then, lets somebody near by talk. Returns a line and its speaker. */
  step(c: Crowd, dt: number, player: { speed: number; vehicle: string; free: boolean }): { i: number; line: Line; kind: number } | null {
    const now = c.time; this.quiet -= dt; let best = -1, kind = -1, rank = 1e9
    for (let k = 0; k < c.nSaid; k++) { const i = c.said[k * 2], s = c.said[k * 2 + 1]; if (!c.st[i] || c.pd[i] > (s === SAY.WHISTLE ? 32 : 15)) continue; const q = s === SAY.HIT || s === SAY.HELP ? 0 : s === SAY.STALL || s === SAY.WHISTLE ? 1 : 2; if (q < rank) { rank = q; best = i; kind = s } } c.nSaid = 0
    if (best >= 0 && this.quiet <= (rank === 0 ? 12 : rank === 1 ? 10 : 0)) { const l = this.pick(c, best, WHEN[kind], now); if (l && !(this.lastWho === best && this.lastKind === kind)) return this.out(best, l, kind, now, GAP[kind] ?? 9) }
    if (now < this.next || this.quiet > 0 || player.free) return null
    // small talk, only for someone who goes slowly enough to hear it
    this.next = now + 2; if (player.speed > 4.5) return null; let who = -1, d = 9; for (let k = 0; k < 24; k++) { const i = Math.floor(c.rnd() * c.max); if (c.st[i] && c.pd[i] < d && c.st[i] !== ST.FALL) { d = c.pd[i]; who = i } } if (who < 0) return null
    const a = c.st[who] === ST.AT ? c.act[who] : -1, night = c.hour > 23 || c.hour < 5, when = a === ACT.VENDOR ? ['chai', 'sell', 'food'] : a === ACT.CHAI ? ['chai'] : a === ACT.CUSTOMER ? ['chai', 'food'] : a === ACT.GUARD ? (night ? ['night'] : ['gate', 'greet']) : a === ACT.CALL ? ['phone'] : a === ACT.CAB ? ['cab', 'phone'] : a === ACT.SELFIE || a === ACT.LEAN ? ['bridge', 'lake'] : a === ACT.SHELTER ? ['rain'] : a === ACT.CIRCLE ? ['greet', 'food'] : player.vehicle === 'cycle' && player.speed > 1.5 && c.rnd() < 0.25 ? ['cycle'] : c.role[who] === ROLE.FAMILY || c.role[who] === ROLE.SWEEPER || c.child[who] ? ['idle', 'metro'] : []
    const l = when.length ? this.pick(c, who, when, now) : null; if (!l) return null; this.next = now + 14 + 26 * c.rnd(); return this.out(who, l, l[2] === 'cycle' ? SAY.CHEER : -1, now, 7)
  }
  private out(i: number, line: Line, kind: number, now: number, gap: number) { this.at.set(line[0], now); this.last = line[0]; this.quiet = gap; this.lastWho = i; this.lastKind = kind; return { i, line, kind } }
}
