import test from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, Scene, SphereGeometry } from 'three'
import { samples, shown } from '../src/core/warm.ts'
test('one mesh of every kind is shown, hidden ones too, and everything is put back', async () => {
  const s = new Scene(), a = new MeshBasicMaterial(), b = new MeshBasicMaterial(), g = new BoxGeometry(), hid = new Group(); hid.visible = false; s.add(hid)
  for (let i = 0; i < 5; i++) s.add(new Mesh(g, a)); const far = new Mesh(new SphereGeometry(), b); far.visible = false; hid.add(far)
  const other = new BoxGeometry(); other.deleteAttribute('uv'); s.add(new Mesh(other, a)); const list = samples(s) as any[]
  assert.equal(list.length, 3); assert.ok(list.includes(far))
  await shown(list, () => { assert.ok(far.visible && hid.visible && !far.frustumCulled) }); assert.ok(!far.visible && !hid.visible && far.frustumCulled)
  await assert.rejects(shown(list, () => { throw new Error('x') })); assert.ok(!hid.visible)
})
