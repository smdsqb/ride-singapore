// The parts of the interface that need no page: numbers as text, turn directions, the player's own route on the real road graph.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { BOUNDS } from '../src/core/geo.ts'
import { test } from 'node:test'
import { RoadGraph } from '../src/core/roads.ts'
import type { Route } from '../src/game/route.ts'
import { clock, dist, facing, langOf, mmss } from '../src/ui/dom.ts'
import { pretty } from '../src/ui/map/client.ts'
import { Nav, turnsOf } from '../src/ui/nav.ts'

test('distances, times and directions read well', () => {
  assert.equal(dist(43), '45 m'); assert.equal(dist(0), '0 m'); assert.equal(dist(948), '950 m'); assert.equal(dist(951), '1.0 km'); assert.equal(dist(1609.344, true), '1.0 mi')
  assert.equal(clock(0), '12:00 am'); assert.equal(clock(12.5), '12:30 pm'); assert.equal(clock(16.4), '4:24 pm'); assert.equal(clock(24), '12:00 am'); assert.equal(clock(23.999, true), '23:59'); assert.equal(mmss(59.6), '1:00')
  assert.equal(facing(359), 'north'); assert.equal(facing(118), 'south-east'); assert.equal(facing(-90), 'west'); assert.equal(langOf('సైబర్ టవర్స్'), 'te'); assert.equal(langOf('कहाँ'), 'hi')
})
test('street names keep their own capitals', () => { assert.equal(pretty('kavuri hills road'), 'Kavuri Hills Road'); assert.equal(pretty('HITEC City Road'), 'HITEC City Road'); assert.equal(pretty('ibis Hotel Driveway'), 'Ibis Hotel Driveway'); assert.equal(pretty('Road Number 45'), 'Road Number 45') })

const line = (pts: [number, number][]): Route => { const n = pts.length, r = { x: new Float32Array(n), y: new Float32Array(n), z: new Float32Array(n), cum: new Float32Array(n), n, len: 0, sig: 0, turns: 0, ride: { cycle: 0, scooter: 0, bullet: 0 }, edges: [] } as unknown as Route; pts.forEach((p, i) => { r.x[i] = p[0]; r.z[i] = p[1]; if (i) r.cum[i] = r.cum[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) }); r.len = r.cum[n - 1]; return r }
const steps = (x0: number, z0: number, x1: number, z1: number, n = 10): [number, number][] => Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n])
test('north then east is one right turn, north then west one left turn', () => {
  const r = turnsOf(line([...steps(0, 0, 0, -100), ...steps(0, -100, 100, -100), [100, -100]]), () => 'B Road'); assert.equal(r.length, 1); assert.equal(r[0].dir, 'right'); assert.ok(Math.abs(r[0].at - 100) < 12, `at ${r[0].at}`)
  assert.equal(turnsOf(line([...steps(0, 0, 0, -100), ...steps(0, -100, -100, -100), [-100, -100]]), () => '')[0].dir, 'left'); assert.equal(turnsOf(line([...steps(0, 0, 0, -200, 20), [0, -200]]), () => '').length, 0)
})
test('a route from Gardens by the Bay to Raffles Place follows real roads and counts down', { skip: !existsSync('public/world/roads.json') }, () => {
  const g = new RoadGraph(); g.load(JSON.parse(readFileSync('public/world/roads.json', 'utf8'))); const map = JSON.parse(readFileSync('public/assets/ui/map.json', 'utf8')), at = (id: string) => map.places.find((p: { id: string }) => p.id === id)
  let drawn = 0; const nav = new Nav(g, () => { drawn++ }), a = at('gardens-by-the-bay'), b = at('raffles-place'), s = g.nearest(a.x, a.z, 200, undefined, e => e.cls !== 'foot')!, p = { x: s.x, y: s.y, z: s.z, heading: 0 }
  nav.go({ x: b.x, z: b.z, name: b.name, id: b.id, r: b.r }, p, 'scooter'); let n = 0; while (!nav.route && n++ < 2000) nav.update(1 / 60, p, 'scooter', false)
  assert.ok(nav.route, 'no route'); const r = nav.route!, crow = Math.hypot(a.x - b.x, a.z - b.z); assert.ok(r.len > crow * .8 && r.len < crow * 3, `${r.len} m for ${crow} m`); assert.ok(drawn >= 2)
  assert.equal(nav.line()!.length, r.n * 2); let arrived = false, was = nav.left, up = 0; for (let i = 0; i < r.n && !arrived; i++) { arrived = nav.update(.2, { x: r.x[i], y: r.y[i], z: r.z[i], heading: 0 }, 'scooter', true); if (nav.left > was + 1) up++; was = nav.left } assert.ok(arrived, 'did not arrive'); assert.equal(up, 0)
  for (const t of nav.turns) assert.ok(['left', 'right', 'back'].includes(t.dir)); console.log(`${Math.round(r.len)} m, ${n} frames to find it, turns: ${nav.turns.map(t => `${Math.round(t.at)} ${t.dir} ${t.road}`).join('; ')}`)
})
test('every place on the map can be ridden to', { skip: !existsSync('public/world/roads.json') }, () => {
  const g = new RoadGraph(); g.load(JSON.parse(readFileSync('public/world/roads.json', 'utf8'))); const map = JSON.parse(readFileSync('public/assets/ui/map.json', 'utf8')), s = g.nearest(378, 625, 200, undefined, e => e.cls !== 'foot')!, bad: string[] = []
  const inWorld = (b: { x: number; z: number }) => b.x > BOUNDS.x0 - 300 && b.x < BOUNDS.x1 + 300 && b.z > BOUNDS.z0 - 300 && b.z < BOUNDS.z1 + 300
  for (const b of map.places.filter(inWorld)) { const nav = new Nav(g, () => {}); nav.go({ x: b.x, z: b.z, name: b.name, id: b.id, r: b.r }, { x: s.x, y: s.y, z: s.z, heading: 118 }, 'cycle'); let n = 0; while (nav.busy && n++ < 4000) nav.update(1 / 60, s as any, 'cycle', false); if (!nav.route) bad.push(b.name) } assert.deepEqual(bad, [])
})
