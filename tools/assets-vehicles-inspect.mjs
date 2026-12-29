// Print the structure of source GLBs: per mesh the material, triangles and world box.  node tools/assets-vehicles-inspect.mjs [--long] file...
import { NodeIO, getBounds } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), long = process.argv.includes('--long')
for (const f of process.argv.slice(2).filter(a => !a.startsWith('--'))) {
  let d; try { d = await io.read(f) } catch (e) { console.log(f, 'ERR', e.message.slice(0, 120)); continue }
  const root = d.getRoot(), mats = new Map(); let n = 0
  const rows = []
  for (const node of root.listNodes()) { const m = node.getMesh(); if (!m) continue
    for (const p of m.listPrimitives()) { const t = (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3 | 0, k = p.getMaterial()?.getName() || '(none)'; n += t
      const e = mats.get(k) || { t: 0, c: 0 }; e.t += t; e.c++; mats.set(k, e)
      if (long) { const b = getBounds(node); rows.push(`   ${node.getName().slice(0, 34).padEnd(35)} ${k.slice(0, 26).padEnd(27)} ${String(t).padStart(6)}  [${b.min.map(v => v.toFixed(2))}] [${b.max.map(v => v.toFixed(2))}]`) } } }
  console.log('=== ' + f.split('/').slice(-2)[0], n, 'tris', root.listNodes().filter(x => x.getMesh()).length, 'mesh nodes', root.listTextures().length, 'textures', root.listTextures().map(t => (t.getSize() || []).join('x')).slice(0, 12).join(' '))
  for (const m of root.listMaterials()) { const e = mats.get(m.getName()) || { t: 0, c: 0 }; console.log(`  M ${m.getName().slice(0, 30).padEnd(31)} ${e.t} tris in ${e.c}  rgb ${m.getBaseColorFactor().map(v => v.toFixed(2)).join(',')} r${m.getRoughnessFactor().toFixed(2)} m${m.getMetallicFactor().toFixed(2)} ${m.getBaseColorTexture() ? 'TEX' : ''} ${m.getAlphaMode()}`) }
  rows.forEach(r => console.log(r))
}
