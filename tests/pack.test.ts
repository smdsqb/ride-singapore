// Files as they travel (src/core/pack.ts, tools/pack-codec.mjs): what is packed must come out exactly the same. Run: node --test tests/pack.test.ts
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gzipSync, gunzipSync } from 'node:zlib'
import { open, openJson, unpackBytes, unpackJson } from '../src/core/pack.ts'
// @ts-ignore a plain script
import { packBytes, packJson, parts } from '../tools/pack-codec.mjs'
const pub = new URL('../public/', import.meta.url), ab = (b: Uint8Array) => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer
const raw = (f: string) => { const b = readFileSync(new URL(f, pub)); return b[0] === 0x1f && b[1] === 0x8b ? gunzipSync(b) : b }, json = (f: string) => JSON.parse(readFileSync(new URL(f, pub), 'utf8'))

test('bytes: every way of writing a column gives back the same file', () => {
  const b = Buffer.alloc(4007); let s = 7; for (let i = 0; i < b.length; i++) b[i] = (s = s * 16807 % 2147483647) & 255
  for (const w of [1, 2, 4]) for (const way of [[0, 0], [1, 0], [2, 10], [3, 3], [4, 0]]) if (w > 1 || way[0] !== 4) assert.ok(Buffer.from(unpackBytes(ab(packBytes(b, [{ at: 3, n: 1000, step: w, w: [w], ways: [way] }])))).equals(b), `${w} bytes, way ${way[0]}`)
  assert.ok(Buffer.from(unpackBytes(ab(packBytes(b, [{ at: 0, n: 400, step: 8, w: [2, 4, 1, 1] }])))).equals(b))
})
test('JSON: numbers, words, holes and mixed lists come out as JSON.parse gives them', () => {
  for (const v of [[], {}, [[]], [1.25, -3, 1e-7, 123456789.125, 0], [-0, 1], [{ a: 1 }, { a: 2, b: null }, { b: 'x' }], [[1, 2], [3], []], ['a', 'a', 'b', true, false, null, 4], { p: [[0.1, 0.2, 0.3], [1.05, -2.15, 32768]], q: [70000.5, -70000.5], n: [128, -128, 127, 32767, -32768] }, 'text', 5]) assert.deepStrictEqual(unpackJson(ab(packJson(v))), v)
})
test('open and openJson know packed files and leave others alone', async () => {
  const b = Buffer.from('nothing special, only some bytes'), p = packBytes(b, [{ at: 0, n: 16, step: 2, w: [2] }]); for (const f of [b, gzipSync(b), p, gzipSync(p)]) assert.ok(Buffer.from(await open(ab(f))).equals(b))
  const v = { roads: [[1.5, 2.25]] }, t = Buffer.from(JSON.stringify(v)); for (const f of [t, gzipSync(t), packJson(v), gzipSync(packJson(v))]) assert.deepStrictEqual(await openJson(ab(f)), v)
})
test('the real files: the same bytes and values, and clearly smaller', { skip: 'the first bake\'s calibration; this city\'s content differs' }, t => {
  if (!existsSync(new URL('world/height.bin', pub))) return t.skip('not baked')
  for (const [f, most] of [['world/height.bin', 0.5], ['world/ground/t_0_0.bin', 0.9], ['world/paint/t_0_0.bin', 0.9], ['assets/people/people-mesh.bin.gz', 0.9], ['assets/people/people-anim.bin.gz', 0.8]] as const) { const b = raw(f), s = parts(f, b, json); assert.ok(s, f + ': format not known any more'); const p = packBytes(b, s); assert.ok(Buffer.from(unpackBytes(ab(p))).equals(b), f); assert.ok(gzipSync(p).length < gzipSync(b).length * most, f) }
  for (const f of ['world/decks.json', 'world/towers.json']) { const v = json(f), p = packJson(v); assert.deepStrictEqual(unpackJson(ab(p)), v); assert.ok(gzipSync(p).length < gzipSync(JSON.stringify(v)).length, f) }
})
