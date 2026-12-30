// Ten simulated minutes at cybertowers in the evening rush. Run: node --test tests/traffic-soak-cybertowers.test.ts (about half a minute)
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadGraph, show, soak, worldFile } from './traffic-soak.ts'

test('ten minutes at cybertowers: nobody overlaps, sticks or leaves the road', { skip: !worldFile || 'the soak spots are the first bake\'s locations' }, () => {
  const r = soak('cybertowers', loadGraph(worldFile!), -200, -1500, 600, { hour: 18, seed: 1, dt: 1 / 30 }); show(r)
  assert.equal(r.overlaps, 0, 'overlaps deeper than 0.3 m for more than 0.5 s'); assert.ok(r.stuckMax < 90, 'stuck ' + r.stuckMax); assert.ok(r.offMax < 2.5, 'off the road by ' + r.offMax)
  assert.ok(r.twoFront > 0.45, 'two-wheelers at the front of red queues ' + r.twoFront) // dossier: 0.6 to 0.8
  assert.ok(r.kmh > 6 && r.kmh < 32, 'mean speed ' + r.kmh); assert.ok(r.mean > 60, 'vehicles ' + r.mean); assert.ok(r.queueMax < 90, 'queue ' + r.queueMax)
})
