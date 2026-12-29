// The finest level of a vehicle, unpacked for the GPU: whole rows, corners within their part, windows apart. Run: node --test tests/traffic-near.test.ts
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { MeshoptDecoder } from 'meshoptimizer'
import { cook, IW, VW } from '../src/traffic/near.ts'

const dir = new URL('../public/assets/vehicles/', import.meta.url), list = existsSync(new URL('vehicles.json', dir)) ? JSON.parse(readFileSync(new URL('vehicles.json', dir), 'utf8')).vehicles : [], files = list.filter((q: any) => q.nearFile)
test('finest levels fit the textures and point at their own vertices', { skip: !files.length }, async () => {
  await MeshoptDecoder.ready
  for (const q of files) {
    const b = readFileSync(new URL(q.nearFile, dir)), n = cook(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, MeshoptDecoder), solid = n.ni + n.ng, last = n.driver ? n.driver.v0 : n.nv
    assert.equal(n.verts.length % (VW * 4), 0); assert.equal(n.index.length % IW, 0); assert.ok(n.ni > 0); assert.equal(!!n.driver, !!q.driver, q.id + ' driver'); for (let k = 0; k < solid; k++) assert.ok(n.index[k] < last, q.id); if (n.driver) for (let k = 0; k < n.driver.ni; k++) assert.ok(n.index[n.driver.i0 + k] < n.nv - n.driver.v0, q.id + ' driver'); assert.ok(last < 65536)
    const room = (q.near + (q.driver ? 2500 : 0)) * 1.15; assert.ok(n.nv <= room + VW, `${q.id}: ${n.nv} vertices, more than the room kept for it`)
  }
})
