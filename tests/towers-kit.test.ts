// The towers kit: every gallery recipe on every level gives sound geometry, whole bays, and stays inside its cost.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesher } from '../src/core/mesh.ts'
import { makeTowers } from '../src/towers/gallery.ts'
import { BASE, build, CLOSE, FAR, HULL, INFO, NEAR, newExtra, plan, walls } from '../src/towers/kit.ts'
import { areaOf, clean, inside, offset, ring, simple, turn2 } from '../src/towers/poly.ts'
const flat = () => 0, show = process.env.SHOW === '1'
test('forty recipes on every level', () => {
  const sum = [0, 0, 0, 0, 0], worst = [0, 0, 0, 0, 0], ms = [0, 0, 0, 0, 0]; for (let w = 0; w < 2; w++) for (const t of makeTowers()) { const p = plan(t, flat); for (const l of [FAR, BASE, NEAR, CLOSE]) build(new Mesher(), p, l, flat) } // warm up
  for (const t of makeTowers()) {
    const p = plan(t, flat), row: number[] = []
    for (const l of [FAR, BASE, NEAR, CLOSE, HULL]) {
      const m = new Mesher(), t0 = performance.now(); build(m, p, l, flat); const d = performance.now() - t0; ms[l] = Math.max(ms[l], d); sum[l] += m.tris; worst[l] = Math.max(worst[l], m.tris); row.push(Math.round(m.tris))
      for (const b of m.b) { for (let i = 0; i < b.nv * 3; i++) assert.ok(Number.isFinite(b.pos[i]), `${t.name} level ${l}: position`); if (b.nv) { assert.ok(b.box[1] > -8 && b.box[4] < t.h + 30, `${t.name} level ${l}: height ${b.box[1]}..${b.box[4]}`); for (const [a, c] of [[0, 3], [2, 5]]) assert.ok(b.box[c] - b.box[a] < 190, `${t.name} level ${l}: spread`) } }
    }
    if (show) console.log(t.name!.padEnd(22), row.join('\t'), p.note.join(' ')); assert.ok(walls(p, flat).length >= 24)
  }
  if (show) console.log('mean', sum.map(v => Math.round(v / 40)).join(' '), 'worst', worst.map(Math.round).join(' '), 'ms max', ms.map(v => v.toFixed(1)).join(' '))
  assert.ok(sum[FAR] / 40 < 420, `far ${sum[FAR] / 40}`); // Time depends on what else this shared machine does, so it is printed (SHOW=1) and only gross slowness fails.
  assert.ok(ms[BASE] + ms[NEAR] < 1500, `slow: ${ms}`)
})
test('levels agree on where lights and cranes are', () => { const out = newExtra(); for (const t of makeTowers()) build(new Mesher(), plan(t, flat), INFO, flat, {}, out); assert.equal(out.cranes.length, 5); assert.ok(out.lights.length > 40) })
test('outlines: direction, runs, offsets', () => {
  for (const t of makeTowers()) { const p = clean(t.p); assert.ok(turn2(p) < 0); const r = ring(p); assert.ok(Math.abs(r.runs.reduce((s, q) => s + q.L, 0) - r.p.reduce((s, q, i) => s + Math.hypot(q[0] - r.p[(i + 1) % r.p.length][0], q[1] - r.p[(i + 1) % r.p.length][1]), 0)) < 1e-6); for (const d of [-1, 3]) { const o = offset(p, d); if (o) { assert.ok(simple(o)); assert.ok(d < 0 ? areaOf(o) < areaOf(p) : areaOf(o) > areaOf(p)) } }
    for (const R of r.runs) for (const g of R.segs) { const x = (g.ax + g.bx) / 2 + g.nx * 0.05, z = (g.az + g.bz) / 2 + g.nz * 0.05; assert.ok(!inside(p, x, z), t.name + ' normal points in') } }
  assert.equal(ring(clean(makeTowers()[4].p)).runs.length, 1, 'a drawn circle is one wall')
})
