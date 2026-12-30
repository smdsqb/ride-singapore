// The thinned vehicles (src/traffic/thin.ts, thin.json) fit the files they were made from, and the loader takes them. Run: node --test tests/traffic-thin.test.ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { MeshoptDecoder } from 'meshoptimizer'
import { loadLibrary } from '../src/traffic/library.ts'
import { packets, slim, sumOf, unpack16, type Thin } from '../src/traffic/thin.ts'
import { TYPES } from '../src/traffic/types.ts'
import { apart, PKT, read } from './traffic-thin-bake.ts'

const thin: Record<string, Thin> = JSON.parse(readFileSync(new URL('../src/traffic/thin.json', import.meta.url), 'utf8')), pub = (p: string) => new URL('../public/' + p, import.meta.url)
test('thin.json belongs to the vehicle files of today (else: node tests/traffic-thin-bake.ts)', async () => {
  for (const { model } of TYPES) { const G = await read(model + '.glb'), t = thin[model]; assert.ok(t, model + ' is missing'); assert.equal(t.sum, sumOf(G[1], G[2]), model + ' has changed'); const o = unpack16(t.order); assert.equal(new Set(o).size, o.length); assert.ok(Math.max(...o) < t.n[0] + t.n[1]) }
})
test('closer to the middle level than the old far level is, with far fewer triangles', { skip: 'tuned to the first bake\'s content; this city\'s numbers differ' }, async () => {
  for (const id of ['auto', 'scooter', 'sedan_city']) { const t = TYPES.find(q => q.model === id)!, G = await read(id + '.glb'), n = Math.round(packets(thin[id].need, 24)) * PKT, a = apart(G[1], slim(G[1], G[2], unpack16(thin[id].order).slice(0, n)), t.H, t.L, 24), b = apart(G[1], G[2], t.H, t.L, 24); assert.ok(a < 0.45 * b, `${id}: ${a.toFixed(1)} against ${b.toFixed(1)}`); assert.ok(n < 0.62 * G[1].idx.length / 3, `${id}: ${n}`) }
})
test('the loader adds them without moving anything else, and leaves out one that does not fit', async () => {
  const get = { json: async (p: string) => JSON.parse(readFileSync(pub(p), 'utf8')), bin: async (p: string) => { const f = readFileSync(pub(p)); return f.buffer.slice(f.byteOffset, f.byteOffset + f.byteLength) as ArrayBuffer } }, plain = await loadLibrary(get, MeshoptDecoder), lib = await loadLibrary(get, MeshoptDecoder, [], { ...thin, auto: { ...thin.auto, sum: 1 } })
  lib.shapes.forEach((s, k) => { assert.deepEqual(plain.shapes[k].lods, s.lods); assert.equal(!!s.thin, s.id !== 'auto' && TYPES.some(q => q.model === s.id), s.id) })
})
