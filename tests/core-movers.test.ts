import test from 'node:test'
import assert from 'node:assert/strict'
import { Movers, MOVER } from '../src/core/movers.ts'
const car = (m: Movers, x: number, id: number) => m.add(x, 0, 0, 0, 2, 0.9, 1.5, 0, 0, MOVER.VEHICLE, 1200, id)
const seen = (m: Movers, x = 0) => { const s: number[] = []; m.each(x, 0, 30, i => s.push(m.d[i * m.stride + 11])); return s.sort((a, b) => a - b) }
test('physics and other systems see the finished list, not the one being written', () => {
  const m = new Movers(); car(m, 1, 7); assert.deepEqual(seen(m), []); m.flip(); assert.deepEqual(seen(m), [7])
  car(m, 2, 8); assert.deepEqual(seen(m), [7], 'half-written frame must stay hidden'); car(m, 3, 9); m.flip(); assert.deepEqual(seen(m), [8, 9]); assert.equal(m.n, 2)
})
test('a mover that is no longer added is gone', () => { const m = new Movers(); car(m, 1, 7); m.flip(); m.flip(); assert.equal(m.n, 0); assert.deepEqual(seen(m), []) })
test('thousands of frames do not mix lists or leak', () => { const m = new Movers(); for (let f = 0; f < 3000; f++) { for (let i = 0; i < 40; i++) car(m, (f + i * 9) % 400, i); m.flip(); assert.equal(m.n, 40) } const s = new Set<number>(); for (let x = 0; x < 400; x += 16) m.each(x, 0, 16, i => s.add(i)); assert.equal(s.size, 40) })
