// Tells the counter (live/counter.js) that a game is open for as long as it is on the screen, and about once a minute how the visit goes: how long it loaded,
// how long it was played, how smoothly it ran, and a few sums. The number of a visit is made up here, lives in this page only and is never stored, so nobody is known again.
// Only on the public site, and never from an automatic test. The arithmetic is in Visit, which knows nothing of the browser (tests/live.test.ts).
const HOST = 'ride-hyderabad.pages.dev', PING = 45_000, /** s of play after which it reports; then every minute */ EARLY = [5, 15, 30]
/** s without a hand on the game after which the clock stands still */ export const IDLE = 90

/** What the game looks like at a moment. */
export interface Look { /** pictures drawn since the start */ frames: number; /** m/s */ speed: number; walking: boolean; /** jobs done ever, or null while the journal is being read */ jobs: number | null }
export class Visit {
  /** s of loading that were on the screen; null until the ride begins */ load: number | null = null; /** s played */ t = 0; km = 0; foot = false; booms = 0; lean = 0; lost = 0
  private jobs0: number | null = null; private jobs = 0; private seen = 0; private drawn = 0; private frames = -1; private touched = 0; private last = -1; private hidden = 0; private away = -1
  /** The page goes out of sight or comes back. `now` in s everywhere. */
  sight(on: boolean, now: number) { if (on) { if (this.away >= 0) this.hidden += now - this.away; this.away = -1; this.touched = now } else if (this.away < 0) this.away = now; this.last = -1; this.frames = -1 }
  touch(now: number) { this.touched = now }
  began(now: number) { this.load = Math.max(0, now - this.hidden); this.touched = now }
  /** About once a second. Time counts while the game is on the screen and somebody plays: a key, a finger, or a machine that rolls. */
  tick(now: number, g: Look) {
    if (this.load === null || this.away >= 0) return; const dt = this.last < 0 ? 0 : Math.min(now - this.last, 5), df = this.frames < 0 ? 0 : g.frames - this.frames; this.last = now; this.frames = g.frames
    if (dt > 0) { this.seen += dt; this.drawn += df } const v = Math.abs(g.speed); if (v > 1) this.touched = now
    if (now - this.touched < IDLE) this.t += dt; if (v < 70) this.km += v * dt / 1000; if (g.walking) this.foot = true
    if (g.jobs !== null) { this.jobs0 ??= g.jobs; this.jobs = Math.max(this.jobs, g.jobs - this.jobs0) }
  }
  report(): string {
    if (this.load === null) return JSON.stringify({ lean: this.lean, lost: this.lost }); const r = (v: number, k = 10) => Math.round(v * k) / k
    return JSON.stringify({ load: r(this.load), t: Math.round(this.t), fps: this.seen >= 4 ? r(this.drawn / this.seen) : undefined, km: r(this.km, 1000), foot: +this.foot, jobs: this.jobs, booms: this.booms, lean: this.lean, lost: this.lost })
  }
}

/** Makes the number of this visit. */ const made = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => (b % 36).toString(36)).join('')
export interface Live { /** the ride has begun */ began(look: () => Look): void; /** a named place was reached */ place(id: string): void; boom(): void; /** the graphics gave up */ lost(): void }
export function live(kind: 'computer' | 'phone' | 'tablet', lean: number): Live {
  const none: Live = { began() {}, place() {}, boom() {}, lost() {} }
  if (location.host !== HOST || navigator.webdriver || typeof WebSocket === 'undefined') return none
  const v = new Visit(), id = made(), now = () => performance.now() / 1000; let ws: WebSocket | null = null, wait = 5_000, timer = 0, look: (() => Look) | null = null, next = 0, due = 0; v.lean = lean
  const tell = (text = v.report()) => { if (ws?.readyState === 1) ws.send(text) }
  const start = () => {
    if (ws || document.hidden) return; clearTimeout(timer); const w = ws = new WebSocket(`wss://${HOST}/live?v=${id}&k=${kind}`)
    w.onopen = () => { wait = 5_000; if (look || v.lean || v.lost) tell() }
    w.onclose = () => { if (ws !== w) return; ws = null; timer = window.setTimeout(start, wait); wait = Math.min(wait * 2, 3e5) } // the counter may be away: ask less and less often
  }
  const stop = () => { clearTimeout(timer); if (look) v.tick(now(), look()); tell(); const w = ws; ws = null; w?.close(); v.sight(false, now()) }, back = () => { if (document.hidden) return; v.sight(true, now()); start() }
  setInterval(() => { if (ws?.readyState === 1) ws.send('ping') }, PING)
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : back()); addEventListener('pagehide', stop); addEventListener('pageshow', e => { if ((e as PageTransitionEvent).persisted) back() })
  for (const e of ['keydown', 'pointerdown', 'pointermove', 'wheel', 'touchmove']) addEventListener(e, () => v.touch(now()), { passive: true, capture: true })
  if (document.hidden) v.sight(false, 0); start()
  return {
    began(f) {
      look = f; v.began(now()); due = EARLY[0]; tell()
      setInterval(() => { if (document.hidden) return; v.tick(now(), f()); if (v.t >= due) { due = ++next < EARLY.length ? EARLY[next] : (Math.floor(v.t / 60) + 1) * 60; tell() } }, 1000)
    },
    place(p) { tell(JSON.stringify({ place: p })) }, boom() { v.booms++ }, lost() { v.lost++; tell() },
  }
}
