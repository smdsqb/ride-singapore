// The massings of all places in shared meshes (src/landmarks/massing.ts): the same triangles in the same place as one mesh for each, folded away while the place stands in detail, and back afterwards.
import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Mesh, MeshBasicMaterial, Scene, StaticDrawUsage } from 'three/webgpu'
import { Mesher, type Built } from '../src/core/mesh.ts'
import './ride-world.ts'
const { geometry } = await import('../src/core/mats.ts'), { Massings } = await import('../src/landmarks/massing.ts')
const M: any = { solid: new MeshBasicMaterial(), solidFar: new MeshBasicMaterial(), glassFar: new MeshBasicMaterial(), cut: new MeshBasicMaterial() }
M.meshes = (l: Built[], name: string, far = name.endsWith(':far')) => l.flatMap((b, i) => { if (!b.ni) return []; const m = new Mesh(geometry(b), far ? [M.solidFar, M.glassFar, M.cut][i] : M.solid); m.name = name; m.matrixAutoUpdate = false; m.userData.bucket = i; return [m] })
const place = (k: number, paint?: MeshBasicMaterial) => { const m = new Mesher(), g = new Group(); m.look({ col: 0x112233 * (k + 1) & 0xffffff }).box(0, 0, 0, 4 + k, 9 + k, 5); if (k % 2) m.glass(0x5d9a98, 0.5).quad([0, 0, 0], [3, 0, 0], [3, 3, 0], [0, 3, 0], 0, 0, 1, 1)
  g.position.set(100 * k - 700, 40 + k, 13 * k); g.updateMatrixWorld(true); for (const c of M.meshes(m.out(), `p${k}:far`)) { if (paint) c.material = paint; g.add(c); c.updateMatrixWorld(true) } return g }
/** every triangle as text: where its corners are and all that the shader reads there */
const tris = (l: Mesh[]) => l.flatMap(m => { const G = m.geometry as any, P = G.attributes.position.array, A = G.attributes.normal.data.array, I = G.index.array, e = m.matrixWorld.elements, out: string[] = []; for (let i = 0; i < I.length; i += 3) if (I[i] !== I[i + 1]) out.push(m.userData.bucket + [0, 1, 2].map(k => { const v = I[i + k]; return [0, 1, 2].map(a => (P[v * 3 + a] + e[12 + a]).toFixed(3)) + ':' + A.slice(v * 16, v * 16 + 16) }).join('|')); return out }).sort()
test('shared massings show the same triangles, and only of the places that are not in detail', () => {
  const scene = new Scene(), groups = [0, 1, 2, 3].map(k => place(k)), own = place(4, new MeshBasicMaterial()), one = groups.map(g => tris(g.children as Mesh[])), far = (scene.add(...groups, own), new Massings({ mats: M, scene } as any, [...groups, own])), shared = scene.children.filter(o => o !== own) as Mesh[]
  assert.equal(shared.length, 2); assert.ok(scene.children.includes(own), 'one that is painted by its builder stays as it is'); const now = (hidden: number[]) => assert.deepEqual(tris(shared), one.flatMap((l, k) => hidden.includes(k) ? [] : l).sort())
  now([]); far.show(groups[1], false); now([1]); far.show(groups[3], false); far.show(groups[3], false); now([1, 3]); far.show(groups[1], true); now([3]); far.show(groups[3], true); now([]); far.show(own, false); assert.equal(own.visible, false); now([])
  for (const m of shared) { const r = m.geometry.index!.updateRanges; assert.ok(m.geometry.index!.version > 0 && m.geometry.index!.usage === StaticDrawUsage && r.every(q => q.start + q.count <= m.geometry.index!.array.length)); for (const g of groups) for (const c of g.children as Mesh[]) if (c.userData.bucket === m.userData.bucket) assert.ok(m.geometry.boundingBox!.containsBox(c.geometry.boundingBox!.clone().applyMatrix4(c.matrixWorld).expandByScalar(-1e-3))) }
})
