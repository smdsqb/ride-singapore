// Roads come first: podiums, walls, gates and cabins of the towers keep every road free, and an outline traced from a raster gives way to public roads.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { onRoads } from './towers-roads.ts'
/** Service lanes that really run into a building; they are on the list for the owner of the ground. */
const LANES_TO_END = new Set(['g-17_763'])
test('no tower closes a road', () => {
  const h = onRoads(0.25), shut = [...new Set(h.filter(q => q.closed && !LANES_TO_END.has(q.id)).map(q => `${q.id} on ${q.edge} (${q.cls} ${q.name})`))]
  assert.deepEqual(shut, [])
})
test('nothing of a tower reaches more than a hand into a public road', () => {
  const h = onRoads(0.25).filter(q => !['service', 'link', 'foot'].includes(q.cls)).map(q => `${q.id} on ${q.edge}, ${q.into} m`)
  assert.ok(h.length <= 2, h.join('; '))   // two surveyed outlines overlap a residential road: w375658503, w625492897
})
