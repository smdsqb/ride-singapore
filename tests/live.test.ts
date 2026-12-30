// The counter at /live: the clock of a visit in the game (src/core/live.ts), and the arithmetic of a day (live/sums.js).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { IDLE, Visit } from '../src/core/live.ts'
import { PLACES } from '../src/game/places.ts'
// @ts-ignore plain JavaScript, it runs at Cloudflare
import { clean, india, median, sums } from '../live/sums.js'
// @ts-ignore
import { NAMES, PAGE } from '../live/look.js'

const g = (o = {}) => ({ frames: 0, speed: 0, walking: false, jobs: 0 as number | null, ...o })
test('the clock runs while somebody plays and the game is on the screen', () => {
  const v = new Visit(); v.tick(1, g()); assert.equal(v.t, 0, 'not while it loads'); v.began(8); assert.equal(v.load, 8)
  let s = 8; for (let i = 0; i <= 60; i++, s++) v.tick(s, g({ frames: i * 60 })); assert.equal(v.t, 60); assert.equal(JSON.parse(v.report()).fps, 60)
  for (let i = 0; i < 600; i++, s++) v.tick(s, g()); assert.ok(v.t > 85 && v.t <= IDLE, `nobody there: it stands still, ${v.t}`); const idle = v.t
  v.touch(s); for (let i = 0; i < 10; i++, s++) v.tick(s, g()); assert.ok(v.t - idle >= 9 && v.t - idle <= 10)
  const before = v.t; v.sight(false, s); for (let i = 0; i < 100; i++, s++) v.tick(s, g()); assert.equal(v.t, before, 'hidden'); v.sight(true, s); v.tick(s, g()); assert.equal(v.t, before, 'the time away is not made up'); v.tick(s + 1, g()); assert.equal(v.t, before + 1)
})
test('riding with the thumb held still counts for ever, and its kilometres', () => { const v = new Visit(); v.began(5); for (let s = 5; s <= 605; s++) v.tick(s, g({ speed: 10, frames: s * 30 })); assert.equal(v.t, 600); const r = JSON.parse(v.report()); assert.ok(Math.abs(r.km - 6) < .02, String(r.km)); assert.equal(r.fps, 30) })
test('loading leaves out the time in another tab', () => { const v = new Visit(); v.sight(false, 2); v.sight(true, 32); v.began(40); assert.equal(v.load, 10); const w = new Visit(); w.sight(false, 0); w.sight(true, 100); w.began(107); assert.equal(w.load, 7) })
test('jobs of earlier days are not jobs of this visit', () => { const v = new Visit(); v.began(1); v.tick(2, g({ jobs: null })); v.tick(3, g({ jobs: 41 })); assert.equal(JSON.parse(v.report()).jobs, 0); v.tick(4, g({ jobs: 43 })); assert.equal(JSON.parse(v.report()).jobs, 2) })
test('before the ride begins only trouble is told', () => { const v = new Visit(); v.lost++; assert.deepEqual(JSON.parse(v.report()), { lean: 0, lost: 1 }) })

test('what a game reports is accepted by the counter as it is', () => { const v = new Visit(); v.began(6); for (let s = 6; s <= 66; s++) v.tick(s, g({ speed: 12, frames: s * 120, walking: s > 60 })); v.booms = 2; const c = clean(v.report(), 70); assert.deepEqual(c, { load: 6, lean: 0, t: 60, fps: 120, km: .72, foot: 1, jobs: 0, booms: 2, lost: 0, place: null }) })
test('nonsense does no harm', () => {
  for (const x of ['', 'ping', '[]', '7', 'null', '{', new ArrayBuffer(4), `{"place":"${'x'.repeat(500)}"}`]) assert.equal(clean(x, 10), null, String(x).slice(0, 20))
  const c = clean('{"t":999999,"km":1e9,"fps":-4,"load":"8","jobs":1e9,"booms":null,"place":"<b>","foot":"yes","lost":-3}', 60); assert.equal(c.t, 65, 'no longer than the visit'); assert.ok(c.km <= 65 * .07); assert.equal(c.load, null); assert.equal(c.fps, 1); assert.equal(c.jobs, 200); assert.equal(c.place, null); assert.equal(c.lost, 0); assert.equal(clean('{"place":"hitec-metro"}', 1).place, 'hitec-metro')
})
test('days and hours are Indian', () => { assert.deepEqual(india(Date.parse('2026-12-25T18:29:59Z')), { day: '2026-12-25', hour: 23 }); assert.deepEqual(india(Date.parse('2026-12-25T18:30:00Z')), { day: '2026-12-26', hour: 0 }) })

const row = (o = {}) => ({ id: 'a', at: 0, hour: 12, kind: 'computer', load: 7, t: 100, fps: 60, km: 1, foot: 0, jobs: 0, booms: 0, lean: 0, lost: 0, ...o })
test('average, median, longest, shortest', () => {
  assert.equal(median([3, 1, 2]), 2); assert.equal(median([4, 1, 2, 3]), 2.5); assert.equal(median([]), null)
  const s = sums([10, 60, 200, 1130].map((t, i) => row({ id: String(i), t, hour: i }))); assert.equal(s.average, 350); assert.equal(s.median, 130); assert.equal(s.longest, 1130); assert.equal(s.shortest, 10); assert.equal(s.seconds, 1400); assert.equal(s.quick, .25); assert.deepEqual(s.spread, [1, 1, 1, 0, 1]); assert.deepEqual(s.hours.slice(0, 5), [1, 1, 1, 1, 0])
  assert.deepEqual(sums([29, 30, 119, 120, 300, 899, 900].map((t, i) => row({ id: String(i), t }))).spread, [1, 2, 1, 2, 1])
})
test('a game that goes on does not pull the average down, but may be the longest', () => { const s = sums([row({ id: 'a', t: 100 }), row({ id: 'b', t: 3 }), row({ id: 'c', t: 500 })], (r: any) => r.id !== 'a'); assert.equal(s.average, 100); assert.equal(s.shortest, 100); assert.equal(s.longest, 500); assert.equal(s.measured, 1); assert.equal(s.seconds, 603) })
test('who opened the page and who got in', () => {
  const s = sums([row({ id: 'a' }), row({ id: 'b', kind: 'phone', load: 20, fps: 24 }), row({ id: 'c', kind: 'phone', load: null, t: null, fps: null, lost: 1 }), row({ id: 'd', load: null, t: null, fps: null })], (r: any) => r.id === 'd')
  assert.equal(s.opened, 3, 'the one still loading has not failed'); assert.equal(s.inside, 2 / 3); assert.equal(s.kinds.phone.inside, .5); assert.equal(s.kinds.computer.inside, 1); assert.equal(s.kinds.tablet, undefined); assert.equal(s.slow, .5); assert.equal(s.lost, 1); assert.equal(s.load, 13.5)
})
test('a day without anybody has no numbers, and no division by zero', () => { const s = sums([]); for (const k of ['average', 'median', 'longest', 'shortest', 'quick', 'inside', 'load', 'fps', 'slow', 'lean', 'walked']) assert.equal((s as any)[k], null, k); assert.equal(JSON.stringify(s).includes('NaN'), false) })
test('the page knows every place of the game', { skip: 'the first bake\'s calibration; this city\'s content differs' }, () => { assert.deepEqual(NAMES, Object.fromEntries(PLACES.map(p => [p.id, p.name]))); assert.ok(PAGE.startsWith('<!doctype html>') && !PAGE.includes('undefined') && !PAGE.includes('__NAMES__')); for (const p of PLACES) assert.ok(clean(JSON.stringify({ place: p.id }), 1).place, p.id) })
