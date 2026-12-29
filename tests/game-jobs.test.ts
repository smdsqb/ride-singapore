import test from 'node:test'
import assert from 'node:assert/strict'
import { JOBS, type JobKind, RULES, within } from '../src/game/jobs.ts'
import { LINES } from '../src/game/lines.ts'
import { Router, rideTime, type Route, type Vehicle } from '../src/game/route.ts'
import { Atlas } from '../src/game/atlas.ts'
import { JobRun, Planner, Tail, jobLimit } from '../src/game/run.ts'
import { Motion } from '../src/game/motion.ts'
import { graph, source } from './game-graph.ts'
import { rideAlong, seconds } from './game-rider.ts'
const g = graph()!, r = g ? new Router(g) : null, atlas = r ? new Atlas(r) : null, skip = !r, VEH: Vehicle[] = ['cycle', 'scooter', 'bullet']
const byKind = (k: JobKind) => JOBS.find(j => j.kind === k)!.id
const legsOf = (id: string, veh: Vehicle) => { const j = JOBS.find(k => k.id === id)!, q = r!.chain([atlas!.get(j.from), ...j.to.map(s => atlas!.get(s.at))], veh); assert.ok(q, id + ': no way'); return q }
test('at least ten kinds of job, with variations, all wired up', () => {
  const kinds = new Set(JOBS.map(j => j.kind)); assert.ok(kinds.size >= 10, String(kinds.size)); assert.equal(kinds.size, Object.keys(RULES).length); assert.equal(new Set(JOBS.map(j => j.id)).size, JOBS.length)
  for (const j of JOBS) { assert.ok(LINES[j.say] && LINES[j.thanks] && LINES[j.sorry], j.id); assert.ok(j.to.length && j.ask.length < 190 && j.title.length < 40, j.id); if (j.hours) assert.ok(j.hours[1] > j.hours[0], j.id) }
})
test('lines carry script, sound and meaning', () => { for (const [k, l] of Object.entries(LINES)) { assert.match(l.text, l.lang === 'te' ? /[\u0C00-\u0C7F]/ : /[\u0900-\u097F]/, k); assert.ok(!(l.lang === 'te' ? /[\u0900-\u097F]/ : /[\u0C00-\u0C7F]/).test(l.text), k); assert.ok(l.roman && l.mean && !/[\u0900-\u0C7F]/.test(l.roman), k) } })
test('every job can be done in time by a careful rider on every vehicle', { skip }, t => {
  const bad: string[] = []; let tight = 9, worst = ''
  for (const j of JOBS) for (const v of VEH) {
    const legs = legsOf(j.id, v), limit = jobLimit(j, legs, v), need = legs.reduce((s, q) => s + seconds(g, q, v), 0) + legs.length * 4; if (v === 'scooter') t.diagnostic(`${j.id}: ${(legs.reduce((s, q) => s + q.len, 0) / 1000).toFixed(1)} km, careful ${need.toFixed(0)} s, limit ${limit || 'none'}`)
    if (limit) { const m = limit / need; if (m < tight) { tight = m; worst = `${j.id} on ${v}` } if (m < 1.06) bad.push(`${j.id} on ${v}: needs ${need.toFixed(0)} s, has ${limit}`) }
    assert.ok(legs.reduce((s, q) => s + q.len, 0) < 9000, j.id + ' is too long')
  }
  t.diagnostic(`${source}: tightest ${worst}, ${(tight * 100 - 100).toFixed(0)} % to spare`); assert.deepEqual(bad, [])
})
const play = (id: string, veh: Vehicle, how: { pace?: number; side?: number; shake?: (t: number, p: any) => void } = {}) => {
  const j = JOBS.find(k => k.id === id)!, plan = new Planner(r!), a = atlas!.get(j.from), p0 = { x: a.x, y: a.y, z: a.z, heading: a.heading, speed: 0, lean: 0, mode: 'ride', vy: 0 }, m = new Motion(), run = new JobRun(j, atlas!, plan, veh, p0), log: string[] = []; let n = 0; while (run.phase === 'plan' && n++ < 5000) plan.step(50)
  assert.equal(run.phase, 'ride', id); const dt = 1 / 30; let T = 0
  for (let guard = 0; guard < 20 && (run.phase as string) === 'ride'; guard++) { const leg = run.legs[run.i]!, k = run.i
    for (const q of rideAlong(g, leg, veh, how)) { const p = { ...q }; how.shake?.(T, p); if (run.stop.how === 'photo' && run.distance(p) < 12) p.heading = run.stop.look!; m.update(p, dt); plan.step(50); T += dt; const e = run.update(dt, p, m); if (e) log.push(e); if (run.phase !== 'ride' || run.i !== k) break }
    if (run.phase === 'ride' && run.i === k) { const p = { ...p0, x: leg.x[leg.n - 1], y: leg.y[leg.n - 1], z: leg.z[leg.n - 1], heading: run.stop.look ?? 0, speed: 0 }; for (let q = 0; q < 90 && run.phase === 'ride' && run.i === k; q++) { m.update(p, dt); const e = run.update(dt, p, m); if (e) log.push(e) } } }
  return { run, log, T }
}
test('every job runs from start to thank-you, gently, with the load intact', { skip }, () => {
  for (const j of JOBS) { const { run, log } = play(j.id, 'scooter'); assert.equal(run.phase, 'done', `${j.id} ended ${run.phase} ${run.reason} at stop ${run.i + 1}, load ${run.load.toFixed(2)}`); assert.equal(log.filter(e => e === 'stop').length, j.to.length - 1, j.id); assert.equal(log.at(-1), 'done'); if (run.rules.spill) assert.ok(run.load > run.rules.spill.keep + 0.15, `${j.id}: only ${run.load.toFixed(2)} left after a gentle ride`); assert.ok(run.pay(0) >= 40 && run.pay(0) < 400, `${j.id}: ${run.pay(0)} rupees`) }
})
test('heat falls to the limit exactly when time is up', { skip }, () => { const { run } = play(byKind('tiffin'), 'scooter'); assert.ok(run.heat > 50); run.t = run.limit; assert.ok(Math.abs(run.heat - 50) < 0.01); run.t = 0; assert.ok(Math.abs(run.heat - 72) < 0.01) })
test('hard braking spills the cargo, a fall loses much of it', { skip }, () => {
  const hard = play(byKind('tiffin'), 'scooter', { shake: (t, p) => { if (t % 6 > 5) p.speed = Math.max(0, p.speed - 8 * (t % 6 - 5)) } }); assert.equal(hard.run.phase, 'fail'); assert.equal(hard.run.reason, 'spill')
  const { run } = play(byKind('tiffin'), 'scooter'), m = new Motion(), p = { x: 0, y: 0, z: 0, heading: 0, speed: 5, lean: 0, mode: 'ride', vy: 0 }; run.phase = 'ride'; run.load = 1; m.update(p, 0.016); p.mode = 'crash'; m.update(p, 0.016); run.update(0.016, p, m); const e = run.rules.spill!.ease; assert.ok(Math.abs(run.load - (1 - 0.28 * e)) < 0.02, `a fall loses 0.28 of the ease: ${run.load.toFixed(2)} vs ${(1 - 0.28 * e).toFixed(2)}`)
})
test('dawdling ends a timed job kindly, and never one without a clock', { skip }, () => { const slow = play(byKind('metro'), 'scooter', { pace: 0.3 }); assert.equal(slow.run.phase, 'fail'); assert.equal(slow.run.reason, 'time'); assert.equal(play(byKind('sunrise'), 'scooter', { pace: 0.4 }).run.phase, 'done') })
test('the lost auto keeps up at a sane speed and stays on the tracks', { skip }, () => {
  const leg = legsOf(byKind('escort'), 'scooter')[0], tail = new Tail(); tail.start(leg.x[0], 0, leg.z[0], 0); let far = 0, off = 0; for (const p of rideAlong(g, leg, 'scooter')) { tail.update(1 / 30, p); far = Math.max(far, tail.gap); let d = 1e9; for (let i = 0; i + 1 < leg.n; i++) { const dx = leg.x[i + 1] - leg.x[i], dz = leg.z[i + 1] - leg.z[i], t = Math.max(0, Math.min(1, ((tail.x - leg.x[i]) * dx + (tail.z - leg.z[i]) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(tail.x - leg.x[i] - dx * t, tail.z - leg.z[i] - dz * t)) } off = Math.max(off, d) }
  assert.ok(far < 60, `gap grew to ${far.toFixed(0)} m`); assert.ok(off < 2.5, `left the track by ${off.toFixed(1)} m`); assert.equal(tail.astray, 0)
})
test('hours may run past midnight', () => { assert.ok(within(23, [22, 28]) && within(3, [22, 28]) && !within(12, [22, 28]) && within(12, [11.5, 14])) })
void rideTime
