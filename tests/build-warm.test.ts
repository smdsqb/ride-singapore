// Every material of the buildings has a hidden stand-in that the start draws once (core/warm.ts), laid out like the meshes of the ride.
import assert from 'node:assert/strict'
import test from 'node:test'
import { BufferAttribute, BufferGeometry, Mesh, MeshBasicMaterial, Scene } from 'three/webgpu'
import { S, standIns } from '../src/build/index.ts'
import { Skin } from '../src/build/skin.ts'
import { LAYER } from '../src/core/types.ts'
import { samples } from '../src/core/warm.ts'
test('stand-ins: one for each material, hidden, with the state of the real meshes', () => {
  const mat = (name: string) => { const m = new MeshBasicMaterial(); m.name = name; return m }, solid = mat('solid'), scene = new Scene(), names = ['hard', 'soft', 'partHard', 'partSoft']
  S.mats = Object.fromEntries(names.map(n => [n, mat(n)])) as any
  const ctx = { scene, mats: { solid, meshes: (b: any[], name: string) => b.filter(q => q.ni).map(q => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(q.pos, 3)); g.setIndex(new BufferAttribute(q.index, 1)); const m = new Mesh(g, solid); m.name = name; m.receiveShadow = m.castShadow = true; return m }) } } as any
  const s = new Skin(); s.quad([0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], 3); standIns(ctx, s.out() as any)
  const l = samples(scene) as any[]; assert.deepEqual(l.map(m => m.material.name).sort(), [...names].sort()); assert.ok(l.every(m => m.receiveShadow && !m.parent.visible))
  for (const m of l) { const part = m.material.name.startsWith('part'); assert.equal(m.castShadow, part); assert.equal(m.layers.mask, part ? 1 << LAYER.MAIN | 1 << LAYER.SHADOW_NEAR : 1 << LAYER.MAIN); assert.ok(m.geometry.attributes.cell2) }
})
