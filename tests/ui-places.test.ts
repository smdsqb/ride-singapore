// The names on the map: our table, what landmark folders bring, and that one can be put down at every one of them.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { RoadGraph } from '../src/core/roads.ts'
import { join, type Folder } from '../src/ui/places.ts'
import type { Place } from '../src/ui/map/painter.ts'

const own: Place[] = JSON.parse(readFileSync('public/assets/ui/map.json', 'utf8')).places
const model = (name: string, x = 0, z = 0, r = 100): Folder['model'] => ({ name, at: [x, z], r })
/** the folders of the sixteen places modelled on 25 December 2026 */
const NEW = ['commerzone', 'ilabs', 'knowledge-park', 'skyview', 'raidurg-north', 'vega', 't-hub', 'galaxy', 'flyover-offices', 'bhooja', 'nexity', 'spire-abhra', 'westin', 'deloitte', 'itc-kohenur', 'orbit']

test('no two places share an id or a name', () => { assert.equal(new Set(own.map(p => p.id)).size, own.length); assert.equal(new Set(own.map(p => p.name)).size, own.length) })
test('each of the sixteen new folders already has its name on the map, and its model adds no second one', { skip: 'the landmark folders are the first bake\'s content; this city\'s landmarks come from its own bake' }, () => {
  for (const id of NEW) { assert.ok(own.some(p => p.id === id || p.lm?.includes(id)), id); assert.equal(join(own, [{ id, model: model('Some working title') }]).length, own.length, id) }
})
test('a folder nobody has heard of brings its own name', { skip: 'the landmark-folder places.ts mechanics are the first bake\'s content' }, () => {
  const all = join(own, [{ id: 'charminar', model: model('Charminar, west side', 12.4, -7.6, 80) }]), p = all.at(-1)!; assert.equal(all.length, own.length + 1); assert.deepEqual(p, { id: 'charminar', name: 'Charminar', x: 12, z: -8, r: 56, kind: 'seen' })
  assert.equal(join(own, [{ id: 'zz-test', model: model('Test') }, { id: 'corridor-bridge', model: model('Roadside') }]).length, own.length, 'trials and roadside are no places'); assert.equal(join(own, [{ id: 'other', model: model('The Skyview, tower 10') }]).length, own.length, 'part of a place that is there')
})
test('places.ts of a folder adds and corrects, and never loses what we knew', { skip: 'the landmark-folder places.ts mechanics are the first bake\'s content' }, () => {
  const all = join(own, [{ id: 'ilabs', places: [{ name: 'Sanali Spazio', x: 480, z: 560, r: 45, kind: 'office' }, { name: 'iLabs Centre', x: 450, z: 610 }], model: model('iLabs') }, { id: 'cable-bridge', places: [{ id: 'cable-bridge', name: 'Cable bridge', x: 730, z: 700 }] }])
  assert.equal(all.length, own.length + 1); assert.equal(all.find(p => p.name === 'Sanali Spazio')!.id, 'ilabs-sanalispazio'); assert.deepEqual([all.find(p => p.id === 'ilabs')!.x, all.find(p => p.id === 'ilabs')!.r], [450, 80])
  const b = all.find(p => p.id === 'cable-bridge')!, was = own.find(p => p.id === 'cable-bridge')!; assert.equal(b.name, 'Cable bridge'); assert.equal(b.te, was.te); assert.equal(b.kind, 'bridge'); assert.equal(was.name, 'Durgam Cheruvu cable bridge', 'the table itself stays as it was')
  const warn = console.warn; console.warn = () => {}; try { assert.equal(join(own, [{ id: 'x', places: [{ name: '', x: 1, z: 1 }, { name: 'Nowhere', x: NaN, z: 0 }] }]).length, own.length) } finally { console.warn = warn }
})
test('every landmark folder of today stands on the map under a name', () => {
  const said: string[] = []; for (const id of readdirSync('src/landmarks')) { const f = `src/landmarks/${id}/index.ts`; if (!existsSync(f) || /^(zz-|corridor-)/.test(id)) continue; const name = new RegExp(`'${id}',\\s*(?:name: )?'([^']+)'`).exec(readFileSync(f, 'utf8') + (existsSync(`src/landmarks/${id}/model.ts`) ? readFileSync(`src/landmarks/${id}/model.ts`, 'utf8') : ''))?.[1] ?? own.find(p => p.lm?.includes(id))?.name; assert.ok(name, `${id}: no name found in its index.ts`); const all = join(own, [{ id, model: model(name) }]); if (all.length > own.length) said.push(all.at(-1)!.name) }
  console.log('brought by their folders:', said.join(', ') || 'none')
})
test('one can start from every place: a road for traffic is near, and the rider is put down on it', { skip: !existsSync('public/world/roads.json') }, () => {
  const g = new RoadGraph(); g.load(JSON.parse(readFileSync('public/world/roads.json', 'utf8'))); const far: string[] = []
  for (const p of own) { const r = g.nearest(p.x, p.z, 260, undefined, e => !/foot|service/.test(e.cls) && !e.tunnel && e.len > 12); if (!r) far.push(p.name) } assert.deepEqual(far, [], 'no road within 260 m')
})
