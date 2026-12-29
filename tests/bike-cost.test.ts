// Alone in its file, so in its own process, as in the game: there one world object is used all the time, and other tests' worlds would slow it.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Bike, DT, IDS, Movers, Solids, hold, world } from './bike-lib.ts'

test('a step costs well under 0.075 ms and leaves no garbage', t => {
  const S = new Solids(); for (let i = 0; i < 40; i++) S.addWall(-3, -i * 20, -3, -i * 20 - 20, -1, 5); for (let i = 0; i < 80; i++) S.addCircle(3.5, -i * 10, 0.15, -1, 5); const M = new Movers(); for (let i = 0; i < 300; i++) M.add((i % 20) * 10 - 100, 0, -Math.floor(i / 20) * 20, 0, 2, 0.9, 1.5, 0, 10, 0, 1200, i); M.flip(); const w = world({ solids: S, movers: M }), out: string[] = []
  for (const id of IDS) { const b = new Bike(id), go = (n: number) => { b.reset(w, 0, 0, 0, 1e9, 8); const t0 = performance.now(); for (let i = 0; i < n; i++) { hold(b, 8); b.input.steer = Math.sin(i * 0.02) * 0.3 - b.out.heading * 2; if (b.out.z < -700) b.reset(w, 0, 0, 0, 1e9, 8); b.step(DT, w); b.clearEvents() } return (performance.now() - t0) / n }; go(15000); const m0 = process.memoryUsage().heapUsed, ms = Math.min(go(15000), go(15000)), grown = (process.memoryUsage().heapUsed - m0) / 30000; assert.ok(ms < 0.075, `${id} ${ms} ms`); assert.ok(grown < 200, `${id} ${grown} bytes per step`); out.push(`${id} ${(ms * 1000).toFixed(1)} us`) }
  t.diagnostic(out.join(', ') + ' per 1/120 s step')
})
