// How many play right now, and for how long. Each open game holds one WebSocket (src/core/live.ts); the number of sockets is the number of players.
// Kept for each visit, under a random number that only lives as long as the page is open: when it began, phone or computer, how long it loaded, how long it was
// played, how smoothly it ran, and a few sums (kilometres, jobs, explosions). Nothing about anybody: no address, no name, no cookie, and nobody is known again.
// The sockets hibernate, so an open game costs next to nothing; pings are answered without waking this object.
import { DurableObject } from 'cloudflare:workers'
import { KINDS, clean, india, sums } from './sums.js'
import { PAGE } from './look.js'

const QUIET = 150_000 // ms without a ping: the phone went away without saying goodbye
const KEEP = 90 // days that single visits are kept; the sums of a day stay
/** ms for which the sums of a day hold before they are worked out again: longer when there are many visits, because reading them is what the free plan counts */ const holds = visits => 15_000 + visits * 60

export class Players extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); const q = ctx.storage.sql
    q.exec('CREATE TABLE IF NOT EXISTS days (day TEXT PRIMARY KEY, plays INTEGER NOT NULL DEFAULT 0, peak INTEGER NOT NULL DEFAULT 0)') // from the first version, 25 December 2026
    q.exec(`CREATE TABLE IF NOT EXISTS visits (id TEXT PRIMARY KEY, at INTEGER NOT NULL, day TEXT NOT NULL, hour INTEGER NOT NULL, kind TEXT NOT NULL, since INTEGER, load REAL, t INTEGER, fps REAL, km REAL NOT NULL DEFAULT 0,
      foot INTEGER NOT NULL DEFAULT 0, jobs INTEGER NOT NULL DEFAULT 0, booms INTEGER NOT NULL DEFAULT 0, lean INTEGER NOT NULL DEFAULT 0, lost INTEGER NOT NULL DEFAULT 0)`)
    q.exec('CREATE INDEX IF NOT EXISTS visits_day ON visits (day)')
    q.exec('CREATE TABLE IF NOT EXISTS places (day TEXT NOT NULL, place TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, place)) WITHOUT ROWID')
    q.exec('CREATE TABLE IF NOT EXISTS done (day TEXT PRIMARY KEY, until INTEGER, sums TEXT NOT NULL)')
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'))
  }
  all(sql, ...v) { return this.ctx.storage.sql.exec(sql, ...v).toArray() }
  /** Last sign of life of a socket. */
  alive(ws, a) { return Math.max(this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0, a?.last ?? 0, a?.at ?? 0) }
  /** Open games: who plays, who is still loading, and their visits. Closes those that have been silent for too long. */
  now() {
    let playing = 0, loading = 0; const ids = new Set()
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment(), last = this.alive(ws, a)
      if (Date.now() - last > QUIET) { this.settle(a, last); try { ws.close(1001, 'silent') } catch { /* gone already */ } } else if (ws.readyState === WebSocket.OPEN) { a?.id && !a.in ? loading++ : playing++; if (a?.id) ids.add(a.id) }
    }
    return { playing, loading, ids }
  }
  /** One more play today; the most at one time. */
  count(first) { this.all('INSERT INTO days (day, plays, peak) VALUES (?1, ?2, ?3) ON CONFLICT (day) DO UPDATE SET plays = plays + ?2, peak = max(peak, ?3)', india(Date.now()).day, first, this.now().playing) }
  /** Somebody went without a last word, and before the first report: the time until then is what is known. */
  settle(a, last) { if (a?.id && a.in) this.all('UPDATE visits SET t = max(0, min(60, (?2 - since) / 1000)) WHERE id = ?1 AND t IS NULL AND since IS NOT NULL', a.id, last) }

  async fetch(request) {
    const url = new URL(request.url)
    if (request.headers.get('Upgrade')?.toLowerCase() === 'websocket') return this.join(request, url)
    if (request.method !== 'GET') return new Response('Not allowed', { status: 405 })
    if (request.headers.get('Accept')?.includes('text/html')) return new Response(PAGE, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } })
    return Response.json(this.report(), { headers: { 'cache-control': 'no-store' } })
  }
  join(request, url) {
    if (request.headers.get('Origin') !== url.origin) return new Response('Only from the game', { status: 403 })
    const at = Date.now(), v = url.searchParams.get('v'), id = v && /^[a-z0-9]{12,24}$/.test(v) ? v : null, kind = KINDS.includes(url.searchParams.get('k')) ? url.searchParams.get('k') : 'computer', { day, hour } = india(at)
    const [client, server] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(server)
    if (!id) { server.serializeAttachment({ at }); this.count(url.searchParams.has('again') ? 0 : 1) } // a game opened before 26 December 2026: it only says that it is there
    else {
      const fresh = this.all('INSERT INTO visits (id, at, day, hour, kind) VALUES (?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING RETURNING id', id, at, day, hour, kind).length, inside = !fresh && this.all('SELECT load FROM visits WHERE id = ?', id)[0]?.load !== null
      server.serializeAttachment({ at, id, in: inside, n: 0 }); if (fresh) this.tidy(day); if (fresh || inside) this.count(0)
    }
    return new Response(null, { status: 101, webSocket: client })
  }
  webSocketMessage(ws, raw) {
    const a = ws.deserializeAttachment(), now = Date.now(); if (!a?.id) return
    if (++a.n > 40 + (now - a.at) / 5000) { ws.close(1008, 'too much'); return } // a game says something about once a minute
    a.last = now; const row = this.all('SELECT at, load FROM visits WHERE id = ?', a.id)[0], m = row && clean(raw, (now - row.at) / 1000); if (!m) { ws.serializeAttachment(a); return }
    const begins = m.load !== null && row.load === null; if (m.load !== null) a.in = true; ws.serializeAttachment(a)
    if (begins) { this.all('UPDATE visits SET load = ?2, since = ?3 WHERE id = ?1', a.id, m.load, now); this.count(1) }
    // sums only grow, so a message that comes late or twice does no harm
    if (m.t !== null || m.lean || m.lost) this.all('UPDATE visits SET t = CASE WHEN ?2 IS NULL THEN t ELSE max(coalesce(t, 0), ?2) END, fps = coalesce(?3, fps), km = max(km, ?4), foot = max(foot, ?5), jobs = max(jobs, ?6), booms = max(booms, ?7), lean = max(lean, ?8), lost = max(lost, ?9) WHERE id = ?1',
      a.id, m.t, m.fps, m.km ?? 0, m.foot, m.jobs, m.booms, m.lean ?? 0, m.lost)
    if (m.place && a.in) { const { day } = india(now); if (!this.all('UPDATE places SET n = n + 1 WHERE day = ? AND place = ? RETURNING n', day, m.place).length && this.all('SELECT count(*) AS n FROM places WHERE day = ?', day)[0].n < 200) this.all('INSERT INTO places (day, place, n) VALUES (?, ?, 1)', day, m.place) }
  }
  webSocketClose(ws) { const a = ws.deserializeAttachment(); this.settle(a, Date.now()); try { ws.close() } catch { /* closed already */ } }
  webSocketError(ws) { const a = ws.deserializeAttachment(); this.settle(a, this.alive(ws, a)) }

  /** Once a day: single visits that are old enough go, after the sums of their day are written down. */
  tidy(day) { if (this.tidied === day) return; this.tidied = day; const old = india(Date.now() - KEEP * 864e5).day; for (const r of this.all('SELECT DISTINCT day FROM visits WHERE day < ?', old)) this.day(r.day); this.all('DELETE FROM visits WHERE day < ?', old); this.all('DELETE FROM places WHERE day < ?', old) }
  /** The sums of one day, written down so that they need not be worked out for everybody who looks. A day that is over for good is worked out once (until: null). */
  day(day, ids = new Set()) {
    const t = Date.now(), kept = this.all('SELECT until, sums FROM done WHERE day = ?', day)[0]; if (kept && (kept.until === null || t < kept.until)) return JSON.parse(kept.sums)
    const rows = this.all('SELECT * FROM visits WHERE day = ?', day), s = { ...sums(rows, r => ids.has(r.id)), places: this.all('SELECT place, n FROM places WHERE day = ? ORDER BY n DESC, place LIMIT 8', day) }
    this.all('INSERT OR REPLACE INTO done (day, until, sums) VALUES (?, ?, ?)', day, day < india(t - 864e5).day ? null : t + holds(rows.length) * (day === india(t).day ? 1 : 10), JSON.stringify(s)); return s
  }
  report() {
    const { playing, loading, ids } = this.now(), { day } = india(Date.now()), days = this.all('SELECT day, plays, peak FROM days ORDER BY day DESC LIMIT 14').map(d => ({ ...d, ...this.day(d.day, ids) })), today = days.find(d => d.day === day) ?? { plays: 0, peak: 0 }
    return { now: playing, loading, day, today: { plays: today.plays, peak: today.peak }, days }
  }
}
export default { fetch: () => new Response('Not found', { status: 404 }) }
