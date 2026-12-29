// The clock as the rider meets it: how fast time passes by itself, the key that moves on to the next moment, and the small arc with
// the sun or the moon on it. Light itself is src/core/env.ts; jobs that end at a fixed hour keep the clock to themselves.
import type { Ctx } from '../core/types'
import { job } from '../game/jobs'
import { game } from '../game/store'
import { stat, svg } from './dom'
import { ahead, nextAfter, onArc, type Moment } from './moments'
import { prefs, setPref } from './prefs'

const SWEEP = 4
export class Day {
  /** the moment the clock is running to */ to: Moment | null = null
  private ctx: Ctx; private flow: number; private was = false; private goal: unknown = null; private since = 1e9
  constructor(ctx: Ctx) {
    this.ctx = ctx; // an hour in the address (pictures, measurements) stands still, unless told otherwise
    this.flow = ctx.params.has('hour') && !ctx.params.has('flow') ? 0 : prefs.timeFlow; if (this.flow) ctx.env.rate = this.flow
  }
  /** A job with a set hour at its end moves the clock itself (src/game/index.ts, `until`). */
  get held() { const g = game.goal; return !!g && g.kind === 'job' && job(g.id)?.until !== undefined }
  /** game hours per second, kept between visits */ get pace() { return this.flow }
  set pace(v: number) { this.flow = v; setPref('timeFlow', v); if (!this.held) this.ctx.env.rate = v }
  /** At once, for the menu. */ jump(hour: number) { this.to = null; this.ctx.env.set({ hour: ahead(0, hour) }) }
  /** Runs on to the next moment; pressed again on the way, to the one after. Null: the clock is not ours just now. */
  next(): Moment | null {
    if (this.held || this.since < 4) return null; const e = this.ctx.env, m = nextAfter(this.to ? this.to.hour : e.hour); this.to = m; e.skip(m.hour, SWEEP); return m
  }
  update(dt: number) {
    const e = this.ctx.env, held = this.held, g = game.goal
    if (g !== this.goal) { this.goal = g; this.since = g?.kind === 'job' ? 0 : 1e9; if (g && this.to) this.jump(e.hour) } else this.since += dt // a job sets its own hour in its first seconds
    if (this.was && !held) e.rate = this.flow; this.was = held // it put back the pace from before; the menu may have changed it since
    if (this.to && !e.skipping) this.to = null
  }
}

/** A horizon with the way of the sun over it. The inner picture ends at the horizon, so that the disc really sets. */
export class Arc {
  el = svg('<svg viewBox="0 0 48 26"><path class="way" d="M7 22a17 16 0 0 1 34 0"/><svg width="48" height="22"><g><circle class="sun" r="5"/><path class="moon" d="M1.9-4.9A5.2 5.2 0 1 0 4.9 1.9 4.4 4.4 0 0 1 1.9-4.9Z"/></g></svg><path d="M2 22h44"/></svg>', 'day'); private g = this.el.querySelector('g')!; private key = -1
  set(hour: number, steps = 60) {
    const { day, at } = onArc(hour), n = Math.round(at * steps), key = day ? n : -2 - n; if (key === this.key) return; this.key = key; stat.writes++
    const a = Math.PI * n / steps; this.g.setAttribute('transform', `translate(${(24 - 17 * Math.cos(a)).toFixed(2)} ${(22 - 16 * Math.sin(a)).toFixed(2)})`); this.el.classList.toggle('night', !day)
  }
}
