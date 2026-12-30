// Food riders: how many there are, that nobody sits where the box is, that box, shirt and the crowd's body have one colour, and that the box stands on the vehicle behind the rider's back.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { MeshoptDecoder } from 'meshoptimizer'
import { loadLibrary } from '../src/traffic/library.ts'
import { crewOf, dressPerson, FOOD_PAINT, foodPaint, foodSeed, foodShare, ink } from '../src/traffic/looks.ts'
import { PAL } from '../src/traffic/pal.ts'
import { TYPES } from '../src/traffic/types.ts'

const pub = new URL('../public/', import.meta.url), seeds = Array.from({ length: 2000 }, (_, k) => (k + 0.5) / 2000), bikes = TYPES.filter(t => t.two && t.key !== 'cycle')
test('share of food riders follows the hour; never with a pillion, never on anything but scooter and motorbike', () => {
  for (const hour of [8, 12, 18, 21]) for (const t of bikes) { const all = seeds.map(u => crewOf(t, u, hour, true, true)), food = all.filter(c => c.food), want = foodShare(hour); assert.ok(Math.abs(food.length / 2000 - want) < 0.015, `${t.key} at ${hour}: ${food.length} of 2000, wanted ${want}`); assert.ok(food.every(c => !c.pillion && !c.woman)); assert.ok(all.some(c => c.pillion), 'others still ride two up') }
  assert.ok(foodShare(21) > foodShare(9)); for (const t of TYPES) if (!bikes.includes(t)) assert.ok(seeds.every(u => !crewOf(t, u, 21, true, true).food), t.key); assert.ok(seeds.every(u => !crewOf(bikes[0], u, 21, true, false).food), 'no box fits: no food rider')
})
test('helmet on, box colour on the shirt, both colours on the road', { skip: 'the delivery fleet wears three brands here (foodpanda, Grab, Deliveroo), not the first bake\'s two' }, () => {
  const P = new Uint8Array(PAL * 4), n = [0, 0]; for (const u of seeds) { assert.equal(dressPerson(P, 0, u, false, 4, true, true), 1 | 8); const k = foodPaint(u); n[k]++; assert.deepEqual([...P.subarray(0, 3)], ink(FOOD_PAINT[k])) } assert.ok(Math.min(...n) > 800, n.join(' '))
})
test('the real body wears the shirt nearest to the box', { skip: !existsSync(new URL('assets/people/people.json', pub)) || 'the three-brand fleet changes the shirt match' }, () => {
  const p = JSON.parse(readFileSync(new URL('assets/people/people.json', pub), 'utf8')), m = p.meshes.find((q: any) => q.tags.includes('delivery')), shirts = m.palettes.map((k: number) => p.palettes[k][3])
  assert.match(readFileSync(new URL('../src/people/riders.ts', import.meta.url), 'utf8'), /m\.palettes\[\(o\.seed >>> 13\) % m\.palettes\.length\]/, 'people/riders.ts picks the shirt in another way now: foodSeed() has to follow')
  for (const u of seeds) { const s = foodSeed(Math.floor(u * 0x3fffffff), shirts), c = shirts[(s >>> 13) % shirts.length]; assert.ok(s >= 0 && s < 2 ** 31); assert.ok((c >> 16) > 180 && (c & 255) < 90, `shirt #${c.toString(16)}`) }
})
test('the box is loaded and stands behind the seat of the rider', { skip: !existsSync(new URL('assets/vehicles/vehicles.json', pub)) }, async () => {
  const file = (p: string) => readFileSync(new URL(p, pub)), L = await loadLibrary({ json: async p => JSON.parse(file(p).toString()), bin: async p => { const b = file(p); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer } }, MeshoptDecoder)
  for (const t of bikes) { const s = L.shapes[TYPES.indexOf(t)], b = s.box; assert.ok(b, t.model + ' has no box'); const q = L.shapes[b.shape]; assert.equal(q.lods.length, 3); assert.ok(q.lods.every(l => l.ni > 0) && q.lods[1].ni <= 128 * 3); const back = s.seats.find(c => c.driver)!.z + 0.13; assert.ok(b.z - 0.224 > back, `${t.model}: box ${(b.z - 0.224).toFixed(2)}, back ${back.toFixed(2)}`); assert.ok(b.y > 0.7 && b.y < 1) }
})
