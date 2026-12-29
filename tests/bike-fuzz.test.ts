// 2,000 random rides by default so that `npm test` stays quick. The full run: BIKE_FUZZ=20000 node --test tests/bike-fuzz.test.ts
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

test('random rides: no NaN, nothing through walls, nothing under the ground, nobody on roofs', async t => {
  const total = +(process.env.BIKE_FUZZ ?? 2000), procs = Math.min(4, Math.ceil(total / 500)), each = Math.ceil(total / procs), file = fileURLToPath(new URL('./bike-fuzz.ts', import.meta.url))
  const res = await Promise.all(Array.from({ length: procs }, (_, i) => new Promise<any>((ok, no) => { const p = spawn('nice', ['-n', '8', process.execPath, file, String(i * each), String(each)]); let s = '', e = ''; p.stdout.on('data', d => { s += d }); p.stderr.on('data', d => { e += d }); p.on('exit', c => c === 0 ? ok(JSON.parse(s)) : no(new Error(e))) })))
  let runs = 0, steps = 0, crashed = 0, overlap = 0, sink = 0; for (const r of res) { assert.deepEqual(Object.values(r.bad).reduce((a: any, b: any) => a + b, 0), 0, JSON.stringify(r)); runs += r.stat.runs; steps += r.stat.steps; crashed += r.stat.crashed; overlap = Math.max(overlap, r.worst.overlap); sink = Math.max(sink, r.worst.sink) }
  assert.ok(runs >= total); t.diagnostic(`${runs} rides, ${steps} steps, ${crashed} falls; deepest overlap with a wall ${(overlap * 1000).toFixed(1)} mm, deepest tyre squash ${(sink * 1000).toFixed(0)} mm`)
})
