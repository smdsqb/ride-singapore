import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, existsSync } from 'node:fs'
import { PEOPLE_KINDS, VEHICLE_KINDS, collect, fault, open, places, SPOT_KINDS, spread } from '../src/people/marks.ts'

test('marks: a broken mark or an unknown kind is reported and left out, the rest stays', () => {
  const said: string[] = [], ok = { x: 1, z: 2, h: 90, n: 3 }
  const f = collect('a', { wait: [ok, { ...ok, x: NaN }, { ...ok, n: 0 }], dance: [ok] }, PEOPLE_KINDS, s => said.push(s))
  assert.deepEqual(f.map(q => q.key), ['a/wait0']); assert.equal(said.length, 3); assert.deepEqual(collect('b', undefined, PEOPLE_KINDS, () => assert.fail()), [])
})
test('marks: places lie evenly round the middle, across the facing unless row says otherwise', () => {
  const a = places({ x: 10, z: 20, h: 0, n: 3 }, 1); assert.deepEqual(a.map(v => +v.toFixed(3)), [9, 20, 10, 20, 11, 20])
  const b = places({ x: 0, z: 0, h: 0, n: 2, row: 0, gap: 4 }, 1); assert.deepEqual(b.map(v => +v.toFixed(3) + 0), [0, 2, 0, -2])
})
test('marks: hours, also over midnight', () => {
  const m = { x: 0, z: 0, h: 0, n: 1 }; assert.ok(open(m, 3)); assert.ok(open({ ...m, hours: [18, 2] }, 1)); assert.ok(!open({ ...m, hours: [18, 2] }, 12)); assert.ok(!open({ ...m, hours: [8, 21] }, 21))
})
test('marks: every landmark file in the project has the common form', async () => {
  let n = 0; for (const id of readdirSync('src/landmarks')) { const f = `src/landmarks/${id}/marks.ts`; if (!existsSync(f)) continue; n++
    const m = await import(`../${f}`), bad: string[] = []; collect(id, m.PEOPLE, PEOPLE_KINDS, s => bad.push(s)); collect(id, m.VEHICLES, VEHICLE_KINDS, s => bad.push(s)); assert.deepEqual(bad, [])
    for (const k in m.PEOPLE) for (const q of m.PEOPLE[k]) assert.equal(fault(q), '') }
  assert.ok(n > 0)
})
test('spots: every kind of spot becomes marks both sides know; an unknown one is reported', () => {
  const said: string[] = [], r = spread('a', [...SPOT_KINDS.map(at => ({ at, x: 5, z: 6, h: 90 })), { at: 'moon' as never, x: 0, z: 0, h: 0 }], s => said.push(s)); assert.equal(said.length, 1)
  for (const q of r.people) { assert.ok((PEOPLE_KINDS as readonly string[]).includes(q.kind), q.kind); assert.equal(fault(q.m), '') } for (const q of r.vehicles) { assert.ok((VEHICLE_KINDS as readonly string[]).includes(q.kind), q.kind); assert.equal(fault(q.m), '') }
  assert.equal(new Set(r.people.map(q => q.key)).size, r.people.length); assert.ok(r.people.length > SPOT_KINDS.length)
})
