// Shaders and pipelines are made the first time a thing is drawn, and that stops the picture: 27 new materials in one frame cost 500 ms at
// Mindspace (24 December 2026). So one mesh of every kind is drawn once behind the loading screen, whether it is in view or not.
import type { Mesh, Object3D } from 'three/webgpu'
/** What decides about a pipeline on the side of the geometry: which attributes there are, their size and type, where they lie in a shared buffer, and whether they count per instance. */
const layout = (g: any) => { let s = g.index ? 'i' + g.index.array.BYTES_PER_ELEMENT : '-'; for (const k in g.attributes) { const a = g.attributes[k], b = a.isInterleavedBufferAttribute ? a.data : a; s += `,${k}${a.itemSize}${b.array.constructor.name}${a.normalized ? 'n' : ''}${b.isInstancedBufferAttribute || b.isInstancedInterleavedBuffer ? 'x' : ''}${b.stride ?? ''}${a.offset ? '@' + a.offset : ''}` } return s }
/** One mesh for each material, geometry layout and way of drawing. */
export function samples(root: Object3D): Mesh[] {
  const seen = new Map<string, Mesh>()
  root.traverse((o: any) => {
    if (!(o.isMesh || o.isPoints || o.isLine) || !o.geometry?.attributes?.position) return // a stand-in without corners yet
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m && m.visible !== false) { const k = `${m.uuid}|${layout(o.geometry)}|${o.isInstancedMesh ? 'I' : ''}${o.isSkinnedMesh ? 'S' : ''}${o.receiveShadow ? 'r' : ''}${o.castShadow ? 'c' : ''}${o.layers.mask}`; if (!seen.has(k)) seen.set(k, o) }
  })
  return [...new Set(seen.values())]
}
/** Shows the samples for the length of `work`, wherever they stand, then puts everything back as it was. */
export async function shown(list: readonly Mesh[], work: () => Promise<void> | void) {
  const was = new Map<Object3D, [boolean, boolean]>(), keep = (o: Object3D) => { if (!was.has(o)) was.set(o, [o.visible, o.frustumCulled]) }
  for (const m of list) { keep(m); m.visible = true; m.frustumCulled = false; for (let p = m.parent; p; p = p.parent) { keep(p); p.visible = true } }
  try { await work() } finally { for (const [o, [v, f]] of was) { o.visible = v; o.frustumCulled = f } }
}
