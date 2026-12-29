// The clock: skipping ahead, the pace of the day, slow weather, and tables handed over by the worker.
import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
// The game's own files import each other without an ending, as Vite allows.
registerHooks({ resolve: (id, ctx, next) => { try { return next(id, ctx) } catch (e) { if (id.startsWith('.')) return next(id + '.ts', ctx); throw e } } })
const { Env, pace } = await import('../src/core/env.ts'), { airNow, bake, look, order } = await import('../src/sky/atmo.ts')
type Env = InstanceType<typeof Env>
const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`), under = (a: number, b: number) => assert.ok(a < b, `${a} is not under ${b}`)
const run = (e: Env, s: number, dt = 1 / 60) => { for (let t = 0; t < s - 1e-9; t += dt) e.update(dt, t) }
test('skip runs forward to the hour in the given time, starts and ends softly, and leaves rate alone', () => {
  const e = new Env(); e.set({ hour: 16.4 }); e.rate = 0; e.skip(20, 4); assert.equal(e.skipping, true); const steps: number[] = []; let h = e.hour
  for (let i = 0; i < 240; i++) { e.update(1 / 60, 0); steps.push(e.hour - h); h = e.hour }
  run(e, 0.05); assert.equal(e.skipping, false); near(e.hour, 20, 5e-07); assert.equal(e.rate, 0); under(0 - 1e-9, Math.min(...steps)); under(steps[1], 0.001); under(steps[238], 0.001)
})
test('skip goes over midnight, never back, and a second call goes on from where the first got to', () => {
  const e = new Env(); e.set({ hour: 23 }); e.rate = 1 / 60; e.skip(5, 2); let seen = false; for (let i = 0; i < 130; i++) { e.update(1 / 60, 0); seen ||= e.hour < 1 } assert.equal(seen, true); assert.equal(e.skipping, false); under(5, e.hour); under(e.hour, 5.02); assert.equal(e.rate, 1 / 60)
  e.rate = 0; e.set({ hour: 8 }); e.skip(12, 2); run(e, 1); const mid = e.hour; near(mid, 10, 0.05); e.skip(17.5, 1); e.update(1 / 60, 0); under(e.hour - mid, 0.01); run(e, 1.1); near(e.hour, 17.5, 5e-07)
  e.skip(3, 0); assert.equal(e.hour, 3); assert.equal(e.skipping, false); e.skip(9, 3); run(e, 1); e.set({ hour: 14 }); run(e, 1); assert.equal(e.hour, 14)
})
test('a day at an hour a minute lasts about 24 minutes, slow at sunrise and sunset, and life runs evenly', () => {
  let s = 0; for (let h = 0; h < 24; h += 0.001) s += 0.001 * 60 / pace(h); under(23, s / 60); under(s / 60, 25.5); near(pace(17.5), 0.5, 0.005); near(pace(6.5), 0.5, 0.005); near(pace(12), 1, 0.005); near(pace(2), 2, 0.005)
  for (let h = 0; h < 24; h += 0.01) under(Math.abs(pace((h + 0.01) % 24) - pace(h)), 0.06)
  const e = new Env(); e.set({ hour: 17 }); e.rate = 1 / 3600; run(e, 60); near(e.hour, 17 + 1 / 60, 5e-06)
})
test('weather drifts a little by itself, never into rain, and leaves the chosen values alone', () => {
  const e = new Env(); e.set({ hour: 10, cloud: 0.35, mist: 0.15, rain: 0 }); e.rate = 1 / 60; let lo = 1, hi = 0, last = -1, jump = 0
  for (let i = 0; i < 3 * 24 * 60; i++) { e.update(1, 0); lo = Math.min(lo, e.cloudNow); hi = Math.max(hi, e.cloudNow); if (last >= 0) jump = Math.max(jump, Math.abs(e.cloudNow - last)); last = e.cloudNow }
  assert.equal(e.cloud, 0.35); assert.equal(e.mist, 0.15); assert.equal(e.rain, 0); assert.equal(e.wet, 0); under(0.15, hi - lo); under(0.05, lo); under(hi, 0.6 + 1e-9); under(jump, 0.012)
  const f = new Env(); f.set({ hour: 14, cloud: 0.94 }); f.update(1, 0); assert.equal(f.cloudNow, 0.94); f.set({ cloud: 0 }); f.update(1, 0); assert.equal(f.cloudNow, 0)
})
test('light never jumps while the clock runs: no step from one frame to the next, sun to moon included', () => {
  const e = new Env(); e.set({ hour: 0 }); e.update(0, 0); let was = [e.sunColor.g * e.sunPower, e.u.hazeAway.value.g, e.u.ambient.value * e.air.dome[1], e.exposure], dir = e.lightDir.clone(), worst = [0, 0, 0, 0], turn = 0
  for (let h = 0; h < 24; h += 0.01) { e.set({ hour: h }); e.update(0, 0); const now = [e.sunColor.g * e.sunPower, e.u.hazeAway.value.g, e.u.ambient.value * e.air.dome[1], e.exposure]; now.forEach((v, i) => { worst[i] = Math.max(worst[i], Math.abs(v - was[i])) }); if (e.sunPower > 0.003) turn = Math.max(turn, dir.distanceTo(e.lightDir)); dir = e.lightDir.clone(); was = now }
  under(worst[0], 0.16); under(worst[1], 0.02); under(worst[2], 0.03); under(worst[3], 0.02); under(turn, 0.02)
})
test('tables: order starts next to the sun, a baked one is the same as one worked out here', () => {
  const o = order(20); assert.equal(o.length, 27); assert.equal(new Set(o).size, 27); const b = bake(0, o[0]); assert.equal(b.sky.length, 48 * 32 * 6); under(0, b.direct[1]); under(1, look(20, 0.2, airNow()).lift)
})
test('an ordinary day is hazy, a day after rain is clear, and neither jumps', () => {
  const at = (h: number, w: object = {}) => { const e = new Env(); e.pale = 1; e.set({ hour: h, ...w }); e.update(0, 0); return e }
  for (const h of [9, 12.7, 16.4]) { const m = at(h).u.mist.value; under(0.3, m); under(m, 0.45); under(at(h, { mist: 0.08 }).u.mist.value, 0.12) }
  // Rain cleans the air; it takes most of a day to get dusty again.
  const e = at(12, { rain: 0.8, cloud: 0.9 }); run(e, 240, 0.25); e.set({ rain: 0, cloud: 0.35 }); e.update(0, 0); const washed = e.u.mist.value; under(washed, 0.22); e.rate = 1; run(e, 26, 0.05); e.set({ hour: 12.7 }); e.update(0, 0); under(washed + 0.08, e.u.mist.value)
  // Three weeks on end: some blue days, not the first, not most of them; never a step.
  const d = new Env(); d.pale = 1; d.set({ hour: 12 }); d.rate = 1 / 4; let last = -1, step = 0, clear = 0, noons = 0, day = -1, first = 1
  for (let i = 0; i < 21 * 24 * 40; i++) { d.update(0.1, 0); const m = d.u.mist.value; if (last >= 0) step = Math.max(step, Math.abs(m - last)); last = m; if (Math.abs(d.hour - 13) < 0.03 && d.days !== day) { day = d.days; noons++; const c = +(m < 0.25); if (day < 1) first = c; clear += c } }
  assert.equal(first, 0); under(0, clear); under(clear, noons * 0.4); under(step, 0.02)
})
test('the sun stands where the solar equations put it on 30 October', async () => {
  const { noaa } = await import('../tools/sky-day.mjs' as string), { sunAt } = await import('../src/core/env.ts'), R = Math.PI / 180
  for (let h = 5; h <= 19; h += 0.5) { const s = sunAt(h), o = noaa('2026-10-30', h); near(Math.asin(s.y) / R, o.alt, 0.1); if (o.alt > -7) near((Math.atan2(s.x, -s.z) / R + 360) % 360, o.az, 0.25) }
})
test('dusk, as it is and with the trial: no jump from one minute to the next, night at the end of both', async () => {
  const { row } = await import('../tools/sky-day.mjs' as string), dirs = [[3, 10], [8, 10], [20, 10], [3, 170], [20, 170], [80, 170]], sky = (h: number, dusk: number) => dirs.flatMap(p => row(h, { dusk }).sky(...p)) as number[]
  for (const dusk of [0, 1]) { let was = sky(17, dusk); for (let h = 17; h <= 18.8; h += 1 / 60) { const now = sky(h, dusk); now.forEach((v, i) => under(Math.abs(v - was[i]!), 15)); was = now } }
  assert.deepEqual(sky(20, 1), sky(20, 0)); assert.deepEqual(sky(12, 1), sky(12, 0))
})
