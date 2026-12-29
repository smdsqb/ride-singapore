// The grid of neighbours must never bite its own tail: whoever walked along such a list would never come back and the page would hang. Run: node --test tests/traffic-grid.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Net } from '../src/traffic/net.ts'
import { SIGNALS } from '../src/traffic/places.ts'
import { Signals } from '../src/traffic/signals.ts'
import { TrafficSim } from '../src/traffic/sim.ts'
import { loadGraph, worldFile } from './traffic-soak.ts'

test('a slot that is given up and taken again within one step stands in the grid once', { skip: !worldFile }, () => {
  const n = new Net(loadGraph(worldFile!), SIGNALS), s: any = new TrafficSim(n, new Signals(n), 150, 3); s.world.hour = 18; Object.assign(s.me, { x: -200, y: 0, z: -1500, state: 1 }); s.warm(20)
  const count = () => { const seen = new Uint8Array(s.nxt.length); for (let h = 0; h < s.head.length; h++) { let q = 0; for (let j = s.head[h]; j >= 0; j = s.nxt[j]) { seen[j]++; assert.ok(++q <= s.nxt.length, `the list of cell ${h} has no end`) } } return seen }
  s.index(); const was = count(); let some = 0
  for (let i = 0; i < s.cap; i++) if (s.on[i]) { s.put(i); some++; if (i % 3 === 0) { s.x[i] += 40; s.put(i) } } // the same cell again, and another one
  const now = count(); assert.ok(some > 40, 'vehicles ' + some); for (let i = 0; i < s.cap; i++) assert.equal(now[i], was[i], 'slot ' + i)
})
