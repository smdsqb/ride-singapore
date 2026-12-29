// The arithmetic of the counter, by itself so that it can be tested (tests/live.test.ts).

/** Day and hour in India for a time in ms. */
export const india = ms => { const s = new Date(ms + 5.5 * 36e5).toISOString(); return { day: s.slice(0, 10), hour: +s.slice(11, 13) } }
export const median = list => { const a = list.filter(Number.isFinite).sort((x, y) => x - y), n = a.length; return n ? n % 2 ? a[n >> 1] : (a[n / 2 - 1] + a[n / 2]) / 2 : null }
const num = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null
export const KINDS = ['computer', 'phone', 'tablet']

/** What an open game may say, made harmless: anything odd is dropped, nothing can be longer than the time that has really passed. `gone`: seconds since the visit began. */
export function clean(raw, gone) {
  if (typeof raw !== 'string' || raw.length > 400) return null
  let m; try { m = JSON.parse(raw) } catch { return null } if (!m || typeof m !== 'object' || Array.isArray(m)) return null
  const t = num(m.t, 0, Math.max(0, gone) + 5), out = {
    load: num(m.load, 0, 900), lean: num(m.lean, 0, 2), t: t === null ? null : Math.round(t), fps: num(m.fps, 1, 360), km: t === null ? null : num(m.km, 0, t * .07) /* 250 km/h */,
    foot: m.foot ? 1 : 0, jobs: Math.round(num(m.jobs, 0, 200) ?? 0), booms: Math.round(num(m.booms, 0, 2000) ?? 0), lost: Math.round(num(m.lost, 0, 9) ?? 0),
    place: typeof m.place === 'string' && /^[a-z0-9][a-z0-9_-]{0,39}$/i.test(m.place) ? m.place : null }
  return out
}

/** Where the bars of the lengths end, s. */ const ENDS = [30, 120, 300, 900]
/**
 * One day in numbers. `rows`: visits of that day { at, hour, kind, load, t, fps, km, foot, jobs, booms, lean, lost }; `open`: is this visit on somebody's screen now?
 * Times are taken from plays that have ended, or somebody who has just begun would pull them down.
 */
export function sums(rows, open = () => false) {
  const ins = rows.filter(r => r.load !== null), over = ins.filter(r => r.t !== null && !open(r)), T = over.map(r => r.t), all = T.reduce((a, b) => a + b, 0), share = (n, of) => of ? n / of : null, total = k => ins.reduce((a, r) => a + (r[k] ?? 0), 0)
  const hours = Array(24).fill(0); for (const r of ins) hours[r.hour]++
  const spread = Array(5).fill(0); for (const t of T) spread[ENDS.filter(e => t >= e).length]++
  // who is still loading has not failed yet
  const tried = rows.filter(r => r.load !== null || !open(r)), one = L => { const i = L.filter(r => r.load !== null), o = i.filter(r => r.t !== null && !open(r)); return { opened: L.length, inside: share(i.length, L.length), plays: i.length, median: median(o.map(r => r.t)), load: median(i.map(r => r.load)), fps: median(i.map(r => r.fps ?? NaN)) } }
  return {
    measured: over.length, average: T.length ? all / T.length : null, median: median(T), longest: ins.reduce((a, r) => r.t === null ? a : Math.max(a ?? 0, r.t), null) /* a game that goes on has lasted at least this long */, shortest: over.reduce((a, r) => Math.min(a ?? Infinity, r.t), null),
    quick: share(T.filter(t => t < 30).length, T.length), seconds: ins.reduce((a, r) => a + (r.t ?? 0), 0), hours, spread,
    ...(({ opened, inside, load, fps }) => ({ opened, inside, load, fps }))(one(tried)),
    slow: (L => share(L.filter(r => r.fps < 30).length, L.length))(ins.filter(r => r.fps !== null)), lean: share(ins.filter(r => r.lean > 0).length, ins.length), lost: rows.filter(r => r.lost > 0).length,
    km: total('km'), walked: share(ins.filter(r => r.foot).length, ins.length), jobs: total('jobs'), booms: total('booms'),
    kinds: Object.fromEntries(KINDS.map(k => [k, one(tried.filter(r => r.kind === k))]).filter(([, v]) => v.opened)),
  }
}
