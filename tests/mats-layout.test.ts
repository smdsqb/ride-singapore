import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Mesher, GLASS, ROOMS, VERT_BYTES, transfer } from '../src/core/mesh.ts'
const b = (v: number) => v + 127
const uv = (a: Int8Array, o: number) => { const e = 2 ** (b(a[o + 15]) & 15), f = (h: number, l: number) => (h / 127 * 255 / 256 + l / 127 / 256) * e; return [f(a[o + 4], a[o + 5]), f(a[o + 6], a[o + 7])] }
test('28 bytes a vertex and no value out of range', () => {
  const m = new Mesher(); m.look({ tex: 126, tri: true, rough: 1, metal: 1, age: 1, bump: 1, glow: 1 }).box(1, 2, 3, 40, 60, 30); const [s] = m.out()
  assert.equal((s.pos.byteLength + s.att.byteLength) / s.nv, VERT_BYTES); assert.ok(s.att.every(v => v >= -127)); assert.deepEqual(s.box, [-19, 2, -12, 21, 62, 18])
  for (let i = 0; i < s.nv; i++) { const o = i * 16; assert.equal(b(s.att[o + 12]), 253); assert.equal(b(s.att[o + 13]), 254); assert.equal(b(s.att[o + 14]), 238); assert.equal(b(s.att[o + 15]) >> 4, 14); assert.equal(b(s.att[o + 11]), 254) }
})
test('uv survive the packing', () => {
  const m = new Mesher(); const list = [[0, 0], [1, 1], [0.5, 0.25], [-3.7, 12.4], [250.3, -0.01], [1999.5, 640.2], [-12000, 5]]
  for (const [u, v] of list) m.v(0, 0, 0, 0, 0, 1, u, v)
  const [s] = m.out(); list.forEach(([u, v], i) => { const q = uv(s.att, i * 16), tol = Math.max(Math.abs(u), Math.abs(v), 1) / 16000; assert.ok(Math.abs(q[0] - u) <= tol && Math.abs(q[1] - v) <= tol, `${u},${v} -> ${q}`) })
})
test('walls know how far below their upper edge they are; small faces and floors do not', () => {
  const m = new Mesher(); m.quad([0, 0, 0], [4, 0, 0], [4, 10, 0], [0, 10, 0]); m.quad([0, 0, 0], [4, 0, 0], [4, 0.2, 0], [0, 0.2, 0]); m.cap([[0, 0], [1, 0], [1, 1]], 0)
  const [s] = m.out(), t = Array.from({ length: s.nv }, (_, i) => b(s.att[i * 16 + 3])); assert.deepEqual(t, [40, 40, 0, 0, 254, 254, 254, 254, 254, 254, 254])
})
test('glass keeps its old call and packs the options', () => {
  const m = new Mesher(); m.glass(0x3f7f95, 0.6, 0.5, 3).quad([0, 0, 0], [3, 0, 0], [3, 4, 0], [0, 4, 0], 0, 0, 1, 1); m.glass(...GLASS.bronze, 1, 600, { rooms: ROOMS.shop, spandrel: 0.5, frit: 3, joints: 3 }).quad([0, 0, 0], [3, 0, 0], [3, 4, 0], [0, 4, 0], 0, 0, 1, 1)
  const g = m.out()[1]; assert.equal(g.nv, 8); assert.equal(b(g.att[11]), 3 | 1 << 5); const o = 4 * 16; assert.equal(b(g.att[o + 11]), 7 | 3 << 3 | 3 << 5); assert.equal(b(g.att[o + 15]) >> 4, 2); assert.equal(b(g.att[o + 13]), 254); assert.equal(b(g.att[o + 14]), 90)
})
test('untinted faces are marked, white paint is not', () => { const m = new Mesher(); m.look({ tex: 1 }).box(0, 0, 0, 1, 1, 1); m.look({ tex: 1, col: 0xffffff }).box(0, 0, 0, 1, 1, 1); const [s] = m.out(); assert.equal(b(s.att[8]), 254); assert.equal(b(s.att[(s.nv - 1) * 16 + 8]), 253); assert.equal(transfer(m.out()).length, 9) })
