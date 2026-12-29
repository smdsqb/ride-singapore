// Gates and bus stops keep their place when a new bake numbers the roads anew.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { home } from '../src/traffic/mark.ts'
import { loadGraph, worldFile } from './traffic-soak.ts'

const file = new URL('../public/world/scatter/props_places.json', import.meta.url), ready = worldFile && existsSync(file)
test('every gate and stop finds its road, whatever number the file gives', { skip: !ready }, () => {
  const g = loadGraph(worldFile!), P = JSON.parse(readFileSync(file, 'utf8')), o = { edge: 0, s: 0, side: 0, dist: 0, x: 0, y: 0, z: 0, heading: 0 }, lost: string[] = []
  for (const q of [...P.gates, ...P.stops]) for (const edge of [q.edge, -1, (q.edge + 137) % g.edges.length]) { const r = home(g, { ...q, edge }); if (!r) { lost.push(q.id ?? q.name); continue } g.point(r.edge, r.s, 0, o); assert.ok(Math.hypot(o.x - q.x, o.z - q.z) < 9.01, `${q.id ?? q.name} ${Math.hypot(o.x - q.x, o.z - q.z).toFixed(1)} m away`) }
  assert.deepEqual(lost, [])
})
